// Base: com um segredo aberto, o toque no botão de enviar fecha o segredo E manda o formulário.
import { comSala } from './navegador.mjs';
await comSala('topten', ['Ana', 'Beto', 'Caio', 'Duda'], async ({ p, toca, dorme }) => {
  await toca(p[0], 'começar'); await p[0].waitForSelector('#app[data-tela=tema]');
  for (const q of p) if (await q.locator('.temas button').count()) { await q.locator('.temas button').first().click(); break; }
  await p[0].waitForSelector('#app[data-tela=falar]'); await dorme(300);
  let c; for (const q of p) if (await q.locator('form[data-f=ordenar]').count()) c = q;
  if (!await c.locator('.segredo-base').count()) throw Error('quem ordena não tem número: o teste não vale');
  await c.locator('.segredo-base').click(); if (await c.locator('.segredo-base').getAttribute('aria-expanded') !== 'true') throw Error('o segredo não abriu');
  await c.locator('form[data-f=ordenar] .pe button').click(); await dorme(1200);
  const t = await c.locator('#app').getAttribute('data-tela'); if (t !== 'ordenar') throw Error('o envio se perdeu: ficou em ' + t);
  if (await c.locator('.segredo-base[aria-expanded=true]').count()) throw Error('o segredo continuou aberto');
}, { largura: 360, altura: 640 });
console.log('ok');