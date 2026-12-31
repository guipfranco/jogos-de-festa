// Nota no fim da partida, recado pelo Menu e a página /notas, em 2 dos 3 celulares e no telão.
import { comSala } from './navegador.mjs';
await comSala('duelo', ['Ana', 'Guilherme', 'Zé'], async ({ p, telao, foto, toca, dorme, base, erros }) => {
  const tela = () => p[0].locator('#app').getAttribute('data-tela'), confere = (ok, o) => { if (!ok) erros.push(o); };
  const larga = async q => { const [a, b] = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); confere(a <= b, `rola de lado: ${a} > ${b}`); };
  const tira = async (q, n) => { await larga(q); await foto(q, 'avaliacao-' + n); };
  await p[1].setViewportSize({ width: 360, height: 640 });
  await toca(p[1], 'Menu'); await toca(p[1], 'Avisar um problema'); await p[1].fill('#oque', 'O botão de votar sumiu'); await tira(p[1], '1-recado'); await toca(p[1], 'Enviar'); await p[1].locator('dialog').waitFor({ state: 'hidden' }); await dorme(150); await tira(p[1], '2-recado-foi');
  await p[0].evaluate(async () => { const { cod, token } = Object.entries(localStorage).map(([k, v]) => ({ cod: location.pathname.slice(-4).toUpperCase(), token: v })).find(x => /^[0-9a-f-]{36}$/.test(x.token)) ?? {}; window.vai = a => fetch(`/api/salas/${cod}/acao`, { method: 'POST', body: JSON.stringify({ token, a }) }); });
  await toca(p[0], 'começar'); for (let i = 0; i < 60 && await tela() !== 'fim'; i++) { await p[0].evaluate(() => window.vai('seguir')); await dorme(80); }
  confere(await tela() === 'fim', 'não chegou ao fim'); await p[1].locator('.de-novo').waitFor(); await tira(p[1], '3-fim'); await tira(telao, '3-fim-telao'); confere(!await telao.locator('.de-novo').count(), 'telão pede nota');
  await toca(p[1], 'Talvez'); await p[1].locator('#porque').fill('Divertido, mas as rodadas demoram'); await tira(p[1], '4-porque'); await p[1].locator('.de-novo form button').click(); await p[1].getByText('Anotado, obrigado.').waitFor(); await tira(p[1], '5-anotado');
  await toca(p[2], 'Sim'); await p[2].locator('#porque').waitFor(); await toca(p[0], 'Trocar de jogo').catch(() => p[0].evaluate(() => window.vai('lobby'))); await dorme(300); await tira(p[0], '6-depois');
  const n = telao; await n.setViewportSize({ width: 390, height: 780 }); await n.goto(base + '/notas#local'); await n.getByText('O botão de votar sumiu').waitFor(); await larga(n); await n.screenshot({ path: 'fotos/duelo/avaliacao-7-notas.png', fullPage: true });
});
console.log('ok');
