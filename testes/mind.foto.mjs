import { comSala } from './navegador.mjs';
const confere = (q, onde, cabe) => q.evaluate(([o, cabe]) => {
  const r = [], de = document.documentElement; if (de.scrollWidth > de.clientWidth) r.push(o + ': rola de lado');
  // No fim a base põe a nota e três botões: rolar é aceitável, mas o resultado tem de aparecer inteiro.
  if (cabe === 'resultado') { const b = document.querySelector('.acabou-m').getBoundingClientRect(); if (scrollY || b.bottom > innerHeight + 1) r.push(`${o}: resultado cortado, ${b.bottom}/${innerHeight}`); }
  else if (cabe && de.scrollHeight > innerHeight + 1) r.push(`${o}: não cabe na tela, ${de.scrollHeight}/${innerHeight}`);
  for (const b of document.querySelectorAll('.mind button')) { const t = b.getBoundingClientRect(); if (t.height < 43.5 || t.width < 43.5) r.push(`${o}: alvo pequeno ${b.textContent}`); }
  for (const c of document.querySelectorAll('.mind *')) if (c.scrollWidth > c.clientWidth + 1 && c.clientWidth && getComputedStyle(c).display !== 'inline') r.push(`${o}: cortado ${c.className} ${c.textContent}`);
  if (r.length) throw Error(r.join('\n')); return `${o}: altura ${de.scrollHeight}/${innerHeight}`;
}, [onde, cabe]);
const NOMES = ['Ana', 'Beto', 'Maria Aparecida', 'Dani'];
await comSala('mind', NOMES, async ({ p, telao, sala, foto, toca, dorme }) => {
  const api = sala.replace('/s/', '/api/salas/'), posta = (cam, b) => fetch(api + cam, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json());
  const token = q => q.evaluate(() => localStorage['sala-' + location.pathname.slice(3)]), tk = await Promise.all(p.map(token));
  const tira = async (q, n, cabe) => { await dorme(150); await foto(q, n); console.log(await confere(q, n, cabe)); };
  const tela = (q, t) => q.waitForSelector(`#app[data-tela=${t}]`), qual = () => p[0].locator('#app').getAttribute('data-tela');
  const todos = async () => { await dorme(600); for (const q of p) await toca(q, 'Já me concentrei'); }; // passa da trava
  const maos = async () => (await Promise.all(p.map(async (q, i) => ({ i, q, n: +await q.locator('#baixar').getAttribute('data-n', { timeout: 200 }).catch(() => 0) })))).filter(x => x.n).sort((a, b) => a.n - b.n);
  const bate = q => q.evaluate(() => document.querySelector('#baixar').click()); // sem a espera do Playwright, que perde a corrida
  const segue = () => posta('/acao', { token: tk[0], a: 'seguir' }), ate = async f => { for (let i = 0; i < 400 && !await f(); i++) { await segue(); await dorme(20); } };
  await tira(p[0], '01-lobby'); await toca(p[0], 'começar'); await tela(p[0], 'concentra'); await dorme(600); await tira(p[0], '02-concentra', true); await toca(p[1], 'Já me concentrei'); await tira(p[1], '02-pronto', true); await tira(telao, '02-telao', true);
  for (const i of [0, 2, 3]) await toca(p[i], 'Já me concentrei'); await tela(p[0], 'contagem'); await tira(p[0], '03-contagem', true); await tira(telao, '03-telao', true);
  await tela(p[0], 'jogo'); await tira(p[0], '04-jogo', true); await tira(telao, '04-telao', true);
  // Quase juntos: os dois pedidos saem no mesmo instante, cada um com a mesa que via.
  let m = await maos(); await Promise.all([bate(m[0].q), bate(m[1].q)]); await dorme(250); const recado = await Promise.all(p.map(q => q.locator('#aviso').innerText())); console.log('quase juntos:', recado.filter(Boolean)); if (recado.filter(Boolean).length !== 1) throw Error('era para um só ser recusado');
  await tira(p[recado.findIndex(Boolean)], '05-recusado', await qual() === 'jogo'); if (await qual() === 'jogo') await tira(m[0].q, '05-sem-cartas', true);
  // A trava depois de a mesa mudar: aparece apagada, engole o toque e some em 250 ms; quem baixou espera 500 ms do próprio toque.
  const trava = q => q.evaluate(() => new Promise(ok => { const t0 = performance.now(); let n = 0; const b = () => document.querySelector('.mind'), f = () => { if (b().classList.contains('trava')) n = performance.now() - t0; if (performance.now() - t0 > 900) ok(Math.round(n)); else requestAnimationFrame(f); }; f(); }));
  if (await qual() === 'jogo') { await dorme(600); m = await maos(); if (m.length > 1) { const [a, b] = m, um = trava(a.q), outro = trava(b.q); await bate(a.q); const l = await Promise.all([um, outro]); console.log('trava, quem baixou e o outro:', l); if (l[0] < 380 || l[0] > 800 || l[1] < 180 || l[1] > 550) throw Error('trava fora do esperado ' + l); } }
  // Erro de propósito na fase 2, com toque duplo.
  await ate(async () => await qual() === 'passou'); await dorme(600); await tira(p[2], '06-passou', true); await tira(telao, '06-telao', true); await toca(p[2], 'Ir para a fase 2'); await tela(p[0], 'concentra'); await todos(); await tela(p[0], 'jogo'); await dorme(100);
  m = await maos(); const maior = m.at(-1); await maior.q.dblclick('#baixar'); await dorme(250); await tira(maior.q, '07-errei'); await tira(m[0].q, '07-minha-saiu'); await tira(telao, '07-telao', true);
  if (await qual() === 'concentra') await todos(); else { await dorme(600); await toca(p[0], 'Ir para'); await tela(p[0], 'concentra'); await todos(); }
  await tela(p[0], 'jogo'); await dorme(100); await toca(p[3], 'Propor estrela'); await tela(p[0], 'votacao'); await dorme(600); await tira(p[0], '08-voto', true); await tira(p[3], '08-propus', true); await tira(telao, '08-telao', true);
  await toca(p[2], 'Não usar'); await tela(p[0], 'contagem'); await tira(p[0], '09-recusada', true); await tela(p[0], 'jogo'); await toca(p[0], 'Propor estrela'); await tela(p[0], 'votacao'); await dorme(600); for (const i of [1, 2, 3]) await toca(p[i], 'Aceitar'); await tira(p[1], '10-estrela'); await tira(telao, '10-telao', true);
  // Última fase, oito cartas cada, com pausa.
  await ate(async () => /Fase 8/.test(await p[0].locator('.estado').innerText().catch(() => ''))); await tira(p[2], '11-fase8'); await todos(); await tela(p[0], 'jogo'); await dorme(100); m = await maos(); await m[0].q.click('#baixar'); await dorme(650); await tira(p[2], '12-oito', true); await tira(telao, '12-telao', true);
  await toca(p[1], 'Pedir pausa'); await tira(p[0], '13-pausa'); await tira(telao, '13-telao', true); await todos(); await tela(p[0], 'jogo'); await dorme(100);
  m = await maos(); await m.at(-1).q.click('#baixar'); await tira(p[0], '14-erro-grande'); await tira(telao, '14-telao'); await ate(async () => await qual() === 'fim'); await tira(p[0], '15-venceu', 'resultado'); await tira(telao, '15-telao', true);
  // Oito pessoas.
  for (const nome of ['Guilhermina Rosa', 'Zé', 'Fernanda Lima', 'Lu']) tk.push((await posta('/entrar', { nome })).token);
  await dorme(600); await toca(p[0], 'Jogar de novo'); await tela(p[0], 'concentra'); await tira(p[0], '16-oito-pessoas'); await ate(async () => /Fase 5/.test(await p[0].locator('.estado').innerText().catch(() => ''))); await segue(); await segue(); await tela(p[0], 'jogo'); await tira(p[2], '17-oito-jogo', true); await tira(telao, '17-telao', true);
  // A maior carta entre os quatro celulares, até acabarem as vidas.
  for (let i = 0; i < 40 && await qual() !== 'fim'; i++) { while (!['jogo', 'fim'].includes(await qual())) { await segue(); await dorme(60); } m = await maos(); if (!m.length) { await segue(); await dorme(60); continue; } await dorme(520); await m.at(-1).q.click('#baixar'); await dorme(120); if (!i) { await tira(p[0], '18-erro-oito'); await tira(telao, '18-telao', true); } if (await qual() === 'passou') { await toca(p[0], 'Menu'); await toca(p[0], 'Encerrar'); await tela(p[0], 'lobby'); await toca(p[0], 'começar'); await tela(p[0], 'concentra'); } }
  await tira(p[0], '19-fim', 'resultado'); await tira(telao, '19-telao', true);
  // A derrota, desenhada com dados de mentira.
  for (const [q, n] of [[p[0], '20-perdeu'], [telao, '20-telao']]) { await q.evaluate(async tel => { const T = (await import('/jogos/mind/telas.js')).default, N = ['', 'Ana', 'Beto', 'Dani'];
    document.querySelector('.mind').outerHTML = T.fim({ eu: 1, d: { fase: 6, fases: 8, venceu: false, vidas: 0, estrelas: 1, ev: { o: 'erro', j: 2, n: 47, menores: [[1, 45], [3, 12], [3, 46]] } } }, { telao: tel, nome: i => N[i], cor: () => '#1565c0' }); }, q === telao); await tira(q, n, q === telao || 'resultado'); }
}, { largura: 360, altura: 640 });
console.log('ok');
