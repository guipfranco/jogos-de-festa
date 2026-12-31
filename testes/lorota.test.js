import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { PERGUNTAS } from '../jogos/lorota/conteudo.js'; import { chave, mostra } from '../jogos/lorota/regras.js';
const abre = (n, cfg) => { const x = sala('lorota', n, cfg); x.faz(1, 'comecar'); return x; };
const q = x => PERGUNTAS[x.S.d.perguntas[x.S.d.n]];
// Em pergunta de nome próprio a opção sai com maiúsculas ("Lorota Numero 1"): compara sem elas.
const ig = (a, b) => assert.equal(a.toLowerCase(), b.toLowerCase());
const op = (x, t) => x.S.d.ops.findIndex(o => o.t.toLowerCase() === t.toLowerCase()), certa = x => x.S.d.ops.findIndex(o => o.certa);
const escreve = (x, n) => { for (let i = 1; i <= n; i++) x.faz(i, 'escrever', { t: 'lorota numero ' + i }); };
const segue = (x, i = 1) => x.faz(i, 'seguinte', { n: x.S.d.n, p: x.S.d.p });
const pontos = x => x.S.jog.map(j => j.pontos);

test('conteúdo: completo, sem repetir, mentiras diferentes da verdade', () => {
  assert.ok(PERGUNTAS.length >= 60); assert.equal(new Set(PERGUNTAS.map(p => p.frase)).size, PERGUNTAS.length);
  for (const p of PERGUNTAS) {
    assert.equal(p.frase.split('____').length, 2, p.frase); assert.equal(p.mentiras.length, 3, p.frase); assert.match(p.fonte, /^https:\/\//); assert.ok(p.explica.length > 15 && p.explica.length < 130, p.explica);
    assert.ok(p.verdade.split(' ').length <= 4, p.verdade);
    const certas = [p.verdade, ...p.tambem].map(chave), m = p.mentiras.map(chave);
    assert.equal(new Set(m).size, 3); assert.ok(m.every(k => k && !certas.includes(k)), p.frase);
    for (const t of [p.verdade, ...p.mentiras]) assert.ok(t.length <= 40);
  }
});
test('todas as opções saem com a mesma cara', () => {
  assert.equal(mostra('  "um RINOCERONTE."  '), 'RINOCERONTE'.replace('RINOCERONTE', mostra('um RINOCERONTE')));
  assert.equal(mostra('UMA VACA LOUCA!!'), 'Vaca louca'); assert.equal(mostra('a vaca.'), 'Vaca'); assert.equal(mostra('a pé'), 'A pé'); assert.equal(mostra('venha ver', true), 'Venha Ver'); assert.equal(mostra('FIM DA PICADA', true), 'Fim da Picada');
  assert.equal(chave('Os Cupins!'), chave('cupim'.replace('m', 'n'))); assert.equal(chave('Um só'), 'so');
});
test('partida inteira, pontos e dobro na última', () => {
  const x = abre(4, { perguntas: 5 });
  for (let n = 0; n < 5; n++) {
    const antes = pontos(x), k = n === 4 ? 2 : 1;
    assert.equal(x.ve(1).d.dobro, n === 4); escreve(x, 4); assert.equal(x.S.tela, 'escolher'); assert.equal(x.S.d.ops.length, 5);
    // 1 acha a verdade; 2 e 3 caem na de 1; 4 cai na de 2.
    x.faz(1, 'votar', { i: certa(x) }); x.faz(2, 'votar', { i: op(x, 'Lorota numero 1') }); x.faz(3, 'votar', { i: op(x, 'Lorota numero 1') }); x.faz(4, 'votar', { i: op(x, 'Lorota numero 2') });
    assert.equal(x.S.tela, 'revelar'); ig(x.ve(0).d.t, 'Lorota numero 2'); assert.deepEqual(x.ve(0).d.cairam, [4]); assert.deepEqual(x.ve(0).d.de, [2]);
    segue(x, 3); ig(x.ve(0).d.t, 'Lorota numero 1'); segue(x, 2); assert.ok(x.ve(0).d.certa); assert.equal(x.ve(0).d.resto.length, 2);
    assert.deepEqual(pontos(x).map((p, i) => p - antes[i]), [4 * k, k, 0, 0]);
    segue(x, 4); if (n < 4) { assert.equal(x.S.tela, 'placar'); assert.equal(x.ve(0).d.proximaDobra, n === 3); segue(x); }
  }
  assert.equal(x.S.tela, 'fim'); assert.deepEqual(pontos(x), [24, 6, 0, 0]); ig(x.ve(0).d.melhor.t, 'Lorota numero 1'); assert.equal(x.ve(0).d.melhor.n, 2);
  assert.equal(new Set(x.S.d.perguntas).size, 5);
});
test('a verdade escrita é recusada, de qualquer jeito, sem os outros saberem', () => {
  const x = abre(3), antes = JSON.stringify([x.ve(0), x.ve(2)]);
  for (const t of [q(x).verdade, 'O ' + q(x).verdade.toUpperCase() + '!', ...q(x).tambem]) assert.throws(() => x.faz(1, 'escrever', { t }), /Essa é a verdade! Invente outra/);
  assert.equal(JSON.stringify([x.ve(0), x.ve(2)]), antes); x.faz(1, 'escrever', { t: 'coisa nenhuma' });
});
test('mentiras iguais viram uma, e as duas pessoas ganham', () => {
  const x = abre(4); x.faz(1, 'escrever', { t: 'Um pé de moleque' }); x.faz(2, 'escrever', { t: 'pe de MOLEQUE.' }); x.faz(3, 'escrever', { t: 'outra coisa' }); x.faz(4, 'escrever', { t: 'mais uma' });
  assert.equal(x.S.d.ops.length, 4); const i = op(x, 'Pé de moleque'); assert.deepEqual(x.S.d.ops[i].de, [1, 2]);
  for (const k of [1, 2]) assert.throws(() => x.faz(k, 'votar', { i }), /sua mentira/);
  x.faz(3, 'votar', { i }); x.faz(4, 'votar', { i }); x.faz(1, 'votar', { i: certa(x) }); x.faz(2, 'votar', { i: op(x, 'Outra coisa') });
  while (!x.ve(0).d.certa) segue(x); assert.deepEqual(pontos(x), [4, 2, 1, 0]);
});
test('pouca gente ou ninguém escreve: sempre há 4 opções, e mentira pronta não dá ponto', () => {
  for (const quantos of [0, 1, 2, 3]) {
    const x = abre(3); for (let i = 1; i <= quantos; i++) x.faz(i, 'escrever', { t: i === 1 ? q(x).mentiras[0] : 'mentira ' + i }); if (quantos < 3) x.zera();
    assert.equal(x.S.tela, 'escolher'); assert.equal(x.S.d.ops.length, 4); assert.equal(new Set(x.S.d.ops.map(o => chave(o.t))).size, 4);
  }
  const x = abre(3); x.zera(); const i = x.S.d.ops.findIndex(o => !o.certa); for (const k of [1, 2, 3]) x.faz(k, 'votar', { i });
  assert.deepEqual(x.ve(0).d.de, []); segue(x); assert.deepEqual(pontos(x), [0, 0, 0]);
});
test('segredo: nada da verdade nem da autoria antes da hora', () => {
  const x = abre(4, { perguntas: 5 }), todosVeem = f => { for (let k = 0; k <= 4; k++) f(x.ve(k), JSON.stringify(x.ve(k)), k); };
  const proibido = /"(certa|verdade|explica|fonte|tambem|mentiras|de|resp|votos|passos)"|"perguntas":\[/;
  for (let n = 0; n < 5; n++) {
    const p = q(x); for (let i = 1; i <= 3; i++) x.faz(i, 'escrever', { t: 'segredo da pessoa ' + i });
    todosVeem((v, s, k) => { assert.doesNotMatch(s, proibido); assert.ok(!s.includes(p.explica)); for (let i = 1; i <= 3; i++) assert.equal(s.includes('segredo da pessoa ' + i), i === k); assert.ok(!('verdade' in v.d) && !JSON.stringify(v.d).includes('"' + p.verdade + '"')); });
    x.faz(4, 'escrever', { t: 'segredo da pessoa 4' });
    todosVeem((v, s, k) => { assert.doesNotMatch(s, proibido); assert.ok(v.d.ops.every(o => typeof o === 'string')); assert.equal(v.d.minha, k ? op(x, 'Segredo da pessoa ' + k) : -1); });
    const pts = pontos(x); x.faz(1, 'votar', { i: certa(x) });
    todosVeem((v, s, k) => { assert.doesNotMatch(s, proibido); assert.deepEqual(v.jog.map(j => j.pontos), pts); assert.equal(v.d.voto, k === 1 ? certa(x) : null); });
    x.faz(2, 'votar', { i: op(x, 'Segredo da pessoa 1') }); x.faz(3, 'votar', { i: op(x, 'Segredo da pessoa 1') }); x.faz(4, 'votar', { i: op(x, 'Segredo da pessoa 2') });
    todosVeem((v, s) => { assert.equal(v.d.certa, false); assert.ok(!('verdade' in v.d) && !('explica' in v.d)); assert.ok(!s.includes('Segredo da pessoa 1')); assert.equal(v.jog[0].pontos, pts[0]); });
    segue(x); segue(x); assert.equal(x.ve(0).d.verdade, p.verdade); segue(x); if (x.S.tela === 'placar') segue(x);
  }
});
test('fora de hora, repetido ou malfeito', () => {
  const x = abre(3);
  for (const m of [{}, { t: 5 }, { t: {} }, { t: '  ' }, { t: '...' }, { t: 'um' === 'x' ? '' : '!?' }]) assert.throws(() => x.faz(1, 'escrever', m), /Escreva/);
  assert.throws(() => x.faz(1, 'votar', { i: 0 })); assert.throws(() => x.faz(1, 'seguinte', {}));
  x.faz(1, 'escrever', { t: 'a'.repeat(300) }); assert.equal(x.S.d.resp[1].length, 40); assert.throws(() => x.faz(1, 'escrever', { t: 'outra' }), /já mandou/); x.zera();
  assert.throws(() => x.faz(2, 'escrever', { t: 'tarde' })); for (const i of [-1, 99, '0', 1.5, null, '__proto__']) assert.throws(() => x.faz(2, 'votar', { i }), /Escolha/);
  x.faz(2, 'votar', { i: certa(x) }); assert.throws(() => x.faz(2, 'votar', { i: certa(x) }), /já escolheu/); x.zera();
  // Dois toques juntos em "Continuar" passam uma tela só.
  assert.equal(x.S.tela, 'revelar'); const m = { n: x.S.d.n, p: x.S.d.p }; x.faz(1, 'seguinte', m); x.faz(2, 'seguinte', m); assert.equal(x.S.tela, 'placar'); const m2 = { n: 0, p: x.S.d.p }; x.faz(1, 'seguinte', m2); x.faz(3, 'seguinte', m2); assert.equal(x.S.d.n, 1); assert.equal(x.S.tela, 'escrever');
});
test('saída no meio não trava e não quebra a revelação', () => {
  const x = abre(5); escreve(x, 4); x.faz(1, 'tirar', { id: 5 }); assert.equal(x.S.tela, 'escolher');
  const i = op(x, 'Lorota numero 4'); for (const k of [1, 2]) x.faz(k, 'votar', { i }); x.faz(4, 'votar', { i: certa(x) }); x.faz(1, 'tirar', { id: 4 }); assert.equal(x.S.tela, 'escolher');
  x.faz(3, 'votar', { i }); assert.equal(x.S.tela, 'revelar'); assert.deepEqual(x.ve(0).d.de, [4]); assert.deepEqual(pontos(x), [0, 0, 0]); segue(x); assert.deepEqual(x.ve(0).d.cairam, []);
  const y = abre(4); escreve(y, 4); for (let k = 1; k <= 4; k++) y.faz(k, 'votar', { i: op(y, 'Lorota numero ' + (k % 4 + 1)) }); y.faz(1, 'tirar', { id: 3 }); let g = 0; while (y.S.tela === 'revelar' && g++ < 9) segue(y); assert.equal(y.S.tela, 'placar'); assert.ok(y.S.jog.every(j => j.pontos === 1));
});
