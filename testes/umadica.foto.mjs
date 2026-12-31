import { comSala } from './navegador.mjs';
await comSala('umadica', ['Ana', 'Beto', 'Caio Augusto', 'Duda'], async ({ p, telao, foto, toca, dorme }) => {
  // Quem é quem nesta rodada, lido da tela.
  const papeis = async () => { await p[0].waitForSelector('#app[data-tela=dicas]'); await dorme(250); const g = []; for (const q of p) if (await q.getByRole('heading', { name: 'Você adivinha' }).count()) g.push(q); return { a: g[0], dao: p.filter(q => q !== g[0]) }; };
  const tela = (q, t) => q.waitForSelector(`#app[data-tela=${t}]`);
  const escreve = async (q, ...ts) => { const c = q.locator('.dica'); for (let i = 0; i < ts.length; i++) await c.nth(i).fill(ts[i]); await q.locator('#escreve button').click(); };
  const cabe = async () => { for (const q of [...p, telao]) { const s = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (s > 0) throw Error('rola de lado ' + s); } };
  // Mesa cheia (nove dicas): repete as dicas na página, fotografa e desfaz.
  const cheia = async (q, nome, lista = '.dicas') => { await q.evaluate(l => { const u = document.querySelector(l); u.dataset.n = u.children.length; if (l === '.dicas') u.classList.add('junta'); const c = [...u.children]; for (let i = c.length; i < 9; i++) u.append(c[i % c.length].cloneNode(true)); }, lista); await foto(q, nome); await q.evaluate(l => { const u = document.querySelector(l); while (u.children.length > +u.dataset.n) u.lastChild.remove(); }, lista); };
  await foto(p[0], '01-lobby'); await toca(p[0], 'começar');
  let { a, dao } = await papeis(); await foto(a, '02-espera'); await foto(dao[0], '03-escrever'); await foto(telao, '03-telao');
  const pal = await dao[0].locator('.palavra strong').textContent(); await dao[0].locator('.dica').fill(pal.split(' ')[0]); await foto(dao[0], '04-aviso');
  if (!await dao[0].locator('#escreve button').isDisabled()) throw Error('deixou mandar a palavra');
  await dao[0].locator('.dica').fill('duas palavras'); await foto(dao[0], '04-aviso2');
  await escreve(dao[0], 'xaropes'); await dorme(300); await foto(dao[0], '05-enviada'); await toca(dao[0], 'Ver a palavra'); await foto(dao[0], '05-enviada-aberta'); await foto(telao, '05-telao'); await escreve(dao[1], 'Xarope');
  if ((await a.content()).includes(pal) || (await telao.content()).includes(pal)) throw Error('palavra vazou');
  await escreve(dao[2], 'extraordinariamente'); await tela(a, 'conferir'); await dorme(200); await cabe(); if (!await dao[0].locator('#mostra').isDisabled()) throw Error('dá para mostrar sem ler');
  await foto(dao[0], '06-conferir'); await foto(a, '06-conferir-adivinha'); await foto(telao, '06-telao');
  await toca(dao[0], 'Devolver'); await dorme(300); await toca(dao[1], 'Mostrar 2 dicas'); await tela(a, 'adivinhar'); await dorme(200); await cabe();
  await foto(a, '07-adivinhar'); await foto(dao[0], '07-outros'); await toca(dao[0], 'Ver a palavra'); await foto(dao[0], '07-outros-aberta'); await foto(telao, '07-telao');
  await cheia(a, '20-nove-adivinhar'); await cheia(telao, '20-telao');
  await a.fill('input[name=t]', 'paralelepípedo'); await toca(a, 'Arriscar'); await tela(a, 'resultado'); await dorme(200); await cabe();
  await foto(dao[0], '08-errou'); await foto(a, '08-errou-adivinha'); await foto(telao, '08-telao'); await cheia(dao[0], '21-nove-resultado'); await cheia(telao, '21-telao'); await toca(dao[0], 'valeu'); await dorme(300); await foto(dao[0], '09-valeu');
  await foto(a, '09-valeu-adivinha'); await foto(telao, '09-telao'); await toca(a, 'Próxima'); ({ a, dao } = await papeis()); for (const q of dao) await escreve(q, 'xarope'); await tela(a, 'conferir'); await dorme(200); await foto(dao[0], '10-todas-iguais');
  await toca(dao[0], 'Revelar'); await tela(a, 'resultado'); await dorme(200); await foto(a, '11-sumiram');
  // Sai a Duda: ficam três, com duas dicas cada.
  await toca(p[0], 'Menu'); await foto(p[0], '12-menu'); await toca(p[0], 'Tirar Duda'); await dorme(300); await p.pop().context().close();
  await toca(p[0], /Próxima|placar/);
  if (await p[0].locator('#app').getAttribute('data-tela') !== 'fim') {
    ({ a, dao } = await papeis()); await dao[0].locator('.dica').nth(0).fill('sorvetes'); await dao[0].locator('.dica').nth(1).fill('sorvete'); await foto(dao[0], '13-duas-dicas');
    // Fim do tempo: encurta a espera na página e vê se ela manda sozinha o que está escrito.
    await dao[1].evaluate(() => { const o = setTimeout; window.setTimeout = (f, t, ...x) => o(f, t > 20000 ? 1500 : t, ...x); });
    await escreve(dao[0], 'sorvete', 'xarope'); await dorme(200);

    await toca(p[0], 'Menu'); await toca(p[0], 'Pausar'); await dorme(300); await toca(p[0], 'Continuar'); await dao[1].locator('.dica').nth(0).fill('girassol'); await dao[1].locator('.dica').nth(1).fill('macaxeira'); await dorme(2200);
    console.log('depois da pausa e do envio sozinho:', await a.locator('#app').getAttribute('data-tela'));
  }
  for (let i = 0; i < 20 && await p[0].locator('#app').getAttribute('data-tela') !== 'fim'; i++) { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem'); await dorme(350); }
  await foto(p[1], '14-fim'); await foto(telao, '14-telao'); await cabe();
}, { largura: 360, altura: 720 });
console.log('ok');
