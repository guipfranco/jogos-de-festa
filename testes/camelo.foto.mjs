import { comSala } from './navegador.mjs';
// Rolar de lado, texto cortado ou alvo pequeno derrubam o roteiro.
const confere = (q, onde) => q.evaluate(o => {
  const r = [], de = document.documentElement; if (de.scrollWidth > de.clientWidth) r.push(o + ': rola de lado');
  for (const b of document.querySelectorAll('.cam button')) { const t = b.getBoundingClientRect(); if (t.height < 43.5 || t.width < 43.5) r.push(`${o}: alvo pequeno ${b.textContent} ${t.width}x${t.height}`); }
  for (const c of document.querySelectorAll('.cinco>*,.cinco span,.cinco b,.tom,.dados,.bil,.povo li,.contas li,.dado')) if (c.scrollWidth > c.clientWidth + 1 && getComputedStyle(c).display !== 'inline') r.push(`${o}: cortado ${c.className} ${c.textContent}`);
  if (document.querySelector('.telao') && de.scrollHeight > innerHeight + 1) r.push(`${o}: telão não cabe, ${de.scrollHeight}`);
  if (r.length) { console.log(r.join('\n')); return 'PROBLEMA ' + r.join('\n'); } return `${o}: altura ${de.scrollHeight}/${innerHeight}`;
}, onde);
const nomes = ['Ana', 'Beto', 'Maria Aparecida', 'Dani'], ruins = [];
await comSala('camelo', nomes, async ({ p, telao, sala, foto, toca, dorme }) => {
  const api = sala.replace('/s/', '/api/salas/'), manda = async (c, b) => { const r = await fetch(api + c, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }), j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.erro); return j; };
  const V = [], tok = [], um = l => l[Math.floor(Math.random() * l.length)];
  for (const [k, q] of p.entries()) { tok[k] = await q.evaluate(() => localStorage.getItem(Object.keys(localStorage).find(c => c.startsWith('sala-')))); q.on('websocket', w => w.on('framereceived', f => { if (f.payload[0] === '{') V[k] = JSON.parse(f.payload); })); await q.reload(); await q.waitForSelector('.gente'); }
  const tira = async (q, n, t = 800) => { await dorme(t); const c = await confere(q, n); console.log(c); if (c.startsWith('PROBLEMA')) ruins.push(c); await foto(q, n); };
  const inteira = async (q, n) => { await q.setViewportSize({ width: 360, height: 1300 }); await tira(q, n); await q.setViewportSize({ width: 360, height: 640 }); };
  const host = (a, m = {}) => manda('/acao', { token: tok[0], a, ...m }), dono = () => V[0].jog.findIndex(j => j.id === V[0].d.vez), age = (a, m = {}) => manda('/acao', { token: tok[dono()], a, k: V[0].d.k, ...m });
  // Joga pela sala, sem tocar: muita aposta, algum dado.
  const passo = async () => { const v = V[dono()]; if (V[0].tela === 'etapa') return host('continuar'); const d = v.d, b = [0, 1, 2, 3, 4].filter(x => d.fichas[x].length), c = [0, 1, 2, 3, 4].filter(x => ![...d.minhas.vence, ...d.minhas.perde].includes(x)), x = Math.random();
    if (x < .45 || !b.length) await age('rolar'); else if (x < .75) await age('etapa', { b: um(b) }); else if (x < .9 && c.length) await age('corrida', { b: um(c), em: um(['vence', 'perde']) }); else if (d.livres.length) await age('placa', { casa: um(d.livres), lado: um([1, -1]) }); else await age('rolar'); };
  const anda = async (ate, max = 300) => { for (let i = 0; i < max && V[0].tela !== 'fim'; i++) { if (ate(V[0].d, V[0].tela)) return true; await passo(); await dorme(40); } return false; };
  await tira(p[0], '01-lobby', 100); await host('cfg', { k: 'tempo', v: 0 }); await toca(p[0], 'começar'); await p[0].locator('.cam').waitFor(); await dorme(200);
  let q = p[dono()], o = p[(dono() + 1) % 4]; await tira(q, '02-vez'); await inteira(q, '02-vez-inteira'); await inteira(o, '02-espera-inteira'); await tira(telao, '02-telao');
  await q.locator('.cinco button').nth(1).click(); await tira(q, '03-aposta-etapa'); await toca(q, 'Apostar em'); await dorme(150);
  q = p[dono()]; await toca(q, 'Corrida toda'); await tira(q, '04-corrida'); await toca(q, 'Fica em último'); await q.locator('.cinco button').nth(4).click(); await tira(q, '04-corrida-escolhida'); await toca(q, 'Apostar que'); await dorme(150);
  q = p[dono()]; await toca(q, 'Pôr a placa'); await tira(q, '05-placa'); await toca(q, '−1'); await q.locator('button.casa').first().click(); await tira(q, '05-placa-escolhida'); await toca(q, 'Pôr a placa'); await dorme(150); await tira(telao, '05-telao');
  await toca(p[dono()], 'Rolar'); await dorme(330); await foto(telao, '06-telao-andando'); await tira(p[1], '06-rolou'); if (await p[1].locator('.fato.novo').count() !== 1) throw Error('o dado não virou título'); await dorme(1800); if (await p[1].locator('.fato.novo').count() || await telao.locator('.fato.novo').count()) throw Error('o título do dado ficou'); await tira(telao, '06-telao-depois', 0);
  await anda((d, t) => t === 'etapa'); await tira(p[1], '07-etapa'); await inteira(p[1], '07-etapa-inteira'); await tira(telao, '07-telao'); await host('continuar'); await dorme(150);
  await anda((d, t) => t === 'corrida' && d.etapa > 1 && d.placas.length || t === 'etapa' && d.acabou); await inteira(p[2], '08-meio'); await tira(telao, '08-telao');
  await anda((d, t) => t === 'etapa' && d.acabou); await inteira(p[1], '09-chegada'); await tira(telao, '09-telao'); await toca(p[2], 'Abrir as apostas'); await dorme(300); await inteira(p[1], '10-fim'); await tira(telao, '10-telao');
  // Oito pessoas, com os bodes.
  await host('lobby'); for (const n of ['Guilhermina Rosa', 'Zé', 'Francisco Neto', 'Lu']) await manda('/entrar', { nome: n }).then(r => tok.push(r.token)); await host('cfg', { k: 'edicao', v: 'bodes' }); await host('comecar'); await dorme(150);
  for (let i = 0; i < 26 && V[0].tela !== 'fim'; i++) { if (V[0].tela === 'etapa') break; const x = V[0].d; if (dono() < 4) await passo(); else if (i % 3) await age('etapa', { b: um([0, 1, 2, 3, 4].filter(b => x.fichas[b].length)) }).catch(() => age('rolar')); else await age('rolar'); await dorme(50); if (i === 9) { await inteira(p[1], '11-oito'); await tira(telao, '11-telao'); } }
  if (V[0].tela === 'etapa') { await inteira(p[1], '12-etapa-oito'); await tira(telao, '12-telao'); await host('continuar'); await dorme(150); }
  // Pilhas cheias, desenhadas com dados de mentira.
  for (const [x, n] of [[p[1], '13-pilha5'], [telao, '13-telao-pilha5'], [p[1], '14-pilha7'], [telao, '14-telao-pilha7']]) { const d = structuredClone(V[1].d); d.pista = d.pista.map(() => []); d.pista[n.includes('5') ? 6 : 12] = n.includes('5') ? [2, 0, 4, 1, 3] : [5, 2, 0, 6, 4, 1, 3]; if (n.includes('5')) d.pista[13] = [6, 5]; d.placas = [{ j: d.ordem[0], casa: 9, lado: 1 }];
    await x.evaluate(async ([v]) => { const T = (await import('/jogos/camelo/telas.js')).default, h = { telao: !!document.querySelector('.telao'), assiste: false, esc: String, nome: i => v.jog.find(j => j.id === i).nome, J: i => v.jog.find(j => j.id === i), cor: () => '#c62828', botao: t => `<button>${t}</button>` }; document.querySelector('.cam').outerHTML = T.corrida(v, h); }, [{ ...V[1], tela: 'corrida', d }]); await tira(x, n); }
  // Todo mundo aposta na corrida toda, até o fim.
  for (let i = 0; i < 400 && V[0].tela !== 'fim'; i++) { if (V[0].tela === 'etapa') { if (V[0].d.acabou) { await tira(telao, '15-telao-chegada'); await inteira(p[1], '15-chegada'); } await host('continuar'); } else if (i % 5 < 3) await age('corrida', { b: i % 7 % 5, em: um(['vence', 'perde']) }).catch(() => age('rolar')); else await age(i % 2 ? 'rolar' : 'etapa', { b: i % 5 }).catch(() => age('rolar')); await dorme(40); }
  await tira(telao, '16-telao-fim'); await inteira(p[1], '16-fim');
}, { largura: 360, altura: 640 });
if (ruins.length) throw Error(ruins.join('\n'));
console.log('ok');
