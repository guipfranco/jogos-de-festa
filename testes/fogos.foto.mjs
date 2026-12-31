import { comSala } from './navegador.mjs';
const confere = (q, onde) => q.evaluate(o => {
  const r = [], de = document.documentElement; if (de.scrollWidth > de.clientWidth) r.push(o + ': rola de lado');
  for (const b of document.querySelectorAll('.fogos button')) { const t = b.getBoundingClientRect(); if (t.height < 43.5 || t.width < 43.5) r.push(`${o}: alvo pequeno ${b.textContent} ${t.width}x${t.height}`); }
  for (const c of document.querySelectorAll('.carta,.ceu,.conta,.tom')) if (c.scrollWidth > c.clientWidth + 1) r.push(`${o}: cortado ${c.className} ${c.textContent}`);
  if (r.length) throw Error(r.join('\n')); return `${o}: altura ${de.scrollHeight}/${innerHeight}`;
}, onde);
await comSala('fogos', ['Ana', 'Beto', 'Maria Aparecida', 'Dani'], async ({ p, telao, sala, foto, toca, dorme }) => {
  const nomes = ['Ana', 'Beto', 'Maria Aparecida', 'Dani'];
  const tira = async (q, n) => { await dorme(120); await foto(q, n); console.log(await confere(q, n)); };
  const tela = (q, t) => q.waitForSelector(`#app[data-tela=${t}]`), daVez = async () => { await dorme(120); for (const q of p) if (await q.getByRole('heading', { name: 'Sua vez' }).count()) return q; };
  const menu = async x => { await toca(p[0], 'Menu'); await toca(p[0], x); await dorme(120); };
  // Segue pela rede, sem tocar no menu a cada vez: são mais de 80 jogadas.
  const passa = (n = 1) => p[0].evaluate(async n => { const cod = location.pathname.slice(3), token = localStorage['sala-' + cod]; for (let i = 0; i < n; i++) { if (document.querySelector('#app').dataset.tela !== 'jogo') return; await fetch(`/api/salas/${cod}/acao`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, a: 'seguir' }) }); await new Promise(r => setTimeout(r, 25)); } }, n);
  // Quatro pessoas, com a sexta cor.
  await toca(p[0], 'Com a sexta cor'); await tira(p[0], '01-lobby'); await toca(p[0], 'começar'); await tela(p[0], 'combinado'); await tira(p[0], '02-combinado'); await tira(telao, '02-telao'); await toca(p[1], 'Combinado'); await tela(p[0], 'jogo');
  let q = await daVez(), outro = p.find(x => x !== q); await tira(q, '03-minha-vez'); await tira(outro, '03-espera'); await tira(telao, '03-telao');
  if (await telao.locator('.carta').count()) throw Error('o telão mostra cartas');
  await q.locator('.pes').first().click(); await tira(q, '04-dica'); const alvo = p[nomes.indexOf((await q.locator('.dando h2').innerText()).replace('Dica para ', ''))];
  await q.locator('.op:not(.num):enabled').first().click(); await tira(q, '05-dica-acesa');
  // Outra pessoa cai e volta: o que estava escolhido continua.
  await outro.reload(); await tela(outro, 'jogo'); await dorme(150); if (!await q.locator('.op[aria-pressed=true]').count()) throw Error('perdeu a escolha');
  await toca(q, 'Dizer'); await dorme(200); await tira(alvo, '06-chegou'); await tira(telao, '06-telao'); await tira(p.find(x => x !== q && x !== alvo), '06-outro');
  q = await daVez(); await q.locator('.costas').nth(1).click(); await tira(q, '07-minha-carta'); await toca(q, 'Soltar'); await dorme(200); await tira(p[0], '08-soltou'); await tira(telao, '08-telao');
  outro = p.find(x => x !== q); await outro.locator('.costas').first().click(); await tira(outro, '08-consulta');
  await menu('Seguir sem'); await passa(40); await tira(p[1], '09-meio'); await tira(telao, '09-telao');
  while (!await p[1].locator('.volta').count()) await passa(); await tira(p[1], '10-ultima-volta');
  while (await p[0].locator('#app').getAttribute('data-tela') !== 'fim') await passa(); await dorme(900); await tira(p[1], '11-fim'); await p[1].emulateMedia({ reducedMotion: 'reduce' }); await tira(p[1], '11-fim-parado'); await tira(telao, '11-telao');
  // Um final bom, desenhado com dados de mentira.
  for (const [x, n] of [[p[2], '11-fim-bom'], [telao, '11-telao-bom']]) { await x.evaluate(async () => { const T = (await import('/jogos/fogos/telas.js')).default; document.querySelector('.fogos').outerHTML = T.fim({ d: { cores: 5, pontos: 22, soltos: [5, 4, 5, 3, 5], perdeu: false } }, {}); }); await dorme(2500); await tira(x, n); }
  // Cinco pessoas em 360 px, e depois três, com cinco cartas.
  const corpo = b => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); await fetch(sala.replace('/s/', '/api/salas/') + '/entrar', corpo({ nome: 'Guilhermina Rosa' }));
  await toca(p[0], 'Jogar de novo'); await tela(p[0], 'combinado'); await toca(p[0], 'Combinado'); await tela(p[0], 'jogo'); await passa(); await passa(); await tira(p[0], '12-cinco');
  await menu('Encerrar'); for (const n of ['Guilhermina', 'Dani']) { await toca(p[0], 'Tirar ' + n); await dorme(120); } await p.pop().context().close(); await toca(p[0], '60 s'); await toca(p[0], 'começar'); await tela(p[0], 'combinado'); await toca(p[0], 'Combinado'); await tela(p[0], 'jogo');
  q = await daVez(); await tira(q, '13-tres'); await q.locator('.pes').first().click(); await q.locator('.op.num:enabled').first().click(); await tira(q, '13-tres-dica'); await toca(q, 'Dizer'); await dorme(200); for (const x of p) if (await x.locator('.chegou').count()) { const m = x.locator('.costas'); await tira(x, '13-tres-chegou'); if (!await m.count()) throw Error('sem cartas'); }
  // Soltar sempre a primeira carta: em algum momento, três erros.
  while (await p[0].locator('#app').getAttribute('data-tela') !== 'fim') { q = await daVez(); if (!q) continue; await q.locator('.costas').first().click(); await toca(q, 'Soltar'); await dorme(150); }
  await tira(p[0], '14-derrota'); 
}, { largura: 360, altura: 720 });
console.log('ok');
