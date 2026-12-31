// Uma partida com 4 celulares (um de 360 x 640) e outra com 10 pessoas (6 só pela rede). ROBOS=5 faz a segunda com 9, que tem um trio.
import assert from 'node:assert/strict'; import { comSala } from './navegador.mjs';
const F = ['Escondi um frango assado debaixo da cama e culpei o cachorro', 'Eu roubaria todos os iogurtes e sairia dançando', 'Meu cabelo ficou igual a um abacaxi triste', 'O tio Jorge toma cerveja e chora ouvindo sertanejo', 'Comi formiga achando que era pimenta, e gostei', 'Eu grito com o roteador até ele ter medo de mim',
  'Digo que deixei o feijão no fogo desde terça-feira', 'Compraria um pônei, dois ventiladores e muito queijo', 'Quero um velório com pagode, pastel e mágico', 'Tem um controle remoto de uma televisão que já morreu', 'Caí da escada segurando um bolo de três andares', 'Perguntaria se lá também tem boleto e segunda-feira', 'Briguei com minha irmã por causa da última coxinha', 'Consigo adivinhar o cheiro de qualquer sapato', 'Tinha pavor do homem do gás e da loira do banheiro'];
let i = 0; const frase = () => F[i++ % F.length], ROBOS = +(process.env.ROBOS ?? 6), DUELOS = Math.floor((4 + ROBOS) / 2);
await comSala('jobjob', ['Ana', 'Guilherme', 'Maria Aparecida', 'Zé'], async ({ p, telao, foto, toca, dorme, base, sala, erros }) => {
  const cod = sala.slice(-4), tela = async t => { for (const q of [...p, telao]) await q.waitForSelector(`#app[data-tela=${t}]`); await dorme(150); };
  const mede = async (q, n, cabe) => { const m = await q.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight, [...document.querySelectorAll('#app button')].filter(b => b.offsetWidth && (b.offsetHeight < 43.5 || b.offsetWidth < 43.5)).map(b => b.textContent)]); console.log(n, 'sobra', m[1]); if (m[0] > 0) erros.push(`${n} rola de lado ${m[0]}`); if (cabe && m[1] > 0) erros.push(`${n} passa ${m[1]}`); if (m[2].length && q !== telao) erros.push(`${n} alvo pequeno: ${m[2]}`); };
  const tira = async (q, n, cabe) => { await mede(q, n, cabe); await foto(q, n); };
  const escreve = async q => { const c = q.locator('textarea'), id = await c.getAttribute('id'); await c.fill(frase()); await toca(q, 'Enviar'); await q.waitForFunction(x => !document.getElementById(x), id); };
  const monta = async (q, n, lig = []) => {
    const k = await q.locator('.mesa').getAttribute('data-q');
    for (let a = 0; a < n; a++) {
      const b = q.locator('.tira').nth(a % 4).locator('button:not([disabled])'), c = await b.count(); if (!c) continue;
      await b.nth(Math.min(c - 1, a % 3 + 1)).click(); if (lig[a]) await q.locator('.ligacao').getByText(lig[a], { exact: true }).click();
    }
    return k;
  };
  const entrega = async (q, k) => { await toca(q, 'Entregar'); await q.waitForFunction(k => document.querySelector('.mesa')?.dataset.q !== k, k); };
  await p[3].setViewportSize({ width: 360, height: 640 });
  await tira(p[0], '01-lobby'); await tira(telao, '01-lobby-telao', true); await toca(p[0], 'começar'); await tela('gelo');
  await tira(p[3], '02-gelo-360', true); await tira(telao, '02-gelo-telao', true);
  for (const q of p.slice(0, 3)) while (await q.locator('textarea').count()) await escreve(q); await tira(p[0], '03-gelo-espera'); await escreve(p[3]); await escreve(p[3]);
  // O último digita e não manda: o relógio dele é adiantado e a frase vai sozinha.
  await p[3].locator('textarea').fill('Minha tia');
  // Só vale na etapa de agora: na seguinte o relógio volta ao certo.
  const adianta = async q => { const t = await q.locator('#app').getAttribute('data-tela'); await toca(p[0], 'Menu'); await toca(p[0], 'Pausar'); await q.getByText('Pausado').waitFor(); await q.evaluate(t => { const s = document.getElementById('tempo').textContent.split(':').map(Number), seg = s.length > 1 ? s[0] * 60 + s[1] : s[0], o = performance.now.bind(performance); performance.now = () => o() + ([t, 'pausa'].includes(document.getElementById('app').dataset.tela) ? (seg - 3) * 1000 : 0); }, t); await toca(p[0], 'Continuar'); };
  await adianta(p[3]); await tela('montar');
  await tira(p[3], '04-montar-vazio-360', true); await tira(telao, '04-montar-telao', true); let k = await monta(p[3], 5, ['e', 'com', 'não']); await tira(p[3], '05-montar-360', true);
  await toca(p[3], 'Desfazer'); const antes = await p[3].locator('.frase button').count(); await p[3].locator('.frase button').first().click(); assert.equal(await p[3].locator('.frase button').count(), antes - 1); await toca(p[3], 'Desfazer'); assert.equal(await p[3].locator('.frase button').count(), antes);
  await p[3].reload(); await p[3].waitForSelector('.frase button'); assert.equal(await p[3].locator('.frase button').count(), antes, 'rascunho perdido ao recarregar'); await entrega(p[3], k); k = await monta(p[3], 11, ['de', 'e', 'a', 'com', 'o', 'que', '!']); await tira(p[3], '06-montar-cheio-360', true); await entrega(p[3], k); await tira(p[3], '07-entregue-360');
  k = await monta(p[0], 4, ['o']); await tira(p[0], '05-montar'); await entrega(p[0], k); k = await monta(p[0], 3); await entrega(p[0], k);
  for (const n of [6, 2]) { k = await monta(p[1], n, ['um', 'para']); await entrega(p[1], k); }
  k = await monta(p[2], 5, ['é']); await entrega(p[2], k); await monta(p[2], 4, ['sem']); await adianta(p[2]); await tela('votar');
  for (let d = 1; d <= 4; d++) {
    const vota = [], dono = []; for (const q of p) (await q.locator('button.folha').count() ? vota : dono).push(q); assert.equal(vota.length, 2);
    if (d < 3) { await tira(vota.at(-1), `08-votar-${d}`); await tira(telao, `08-votar-${d}-telao`, true); await foto(dono[0], `08-votar-${d}-autor`); }
    await vota[0].locator('button.folha').first().click(); await vota[0].getByText('Voto enviado').waitFor(); if (d === 1) await foto(vota[0], '09-votei'); await vota[1].locator('button.folha').nth(d % 2).click(); await tela('revelar'); await dorme(1500);
    if (d < 4) { await tira(p[3], `10-revelar-${d}-360`); await tira(telao, `10-revelar-${d}-telao`, true); }
    await p[d % 4].locator('.pe .go').click(); await tela(d < 4 ? 'votar' : 'placar');
  }
  await tira(p[1], '11-placar'); await toca(p[1], 'Próxima rodada'); await tela('gelo');
  const ateOFim = async () => { for (let g = 0; g < 40 && await telao.locator('#app').getAttribute('data-tela') !== 'fim'; g++) { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem esperar'); await dorme(120); } await tela('fim'); };
  await ateOFim(); await tira(p[0], '12-fim'); await tira(p[3], '12-fim-360'); await tira(telao, '12-fim-telao', true);
  // Mesa cheia: as outras pessoas só pela rede.
  await toca(p[0], 'Voltar para a sala'); await tela('lobby'); const vis = {}, envia = (cam, m) => fetch(`${base}/api/salas/${cod}/${cam}`, { method: 'POST', body: JSON.stringify(m) }).then(r => r.json()), robos = [];
  const { default: WebSocket } = await import('ws'), nomes = ['Conceição', 'Edu', 'Dona Neide', 'Heitor Augusto', 'Francisca', 'Bia'].slice(0, ROBOS);
  for (const nome of nomes) { const { token } = await envia('entrar', { nome }), w = new WebSocket(`${base.replace('http', 'ws')}/api/salas/${cod}/ws?token=${token}`); w.on('message', b => { try { vis[token] = JSON.parse(b); } catch {} }); robos.push({ token, w }); }
  await p[0].getByText(nomes.at(-1)).first().waitFor(); await toca(p[0], 'começar'); await tela('gelo'); await dorme(300);
  for (const r of robos) for (const m of vis[r.token].d.minhas) await envia('acao', { token: r.token, a: 'responder', q: m.q, t: frase() }); for (const q of p) while (await q.locator('textarea').count()) await escreve(q); await tela('montar'); await dorme(300); await tira(telao, '20-cheia-montar-telao', true);
  for (const r of robos) { const d = vis[r.token].d; await envia('acao', { token: r.token, a: 'montar', q: d.minhas[0].q, l: Array.from({ length: 17 }, (_, a) => a % 3 === 2 ? [-1, a] : [a % 4, Math.floor(a / 4) + (a % 4 ? 0 : 1)]).filter(([a, b]) => a < 0 || d.tiras[a]?.[b]).slice(0, 15) }); } for (const q of p) { const k = await monta(q, 8, ['o', 'de', 'que']); await entrega(q, k); } await tela('votar');
  for (let d = 1; d <= DUELOS; d++) {
    const trio = await telao.locator('.d3').count(), n = trio ? 'trio' : d, ve = d < 4 || trio;
    if (ve) { await tira(telao, `21-cheia-votar-${n}-telao`, true); await tira(p[3], `21-cheia-votar-${n}-360`); } for (const q of p) if (await q.locator('button.folha').count()) await q.locator('button.folha').first().click(); for (const [a, r] of robos.entries()) await envia('acao', { token: r.token, a: 'votar', passo: vis[r.token].d.passo, k: a % 2 }); await tela('revelar'); await dorme(1500);
    if (ve) { await tira(telao, `22-cheia-revelar-${n}-telao`, true); await tira(p[3], `22-cheia-revelar-${n}-360`); } await p[1].locator('.pe .go').click(); await tela(d < DUELOS ? 'votar' : 'placar');
  }
  await ateOFim(); await tira(telao, '23-cheia-fim-telao', true); for (const r of robos) r.w.close();
  await p[0].goto(base + '/?jogo=jobjob'); await dorme(600); await foto(p[0], '30-pagina'); await telao.goto(base); await telao.locator('.cartaz').filter({ hasText: 'Job Job' }).first().scrollIntoViewIfNeeded(); await dorme(500); await foto(telao, '30-inicio-telao');
});
