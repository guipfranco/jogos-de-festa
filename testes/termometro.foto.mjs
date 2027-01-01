import assert from 'node:assert/strict'; import { comSala } from './navegador.mjs';
await comSala('termometro', ['Ana', 'Beto', 'Maria Fernanda S'], async ({ p, telao, base, sala, foto, toca, dorme }) => {
  const cod = sala.slice(-4), post = async (cam, m) => { const r = await fetch(`${base}/api/salas/${cod}/${cam}`, { method: 'POST', body: JSON.stringify(m) }), j = await r.json(); if (!r.ok) throw Error(j.erro); return j; };
  const tela = (q, t) => q.waitForSelector(`#app[data-tela=${t}]`), y = q => q.evaluate(() => +document.querySelector('.termo').style.getPropertyValue('--g')), todas = [...p, telao];
  const quem = async () => { await Promise.all(p.map(q => q.waitForSelector('#app[data-tela=dica]'))); for (const q of p) if (await q.locator('[data-f=dica]').count()) return q; };
  const caixa = async q => { const b = await q.locator('.termo').boundingBox(), s = b.width / 400; return k => { const a = Math.PI * (1 - k / 100); return [b.x + s * (200 + 140 * Math.cos(a)), b.y + s * (200 - 140 * Math.sin(a))]; }; };
  const dedo = async q => { const c = await q.context().newCDPSession(q); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true }); return (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); };
  const semRolar = async (q, n) => { const l = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); assert.ok(l[0] <= l[1], n + ' rola de lado ' + l); };
  await foto(p[0], '01-lobby');

  // Todos juntos: arraste por toque com outra pessoa mexendo ao mesmo tempo.
  await toca(p[0], 'começar'); await tela(p[2], 'dica'); let v = await quem(), o = p.filter(q => q !== v);
  // O celular de quem dá a dica, se virar telão, não mostra o alvo.
  const tv = await v.context().newPage(); await tv.goto(sala + '?telao'); await tv.getByText('está pensando').waitFor(); assert.equal(await tv.locator('.alvo').count(), 0); await tv.close();
  const aberta = q => q.locator('.termo.aberta').count(), gira = async q => { await toca(q, 'Girar'); await q.locator('#ditar').waitFor(); await dorme(700); };
  await foto(v, '02-dica-girar'); assert.equal(await aberta(v), 0); assert.ok(!await v.locator('#ditar').isVisible());
  // Gira com o dedo: o aro acompanha, e a tampa abre sozinha.
  { const c = await caixa(v), q = v.mouse; await q.move(...c(20)); await q.down(); await q.move(...c(60), { steps: 6 }); await foto(v, '02-dica-girando'); await q.up(); await v.locator('#ditar').waitFor(); await dorme(700); assert.equal(await aberta(v), 1); }
  await foto(v, '02-dica-dono'); await v.mouse.click(...(await caixa(v))(50)); assert.equal(await aberta(v), 0); await toca(v, 'Abrir a tampa'); assert.equal(await aberta(v), 1);
  for (const q of [...o, telao]) assert.equal(await q.locator('.alvo').count(), 0); await foto(o[0], '03-dica-espera'); await foto(telao, '03-dica-telao'); await toca(v, 'Trocar de escala'); await v.getByText('Trocar de escala').waitFor({ state: 'detached' });
  await v.fill('[name=dica]', 'Pastel de feira às sete da manhã'); await toca(v, 'Mandar'); await tela(o[1], 'palpite'); await tela(telao, 'palpite');
  const [A, B] = o, toque = await dedo(A), a = await caixa(A), b = await caixa(B);
  assert.ok(await A.locator('#travar').isDisabled());
  const desde = await A.evaluate(() => performance.now()); await toque('touchStart', ...a(30)); await B.mouse.move(...b(70)); await B.mouse.down(); let pior = 0;
  for (let i = 0; i < 40; i++) {
    const k = 30 + 35 * i / 39; await Promise.all([toque('touchMove', ...a(k)), B.mouse.move(...b(70 - 40 * i / 39))]);
    if (i === 20) await A.evaluate(() => { app.innerHTML = app.innerHTML; }); // a tela refeita debaixo do dedo
    await dorme(25); pior = Math.max(pior, Math.abs(await y(A) - k));
  }
  assert.ok(pior < .6, 'o ponteiro fugiu do dedo: ' + pior); assert.equal(await A.evaluate(() => scrollY), 0);
  await foto(A, '04-juntos-arrastando'); await B.mouse.up(); await dorme(250); assert.ok(Math.abs(await y(A) - 65) < .6, 'voltou atrás com o dedo parado');
  await toque('touchEnd'); let saltos = 0; for (let i = 0; i < 20; i++) { await dorme(20); saltos = Math.max(saltos, Math.abs(await y(A) - 65)); } assert.ok(saltos < .6, 'pulou ao soltar: ' + saltos);
  const ys = await Promise.all(todas.map(y)); assert.ok(Math.max(...ys) - Math.min(...ys) < .6, 'aparelhos diferentes: ' + ys);
  // Medido no relógio do próprio celular.
  const envios = await A.evaluate(desde => performance.getEntriesByType('resource').filter(e => e.name.endsWith('/acao') && e.startTime >= desde).map(e => e.startTime), desde), vaos = envios.slice(1).map((e, i) => e - envios[i]);
  assert.ok(envios.length > 5 && Math.min(...vaos) > 145, 'envios seguidos demais: ' + vaos.map(Math.round));
  console.log(`arraste: pior desvio ${pior.toFixed(2)}, ${envios.length} envios, menor vão ${Math.round(Math.min(...vaos))} ms`);
  // Teclado, já com a tela original de volta.
  await B.locator('.tecla').focus(); const y0 = await y(B); await B.keyboard.press('ArrowUp'); await B.keyboard.press('ArrowUp'); await dorme(500); assert.ok(await y(B) > y0 && Math.abs(await y(A) - await y(B)) < .6, 'teclado'); await foto(B, '05-juntos-teclado');
  await foto(v, '06-juntos-dono'); assert.equal(await v.locator('.alvo').count(), 0, 'alvo aberto ao lado dos outros'); await toca(v, 'Abrir a tampa'); assert.equal(await v.locator('.alvo').count(), 1); await foto(v, '06-juntos-dono-aberto'); await v.locator('.fala').click(); assert.equal(await v.locator('.alvo').count(), 0); await foto(telao, '07-juntos-telao'); await toca(B, 'Travar'); await foto(B, '08-juntos-confirma'); await toca(B, 'Sim, travar'); await tela(A, 'revelacao'); await dorme(1400); await foto(A, '09-juntos-revela'); await foto(telao, '10-juntos-revela-telao');
  for (let i = 0; i < 2; i++) { await p[0].evaluate(() => document.querySelector('[data-loc=menu]').click()); await toca(p[0], 'Seguir sem'); await dorme(400); }
  while (await p[0].locator('#app[data-tela=fim]').count() === 0) { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem'); await dorme(400); }
  await dorme(2000); await foto(p[0], '11-juntos-fim'); await foto(telao, '12-juntos-fim-telao');

  // Cada um por si, com 16 pessoas; 13 delas direto pela API.
  await toca(p[0], 'Trocar de jogo'); await p[0].locator('dialog').getByRole('button', { name: 'Sintonia' }).click(); await tela(p[0], 'lobby'); await toca(p[0], 'Cada um por si');
  const nomes = ['João', 'Guilhermina Alves', 'Zé', 'Tia Cida', 'Wanderley', 'Bia', 'Rô', 'Marcão da Kombi', 'Lu', 'Dona Neusa', 'Pedro', 'Iara', 'Wellington Gomes'], tk = [];
  for (const nome of nomes) tk.push((await post('entrar', { nome })).token);
  // Sorteia de novo até a vez cair num celular aberto.
  for (;;) { await toca(p[0], 'começar'); await tela(p[2], 'dica'); await dorme(150); if (v = await quem()) break; await toca(p[0], 'Menu'); await toca(p[0], 'Encerrar'); await tela(p[2], 'lobby'); }
  const alvo = await v.evaluate(() => +document.querySelector('.alvo').dataset.p), perto = d => Math.min(100, Math.max(0, alvo + d));
  o = p.filter(q => q !== v); await gira(v); await v.setViewportSize({ width: 360, height: 640 }); await dorme(200); await foto(v, '13-dica-360x640'); await semRolar(v, 'dica'); await v.setViewportSize({ width: 390, height: 780 }); await v.fill('[name=dica]', 'Panela de pressão da minha avó'); await toca(v, 'Mandar'); await tela(o[1], 'palpite'); await foto(v, '13-cada-dono'); await foto(o[0], '14-cada-palpite');
  const C = o[0], D = o[1], c = await caixa(C), tc = await dedo(C); let n = 0; C.on('request', r => r.url().endsWith('/acao') && n++);
  await tc('touchStart', ...c(50)); for (let i = 0; i < 25; i++) { await tc('touchMove', ...c(50 - i)); if (i % 6 === 0) await post('acao', { token: tk[i / 6], a: 'travar', tela: 'palpite', p: perto(i / 6 - 2) }); await C.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); { const r = await y(C), e = 50 - i; assert.ok(Math.abs(r - e) < .6, `fugiu quando alguém travou: ${i} ${r} ${e}`); }; }
  assert.equal(n, 0, 'mandou antes de soltar'); await tc('touchEnd'); await dorme(400); assert.equal(n, 1); assert.ok(Math.abs(await y(C) - 26) < .6); assert.equal(await C.locator('.gente .falta').count(), 10);
  await C.setViewportSize({ width: 360, height: 640 }); await dorme(200); await foto(C, '15-cada-360x640'); await semRolar(C, 'palpite'); await foto(telao, '16-cada-telao');
  await toca(C, 'Travar'); await toca(C, 'Mudar meu'); await toca(C, 'Travar'); await C.getByText('Mudar meu').waitFor(); await foto(C, '17-cada-travado');
  for (let i = 5; i < 13; i++) await post('acao', { token: tk[i], a: 'travar', p: perto([9, -9, 14, 12, -3, 30, -40, 5][i - 5]) }); await dorme(100); await C.emulateMedia({ reducedMotion: 'reduce' }); const dd = await caixa(D); await D.mouse.click(...dd(60)); await dorme(300); await toca(D, 'Travar'); await tela(D, 'revelacao');
  const anda = q => q.evaluate(() => document.querySelector('.termo .tampa').getAnimations().length); assert.deepEqual([await anda(D), await anda(C)], [1, 0], 'animação e movimento reduzido');
  await dorme(1400); await D.screenshot({ path: 'fotos/termometro/18-cada-revela-16.png', fullPage: true }); await C.screenshot({ path: 'fotos/termometro/19-cada-revela-360.png', fullPage: true }); await semRolar(C, 'revelação'); await foto(telao, '20-cada-revela-telao');
  await toca(D, 'Próxima'); await tela(p[0], 'dica');
});
console.log('ok');
