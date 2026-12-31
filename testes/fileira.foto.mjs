import assert from 'node:assert/strict'; import { comSala } from './navegador.mjs'; import { grupo, jogadas } from '../public/jogos/fileira/grupos.js';
await comSala('fileira', ['Ana', 'Beto', 'Maria Fernanda S'], async ({ p, telao, base, sala, foto, toca, dorme }) => {
  const cod = sala.slice(-4), post = async (cam, m) => { const r = await fetch(`${base}/api/salas/${cod}/${cam}`, { method: 'POST', body: JSON.stringify(m) }), j = await r.json(); if (!r.ok) throw Error(j.erro); return j; };
  const tela = (q, t) => q.waitForSelector(`#app[data-tela=${t}]`);
  const dedo = async q => { const c = await q.context().newCDPSession(q); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true }); return (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); };
  const cabe = async (q, n) => { const l = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight, innerHeight]); assert.ok(l[0] <= l[1], n + ' rola de lado ' + l); if (l[2] > l[3]) console.log(`${n}: passa ${l[2] - l[3]} px da altura`); };
  const mao = q => q.locator('#fl-mao .b').evaluateAll(l => l.map(b => [+b.querySelector('b').textContent, +b.querySelector('small').textContent]));
  const mesa = q => q.locator('#fl-mesa .grupo .f').evaluateAll(l => l.map(b => [+b.querySelector('b').textContent, +b.querySelector('small').textContent]));
  const daVez = async () => { for (const q of p) if (/Sua vez|Agora baixe/.test(await q.locator('h1').textContent())) return q; }, carta = (q, i) => q.locator('#fl-mao .b').nth(i), centro = async l => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const k = q => q.locator('#fl').getAttribute('data-k'), anda = async (q, f) => { const a = await k(p[0]); await f(); for (const x of [...p, telao]) await x.waitForFunction(a => document.querySelector('#fl')?.dataset.k !== a, a); };
  const longo = l => l.reduce((a, b) => b[1] - b[0] > a[1] - a[0] ? b : a);
  await foto(p[0], '01-lobby'); await toca(p[0], 'começar'); await tela(p[2], 'virar'); await p[1].setViewportSize({ width: 360, height: 640 }); await foto(p[1], '02-virar');
  const antes = await mao(p[1]); await toca(p[1], 'Virar todas'); assert.deepEqual(await mao(p[1]), antes.map(c => [c[1], c[0]])); await foto(p[1], '03-virada'); await cabe(p[1], 'virar'); await toca(p[1], 'Ficar com'); await p[1].getByText('Escolhendo').waitFor(); assert.deepEqual(await mao(p[1]), antes.map(c => [c[1], c[0]])); await foto(p[1], '04-virar-espera'); await foto(telao, '05-virar-telao');
  await toca(p[0], 'Ficar com'); await toca(p[2], 'Ficar com'); await tela(telao, 'vez');

  // Primeira a jogar: arrasta por toque, com a tela refeita debaixo do dedo.
  let q = await daVez(), l = await mao(q); await foto(q, '06-comeca'); const dd = await dedo(q), [de, ate] = longo(jogadas(l, []));
  await dd('touchStart', ...await centro(carta(q, de))); await dd('touchMove', ...await centro(carta(q, Math.min(l.length - 1, ate + 1)))); await foto(q, '07-arrasta-ruim'); assert.equal(await q.locator('[data-fl=baixa]').isDisabled(), ate + 1 < l.length);
  await q.evaluate(() => { document.getElementById('app').innerHTML = document.getElementById('app').innerHTML; }); await dd('touchMove', ...await centro(carta(q, ate))); await dd('touchEnd'); await dorme(60);
  assert.equal(await q.locator('#fl-mao .s').count(), ate - de + 1); assert.equal(await q.evaluate(() => scrollY), 0); await foto(q, '08-arrasta-bom'); await cabe(q, 'vez');
  await anda(q, () => q.locator('[data-fl=baixa]').tap?.().catch(() => q.locator('[data-fl=baixa]').click())); assert.deepEqual(await mesa(telao), l.slice(de, ate + 1));
  await foto(q, '09-espera'); await foto(telao, '10-telao');

  // Quem espera já escolhe, e a escolha fica quando a vez passa.
  const x = await daVez(), y = p.find(z => z !== x && z !== q); const ly = await mao(y); await carta(y, 0).click(); await y.waitForSelector('#fl-mao .s'); await foto(y, '11-espera-escolhendo');
  await x.setViewportSize({ width: 360, height: 640 }); await foto(x, '12-responder-360'); await cabe(x, 'responder 360');
  // Pegar: ponta, lado, vão, confirmar.
  await x.locator('[data-fl=pega]').last().click(); await foto(x, '13-pega-lado'); await x.locator('[data-fl=lado]').nth(1).click(); const lx = await mao(x), m = await mesa(telao), b = await carta(x, 2).boundingBox(); await x.mouse.click(b.x + b.width - 6, b.y + 30); await dorme(50); await foto(x, '14-pega-encaixe'); await cabe(x, 'pegar 360');
  const quer = [...lx.slice(0, 3), [...m.at(-1)].reverse(), ...lx.slice(3)]; assert.deepEqual(await mao(x), quer); await anda(x, () => x.locator('[data-fl=encaixa]').click()); assert.deepEqual(await mao(x), quer);
  assert.equal(await y.locator('#fl-mao .s').count(), 1, 'a escolha feita na espera sumiu'); assert.deepEqual(await mao(y), ly);

  // Joga sozinho até o placar, com o robô escolhendo o maior grupo; fotografa a dobradinha e a mão comprida.
  let fotoD = false, fotoN = false;
  for (let i = 0; i < 60 && await p[0].locator('#app[data-tela=vez]').count(); i++) {
    const z = await daVez(), h = await mao(z), ms = await mesa(telao), js = jogadas(h, ms), passa = async f => { const a = await k(p[0]); await f(); await Promise.all([...p, telao].map(w => w.waitForFunction(a => document.querySelector('#fl')?.dataset.k !== a, a))); };
    if (!js.length && !fotoN && ms.length) { fotoN = true; await z.setViewportSize({ width: 360, height: 640 }); await foto(z, '15-nada-vence'); await cabe(z, 'nada vence'); const g = z.locator('#fl-acoes [data-fl=pega]'); assert.equal(await g.count(), ms.length > 1 ? 2 : 1); assert.match(await g.last().textContent(), new RegExp('Pegar o ' + ms.at(-1)[0])); await g.last().click(); assert.equal(+await z.locator('[data-fl=lado] b').first().textContent(), ms.at(-1)[0]); await z.locator('[data-fl=cancela]').click(); }
    if (js.length && (i > 9 || !ms.length || await z.getByText('Agora baixe').count())) { const [a, c] = i > 9 ? longo(js) : [js[0][0], js[0][0]]; await carta(z, a).click(); if (c > a) await carta(z, c).click(); if (await z.locator('[data-fl=baixa]').isDisabled()) { await foto(z, '99-travou'); throw Error('não deixou baixar ' + JSON.stringify([h, ms, a, c])); } await passa(() => z.locator('[data-fl=baixa]').click()); continue; }
    await z.locator('[data-fl=pega]').first().click(); const r = await carta(z, 0).boundingBox(); await z.mouse.click(r.x + 5, r.y + 30); const db = z.locator('[data-fl=dobra]');
    if (!fotoD && await db.count() && await db.isEnabled()) { fotoD = true; await foto(z, '18-dobradinha'); await passa(() => db.click()); await foto(z, '19-dobradinha-baixar'); await foto(p.find(w => w !== z), '20-dobradinha-outros'); continue; }
    await passa(() => z.locator('[data-fl=encaixa]').click());
  }
  // Mão de 20 e mesa de 6, desenhadas com dados inventados: na partida são raras.
  if (await p[0].locator('#app[data-tela=vez]').count()) { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem'); }
  const longa = async (w, a, nome, dados = {}) => { await p[2].setViewportSize({ width: w, height: a }); await p[2].evaluate(async dados => {
    const T = (await import('/jogos/fileira/telas.js')).default, C = (...v) => v.map((a, i) => [a, a % 10 + 1]), nomes = ['Ana', 'Guilhermina Alves', 'Zé', 'Maria', 'Beto'], app = document.getElementById('app');
    const v = { cod: 'X', tela: 'vez', eu: 2, d: { rodada: 2, total: 5, k: dados.k ?? 9, comeca: 1, dupla: false, quem: nomes.map((_, i) => ({ id: i + 1, n: [9, 20, 7, 12, 3][i], fichas: [12, 3, 0, 4, 1][i], dobra: i !== 2, pega: 0 })), mesa: C(3, 4, 5, 6, 7, 8), dono: 1, vez: 2, deve: false, ult: { tipo: 'baixou', id: 1, que: '6 em sequência', venceu: 5 }, mao: C(3, 9, 10, 1, 1, 6, 2, 8, 8, 4, 5, 7, 7, 7, 2, 10, 3, 1, 6, 6), ...dados }, jog: [] };
    const h = { esc: String, telao: false, assiste: false, nome: i => nomes[i - 1], cor: i => ['#c62828', '#1565c0', '#2e7d32', '#8e24aa', '#b85c00'][i - 1], plural: (n, a, b) => n + ' ' + (n === 1 ? a : b), manda() {} };
    app.innerHTML = '<div class="topo"><span>Scout · ABCD</span><span id="tempo">45</span><button class="link">Menu</button></div>' + T.vez(v, h); T.liga(v, h);
  }, dados); await dorme(80); await foto(p[2], nome); await cabe(p[2], nome); };
  await longa(360, 640, '16-mao-comprida'); await longa(780, 360, '17-deitado'); await longa(640, 360, '17b-deitado-12', { k: 10, mesa: [[5, 1], [5, 2], [5, 3]], mao: [[3, 9], [9, 1], [10, 2], [1, 3], [1, 4], [6, 1], [6, 2], [6, 3], [8, 9], [4, 9], [5, 9], [7, 8]] });
  await carta(p[2], 5).click(); await carta(p[2], 7).click(); await foto(p[2], '17c-deitado-serve'); await p[2].locator('[data-fl=pega]').first().click(); await foto(p[2], '17d-deitado-pega'); await cabe(p[2], 'deitado pega'); await p[2].setViewportSize({ width: 390, height: 780 }); await p[2].reload(); await dorme(300);
  while (await p[0].locator('#app[data-tela=vez]').count()) { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem'); await dorme(150); }
  await foto(p[1], '21-placar'); await foto(telao, '22-placar-telao'); await cabe(p[1], 'placar');

  // Cinco pessoas em 360 px, com a mão que cresce; depois dupla.
  await toca(p[0], 'Menu'); await toca(p[0], 'Encerrar'); await tela(p[0], 'lobby'); const tk = []; for (const nome of ['Guilhermina Alves', 'Zé']) tk.push((await post('entrar', { nome })).token);
  await toca(p[0], '90 s'); await toca(p[0], 'começar'); await tela(p[0], 'virar'); await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem'); await tela(telao, 'vez'); for (let i = 0; i < 3; i++) { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem'); await dorme(150); }
  await p[0].setViewportSize({ width: 360, height: 640 }); await foto(p[0], '23-cinco-360'); await cabe(p[0], 'cinco'); await foto(telao, '24-cinco-telao');
  await toca(p[0], 'Menu'); await foto(p[0], '25-menu'); await toca(p[0], 'Tirar Zé'); await tela(p[0], 'virar'); await foto(p[0], '26-saiu'); await cabe(p[0], 'saiu');
  await toca(p[0], 'Menu'); await toca(p[0], 'Encerrar'); for (const n of ['Maria', 'Guilhermina']) { await tela(p[0], 'lobby'); await p[0].getByRole('button', { name: 'Tirar ' + n }).click(); await dorme(150); }
  await toca(p[0], 'começar'); await tela(p[0], 'virar'); await p[0].setViewportSize({ width: 360, height: 640 }); await foto(p[0], '26b-dupla-virar'); await cabe(p[0], 'dupla virar'); await toca(p[0], 'Ficar com'); await toca(p[1], 'Ficar com'); await tela(p[1], 'vez'); await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem'); await dorme(200); q = await [p[0], p[1]].find(Boolean); for (const w of p.slice(0, 2)) if (/Sua vez/.test(await w.locator('h1').textContent())) q = w; await q.setViewportSize({ width: 360, height: 640 }); await foto(q, '27-dupla'); await cabe(q, 'dupla');
  // O fim: com 2 pessoas, "Seguir" até acabar.
  for (let i = 0; i < 200 && !await p[0].locator('#app[data-tela=fim]').count(); i++) { await post('acao', { token: await p[0].evaluate(() => localStorage['sala-' + location.pathname.slice(3)]), a: 'seguir' }); await dorme(20); }
  await tela(p[0], 'fim'); await dorme(200); await foto(p[0], '28-fim'); await cabe(p[0], 'fim'); await foto(telao, '29-fim-telao');
});
console.log('ok'); process.exit(); // o relógio da sala com tempo por vez deixaria o processo aberto
