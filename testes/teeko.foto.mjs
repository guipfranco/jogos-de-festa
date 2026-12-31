// Uma partida com 4 celulares (um de 360 x 640) e outra com 8 pessoas (4 só pela rede).
import assert from 'node:assert/strict'; import WebSocket from 'ws'; import { comSala } from './navegador.mjs'; import { CASA } from '../jogos/teeko/conteudo.js';
const arco = (x, y, r, a = 0, b = 6.4, n = 18) => Array.from({ length: n }, (_, i) => { const t = a + (b - a) * i / (n - 1); return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
const DES = [
  [[['Marrom', 'Traço grosso'], arco(.45, .55, .2)], [['Preto', 'Traço médio'], arco(.72, .4, .1)], [[], [[.76, .38], [.77, .39]]], [[], [[.35, .73], [.33, .9]]], [[], [[.55, .73], [.57, .9]]], [['Vermelho'], arco(.72, .22, .07, 3.1, 6.3)]],
  [[['Azul', 'Traço grosso'], arco(.5, .45, .3)], [['Preto', 'Traço médio'], [[.38, .4], [.4, .4]]], [[], [[.6, .4], [.62, .4]]], [[], arco(.5, .5, .14, .3, 2.8)], [['Verde'], [[.2, .9], [.5, .75], [.8, .9]]]],
  [[['Amarelo', 'Traço grosso'], arco(.5, .5, .25)], [['Vermelho'], [[.3, .2], [.5, .05], [.7, .2]]], [['Preto', 'Traço médio'], [[.4, .45], [.42, .45]]], [[], [[.35, .65], [.5, .58], [.65, .65]]]],
  [[['Preto', 'Traço grosso'], [[.2, .8], [.5, .15], [.8, .8], [.2, .8]]], [['Rosa'], arco(.5, .58, .1)], [['Borracha'], [[.1, .7], [.9, .7]]]],
];
const FR = ['Eu avisei', 'Deus me livre, mas quem me dera de novo', 'Vende-se', 'Hoje não', 'Metade gente, metade boleto', 'Socorro', 'Orgulho da vovó', 'Ação, emoção e pão', 'Só vim pela comida mesmo e já vou'];
let i = 0;
await comSala('teeko', ['Ana', 'Guilherme', 'Maria Aparecida', 'Zé'], async ({ p, telao, foto, toca, dorme, base, sala, erros }) => {
  const cod = sala.slice(-4), tela = async t => { for (const q of [...p, telao]) await q.waitForSelector(`#app[data-tela=${t}]`); await dorme(200); };
  const mede = async (q, n, cabe) => { const m = await q.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight, [...document.querySelectorAll('#app button')].filter(b => b.offsetWidth && (b.offsetHeight < 43.5 || b.offsetWidth < 43.5)).map(b => b.textContent || b.ariaLabel), [...document.querySelectorAll('.dizer')].filter(e => e.firstChild.offsetHeight > e.offsetHeight + 1 || e.firstChild.offsetWidth > e.offsetWidth + 1).map(e => e.textContent)]); console.log(n, 'sobra', m[1]); if (m[0] > 0) erros.push(`${n} rola de lado ${m[0]}`); if (cabe && m[1] > 0) erros.push(`${n} passa ${m[1]}`); if (m[2].length && q !== telao) erros.push(`${n} alvo pequeno: ${m[2]}`); if (m[3].length) erros.push(`${n} frase não cabe: ${m[3]}`); };
  const tira = async (q, n, cabe) => { await mede(q, n, cabe); await foto(q, n); };
  const risca = async (q, d) => { for (const [bs, pts] of d) { for (const b of bs) await q.getByRole('button', { name: b, exact: true }).click(); const b = await q.locator('#ed canvas').boundingBox(), f = ([x, y]) => [b.x + b.width * x, b.y + b.height * y]; await q.mouse.move(...f(pts[0])); await q.mouse.down(); for (const k of pts.slice(1)) await q.mouse.move(...f(k)); await q.mouse.up(); } };
  const entrega = async q => { const n = await q.locator('.mesa').getAttribute('data-n'); await toca(q, 'Entregar desenho'); await q.waitForFunction(n => document.querySelector('.mesa')?.dataset.n !== n, n); await dorme(80); };
  const escreve = async q => { const c = q.locator('#ff textarea'), id = await c.getAttribute('id'); await c.fill(FR[i++ % FR.length]); await toca(q, 'Mandar frase'); await q.waitForFunction(x => !document.getElementById(x), id); };
  // Só vale na etapa de agora: na seguinte o relógio volta ao certo.
  const adianta = async q => { const t = await q.locator('#app').getAttribute('data-tela'); await toca(p[0], 'Menu'); await toca(p[0], 'Pausar'); await q.getByText('Pausado').waitFor(); await q.evaluate(t => { const s = document.getElementById('tempo').textContent.split(':').map(Number), seg = s.length > 1 ? s[0] * 60 + s[1] : s[0], o = performance.now.bind(performance); performance.now = () => o() + ([t, 'pausa'].includes(document.getElementById('app').dataset.tela) ? (seg - 3) * 1000 : 0); }, t); await toca(p[0], 'Continuar'); };
  await p[3].setViewportSize({ width: 360, height: 640 });
  await tira(p[0], '01-lobby'); await tira(telao, '01-lobby-telao', true); await toca(p[0], 'começar'); await tela('desenhar');
  await tira(telao, '02-desenhar-telao', true); await toca(p[3], 'Me dá uma ideia'); await p[3].getByText('Outra ideia').waitFor(); await risca(p[3], DES[3]); await tira(p[3], '02-desenhar-360', true);
  // Recarregar não perde o desenho.
  await p[3].reload(); await p[3].waitForSelector('#ed canvas'); assert.ok(await p[3].getByRole('button', { name: 'Desfazer' }).isEnabled(), 'desenho perdido ao recarregar'); await entrega(p[3]); assert.ok(await p[3].getByRole('button', { name: 'Desfazer' }).isDisabled(), 'a folha veio usada');
  for (const [k, q] of p.slice(0, 3).entries()) { await risca(q, DES[k]); if (!k) await tira(q, '02-desenhar', true); await entrega(q); await risca(q, DES[(k + 1) % 4]); await entrega(q); }
  await tira(p[0], '03-adianta'); await toca(p[0], 'Me dá uma ideia'); await p[0].locator('.ideia').waitFor(); await tira(p[0], '03-ideia'); await toca(p[0], 'Usar'); assert.ok(await p[0].locator('#ff textarea').inputValue());
  // O segundo desenho do último não é entregue: vai sozinho.
  await risca(p[3], DES[2]); await adianta(p[3]); await tela('frases'); await tira(telao, '04-frases-telao', true); await tira(p[3], '04-frases-360', true);
  for (const q of p) while (await q.locator('#ff textarea').count()) { if (q === p[3] && await q.locator('input[name=n]').inputValue() === '2') break; await escreve(q); }
  await tira(p[1], '05-frases-espera'); await p[3].locator('#ff textarea').fill('Foi sozinha'); await adianta(p[3]); await tela('montar');
  await tira(p[3], '06-montar-360', true); await tira(p[0], '06-montar', true); await tira(telao, '06-montar-telao', true); await p[0].locator('.troca button').nth(1).click(); await p[0].locator('.troca button').nth(3).click(); await p[0].locator('.panos button').nth(1).click(); await foto(p[0], '07-montar-preta');
  for (const [k, q] of p.entries()) { if (k) await q.locator('.panos button').nth(k + 2).click(); if (k < 3) await toca(q, 'Mandar para o ringue'); } await p[0].getByText('Camiseta na fila').waitFor(); await tira(p[0], '08-na-fila'); await adianta(p[3]); await tela('luta');
  let n = 0; const lutas = async (seg, pre, robos) => {
    for (let l = 0; l < 20 && await telao.locator('#app').getAttribute('data-tela') === 'luta'; l++) {
      n++; const vota = [], dono = []; for (const q of p) (await q.locator('button.canto').count() ? vota : dono).push(q);
      if (n < 4 || robos && l < 2) { await tira(telao, `${pre}-luta-${n}-telao`, true); await tira(vota.at(-1), `${pre}-luta-${n}`, true); if (dono[0]) await foto(dono[0], `${pre}-luta-${n}-dono`); }
      const cinto = await telao.locator('.placa').textContent(); for (const [k, q] of vota.entries()) { const b = q.locator('button.canto').nth((n + k) % 3 ? 0 : 1); if (k === vota.length - 1 && !robos && n === 1) await tira(vota[0], `${pre}-votei`); await b.click().catch(() => {}); } if (robos) await robos(cinto);
      await tela('golpe'); if (n === 1) { await dorme(150); await foto(telao, `${pre}-golpe-meio-telao`); } await dorme(1300); if (n < 3 || robos && l < 3) { await tira(telao, `${pre}-golpe-${n}-telao`, true); await tira(p[3], `${pre}-golpe-${n}-360`); }
      await p[l % 4].locator('.pe .go').click(); await dorme(300);
    }
  };
  await lutas(0, '10'); await tela('campea'); await dorme(600); await tira(p[3], '11-campea-360'); await tira(telao, '11-campea-telao', true); await toca(p[1], 'Próximo torneio'); await tela('desenhar'); await foto(p[0], '12-torneio-2');
  const pula = async ate => { for (let g = 0; g < 90 && await telao.locator('#app').getAttribute('data-tela') !== ate; g++) { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem esperar'); await dorme(150); } await tela(ate); };
  await pula('campea'); await toca(p[2], 'Ir para a grande final'); await tela('luta'); await tira(p[0], '13-final'); await tira(telao, '13-final-telao', true); await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem esperar'); await tela('golpe'); await dorme(1300); await tira(telao, '13-final-golpe-telao', true); await toca(p[1], 'Ver a grande'); await tela('fim'); await tira(p[0], '14-fim'); await tira(p[3], '14-fim-360'); await p[3].screenshot({ path: 'fotos/teeko/14-fim-360-inteira.png', fullPage: true }); await tira(telao, '14-fim-telao', true);
  // Mesa cheia: 8 pessoas, as outras 4 pela rede.
  await toca(p[0], 'Voltar para a sala'); await tela('lobby'); const vis = {}, envia = (cam, m) => fetch(`${base}/api/salas/${cod}/${cam}`, { method: 'POST', body: JSON.stringify(m) }).then(r => r.json()), robos = [];
  for (const nome of ['Conceição', 'Dona Neide', 'Heitor Augusto', 'Bia']) { const { token } = await envia('entrar', { nome }), w = new WebSocket(`${base.replace('http', 'ws')}/api/salas/${cod}/ws?token=${token}`); w.on('message', b => { try { vis[token] = JSON.parse(b); } catch {} }); robos.push({ token, w }); }
  await p[0].getByText('Bia').first().waitFor(); await toca(p[0], 'começar'); await tela('desenhar');
  for (const [k, r] of robos.entries()) for (const m of [0, 1]) await envia('acao', { token: r.token, a: 'entregar', r: 1, n: m, x: CASA[k * 2 + m] }); for (const [k, r] of robos.entries()) for (const m of [0, 1, 2]) await envia('acao', { token: r.token, a: 'frase', r: 1, n: m, t: FR[(k * 3 + m) % FR.length] });
  await pula('montar'); for (const [k, r] of robos.entries()) await envia('acao', { token: r.token, a: 'montar', r: 1, d: 0, f: 0, c: k + 1 }); await pula('luta'); n = 10;
  await lutas(0, '20', async () => { for (const [k, r] of robos.entries()) if (vis[r.token]?.tela === 'luta') await envia('acao', { token: r.token, a: 'votar', passo: vis[r.token].d.passo, k: k % 2 }); await dorme(100); if (await telao.locator('#app').getAttribute('data-tela') === 'luta') { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem esperar'); } });
  await tela('campea'); await dorme(500); await tira(telao, '21-cheia-campea-telao', true); await pula('fim'); await tira(telao, '22-cheia-fim-telao', true); await tira(p[3], '22-cheia-fim-360'); for (const r of robos) r.w.close();
  await p[0].goto(base + '/?jogo=teeko'); await dorme(600); await foto(p[0], '30-pagina'); await telao.goto(base); await telao.locator('.cartaz').filter({ hasText: 'Tee K.O.' }).first().scrollIntoViewIfNeeded(); await dorme(500); await foto(telao, '30-inicio-telao');
});
