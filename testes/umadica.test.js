import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal } from '../nucleo.js';
import * as D from '../public/jogos/umadica/dica.js'; import * as C from '../jogos/umadica/conteudo.js';
const FACEIS = C.FACEIS.geral, DIFICEIS = C.DIFICEIS.geral;

const comeca = (n, cfg, pal = 'Leão') => { const x = sala('umadica', n, cfg); x.faz(1, 'comecar'); if (pal) x.S.d.r.palavra = pal; return x; };
const quem = x => x.S.jog.findIndex(j => j.id === x.S.d.r.quem) + 1;
const dao = x => x.S.jog.map((_, i) => i + 1).filter(i => i !== quem(x));
// Números de teste: a pessoa i tem o aparelho d<i>; ninguém sai nestes, então posição e número batem.
const manda = (x, ...ts) => dao(x).forEach((i, k) => ts[k] && x.faz(i, 'dica', { r: x.S.d.r.id, t: ts[k] }));

test('palavras: ao menos 250, sem repetir, e todas cabem na tela', () => {
  const l = [...FACEIS, ...DIFICEIS]; assert.ok(l.length >= 250, l.length + ' palavras');
  assert.equal(new Set(l.map(normal)).size, l.length); for (const p of l) assert.ok(p && p.length <= 20 && /^[\p{L} -]+$/u.test(p), p);
});
test('iguais: acento, maiúscula, hífen, singular e plural', () => {
  for (const [a, b] of [['Leão', 'leões'], ['pao', 'PÃES'], ['mão', 'mãos'], ['flor', 'flores'], ['homem', 'homens'], ['anel', 'anéis'], ['azul', 'azuis'], ['barril', 'barris'], ['fóssil', 'fósseis'], ['luz', 'luzes'], ['guarda-chuva', 'guardachuvas'], ['praia', 'Praias']]) { assert.ok(D.iguais(a, b), a + ' ' + b); assert.ok(D.iguais(b, a)); }
  for (const [a, b] of [['mãe', 'mão'], ['mães', 'mão'], ['correr', 'corrida'], ['', ''], ['日', '本']]) assert.ok(!D.iguais(a, b), a + ' ' + b);
  for (const t of ['Ação!', 'arco-íris', ' X 9 ', 'Ñandú']) assert.equal(D.normal(t), normal(t));
});
test('dica: uma palavra, até 20, sem a palavra dentro', () => {
  for (const t of ['juba', 'Rei', 'arco-íris', 'x'.repeat(20), '007']) assert.equal(D.problema(t, 'Leão'), null, t);
  for (const t of ['', '-', 'duas palavras', 'x'.repeat(21), 'leao', 'Leões', 'leãozinho', 'a-', '<b>']) assert.ok(D.problema(t, 'Leão'), t);
  assert.ok(D.problema('chuvas', 'Guarda-chuva')); assert.ok(D.problema('impressão', 'Impressão digital')); assert.equal(D.problema('de', 'Escova de dentes'), null);
});
test('palavra curta não barra dica em que aparece por acaso', () => {
  for (const [d, p] of [['caramelo', 'Mel'], ['areia', 'Rei'], ['parede', 'Rede'], ['novo', 'Ovo']]) assert.equal(D.problema(d, p), null, d);
  for (const [d, p] of [['ovos', 'Ovo'], ['ovinho', 'Ovo'], ['melado', 'Mel'], ['superleão', 'Leão'], ['minipraia', 'Praia']]) assert.equal(D.problema(d, p) !== null, normal(p).length > 4 || normal(d).startsWith(normal(p)), d);
});
test('palpite com artigo vale; no errado, quem adivinhou não passa por cima do "valeu"', () => {
  for (const t of ['o leão', 'Um leão', 'leões', 'OS LEÕES']) assert.ok(D.acerta(t, 'Leão'), t); for (const t of ['o', 'a leoa', 'leão marinho', 'leao do mar']) assert.ok(!D.acerta(t, 'Leão'), t);
  const x = comeca(4), g = quem(x), [a, b] = dao(x); manda(x, 'juba', 'rei', 'selva'); x.passa(3); x.faz(a, 'mostrar'); x.faz(g, 'palpite', { t: 'liao' });
  assert.throws(() => x.faz(g, 'proxima'), /Quem deu dica/); assert.equal(x.S.tela, 'resultado'); x.faz(b, 'valeu', { sim: true }); x.faz(g, 'proxima'); assert.equal(x.S.d.feitas[0].res, 'certo'); assert.equal(x.S.tela, 'dicas');
});
test('partida inteira: repetidas somem, acerto soma, uma volta', () => {
  const x = comeca(4); const vezes = [];
  for (let n = 1; n <= 4; n++) {
    x.S.d.r.palavra = 'Leão'; vezes.push(quem(x)); const [a] = dao(x);
    manda(x, 'juba', 'Jubas', 'selva'); assert.equal(x.S.tela, 'conferir');
    assert.deepEqual(x.S.d.r.dicas.filter(d => !d.fora).map(d => d.t), ['selva']);
    x.passa(3); x.faz(a, 'mostrar'); assert.deepEqual(x.ve(quem(x)).d.dicas.map(d => d.t), ['selva']); assert.equal(x.ve(quem(x)).d.sumiram, 2);
    n === 4 ? x.faz(quem(x), 'passar') : x.faz(quem(x), 'palpite', { t: n === 1 ? 'LEOES' : 'tigre' });
    if (n === 2) { x.faz(a, 'valeu', { sim: true }); assert.equal(x.ve(0).d.certas, 2); x.faz(a, 'valeu', { sim: false }); assert.equal(x.ve(0).d.certas, 1); x.faz(a, 'valeu', { sim: true }); }
    if (n === 4) assert.throws(() => x.faz(a, 'valeu', { sim: true }), /corrigir/);
    x.faz(a, 'proxima');
  }
  assert.equal(x.S.tela, 'fim'); assert.deepEqual([...vezes].sort(), [1, 2, 3, 4]);
  assert.deepEqual(x.ve(0).d.feitas.map(f => f.res), ['certo', 'certo', 'errado', 'passou']); assert.equal(x.ve(0).d.certas, 2); assert.ok(x.S.jog.every(j => j.pontos === 0));
});
test('anular e devolver à mão; todas anuladas vai direto ao resultado', () => {
  const x = comeca(4), [a, b] = dao(x); manda(x, 'correr', 'corrida', 'rei'); const i = x.S.d.r.dicas.findIndex(d => d.t === 'correr'), r = x.S.d.r.id;
  x.faz(a, 'anula', { r, i, fora: true }); x.faz(b, 'anula', { r, i, fora: true }); assert.equal(x.S.d.r.dicas[i].fora, true);
  x.faz(b, 'anula', { r, i, fora: false }); assert.equal(x.S.d.r.dicas[i].fora, false);
  for (const m of [{ r, i: 9, fora: true }, { r, i: '0', fora: true }, { r, i, fora: 'x' }, { r: 77, i, fora: true }]) assert.throws(() => x.faz(a, 'anula', m));
  for (let k = 0; k < 3; k++) x.faz(a, 'anula', { r, i: k, fora: true });
  x.passa(3); x.faz(a, 'mostrar'); assert.equal(x.S.tela, 'resultado'); assert.equal(x.ve(quem(x)).d.res, 'sumiram'); assert.equal(x.ve(0).d.palavra, 'Leão');
});
test('segredo: palavra e dicas anuladas não chegam a quem adivinha, ao telão nem a quem chegou no meio', async () => {
  const { entrar } = await import('../nucleo.js'); const x = comeca(5, {}, 'Zebra'); entrar(x.S, 'd6', 'Chegou depois');
  const g = quem(x), cegos = [0, g, 6], olha = (re, veem) => { for (const k of cegos) assert.ok(!re.test(JSON.stringify(x.ve(k))), `${x.S.tela}: vazou para ${k}`); for (const k of [1, 2, 3, 4, 5].filter(k => k !== g)) assert.equal(/Zebra/.test(JSON.stringify(x.ve(k))), veem); };
  const d = dao(x); olha(/Zebra/i, true);
  ['listrada', 'listradas', 'africa', 'pedestre'].forEach((t, k) => { x.faz(d[k], 'dica', { r: x.S.d.r.id, t }); olha(/Zebra|listrada|africa|pedestre/i, true); if (x.S.tela === 'dicas') for (const o of d.slice(k + 1)) assert.ok(!JSON.stringify(x.ve(o)).includes(t), 'dica alheia vazou'); });
  assert.equal(x.S.tela, 'conferir'); assert.deepEqual(x.ve(0).d.cartas.map(c => Object.keys(c).join()), Array(4).fill('j,fora')); assert.equal(x.ve(g).d.cartas.filter(c => c.fora).length, 2); assert.ok(!('cartas' in x.ve(d[0]).d));
  x.passa(3); x.faz(d[0], 'mostrar'); olha(/Zebra|listrada/i, true); for (const k of cegos) assert.match(JSON.stringify(x.ve(k)), /africa/);
  x.faz(g, 'palpite', { t: 'cavalo' }); for (const k of [0, 1, 6]) assert.equal(x.ve(k).d.palavra, 'Zebra');
});
test('três pessoas: duas dicas diferentes de cada', () => {
  const x = comeca(3), [a, b] = dao(x), r = x.S.d.r.id;
  assert.throws(() => x.faz(a, 'dica', { r, t: 'juba' }), /duas/); assert.throws(() => x.faz(a, 'dica', { r, t: 'juba', u: 'jubas' }), /diferentes/);
  x.faz(a, 'dica', { r, t: 'juba', u: 'rei' }); x.passa(58); x.faz(b, 'dica', { r, t: 'selva' }); // no finzinho aceita uma
  assert.equal(x.S.tela, 'conferir'); assert.equal(x.S.d.r.dicas.length, 3);
});
test('fora de hora, repetida ou de quem não pode', () => {
  const x = comeca(4), g = quem(x), [a, b, c] = dao(x), r = x.S.d.r.id, nega = (i, ac, m) => assert.throws(() => x.faz(i, ac, m), { name: 'Error' });
  nega(g, 'dica', { r, t: 'juba' }); nega(a, 'dica', { r: 99, t: 'juba' }); nega(a, 'dica', { r, t: { a: 1 } }); nega(a, 'dica', { r }); nega(a, 'mostrar'); nega(g, 'palpite', { t: 'x' }); nega(a, 'proxima');
  x.faz(a, 'dica', { r, t: 'juba' }); nega(a, 'dica', { r, t: 'selva' }); x.faz(b, 'dica', { r, t: 'rei' }); x.faz(c, 'dica', { r, t: 'gato' });
  nega(g, 'mostrar'); nega(g, 'anula', { r, i: 0, fora: true }); nega(a, 'mostrar'); x.passa(2); nega(b, 'mostrar'); x.passa(1); x.faz(a, 'mostrar'); nega(a, 'mostrar');
  nega(a, 'palpite', { t: 'leão' }); nega(a, 'passar'); nega(g, 'palpite', { t: ' ' }); nega(g, 'palpite', { t: ['leão'] }); x.faz(g, 'palpite', { t: 'gato' }); nega(g, 'palpite', { t: 'leão' });
  nega(g, 'valeu', { sim: true }); nega(a, 'valeu', { sim: 1 });
});
test('tempo acaba: segue com o que houver, ou sem nada', () => {
  const x = comeca(4, { tempo: 45 }); x.passa(44); assert.equal(x.S.tela, 'dicas'); x.faz(dao(x)[0], 'dica', { r: x.S.d.r.id, t: 'juba' }); x.passa(2); assert.equal(x.S.tela, 'conferir'); assert.equal(x.S.fimEm, null);
  const y = comeca(4); y.zera(); assert.equal(y.S.tela, 'resultado'); assert.equal(y.ve(0).d.res, 'nada');
});
test('sair no meio: quem falta, quem adivinha, e a conta da volta', () => {
  const tira = (x, id) => x.faz(1, 'tirar', { id });
  // Quem criou a sala não sai, então fixa a vez.
  const abre = (n, vez, cfg) => { let x; do x = comeca(n, cfg); while (vez ? quem(x) !== vez : quem(x) === 1); return x; };
  let x = abre(5, 2); [1, 3, 4].forEach((i, k) => x.faz(i, 'dica', { r: x.S.d.r.id, t: ['juba', 'rei', 'gato'][k] })); tira(x, 5); assert.equal(x.S.tela, 'conferir'); assert.equal(x.S.d.total, 4);
  for (const etapa of [0, 1, 2]) {
    x = abre(5, 2); if (etapa) { manda(x, 'juba', 'rei', 'gato', 'sol'); if (etapa === 2) { x.passa(3); x.faz(1, 'mostrar'); } }
    const id = x.S.d.r.id; tira(x, 2); assert.equal(x.S.tela, 'dicas'); assert.notEqual(x.S.d.r.quem, 2); assert.equal(x.S.d.r.n, 1); assert.equal(x.S.d.total, 4); assert.equal(x.S.d.feitas.length, 0); assert.match(x.ve(0).d.nota, /Pessoa 2 saiu/);
    assert.throws(() => x.faz(1, 'dica', { r: id, t: 'juba' }));
    let i = 0; while (x.S.tela !== 'fim' && i++ < 50) x.faz(1, 'seguir'); assert.equal(x.ve(0).d.feitas.length, 4);
  }
  x = abre(4, 2, { rodadas: 8 }); x.faz(1, 'seguir'); assert.equal(x.S.tela, 'resultado'); tira(x, 2); assert.equal(x.S.tela, 'resultado'); JSON.stringify(x.ve(0)); x.faz(1, 'proxima'); assert.equal(x.S.d.r.por, 2); assert.equal(x.S.d.total, 8);
});
test('opções: 8 e 13 rodadas; fáceis só tira das fáceis', () => {
  for (const n of [8, 13]) { const x = comeca(5, { rodadas: n, nivel: 'facil' }, null); let i = 0; while (x.S.tela !== 'fim' && i++ < 99) x.faz(1, 'seguir'); const f = x.ve(1).d.feitas; assert.equal(f.length, n); assert.equal(new Set(f.map(q => q.palavra)).size, n); assert.ok(f.every(q => FACEIS.includes(q.palavra))); }
});
