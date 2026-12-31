// Uma partida com 4 celulares de 360 x 640, desenhando por toque, e outra com 12 pessoas (8 só pela rede).
import assert from 'node:assert/strict'; import WebSocket from 'ws'; import { comSala } from './navegador.mjs';
const arco = (x, y, r, a = 0, b = 6.4, n = 26) => Array.from({ length: n }, (_, i) => { const t = a + (b - a) * i / (n - 1); return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
// Em fração da folha: [botões a tocar antes, pontos].
const BICHO = [[['Marrom', 'Traço grosso'], arco(.45, .55, .2)], [[], arco(.45, .55, .1)], [['Preto', 'Traço médio'], arco(.72, .4, .1)], [[], [[.76, .38]]], [[], [[.35, .73], [.33, .9]]], [[], [[.55, .73], [.57, .9]]], [['Azul', 'Traço fino'], [[.1, .1], [.1, .5], [.25, .5], [.25, .1], [.1, .1]]], [['Vermelho'], [[.12, .2], [.16, .15], [.2, .22], [.23, .16]]]];
const CASA = [[['Vermelho', 'Traço médio'], [[.2, .5], [.5, .2], [.8, .5], [.2, .5]]], [['Preto'], [[.25, .5], [.25, .9], [.75, .9], [.75, .5]]], [['Amarelo', 'Traço grosso'], arco(.85, .15, .06)], [['Verde'], [[.02, .93], [.3, .96], [.6, .92], [.98, .95]]]];
const TEXTOS = ['Uma casa pegando fogo com muita calma', 'Tatu sacando dinheiro', 'O sol foi morar sozinho', 'Bolinha marrom olhando a janela do vizinho enquanto pensa na vida e no aluguel'];
let t0;
await comSala('rabisco', ['Ana', 'Beto', 'Maria Fernanda S', 'Zé'], async ({ p, telao, foto, toca, dorme, base, sala }) => {
  t0 = Date.now(); const cod = sala.slice(-4), tela = (q, t) => q.waitForSelector(`#app[data-tela=${t}]`), mede = async (q, n) => { const m = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight, innerHeight]); assert.ok(m[0] <= m[1], `${n} rola de lado ${m}`); return m; };
  const cdp = new Map(); for (const q of p) { const c = await q.context().newCDPSession(q); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); cdp.set(q, c); }
  const dedo = (q, type, ...l) => cdp.get(q).send('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id, radiusX: 8, radiusY: 8 })) });
  const caixa = async q => { const b = await q.locator('#ed canvas').boundingBox(); return ([x, y]) => [b.x + b.width * x, b.y + b.height * y]; };
  const risca = async (q, pts, meio) => { const f = await caixa(q); await dedo(q, 'touchStart', f(pts[0])); for (const [i, k] of pts.entries()) { if (i) { const a = pts[i - 1]; for (const s of [.5, 1]) await dedo(q, 'touchMove', f([a[0] + (k[0] - a[0]) * s, a[1] + (k[1] - a[1]) * s])); } if (meio && i === pts.length >> 1) await meio(f); } await dedo(q, 'touchEnd'); };
  const desenha = async (q, d) => { for (const [bs, pts] of d) { for (const b of bs) await q.getByRole('button', { name: b, exact: true }).click(); await risca(q, pts); } };
  const feito = q => q.evaluate(async () => { const m = await import('/jogos/rabisco/desenho.js'), k = Object.keys(sessionStorage).find(k => k.startsWith('desenho:')); const n = document.createElement('div'); n.innerHTML = m.svg(JSON.parse(sessionStorage[k]).t); return [...n.querySelectorAll('path')].map(x => x.outerHTML).join(); });
  const recebido = q => q.evaluate(() => [...document.querySelectorAll('.olha .desenho path')].map(x => x.outerHTML).join());
  const nTracos = q => q.evaluate(() => JSON.parse(sessionStorage[Object.keys(sessionStorage).find(k => k.startsWith('desenho:'))]).t.length);
  await toca(p[0], 'Volta completa'); await foto(p[0], '01-lobby'); await toca(p[0], 'começar'); await tela(p[3], 'frase');

  await p[0].locator('.sug').first().click(); await foto(p[0], '02-frase'); await foto(telao, '03-frase-telao'); await mede(p[0], 'frase');
  await p[1].fill('textarea', 'Capivara no caixa eletrônico de madrugada tentando sacar uma melancia inteira'); await p[2].locator('.sug').nth(1).click(); await p[3].fill('textarea', 'Casa na praia');
  // Texto sobrevive à recarga.
  await p[3].reload(); await p[3].waitForSelector('textarea'); assert.equal(await p[3].inputValue('textarea'), 'Casa na praia');
  for (const q of p) await toca(q, 'Começar o caderno'); await tela(p[0], 'caderno');

  // Desenho por toque, com segundo dedo, página refeita no meio do traço, desfazer, limpar, pausa e recarga.
  const A = p[0]; await A.waitForSelector('#ed canvas'); await dorme(150); const m = await mede(A, 'desenhar'); assert.ok(m[2] <= m[3], 'desenhar não cabe: ' + m);
  await desenha(A, BICHO); assert.equal(await nTracos(A), BICHO.length);
  await risca(A, [[.3, .1], [.5, .1], [.7, .1]], async f => {
    await A.evaluate(() => { const no = document.querySelector('#ed>div'); app.innerHTML = app.innerHTML; document.querySelector('#ed').replaceChildren(no); });
    await dedo(A, 'touchMove', f([.5, .1]), f([.9, .9])); await dedo(A, 'touchMove', f([.52, .1]), f([.2, .9]));
  });
  let ult = await A.evaluate(() => JSON.parse(sessionStorage[Object.keys(sessionStorage).find(k => k.startsWith('desenho:'))]).t.at(-1)), y = 0; for (let i = 3; i < ult.length; i += 2) { y += ult[i]; assert.ok(Math.abs(y - 60) < 8, 'o segundo dedo riscou'); }
  assert.ok(ult.slice(2).filter((_, i) => i % 2 === 0).reduce((s, x) => s + x) > 400, 'o traço parou no meio');
  await toca(A, 'Desfazer'); assert.equal(await nTracos(A), BICHO.length); const antes = await feito(A);
  await toca(A, 'Refazer'); await toca(A, 'Desfazer'); await toca(A, 'Limpar tudo'); await foto(A, '04-limpar'); await toca(A, 'Apagar'); assert.equal(await nTracos(A), 0); await toca(A, 'Desfazer'); assert.equal(await feito(A), antes);
  await A.getByRole('button', { name: 'Menu' }).click(); await toca(A, 'Pausar'); await tela(A, 'pausa'); await toca(A, 'Continuar'); await A.waitForSelector('#ed canvas'); assert.equal(await feito(A), antes);
  await A.reload(); await A.waitForSelector('#ed canvas'); await dorme(200); assert.equal(await feito(A), antes); assert.deepEqual(await A.evaluate(() => [scrollX, scrollY, visualViewport.scale]), [0, 0, 1]);
  await foto(A, '05-desenhar'); await desenha(p[1], CASA); await foto(p[1], '06-desenhar-frase'); await desenha(p[2], BICHO.slice(0, 3));
  // Mouse no quarto celular; ele não entrega: o tempo acaba e o desenho vai sozinho.
  const f = await caixa(p[3]); await p[3].mouse.move(...f([.2, .2])); await p[3].mouse.down(); await p[3].mouse.move(...f([.8, .3]), { steps: 6 }); await p[3].mouse.move(...f([.4, .8]), { steps: 6 }); await p[3].mouse.up();
  const obras = []; for (const q of p) obras.push(await feito(q)); for (const q of p.slice(0, 3)) await toca(q, 'Entregar desenho');
  await A.getByText('Entregue').waitFor(); await foto(A, '07-entregue');
  // Volta ao desenho entregue, que continua lá, e entrega de novo.
  await toca(A, 'Voltar a desenhar'); await A.waitForSelector('#ed canvas'); assert.equal(await feito(A), obras[0]); await dorme(300); await toca(A, 'Entregar desenho'); await A.getByText('Entregue').waitFor(); await foto(telao, '08-desenhar-telao');
  await A.getByRole('button', { name: 'Menu' }).click(); await toca(A, 'Seguir sem esperar'); await p[3].waitForSelector('.olha');
  const chegou = []; for (const q of p) { await q.waitForSelector('.olha .desenho'); chegou.push(await recebido(q)); } assert.deepEqual([...chegou].sort(), [...obras].sort()); chegou.forEach((c, i) => assert.notEqual(c, obras[i]));
  await foto(p[1], '09-escrever'); await p[2].evaluate(() => scrollTo(0, 0)); for (const [i, q] of p.entries()) { await q.fill('textarea', TEXTOS[i]); await q.locator('textarea').press('Enter'); }
  // Segunda volta: um não faz nada.
  for (const q of p) await q.waitForSelector('#ed canvas'); for (const q of p.slice(0, 3)) { await desenha(q, CASA); await toca(q, 'Entregar desenho'); } await A.getByText('Entregue').waitFor();
  await A.getByRole('button', { name: 'Menu' }).click(); await toca(A, 'Seguir sem esperar'); await p[0].waitForSelector('.olha,.mesa');
  for (const [i, q] of p.entries()) { if (await q.locator('.mesa').count()) { await desenha(q, CASA.slice(0, 2)); await toca(q, 'Entregar desenho'); } else { await q.fill('textarea', TEXTOS[3 - i]); await toca(q, 'Entregar'); } }
  await tela(telao, 'pagina');

  const dono = async () => { for (let i = 0; i < 30; i++) { for (const q of p) if (await q.locator('.pe > button').count()) return q; await dorme(100); } throw Error('ninguém vira a página'); };
  let branca = false;
  for (let c = 0; c < 4; c++) {
    const D = await dono(), O = p.find(q => q !== D);
    for (let k = 0; k < 5; k++) {
      await D.waitForSelector(`.pontos i.foi:nth-child(${k + 1}):not(.foi ~ .foi:nth-child(${k + 2}))`); if (!c && k === 1) { await dorme(450); await foto(telao, '11-redesenhando-telao'); }
      const vazia = await D.locator('.branca').count(); if (!c || vazia && !branca) { await dorme(k % 2 && !vazia ? 1900 : 750); const n = vazia ? '14-branca' : `1${k ? k === 1 ? 2 : k === 2 ? 3 : 5 : 0}-pagina${k}`; if (k < 3 || vazia) { await foto(k ? D : O, n); await foto(telao, n + '-telao'); await mede(D, n); } branca ||= !!vazia; }
      await D.locator('.pe > button').click(); if (k < 4) await D.waitForSelector(`.pontos i.foi:nth-child(${k + 2})`);
    }
    await tela(D, 'voto'); if (!c) { await dorme(150); await foto(D, '16-voto'); await foto(telao, '17-voto-telao'); await mede(D, 'voto'); }
    for (const [i, q] of p.entries()) { await q.locator('button.mini').nth(c % 2 ? 0 : i % 2).click(); if (!c && !i) { await q.getByText('Voto dado').waitFor(); await foto(q, '18-votou'); } }
  }
  await tela(telao, 'fim'); await tela(p[0], 'fim'); await dorme(200); await p[0].screenshot({ path: 'fotos/rabisco/19-fim.png', fullPage: true }); await dorme(2000); await foto(telao, '20-fim-telao'); { const qual = () => telao.evaluate(() => [...document.querySelectorAll('.top section')].findIndex(s => s.classList.contains('viva'))), i = await qual(); assert.equal(await telao.locator('.top section:visible').count(), 1); await dorme(5000); assert.notEqual(await qual(), i, 'o fim não passou para o próximo'); await foto(telao, '20-fim-telao-2'); } await mede(telao, 'fim telão').then(m => assert.ok(m[2] <= m[3], 'fim não cabe na TV ' + m)); await mede(p[0], 'fim');

  // Doze pessoas, volta completa: o álbum mais cheio.
  await toca(p[0], 'Trocar de jogo'); await p[0].locator('dialog').getByRole('button', { name: 'Telefone Rabiscado' }).click(); await tela(p[0], 'lobby'); await toca(p[0], 'Volta completa'); const robos = [], post = m => fetch(`${base}/api/salas/${cod}/acao`, { method: 'POST', body: JSON.stringify(m) });
  const D = [[6, 2, 200, 300, 100, -80, 100, 80, -100, 80, -100, -80], [0, 1, 420, 200, 60, 0, 0, 60, -60, 0, 0, -60], [4, 1, 50, 520, 500, 10]];
  for (const nome of ['Conceição Alves', 'Duda', 'Edu', 'Fabi', 'Gustavo Henrique', 'Helô', 'Iara', 'João Pedro']) {
    const { token } = await (await fetch(`${base}/api/salas/${cod}/entrar`, { method: 'POST', body: JSON.stringify({ nome }) })).json(), w = new WebSocket(`${base.replace('http', 'ws')}/api/salas/${cod}/ws?token=${token}`); let fiz;
    w.on('message', b => { if (b[0] !== 123) return; const v = JSON.parse(b), d = v.d; if (!d?.sug && !d?.recebi || fiz === d.passo) return; fiz = d.passo; post({ token, a: 'entregar', passo: d.passo, x: d.recebi?.t === 'frase' ? D : TEXTOS[d.passo % 4] }); }); robos.push(w);
  }
  await p[0].getByText('João Pedro').first().waitFor(); await toca(p[0], 'começar'); await tela(telao, 'frase'); await foto(telao, '21-doze-telao');
  for (let k = 0; k <= 12; k++) for (const q of p) { await q.waitForSelector(!k ? '.sug' : k % 2 ? '#ed canvas' : '.olha'); if (k % 2) { await risca(q, CASA[0][1]); await toca(q, 'Entregar desenho'); } else { await q.fill('textarea', TEXTOS[k % 4]); await toca(q, k ? 'Entregar' : 'Começar o caderno'); } }
  await tela(telao, 'pagina'); await foto(telao, '22-doze-pagina-telao'); for (let k = 0; k < 13; k++) { await p[0].getByRole('button', { name: 'Menu' }).click(); await toca(p[0], 'Seguir sem esperar'); await dorme(270); }
  await tela(telao, 'voto'); await dorme(200); await mede(telao, 'voto telão').then(m => assert.ok(m[2] <= m[3], 'voto não cabe na TV ' + m)); await foto(telao, '23-doze-voto-telao'); await p[1].screenshot({ path: 'fotos/rabisco/24-doze-voto.png', fullPage: true }); await mede(p[1], 'doze voto'); robos.forEach(w => w.close());
  console.log(`roteiro: ${Math.round((Date.now() - t0) / 1000)} s`);
}, { largura: 360, altura: 640 });
