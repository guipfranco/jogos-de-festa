import { comSala } from './navegador.mjs';
// Rolar de lado, letra cortada ou alvo pequeno derrubam o roteiro.
const confere = (q, onde) => q.evaluate(o => {
  const r = [], de = document.documentElement; if (de.scrollWidth > de.clientWidth) r.push(o + ': rola de lado');
  let menor = 99; for (const c of document.querySelectorAll('.c')) { const p = c.querySelector('.p'), a = p.getBoundingClientRect(), b = c.getBoundingClientRect(); menor = Math.min(menor, parseFloat(getComputedStyle(p).fontSize)); if (a.left < b.left || a.right > b.right || a.bottom > b.bottom) r.push(o + ': cortada ' + p.textContent); }
  for (const b of document.querySelectorAll('.esp button')) { const t = b.getBoundingClientRect(); if (t.height < 43.5 || t.width < 43.5) r.push(`${o}: alvo pequeno ${b.textContent} ${t.width}x${t.height}`); }
  for (const d of document.querySelectorAll('.placar div')) if (d.querySelector('em').getBoundingClientRect().right > d.querySelector('b').getBoundingClientRect().left) r.push(o + ': placar encavalado');
  if (r.length) throw Error(r.join('\n')); return `${o}: menor letra ${menor}px, altura ${de.scrollHeight}/${innerHeight}`;
}, onde);
import { PACOTES } from '../jogos/espioes/conteudo.js';
await comSala('espioes', ['Ana', 'Beto', 'Caio', 'Dani'], async ({ p, telao, sala, foto, toca, dorme }) => {
  const tira = async (q, n) => { await dorme(200); console.log(await confere(q, n)); await foto(q, n); };
  console.log('pior letra a 360 px:', await p[0].evaluate(l => ['"Roboto Condensed"', '"Arial Narrow"', 'system-ui', 'Verdana'].map(f => { const c = document.createElement('canvas').getContext('2d'); c.font = '700 100px ' + f; const [w, x] = l.map(x => [c.measureText(x).width / 100, x]).sort((a, b) => b[0] - a[0])[0]; return `${f}: ${x} ${(62 * .94 / w).toFixed(1)}px`; }).join('; '), Object.values(PACOTES).flat()));
  await tira(p[0], 'lobby'); await toca(p[0], 'começar'); await p[0].getByText('Você está nas').waitFor(); await tira(p[0], 'times'); await tira(telao, 'times-telao');
  for (const q of p) { const b = q.getByRole('button', { name: 'Eu dou as dicas' }); if (await b.count()) { await b.click(); await dorme(200); } }
  await tira(p[1], 'times-pronto'); await toca(p[1], 'Times prontos'); await dorme(300);
  const acha = async f => { for (const q of p) if (await f(q)) return q; }, tem = s => async q => await q.locator(s).count() > 0;
  const da = () => acha(tem('form[data-f=dica]')), toca1 = () => acha(tem('button.c'));
  let d = await da(); const espera = await acha(async q => !await q.locator('.mp').count());
  await tira(d, 'dica'); await tira(espera, 'dica-espera'); await tira(telao, 'dica-telao');
  await d.fill('input.pal', 'Brinquedo'); await d.locator('.nums label').nth(3).click(); await tira(d, 'dica-escrita'); await toca(d, 'Dar a dica');
  await telao.locator('.adica').waitFor(); await dorme(200); let t = await toca1();
  // O tipo de cada palavra, lido do aparelho de quem vê o mapa.
  const onde = c => d.locator('.c').evaluateAll((l, c) => l.findIndex(e => e.classList.contains('mp') && e.classList.contains(c)), c);
  const meu = await d.locator('.placar .vez').evaluate(e => e.classList.contains('l') ? 'l' : 'b');
  await d.waitForSelector('#vermapa'); if (await d.locator('.mp').count()) throw Error('o mapa abriu sozinho'); await tira(d, 'palpite-mapa-fechado'); await d.click('#vermapa');
  const palavra = i => t.locator('.mesa > *').nth(i);
  await palavra(await onde(meu)).click(); await tira(t, 'palpite-marcado'); await tira(d, 'palpite-mapa'); await tira(telao, 'palpite-telao');
  if (await t.getByText('Parar por aqui').count()) throw Error('parar antes de abrir'); await toca(t, 'Confirmar'); await telao.waitForSelector('.momento'); await dorme(300); await foto(telao, 'momento-telao'); if (await t.locator('.momento').count()) throw Error('momento no celular'); if (!await d.locator('.mp').count()) throw Error('o mapa aberto fechou com o jogo andando'); await palavra(await onde(meu)).click(); await dorme(200); await toca(t, 'Confirmar'); await dorme(200);
  await palavra(await onde('n')).click(); await tira(t, 'palpite-2');
  await t.setViewportSize({ width: 740, height: 360 }); await tira(t, 'palpite-deitado'); await t.setViewportSize({ width: 390, height: 780 }); await tira(t, 'palpite-390'); await t.setViewportSize({ width: 360, height: 640 });
  await toca(t, 'Confirmar'); await dorme(300);
  // Dica falada; o que foi marcado sobrevive quando a sala redesenha.
  d = await da(); await d.locator('.voz').click(); await d.locator('.nums label').last().click(); await tira(d, 'dica-falada');
  await d.setViewportSize({ width: 740, height: 360 }); await tira(d, 'dica-deitado'); await d.setViewportSize({ width: 360, height: 640 });
  await toca(d, 'Dar a dica'); await telao.getByText('Dica falada').waitFor(); await dorme(200); t = await toca1(); await d.click('#vermapa');
  await palavra(await onde('x')).click(); await dorme(200); await toca(t, 'Confirmar'); await t.getByText('ganharam').waitFor(); await dorme(300); await foto(t, 'armadilha'); await foto(telao, 'armadilha-telao'); await dorme(2200);
  await tira(t, 'fim'); await tira(telao, 'fim-telao');
  await toca(p[0], 'Jogar de novo'); await p[0].getByText('Você está nas').waitFor(); await tira(p[0], 'times-2');
  // Partida de 16 palavras com 12 pessoas, e troca de quem dá as dicas.
  const menu = async x => { await toca(p[0], 'Menu'); await toca(p[0], x); await dorme(250); };
  await menu('Encerrar'); await toca(p[0], '16, partida curta');
  for (const nome of ['Maria Aparecida', 'Zé', 'Guilhermina', 'Tio Carlos', 'Vó', 'Lu', 'João Pedro', 'Bia']) await fetch(sala.replace('/s/', '/api/salas/') + '/entrar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nome }) });
  await toca(p[0], 'começar'); await p[0].getByText('Você está nas').waitFor(); await tira(p[0], 'times-12'); await menu('Seguir sem'); await telao.locator('.m16').waitFor(); await tira(telao, 'telao-16');
  let novo; for (let i = 0; i < 14 && !(novo = await acha(tem('[data-a=verMapa]'))); i++) { const q = (await telao.locator('h1').innerText()).split(' está')[0]; await menu(q === 'Ana' ? 'Seguir sem' : 'Tirar ' + q); }
  if (!novo) throw Error('ninguém do navegador assumiu as dicas'); await tira(novo, 'assumiu'); await tira(telao, 'assumiu-telao'); await toca(novo, 'Ver o mapa'); await dorme(300); if (await novo.locator('#vermapa').count()) await novo.click('#vermapa'); await novo.locator('.mp').first().waitFor(); await tira(novo, 'dica-16');
}, { largura: 360, altura: 640 });
console.log('ok');
