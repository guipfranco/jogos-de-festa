import { comSala } from './navegador.mjs'; import { chances } from '../jogos/fios/simula.mjs';
// Rolar de lado, número cortado ou alvo pequeno derrubam o roteiro.
const confere = (q, onde) => q.evaluate(o => {
  const r = [], de = document.documentElement; if (de.scrollWidth > de.clientWidth) r.push(o + ': rola de lado');
  for (const b of document.querySelectorAll('.f b')) { const a = b.getBoundingClientRect(), c = b.parentElement.getBoundingClientRect(); if (a.left < c.left - .5 || a.right > c.right + .5 || a.bottom > c.bottom + .5) r.push(`${o}: cortado ${b.textContent} ${a.width} em ${c.width}`); }
  for (const b of document.querySelectorAll('.gam button')) { const t = b.getBoundingClientRect(); if (t.height < 43.5 || t.width < 43.5) r.push(`${o}: alvo pequeno ${b.textContent.slice(0, 20)} ${t.width}x${t.height}`); }
  if (r.length) throw Error(r.join('\n')); return `${o}: altura ${de.scrollHeight}/${innerHeight}`;
}, onde);
const livre = q => q.evaluate(() => { const e = document.querySelector('.grande .eu')?.getBoundingClientRect(), p = document.querySelector('.painel')?.getBoundingClientRect(); if (e && p && e.bottom > p.top) throw Error('fio escolhido atrás do painel'); });
const nomes = ['Ana', 'Guilhermina', 'Caio', 'Dani'];
await comSala('fios', nomes, async ({ p, telao, sala, foto, toca, dorme }) => {
  const api = sala.replace('/s/', '/api/salas/'), manda = async (c, b) => { const r = await fetch(api + c, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }), j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.erro); return j; };
  const bia = (await manda('/entrar', { nome: 'Maria Aparecida' })).token, V = [], tok = [];
  // Lê o que cada celular recebe, para o robô jogar.
  for (const [k, q] of p.entries()) { tok[k] = await q.evaluate(() => localStorage.getItem(Object.keys(localStorage).find(c => c.startsWith('sala-')))); q.on('websocket', w => w.on('framereceived', f => { if (f.payload[0] === '{') V[k] = JSON.parse(f.payload); })); await q.reload(); await q.waitForSelector('.gente'); }
  const tira = async (q, n) => { await dorme(150); await livre(q); console.log(await confere(q, n)); await foto(q, n); }, seguir = () => manda('/acao', { token: tok[0], a: 'seguir' });
  await p[0].evaluate(() => scrollTo(0, 9999)); await tira(p[0], 'lobby'); await toca(p[0], '5. Bomba'); await toca(p[0], 'começar'); await p[1].locator('.ini').waitFor(); await tira(p[1], 'inicio');
  for (const q of p) { await q.locator('.nums button').nth(3).click(); if (q === p[1]) await tira(q, 'inicio-escolhido'); await q.locator('.painel .go').click(); } await tira(p[1], 'inicio-espera'); await tira(telao, 'inicio-telao');
  await seguir(); await p[1].locator('.vez').waitFor(); await dorme(200);
  const dono = () => V[0].jog.findIndex(j => j.id === V[0].d.vez);
  const melhor = d => chances(d, d.vez).flatMap(o => d.pode.map(v => ({ ...o, v, p: (o.P[v] ?? 0) - 3 * (o.P.d ?? 0) }))).sort((a, b) => b.p - a.p);
  // Joga pela sala, sem tocar, até a condição.
  const anda = async (ate, max = 60) => { for (let i = 0; i < max && V[0].tela === 'vez'; i++) { const k = dono(); if (k < 4 && ate(V[k].d, k)) return k; if (k === 4) await seguir(); else { const d = V[k].d; if (d.so.length) await manda('/acao', { token: tok[k], a: 'sozinho', v: d.so[0] }); else { const b = melhor(d)[0]; await manda('/acao', { token: tok[k], a: 'cortar', f: b.f, i: [b.i], v: b.v }); } } await dorme(60); } return -1; };
  let k = await anda(() => true); await tira(p[k], 'vez'); await p[k].locator('[data-x=quadro]').click(); await tira(p[k], 'vez-quadro'); await p[k].locator('[data-x=quadro]').click(); await tira(p[(k + 1) % 4], 'vez-espera'); await tira(telao, 'vez-telao');
  // Erra de propósito: um fio que certamente não é o número, nem a armadilha.
  const erra = async (k, n) => { const ruim = melhor(V[k].d).filter(o => !o.sei && !o.P.d && !(o.P[o.v] > 0)).at(-1); await p[k].locator(`.alguem[data-f="${ruim.f}"]`).click(); await p[k].locator(`[data-x=fio][data-i="${ruim.i}"]`).click(); await tira(p[k], n + '-fio'); await p[k].locator(`.nums [data-v="${ruim.v}"]`).click(); await tira(p[k], n + '-pronto'); await p[k].locator('.painel .go').click(); };
  await erra(k, 'aponta'); await dorme(200); await tira(p[k], 'errou'); await tira(telao, 'errou-telao');
  k = await anda(d => d.ferr.some(f => f.e === 'pronta')); if (k >= 0) { await toca(p[k], 'Ferramentas'); await tira(p[k], 'ferramentas'); await p[k].locator('.caixa [data-id=duplo]').click(); const b = melhor(V[k].d).find(o => !o.sei);
    await p[k].locator(`button.alguem[data-f="${b.f}"]`).click(); await p[k].locator(`[data-x=fio][data-f="${b.f}"]`).nth(0).click(); await p[k].locator(`[data-x=fio][data-f="${b.f}"]`).nth(1).click(); await tira(p[k], 'duplo'); await p[k].locator('[data-x=volta]').click(); }
  k = await anda(d => d.so.length && d.turno > 14); if (k >= 0) await tira(p[k], 'sozinho'); await tira(p[1], 'tarde'); await tira(telao, 'tarde-telao');
  await anda(() => false); if (V[0].tela === 'vez') for (let i = 0; i < 60 && V[0].tela === 'vez'; i++) { await seguir(); await dorme(50); } await p[1].locator('.fim').waitFor(); await dorme(1300); await tira(p[1], 'fim-' + V[0].d.res); await tira(telao, 'fim-telao');
  // Missão fácil, para usar as ferramentas pelos botões.
  const host = (a, m = {}) => manda('/acao', { token: tok[0], a, ...m }), usa = { lanterna: 0, radio: 0, multimetro: 0 }; await host('lobby'); await host('cfg', { k: 'missao', v: 3 }); await host('comecar'); await seguir(); await dorme(150);
  k = await anda(d => d.turno > 6 && d.vez !== V[0].jog[4].id); await host('tirar', { id: V[0].jog[4].id }); await dorme(200); if (V[0].tela === 'vez') { await tira(p[dono()], 'saiu'); await tira(telao, 'saiu-telao'); }
  while ((k = await anda(d => d.ferr.some(f => f.e === 'pronta' && f.id in usa) && d.linhas.some(l => l.dono !== d.vez && l.fios.some((f, i) => !f.e && l.fios[i + 1] && !l.fios[i + 1].e)))) >= 0) {
    const d = V[k].d, id = d.ferr.find(f => f.e === 'pronta' && f.id in usa).id, q = p[k]; await toca(q, 'Ferramentas'); await q.locator(`.caixa [data-id=${id}]`).click();
    if (id === 'multimetro') { const l = d.linhas.find(l => l.dono !== d.vez && l.fios.some((f, i) => !f.e && l.fios[i + 1] && !l.fios[i + 1].e)), i = l.fios.findIndex((f, i) => !f.e && l.fios[i + 1] && !l.fios[i + 1].e); await q.locator(`button.alguem[data-f="${l.f}"]`).click(); await q.locator(`[data-x=fio][data-i="${i}"]`).click(); await q.locator(`[data-x=fio][data-i="${i + 1}"]`).click(); }
    else await q.locator('.nums button:not(:disabled)').first().click();
    await tira(q, 'usa-' + id); await q.locator('.painel .go').click(); await dorme(200); if (V[k].d.ferr.find(f => f.id === id).e !== 'usada') throw Error(id + ' não foi usada'); await tira(q, 'usou-' + id); if (id === 'multimetro') await tira(telao, 'usou-telao');
  }
  await dorme(1300); await tira(p[1], 'fim3-' + V[0].d.res);
  // Em dupla, a missão com mais fios: duas fileiras cada.
  await host('lobby'); for (const j of V[0].jog.slice(2)) await host('tirar', { id: j.id }); await host('cfg', { k: 'missao', v: 8 }); await host('comecar'); await dorme(150); await tira(p[0], 'dupla-inicio'); await seguir(); await dorme(200);
  await tira(p[dono()], 'dupla'); await tira(p[1 - dono()], 'dupla-espera'); await tira(telao, 'dupla-telao');
  // A primeira missão, para ver a vitória.
  await host('lobby'); await host('cfg', { k: 'missao', v: 1 }); await host('comecar'); await seguir(); await dorme(150); await anda(() => false); await dorme(1300); await tira(p[0], 'fim2-' + V[0].d.res); await tira(telao, 'fim2-telao');
  // A derrota, desenhada com dados de mentira.
  for (const [q, n] of [[p[0], 'fim4-estourou'], [telao, 'fim4-telao']]) { await q.evaluate(async tv => { const T = (await import('/jogos/fios/telas.js')).default, N = ['', 'Ana', 'Guilhermina', 'Caio'], F = l => l.map(v => ({ v, e: v === 'd' || v > 6 ? null : 'ok', rel: null })), d = { m: 5, turno: 9, pista: [], erros: 7, limite: 7, res: 'estourou', porque: 'armadilha', ev: [{ t: 9, o: 'errou', quem: 1, de: 3, v: 4, era: 'd' }], linhas: [[1, 2, 4, 5, 8, 9], [1, 3, 3, 6, 7, 12], [2, 'd', 5, 6, 9, 11]].map((l, f) => ({ f, dono: f + 1, saiu: null, fios: F(l) })) };
    document.querySelector('.gam').outerHTML = T.fim({ eu: 1, d }, { telao: tv, assiste: tv, nome: i => N[i], cor: i => ['', '#c62828', '#1565c0', '#2e7d32'][i], esc: String, plural: (n, a, b) => n + ' ' + (n === 1 ? a : b) }); }, q === telao); await dorme(600); await tira(q, n); }
}, { largura: 360, altura: 640 });
console.log('ok');
