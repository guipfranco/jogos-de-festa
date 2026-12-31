// A jornada da sala: gente demais, trocar de jogo, menu com pergunta, telão que se desfaz, volta pela página inicial e conexão que morre calada.
import { comSala } from './navegador.mjs';
await comSala('fogos', ['Ana', 'Guilherme'], async ({ p: [a, b], telao, foto, toca, dorme, base, sala, erros }) => {
  const ok = (v, o) => { if (!v) erros.push(o); }, cod = sala.slice(-4), entra = nome => fetch(`${base}/api/salas/${cod}/entrar`, { method: 'POST', body: JSON.stringify({ nome }) });
  const tira = async (q, n) => { const [x, y] = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(x <= y, `${n} rola de lado: ${x} > ${y}`); await foto(q, 'jornada-' + n); };
  await a.setViewportSize({ width: 360, height: 640 }); ok(await a.locator('[data-a=comecar]').evaluate(e => e.getBoundingClientRect().bottom <= innerHeight), 'começar fora da tela'); await tira(a, '1-sala');
  // Celular com a conexão muda: o servidor fala e ele não ouve.
  const c = await (await a.context().browser().newContext({ viewport: { width: 360, height: 640 } })).newPage(); let mudo = 0, abertas = 0;
  await c.routeWebSocket(/\/ws/, w => { const n = ++abertas, s = w.connectToServer(); w.onMessage(m => { if (n > mudo) s.send(m); }); s.onMessage(m => { if (n > mudo) w.send(m); }); });
  await c.goto(sala); await c.fill('#nome', 'Zé'); await c.click('#entra button'); await c.waitForSelector('.gente'); mudo = abertas;
  await toca(a, 'começar'); await dorme(400); ok(await c.locator('#app').getAttribute('data-tela') === 'lobby', 'a conexão não ficou muda');
  const t = Date.now(); await c.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await c.locator('#app:not([data-tela=lobby])').waitFor(); console.log('voltou em', Date.now() - t, 'ms'); await c.context().close();
  await toca(a, 'Menu'); await tira(a, '2-menu'); await a.getByRole('button', { name: 'Encerrar' }).click(); await tira(a, '3-certeza'); await toca(a, 'Fechar'); ok(await a.locator('#app').getAttribute('data-tela') !== 'lobby', 'encerrou sem confirmar'); await toca(a, 'Menu'); await toca(a, 'Encerrar'); await a.locator('#app[data-tela=lobby]').waitFor();
  for (const n of ['Maria', 'Duda', 'Rô', 'Caio']) await entra(n); await a.getByText('vocês são 7').waitFor(); ok(await a.locator('[data-a=comecar]').isDisabled(), 'deixa começar com 7'); await tira(a, '4-demais');
  await toca(a, 'Trocar de jogo'); await tira(a, '5-trocar'); await a.locator('dialog .apagado').first().scrollIntoViewIfNeeded(); await tira(a, '5-trocar-fim'); await toca(a, 'Fechar'); await toca(a, 'Como se joga'); await a.locator('main ol').waitFor(); await tira(a, '6-regras');
  for (let i = 0; i < 11; i++) await entra('Convidada ' + i); await dorme(300); await tira(telao, '7-telao-18');
  await toca(telao, 'Sair do telão'); await telao.locator('#nome').waitFor(); await telao.reload(); await telao.locator('#nome').waitFor(); await toca(telao, 'telão'); await telao.locator('.telao .codigo').waitFor();
  await b.goto(base); await b.getByText('Voltar para a sala').waitFor(); await tira(b, '8-inicio'); await b.locator('[data-id=duelo]').click(); await b.locator('#cria').waitFor(); await b.goBack(); await b.locator('.jogos').waitFor(); await b.getByText('Voltar para a sala').click(); await b.locator('.gente').waitFor();
});
console.log('ok');
