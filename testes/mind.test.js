import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { entrar } from '../nucleo.js';
// Nestes testes a pessoa i tem id i e aparelho d<i>.
const d = x => x.S.d, r = n => Math.floor(Math.random() * n), um = l => l[r(l.length)];
const comeca = n => { const x = sala('mind', n); x.faz(1, 'comecar'); return x; };
const prontos = x => { for (const i of [...d(x).ordem]) if (x.S.tela === 'concentra' && !d(x).prontos.includes(i)) x.faz(i, 'pronto', { k: d(x).k }); };
const valendo = x => { prontos(x); assert.equal(x.S.tela, 'contagem'); x.zera(); assert.equal(x.S.tela, 'jogo'); };
const poe = (x, maos) => maos.forEach((m, i) => { d(x).mao[i + 1] = [...m]; });
const baixa = (x, i, extra = {}) => x.faz(i, 'baixar', { n: d(x).mao[i][0], k: d(x).k, tela: '', ...extra });
const com = d => d.ordem.filter(i => d.mao[i].length), menor = d => com(d).sort((a, b) => d.mao[a][0] - d.mao[b][0])[0];
const nega = (f, re, cod) => assert.throws(f, e => e.constructor.name === 'Recusa' && (!re || re.test(e.message)) && e.cod === cod);
const jogo = (n, maos) => { const x = comeca(n); valendo(x); if (maos) poe(x, maos); return x; };

const PUB = ['fase', 'fases', 'vidas', 'estrelas', 'topo', 'quem', 'k', 'prontos', 'sim', 'ev', 'premio', 'venceu', 'quantas'].sort();
const EV = { fase: 'o', carta: 'o j n auto', erro: 'o j n menores', estrela: 'o cartas', pausa: 'o j', nao: 'o j', saiu: 'o nome' };
function segredo(x, publicos) {
  const D = d(x);
  for (const k of publicos) assert.deepEqual(Object.keys(x.ve(k).d).sort(), PUB);
  for (const i of D.ordem) { const v = x.ve(i).d; assert.deepEqual(Object.keys(v).sort(), [...PUB, 'minha'].sort()); assert.deepEqual(v.minha, D.mao[i]); assert.deepEqual(v.quantas, D.ordem.map(q => [q, D.mao[q].length])); }
  assert.deepEqual(Object.keys(D.ev).join(' '), EV[D.ev.o]);
  // O que a mesa mostra já não está em mão nenhuma.
  const naMao = Object.values(D.mao).flat(), vistas = [D.topo, ...(D.ev.menores ?? D.ev.cartas ?? []).map(c => c[1])]; assert.ok(vistas.every(n => !naMao.includes(n)));
}

test('fases, vidas, estrelas e cartas por número de pessoas', () => {
  for (const [n, fases, vidas] of [[2, 12, 2], [3, 10, 3], [4, 8, 4], [5, 7, 5], [6, 6, 5], [7, 5, 5], [8, 5, 5]]) {
    const x = comeca(n), D = d(x); assert.deepEqual([D.fases, D.vidas, D.estrelas, D.fase, x.S.tela], [fases, vidas, 1, 1, 'concentra']); assert.ok(n * fases <= 100);
    assert.equal(new Set(Object.values(D.mao).flat()).size, n); assert.equal(x.S.fimEm, null);
  }
  nega(() => comeca(9), /até 8/); nega(() => comeca(1), /pelo menos 2/);
});
test('partida perfeita: todas as fases, prêmios e tetos', () => {
  for (let n = 2; n <= 8; n++) {
    const x = comeca(n), D = d(x), ini = D.vidas, premios = {};
    while (x.S.tela !== 'fim') {
      if (x.S.tela === 'passou') { if (D.premio) premios[D.fase] = D.premio; const f = D.fase; x.faz(1 + f % n, 'proxima', { k: D.k }); assert.equal(D.fase, f + 1); continue; }
      const l = Object.values(D.mao).flat(); assert.equal(l.length, n * D.fase); assert.equal(new Set(l).size, l.length); assert.ok(l.every(c => c >= 1 && c <= 100)); assert.ok(Object.values(D.mao).every(m => m.every((c, i) => !i || c > m[i - 1])));
      valendo(x); while (x.S.tela === 'jogo') baixa(x, menor(D));
    }
    assert.equal(D.venceu, true); assert.equal(D.fase, D.fases); assert.equal(D.vidas, Math.min(5, ini + (D.fases > 3) + (D.fases > 6) + (D.fases > 9))); assert.equal(D.estrelas, Math.min(3, 2 + (D.fases > 5) + (D.fases > 8)));
    if (n === 2) assert.deepEqual(premios, { 2: 'estrela', 3: 'vida', 5: 'estrela', 6: 'vida', 9: 'vida' }); // a da fase 8 passaria do teto de 3
    assert.ok(x.S.jog.every(j => j.pontos === 0));
  }
});
test('erro: uma vida só, todas as menores saem, diz quem e quais, e todos se concentram de novo', () => {
  const x = jogo(3, [[40, 60], [12, 35, 70], [38, 90]]); baixa(x, 1); const D = d(x);
  assert.equal(D.vidas, 2); assert.equal(x.S.tela, 'concentra'); assert.deepEqual(D.ev, { o: 'erro', j: 1, n: 40, menores: [[2, 12], [2, 35], [3, 38]] }); assert.deepEqual(D.mao, { 1: [60], 2: [70], 3: [90] }); assert.equal(D.topo, 40); assert.equal(D.fase, 1); assert.deepEqual(D.prontos, []);
  assert.deepEqual(x.ve(0).d.ev, D.ev); valendo(x); baixa(x, 1); baixa(x, 2); baixa(x, 3); assert.equal(x.S.tela, 'passou'); assert.equal(D.vidas, 2);
});
test('erro que esvazia as mãos completa a fase e continua explicado; na última vida, acaba', () => {
  const x = jogo(2, [[40], [12]]); baixa(x, 1); assert.equal(x.S.tela, 'passou'); assert.equal(d(x).ev.o, 'erro'); assert.equal(d(x).vidas, 1);
  x.faz(2, 'proxima', { k: d(x).k }); valendo(x); poe(x, [[50, 51], [1, 99]]); baixa(x, 1); assert.equal(x.S.tela, 'fim'); assert.equal(d(x).venceu, false); assert.equal(d(x).vidas, 0); assert.equal(d(x).ev.o, 'erro'); assert.equal(x.S.fimEm, null); segredo(x, [0]);
  // Erro na última carta da última fase, com vida sobrando: venceu.
  const y = jogo(2); d(y).fase = 12; poe(y, [[40], [12]]); baixa(y, 1); assert.equal(y.S.tela, 'fim'); assert.equal(d(y).venceu, true);
});
test('estrela: só com todos de acordo; cada um perde a menor; quem não tem carta também vota', () => {
  const x = jogo(3, [[10, 20], [], [5]]), D = d(x); x.faz(2, 'estrela', { k: D.k }); assert.equal(x.S.tela, 'votacao'); const k = D.k;
  nega(() => baixa(x, 3), /parou antes do seu toque.*5 continua/); nega(() => x.faz(1, 'votar', { sim: 'sim', k }), /sim ou não/); nega(() => x.faz(2, 'votar', { sim: true, k }), null, 'passou');
  x.faz(1, 'votar', { sim: true, k }); assert.equal(D.estrelas, 1); assert.deepEqual(D.mao[1], [10, 20]); x.faz(3, 'votar', { sim: true, k });
  assert.equal(D.estrelas, 0); assert.deepEqual(D.ev, { o: 'estrela', cartas: [[1, 10], [3, 5]] }); assert.deepEqual(D.mao, { 1: [20], 2: [], 3: [] }); assert.equal(x.S.tela, 'concentra'); assert.equal(D.vidas, 3); assert.equal(D.topo, 0);
  valendo(x); nega(() => x.faz(1, 'estrela', { k: D.k }), /não tem mais/);
  const y = jogo(2, [[10], [20]]); y.faz(1, 'estrela', { k: d(y).k }); y.faz(2, 'votar', { sim: false, k: d(y).k }); assert.equal(y.S.tela, 'contagem'); assert.equal(d(y).estrelas, 1); assert.deepEqual(d(y).ev, { o: 'nao', j: 2 }); assert.deepEqual(d(y).mao, { 1: [10], 2: [20] });
  y.zera(); y.faz(1, 'estrela', { k: d(y).k }); y.faz(2, 'votar', { sim: true, k: d(y).k }); assert.equal(y.S.tela, 'passou'); assert.equal(d(y).ev.o, 'estrela');
});
test('quase juntos: vale quem chegou primeiro, e o segundo é recusado sem castigo', () => {
  // Os dois viram a pilha vazia. A carta do segundo é maior e continuaria certa, mas ele decide de novo.
  let x = jogo(3, [[10, 50], [30], [80]]), D = d(x), k = D.k; x.faz(1, 'baixar', { n: 10, k, tela: '' }); const antes = JSON.stringify(D);
  nega(() => x.faz(2, 'baixar', { n: 30, k, tela: '' }), /Pessoa 1 baixou o 10 antes do seu toque\. O 30 continua com você/); assert.equal(JSON.stringify(D), antes);
  // Toque duplo de quem baixou: a carta seguinte não vai junto, e nada aparece na tela.
  nega(() => x.faz(1, 'baixar', { n: 10, k, tela: '' }), null, 'passou'); nega(() => x.faz(1, 'baixar', { n: 50, k, tela: '' }), /antes do seu toque/); assert.equal(JSON.stringify(D), antes);
  x.faz(2, 'baixar', { n: 30, k: D.k, tela: '' }); assert.equal(D.topo, 30);
  // O segundo tinha a menor: o erro já aconteceu, só uma vida, e a frase diz que a carta saiu.
  x = jogo(3, [[40, 60], [12, 70], [80]]); D = d(x); k = D.k; x.faz(1, 'baixar', { n: 40, k, tela: '' }); nega(() => x.faz(2, 'baixar', { n: 12, k, tela: '' }), /Pessoa 1 baixou o 40 antes do seu toque\. O seu 12 era menor e saiu/); assert.equal(D.vidas, 2);
  // Quem não tinha menor também estava com o dedo no ar: o erro parou a mesa.
  nega(() => x.faz(3, 'baixar', { n: 80, k, tela: '' }), /parou antes do seu toque\. O 80 continua/); assert.deepEqual(D.mao, { 1: [60], 2: [70], 3: [80] }); nega(() => x.faz(1, 'baixar', { n: 40, k, tela: '' }), null, 'passou');
  // Pausa no meio do caminho.
  valendo(x); k = D.k; x.faz(3, 'parar'); nega(() => x.faz(1, 'baixar', { n: 60, k, tela: '' }), /parou antes/); valendo(x); nega(() => x.faz(1, 'baixar', { n: 60, k, tela: '' }), /parou antes/); baixa(x, 1); assert.equal(D.topo, 60);
  // A estrela proposta sobre uma mesa que mudou não abre votação.
  nega(() => x.faz(2, 'estrela', { k }), /mudou antes/); assert.equal(x.S.tela, 'jogo');
});
test('só a própria menor carta, e nada de dado estranho', () => {
  const x = jogo(2, [[10, 50], [30]]), D = d(x), k = D.k, antes = JSON.stringify(D);
  nega(() => x.faz(1, 'baixar', { n: 50, k }), /menor carta/); nega(() => x.faz(1, 'baixar', { n: 30, k }), /menor carta/);
  for (const m of [{}, { n: '10', k }, { n: 10 }, { n: 10, k: null }, { n: [10], k }, { n: 1.5, k }]) nega(() => x.faz(1, 'baixar', m), /Toque na sua carta/);
  assert.equal(JSON.stringify(D), antes); baixa(x, 1); baixa(x, 2); nega(() => x.faz(2, 'baixar', { n: 30, k: D.k }), /mais cartas/);
});
test('concentração: só começa com todos, toque repetido ou velho não conta, pausa de qualquer um', () => {
  const x = comeca(3), D = d(x); nega(() => baixa(x, 1), /parou|continua/); nega(() => x.faz(1, 'parar'), /já está parado/); nega(() => x.faz(1, 'estrela', { k: D.k }), /durante a fase/); nega(() => x.faz(1, 'proxima', { k: D.k })); nega(() => x.faz(1, 'votar', { sim: true, k: D.k }));
  x.faz(1, 'pronto', { k: D.k }); nega(() => x.faz(1, 'pronto', { k: D.k }), null, 'passou'); nega(() => x.faz(2, 'pronto', { k: D.k - 1 }), null, 'passou'); x.faz(2, 'pronto', { k: D.k }); assert.equal(x.S.tela, 'concentra'); assert.deepEqual(x.ve(0).d.prontos, [1, 2]); x.faz(3, 'pronto', { k: D.k });
  assert.equal(x.S.tela, 'contagem'); nega(() => baixa(x, menor(D)), /continua com você/); x.passa(1); assert.equal(x.S.tela, 'contagem'); x.faz(2, 'parar'); assert.equal(x.S.tela, 'concentra'); assert.equal(x.S.fimEm, null); assert.deepEqual(D.ev, { o: 'pausa', j: 2 }); assert.deepEqual(D.prontos, []);
  valendo(x); x.faz(3, 'parar'); assert.equal(x.S.tela, 'concentra'); nega(() => x.faz(1, 'pronto', { k: D.k, tela: 'jogo' }), null, 'passou');
});
test('seguir sem esperar: estrela sem todos não vale, e a menor carta da mesa desce sozinha', () => {
  const x = jogo(3, [[40], [12], [30]]), D = d(x); x.faz(1, 'estrela', { k: D.k }); x.faz(1, 'seguir'); assert.equal(x.S.tela, 'contagem'); assert.equal(D.estrelas, 1); x.faz(1, 'seguir');
  for (const [n, j] of [[12, 2], [30, 3], [40, 1]]) { x.faz(1, 'seguir'); assert.deepEqual(D.ev, { o: 'carta', j, n, auto: true }); } assert.equal(x.S.tela, 'passou'); assert.equal(D.vidas, 3);
});
test('alguém sai em cada etapa', () => {
  let x = comeca(3); x.faz(1, 'pronto', { k: d(x).k }); x.faz(2, 'pronto', { k: d(x).k }); x.faz(1, 'tirar', { id: 3 }); assert.equal(x.S.tela, 'contagem'); assert.deepEqual(d(x).ordem, [1, 2]); segredo(x, [0]);
  x = comeca(3); x.faz(1, 'pronto', { k: d(x).k }); x.faz(1, 'tirar', { id: 3 }); assert.equal(x.S.tela, 'concentra'); valendo(x);
  x = jogo(3, [[40], [12], [30]]); x.faz(1, 'tirar', { id: 2 }); assert.equal(x.S.tela, 'concentra'); assert.deepEqual(d(x).ev, { o: 'saiu', nome: 'Pessoa 2' }); valendo(x); baixa(x, 3); baixa(x, 1); assert.equal(x.S.tela, 'passou'); assert.equal(d(x).vidas, 3);
  x = jogo(3, [[], [12], []]); x.faz(1, 'tirar', { id: 2 }); assert.equal(x.S.tela, 'passou'); x.faz(1, 'proxima', { k: d(x).k }); assert.equal(d(x).fase, 2);
  x = jogo(3, [[40], [12], [30]]); x.faz(1, 'estrela', { k: d(x).k }); x.faz(2, 'votar', { sim: true, k: d(x).k }); x.faz(1, 'tirar', { id: 3 }); assert.equal(x.S.tela, 'concentra'); assert.equal(d(x).estrelas, 1); assert.deepEqual(d(x).sim, []);
  x = jogo(3, [[40], [12], [30]]); baixa(x, 2); baixa(x, 3); baixa(x, 1); x.faz(1, 'tirar', { id: 3 }); assert.equal(x.S.tela, 'passou'); x.faz(2, 'proxima', { k: d(x).k }); assert.deepEqual(Object.keys(d(x).mao), ['1', '2']); segredo(x, [0]);
  x = comeca(3); prontos(x); x.faz(1, 'pausar'); x.faz(1, 'tirar', { id: 3 }); assert.equal(x.S.tela, 'concentra'); assert.equal(x.S.fimEm, null); if (x.S.resta) x.faz(1, 'retomar'); valendo(x);
  x = jogo(2); x.faz(1, 'tirar', { id: 2 }); assert.equal(x.S.tela, 'lobby');
});
test('600 partidas sorteadas: segredo em todas as etapas, limites, toques velhos, gente saindo, sempre acabam', () => {
  const fins = { venceu: 0, perdeu: 0, saiu: 0, velhos: 0 }, telas = new Set();
  for (let g = 0; g < 600; g++) {
    const n = 2 + g % 7, x = comeca(n), D = d(x); entrar(x.S, 'd99', 'Chegou depois'); let i = 0, velho = null; const pub = [0, 99];
    while (x.S.tela !== 'fim') {
      assert.ok(i++ < 3000, 'não acaba'); segredo(x, pub); telas.add(x.S.tela); assert.ok(D.vidas > 0 && D.vidas <= 5 && D.estrelas >= 0 && D.estrelas <= 3 && D.fase <= D.fases);
      nega(() => x.faz(99, 'baixar', { n: 1, k: D.k }), /próxima partida/);
      if (velho && r(3) === 0) { const a = JSON.stringify(x.S); assert.throws(() => x.faz(velho.i, 'baixar', velho.m)); assert.equal(JSON.stringify(x.S), a); fins.velhos++; velho = null; }
      if (D.ordem.length > 2 && r(150) === 0) { x.faz(1, 'tirar', { id: um(D.ordem.filter(q => q !== 1)) }); velho = null; fins.saiu++; continue; }
      if (r(40) === 0) { x.faz(1, 'seguir'); continue; }
      const T = x.S.tela;
      if (T === 'concentra') x.faz(um(D.ordem.filter(q => !D.prontos.includes(q))), 'pronto', { k: D.k });
      else if (T === 'contagem') r(20) ? x.zera() : x.faz(um(D.ordem), 'parar');
      else if (T === 'passou') x.faz(um(D.ordem), 'proxima', { k: D.k });
      else if (T === 'votacao') x.faz(um(D.ordem.filter(q => !D.sim.includes(q))), 'votar', { sim: r(8) > 0, k: D.k });
      else if (D.estrelas && r(25) === 0) x.faz(um(D.ordem), 'estrela', { k: D.k });
      else { const q = r(g % 3 ? 60 : 8) ? menor(D) : um(com(D)), o = um(com(D)); velho = { i: o, m: { n: D.mao[o][0], k: D.k, tela: '' } }; baixa(x, q); }
    }
    segredo(x, pub); telas.add('fim'); fins[D.venceu ? 'venceu' : 'perdeu']++; assert.equal(D.venceu, D.vidas > 0);
  }
  console.log(fins); assert.ok(Object.values(fins).every(Boolean)); assert.equal(telas.size, 6);
});
