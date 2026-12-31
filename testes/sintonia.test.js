import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal, entrar } from '../nucleo.js';
import * as P from '../public/jogos/sintonia/palavras.js'; import CATEGORIAS from '../jogos/sintonia/conteudo.js';

const comeca = (n, cfg) => { const x = sala('sintonia', n, cfg); x.faz(1, 'comecar'); return x; };
const num = (x, id) => x.S.jog.findIndex(j => j.id === id) + 1;
const escolhe = x => x.faz(num(x, x.S.d.r.quem), 'categoria', { id: x.S.d.r.id, k: 0 });
// Escreve nas primeiras casas livres, ou nas que o teste pedir.
const manda = (x, i, ts, casas) => { const g = x.S.d.grades[x.S.jog[i - 1].id]; casas ??= g.map((c, k) => c ? -1 : k).filter(k => k >= 0); x.faz(i, 'enviar', { id: x.S.d.r.id, casas: ts.map((t, k) => [casas[k], t]) }); };
const ateConferir = x => { for (let i = 0; x.S.tela === 'mostrar' && i < 99; i++) x.faz(1, 'adiante', { id: x.S.d.r.id, passo: x.S.d.r.passo }); assert.equal(x.S.tela, 'conferir'); };
const proxima = x => { x.passa(2); x.faz(2, 'proxima', { id: x.S.d.r.id }); };
const pontos = x => x.S.jog.map(j => j.pontos), grupo = (x, t) => x.S.d.r.grupos.find(g => g.itens.some(i => i.t === t))?.g;

test('categorias: ao menos 200, sem repetir, curtas', () => {
  assert.ok(CATEGORIAS.length >= 200, CATEGORIAS.length + ''); assert.equal(new Set(CATEGORIAS.map(normal)).size, CATEGORIAS.length);
  for (const c of CATEGORIAS) assert.ok(c === c.trim() && c.length >= 5 && c.length <= 48 && !/[<>&"]/.test(c), c);
});
test('iguais: acento, plural por palavra, artigo e preposição', () => {
  for (const [a, b] of [['Pão', 'pães'], ['a chave', 'Chaves'], ['guarda-chuva', 'Guarda chuvas'], ['guardachuva', 'guarda-chuva'], ['roupa suja', 'roupas sujas'], ['bolo de chocolate', 'Bolo chocolate'], ['papel', 'papéis'], ['A', 'a'], ['funil', 'funis'], ['fóssil', 'fosseis']]) { assert.ok(P.iguais(a, b), a + ' ' + b); assert.ok(P.iguais(b, a)); }
  for (const [a, b] of [['TV', 'televisão'], ['queijo', 'cheddar'], ['mãe', 'mão'], ['mães', 'mão'], ['', ''], ['bolo', 'bolo de milho'], ['Avó', 'Avô'], ['minha vó', 'meu vô'], ['vovós', 'vovôs'], ['coco', 'cocô'], ['país', 'pai'], ['mal', 'mais']]) { assert.ok(!P.iguais(a, b), a + ' ' + b); assert.ok(!P.iguais(b, a), b + ' ' + a); }
  for (const [a, b] of [['Avó', 'avós'], ['avo', 'avô'], ['país', 'países'], ['pai', 'pais'], ['cocô', 'COCÔ!']]) assert.ok(P.iguais(a, b) && P.iguais(b, a), a + ' ' + b);
  for (const t of ['Ação!', ' X 9 ', 'Ñandú']) assert.equal(P.normal(t), normal(t));
});
test('pontos: 1 com várias pessoas, 3 na dupla, 0 sozinho, 3 por linha', () => {
  const x = comeca(4, { rodadas: 1 }); escolhe(x);
  manda(x, 1, ['chave', 'meia', 'lua'], [0, 1, 2]); manda(x, 2, ['Chaves', 'Meias', 'sol'], [0, 3, 6]); manda(x, 3, ['a chave', 'mar', 'Lua'], [4, 5, 6]); manda(x, 4, ['rio', 'pedra', 'areia']);
  assert.equal(x.S.tela, 'mostrar'); assert.deepEqual(pontos(x), [0, 0, 0, 0]);
  const passos = x.S.d.r.passos.map(p => p.map(k => new Set(x.S.d.r.grupos.find(g => g.g === k).itens.map(i => i.j)).size)); assert.deepEqual(passos, [[1, 1, 1, 1, 1], [3], [2], [2]]);
  ateConferir(x); // Pessoa 1: chave 1, meia 3, lua 3, linha 3.
  assert.deepEqual(pontos(x), [10, 4, 4, 0]); assert.deepEqual(x.ve(1).d.grade.slice(0, 3).map(c => c.ok), ['sim', 'dupla', 'dupla']);
  proxima(x); assert.equal(x.S.tela, 'categoria'); assert.equal(x.S.d.n, 2); assert.deepEqual(pontos(x), [10, 4, 4, 0]);
});
test('três pessoas: a dupla vale 2', () => {
  const x = comeca(3); escolhe(x); manda(x, 1, ['a1', 'b1', 'c1']); manda(x, 2, ['a1', 'd1', 'e1']); manda(x, 3, ['f1', 'g1', 'h1']); ateConferir(x); assert.deepEqual(pontos(x), [2, 2, 0]);
});
test('juntar e separar refazem os pontos, sem somar duas vezes', () => {
  const x = comeca(4); escolhe(x);
  manda(x, 1, ['TV', 'televisão', 'sofá']); manda(x, 2, ['televisor', 'vela', 'x1']); manda(x, 3, ['velas', 'x2', 'x3']); manda(x, 4, ['x4', 'x5', 'x6']); ateConferir(x);
  const id = x.S.d.r.id; assert.deepEqual(pontos(x), [0, 3, 3, 0]);
  const g = grupo(x, 'TV'), h = grupo(x, 'televisor'); x.faz(4, 'juntar', { id, x: g, y: h }); x.faz(3, 'juntar', { id, x: g, y: h }); assert.deepEqual(pontos(x), [3, 6, 3, 0]);
  // Duas da mesma pessoa no mesmo grupo: só uma vale, e continua sendo dupla.
  x.faz(4, 'juntar', { id, x: g, y: grupo(x, 'televisão') }); assert.deepEqual(pontos(x), [3, 6, 3, 0]); assert.deepEqual(x.ve(1).d.grade.slice(0, 2).map(c => c.ok), ['dupla', 'nao']);
  for (const t of ['televisão', 'TV', 'vela']) x.faz(1, 'separar', { id, x: grupo(x, t) }); assert.deepEqual(pontos(x), [0, 0, 0, 0]);
  const n = x.S.d.r.grupos.length; for (const m of [{ id, x: 1, y: 1 }, { id, x: '1', y: 2 }, { id, x: 999, y: 1 }, { id: 'z', x: 1, y: 2 }, {}]) { x.faz(1, 'juntar', m); x.faz(1, 'separar', m); } assert.equal(x.S.d.r.grupos.length, n);
});
test('separar desfaz só a última junção, e o toque repetido não desfaz outra', () => {
  const x = comeca(4); escolhe(x); manda(x, 1, ['calabresa', 'a1', 'a2']); manda(x, 2, ['calabreza', 'b1', 'b2']); manda(x, 3, ['frango', 'c1', 'c2']); manda(x, 4, ['mussarela', 'd1', 'd2']); ateConferir(x);
  const id = x.S.d.r.id, g = grupo(x, 'calabresa'), sep = k => x.faz(2, 'separar', { id, x: k });
  x.faz(1, 'juntar', { id, x: g, y: grupo(x, 'calabreza') }); assert.deepEqual(pontos(x), [3, 3, 0, 0]); x.faz(1, 'juntar', { id, x: g, y: grupo(x, 'frango') }); assert.deepEqual(pontos(x), [1, 1, 1, 0]);
  assert.ok(x.ve(1).d.gs.find(q => q.g === g).separa); sep(g); sep(g); assert.deepEqual(pontos(x), [3, 3, 0, 0]); sep(grupo(x, 'calabresa')); assert.deepEqual(pontos(x), [0, 0, 0, 0]); assert.equal(x.S.d.r.grupos.length, 12); assert.equal(new Set(x.S.d.r.grupos.map(q => q.g)).size, 12);
});
test('o toque atrasado em "Próxima" não pula a conferência', () => {
  const x = comeca(4); escolhe(x); for (const i of [1, 2, 3, 4]) manda(x, i, ['a' + i, 'b' + i, 'c' + i]); ateConferir(x); const id = x.S.d.r.id;
  assert.throws(() => x.faz(3, 'proxima', { id }), /Confiram/); x.passa(1); assert.throws(() => x.faz(3, 'proxima', { id }), /Confiram/); assert.equal(x.S.tela, 'conferir'); assert.equal(x.ve(1).d.libera, x.agora + 1000); x.passa(1); x.faz(3, 'proxima', { id }); assert.equal(x.S.tela, 'categoria');
});
test('partida inteira: três categorias enchem a grade, grade completa, pares e fim', () => {
  const x = comeca(4, { rodadas: 2 }); const quem = [];
  for (let r = 0; r < 2; r++) {
    for (let n = 0; n < 3; n++) { quem.push(x.S.d.r.quem); escolhe(x); const w = k => ['a', 'b', 'c'].map(l => l + k + r + n); manda(x, 1, w('x')); manda(x, 2, w('x')); manda(x, 3, w('y')); manda(x, 4, w('z')); ateConferir(x); proxima(x); }
    assert.equal(x.S.tela, 'placar'); const s = x.ve(0).d.somas.find(s => s.id === 1); assert.deepEqual([s.acertos, s.duplas, s.linhas, s.total], [9, 9, 6, 45]); proxima(x);
  }
  assert.equal(x.S.tela, 'fim'); assert.deepEqual(pontos(x), [90, 90, 0, 0]); assert.equal(new Set(quem.slice(0, 4)).size, 4); assert.deepEqual(x.ve(0).d.pares, [{ ids: [1, 2], n: 18 }]);
  x.faz(1, 'comecar'); assert.deepEqual(pontos(x), [0, 0, 0, 0]);
});
test('segredo: nada do que se escreve chega aos outros antes da hora', () => {
  const x = comeca(4); entrar(x.S, 'd5', 'Depois'); escolhe(x); const id = x.S.d.r.id, ve = k => JSON.stringify(x.ve(k)), outros = [0, 2, 3, 4, 5];
  x.faz(1, 'rascunho', { id, casas: [[0, 'jabuticaba']] }); for (const k of outros) assert.ok(!ve(k).includes('jabuticaba')); assert.ok(ve(1).includes('jabuticaba'));
  manda(x, 1, ['jabuticaba', 'pitanga', 'umbu']); for (const k of outros) assert.ok(!/jabuticaba|pitanga|umbu/.test(ve(k)));
  manda(x, 2, ['jabuticaba', 'kiwi', 'uva']); manda(x, 3, ['pitanga', 'figo', 'amora']); manda(x, 4, ['pitanga', 'jabuticaba', 'caju']);
  // Na revelação, só o passo atual. A pessoa 1 vê as próprias.
  assert.equal(x.S.tela, 'mostrar'); for (const k of [0, 5]) { assert.ok(!/jabuticaba|pitanga/.test(ve(k))); assert.ok(/umbu/.test(ve(k))); } assert.ok(x.ve(1).d.grade.slice(0, 3).every(c => c.ok === null));
});
test('tempo: o rascunho vale, sem repetidas; quem não escreveu fica sem', () => {
  const x = comeca(3); escolhe(x); const id = x.S.d.r.id;
  x.faz(1, 'rascunho', { id, casas: [[8, 'sal'], [4, 'Sal'], [4, 'mel']] }); x.faz(2, 'rascunho', { id, casas: [[0, 'sal']] }); x.faz(2, 'rascunho', { id: 'velho', casas: [] });
  for (const casas of [null, 'x', [null], [[9, 'a']], [[0, 7]], [['0', 'a']], [[0, '!!']]]) x.faz(3, 'rascunho', { id, casas });
  x.zera(); assert.equal(x.S.tela, 'mostrar'); assert.equal(x.ve(1).d.grade[8].t, 'sal'); assert.equal(x.ve(1).d.grade[4].t, 'mel'); while (x.S.tela === 'mostrar') x.zera(); assert.deepEqual(pontos(x), [2, 2, 0]); assert.equal(x.S.fimEm, null);
});
test('ninguém escreveu: vai para a conferência vazia', () => { const x = comeca(3); x.zera(); assert.equal(x.S.tela, 'escrever'); x.zera(); assert.equal(x.S.tela, 'conferir'); assert.deepEqual(x.ve(0).d.gs, []); });
test('ação fora de hora, inválida ou repetida', () => {
  const x = comeca(4), q = num(x, x.S.d.r.quem), o = q % 4 + 1, id = x.S.d.r.id;
  assert.throws(() => x.faz(o, 'categoria', { id, k: 0 }), /outra pessoa/); assert.throws(() => x.faz(q, 'categoria', { id, k: 2 })); assert.throws(() => x.faz(q, 'enviar', { id, casas: [] }), /etapa/); assert.throws(() => x.faz(q, 'proxima', { id }));
  escolhe(x); assert.throws(() => escolhe(x), /etapa/);
  const f = (casas, i = 1) => x.faz(i, 'enviar', { id, casas });
  assert.throws(() => f([[0, 'a'], [1, 'b']]), /três/); assert.throws(() => f([[0, 'a'], [0, 'b'], [1, 'c']]), /ocupada/); assert.throws(() => f([[0, 'gato'], [1, 'Gatos'], [2, 'c']]), /já escreveu/); assert.throws(() => f(undefined), /três/); assert.throws(() => f([[0, 'a'], [1.5, 'b'], [2, 'c']]));
  f([[0, 'a1'], [1, 'b1'], [2, 'x'.repeat(99)]]); assert.equal(x.S.d.r.rasc[1][2][1].length, P.MAX); assert.throws(() => f([[0, 'a1'], [1, 'b1'], [2, 'c1']]), /já foram/);
  for (const i of [2, 3, 4]) manda(x, i, ['a1', 'b1', 'k' + i]); const p = x.S.d.r.passo; x.faz(1, 'adiante', { id, passo: p }); x.faz(2, 'adiante', { id, passo: p }); assert.equal(x.S.d.r.passo, p + 1);
  assert.throws(() => x.faz(1, 'juntar', { id, x: 1, y: 2 }), /etapa/); ateConferir(x); proxima(x); escolhe(x); assert.throws(() => manda(x, 1, ['A1', 'n', 'm']), /já escreveu/); assert.throws(() => manda(x, 1, ['q', 'n', 'm'], [0, 5, 6]), /ocupada/);
});
test('saída no meio: em cada etapa, a partida segue até o fim', () => {
  for (const etapa of ['categoria', 'escrever', 'mostrar', 'conferir', 'placar']) {
    const x = comeca(5, { rodadas: 1 }); if (etapa === 'categoria' && x.S.d.r.quem === 1) { x.S.d.r.quem = 5; x.S.d.fila = [1, 2, 3, 4, 5]; }
    const sai = etapa === 'categoria' ? x.S.d.r.quem : 5;
    if (etapa !== 'categoria') { escolhe(x); for (const i of [1, 2, 3, 4]) manda(x, i, ['a1', 'b' + i, 'c' + (i >> 1)]); if (etapa !== 'escrever') { manda(x, 5, ['b1', 'z', 'w']); if (etapa !== 'mostrar') ateConferir(x); if (etapa === 'placar') while (x.S.tela !== 'placar') x.faz(1, 'seguir'); } }
    assert.equal(x.S.tela, etapa); x.faz(1, 'tirar', { id: sai });
    if (etapa === 'categoria') assert.ok(x.S.jog.some(j => j.id === x.S.d.r.quem)); if (etapa === 'escrever') assert.equal(x.S.tela, 'mostrar');
    if (etapa === 'mostrar') { ateConferir(x); assert.equal(x.ve(1).d.grade[1].ok, 'dupla'); }
    for (let i = 0; x.S.tela !== 'fim' && i < 99; i++) { for (let k = 0; k <= x.S.jog.length; k++) x.ve(k); x.faz(1, 'seguir'); } assert.equal(x.S.tela, 'fim');
  }
});
