import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { PACOTES } from '../jogos/termometro/conteudo.js'; import { separa } from '../public/jogos/termometro/telas.js';
const ESCALAS = PACOTES.geral;
const abre = (n, cfg) => { const x = sala('termometro', n, { modo: 'cada', ...cfg }); x.faz(1, 'comecar'); return x; };
// Pessoa i tem id i na ordem de entrada.
const outros = x => x.S.jog.map(j => +j.dev.slice(1)).filter(i => x.S.jog.find(j => j.dev === 'd' + i).id !== x.S.d.vez);
const vez = x => +x.S.jog.find(j => j.id === x.S.d.vez).dev.slice(1);
const pontos = (x, i) => x.S.jog.find(j => j.dev === 'd' + i).pontos;

test('escalas: 120 ou mais, sem repetir, curtas', () => {
  assert.ok(ESCALAS.length >= 120, String(ESCALAS.length)); assert.equal(new Set(ESCALAS.map(String)).size, ESCALAS.length);
  for (const e of ESCALAS) { assert.equal(e.length, 2); assert.notEqual(e[0], e[1]); for (const t of e) assert.ok(t && t.length <= 36, t); }
});
for (const modo of ['cada', 'juntos']) test('partida inteira, ' + modo, () => {
  const x = abre(4, { modo, voltas: 2 }), deram = {}; let n = 0;
  while (x.S.tela !== 'fim') {
    n++; const v = vez(x); deram[v] = (deram[v] ?? 0) + 1; assert.equal(x.S.fimEm, null);
    x.faz(v, 'dica', n % 2 ? { dica: 'pastel' } : { voz: true }); assert.equal(x.S.fimEm, x.agora + 60000);
    for (const i of outros(x)) if (modo === 'cada') x.faz(i, 'travar', { p: 50 }); else x.faz(i, 'mover', { p: 50, n: 1 });
    if (modo === 'juntos') x.faz(outros(x)[0], 'travar');
    assert.equal(x.S.tela, 'revelacao'); assert.equal(x.S.fimEm, null); x.faz(outros(x)[0], 'proxima');
  }
  assert.equal(n, 8); assert.deepEqual(deram, { 1: 2, 2: 2, 3: 2, 4: 2 }); assert.equal(x.ve(0).d.alvo, undefined);
});
test('pontos por faixa e média de quem deu a dica', () => {
  const x = abre(6), v = vez(x), o = outros(x); x.S.d.alvo = 50; x.faz(v, 'dica', { dica: 'a' });
  [54, 60, 34, 66.5, 46].forEach((p, i) => x.faz(o[i], 'travar', { p }));
  assert.deepEqual(o.map(i => pontos(x, i)), [4, 3, 2, 0, 4]); assert.equal(pontos(x, v), 3); // 13/5 = 2,6
});
test('prazo: vale o ponteiro solto; quem não mexeu fica fora da média', () => {
  const x = abre(4, { tempo: 30 }), v = vez(x), o = outros(x); x.S.d.alvo = 50; x.faz(v, 'dica', { dica: 'a' });
  x.faz(o[0], 'mover', { p: 51, n: 1 }); x.passa(29); assert.equal(x.S.tela, 'palpite'); x.passa(1); assert.equal(x.S.tela, 'revelacao');
  assert.deepEqual([pontos(x, o[0]), pontos(x, o[1]), pontos(x, v)], [4, 0, 4]);
  const y = abre(3); y.faz(vez(y), 'dica', { voz: true }); y.zera(); assert.deepEqual(y.S.jog.map(j => j.pontos), [0, 0, 0]);
});
test('juntos: qualquer um mexe, todos veem, grupo pontua', () => {
  const x = abre(4, { modo: 'juntos' }), v = vez(x), o = outros(x); x.S.d.alvo = 20; x.faz(v, 'dica', { dica: 'a' });
  assert.throws(() => x.faz(o[0], 'travar'), /Mexa/); x.faz(o[0], 'mover', { p: 80, n: 1 }); x.faz(o[1], 'mover', { p: 21.2, n: 5 });
  for (let k = 0; k <= 4; k++) assert.equal(x.ve(k).d.p, 21); assert.equal(x.ve(o[1]).d.n, 5);
  assert.throws(() => x.faz(v, 'mover', { p: 3 })); assert.throws(() => x.faz(v, 'travar'));
  x.faz(o[2], 'travar'); assert.equal(x.S.d.grupo, 4); assert.ok(x.S.jog.every(j => j.pontos === 4));
});
test('segredo: alvo só para quem dá a dica; ponteiro dos outros só na revelação', () => {
  for (const modo of ['cada', 'juntos']) {
    const x = abre(4, { modo }), v = vez(x), o = outros(x);
    const confere = () => { for (let k = 0; k <= 4; k++) { const d = x.ve(k).d; assert.equal('alvo' in d, k === v); assert.ok(!('pos' in d) && !('res' in d) && !('fila' in d)); } };
    confere(); x.faz(v, 'trocar'); confere(); x.faz(v, 'dica', { dica: 'a' }); confere();
    x.faz(o[0], 'mover', { p: 77.5, n: 1 }); confere();
    if (modo === 'cada') for (let k = 0; k <= 4; k++) assert.equal(JSON.stringify(x.ve(k)).includes('77.5'), k === o[0]);
    x.faz(1, 'seguir'); for (let k = 0; k <= 4; k++) assert.equal(x.ve(k).d.alvo, x.S.d.alvo);
  }
});
test('conforme a mesa: juntos até 8, cada um por si de 9 em diante, e não muda se alguém sai', () => {
  for (const [n, m] of [[3, 'juntos'], [8, 'juntos'], [9, 'cada'], [16, 'cada']]) { const x = sala('termometro', n); assert.equal(x.S.cfg.modo, 'mesa'); x.faz(1, 'comecar'); assert.equal(x.ve(0).d.modo, m); assert.equal(x.S.cfg.modo, 'mesa'); if (n === 9) { x.faz(1, 'tirar', { id: 2 }); assert.equal(x.ve(0).d.modo, 'cada'); } }
});
test('quem empaca vai para o fim da fila depois de 60 s; na segunda vez, perde a vez', () => {
  const x = abre(4), v = vez(x), o = outros(x), k = () => x.S.d.k, id = x.S.d.vez;
  assert.throws(() => x.faz(o[0], 'pular', { k: k() }), /mais um tempo/); x.passa(60); assert.throws(() => x.faz(v, 'pular', { k: k() }), /sua/); assert.throws(() => x.faz(o[0], 'pular', { k: 'x' }), /passou/); assert.throws(() => x.faz(o[0], 'pular'), /passou/);
  const velho = k(); x.faz(o[0], 'pular', { k: velho }); assert.notEqual(x.S.d.vez, id); assert.equal(x.S.d.fila.at(-1), id); assert.equal(x.S.d.rodada, 1); assert.equal(x.ve(0).d.total, 4); assert.throws(() => x.faz(o[1], 'pular', { k: velho }), /passou/);
  while (x.S.d.vez !== id) x.faz(1, 'seguir'); assert.equal(x.ve(0).d.volta, false); x.passa(60); x.faz(o[0], 'pular', { k: k() }); assert.equal(x.S.tela, 'fim');
});
test('dica: número e palavra de uma das pontas não valem', () => {
  const x = abre(3), v = vez(x); x.S.d.escala = ['Comida de rua ruim', 'Comida de rua ótima'];
  for (const dica of ['80', '7,5', '90%', 'quase ótima', 'RUIM']) { assert.throws(() => x.faz(v, 'dica', { dica }), /não vale|está na escala/, dica); assert.equal(x.S.tela, 'dica'); assert.equal(x.S.d.dica, ''); }
  x.faz(v, 'dica', { dica: 'comida da minha tia' }); assert.equal(x.S.tela, 'palpite');
});
test('quem chega no meio não vê segredo nem joga', () => {
  const x = abre(3); x.S.jog.push({ id: 99, nome: 'Z', dev: 'd9', cor: 5, pontos: 0, fora: true }); assert.ok(!('alvo' in x.ve(9).d)); assert.throws(() => x.faz(9, 'mover', { p: 1 }));
  x.faz(vez(x), 'dica', { voz: true }); assert.ok(!x.ve(0).d.quem.includes(99));
});
test('ações fora de hora, repetidas ou tortas', () => {
  const x = abre(3), v = vez(x), [a, b] = outros(x), antes = x.S.d.escala;
  assert.throws(() => x.faz(a, 'dica', { dica: 'x' })); assert.throws(() => x.faz(a, 'trocar')); assert.throws(() => x.faz(a, 'mover', { p: 3 })); assert.throws(() => x.faz(a, 'proxima'));
  for (const m of [{}, { dica: '  ' }, { dica: { a: 1 } }, { voz: 'sim' }]) assert.throws(() => x.faz(v, 'dica', m), /Escreva/);
  x.faz(v, 'trocar'); assert.notDeepEqual(x.S.d.escala, antes); assert.throws(() => x.faz(v, 'trocar'), /já trocou/);
  x.faz(v, 'dica', { dica: 'x'.repeat(90) }); assert.equal(x.S.d.dica.length, 40); assert.throws(() => x.faz(v, 'dica', { dica: 'y' }));
  for (const p of [-1, 101, NaN, '5', null, undefined, {}]) { assert.throws(() => x.faz(a, 'mover', { p })); assert.throws(() => x.faz(a, 'travar', { p })); }
  assert.throws(() => x.faz(v, 'travar', { p: 5 })); x.faz(a, 'travar', { p: 5 }); assert.throws(() => x.faz(a, 'travar', { p: 6 })); assert.throws(() => x.faz(a, 'mover', { p: 6 }));
  x.faz(a, 'destravar'); assert.throws(() => x.faz(a, 'destravar')); x.faz(a, 'travar', { p: 7 }); x.faz(b, 'travar', { p: 5 }); assert.equal(x.S.tela, 'revelacao'); assert.equal(x.S.d.pos[x.S.jog.find(j => j.dev === 'd' + a).id], 7);
});
test('gente saindo no meio', () => {
  const id = (x, i) => x.S.jog.find(j => j.dev === 'd' + i).id;
  for (let r = 0; r < 40; r++) {
    // Quem falta sai: revela. Quem dá a dica sai: passa a vez. Quem criou a sala não pode sair.
    let x = abre(5), o = outros(x); x.faz(vez(x), 'dica', { voz: true }); const f = o.find(i => i !== 1); for (const i of o) if (i !== f) x.faz(i, 'travar', { p: 5 });
    const f_ = id(x, f); x.faz(1, 'tirar', { id: f_ }); assert.equal(x.S.tela, 'revelacao'); assert.ok(!x.S.d.fila.includes(f_));
    const s = x.S.d.res.l.find(q => q.id !== 1)?.id; if (s) { x.faz(1, 'tirar', { id: s }); assert.ok(!x.S.d.res.l.some(q => q.id === s)); }
    for (const etapa of ['dica', 'palpite']) { x = abre(5, { modo: r % 2 ? 'juntos' : 'cada' }); const v = vez(x); if (v === 1) continue; if (etapa === 'palpite') x.faz(v, 'dica', { voz: true }); x.faz(1, 'tirar', { id: id(x, v) }); assert.equal(x.S.tela, 'dica'); assert.ok(x.S.jog.some(j => j.id === x.S.d.vez)); assert.equal(x.S.fimEm, null); }
  }
});
test('nomes na revelação não se encostam', () => {
  for (const l of [Array(8).fill(346), Array(8).fill(36), [36, 40, 41, 190, 200, 201, 340, 346], [100], []]) { const r = separa(l, 30, 16, 400); assert.equal(r.length, l.length); r.forEach((y, i) => { assert.ok(y >= 16 && y <= 400); if (i) assert.ok(y - r[i - 1] >= 29.99, r.join()); }); }
  assert.deepEqual(separa([50, 200], 30, 16, 400), [50, 200]);
});
test('em dupla: todos juntos, quatro dicas de cada, e cada um por si pede três', () => {
  const x = sala('termometro', 2); x.faz(1, 'comecar'); assert.equal(x.S.d.modo, 'juntos'); let n = 0; const deram = {};
  while (x.S.tela !== 'fim') {
    n++; const v = vez(x), [o] = outros(x); deram[v] = (deram[v] ?? 0) + 1; assert.equal(x.ve(0).d.total, 8); assert.equal('alvo' in x.ve(o).d, false); x.S.d.alvo = 50; x.faz(v, 'dica', { dica: 'pastel' });
    assert.throws(() => x.faz(v, 'mover', { p: 50, n: 1 })); assert.equal('alvo' in x.ve(o).d, false); assert.equal(x.ve(o).d.quem.length, 1); x.faz(o, 'mover', { p: 50, n: 1 }); x.faz(o, 'travar'); x.faz(o, 'proxima');
  }
  assert.equal(n, 8); assert.deepEqual(deram, { 1: 4, 2: 4 }); assert.equal(x.S.d.grupo, 32); assert.equal(x.ve(0).d.max, 32);
  const y = sala('termometro', 2, { modo: 'cada' }); assert.throws(() => y.faz(1, 'comecar'), /pelo menos 3/); const z = sala('termometro', 3); z.faz(1, 'comecar'); assert.equal(z.ve(0).d.total, 3);
  const w = sala('termometro', 2, { voltas: 1 }); w.faz(1, 'comecar'); assert.equal(w.ve(0).d.total, 2);
});
