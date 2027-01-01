import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { PERGUNTAS } from '../jogos/lorota/conteudo.js'; import { chave, mostra, perto } from '../jogos/lorota/regras.js';
const abre = (n, cfg) => { const x = sala('lorota', n, cfg); x.faz(1, 'comecar'); return x; };
const q = x => PERGUNTAS[x.S.d.perguntas[x.S.d.n]];
// Em pergunta de nome próprio a opção sai com maiúsculas ("Coisa Numero 1"): compara sem elas.
const ig = (a, b) => assert.equal(a.toLowerCase(), b.toLowerCase());
const op = (x, t) => x.S.d.ops.findIndex(o => o.t.toLowerCase() === t.toLowerCase()), certa = x => x.S.d.ops.findIndex(o => o.certa);
const escreve = (x, n) => { for (let i = 1; i <= n; i++) x.faz(i, 'escrever', { t: 'coisa numero ' + i }); };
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
    for (const t of p.mentiras) assert.ok(!perto(t, p), `mentira pronta parecida com a verdade: ${t}`);
  }
});
test('todas as opções saem com a mesma cara', () => {
  assert.equal(mostra('  "um RINOCERONTE."  '), 'RINOCERONTE'.replace('RINOCERONTE', mostra('um RINOCERONTE')));
  assert.equal(mostra('UMA VACA LOUCA!!'), 'Vaca louca'); assert.equal(mostra('a vaca.'), 'Vaca'); assert.equal(mostra('a pé'), 'A pé'); assert.equal(mostra('venha ver', true), 'Venha Ver'); assert.equal(mostra('FIM DA PICADA', true), 'Fim da Picada');
  assert.equal(chave('Os Cupins!'), chave('cupim'.replace('m', 'n'))); assert.equal(chave('Um só'), 'so');
});
test('partida inteira, pontos e triplo na última', () => {
  const x = abre(4, { perguntas: 5 });
  for (let n = 0; n < 5; n++) {
    const antes = pontos(x), k = n === 4 ? 3 : 1;
    assert.equal(x.ve(1).d.vale, k); escreve(x, 4); assert.equal(x.S.tela, 'escolher'); assert.equal(x.S.d.ops.length, 5);
    // 1 acha a verdade; 2 e 3 caem na de 1; 4 cai na de 2.
    x.faz(1, 'votar', { i: certa(x) }); x.faz(2, 'votar', { i: op(x, 'Coisa numero 1') }); x.faz(3, 'votar', { i: op(x, 'Coisa numero 1') }); x.faz(4, 'votar', { i: op(x, 'Coisa numero 2') });
    assert.equal(x.S.tela, 'revelar'); ig(x.ve(0).d.t, 'Coisa numero 2'); assert.deepEqual(x.ve(0).d.cairam, [4]); assert.deepEqual(x.ve(0).d.de, [2]);
    segue(x, 3); ig(x.ve(0).d.t, 'Coisa numero 1'); segue(x, 2); assert.ok(x.ve(0).d.certa); assert.equal(x.ve(0).d.resto.length, 2);
    assert.deepEqual(pontos(x).map((p, i) => p - antes[i]), [4 * k, k, 0, 0]);
    segue(x, 4); if (n < 4) { assert.equal(x.S.tela, 'placar'); assert.equal(x.ve(0).d.proximaUltima, n === 3);
      // O placar diz de onde veio cada ponto, e a conta fecha com o que a pessoa ganhou.
      const { motivos: m, ganhos } = x.ve(0).d; assert.deepEqual(m[1], { v: 2, sabia: false, n: 2, m: 2, ideia: false }); assert.deepEqual([m[2].v, m[2].n, m[2].m, m[3].v + m[3].m], [0, 1, 1, 0]); for (const id of [1, 2, 3, 4]) assert.equal(m[id].v + m[id].m, ganhos[id] ?? 0); segue(x); }
  }
  assert.equal(x.S.tela, 'fim'); assert.deepEqual(pontos(x), [28, 7, 0, 0]); ig(x.ve(0).d.melhor.t, 'Coisa numero 1'); assert.equal(x.ve(0).d.melhor.n, 2);
  assert.equal(new Set(x.S.d.perguntas).size, 5);
});
test('a verdade escrita é recusada, de qualquer jeito, sem os outros saberem', () => {
  const x = abre(3), antes = JSON.stringify([x.ve(0), x.ve(2)]);
  for (const t of [q(x).verdade, 'O ' + q(x).verdade.toUpperCase() + '!', ...q(x).tambem]) assert.throws(() => x.faz(1, 'escrever', { t }), /perto (demais )?da verdade/i);
  assert.equal(JSON.stringify([x.ve(0), x.ve(2)]), antes); x.faz(1, 'escrever', { t: 'coisa nenhuma' });
});
test('verdade com enfeite também é recusada, e boa mentira com palavra parecida passa', () => {
  const de = f => PERGUNTAS.find(p => p.frase.includes(f)), nao = [['cartões amarelo', 'semáforo de trânsito'], ['cartões amarelo', 'um sinal vermelho quebrado'], ['paga propina', 'mensalidade do curso'], ['Guaraná Jesus', 'ateu convicto'], ['Guaraná Jesus', 'não acreditava em Deus'], ['campeão de votos', 'rinoceronte fêmea'],
    ['bicho-preguiça', 'fazer cocô no chão'], ['bicho-preguiça', 'fazer o número dois'], ['sapinho laranja', 'ouvir a si próprio'], ['Em Curitiba, a prefeitura', 'lixo reciclado'], ['Borboletas', 'os pés delas'], ['taça da Copa foi roubada', 'cadela']];
  for (const [f, t] of nao) assert.ok(perto(t, de(f)), t);
  for (const [f, t] of [['perereca', 'comer mosquitos'], ['Nintendo', 'cartas de amor'], ['Fredric Baur', 'lata de sardinha'], ['reserva estratégica', 'xarope para tosse'], ['paga propina', 'gorjeta'], ['parece um bosque', 'árvore de Natal']]) assert.ok(!perto(t, de(f)), t);
});
test('acertar a verdade por acaso não custa nada; insistir tira o ponto de achar a verdade só naquela pergunta', () => {
  for (const vezes of [1, 2]) {
    const x = abre(3); for (let k = 0; k < vezes; k++) assert.throws(() => x.faz(1, 'escrever', { t: q(x).verdade }), k ? /não te dá mais pontos/ : /bem diferente/);
    escreve(x, 3); for (const k of [1, 2]) x.faz(k, 'votar', { i: certa(x) }); x.faz(3, 'votar', { i: op(x, 'Coisa numero 1') }); while (!x.ve(0).d.certa) segue(x);
    assert.deepEqual(pontos(x), [vezes === 1 ? 3 : 1, 2, 0]); assert.deepEqual(x.ve(0).d.sabiam, vezes === 1 ? [] : [1]);
    segue(x); { const m = x.ve(0).d.motivos[1]; assert.deepEqual([m.v, m.sabia, m.m], vezes === 1 ? [2, false, 1] : [0, true, 1]); } segue(x); assert.throws(() => x.faz(1, 'escrever', { t: q(x).verdade }), /bem diferente/, 'na pergunta seguinte, conta de novo');
  }
});
test('envio automático: vale como mentira; se for a verdade, some calado e não conta como insistência', () => {
  const x = abre(3); x.faz(1, 'escrever', { t: 'digitada e não enviada', auto: true }); assert.ok(x.ve(0).d.prontos.includes(1));
  const antes = JSON.stringify(x.S); x.faz(2, 'escrever', { t: q(x).verdade, auto: true }); assert.equal(JSON.stringify(x.S), antes);
  x.zera(); assert.equal(x.S.tela, 'escolher'); assert.ok(op(x, 'Digitada e não enviada') >= 0 || op(x, 'Digitada E Não Enviada') >= 0);
});
test('ideia: uma por pessoa, só ela vê, e mandada sem mudar vale uma pessoa enganada', () => {
  const x = abre(5); x.faz(1, 'ideia'); const t = x.ve(1).d.ideia; assert.ok(q(x).mentiras.includes(t)); assert.throws(() => x.faz(1, 'ideia'), /já pegou/);
  for (const k of [0, 2, 3]) assert.ok(!JSON.stringify(x.ve(k)).includes(JSON.stringify(t)) && x.ve(k).d.ideia === null);
  x.faz(2, 'ideia'); assert.notEqual(x.ve(2).d.ideia, t, 'não repete enquanto há outra'); x.faz(2, 'escrever', { t: 'outra coisa minha' }); assert.throws(() => x.faz(2, 'ideia'), /já mandou/);
  x.faz(1, 'escrever', { t }); for (const k of [3, 4, 5]) x.faz(k, 'escrever', { t: 'coisa ' + k }); assert.throws(() => x.faz(3, 'ideia'), /hora/);
  const i = x.S.d.ops.findIndex(o => o.de.includes(1)); for (const k of [2, 3, 4, 5]) x.faz(k, 'votar', { i: String(i) }); x.faz(1, 'votar', { i: op(x, 'Outra coisa minha') });
  while (!x.ve(0).d.certa) { if (x.ve(0).d.de.includes(1)) assert.deepEqual(x.ve(0).d.daIdeia, [1]); segue(x); } assert.deepEqual(pontos(x), [1, 1, 0, 0, 0]);
  segue(x); const w = x.ve(0).d.motivos[1]; assert.deepEqual([w.n, w.m, w.ideia], [4, 1, true]);
  // Ideia mudada é mentira própria.
  const y = abre(3); y.faz(1, 'ideia'); y.faz(1, 'escrever', { t: 'zz ' + y.ve(1).d.ideia }); y.zera(); const m = y.S.d.ops.findIndex(o => o.de.includes(1)); y.faz(2, 'votar', { i: m }); y.faz(3, 'votar', { i: m }); y.zera(); assert.deepEqual(pontos(y), [2, 0, 0]);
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
  assert.throws(() => x.faz(2, 'escrever', { t: 'tarde' })); for (const i of [-1, 99, '', 1.5, null, '__proto__', [], [0], { toString: 0 }, true]) assert.throws(() => x.faz(2, 'votar', { i }), /Escolha/);
  x.faz(2, 'votar', { i: certa(x) }); assert.throws(() => x.faz(2, 'votar', { i: certa(x) }), /já escolheu/); x.zera();
  // Dois toques juntos em "Continuar" passam uma tela só.
  assert.equal(x.S.tela, 'revelar'); const m = { n: x.S.d.n, p: x.S.d.p }; x.faz(1, 'seguinte', m); x.faz(2, 'seguinte', m); assert.equal(x.S.tela, 'placar'); const m2 = { n: 0, p: x.S.d.p }; x.faz(1, 'seguinte', m2); x.faz(3, 'seguinte', m2); assert.equal(x.S.d.n, 1); assert.equal(x.S.tela, 'escrever');
});
test('saída no meio não trava e não quebra a revelação', () => {
  const x = abre(5); escreve(x, 4); x.faz(1, 'tirar', { id: 5 }); assert.equal(x.S.tela, 'escolher');
  const i = op(x, 'Coisa numero 4'); for (const k of [1, 2]) x.faz(k, 'votar', { i }); x.faz(4, 'votar', { i: certa(x) }); x.faz(1, 'tirar', { id: 4 }); assert.equal(x.S.tela, 'escolher');
  x.faz(3, 'votar', { i }); assert.equal(x.S.tela, 'revelar'); assert.deepEqual(x.ve(0).d.de, [4]); assert.deepEqual(pontos(x), [0, 0, 0]); segue(x); assert.deepEqual(x.ve(0).d.cairam, []);
  const y = abre(4); escreve(y, 4); for (let k = 1; k <= 4; k++) y.faz(k, 'votar', { i: op(y, 'Coisa numero ' + (k % 4 + 1)) }); y.faz(1, 'tirar', { id: 3 }); let g = 0; while (y.S.tela === 'revelar' && g++ < 9) segue(y); assert.equal(y.S.tela, 'placar'); assert.ok(y.S.jog.every(j => j.pontos === 1));
});
