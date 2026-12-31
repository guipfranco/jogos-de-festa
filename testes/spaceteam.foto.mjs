import { comSala } from './navegador.mjs';
const NOMES = ['Ana', 'Beto', 'Maria Aparecida', 'Dani'];
// Mede o que a pessoa precisa ver e tocar: nada rola de lado, o voo cabe inteiro, alvos de 44 px, texto sem corte.
const confere = (q, onde, cabe) => q.evaluate(([o, cabe]) => {
  const r = [], de = document.documentElement; if (de.scrollWidth > de.clientWidth) r.push(o + ': rola de lado'); if (cabe && de.scrollHeight > innerHeight + 1) r.push(`${o}: não cabe, ${de.scrollHeight}/${innerHeight}`);
  for (const b of document.querySelectorAll('.carreto button')) { const t = b.getBoundingClientRect(); if (t.height < 43.5 || t.width < 43.5) r.push(`${o}: alvo ${Math.round(t.width)}x${Math.round(t.height)} ${b.textContent}`); if (cabe && t.bottom > innerHeight) r.push(`${o}: fora da tela ${b.textContent}`); }
  for (const c of document.querySelectorAll('.carreto :is(b,strong,small,p,h1,button,.ctl,.ordem,li)')) if (c.clientWidth && getComputedStyle(c).display !== 'inline' && (c.scrollWidth > c.clientWidth + 1 || c.matches('.ctl,.ordem,.meia>button') && c.scrollHeight > c.clientHeight + 1)) r.push(`${o}: cortado ${c.className || c.tagName} "${c.textContent}" ${c.scrollWidth}x${c.scrollHeight} em ${c.clientWidth}x${c.clientHeight}`);
  // Contraste do texto sobre o primeiro fundo sólido.
  const cor = s => (s.match(/[\d.]+/g) ?? [0, 0, 0, 0]).map(Number), lum = c => c.slice(0, 3).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  for (const c of document.querySelectorAll('.carreto :is(b,strong,small,p,h1,li,span,button)')) { if (![...c.childNodes].some(n => n.nodeType === 3 && n.data.trim()) || c.closest('.alav')) continue; let f = c; while (f && (cor(getComputedStyle(f).backgroundColor)[3] === 0)) f = f.parentElement; const a = lum(cor(getComputedStyle(c).color)), b = lum(cor(getComputedStyle(f ?? document.body).backgroundColor)), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.5) r.push(`${o}: contraste ${k.toFixed(1)} "${c.textContent}"`); }
  if (r.length) console.log(r.join('\n')); return r;
}, [onde, cabe]);
await comSala('spaceteam', NOMES, async ({ p, telao, sala, foto, toca, dorme }) => {
  const api = sala.replace('/s/', '/api/salas/'), posta = (cam, b) => fetch(api + cam, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json()), ruins = [];
  const tk = await Promise.all(p.map(q => q.evaluate(() => localStorage['sala-' + location.pathname.slice(3)]))), age = (i, a, m = {}) => posta('/acao', { token: tk[i], a, ...m });
  const tira = async (q, n, cabe) => { await dorme(120); await foto(q, n); ruins.push(...await confere(q, n, cabe)); }, tela = async (t, q = p[0]) => q.waitForSelector(`#app[data-tela=${t}]`);
  const olha = tkn => new Promise((ok, ruim) => { const w = new WebSocket(sala.replace('http', 'ws').replace('/s/', '/api/salas/') + '/ws' + (tkn ? '?token=' + tkn : '')); w.onmessage = e => { if (e.data[0] === '{') { ok(JSON.parse(e.data)); w.close(); } }; w.onerror = ruim; });
  // Cumpre pela rede a ordem de cada um, achando o dono pelo nome do controle.
  const VALOR = v => { const o = v.d.ordem; return o.faz === 'Acenda' ? 1 : o.faz === 'Apague' ? 0 : o.em?.startsWith('no ') ? +o.em.slice(3) : null; };
  const volta = async (qtd = 4) => { for (let i = 0; i < qtd; i++) { const vs = await Promise.all(tk.map(olha)); if (vs[0].tela !== 'voo') return vs[0].tela; const o = vs[i % tk.length].d.ordem, casa = (a, b) => [...a].length === [...b].length && [...a].every((l, k) => l === '·' || l === [...b][k]);
    vs.forEach((v, k) => { for (const c of v.d.painel) if (casa(o.nome, c.nome)) age(k, 'mexer', { i: c.i, v: c.op ? c.op.indexOf(o.em.slice(3)) : VALOR(vs[i % tk.length]) ?? undefined }); }); await dorme(25); } return (await olha(tk[0])).tela; };
  await tira(p[0], '01-lobby'); await tira(telao, '01-telao'); await toca(p[0], 'começar'); await tela('preparar'); await dorme(400); await tira(p[0], '02-preparar', true); await toca(p[1], 'Já li'); await tira(p[1], '02-esperando', true); await tira(telao, '02-telao', true);
  for (const i of [0, 2, 3]) await toca(p[i], 'Já li'); await tela('voo'); await dorme(500); await tira(p[0], '03-voo', true); await tira(p[2], '03-voo-c', true); await tira(telao, '03-telao', true);
  // Toque de verdade: a chave muda na hora e a ordem de quem pediu troca.
  const ch = p[0].locator('.chave').first(), era = await ch.getAttribute('aria-checked'); await ch.dispatchEvent('pointerdown', { isPrimary: true }); if (await p[0].locator('.chave').first().getAttribute('aria-checked') === era) throw Error('a chave não respondeu na hora'); await dorme(300); if (await p[0].locator('.chave').first().getAttribute('aria-checked') === era) throw Error('a chave voltou sozinha');
  // A barra anda lisa e não recomeça quando outra pessoa mexe.
  const barra = () => p[0].evaluate(() => { const b = document.querySelector('.barra b'); return [document.querySelector('.ordem').dataset.k, b.getBoundingClientRect().width / b.parentElement.getBoundingClientRect().width]; }); const b1 = await barra(); await dorme(700); const b2 = await barra(); console.log('barra', b1, b2); if (b1[0] === b2[0] && !(b2[1] < b1[1])) throw Error('barra parada');
  const vistos = new Set(); let dano = 0; const t0 = Date.now();
  while (Date.now() - t0 < 75e3 && (vistos.size < 6 || dano < 2)) {
    const t = await volta(3); if (t === 'preparar') { const n = (await olha()).d.n; await dorme(350); if (n === 3 || n === 6) { await tira(p[0], `04-preparar-${n}`, true); } for (let i = 0; i < 4; i++) await age(i, 'pronto'); await dorme(450); if (n >= 6) for (const i of [0, 1, 2, 3]) await tira(p[i], `05-voo-${n}-${i}`, true); continue; }
    if (t === 'fim') break; const v = await olha();
    if (t === 'susto') { const o = v.d.susto.o; if (!vistos.has(o)) { vistos.add(o); await dorme(250); await tira(p[0], '06-' + o, true); await tira(telao, '06-telao-' + o, true); }
      if (o === 'fila') { const l = (await Promise.all(tk.map(olha))).map((x, i) => [i, x.d.susto.num]).sort((a, b) => a[1] - b[1]); await age(l[0][0], 'agarra', { k: v.d.susto.k }); await dorme(100); await tira(p[l[0][0]], '06-fila-foi', true); for (const [i] of l.slice(1)) await age(i, 'agarra', { k: v.d.susto.k }); }
      else if (o === 'segura') { await dorme(900); for (const q of p) await q.locator('.bolao').dispatchEvent('pointerdown', { isPrimary: true }); } else await age(0, 'seguir'); await dorme(80); await tira(telao, '07-telao-depois-' + o, true); }
    else if (v.d.nota && !vistos.has(v.d.nota.o) && ['poeira', 'chiado', 'troca'].includes(v.d.nota.o)) { const n = v.d.nota; vistos.add(n.o); const i = n.ids[0] - 1; await dorme(150); await tira(p[i], '06-' + n.o, true); await tira(p[[0, 1, 2, 3].find(k => !n.ids.includes(k + 1))], `06-${n.o}-outro`, true);
      if (n.o === 'poeira') { const po = p[i].locator('.po'), q = await po.count(); if (q) { for (let k = 0; k < 3; k++) await p[i].locator('.po').first().dispatchEvent('pointerdown', { isPrimary: true }); if (await po.count() !== q - 1) throw Error('a poeira não saiu'); } } }
    else if (vistos.size > 5 && dano < 2) { for (let i = 0; i < 7 && (await olha()).tela === 'voo'; i++) await age(0, 'seguir'); await dorme(150); if ((await olha()).tela === 'voo') await tira(telao, `08-dano-${dano++}`, true); await dorme(1800); }
  }
  console.log('vistos', [...vistos], 'dano', dano);
  for (let i = 0; i < 400 && (await olha()).tela !== 'fim'; i++) await age(0, 'seguir'); await tela('fim'); await dorme(1900); await tira(p[1], '09-quebrou'); await tira(telao, '09-telao', true);
  // Partida curta até o fim.
  await age(0, 'lobby'); await age(0, 'cfg', { k: 'trechos', v: 5 }); await age(0, 'comecar'); for (let i = 0; i < 400; i++) { const t = await volta(4); if (t === 'fim') break; if (t === 'preparar') for (let k = 0; k < 4; k++) await age(k, 'pronto'); if (t === 'susto') await age(0, 'seguir'); }
  await tela('fim'); await dorme(300); await tira(p[0], '10-entregue'); await tira(telao, '10-telao', true);
  await p[3].goto(new URL('/', sala).href); await p[3].waitForSelector('[data-id=spaceteam]'); await p[3].locator('[data-id=spaceteam]').scrollIntoViewIfNeeded(); await dorme(400); await p[3].locator('[data-id=spaceteam]').screenshot({ path: 'fotos/spaceteam/11-cartaz.png' }); await telao.goto(new URL('/?jogo=spaceteam', sala).href); await dorme(400); await foto(telao, '11-pagina');
  console.log(ruins.length ? 'PROBLEMAS\n' + [...new Set(ruins)].join('\n') : 'medidas boas');
}, { largura: 360, altura: 640 });
console.log('ok');