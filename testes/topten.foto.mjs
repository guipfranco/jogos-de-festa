import assert from 'node:assert/strict'; import { comSala } from './navegador.mjs'; import { PACOTES } from '../jogos/topten/conteudo.js';
await comSala('topten', ['Ana', 'Beto', 'Maria Fernanda S', 'Zé'], async ({ p, telao, base, sala, foto, toca, dorme }) => {
  const cod = sala.slice(-4), post = async (cam, m) => { const r = await fetch(`${base}/api/salas/${cod}/${cam}`, { method: 'POST', body: JSON.stringify(m) }), j = await r.json(); if (!r.ok) throw Error(j.erro); return j; };
  const tela = (q, t) => q.waitForSelector(`#app[data-tela=${t}]`), todos = [...p, telao];
  const cabe = async n => { for (const q of todos) { const [w, W, h, H] = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight, innerHeight]); assert.ok(w <= W, n + ': rola de lado'); if (q === telao) assert.ok(h <= H, `${n}: telão passa da altura, ${h} de ${H}`); } };
  // Troca o tema da tela pelo mais comprido de todos e confere se ainda cabe.
  const maior = i => Object.values(PACOTES).flat().map(t => t[i]).sort((a, b) => b.length - a.length)[0];
  const longo = async (q, n) => { await q.evaluate(t => { if (document.querySelector('.telao')) for (const li of document.querySelectorAll('.mostra li')) { li.querySelector('.quem b').textContent = 'Guilhermina Alve'; if (!li.querySelector('em')) li.querySelector('.quem').insertAdjacentHTML('afterend', '<em>menor que o anterior</em>'); } document.querySelector('.tema h2').textContent = t[0]; document.querySelectorAll('.pontas p').forEach((p, i) => { p.lastChild.textContent = t[i + 1]; }); }, [0, 1, 2].map(maior)); await cabe(n + ' com tema comprido'); };
  const cheia = (q, nome) => q.screenshot({ path: `fotos/topten/${nome}.png`, fullPage: true });
  const alvos = async q => { const l = await q.evaluate(() => [...document.querySelectorAll('#app button')].map(b => b.getBoundingClientRect()).filter(r => r.width && (r.width < 44 || r.height < 44)).length); assert.equal(l, 0, 'botão pequeno'); };
  const tk = []; for (const nome of ['Guilhermina Alves', 'Wanderley', 'Tia Cida', 'Marcão da Kombi', 'Rô']) tk.push((await post('entrar', { nome })).token);
  await dorme(200); await cheia(p[0], '01-lobby');
  // Sorteia de novo até quem ordena ser um celular aberto, que não o da sala.
  let c; for (;;) { await toca(p[0], 'começar'); await tela(p[3], 'tema'); await dorme(200); for (const q of p.slice(1)) if (await q.locator('.temas').count()) c = q; if (c) break; await toca(p[0], 'Menu'); await toca(p[0], 'Encerrar'); await tela(p[3], 'lobby'); }
  const o = p.filter(q => q !== c), lento = o[1];
  await foto(c, '02-tema-ordena'); await foto(o[0], '03-tema-espera'); await foto(telao, '03-telao'); await alvos(c); await cabe('tema');
  await c.locator('.temas button').first().click(); await tela(telao, 'falar'); await dorme(150);
  await foto(o[0], '04-falar'); await foto(telao, '04-telao'); assert.equal(await o[0].locator('.num').count(), 0); await toca(o[0], 'Ver meu número'); await o[0].locator('.num').waitFor(); await foto(o[0], '04b-numero'); await toca(o[0], 'Já falei'); await dorme(200); await foto(o[0], '05-falou');
  // Quem ordena digita enquanto os outros marcam que falaram: o texto e o foco ficam. Enter passa de campo.
  const campos = c.locator('.notas input'); assert.equal(await campos.count(), 8); await campos.nth(0).click();
  for (const l of 'pastel frio ') { await c.keyboard.type(l); if (l === 'e') await post('acao', { token: tk[0], a: 'falei' }); if (l === 'f') await post('acao', { token: tk[1], a: 'falei' }); }
  await c.keyboard.press('Enter'); await c.keyboard.type('disse que o gato virou síndico do prédio'); await dorme(300); assert.equal(await campos.nth(0).inputValue(), 'pastel frio '); await tela(c, 'falar');
  await c.keyboard.press('Tab'); await dorme(200); await c.reload(); await tela(c, 'falar'); await dorme(300); assert.equal(await campos.nth(0).inputValue(), 'pastel frio', 'a nota se perdeu ao recarregar');
  await cheia(c, '06-notas'); await alvos(c); await cabe('falar');
  for (const q of o.slice(1)) await toca(q, 'Já falei'); for (const t of tk.slice(2)) await post('acao', { token: t, a: 'falei' }); await toca(c, 'Todo mundo falou'); await tela(c, 'ordenar'); await dorme(150);
  await cheia(c, '07-ordenar-vazio'); assert.ok(await c.getByRole('button', { name: 'Faltam 8' }).isDisabled());
  // Toques rápidos com o dedo.
  for (let i = 0; i < 4; i++) { await c.locator('.solta button').first().click(); await c.waitForFunction(n => document.querySelectorAll('.lugar').length === n, i + 1); }
  await cheia(c, '08-ordenar-meio'); await foto(o[0], '09-ordenar-espera'); await foto(telao, '09-telao');
  const nomes = () => c.locator('.arruma li:not(.solta) .quem > b').allTextContents(), antes = await nomes(); await c.getByRole('button', { name: antes[2] + ' antes' }).click(); await dorme(200); assert.deepEqual(await nomes(), [antes[0], antes[2], antes[1], antes[3]]);
  await c.locator('.arruma .quem').first().click(); await dorme(200); assert.equal((await nomes()).length, 3);
  while (await c.locator('.solta').count()) { const n = await c.locator('.solta').count(); await c.locator('.solta button').last().click(); await c.waitForFunction(n => document.querySelectorAll('.solta').length === n, n - 1); }
  await c.setViewportSize({ width: 360, height: 640 }); await dorme(150); await cheia(c, '10-ordenar-pronto-360'); await alvos(c); await cabe('ordenar'); await c.setViewportSize({ width: 390, height: 780 });
  await toca(c, 'Travar a ordem'); await tela(telao, 'revelar'); await dorme(150); await foto(c, '11-revelar-ordena'); await foto(telao, '11-telao');
  // O número novo fica escondido durante o suspense.
  const vira = async () => { const n = await telao.locator('.aberto').count(); await toca(c, 'Virar'); for (const q of todos) await q.waitForFunction(n => document.querySelectorAll('.aberto').length > n, n); };
  await vira(); assert.ok(+await telao.locator('.agora .carta b').evaluate(e => getComputedStyle(e).opacity) < .1, 'número antes da hora'); await foto(telao, '12-telao-suspense'); await dorme(1900); await foto(telao, '13-telao-virou');
  let fotoErro = false, fotoVez = false;
  while (!await c.locator('[data-a=proxima]').count()) {
    for (const [i, q] of o.entries()) if (!fotoVez && await q.getByRole('button', { name: 'Virar meu' }).count()) { fotoVez = true; await dorme(1500); await foto(q, '14-minha-vez'); }
    await vira(); if (!fotoErro && await telao.locator('.agora.ruim').count()) { fotoErro = true; await dorme(1900); await foto(telao, '15-telao-erro'); await foto(o[0], '15-erro'); await dorme(1800); assert.equal(await o[0].locator('.titulo.erro').count(), 0); assert.ok(await o[0].locator('.titulo > h1').isVisible(), 'o título não voltou'); await foto(o[0], '15b-depois-do-erro'); }
  }
  await dorme(1900); for (const q of o) await q.setViewportSize({ width: 360, height: 640 }); await o[1].setViewportSize({ width: 360, height: 640 }); await dorme(100); await foto(o[1], '16-fim-rodada-360'); await longo(o[1], 'revelar 360'); await foto(o[1], '18-longo-360'); await longo(telao, 'revelar'); await foto(telao, '18-telao-longo'); await cheia(c, '16-fim-rodada'); await foto(telao, '16-telao'); await cabe('revelar');
  for (let i = 0; i < 90 && !await p[0].locator('#app[data-tela=fim]').count(); i++) { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem'); await dorme(60); }
  await tela(telao, 'fim'); await dorme(150); await cheia(p[0], '17-fim'); await foto(telao, '17-telao'); await cabe('fim');

  // Quem ordena também responde, com 8 pessoas.
  await toca(p[0], 'Trocar de jogo'); await p[0].locator('dialog').getByRole('button', { name: 'Escala da Vergonha' }).click(); await tela(p[0], 'lobby'); await toca(p[0], 'Responde também'); await p[0].getByRole('button', { name: 'Tirar Rô' }).click(); await dorme(200);
  for (c = null; ;) { await toca(p[0], 'começar'); await tela(p[3], 'tema'); await dorme(200); for (const q of p) if (await q.locator('.temas').count()) c = q; if (c) break; await toca(p[0], 'Menu'); await toca(p[0], 'Encerrar'); await tela(p[3], 'lobby'); }
  await c.locator('.temas button').last().click(); await tela(c, 'falar'); await toca(c, 'Já falei a minha'); await dorme(200); await cheia(c, '19-ordena-e-responde'); await toca(c, 'Pôr em ordem'); await tela(c, 'ordenar'); await dorme(200); assert.equal(await c.locator('.solta').count(), 8); await cheia(c, '20-ordena-e-responde');
}, { largura: 360, altura: 640 });
console.log('ok');
