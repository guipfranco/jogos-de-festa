// Lobby de dois jogos com os pacotes, em 360 px, e a versão de um celular do Impostor.
import { comSala } from './navegador.mjs';
const rola = async (q, onde) => { const r = await q.evaluate(() => ({ lado: document.documentElement.scrollWidth - innerWidth, baixos: [...document.querySelectorAll('.fichas button')].map(b => b.getBoundingClientRect().height).filter(h => h < 44).length, n: document.querySelectorAll('.fichas button').length })); if (r.lado > 0 || r.baixos || r.n !== 6) throw Error(onde + ': ' + JSON.stringify(r)); };
const ligados = q => q.locator('.fichas [aria-pressed=true]').allInnerTexts();
const inteira = async (q, f) => { const a = await q.evaluate(() => document.documentElement.scrollHeight); await q.setViewportSize({ width: 360, height: a }); await f(); await q.setViewportSize({ width: 360, height: 640 }); };
await comSala('espioes', ['Ana', 'Beto', 'Caio'], async ({ p, base, foto, toca, dorme }) => {
  const [a] = p, liga = async t => { await a.locator('.fichas button', { hasText: t }).click(); await dorme(350); };
  await liga('Praia'); await liga('Minas'); if ((await ligados(a)).join() !== 'Geral,Praia,Minas Gerais') throw Error(await ligados(a)); await rola(a, 'espioes'); await inteira(a, () => foto(a, 'pacotes-lobby'));
  await liga('Praia'); await liga('Minas'); await liga('Geral'); await a.getByText('Deixe pelo menos um ligado.').waitFor();
  await toca(a, 'Trocar de jogo'); await a.locator('#dlg [data-m*="duelo"]').click(); await a.getByText('Rodadas de duelo').waitFor(); await liga('Só adultos'); await rola(a, 'duelo'); await inteira(a, () => foto(a, 'pacotes-lobby-duelo'));
  await toca(a, 'começar'); await a.locator('textarea').waitFor();
  // Um celular só: guarda antiga, sem a opção, abre; liga, joga e completa as opções.
  await a.evaluate(() => localStorage.setItem('impostor-um', JSON.stringify({ tela: 'nomes', gente: ['Ana', 'Beto', 'Caio'].map(nome => ({ nome, pontos: 0 })), cfg: { rodadas: 3, impostores: 1, ve: 'categoria' }, usadas: { lista: [1, 2] }, d: null })));
  await a.goto(base + '/impostor-um.html'); await a.locator('.fichas').waitFor(); if ((await ligados(a)).join() !== 'Geral') throw Error('um: ' + await ligados(a));
  await a.locator('.fichas button', { hasText: 'Geral' }).click(); await a.getByText('Deixe pelo menos um').waitFor(); await a.locator('.fichas button', { hasText: 'Praia' }).click(); await a.locator('.fichas button', { hasText: 'Geral' }).click(); if ((await ligados(a)).join() !== 'Praia') throw Error('um: ' + await ligados(a));
  await rola(a, 'um'); await inteira(a, () => foto(a, 'pacotes-um-celular')); await toca(a, 'Começar');
  const { LISTAS } = await import('../public/jogos/impostor/comum.js'), g = await a.evaluate(() => JSON.parse(localStorage.getItem('impostor-um'))); if (!LISTAS.praia.some(i => i.p === g.d.carta.certa)) throw Error('fora do pacote: ' + g.d.carta.certa);
  // Vai direto à acusação do impostor, para ver as oito opções.
  await a.evaluate(() => { const g = JSON.parse(localStorage.getItem('impostor-um')); g.tela = 'acusar'; localStorage.setItem('impostor-um', JSON.stringify(g)); }); await a.reload();
  await a.locator(`#acusa input[value="${g.d.imp[0]}"]`).check({ force: true }); await toca(a, 'Confirmar'); await a.locator('[data-a=chance]').click(); await a.locator('#palpite').waitFor(); if (await a.locator('#palpite input').count() !== 8) throw Error('opções'); await foto(a, 'pacotes-um-celular-chance');
}, { largura: 360, altura: 640 });
console.log('ok');
process.exit(0); // A partida de Duelo aberta deixa o relógio do servidor local andando.
