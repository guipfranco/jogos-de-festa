// Página inicial, página do jogo, sala e troca de jogo: a cara da coleção. Fotos em fotos/_inicio.
import { mkdir } from 'node:fs/promises'; import { comSala } from './navegador.mjs'; import { LISTA } from '../public/jogos/indice.js';
const dir = 'fotos/_inicio'; await mkdir(dir, { recursive: true });
await comSala('duelo', ['Ana', 'Beto', 'Caio', 'Duda'], async ({ p: [a], telao, toca, dorme, base, erros }) => {
  const tira = async (q, n, inteira) => { await q.evaluate(() => document.fonts.ready); await dorme(200); const [x, y] = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); if (x > y) erros.push(`${n} rola de lado: ${x} > ${y}`); await q.screenshot({ path: `${dir}/${n}.png`, fullPage: !!inteira }); };
  await tira(a, '4-sala', true); await tira(telao, '5-sala-telao'); if (await telao.evaluate(() => document.documentElement.scrollHeight > innerHeight)) erros.push('a sala não cabe na TV: ' + await telao.evaluate(() => document.documentElement.scrollHeight)); await toca(a, 'Trocar de jogo'); await tira(a, '6-trocar'); await toca(a, 'Voltar');
  await a.locator('a.casa').click(); await a.locator('.mural').waitFor(); await a.getByText('Voltar para a sala').waitFor(); await tira(a, '1-inicio');
  // A capa é carregada quando chega perto da tela: percorre a página antes da foto inteira.
  await a.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } scrollTo(0, 0); }); await tira(a, '1-inicio-inteira', true);
  const n = () => a.locator('#mural .cartaz').count(), todos = await n(); // Cada número mostra só o que funciona com exatamente aquela gente.
  for (const q of [2, 3, 6, 11]) { const b = a.locator(`[data-n="${q}"]`); await b.click(); const ids = await a.locator('#mural [data-id]').evaluateAll(l => l.map(x => x.dataset.id)), certos = LISTA.filter(([, i]) => i.min <= q && i.max >= q).map(x => x[0]); if ([...ids].sort().join() !== certos.sort().join()) erros.push(`com ${q}: ${ids}`); if (await b.getAttribute('aria-pressed') !== 'true') erros.push('número não ficou marcado'); await tira(a, '2-com-' + q); await b.click(); }
  await toca(a, 'Coisa rápida'); const menos = await n(); if (!(menos > 0 && menos < todos)) erros.push(`filtro: ${menos} de ${todos}`); await toca(a, 'Coisa rápida');
  // A sala vai junto para outro jogo, sem ninguém entrar de novo.
  await a.locator('[data-id=mind]').click(); await a.locator('[data-leva]').waitFor(); await tira(a, '3-jogo', true); await a.locator('[data-leva]').click(); await a.waitForURL(/\/s\//); await telao.waitForSelector('body[data-jogo=mind]'); if (await a.locator('.gente li').count() !== 4) erros.push('a turma não foi junto');
  // Na página de um jogo também dá para entrar pelo código.
  const e = await (await a.context().browser().newContext({ viewport: { width: 360, height: 640 } })).newPage(), cod = a.url().match(/[A-Z]{4}$/)[0]; await e.goto(base + '/?jogo=teeko'); await e.locator('#entra').waitFor(); await tira(e, '3-jogo-codigo'); await e.locator('#cod').fill(cod.toLowerCase()); await e.locator('#entra button').click(); await e.waitForURL('**/s/' + cod); await e.waitForSelector('#nome, input[name=nome]'); await tira(e, '3-entrou-pelo-codigo'); if (await e.locator('#app form button').first().evaluate(b => b.offsetWidth < innerWidth - 60)) erros.push('o botão de entrar na sala ficou espremido'); await e.context().close();
  const c = await a.context().browser().newContext({ viewport: { width: 1280, height: 800 } }), q = await c.newPage(); await q.goto(base); await q.locator('.mural').waitFor(); await tira(q, '7-computador');
}, { largura: 360, altura: 640 });
console.log('ok');
