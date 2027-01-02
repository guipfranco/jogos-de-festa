import { comSala } from './navegador.mjs';
// Rolar de lado, letra cortada ou alvo pequeno derrubam o roteiro.
const confere = (q, onde) => q.evaluate(o => {
  const r = [], de = document.documentElement; if (de.scrollWidth > de.clientWidth) r.push(o + ': rola de lado');
  let menor = 99; for (const c of document.querySelectorAll('.c')) { const p = c.querySelector('.p'), a = p.getBoundingClientRect(), b = c.getBoundingClientRect(); menor = Math.min(menor, parseFloat(getComputedStyle(p).fontSize)); if (a.left < b.left || a.right > b.right || a.bottom > b.bottom) r.push(o + ': cortada ' + p.textContent); }
  for (const b of document.querySelectorAll('.due :is(button,select,input.pal,.voz)')) { const t = b.getBoundingClientRect(); if (t.height < 43.5 || t.width < 43.5) r.push(`${o}: alvo pequeno ${b.textContent} ${t.width}x${t.height}`); }
  if (r.length) throw Error(r.join('\n')); return `${o}: menor letra ${menor}px, altura ${de.scrollHeight}/${innerHeight}`;
}, onde);
await comSala('dueto', ['Ana', 'Beto'], async ({ p, telao, foto, toca, dorme }) => {
  const tira = async (q, n) => { await dorme(550); console.log(await confere(q, n)); await foto(q, n); }, etapa = (q, t) => q.waitForSelector(`#app[data-tela=${t}]`);
  const lei = q => q.locator('.mesa>.c').evaluateAll(l => l.map(e => e.classList.contains('ce') ? 0 : e.classList.contains('ar') ? 2 : 1)), [A, B] = p;
  let K; const comeca = async () => { for (const q of [A, B, telao]) await etapa(q, 'dica'); await dorme(150); K = [await lei(A), await lei(B)]; if (await telao.locator('.c:is(.ce,.ar,.ne)').count()) throw Error('chave no telão'); };
  const palavra = (q, i) => q.locator('.mesa>.c').nth(i), abre = async (q, i) => { await palavra(q, i).click(); await dorme(300); await toca(q, 'Confirmar'); await dorme(350); };
  const dica = async (q, t, n) => { await q.fill('input.pal', t); await q.selectOption('select', String(n)); await toca(q, 'Dar a dica'); for (const x of [A, B, telao]) await etapa(x, 'palpites'); await dorme(200); };
  const acha = (a, b) => K[0].findIndex((t, i) => t === a && K[1][i] === b), seguir = async () => { await toca(A, 'Menu'); await toca(A, 'Seguir sem'); await dorme(350); };
  await tira(A, '01-lobby'); await toca(A, 'começar'); await comeca(); await tira(A, '02-comeco'); await tira(telao, '02-comeco-telao');
  await A.fill('input.pal', 'Brinquedo'); await A.selectOption('select', '3'); await tira(A, '03-dica-escrita'); await dica(A, 'brinquedo', 3);
  if (await B.locator('.c:is(.ce,.ar,.ne)').count() || await A.locator('.c:is(.ce,.ar,.ne)').count()) throw Error('a chave abriu sozinha');
  await tira(B, '04-palpite'); if (await B.getByText('Parar por aqui').count()) throw Error('parar antes de abrir');
  const iguais = K[0].map((t, i) => !t && K[1][i] === 1 ? i : -1).filter(i => i >= 0);
  await palavra(B, iguais[0]).click(); await tira(B, '05-marcado'); await toca(A, 'Ver a minha'); await tira(A, '05-dono-chave'); await tira(telao, '05-telao'); await toca(B, 'Confirmar'); await dorme(300);
  if (!await A.locator('.c.ce').count()) throw Error('a chave aberta fechou com o jogo andando');
  await abre(B, iguais[1]); await tira(B, '06-duas'); await abre(B, acha(1, 0)); await etapa(B, 'dica'); await tira(B, '07-dica-dois'); await tira(A, '07-espera'); await tira(telao, '07-telao');
  await B.setViewportSize({ width: 740, height: 360 }); await tira(B, '08-deitado'); await B.setViewportSize({ width: 360, height: 640 });
  await B.locator('.voz').click(); await B.selectOption('select', '2'); await toca(B, 'Dar a dica'); await A.getByText('Dica falada').waitFor(); await abre(A, acha(1, 0)); await tira(A, '09-falada'); await toca(A, 'Parar por aqui'); await etapa(B, 'dica');
  for (let i = 0; i < 12 && !await telao.locator('#app[data-tela=risco]').count(); i++) await seguir();
  await tira(A, '10-risco'); await tira(telao, '10-risco-telao'); await palavra(A, acha(1, 1)).click(); await dorme(300); await toca(A, 'Confirmar'); await etapa(B, 'fim'); await tira(B, '11-fim-neutra'); await tira(telao, '11-fim-telao');
  // Armadilha, e depois uma partida ganha.
  await toca(A, 'Jogar de novo'); await comeca(); await dica(A, 'zumbido', 1); await abre(B, K[0].indexOf(2)); await etapa(A, 'fim'); await tira(A, '12-fim-armadilha');
  await toca(A, 'Jogar de novo'); await comeca(); await dica(A, 'zumbido', 9); for (let i = 0; i < 25; i++) if (!K[0][i]) await abre(B, i); await etapa(B, 'dica'); await dica(B, 'zunido', 6); for (let i = 0; i < 25; i++) if (!K[1][i] && K[0][i]) await abre(A, i);
  await etapa(B, 'fim'); await tira(B, '13-ganharam'); await tira(telao, '13-ganharam-telao');
}, { largura: 360, altura: 640 });
console.log('ok');
