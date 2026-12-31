import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { entrar } from '../nucleo.js';
// Nestes testes a pessoa i tem id i e aparelho d<i>.
const comeca = (n, cfg) => { const x = sala('camelo', n, cfg); x.faz(1, 'comecar'); return x; };
const d = x => x.S.d, vez = x => d(x).vez, r = n => Math.floor(Math.random() * n), um = l => l[r(l.length)];
const joga = (x, a, m = {}) => x.faz(vez(x), a, { k: d(x).n, ...m });
const din = (x, i) => x.S.jog.find(j => j.id === i).pontos;
const nega = (f, re) => assert.throws(f, e => e.constructor.name === 'Recusa' && (!re || re.test(e.message)));
const poe = (x, casas) => { d(x).pista = Array.from({ length: 18 }, (_, c) => casas[c] ?? []); };
// Rola com o dado combinado: que animal (5 e 6 são bodes) e quanto.
const rola = (x, b, n, a = 'rolar', quem = vez(x)) => {
  const D = d(x), f = [0, 1, 2, 3, 4].filter(q => !D.dados.some(y => y.b === q)); let l = []; const bode = D.bodes && !D.dados.some(y => y.b > 4);
  if (bode) l.push(b === 6 ? .9 : 0); const tam = f.length + (bode ? 1 : 0), i = b > 4 ? f.length : f.indexOf(b); assert.ok(i >= 0, 'dado já rolado'); l.push((i + .5) / tam, (n - .5) / 3);
  const guarda = Math.random; Math.random = () => l.shift(); try { a === 'rolar' ? x.faz(quem, 'rolar', { k: D.n }) : x.faz(1, 'seguir'); } finally { Math.random = guarda; } assert.equal(l.length, 0);
};
const PUB = ['bodes', 'pista', 'ordem', 'vez', 'k', 'etapa', 'porEtapa', 'dados', 'fichas', 'bil', 'placas', 'final', 'reg', 'fecha', 'acabou', 'lugar'];
const REG = { rolou: 'o j n dado b leva de para placa auto', etapa: 'o j b v', corrida: 'o j em', placa: 'o j casa lado', saiu: 'o nome' };
function segredo(x, gente, publicos) {
  const D = d(x), fim = x.S.tela === 'fim';
  for (const k of [...publicos, ...gente]) {
    const v = x.ve(k).d, eu = gente.includes(k), chaves = [...PUB, ...(fim ? ['res'] : []), ...(eu ? ['minhas'] : []), ...(eu && x.S.tela === 'corrida' && D.vez === k ? ['livres'] : [])];
    assert.deepEqual(Object.keys(v).sort(), chaves.sort()); assert.deepEqual(Object.keys(v.final), ['vence', 'perde']);
    for (const e of ['vence', 'perde']) { assert.deepEqual(v.final[e], D.final[e].map(y => y.j)); if (eu) assert.deepEqual(v.minhas[e], D.final[e].filter(y => y.j === k).map(y => y.b)); }
    for (const e of v.reg) assert.ok(Object.keys(e).every(c => REG[e.o].split(' ').includes(c)), JSON.stringify(e));
    if (v.fecha) for (const l of v.fecha.l) assert.deepEqual(Object.keys(l).sort(), ['bil', 'dados', 'j', 'perdoado', 'placa', 'soma', 'total']);
  }
}
function confere(x, gente) {
  const D = d(x); assert.equal(D.pista.length, 18); assert.deepEqual(D.pista.flat().sort(), D.bodes ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4]);
  assert.deepEqual([...D.ordem].sort(), [...gente].sort()); assert.ok(x.S.jog.every(j => Number.isInteger(j.pontos) && j.pontos >= 0)); JSON.stringify(x.S);
  if (x.S.tela !== 'fim') assert.ok(gente.includes(D.vez));
  if (x.S.tela === 'corrida') {
    assert.ok(D.dados.length < 5 && !D.pista[0].length && !D.pista[17].length); assert.equal(new Set(D.dados.map(y => Math.min(y.b, 5))).size, D.dados.length);
    for (let b = 0; b < 5; b++) assert.deepEqual([...D.fichas[b], ...Object.values(D.bil).flat().filter(y => y[0] === b).map(y => y[1])].sort(), D.bodes ? [2, 2, 3, 5] : [2, 3, 5]);
    for (const p of D.placas) { assert.ok(gente.includes(p.j) && p.casa > 1 && p.casa < 17 && !D.pista[p.casa].length); assert.ok(D.placas.every(q => q === p || q.j !== p.j && Math.abs(q.casa - p.casa) > 1)); }
  }
  const l = [...D.final.vence, ...D.final.perde].map(y => y.j + '-' + y.b); assert.equal(new Set(l).size, l.length);
}
// O dinheiro refeito por fora, pela regra escrita, a cada jogada.
function esperado(antes, x, D0, tela0) {
  const D = d(x), e = { ...antes }, u = D.reg.at(-1);
  if (tela0 === 'corrida' && u.o === 'rolou') {
    e[u.j]++; if (u.placa) e[u.placa.j]++;
    if (x.S.tela === 'etapa') { const o = []; for (let c = 17; c >= 0; c--) for (const b of [...D.pista[c]].reverse()) if (b < 5) o.push(b); for (const i of D0.ordem) e[i] = Math.max(0, e[i] + D0.bil[i].reduce((s, [b, v]) => s + (b === o[0] ? v : b === o[1] ? 1 : -1), 0)); }
  }
  if (x.S.tela === 'fim') { const o = D.res.ordem, g = {}; for (const [k, alvo] of [['vence', o[0]], ['perde', o[4]]]) { const pr = [8, 5, 3, 2]; for (const y of D0.final[k]) g[y.j] = (g[y.j] ?? 0) + (y.b === alvo ? pr.shift() ?? 1 : -1); } for (const i in g) e[i] = Math.max(0, e[i] + g[i]); }
  return e;
}
function sorteada(x) {
  const D = d(x), eu = vez(x), op = ['rolar', 'rolar'], b = [0, 1, 2, 3, 4].filter(q => D.fichas[q].length), c = [0, 1, 2, 3, 4].filter(q => ![...D.final.vence, ...D.final.perde].some(y => y.j === eu && y.b === q)), l = x.ve(eu).d.livres;
  if (b.length) op.push('etapa', 'etapa'); if (c.length) op.push('corrida'); if (l.length) op.push('placa');
  const a = um(op); joga(x, a, { rolar: {}, etapa: { b: um(b) }, corrida: { b: um(c), em: um(['vence', 'perde']) }, placa: { casa: um(l), lado: um([1, -1]) } }[a]);
}

test('começo: três moedas, camelos nas casas 1 a 3, bodes no fim da pista só na opção', () => {
  for (let g = 0; g < 200; g++) for (const edicao of ['cinco', 'bodes']) {
    const x = comeca(3 + g % 6, { edicao }), D = d(x); assert.equal(x.S.tela, 'corrida'); assert.ok(x.S.jog.every(j => j.pontos === 3)); assert.equal(D.pista.slice(1, 4).flat().length, 5); assert.equal(D.pista.slice(14, 17).flat().length, edicao === 'bodes' ? 2 : 0);
    assert.deepEqual(D.fichas[0], edicao === 'bodes' ? [5, 3, 2, 2] : [5, 3, 2]); assert.ok(x.S.fimEm);
  }
  assert.equal(comeca(3, { tempo: 0 }).S.fimEm, null);
});
test('800 partidas sorteadas: pilhas, dinheiro e segredo a cada jogada, com gente saindo; sempre acabam', () => {
  const conta = { saiu: 0, placa: 0, tras: 0, pilha5: 0, perdao: 0, jogadas: 0, etapas: 0, max: 0 };
  for (let g = 0; g < 800; g++) {
    const n = 3 + g % 6, x = comeca(n, { edicao: g % 2 ? 'bodes' : 'cinco' }); let gente = Array.from({ length: n }, (_, i) => i + 1), i = 0; entrar(x.S, 'd99', 'Chegou depois');
    const olha = () => { confere(x, gente); if (g % 4 < 2 || x.S.tela !== 'corrida') segredo(x, gente, [0, 99]); };
    if (g % 8 === 1) { const D = d(x); D.pista = D.pista.map(l => l.filter(b => b < 5)); D.pista[3].push(6); D.pista[5].push(5); } // bodes já perto da largada
    olha();
    while (x.S.tela !== 'fim') {
      assert.ok(i++ < 1500, 'não acaba'); const D = d(x), tela = x.S.tela;
      if (gente.length > 3 && r(60) === 0) { const s = um(gente.filter(k => k !== 1)), antes = x.S.jog.filter(j => j.id !== s).map(j => j.pontos); x.faz(1, 'tirar', { id: s }); gente = gente.filter(k => k !== s); conta.saiu++; assert.deepEqual(x.S.jog.map(j => j.pontos), antes); assert.equal(x.S.tela, tela); olha(); continue; }
      const antes = Object.fromEntries(gente.map(k => [k, din(x, k)])), D0 = structuredClone(D), pilhas = D.pista.map(l => [...l]);
      if (tela === 'etapa') { um([() => x.faz(um(gente), 'continuar'), () => x.faz(1, 'seguir')])(); conta.etapas++; } else if (r(15)) sorteada(x); else x.faz(1, 'seguir');
      assert.deepEqual(Object.fromEntries(gente.map(k => [k, din(x, k)])), esperado(antes, x, D0, tela)); olha(); const u = d(x).reg.at(-1);
      if (tela === 'corrida' && u.o === 'rolou') { // a pilha inteira andou junto, na mesma ordem, e o resto não se mexeu
        const p = pilhas[u.de], q = p.slice(p.indexOf(u.b)), fica = pilhas.map((l, c) => c === u.de ? p.slice(0, p.indexOf(u.b)) : l); assert.deepEqual([u.b, ...u.leva], q);
        fica[u.para] = u.placa?.lado === -1 ? [...q, ...fica[u.para]] : [...fica[u.para], ...q]; assert.deepEqual(d(x).pista, fica);
        const rumo = u.b > 4 ? -1 : 1; assert.equal(u.para, Math.max(0, Math.min(17, u.de + rumo * u.n)) + (u.placa ? u.placa.lado * rumo : 0)); if (u.placa) conta.placa++; if (u.para === 0) conta.tras++;
      } else if (tela === 'corrida') assert.deepEqual(d(x).pista, pilhas);
      if (d(x).pista.some(l => l.length >= 5)) conta.pilha5++; if (d(x).fecha?.l.some(l => l.perdoado)) conta.perdao++;
    }
    conta.jogadas += i; conta.max = Math.max(conta.max, i);
  }
  console.log(conta); for (const k of ['saiu', 'placa', 'tras', 'pilha5', 'perdao']) assert.ok(conta[k], k);
});
test('subir, carregar, e quem está em cima está na frente', () => {
  const x = comeca(3); poe(x, { 1: [0, 1, 2], 3: [3], 4: [4] }); rola(x, 1, 2); assert.deepEqual(d(x).pista[1], [0]); assert.deepEqual(d(x).pista[3], [3, 1, 2]); assert.deepEqual(x.ve(0).d.lugar, [4, 2, 1, 3, 0]);
  rola(x, 0, 2); assert.deepEqual(d(x).pista[3], [3, 1, 2, 0]); rola(x, 3, 1); assert.deepEqual(d(x).pista[4], [4, 3, 1, 2, 0]); assert.deepEqual(x.ve(1).d.lugar, [0, 2, 1, 3, 4]);
});
test('placa: avança por cima, volta por baixo, paga o dono e respeita as distâncias', () => {
  const x = comeca(3), a = vez(x); poe(x, { 1: [0, 1], 3: [2], 5: [3, 4] }); joga(x, 'placa', { casa: 4, lado: -1 }); const b = vez(x);
  for (const casa of [1, 3, 4, 5, 0, 17, 18, -1, 2.5, '7', null]) nega(() => joga(x, 'placa', { casa, lado: 1 })); for (const lado of [0, 2, '1', undefined]) nega(() => joga(x, 'placa', { casa: 8, lado }));
  joga(x, 'placa', { casa: 6, lado: 1 }); assert.equal(din(x, a), 3); const c = vez(x);
  rola(x, 0, 3); assert.deepEqual(d(x).pista[3], [0, 1, 2]); assert.equal(din(x, a), 4); assert.equal(din(x, c), 4);
  // Voltar para a própria casa: entra por baixo de quem ficou.
  assert.equal(vez(x), a); rola(x, 1, 1); assert.deepEqual(d(x).pista[3], [1, 2, 0]); assert.equal(din(x, a), 6);
  rola(x, 3, 1); assert.deepEqual(d(x).pista[7], [3, 4]); assert.equal(din(x, b), 5); assert.equal(x.ve(b).d.reg.at(-1).placa.casa, 6);
  assert.equal(vez(x), c); nega(() => joga(x, 'placa', { casa: 6, lado: -1 })); joga(x, 'placa', { casa: 9, lado: 1 }); nega(() => joga(x, 'placa', { casa: 4, lado: 1 })); joga(x, 'placa', { casa: 11, lado: 1 });
  // A própria placa não atrapalha a si mesma: pode ir para a casa ao lado, mas não virar no lugar.
  joga(x, 'placa', { casa: 5, lado: 1 }); assert.deepEqual(d(x).placas.map(p => p.casa), [9, 11, 5]);
});
test('bodes: contramão, dado pela cor, quem carrega anda, quem está em cima anda, e a placa ao contrário', () => {
  let x = comeca(3, { edicao: 'bodes' }); poe(x, { 1: [0, 1, 2], 8: [3], 10: [4], 14: [5], 16: [6] }); rola(x, 6, 2); assert.deepEqual(d(x).pista[14], [5, 6]);
  x = comeca(3, { edicao: 'bodes' }); poe(x, { 1: [0, 1, 2], 8: [3, 4], 14: [5, 6] }); rola(x, 5, 2); assert.deepEqual(d(x).pista[14], [5]); assert.deepEqual(d(x).pista[12], [6]); // o de cima
  x = comeca(3, { edicao: 'bodes' }); poe(x, { 1: [0, 1, 2], 8: [3], 9: [5, 4], 14: [6] }); rola(x, 6, 1); assert.deepEqual(d(x).pista[8], [3, 5, 4]); assert.deepEqual(x.ve(0).d.lugar.slice(0, 2), [4, 3]); // o que carrega
  x = comeca(3, { edicao: 'bodes' }); poe(x, { 1: [0, 1], 9: [5, 4, 6, 3], 12: [2] }); rola(x, 5, 1); assert.deepEqual(d(x).pista[8], [5, 4, 6, 3]); // os dois carregam: vale a cor
  x = comeca(3, { edicao: 'bodes' }); poe(x, { 1: [0, 1, 2], 2: [3], 8: [4], 12: [5], 15: [6] }); const a = vez(x); joga(x, 'placa', { casa: 10, lado: 1 }); joga(x, 'placa', { casa: 14, lado: -1 }); rola(x, 5, 2); assert.deepEqual(d(x).pista[9], [5]); assert.equal(din(x, a), 4);
  x = comeca(3, { edicao: 'bodes' }); poe(x, { 1: [0, 1, 2], 2: [3], 8: [4], 12: [5], 15: [6] }); joga(x, 'placa', { casa: 14, lado: -1 }); rola(x, 6, 1); assert.deepEqual(d(x).pista[15], [6]);
  // Bode que sai pela largada acaba a corrida, e quem ele leva é o último.
  x = comeca(3, { edicao: 'bodes' }); poe(x, { 1: [0, 5, 1], 5: [2, 3, 4], 9: [6] }); rola(x, 5, 3); assert.equal(x.S.tela, 'etapa'); assert.deepEqual(d(x).pista[0], [5, 1]); assert.deepEqual(x.ve(0).d.lugar, [4, 3, 2, 0, 1]); x.faz(2, 'continuar'); assert.equal(x.S.tela, 'fim');
  for (const b of [5, 6]) nega(() => joga(comeca(3, { edicao: 'bodes' }), 'etapa', { b }));
});
test('etapa: 5, 3 e 2 para o primeiro, 1 para o segundo, menos 1 para o resto, e a conta fecha', () => {
  const x = comeca(3, { tempo: 0 }), [a, b, c] = d(x).ordem; poe(x, { 1: [0], 2: [1], 3: [2], 8: [3], 12: [4] });
  joga(x, 'etapa', { b: 4 }); joga(x, 'etapa', { b: 4 }); joga(x, 'etapa', { b: 4 }); nega(() => joga(x, 'etapa', { b: 4 }), /acabaram/); joga(x, 'etapa', { b: 3 }); joga(x, 'etapa', { b: 0 }); joga(x, 'etapa', { b: 4 - 3 });
  assert.deepEqual(d(x).bil, { [a]: [[4, 5], [3, 5]], [b]: [[4, 3], [0, 5]], [c]: [[4, 2], [1, 5]] }); for (const k of [a, b, c]) assert.equal(din(x, k), 3);
  for (const q of [0, 1, 2, 3, 4]) { assert.equal(x.S.tela, 'corrida'); rola(x, q, 1); }
  assert.equal(x.S.tela, 'etapa'); assert.deepEqual([a, b, c].map(k => din(x, k)), [3 + 5 + 1 + 2, 3 + 3 - 1 + 2, 3 + 2 - 1 + 1]);
  const f = x.ve(0).d.fecha.l[0]; assert.deepEqual(f, { j: a, bil: [{ b: 4, g: 5 }, { b: 3, g: 1 }], dados: 2, placa: 0, soma: 8, perdoado: 0, total: 11 });
  assert.equal(vez(x), c); x.faz(c, 'continuar'); assert.equal(x.S.tela, 'corrida'); assert.equal(vez(x), c); assert.equal(d(x).etapa, 2); assert.deepEqual(d(x).fichas[4], [5, 3, 2]); assert.deepEqual(d(x).bil[a], []); assert.equal(d(x).dados.length, 0);
  // Ninguém fica devendo.
  x.S.jog.forEach(j => { j.pontos = 0; }); poe(x, { 1: [0], 5: [1], 6: [2], 8: [3], 12: [4] }); joga(x, 'etapa', { b: 0 }); joga(x, 'etapa', { b: 0 }); joga(x, 'etapa', { b: 0 }); for (const q of [0, 1, 2, 3, 4]) rola(x, q, 1);
  assert.deepEqual([c, a, b].map(k => din(x, k)), [1, 1, 0]); assert.equal(x.ve(0).d.fecha.l.find(l => l.j === b).perdoado, 0);
});
test('corrida toda: secreta até o fim, paga por ordem de aposta, cada camelo uma vez por pessoa', () => {
  const x = comeca(7, { tempo: 0 }), o = d(x).ordem; poe(x, { 1: [0], 5: [1, 2], 6: [3], 15: [4] });
  joga(x, 'corrida', { b: 3, em: 'vence' }); for (let i = 1; i < 7; i++) joga(x, 'corrida', { b: 4, em: 'vence' }); nega(() => joga(x, 'corrida', { b: 3, em: 'perde' }), /já apostou/); joga(x, 'corrida', { b: 0, em: 'perde' }); 
  for (const m of [{ b: 1 }, { b: 5, em: 'vence' }, { b: '1', em: 'vence' }, { em: 'perde' }, { b: 1, em: 'constructor' }]) nega(() => joga(x, 'corrida', m));
  assert.deepEqual(x.ve(0).d.final, { vence: o, perde: [o[0]] }); assert.deepEqual(x.ve(o[0]).d.minhas, { vence: [3], perde: [0] }); assert.deepEqual(x.ve(o[1]).d.minhas, { vence: [4], perde: [] });
  rola(x, 4, 3); assert.equal(x.S.tela, 'etapa'); assert.equal(d(x).acabou, true); segredo(x, o, [0]); x.faz(1, 'continuar'); assert.equal(x.S.tela, 'fim');
  assert.deepEqual(o.map(k => din(x, k)), [3 - 1 + 8, 3 + 8 + 1, 8, 6, 5, 4, 4]); assert.deepEqual(x.ve(0).d.res.vence.map(y => y.g), [-1, 8, 5, 3, 2, 1, 1]); nega(() => x.faz(1, 'continuar'));
});
test('cruzar em pilha: vence quem está em cima, mesmo empurrado pela placa', () => {
  const x = comeca(3); poe(x, { 1: [0], 14: [1, 2, 3], 5: [4] }); joga(x, 'placa', { casa: 16, lado: 1 }); rola(x, 1, 2); assert.deepEqual(d(x).pista[17], [1, 2, 3]); assert.equal(d(x).acabou, true); assert.deepEqual(x.ve(0).d.lugar, [3, 2, 1, 4, 0]);
});
test('tempo e seguir: rola o dado de quem está na vez', () => {
  const x = comeca(3, { tempo: 30 }), a = vez(x); x.passa(29); assert.equal(vez(x), a); x.passa(2); assert.notEqual(vez(x), a); assert.equal(din(x, a), 4); assert.equal(d(x).reg.at(-1).auto, true); assert.ok(x.S.fimEm);
  let i = 0; while (x.S.tela !== 'fim') { x.faz(1, 'seguir'); assert.ok(i++ < 200); }
});
test('tempo automático: 60 s por vez, 30 s com 6 ou mais, e volta a 60 se a mesa diminui', () => {
  for (let n = 3; n <= 8; n++) { const x = comeca(n), s = n >= 6 ? 30 : 60; assert.equal(x.S.fimEm - x.agora, s * 1000); x.passa(5); joga(x, 'etapa', { b: 0 }); assert.equal(x.S.fimEm - x.agora, s * 1000); }
  const x = comeca(6); x.faz(1, 'tirar', { id: d(x).ordem.find(k => k !== 1 && k !== vez(x)) }); joga(x, 'etapa', { b: 0 }); assert.equal(x.S.fimEm - x.agora, 60000); assert.equal(comeca(8, { tempo: 60 }).S.fimEm, 1e6 + 60000);
});
test('fora de hora, repetida ou estragada', () => {
  const x = comeca(3), a = vez(x), b = d(x).ordem[1], k = d(x).n; nega(() => x.faz(a, 'continuar'));
  for (const q of ['rolar', 'etapa', 'corrida', 'placa']) { nega(() => x.faz(b, q, { k, b: 1, em: 'vence', casa: 9, lado: 1 }), /vez/); nega(() => x.faz(a, q, { b: 1, em: 'vence', casa: 9, lado: 1 }), /andou/); }
  for (const q of [undefined, null, -1, 5, 1.5, '0', [0], {}]) nega(() => joga(x, 'etapa', { b: q })); assert.equal(d(x).n, k);
  joga(x, 'etapa', { b: 1 }); nega(() => x.faz(a, 'etapa', { k, b: 1 })); entrar(x.S, 'd9', 'Tarde'); nega(() => x.faz(9, 'rolar', { k: d(x).n }));
});
test('sair: na vez, com apostas e placa, e no fechamento', () => {
  let x; do x = comeca(4, { tempo: 30 }); while (vez(x) !== 3); poe(x, { 1: [0, 1, 2, 3, 4] }); let o = [...d(x).ordem];
  joga(x, 'etapa', { b: 0 }); joga(x, 'etapa', { b: 0 }); joga(x, 'placa', { casa: 5, lado: 1 }); rola(x, 1, 1); joga(x, 'corrida', { b: 2, em: 'perde' }); joga(x, 'rolar'); const i = o[1];
  x.passa(10); joga(x, 'placa', { casa: 12, lado: 1 }); joga(x, 'rolar'); assert.equal(vez(x), 3); const p = x.S.fimEm; x.passa(5); x.faz(1, 'tirar', { id: 3 });
  assert.equal(vez(x), i); assert.deepEqual(d(x).fichas[0], [5, 2]); assert.deepEqual(d(x).final.perde, []); assert.equal(x.S.fimEm, p + 5000); assert.equal(d(x).reg.at(-1).nome, 'Pessoa 3');
  while (x.S.tela === 'corrida') joga(x, 'rolar'); do x = comeca(4); while (d(x).ordem[1] !== 2); poe(x, { 1: [0, 1, 2, 3, 4] }); joga(x, 'etapa', { b: 0 }); joga(x, 'placa', { casa: 9, lado: 1 }); joga(x, 'etapa', { b: 1 }); joga(x, 'etapa', { b: 1 }); for (const b of [0, 1, 2, 3, 4]) rola(x, b, 1);
  assert.equal(x.S.tela, 'etapa'); assert.equal(vez(x), 2); x.faz(1, 'tirar', { id: 2 }); assert.equal(x.S.tela, 'etapa'); assert.equal(vez(x), d(x).ordem[1]); assert.equal(x.ve(1).d.fecha.l.length, 3); x.faz(1, 'continuar'); assert.equal(x.S.tela, 'corrida');
  x.faz(1, 'tirar', { id: d(x).ordem.find(k => k !== 1) }); assert.equal(x.S.tela, 'lobby');
});
