import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal } from '../nucleo.js'; import { PARES } from '../jogos/botao/conteudo.js'; import { PREPARO, SORTEAR, TETO, TIPOS, cabem, quantos } from '../jogos/botao/regras.js';
// Pessoa i tem id i. `maus` troca o sorteio para o teste mandar. A primeira a comandar é a 1.
function abre(n, maus = [2], cfg = {}) {
  const x = sala('botao', n, cfg); x.faz(1, 'comecar'); const d = x.S.d, k = maus.length;
  d.papeis = Object.fromEntries(Object.keys(d.papeis).map(i => [i, maus.includes(+i) ? 'alien' : 'gente'])); d.k = k; d.hacks = Object.fromEntries(maus.map(i => [i, k === 1 ? 3 : 2])); d.fila = Array.from({ length: n }, (_, i) => i + 1); return x;
}
const gente = x => x.S.jog.filter(j => !j.fora).map(j => j.id), T = x => x.S.d.testes.at(-1), DES = [[0, 1, 10, 10, 50, 50]];
const ve = x => { for (const i of gente(x)) x.faz(i, 'vi'); assert.equal(x.S.tela, 'escolha'); };
const comeca = (x, tipo, quem) => { x.faz(x.S.d.cmd, 'testar', { tipo, quem }); assert.equal(x.S.tela, 'preparo'); };
const VALE = { escrever: i => 'resposta ' + i, desenhar: () => DES, escala: i => i, escolher: i => String(i % 4) };
const responde = (x, l = T(x).quem) => { for (const i of l) x.faz(i, 'responder', { n: T(x).n, x: VALE[T(x).tipo](i) }); };
const rodada = (x, tipo, quem, hacks = {}) => { comeca(x, tipo, quem); segredo(x); for (const [i, q] of Object.entries(hacks)) x.faz(+i, 'olho', { quem: q }); segredo(x); x.passa(PREPARO); assert.equal(x.S.tela, 'testar'); segredo(x); responde(x); assert.equal(x.S.tela, 'discussao'); segredo(x); };
const segueJunto = x => { for (const i of gente(x)) if (x.S.tela === 'discussao') x.faz(i, 'pronto', { n: T(x).n }); assert.equal(x.S.tela, 'escolha'); };
const acusa = (x, quem, l, nao = []) => { x.faz(quem, 'apertar'); segredo(x); x.faz(quem, 'acusar', { quem: l }); if (x.S.tela === 'votar') { segredo(x); for (const i of gente(x)) if (i !== quem && !l.includes(i)) x.faz(i, 'votar', { sim: !nao.includes(i), passo: x.S.d.passo }); } assert.equal(x.S.tela, 'veredito'); segredo(x); };
const falta = x => x.S.fimEm - x.agora;

// O que cada aparelho recebe, comparado com o que pode saber.
const PUBLICO = { papeis: ['viram'], escolha: ['antes', 'vez', 'cmd', 'tipos', 'sorteia', 'feitos'], preparo: ['antes', 't'], testar: ['antes', 't'], discussao: ['antes', 't', 'pronto', 'basta'], acusar: ['antes', 'quem', 'vez'], votar: ['antes', 'quem', 'suspeitos', 'votam', 'votaram'], veredito: ['antes', 'quem', 'suspeitos', 'passou', 'contra'] };
// Sem as opções dos testes passados: "Um abacaxi" é opção num teste e tarefa em outro.
const J = v => JSON.stringify({ ...v, antes: v.antes?.map(a => a.certa) });
function segredo(x) {
  const S = x.S, d = S.d, tela = S.tela; if (['lobby', 'fim'].includes(tela)) return;
  const tv = x.ve(0).d, comum = ['passo', 'nomes', 'k', 'cabem', 'r', 'falta', 'aviso', 'usou', ...PUBLICO[tela]], t = T(x);
  assert.deepEqual(Object.keys(tv).sort(), [...comum].sort(), tela);
  assert.ok(!/alien|"gente"|outra|recebe|troca|hack/.test(JSON.stringify({ ...tv, nomes: 0, aviso: 0, antes: tv.antes?.map(a => [Object.keys(a)]), t: tv.t && Object.keys(tv.t) })), tela);
  if (['preparo', 'testar'].includes(tela)) for (const q of [t.certa, t.outra]) assert.ok(!J(tv).includes(q), 'tarefa no telão');
  for (const i of gente(x)) {
    const v = x.ve(i).d, mau = d.papeis[i] === 'alien', { eu, minha, olhos, trocas, meu, ...resto } = v;
    // Tirando o que é só da pessoa, todos recebem exatamente o mesmo que o telão.
    assert.deepEqual(resto, tv, `${tela}, pessoa ${i}`);
    assert.deepEqual(eu, { papel: d.papeis[i], aliados: mau ? gente(x).filter(q => q !== i && d.papeis[q] === 'alien') : [], hacks: mau ? d.hacks[i] : 0 });
    assert.equal('olhos' in v, tela === 'preparo'); assert.equal('trocas' in v, tela === 'preparo'); if (!mau && trocas) assert.deepEqual(trocas, {});
    if (tela === 'preparo') assert.ok(!J(v).includes(t.certa) && !J(v).includes(t.outra));
    assert.equal(!!minha, ['testar', 'discussao'].includes(tela) && t.quem.includes(i));
    if (minha) { assert.equal(minha.tarefa, t.recebe[i] ? t.outra : t.certa); assert.deepEqual(Object.keys(minha), tela === 'testar' ? ['tarefa', 'ops', 'fui'] : ['tarefa']); }
    const outro = t && tela !== 'escolha' && t.recebe[i] ? t.certa : t?.outra; if (tela === 'testar' && t) assert.ok(!J(v).includes(outro), 'vê a tarefa que não é a sua');
    if (tela === 'discussao' && !(minha && t.recebe[i])) assert.ok(!J(v).includes(t.outra), 'a outra tarefa vazou');
    if (tela === 'votar') assert.equal(meu, d.acus.votos[i] ?? null);
  }
}

test('conteúdo: 40 pares ou mais por teste, sem repetir e do tamanho certo', () => {
  assert.equal(TIPOS.length, 4); const tudo = [];
  for (const [t, l] of Object.entries(PARES)) { assert.ok(l.length >= 40, t); for (const [a, b, ops] of l) { tudo.push(a, b); for (const f of [a, b]) assert.ok(f.length <= 68 && !/\s{2}/.test(f), f); assert.equal(!!ops, t === 'escolher'); if (ops) { assert.equal(new Set(ops.map(normal)).size, 4); for (const o of ops) assert.ok(o.length <= 26, o); } if (t === 'escala' || t === 'escolher') assert.ok(a.endsWith('?') && b.endsWith('?'), a); } }
  assert.equal(new Set(tudo.map(normal)).size, tudo.length);
});
test('sorteio dos papéis de 4 a 10', () => {
  for (let n = 4; n <= 10; n++) { const x = sala('botao', n); x.faz(1, 'comecar'); assert.equal(Object.values(x.S.d.papeis).filter(p => p === 'alien').length, quantos(n)); assert.equal(x.S.d.k, quantos(n)); segredo(x); }
  assert.deepEqual([4, 6, 7, 9, 10].map(quantos), [1, 1, 2, 2, 3]);
});
test('partida inteira: a tripulação acerta e ganha', () => {
  const x = abre(5); segredo(x); ve(x); segredo(x); assert.throws(() => x.faz(1, 'apertar'), /pelo menos um teste/);
  rodada(x, 'escrever', [1, 2, 3], { 2: 3, 1: 2 }); assert.deepEqual(T(x).recebe, { 1: false, 2: true, 3: true }); assert.equal(x.S.d.hacks[2], 2); assert.equal(x.S.d.faro[1], 1);
  segueJunto(x); assert.equal(x.S.d.cmd, 2); segredo(x); rodada(x, 'desenhar', [2, 4, 5], { 2: 2 }); assert.deepEqual(T(x).recebe, { 2: false, 4: false, 5: false }); assert.deepEqual(x.ve(0).d.t.resp[0].x, DES);
  segueJunto(x); rodada(x, 'escala', [1, 2, 4]); segueJunto(x); rodada(x, 'escolher', [2, 3, 5]);
  acusa(x, 1, [2]); assert.ok(x.S.d.acus.passou); assert.ok(!('vence' in x.ve(3).d)); assert.throws(() => x.faz(3, 'continuar', { passo: x.S.d.passo })); x.zera();
  assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, 'gente'); assert.deepEqual(x.S.jog.map(j => j.pontos), [1, 0, 1, 1, 1]); const f = x.ve(0).d; assert.equal(f.papeis[2], 'alien'); assert.ok(f.testes.every(t => t.outra)); const passo = x.S.d.passo; x.faz(1, 'lobby'); x.faz(1, 'comecar'); assert.equal(x.S.tela, 'papeis'); assert.notEqual(x.S.d.passo, passo);
});
test('acusação errada que passa: os alienígenas ganham; acertar só um dos dois também é errar', () => {
  let x = abre(5); ve(x); rodada(x, 'escala', [1, 2, 3]); acusa(x, 2, [3]); x.zera(); assert.equal(x.S.d.vence, 'aliens'); assert.deepEqual(x.S.jog.map(j => j.pontos), [0, 1, 0, 0, 0]);
  x = abre(8, [2, 3]); ve(x); rodada(x, 'escala', [1, 2, 3, 4], { 2: 1, 3: 4 }); assert.throws(() => { x.faz(1, 'apertar'); x.faz(1, 'acusar', { quem: [2] }); }, /exatamente 2/); x.faz(1, 'acusar', { quem: [2, 5] }); for (const i of [3, 4, 6, 7, 8]) x.faz(i, 'votar', { sim: true, passo: x.S.d.passo }); x.zera(); assert.equal(x.S.d.vence, 'aliens');
});
test('votação: um não derruba, o relógio volta de onde parou e cada pessoa aperta uma vez', () => {
  const x = abre(4); ve(x); rodada(x, 'escolher', [1, 2]); x.passa(20); const antes = falta(x); acusa(x, 1, [2], [4]); assert.deepEqual(x.ve(0).d.contra, [4]); assert.equal(x.ve(0).d.falta, antes);
  x.passa(5); x.faz(3, 'continuar', { passo: x.S.d.passo }); assert.equal(x.S.tela, 'discussao'); assert.equal(falta(x), antes); assert.throws(() => x.faz(1, 'apertar'), /já apertou/);
  // Quem não vota conta como não. E o botão também vale na escolha.
  segueJunto(x); x.faz(3, 'apertar'); x.faz(3, 'acusar', { quem: [1] }); x.faz(2, 'votar', { sim: true, passo: x.S.d.passo }); x.zera(); assert.equal(x.S.d.acus.passou, false); x.zera(); assert.equal(x.S.tela, 'escolha');
  // Apertar e não escolher ninguém gasta o botão. Com todos gastos, acabou.
  x.faz(2, 'apertar'); x.zera(); assert.equal(x.S.tela, 'escolha'); x.faz(4, 'apertar'); x.zera(); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.porque, 'botoes');
});
test('relógio geral: só corre na escolha e na conversa, e zerar dá vitória aos alienígenas', () => {
  const x = abre(5, [2], { relogio: 6 }); assert.equal(x.ve(1).d.falta, 360000); x.passa(30); ve(x); assert.equal(falta(x), 360000); x.passa(10); rodada(x, 'escala', [1, 2, 3]); assert.equal(falta(x), 350000);
  x.passa(100); segueJunto(x); assert.equal(falta(x), 250000); comeca(x, 'escrever', [1, 2, 3]); assert.equal(x.ve(0).d.falta, 250000); x.passa(PREPARO); x.zera(); assert.equal(x.S.tela, 'discussao'); assert.equal(falta(x), 250000); assert.equal(x.ve(0).d.t.resp[0].x, null);
  x.passa(250); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.porque, 'tempo'); assert.equal(x.S.d.vence, 'aliens'); assert.deepEqual(x.S.jog.map(j => j.pontos), [0, 1, 0, 0, 0]);
});
test('pausa: o geral não anda, com Continuar, com Seguir e com a sala relida do disco', () => {
  const abreJa = () => { const x = abre(5); ve(x); rodada(x, 'escala', [1, 2, 3]); x.passa(40); return x; }, todos = x => { for (let i = 0; i <= 5; i++) x.ve(i); };
  let x = abreJa(); const f = falta(x); x.faz(1, 'pausar'); todos(x); x.passa(3600); x.faz(1, 'retomar'); todos(x); assert.equal(falta(x), f); x.passa(10); segueJunto(x); assert.equal(falta(x), f - 10000);
  x = abreJa(); x.faz(1, 'pausar'); todos(x); x.passa(3600); x.faz(1, 'seguir'); assert.equal(x.S.tela, 'escolha'); assert.equal(falta(x), f);
  x = abreJa(); x.faz(1, 'seguir'); assert.equal(falta(x), f);
  // Sem ninguém ter visto a pausa: o objeto dormiu e a sala voltou do disco. O aviso do celular grava a cópia.
  x = abreJa(); x.faz(1, 'pausar'); x.passa(3600); x.faz(1, 'retomar'); x.faz(1, 'acerta'); x.passa(5); x.faz(1, 'seguir'); assert.equal(x.S.tela, 'escolha'); assert.equal(falta(x), f - 5000);
  x = abreJa(); x.faz(1, 'pausar'); x.passa(3600); x.faz(1, 'seguir'); assert.equal(x.S.tela, 'escolha', 'a pausa não pode dar a vitória aos alienígenas'); assert.ok(falta(x) >= f && falta(x) <= 540000);
  // Pausa numa etapa em que o geral está parado, e saída durante a pausa.
  x = abre(6); ve(x); x.passa(7); const g = falta(x); comeca(x, 'escala', [1, 2, 3]); x.faz(1, 'pausar'); x.passa(500); x.faz(1, 'retomar'); x.zera(); responde(x); assert.equal(falta(x), g); x.faz(1, 'pausar'); x.passa(99); x.faz(1, 'tirar', { id: 6 }); assert.equal(x.S.resta, g); x.faz(1, 'retomar'); assert.equal(falta(x), g);
});
test('hacks: gastam, desfazem, não repetem no mesmo alvo e nunca são recusados à vista', () => {
  const x = abre(8, [2, 3]); ve(x); comeca(x, 'escrever', [1, 2, 3, 4]); const t = T(x), o = (i, q) => x.faz(i, 'olho', { quem: q });
  o(2, 1); assert.deepEqual(t.trocas, { 1: 2 }); assert.deepEqual(x.ve(3).d.trocas, { 1: 2 }); assert.deepEqual(x.ve(1).d.trocas, {}); o(3, 1); assert.deepEqual(t.trocas, { 1: 2 }, 'o aliado não gasta à toa'); o(2, 1); assert.deepEqual(t.trocas, {}); o(2, 1); o(2, 4); o(2, 2); assert.deepEqual(t.trocas, { 1: 2, 4: 2 }, 'o terceiro toque só disfarça'); o(1, 1); segredo(x);
  assert.throws(() => o(1, 7)); assert.throws(() => o(1, 'x')); x.passa(PREPARO); assert.equal(x.S.d.hacks[2], 0); assert.deepEqual(t.recebe, { 1: true, 2: true, 3: true, 4: true }); assert.throws(() => o(3, 3), /fechou/); responde(x); segueJunto(x);
  rodada(x, 'escala', [2, 3, 5, 6], { 2: 5, 3: 3 }); assert.deepEqual(T(x).trocas, { 3: 3 }); assert.deepEqual(T(x).recebe, { 2: true, 3: false, 5: false, 6: false }); assert.equal(x.S.d.hacks[3], 1);
});
test('quem comanda: só ele, o número certo de gente, sem repetir o teste; a mesa pode sortear depois', () => {
  const x = abre(5); assert.equal(cabem(5), 3); ve(x); const t = (i, m) => () => x.faz(i, 'testar', m);
  assert.throws(t(2, { tipo: 'escala', quem: [1, 2, 3] }), /no comando/); for (const quem of [null, [1, 2], [1, 1, 2], [1, 2, 9], ['1', 2, 3], [1, 2, 3, 4], {}]) assert.throws(t(1, { tipo: 'escala', quem })); for (const tipo of ['x', null, 'toString', ['escala']]) assert.throws(t(1, { tipo, quem: [1, 2, 3] }));
  rodada(x, 'escala', [3, 1, 2]); assert.deepEqual(T(x).quem, [1, 2, 3]); segueJunto(x); assert.throws(t(2, { tipo: 'escala', quem: [1, 2, 3] }), /acabou de sair/); const passo = x.S.d.passo;
  assert.throws(() => x.faz(4, 'sortear', { passo }), /mais um tempinho/); x.passa(SORTEAR); x.faz(4, 'sortear', { passo }); assert.equal(x.S.tela, 'preparo'); assert.notEqual(T(x).tipo, 'escala'); assert.throws(() => x.faz(3, 'sortear', { passo }));
});
test('respostas estragadas, repetidas e fora de hora são recusadas', () => {
  const ruins = { escrever: [null, '', '  ', 7, {}], desenhar: [null, [], 'x', [[0, 1, 700, 0]], {}], escala: [-1, 11, 2.5, 'x', '', null, [3]], escolher: [4, -1, 'a', null] };
  for (const [tipo, l] of Object.entries(ruins)) { const x = abre(5); ve(x); comeca(x, tipo, [1, 2, 3]); assert.throws(() => responde(x)); x.passa(PREPARO); const r = (i, v, n = 1) => () => x.faz(i, 'responder', { n, x: v }); for (const v of l) assert.throws(r(1, v), `${tipo}: ${JSON.stringify(v)}`); assert.throws(r(4, VALE[tipo](1)), /não é com você/); assert.throws(r(1, VALE[tipo](1), 9)); responde(x, [1]); assert.throws(r(1, VALE[tipo](1)), /já respondeu/); responde(x, [2, 3]); assert.throws(r(1, VALE[tipo](1))); }
  const x = abre(5); for (const a of ['testar', 'sortear', 'olho', 'responder', 'pronto', 'apertar', 'acusar', 'votar', 'continuar']) assert.throws(() => x.faz(2, a, {}), a); x.faz(2, 'vi'); x.faz(2, 'vi'); assert.equal(x.S.d.viram.length, 1); for (const i of [1, 3, 4, 5]) x.faz(i, 'vi'); assert.throws(() => x.faz(2, 'vi'));
  rodada(x, 'escala', [1, 2, 3]); x.faz(1, 'apertar'); assert.throws(() => x.faz(3, 'apertar'), /travado/); assert.throws(() => x.faz(3, 'acusar', { quem: [2] }), /quem apertou/); for (const quem of [[1], [], [2, 3], [9], '2', null]) assert.throws(() => x.faz(1, 'acusar', { quem })); x.faz(1, 'acusar', { quem: [2] });
  const passo = x.S.d.passo; assert.throws(() => x.faz(2, 'votar', { sim: true, passo }), /acusado/); assert.throws(() => x.faz(1, 'votar', { sim: true, passo }), /já votou/); assert.throws(() => x.faz(3, 'votar', { sim: 'sim', passo })); assert.throws(() => x.faz(3, 'votar', { sim: true, passo: passo - 1 })); x.faz(3, 'votar', { sim: true, passo }); assert.throws(() => x.faz(3, 'votar', { sim: false, passo }), /já votou/);
});
test('saídas em cada etapa não travam nem estragam a conta', () => {
  const tira = (x, id) => { x.faz(1, 'tirar', { id }); segredo(x); }, novo = (n = 6, maus = [2]) => { const x = abre(n, maus); ve(x); return x; }, fala = x => { rodada(x, 'escala', [1, 2, 3]); return x; };
  let x = abre(6); tira(x, 3); assert.equal(x.S.tela, 'papeis'); assert.equal(Object.keys(x.S.d.papeis).length, 5);
  x = novo(); tira(x, 2); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, 'gente'); assert.equal(x.S.d.porque, 'fugiu');
  // Dois alienígenas: sai um, a conta cai para 1 e todo mundo fica sabendo.
  x = novo(8, [2, 3]); tira(x, 2); assert.equal(x.S.d.k, 1); assert.match(x.ve(0).d.aviso, /Era alienígena/); rodada(x, 'escala', [1, 3, 4, 5].slice(0, cabem(7))); acusa(x, 1, [3]); x.zera(); assert.equal(x.S.d.vence, 'gente');
  // Quem comanda sai na escolha: passa para a próxima pessoa, sem mexer no relógio.
  x = fala(novo()); segueJunto(x); segueCmd(x); function segueCmd(x) { comeca(x, 'escolher', [1, 3, 4]); x.zera(); responde(x); segueJunto(x); } assert.equal(x.S.d.cmd, 3); x.passa(5); const f = falta(x); tira(x, 3); assert.equal(x.S.d.cmd, 4); assert.equal(falta(x), f);
  // No painel e no teste.
  x = novo(); comeca(x, 'escala', [1, 3, 4]); x.faz(2, 'olho', { quem: 3 }); tira(x, 3); assert.deepEqual(T(x).trocas, {}); assert.equal(x.S.tela, 'preparo'); x.zera(); assert.equal(x.S.d.hacks[2], 3); x.faz(1, 'responder', { n: 1, x: 3 }); tira(x, 4); assert.equal(x.S.tela, 'escolha'); assert.equal(x.S.d.testes.length, 0); assert.equal(x.S.d.cmd, 1); assert.match(x.ve(5).d.aviso, /cancelado/);
  x = novo(); comeca(x, 'escala', [1, 3, 4]); x.faz(2, 'olho', { quem: 1 }); x.zera(); assert.equal(x.S.d.hacks[2], 2); responde(x, [1, 3]); tira(x, 4); assert.equal(x.S.tela, 'discussao');
  x = novo(5); comeca(x, 'escala', [1, 3, 4]); x.faz(2, 'olho', { quem: 1 }); x.zera(); tira(x, 3); x.S.jog.push({ ...x.S.jog[0], id: 9, dev: 'd9', nome: 'Nova', fora: false }); x.S.d.papeis[9] = 'gente'; tira(x, 4); assert.equal(x.S.tela, 'escolha'); assert.equal(x.S.d.hacks[2], 3, 'o hack volta');
  // Alienígena com hack marcado no painel que sai leva a troca embora.
  x = novo(8, [2, 3]); comeca(x, 'escala', [1, 4, 5, 6]); x.faz(2, 'olho', { quem: 1 }); tira(x, 2); assert.deepEqual(T(x).trocas, {});
  // Na conversa: era o voto que faltava.
  x = fala(novo()); for (const i of [1, 2, 3]) x.faz(i, 'pronto', { n: 1 }); assert.equal(x.S.tela, 'discussao'); tira(x, 6); assert.equal(x.S.tela, 'escolha');
  // Quem apertou sai.
  x = fala(novo()); x.faz(4, 'apertar'); tira(x, 4); assert.equal(x.S.tela, 'discussao');
  // Na votação: acusado sai, acusador ganha o botão de volta. Eleitor sai, a conta fecha.
  x = fala(novo()); x.faz(1, 'apertar'); x.faz(1, 'acusar', { quem: [3] }); tira(x, 3); assert.equal(x.S.tela, 'discussao'); assert.deepEqual(x.S.d.usou, []); assert.match(x.ve(0).d.aviso, /cancelada/);
  x = fala(novo()); x.faz(4, 'apertar'); x.faz(4, 'acusar', { quem: [3] }); tira(x, 4); assert.equal(x.S.tela, 'discussao');
  x = fala(novo()); x.faz(1, 'apertar'); x.faz(1, 'acusar', { quem: [2] }); for (const i of [3, 4, 5]) x.faz(i, 'votar', { sim: true, passo: x.S.d.passo }); tira(x, 6); assert.equal(x.S.tela, 'veredito'); assert.ok(x.S.d.acus.passou); tira(x, 2); x.zera(); assert.equal(x.S.d.vence, 'gente'); assert.equal(x.S.d.porque, 'comporta');
  // Com dois a bordo, um alienígena de fora da acusação sai: o número mudou, a acusação cai.
  x = novo(8, [2, 3]); rodada(x, 'escala', [1, 2, 3, 4]); x.faz(1, 'apertar'); x.faz(1, 'acusar', { quem: [2, 5] }); tira(x, 3); assert.equal(x.S.tela, 'discussao'); assert.deepEqual(x.S.d.usou, []);
});
test('Seguir repetido acaba, em qualquer tamanho, mesmo com o relógio parado', () => {
  for (const n of [4, 10]) { const x = sala('botao', n); x.faz(1, 'comecar'); let i = 0; while (x.S.tela !== 'fim' && i++ < 500) { segredo(x); JSON.stringify(x.S); x.faz(1, 'seguir'); } assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.testes.length, TETO); }
});
test('partidas ao acaso: nada trava, o geral nunca cresce e o que vai para o celular é leve', () => {
  const sorte = l => l[Math.random() * l.length | 0];
  for (let p = 0; p < 60; p++) {
    const n = 4 + p % 7, x = sala('botao', n, { relogio: 6 }); x.faz(1, 'comecar'); let geral = 360000, i = 0;
    while (x.S.tela !== 'fim' && x.S.tela !== 'lobby' && i++ < 1500) {
      const S = x.S, d = S.d, l = gente(x), q = sorte(l), t = T(x), tenta = (a, m) => { try { x.faz(q, a, m); } catch (e) { if (e.constructor.name !== 'Recusa') throw e; } };
      const r = Math.random(); if (r < .004 && l.length > 4) x.faz(1, 'tirar', { id: sorte(l.filter(i => i !== 1)) });
      else tenta(...sorte({ papeis: [['vi']], escolha: [['testar', { tipo: sorte(TIPOS), quem: l.slice(0, cabem(l.length)) }], ['sortear', { passo: d.passo }], ['apertar']], preparo: [['olho', { quem: sorte(t?.quem ?? l) }]], testar: [['responder', { n: t?.n, x: VALE[t?.tipo]?.(q) }]], discussao: [['pronto', { n: t?.n }], ['pronto', { n: t?.n }], ['apertar']], acusar: [['acusar', { quem: l.filter(i => i !== q).slice(0, d.k) }]], votar: [['votar', { sim: r > .1, passo: d.passo }]], veredito: [['continuar', { passo: d.passo }]] }[S.tela]));
      x.passa(Math.random() * 4); segredo(x); if (x.S.tela !== 'fim' && x.S.tela !== 'lobby') { const v = x.ve(0), f = v.d.falta ?? falta(x); assert.ok(f <= geral + 1000, `${f} > ${geral}`); geral = f; assert.ok(x.S.fimEm); }
    }
    assert.ok(i < 1500, 'travou em ' + x.S.tela); assert.ok(['gente', 'aliens'].includes(x.S.d.vence));
  }
});
