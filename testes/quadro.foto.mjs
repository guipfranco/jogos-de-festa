// Uma partida com 3 celulares de 360 x 640 e outra com 8 pessoas (5 só pela rede), a mesa cheia.
import assert from 'node:assert/strict'; import { comSala } from './navegador.mjs';
const arco = (x, y, r, a = 0, b = 6.4, n = 22) => Array.from({ length: n }, (_, i) => { const t = a + (b - a) * i / (n - 1); return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
const BICHO = [[['Marrom', 'Traço grosso'], arco(.45, .55, .2)], [['Preto', 'Traço médio'], arco(.72, .4, .1)], [[], [[.76, .38], [.77, .39]]], [[], [[.35, .73], [.33, .9]]], [[], [[.55, .73], [.57, .9]]], [['Vermelho'], arco(.72, .22, .07, 3.1, 6.3)]];
const CASA = [[['Vermelho', 'Traço médio'], [[.2, .5], [.5, .2], [.8, .5], [.2, .5]]], [['Preto'], [[.25, .5], [.25, .9], [.75, .9], [.75, .5]]], [['Amarelo', 'Traço grosso'], arco(.85, .15, .06)]];
const REDE = [[6, 2, 200, 300, 100, -80, 100, 80, -100, 80, -100, -80], [0, 1, 420, 200, 60, 0, 0, 60, -60, 0, 0, -60], [4, 1, 50, 520, 500, 10]];
const FALSOS = ['Tatu gigante tentando entrar na calça antiga', 'BOLA MARROM pensando na vida!!', 'Cachorro sem dinheiro para o ônibus', 'Vaca de chapéu', 'Homem invisível segurando duas melancias molhadas', 'Tijolo com saudade', 'Sapato novo do prefeito', 'Elefante visto por trás'];
const LIMPOS = FALSOS.map(f => f.toLowerCase().replace(/!/g, ''));
const t0 = Date.now();
await comSala('quadro', ['Ana', 'Beto', 'Maria Fernanda S'], async ({ p, telao, base, sala, foto, toca, dorme, erros }) => {
  const cod = sala.slice(-4), tela = async (t, l = [...p, telao]) => { for (const q of l) await q.waitForSelector(`#app[data-tela=${t}]`); await dorme(200); };
  const mede = async (q, n, cabe) => { const m = await q.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]); assert.ok(m[0] <= 0, `${n} rola de lado ${m}`); console.log(n, 'sobra na vertical', m[1]); if (cabe) assert.ok(m[1] <= 0, `${n} não cabe`); };
  const cheia = (q, n) => q.screenshot({ path: `fotos/quadro/${n}.png`, fullPage: true });
  const risca = async (q, d) => { for (const [bs, pts] of d) { for (const b of bs) await q.getByRole('button', { name: b, exact: true }).click(); const b = await q.locator('#ed canvas').boundingBox(), f = ([x, y]) => [b.x + b.width * x, b.y + b.height * y]; await q.mouse.move(...f(pts[0])); await q.mouse.down(); for (const k of pts.slice(1)) await q.mouse.move(...f(k), { steps: 2 }); await q.mouse.up(); } };
  const estado = async q => { for (const [i, c] of p.entries()) if (c === q) return i; };
  const autor = async () => { for (const q of p) if (!(await q.locator('#titulo').count())) return q; };

  await cheia(p[0], '01-lobby'); await toca(p[0], 'começar'); await tela('desenhar'); await p[0].waitForSelector('#ed canvas'); await dorme(200);
  await mede(p[0], 'desenhar', true); const antes = await p[0].locator('.tema h1').textContent(); await toca(p[0], 'Outra frase'); await p[0].waitForFunction(a => document.querySelector('.tema h1').textContent !== a, antes); assert.equal(await p[0].getByRole('button', { name: 'Outra frase' }).count(), 0);
  await risca(p[0], BICHO); await foto(p[0], '02-desenhar'); await foto(telao, '02-desenhar-telao'); await risca(p[1], CASA); await foto(p[1], '03-desenhar-troca');
  // Recarregar não perde o desenho. O terceiro não entrega: o tempo acaba e o desenho vai sozinho.
  await p[1].reload(); await p[1].waitForSelector('#ed canvas'); await toca(p[0], 'Entregar desenho'); await p[0].getByText('Desenho entregue').waitFor(); await foto(p[0], '04-entregue'); await toca(p[1], 'Entregar desenho'); await risca(p[2], CASA.slice(0, 2));
  await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem esperar'); await tela('titulo');
  assert.match(await telao.locator('.onde').textContent(), /1 de 3/);

  for (let n = 0; n < 3; n++) {
    await tela('titulo'); const A = await autor(), O = p.filter(q => q !== A); await dorme(1700);
    if (!n) {
      await foto(A, '05-autor'); await A.locator('summary').click(); await foto(A, '05-autor-segredo'); await foto(telao, '05-titulo-telao'); await foto(O[0], '06-titulo'); await mede(O[0], 'título');
      await O[0].locator('.final:visible').first().click(); await O[0].getByText('Escreva primeiro').waitFor(); await O[0].fill('#titulo input', 'Tatu'); await O[0].locator('.final:visible').first().click(); const v1 = await O[0].inputValue('#titulo input'); await toca(O[0], 'Outros finais'); await O[0].locator('.final:visible').nth(1).click(); const v2 = await O[0].inputValue('#titulo input');
      assert.ok(v1.startsWith('Tatu ') && v2.startsWith('Tatu ') && v1 !== v2 && !v2.includes(v1.slice(5)), v1 + ' / ' + v2); await foto(O[0], '07-ajuda');
      await O[0].reload(); await O[0].waitForSelector('#titulo input'); assert.equal(await O[0].inputValue('#titulo input'), v2);
    } else await O[0].fill('#titulo input', FALSOS[n]);
    await toca(O[0], 'Mandar título'); await O[0].getByText('Seu título', { exact: true }).waitFor(); if (!n) await foto(O[0], '08-mandou');
    // O segundo digita e não manda: vai sozinho quando o tempo acaba.
    await O[1].fill('#titulo input', FALSOS[n + 3]); if (!n) { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem esperar'); } else await O[1].locator('#titulo input').press('Enter');
    await tela('escolher'); assert.equal(await telao.locator('.ops li').count(), 4); if (!n) { assert.ok(await telao.getByText(FALSOS[3]).count(), 'o título digitado não foi sozinho'); await foto(O[0], '09-escolher'); await mede(O[0], 'escolher com 4', true); await foto(telao, '09-escolher-telao'); }
    const botao = q => q.locator('.ops button:not([disabled])').filter({ hasText: n ? FALSOS[n + 3] : FALSOS[3] });
    await botao(O[0]).click(); if (!n) { await O[0].getByText('Curta os engraçados').waitFor(); await O[0].locator('.curtir').nth(1).click(); await O[0].getByText('Curtido', { exact: true }).waitFor(); await foto(O[0], '10-curtir'); await A.locator('.curtir').first().click(); await foto(A, '10-curtir-autor'); }
    await O[1].locator('.ops button:not([disabled])').first().click(); await tela('revelar'); if (!n) { await dorme(500); await foto(p[1], '11-falso-antes'); await dorme(1700); await foto(p[1], '11-falso'); await mede(p[1], 'revelar falso'); await foto(telao, '11-falso-telao'); }
    for (let g = 0; g < 4 && !(await telao.locator('.certa').count()); g++) { const h = await telao.locator('.placa').textContent(); await toca(p[g % 3], 'Continuar'); await telao.waitForFunction(h => document.querySelector('.placa').textContent !== h, h); await dorme(200); }
    await dorme(1500); if (!n) { await foto(O[1], '12-verdadeiro'); await foto(telao, '12-verdadeiro-telao'); }
    await p[1].locator('.pe .go').click();
  }
  await tela('placar'); await foto(p[1], '13-placar'); await foto(telao, '13-placar-telao'); await toca(p[2], 'Próxima rodada'); await tela('desenhar');
  // Folha nova na segunda rodada.
  await p[0].waitForSelector('#ed canvas'); assert.ok(await p[0].getByRole('button', { name: 'Desfazer' }).isDisabled(), 'a folha veio usada');
  await toca(p[0], 'Menu'); await toca(p[0], 'Encerrar'); await tela('lobby');

  // Mesa cheia: 8 pessoas, uma rodada.
  const api = async (cam, corpo) => { const r = await fetch(`${base}/api/salas/${cod}/${cam}`, { method: 'POST', body: JSON.stringify(corpo) }); return [r.ok, await r.json()]; }, robos = [];
  for (const nome of ['Conceição Alves', 'Edu', 'Gustavo Henrique', 'Helô', 'Iara']) robos.push((await api('entrar', { nome }))[1].token);
  await p[0].getByText('Iara').first().waitFor(); await toca(p[0], 'começar'); await tela('desenhar'); for (const t of robos) assert.ok((await api('acao', { token: t, a: 'entregar', r: 0, x: REDE }))[0]);
  for (const q of p) { await q.waitForSelector('#ed canvas'); await dorme(120); await risca(q, BICHO.slice(0, 3)); await toca(q, 'Entregar desenho'); }
  for (let seq = 1; seq <= 8; seq++) {
    await tela('titulo'); const A = await autor();
    if (seq < 3) {
      for (const [i, q] of p.entries()) if (q !== A) { await q.fill('#titulo input', FALSOS[i]); await toca(q, 'Mandar título'); } for (const [i, t] of robos.entries()) await api('acao', { token: t, a: 'escrever', seq, t: FALSOS[i + 3] });
      await tela('escolher'); assert.equal(await telao.locator('.ops li').count(), 8); if (seq === 1) { const q = p.find(x => x !== A); await foto(q, '20-oito-escolher'); await cheia(q, '20-oito-escolher-inteira'); await mede(q, 'escolher com 8'); await foto(telao, '20-oito-escolher-telao'); await mede(telao, 'telão escolher com 8', true); }
      const certo = await telao.locator('.ops li').evaluateAll((b, f) => b.findIndex(x => !f.includes(x.textContent.toLowerCase())), LIMPOS); let k = 0; for (const q of p) if (q !== A) { const l = q.locator('.ops button:not([disabled])'); await (seq === 1 ? l.nth(k++) : l.nth(await l.evaluateAll((b, f) => b.findIndex(x => !f.includes(x.textContent.toLowerCase())), LIMPOS))).click(); } for (const t of robos) for (let i = 0; i < 8; i++) if ((await api('acao', { token: t, a: 'votar', seq, i: seq === 1 ? i : (certo + i) % 8 }))[0]) break;
      await tela('revelar'); let g = 0; while (!(await telao.locator('.certa').count()) && g++ < 9) { if (g === 1) { await dorme(2000); await foto(p[0], `21-oito-falso-${seq}`); await foto(telao, `21-oito-falso-${seq}-telao`); await mede(telao, 'telão falso', true); } const h = await telao.locator('.placa').textContent(); await toca(p[g % 3], 'Continuar'); await telao.waitForFunction(h => document.querySelector('.placa').textContent !== h, h); await dorme(280); }
      await dorme(1500); await foto(p[2], `22-oito-verdadeiro-${seq}`); await cheia(p[2], `22-oito-verdadeiro-${seq}-inteira`); await foto(telao, `22-oito-verdadeiro-${seq}-telao`); await mede(telao, 'telão verdadeiro', true); await p[1].locator('.pe .go').click(); await telao.waitForSelector('#app[data-tela=titulo]');
    } else { for (let i = 0; i < 4 && await telao.locator(`.onde:has-text("Desenho ${seq} de")`).count(); i++) { await toca(p[0], 'Menu'); await p[0].locator('dialog').getByRole('button', { name: 'Seguir sem esperar' }).click(); await dorme(300); } }
  }
  await tela('fim'); await cheia(p[0], '23-fim'); await foto(p[0], '23-fim-topo'); await foto(telao, '23-fim-telao'); await mede(p[0], 'fim'); await mede(telao, 'telão fim', true);
  console.log(`roteiro: ${Math.round((Date.now() - t0) / 1000)} s`);
}, { largura: 360, altura: 640 });
