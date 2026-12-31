// Defeitos da base que já aconteceram: pausa apagava o que se digitava, e telão num aparelho que joga recebia o segredo da pessoa.
import { comSala } from './navegador.mjs';
await comSala('umadica', ['Ana', 'Beto', 'Caio'], async ({ p, telao, foto, toca, dorme }) => {
  await foto(p[0], 'lobby'); await foto(telao, 'lobby-telao'); await toca(p[0], 'começar');
  await p[0].waitForSelector('#app[data-tela=dicas]'); await dorme(300);
  let q; for (const x of p) if (await x.locator('.dica').count()) q = x;
  const pal = await q.locator('.palavra strong').textContent();
  await q.locator('.dica').first().fill('girassol'); await toca(p[0], 'Menu'); await toca(p[0], 'Pausar'); await q.getByText('Pausado').waitFor(); await toca(p[0], 'Continuar'); await q.waitForSelector('.dica');
  if (await q.locator('.dica').first().inputValue() !== 'girassol') throw Error('a pausa apagou o texto');
  const dados = []; q.on('websocket', w => w.on('framereceived', f => dados.push(String(f.payload)))); await q.goto(q.url() + '?telao'); await q.waitForSelector('main.telao[data-tela=dicas]'); await dorme(500);
  if (!dados.some(d => d[0] === '{')) throw Error('não li a conexão'); if (dados.some(d => d.includes(pal))) throw Error('o telão recebeu a palavra');
});
console.log('ok');
