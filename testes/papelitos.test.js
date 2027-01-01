import test from 'node:test'; import assert from 'node:assert/strict'; import { sala } from './ajuda.js';
import { PALAVRAS } from '../jogos/papelitos/conteudo.js'; import info from '../public/jogos/papelitos/info.js';
const inicio = (n, cfg = {}) => { const x = sala('papelitos', n, { origem: 'prontos', n: 2, ...cfg }); x.faz(1, 'comecar'); if (x.S.tela === 'times') x.faz(1, 'timesProntos'); return x; };
const d = x => x.S.d, daVez = x => x.ve(0).d.vez, papel = x => x.ve(daVez(x)).d.papel;
const marca = (x, r = 'ok', m = {}) => { const i = daVez(x); x.faz(i, 'marca', { papel: papel(x).id, r, ...m }); };
const abre = x => { if (x.S.tela === 'fase') x.faz(2, 'abrirFase'); x.faz(daVez(x), 'jogar'); };
const escreve = (x, i, k = 2, p = 'papel') => x.faz(i, 'papeis', Object.fromEntries(Array.from({ length: k }, (_, q) => ['p' + q, `${p} ${i} ${q}`])));
// Deixa a pessoa 1 de um time com a 2 e a 3 e a 4 do outro.
const arruma = x => { for (const i of [1, 2, 3, 4]) if (d(x).time[i] !== (i > 2 ? 1 : 0)) x.faz(i, 'trocar'); };

test('lista de papéis prontos: 300, sem repetir', () => { assert.equal(PALAVRAS.length, 300); assert.equal(new Set(PALAVRAS).size, 300); });
test('padrões do plano e estilo conforme a mesa', () => {
  const p = Object.fromEntries(Object.entries(info.cfg).map(([k, c]) => [k, c.padrao])); assert.deepEqual(p, { estilo: 'mesa', origem: 'escreve', n: 6, t: 60 });
  for (const [n, e] of [[3, 'solo'], [4, 'times'], [5, 'times'], [9, 'times']]) { const x = sala('papelitos', n); x.faz(1, 'comecar'); assert.equal(d(x).estilo, e); assert.equal(x.S.tela, e === 'solo' ? 'escrita' : 'times'); }
  assert.throws(() => sala('papelitos', 3, { estilo: 'times' }).faz(1, 'comecar'), /pelo menos 4/); assert.throws(() => sala('papelitos', 6, { estilo: 'solo' }).faz(1, 'comecar'), /até 5/); sala('papelitos', 5, { estilo: 'solo' }).faz(1, 'comecar');
});
test('times: cada um troca a si, quem criou troca todos e sorteia, e não começa com time de uma pessoa', () => {
  const x = sala('papelitos', 4, { origem: 'prontos' }); x.faz(1, 'comecar'); assert.deepEqual(x.ve(0).d.times.map(l => l.length), [2, 2]);
  const t = d(x).time[2]; x.faz(2, 'trocar'); assert.equal(d(x).time[2], 1 - t); assert.throws(() => x.faz(3, 'timesProntos'), /pelo menos 2/); assert.throws(() => x.faz(2, 'trocar', { id: 3 }), /si mesma/); assert.throws(() => x.faz(2, 'sortear'), /quem criou/);
  x.faz(1, 'trocar', { id: 2 }); assert.equal(d(x).time[2], t); assert.throws(() => x.faz(1, 'trocar', { id: 99 })); assert.throws(() => x.faz(1, 'trocar', { id: '__proto__' }));
  x.faz(1, 'sortear'); assert.ok(d(x).time[1] !== undefined); arruma(x); x.faz(3, 'timesProntos'); assert.equal(x.S.tela, 'fase'); assert.throws(() => x.faz(1, 'trocar'));
  // Na revanche, os mesmos times.
  const antes = { ...d(x).time }; while (x.S.tela !== 'fim') x.faz(1, 'seguir'); x.faz(1, 'comecar'); assert.deepEqual({ ...d(x).time }, antes);
});
test('escrita: recusa vazio e repetido, sugere, refaz, e começa quando todos terminam', () => {
  const x = inicio(3, { origem: 'escreve' }); assert.equal(x.S.tela, 'escrita');
  assert.throws(() => x.faz(1, 'papeis', { p0: 'Gato', p1: '  ' }), /papel 2/); assert.throws(() => x.faz(1, 'papeis', { p0: { a: 1 }, p1: ['x'] }), /papel 1/); assert.throws(() => x.faz(1, 'papeis', { p0: 'Gato', p1: 'GATO!' }), /papel 2 já está/); assert.equal(d(x).papeis.length, 0);
  x.faz(1, 'sugerir', { i: 0 }); const a = x.ve(1).d.folha.l[0]; assert.ok(PALAVRAS.includes(a.v)); x.faz(1, 'sugerir', { i: 0 }); assert.notEqual(x.ve(1).d.folha.l[0].v, a.v); for (const i of [-1, 2, '0', null, 1.5]) assert.throws(() => x.faz(1, 'sugerir', { i }));
  x.faz(1, 'papeis', { p0: 'Gato', p1: 'Cão' }); assert.throws(() => escreve(x, 1)); assert.throws(() => x.faz(2, 'papeis', { p0: 'cao', p1: 'Rato' }), /papel 1 já está/);
  x.faz(1, 'refazer'); assert.deepEqual(x.ve(1).d.folha.l.map(l => l.v), ['Gato', 'Cão']); assert.equal(d(x).papeis.length, 0); escreve(x, 1); escreve(x, 2); assert.equal(x.S.tela, 'escrita'); escreve(x, 3); assert.equal(x.S.tela, 'fase'); assert.equal(d(x).pote.length, 6);
  const y = inicio(4, { origem: 'escreve' }); escreve(y, 2); y.faz(1, 'seguir'); assert.equal(y.S.tela, 'fase'); assert.equal(d(y).papeis.length, 8); assert.equal(d(y).papeis.filter(p => p.de === null).length, 6);
});
test('partida inteira em times: três fases, turnos alternados e pontos do time', () => {
  const x = inicio(4); const vistos = []; let acertos = 0;
  while (x.S.tela !== 'fim') {
    if (x.S.tela === 'fimfase') { x.faz(3, 'proximaFase'); assert.equal(d(x).pote.length, 8); }
    abre(x); vistos.push([d(x).turno.time, d(x).turno.extra]); marca(x); acertos++; if (x.S.tela === 'joga') x.passa(61); assert.equal(x.S.tela, 'revisa'); x.faz(2, 'valer');
  }
  assert.equal(acertos, 24); assert.deepEqual(d(x).placar.map(f => f[0] + f[1]), [8, 8, 8]); vistos.forEach(([t, sobra], i) => i && assert.equal(t === vistos[i - 1][0], sobra));
  const tot = x.ve(0).d.tot; for (const j of x.S.jog) assert.equal(j.pontos, tot[d(x).time[j.id]]); assert.equal(x.ve(1).d.palavras.length, 8); assert.equal(x.ve(0).d.palavras, undefined); assert.ok(x.ve(1).d.fez.n > 0);
});
test('pular só na primeira fase, falta só perde o papel, e o toque duplo não marca dois', () => {
  const x = inicio(4); abre(x); const i = daVez(x), a = papel(x).id; x.faz(i, 'marca', { papel: a, r: 'pula' }); assert.equal(d(x).turno.fila.at(-1), a); assert.equal(d(x).turno.fila.length, 8);
  const b = papel(x).id; x.faz(i, 'marca', { papel: b, r: 'ok' }); x.faz(i, 'marca', { papel: b, r: 'ok' }); assert.equal(x.ve(0).d.acertos, 1); assert.equal(d(x).turno.fila.length, 7);
  const c = papel(x).id; marca(x, 'falta'); assert.ok(!d(x).turno.fila.includes(c)); for (const r of ['nada', 'volta', 'constructor', null, {}]) assert.throws(() => marca(x, r)); assert.throws(() => x.faz(i % 4 + 1, 'marca', { papel: papel(x).id, r: 'ok' }), /sua vez/);
  x.passa(60); assert.equal(x.S.tela, 'revisa'); x.faz(1, 'valer'); assert.ok(d(x).pote.includes(c) && !d(x).pote.includes(b)); assert.equal(d(x).placar[0][0] + d(x).placar[0][1], 1); assert.throws(() => x.faz(1, 'valer'));
  while (d(x).fase < 1) x.faz(1, 'seguir'); abre(x); assert.equal(x.ve(daVez(x)).d.pode, false); assert.throws(() => marca(x, 'pula'), /pular/);
});
test('desfazer volta uma por vez, e correção feita na conferência fica', () => {
  const x = inicio(4); abre(x); const i = daVez(x), antes = JSON.stringify([d(x).turno.fila, d(x).turno.itens]); marca(x, 'pula'); marca(x, 'pula'); marca(x); x.faz(i, 'desfaz', { n: 3 }); x.faz(i, 'desfaz', { n: 3 }); assert.equal(d(x).turno.hist.length, 2); x.faz(i, 'desfaz', { n: 2 }); x.faz(i, 'desfaz', { n: 1 }); assert.equal(JSON.stringify([d(x).turno.fila, d(x).turno.itens]), antes); x.faz(i, 'desfaz', { n: 0 });
  const um = papel(x).id; x.passa(20); while (x.S.tela === 'joga') marca(x); assert.equal(x.S.tela, 'revisa'); assert.equal(d(x).turno.resta, 40000); x.faz(i, 'corrige', { papel: um, r: 'falta' }); x.faz(i, 'desfaz', { n: 8 }); assert.equal(x.S.tela, 'joga'); assert.equal(x.S.fimEm - x.agora, 40000); assert.equal(d(x).turno.itens[um].r, 'falta');
  x.passa(41); assert.equal(x.S.tela, 'revisa'); assert.throws(() => x.faz(i, 'desfaz', { n: 7 }), /tempo/); assert.throws(() => x.faz(i % 4 + 1, 'corrige', { papel: um, r: 'ok' }), /sua vez/); for (const p of ['x', 999, null, 'toString']) assert.throws(() => x.faz(i, 'corrige', { papel: p, r: 'ok' }));
});
test('o fim do tempo leva à conferência com o papel da vez, que pode virar acerto', () => {
  const x = inicio(4); abre(x); const i = daVez(x), id = papel(x).id, t = d(x).turno.time; x.passa(59); assert.equal(x.S.tela, 'joga'); x.passa(1); assert.equal(x.S.tela, 'revisa'); assert.throws(() => x.faz(i, 'marca', { papel: id, r: 'ok' }));
  assert.deepEqual(x.ve(i).d.lista.map(l => [l.id, l.r]), [[id, 'volta']]); x.faz(i, 'corrige', { papel: id, r: 'ok' }); x.faz(3, 'valer'); assert.equal(x.ve(0).d.tot[t], 1);
});
test('o tempo que sobra segue com a mesma pessoa para a próxima fase; menos de 5 s se perde', () => {
  for (const [gasta, sobra] of [[30, 30], [57, null]]) {
    const x = inicio(4); abre(x); const i = daVez(x); x.passa(gasta); while (x.S.tela === 'joga') marca(x); x.faz(1, 'valer'); assert.equal(x.S.tela, 'fimfase'); x.faz(1, 'proximaFase'); x.faz(1, 'abrirFase');
    const v = x.ve(0).d; if (sobra) { assert.equal(v.vez, i); assert.equal(v.resta, sobra * 1000); x.faz(i, 'jogar'); x.passa(31); x.faz(1, 'valer'); assert.notEqual(d(x).time[daVez(x)], d(x).time[i]); } else { assert.notEqual(v.vez, i); assert.equal(v.resta, 60000); }
  }
});
test('cada um por si: pontos de quem acerta e de quem orienta, empate sai do pote, autor não disputa', () => {
  const x = inicio(3, { origem: 'escreve' }); for (const i of [1, 2, 3]) escreve(x, i); abre(x); const o = daVez(x), outros = [1, 2, 3].filter(i => i !== o);
  const id = papel(x).id; for (const quem of [o, 99, undefined, null, '1']) assert.throws(() => marca(x, 'ok', { quem }));
  let p = papel(x); if (p.autor !== null && p.autor !== o) assert.throws(() => marca(x, 'ok', { quem: p.autor }), /escreveu/); assert.equal(papel(x).id, id);
  let q = outros.find(i => i !== p.autor); marca(x, 'ok', { quem: q }); marca(x, 'nada'); const falta = papel(x).id; marca(x, 'falta'); x.passa(60); x.faz(q, 'valer');
  assert.equal(d(x).ace[q], 1); assert.equal(d(x).ori[o], 1); assert.equal(x.S.jog.find(j => j.id === q).pontos, 1); assert.equal(d(x).pote.length, 4); assert.ok(d(x).pote.includes(falta)); assert.notEqual(daVez(x), o);
  // A ordem de quem orienta passa por todos e segue entre as fases.
  const v = [o]; for (let k = 0; x.S.tela !== 'fim' && k < 99; k++) { if (x.S.tela === 'fimfase') x.faz(1, 'proximaFase'); abre(x); v.push(daVez(x)); const a = papel(x).autor, e = daVez(x); marca(x, 'ok', { quem: [1, 2, 3].find(i => i !== e && i !== a) }); if (x.S.tela === 'joga') x.passa(60); d(x).turno.resta = 0; x.faz(1, 'valer'); }
  v.forEach((i, k) => k > 2 && assert.equal(i, v[k - 3])); assert.equal(x.S.jog.reduce((s, j) => s + j.pontos, 0), 2 * (5 + 6 + 6));
});
test('segredo: papel e conferência só com quem joga, o que se escreveu só com quem escreveu', () => {
  for (const [n, estilo] of [[4, 'times'], [4, 'solo']]) {
    const x = inicio(n, { estilo, origem: 'escreve' }), todos = k => JSON.stringify(x.ve(k)), olha = pode => { for (let k = 0; k <= n; k++) { const t = todos(k); for (let i = 1; i <= n; i++) for (const q of [0, 1]) if (t.includes(`segredo ${i} ${q}`) && !pode(k, i)) assert.fail(`${x.S.tela}: ${k} vê o papel de ${i}`); } };
    for (let i = 1; i <= n; i++) { escreve(x, i, 2, 'segredo'); olha(() => false); if (i === 1) { x.faz(1, 'refazer'); olha((k, j) => k === 1 && j === 1); escreve(x, 1, 2, 'segredo'); } }
    let passos = 0; while (x.S.tela !== 'fim' && passos++ < 300) {
      const t = x.S.tela, vez = d(x).turno?.jog; olha(k => k > 0 && k === vez);
      if (t === 'joga') { assert.equal((todos(vez).match(/segredo \d \d/g) ?? []).length, 1); x.faz(1, 'pausar'); olha(() => false); x.faz(1, 'retomar'); const a = papel(x).autor; marca(x, 'ok', estilo === 'solo' ? { quem: [1, 2, 3, 4].find(i => i !== vez && i !== a) } : {}); olha(k => k === vez); if (x.S.tela === 'joga') x.passa(60); }
      else if (t === 'fase') x.faz(1, 'abrirFase'); else if (t === 'vez') x.faz(daVez(x), 'jogar'); else if (t === 'revisa') x.faz(1, 'valer'); else x.faz(1, 'proximaFase');
    }
    assert.equal(x.S.tela, 'fim'); assert.doesNotMatch(todos(0), /segredo/);
  }
  // Partida largada: papel que ninguém adivinhou não aparece.
  const x = inicio(4, { origem: 'escreve' }); for (let i = 1; i <= 4; i++) escreve(x, i, 2, 'segredo'); while (x.S.tela !== 'fim') x.faz(1, 'seguir'); for (let k = 0; k <= 4; k++) assert.doesNotMatch(JSON.stringify(x.ve(k)), /segredo/);
});
test('quem chega no meio assiste e não recebe papel nem marca', async () => {
  const { entrar } = await import('../nucleo.js'); const x = inicio(4); abre(x); entrar(x.S, 'd5', 'Tarde'); assert.equal(x.ve(5).d.papel, undefined); assert.equal(x.ve(5).d.palavras, undefined); assert.throws(() => x.faz(5, 'valer')); x.passa(60); assert.ok(!x.ve(0).d.times.flat().includes(5));
});
test('sair em cada etapa não trava, em times e cada um por si', () => {
  for (const [n, estilo] of [[3, 'mesa'], [4, 'mesa'], [5, 'mesa'], [7, 'times'], [4, 'solo'], [5, 'solo']]) for (const origem of ['escreve', 'prontos']) for (const alvo of ['times', 'escrita', 'fase', 'vez', 'joga', 'revisa', 'fimfase']) for (const quem of ['vez', 'outro']) for (const pausa of [false, true]) {
    const x = sala('papelitos', n, { estilo, origem, n: 2 }); x.faz(1, 'comecar'); let passos = 0, foi = 0;
    while (x.S.tela !== 'fim' && x.S.tela !== 'lobby' && passos++ < 400) {
      const t = x.S.tela, ids = x.S.jog.map(j => j.id);
      if (t === alvo && foi < 2) { const v = x.ve(0).d.vez, id = quem === 'vez' && ids.includes(v) && v !== 1 ? v : ids.find(i => i !== 1 && i !== v); if (id) { foi++; if (pausa) x.faz(1, 'pausar'); x.faz(1, 'tirar', { id }); if (pausa) x.faz(1, 'retomar'); for (const k of [0, 1]) JSON.stringify(x.ve(k)); continue; } }
      if (t === 'times') { for (const l of x.ve(0).d.times) assert.ok(l.length); x.faz(1, 'seguir'); } else if (t === 'escrita') { const i = ids.find(i => x.ve(i).d.folha); escreve(x, i); } else if (t === 'fase') x.faz(1, 'abrirFase'); else if (t === 'vez') { assert.ok(ids.includes(daVez(x))); if (d(x).estilo === 'times') for (const l of x.ve(0).d.times) assert.ok(l.length >= 2); x.faz(daVez(x), 'jogar'); }
      else if (t === 'joga') { const e = daVez(x), a = papel(x).autor; marca(x, 'ok', d(x).estilo === 'solo' ? { quem: ids.find(i => i !== e && i !== a) } : {}); if (x.S.tela === 'joga' && passos % 3 === 0) x.zera(); } else if (t === 'revisa') x.faz(1, 'valer'); else x.faz(1, 'proximaFase');
    }
    assert.ok(['fim', 'lobby'].includes(x.S.tela), [n, estilo, origem, alvo, quem, x.S.tela].join()); if (x.S.tela === 'fim') JSON.stringify(x.ve(1));
  }
});
test('com 3 depois de começar, o jogo em times acaba com o placar; antes, vira cada um por si', () => {
  const x = inicio(4); abre(x); const t = d(x).turno.time; marca(x); x.faz(1, 'tirar', { id: [2, 3, 4].find(i => i !== daVez(x)) }); assert.equal(x.S.tela, 'fim'); assert.equal(x.ve(0).d.falta, true); assert.equal(x.ve(0).d.tot[t], 1);
  const y = sala('papelitos', 4, { n: 2 }); y.faz(1, 'comecar'); y.faz(1, 'tirar', { id: 3 }); assert.equal(d(y).estilo, 'solo'); assert.equal(y.S.tela, 'escrita');
});
test('"seguir" em qualquer ponto chega ao fim, com a mesa cheia', () => {
  for (const [n, cfg] of [[20, { n: 8, origem: 'prontos' }], [20, { n: 8 }], [5, { estilo: 'solo' }]]) for (const antes of [0, 3, 6, 9]) { const x = sala('papelitos', n, cfg); x.faz(1, 'comecar'); for (let i = 0; i < antes; i++) { if (x.S.tela === 'vez') x.faz(daVez(x), 'jogar'); else x.faz(1, 'seguir'); } let k = 0; while (x.S.tela !== 'fim' && k++ < 300) x.faz(1, 'seguir'); assert.equal(x.S.tela, 'fim'); }
});
test('ação fora de hora é recusada em toda etapa', () => {
  const x = inicio(4, { origem: 'escreve' }), todas = { trocar: 'times', sortear: 'times', timesProntos: 'times', sugerir: 'escrita', papeis: 'escrita', refazer: 'escrita', abrirFase: 'fase', jogar: 'vez', marca: 'joga', valer: 'revisa', corrige: 'revisa', proximaFase: 'fimfase' };
  let k = 0; while (x.S.tela !== 'fim' && k++ < 60) { for (const [a, t] of Object.entries(todas)) if (t !== x.S.tela) assert.throws(() => x.faz(1, a, { papel: 1, r: 'ok', i: 0 }), /já passou/); x.faz(1, 'seguir'); }
});
