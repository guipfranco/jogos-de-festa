import assert from 'node:assert/strict'; import { comSala } from './navegador.mjs'; import { PACOTES } from '../jogos/fatos/conteudo.js';
// O servidor roda neste processo: a primeira pergunta é a pior para caber, com unidade comprida.
const completo = PACOTES.geral; PACOTES.geral = completo.filter(q => q.varios === 'pães de queijo');
await comSala('fatos', ['Ana', 'Beto', 'Maria Fernanda S'], async ({ p, telao, base, sala, foto, toca, dorme }) => {
  const cod = sala.slice(-4), post = async (cam, m) => { const r = await fetch(`${base}/api/salas/${cod}/${cam}`, { method: 'POST', body: JSON.stringify(m) }), j = await r.json(); if (!r.ok) throw Error(j.erro); return j; };
  const tela = (q, t) => q.waitForSelector(`#app[data-tela=${t}]`), agora = () => p[0].evaluate(() => document.querySelector('#app').dataset.tela), D = p[2], todas = [...p, telao];
  const semRolar = async n => { for (const q of p) { const l = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); assert.ok(l[0] <= l[1], n + ' rola de lado ' + l); } };
  await D.setViewportSize({ width: 360, height: 640 }); await foto(p[0], '01-lobby');
  // Mais 5 pela API: 8 pessoas. Um WebSocket próprio diz a vez e a fila.
  const nomes = ['Guilhermina Alve', 'Zé', 'Tia Cida', 'Wellington Gomes', 'Bia'], tk = []; for (const nome of nomes) tk.push((await post('entrar', { nome })).token);
  let V; const w = new WebSocket(`${base.replace('http', 'ws')}/api/salas/${cod}/ws`); w.onmessage = e => { if (e.data[0] === '{') V = JSON.parse(e.data); }; await new Promise(r => { w.onopen = r; });
  const id = n => V.jog.find(j => j.nome === n).id, dono = () => V.jog.find(j => j.id === V.d.vez)?.nome, cel = n => p[['Ana', 'Beto', 'Maria Fernanda S'].indexOf(n)];
  await toca(p[0], 'Sem limite'); await p[0].getByRole('button', { name: '8', exact: true }).click(); await toca(p[0], 'começar'); await tela(D, 'responder'); PACOTES.geral = completo; await dorme(200); await foto(D, '02-responder-360'); await foto(telao, '03-responder-telao'); await semRolar('responder');
  // Aviso de número inválido, sem ir ao servidor.
  await D.fill('[name=v]', 'abc'); await toca(D, 'Responder'); await D.getByText('Escreva só o número').waitFor(); await foto(D, '04-invalido');
  const valor = i => String(Math.min(V.d.q.max, V.d.q.min + [3, 1, 6, 2, 9, 4, 4, 12][i] * Math.max(1, Math.floor(V.d.q.max / 150))));
  const responde = async () => { for (let i = 0; i < 3; i++) { await p[i].fill('[name=v]', valor(i)); await toca(p[i], 'Responder'); if (i === 0) { await p[0].getByText('Sua resposta:').waitFor(); await foto(p[0], '05-respondeu'); } } for (let i = 0; i < 5; i++) await post('acao', { token: tk[i], a: 'responder', k: V.d.k, v: valor(i + 3) }); await tela(D, 'colocar'); };
  await responde(); let n = 0;
  const coloca = async fotos => {
    while (await dorme(120), V.tela === 'colocar') {
      const q = cel(dono()), f = V.d.fila.length, v = V.d.vez;
      if (!q) { await post('acao', { token: tk[nomes.indexOf(dono())], a: 'colocar', k: V.d.k, n: f, p: Math.floor(Math.random() * (f + 1)) }); continue; }
      await q.locator('.vaos').waitFor(); assert.ok(await q.locator('#poe').isDisabled());
      if (fotos) { await foto(q, `06-escolher-${f}`); const espera = p.find(x => x !== q); await foto(espera, `07-espera-${f}`); await foto(telao, `08-colocar-telao-${f}`); }
      // Cada vão: 44 px ou mais, e o toque no meio dele cai nele.
      const l = await q.evaluate(() => [...document.querySelectorAll('.vao')].map(b => { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), a = document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2)[0], c = document.elementFromPoint(r.x + 30, r.y + 3); return [r.height, b.contains(a), b.contains(c)]; })); assert.equal(l.length, f + 1); for (const x of l) assert.ok(x[0] >= 44 && x[1] && x[2], 'vão ruim ' + l);
      await q.locator('.vao').nth(Math.min(1, f)).click({ position: { x: 40, y: 6 } }); if (fotos) await foto(q, `09-escolhido-${f}`); await semRolar('colocar'); await toca(q, 'Colocar aqui'); for (let i = 0; i < 40 && V.d.vez === v; i++) await dorme(50); n++;
    }
  };
  await coloca(true); assert.ok(n >= 2, 'celulares colocaram ' + n);
  assert.equal(V.tela, 'ajuste');
  const passaAjuste = async fotos => { const q = cel(dono()); if (q) { await q.locator('.vaos').waitFor(); if (fotos) await foto(q, '10-ajuste-dono'); await q.locator('.vao').first().click({ position: { x: 40, y: 6 } }); if (fotos) await foto(q, '11-ajuste-mudou'); await q.locator('#poe').click(); } else { if (fotos) await foto(D, '10-ajuste-espera'); await post('acao', { token: tk[nomes.indexOf(dono())], a: 'ajustar', k: V.d.k, n: V.d.fila.length - 1, p: V.d.fila.indexOf(V.d.vez) }); } await tela(D, 'revelar'); };
  await passaAjuste(true); await foto(telao, '12-revelar-telao-0'); await foto(D, '13-revelar-360-0');
  for (let i = 0; i < 8; i++) { assert.equal(V.d.abertas.length, i); await p[i % 3].locator('.pe button').click(); await dorme([3, 6].includes(i) ? 1700 : 350); if (i === 6) { await foto(D, '16b-revelar-360-7'); await foto(telao, '16c-revelar-telao-7'); } if (i === 3) { await foto(D, '14-revelar-360-4'); await foto(telao, '15-revelar-telao-4'); await foto(p[1], '16-revelar-4'); await semRolar('revelar'); } }
  await tela(D, 'resultado'); await dorme(500); await foto(D, '17-resultado-360'); await foto(p[0], '18-resultado'); await foto(telao, '19-resultado-telao'); await semRolar('resultado');
  // Rodadas seguintes até ver celular ajustando a própria seta.
  let viu = false; for (let r = 0; r < 7; r++) {
    await toca(p[1], 'Próxima pergunta'); await tela(D, 'responder'); await dorme(150);
    if (r === 0) { await D.fill('[name=v]', '3'); await foto(p[0], '20-responder-2'); }
    for (let i = 0; i < 3; i++) { await p[i].fill('[name=v]', valor(i)); await toca(p[i], 'Responder'); } for (let i = 0; i < 5; i++) await post('acao', { token: tk[i], a: 'responder', k: V.d.k, v: valor(i + 3) }); await tela(D, 'colocar');
    await coloca(false); const meu = !!cel(dono()); await passaAjuste(meu && !viu); viu ||= meu;
    while (V.tela === 'revelar') { await post('acao', { token: tk[0], a: 'abrir', k: V.d.k, n: V.d.abertas.length }); await dorme(60); } await tela(p[1], 'resultado');
  }
  assert.ok(viu); await toca(p[1], 'Ver o resultado'); await tela(telao, 'fim'); await foto(D, '21-fim-360'); await foto(telao, '22-fim-telao'); await semRolar('fim'); w.close();
});
console.log('ok');
