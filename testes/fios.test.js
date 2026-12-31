import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { entrar } from '../nucleo.js';
import { MISSOES, ERROS, limite } from '../public/jogos/fios/missoes.js';
import { partida } from '../jogos/fios/simula.mjs';

const comeca = (n, missao = 1, cfg = {}) => { const x = sala('fios', n, { missao, ...cfg }); x.faz(1, 'comecar'); return x; };
const pos = (x, id) => +x.S.jog.find(j => j.id === id).dev.slice(1), nega = (x, i, a, m, re) => assert.throws(() => x.faz(i, a, m), re ?? { name: 'Error' });
const fios = x => x.S.d.linhas.flatMap(l => l.fios), sorte = l => l[Math.floor(Math.random() * l.length)];
// Fileiras escritas à mão: 'a' amarelo, 'd' armadilha.
const monta = (x, ls, mais = {}) => { const d = x.S.d; d.linhas = ls.map(([dono, vs]) => ({ dono, saiu: null, fios: vs.map(v => ({ v, s: 0, ok: false, m: null, rel: null })) })); Object.assign(d, { vez: 1, ferr: [], tranca: null }, mais); x.S.tela = 'vez'; };

function confere(x) {
  const d = x.S.d, r = MISSOES[d.m], f = fios(x); assert.equal(f.length, r.n * 4 + r.a + r.d, 'fio sumiu ou apareceu');
  for (let n = 1; n <= r.n; n++) assert.equal(f.filter(y => y.v === n).length, 4); assert.equal(f.filter(y => y.v === 'a').length, r.a); assert.equal(f.filter(y => y.v === 'd').length, r.d);
  for (const v of [...Array(r.n)].map((_, i) => i + 1).concat('a')) assert.equal(f.filter(y => y.v === v && y.ok).length % 2, 0, 'cortados em número ímpar');
  for (const l of d.linhas) assert.ok(l.fios.every((y, i) => !i || l.fios[i - 1].s <= y.s), 'fora de ordem');
  assert.ok(d.erros <= d.limite); if (x.S.tela === 'vez') { assert.ok(d.erros < d.limite); assert.ok(x.S.jog.some(j => j.id === d.vez && !j.fora)); }
}
// Ninguém recebe o número de um fio alheio que não esteja cortado ou mostrado.
function segredo(x) {
  if (x.S.tela === 'fim') return; const d = x.S.d, r = MISSOES[d.m];
  for (const k of [0, ...x.S.jog.map(j => +j.dev.slice(1))]) {
    const v = x.ve(k), eu = v.fora ? null : v.eu; assert.ok(!/"s":|"num":null/.test(JSON.stringify(v.d)));
    v.d.linhas.forEach((l, f) => l.fios.forEach((y, i) => { const c = d.linhas[f].fios[i], sabe = c.ok || c.m === 'tudo' || eu !== null && l.dono === eu && l.saiu === null; assert.equal(y.v, sabe ? c.v : null, `${x.S.tela}: fio de ${l.dono} para ${k}`); assert.deepEqual(Object.keys(y).sort(), ['e', 'rel', 'v']); }));
    if (k === 0 || eu !== d.vez) assert.ok(!('pode' in v.d) && !('so' in v.d)); if (k === 0) assert.ok(!('escolhe' in v.d));
    if (r.borrada) for (const e of v.d.ev) assert.ok(!Number.isInteger(e.era), 'a etiqueta borrada contou o número');
    assert.deepEqual(Object.keys(v.d).filter(q => !['m', 'n', 'comeca', 'vez', 'turno', 'erros', 'limite', 'fita', 'esp', 'ev', 'tem', 'duplos', 'pista', 'res', 'porque', 'linhas', 'feitos', 'total', 'ferr', 'tranca', 'ult', 'escolhe', 'pode', 'so'].includes(q)), []);
  }
}
// Um jogador de sorteio: aponta qualquer coisa permitida, usa ferramenta, às vezes trava.
function sorteado(x) {
  const id = x.S.d.vez, k = pos(x, id), d = x.ve(k).d, r = Math.random(); if (r < .08) return x.faz(1, 'seguir');
  if (r < .3) { const f = sorte([...d.ferr, { id: 'triplo' }]); try { const l = sorte(d.linhas), i = Math.floor(Math.random() * 11); x.faz(k, 'ferramenta', { id: f.id, v: sorte(d.pode), f: l.f, i: [i, i + 1] }); } catch (e) { assert.equal(e.name, 'Error'); } if (x.S.d.vez !== id || x.S.tela !== 'vez') return; }
  if (d.so.length && r < .7) return x.faz(k, 'sozinho', { v: d.so[0] });
  const alvos = d.linhas.filter(l => l.dono !== id || l.saiu !== null).flatMap(l => l.fios.map((f, i) => ({ f: l.f, i, ...f }))).filter(f => f.e !== 'ok' && f.v !== 'd');
  for (let t = 0; t < 60 && alvos.length; t++) { const a = sorte(alvos), com = sorte([undefined, undefined, 'duplo']); try { return x.faz(k, 'cortar', { f: a.f, i: com ? [a.i, a.i + 1] : [a.i], v: a.v ?? sorte(d.pode), com }); } catch (e) { assert.equal(e.name, 'Error'); } }
  x.faz(1, 'seguir');
}

test('partidas inteiras sorteadas: contagem, segredo e fim, em todas as missões, com gente saindo', () => {
  const fins = {};
  for (let q = 0; q < 640; q++) {
    const m = 1 + q % 8, n = 2 + (q >> 3) % 4, x = comeca(n, m); if (n < 5 && q % 3 === 0) entrar(x.S, 'd9', 'Atrasada'); x.S.d.limite += q % 2 ? 40 : 0; confere(x); segredo(x);
    if (MISSOES[m].semPista) x.faz(1, 'valendo'); else for (let k = 1; k <= n; k++) { x.faz(k, 'pista', { v: sorte(x.ve(k).d.escolhe) }); segredo(x); }
    let passos = 0; while (x.S.tela === 'vez') {
      assert.ok(++passos < 400, 'não acaba'); const saem = x.S.jog.filter(j => j.dev !== 'd1' && !j.fora);
      if (Math.random() < .03 && saem.length > 1) x.faz(1, 'tirar', { id: sorte(saem).id }); else sorteado(x); confere(x); segredo(x);
    }
    assert.equal(x.S.tela, 'fim'); fins[x.S.d.res] = (fins[x.S.d.res] ?? 0) + 1;
    if (x.S.d.res === 'desarmou') assert.ok(fios(x).every(f => f.ok || f.v === 'd')); else assert.ok(x.S.d.erros === x.S.d.limite);
  }
  assert.ok(fins.desarmou > 50 && fins.estourou > 50, JSON.stringify(fins));
});
test('só "Seguir": sempre chega ao fim, em qualquer missão', () => {
  for (let q = 0; q < 160; q++) { const x = comeca(2 + (q >> 3) % 4, 1 + q % 8); let i = 0; while (x.S.tela !== 'fim') { assert.ok(++i < 200); x.faz(1, 'seguir'); confere(x); segredo(x); } }
});
test('tempo: pista e vez andam sozinhas, com erro', () => {
  const x = comeca(3, 1, { tempo: 60 }); assert.ok(x.S.fimEm); x.zera(); assert.equal(x.S.tela, 'vez'); assert.equal(x.S.d.pista.length, 3); for (let i = 0; x.S.tela === 'vez'; i++) { assert.ok(i < 99); x.zera(); } assert.equal(x.S.fimEm, null);
});
test('distribuição: fileiras, erros e ferramentas conforme as pessoas; quem começa roda', () => {
  for (const [n, l] of [[2, 4], [3, 4], [4, 4], [5, 5]]) for (let m = 1; m <= 8; m++) {
    const d = comeca(n, m).S.d, t = d.linhas.map(q => q.fios.length); assert.equal(t.length, l); assert.ok(Math.max(...t) - Math.min(...t) <= 1 && Math.max(...t) <= 14); assert.equal(d.limite, ERROS[n] + MISSOES[m].folga + (m === 7 ? [0, 0, 1, 2][n - 2] : m === 5 && n === 5 ? 1 : 0)); assert.equal(d.limite, limite(m, n)); assert.equal(d.ferr.length, m === 1 ? 0 : n);
    if (n === 3) assert.equal(d.linhas.filter(q => q.dono === d.comeca).length, 2); assert.equal(new Set(d.ferr.map(f => f.num)).size, d.ferr.length); assert.equal(d.esp.d.length, m === 8 ? 3 : MISSOES[m].d);
  }
  const x = comeca(4), vistos = [x.S.d.comeca]; for (let i = 0; i < 3; i++) { x.faz(1, 'lobby'); x.faz(1, 'comecar'); vistos.push(x.S.d.comeca); } assert.equal(new Set(vistos).size, 4);
});
test('acerto corta os dois; erro mostra o número e conta; as duas acabam a vez', () => {
  const x = comeca(3); monta(x, [[1, [1, 2, 3]], [2, [1, 2, 3]], [3, [1, 1, 2, 2, 3, 3]]]);
  x.faz(1, 'cortar', { f: 1, i: [1], v: 2 }); assert.deepEqual([x.S.d.linhas[0].fios[1].ok, x.S.d.linhas[1].fios[1].ok, x.S.d.vez, x.S.d.erros], [true, true, 2, 0]);
  x.faz(2, 'cortar', { f: 2, i: [0], v: 3 }); assert.equal(x.S.d.erros, 1); assert.equal(x.ve(1).d.linhas[2].fios[0].v, 1); assert.equal(x.S.d.vez, 3); assert.deepEqual(x.S.d.ev.at(-1).era, 1);
  nega(x, 3, 'sozinho', { v: 1 }); x.faz(3, 'sozinho', { v: 2 }); assert.equal(x.S.d.vez, 1); nega(x, 1, 'cortar', { f: 2, i: [0], v: 3 }, /Todo mundo já sabe/);
});
test('armadilha: estoura na hora; a fita segura; com dois fios só se os dois forem', () => {
  const ls = [[1, [1, 1]], [2, ['d', 'd', 1, 1]]];
  let x = comeca(2, 7); monta(x, ls); x.faz(1, 'cortar', { f: 1, i: [0], v: 1 }); assert.deepEqual([x.S.tela, x.S.d.res, x.S.d.porque], ['fim', 'estourou', 'armadilha']);
  x = comeca(2, 7); monta(x, ls, { fita: true }); x.faz(1, 'cortar', { f: 1, i: [0], v: 1 }); assert.deepEqual([x.S.tela, x.S.d.erros, x.S.d.fita, x.S.d.linhas[1].fios[0].m], ['vez', 0, false, 'tudo']);
  x = comeca(2, 7); monta(x, ls, { ferr: [{ id: 'fita', num: 1, usada: true }] }); x.faz(1, 'cortar', { f: 1, i: [1, 2], v: 1, com: 'duplo' }); assert.equal(x.S.tela, 'vez'); assert.equal(x.S.d.linhas[1].fios[2].ok, true); assert.equal(x.S.d.linhas[1].fios[1].m, null);
  x.S.d.vez = 1; nega(x, 1, 'cortar', { f: 1, i: [1, 3], v: 1, com: 'duplo' }, /alicate duplo já foi/);
  x = comeca(2, 7); monta(x, ls); x.faz(1, 'cortar', { f: 1, i: [0, 1], v: 1, com: 'duplo' }); assert.equal(x.S.d.porque, 'armadilha');
  x = comeca(2, 7); monta(x, [[1, [1, 1, 2, 2]], [2, ['d', 1, 1, 2, 2]]]); x.faz(1, 'cortar', { f: 1, i: [0, 1], v: 2, com: 'duplo' }); assert.deepEqual([x.S.tela, x.S.d.erros, x.S.d.linhas[1].fios[0].m, x.S.d.linhas[1].fios[1].m], ['vez', 1, null, 'tudo']);
});
test('quem só tem armadilha abre e sai da roda; cortar tudo ganha e abre a próxima missão', () => {
  const x = comeca(3, 6); monta(x, [[1, [1, 1]], [2, [1, 'd']], [3, [1, 2, 2, 2, 2, 'd']]]);
  x.faz(1, 'cortar', { f: 1, i: [0], v: 1 }); assert.equal(x.S.d.linhas[1].fios[1].ok, true); assert.equal(x.S.d.vez, 3); x.faz(3, 'sozinho', { v: 2 }); assert.equal(x.S.d.vez, 1);
  x.faz(1, 'cortar', { f: 2, i: [0], v: 1 }); assert.equal(x.S.d.res, 'desarmou'); assert.equal(x.S.cfg.missao, 7); x.faz(1, 'comecar'); assert.equal(x.S.d.m, 7);
});
test('restrições: etiqueta borrada, número trancado, não repetir', () => {
  let x = comeca(2, 5); monta(x, [[1, [2, 3, 5]], [2, [2, 3, 5]]]); x.faz(1, 'cortar', { f: 1, i: [1], v: 5 }); assert.deepEqual([x.ve(1).d.linhas[1].fios[1].v, x.ve(1).d.linhas[1].fios[1].e, x.S.d.ev.at(-1).era], [null, 'impar', 'impar']);
  x.S.d.vez = 1; nega(x, 1, 'cortar', { f: 1, i: [1], v: 2 }, /já sabe/); x.faz(1, 'cortar', { f: 1, i: [1], v: 3 }); assert.equal(x.S.d.linhas[1].fios[1].ok, true);
  x = comeca(2, 6); monta(x, [[1, [...Array(12)].map((_, i) => i + 1)], [2, [...Array(12)].map((_, i) => i + 1)]], { tranca: 5 }); nega(x, 1, 'cortar', { f: 1, i: [4], v: 5 }, /trancado/); assert.ok(!x.ve(1).d.pode.includes(5));
  for (const n of [1, 2, 3, 4]) for (const l of x.S.d.linhas) l.fios[n - 1].ok = true; x.faz(1, 'cortar', { f: 1, i: [4], v: 5 });
  x = comeca(2, 8); monta(x, [[1, [1, 2, 3]], [2, [1, 2, 3]]]); x.faz(1, 'cortar', { f: 1, i: [0], v: 2 }); nega(x, 2, 'cortar', { f: 0, i: [1], v: 2 }, /acabou de ser dito/); x.faz(2, 'cortar', { f: 0, i: [0], v: 1 });
});
test('ferramentas: destravam com dois fios, valem uma vez, só na vez', () => {
  const ferr = ['fita', 'balde', 'lanterna', 'multimetro', 'radio', 'triplo'].map(id => ({ id, num: 1, usada: false })), x = comeca(3, 3); monta(x, [[1, [1, 2, 3, 4]], [2, [1, 2, 3, 3, 4]], [3, [2, 2, 3, 4, 4]]], { ferr });
  nega(x, 1, 'ferramenta', { id: 'fita' }, /Destrava/); x.faz(1, 'cortar', { f: 1, i: [0], v: 1 }); x.S.d.vez = 1; nega(x, 2, 'ferramenta', { id: 'fita' }, /vez/);
  nega(x, 1, 'ferramenta', { id: 'balde' }, /erro/); x.S.d.erros = 1; x.faz(1, 'ferramenta', { id: 'balde' }); assert.equal(x.S.d.erros, 0); nega(x, 1, 'ferramenta', { id: 'balde' }, /já foi/);
  nega(x, 1, 'ferramenta', { id: 'multimetro', f: 1, i: [1, 3] }, /vizinhos/); nega(x, 1, 'ferramenta', { id: 'multimetro', f: 0, i: [1, 2] }); x.faz(1, 'ferramenta', { id: 'multimetro', f: 1, i: [3, 2] }); assert.equal(x.ve(0).d.linhas[1].fios[2].rel, '='); assert.equal(x.ve(3).d.linhas[1].fios[2].v, null);
  x.faz(1, 'ferramenta', { id: 'radio', v: 4 }); assert.deepEqual(x.ve(0).d.tem, { v: 4, ids: [1, 2, 3] }); x.faz(1, 'ferramenta', { id: 'lanterna', v: 3 }); assert.equal(x.ve(2).d.linhas[0].fios[2].v, 3); segredo(x);
  x.faz(1, 'ferramenta', { id: 'fita' }); nega(x, 1, 'ferramenta', { id: 'triplo' }); assert.equal(x.S.d.vez, 1); x.faz(1, 'cortar', { f: 2, i: [2, 3, 4], v: 2, com: 'triplo' }); assert.deepEqual([x.S.d.erros, x.S.d.fita, x.S.d.vez], [0, false, 2]);
});
test('saída de gente: fios abertos, vez passa, o que sobra só com quem saiu se corta', () => {
  const x = comeca(4); monta(x, [[1, [1, 2]], [2, [1, 2, 3, 3]], [3, [1, 1, 2]], [4, [2, 3, 3]]], { vez: 2, ordem: [1, 2, 3, 4] });
  x.faz(1, 'tirar', { id: 2 }); assert.equal(x.S.d.vez, 3); assert.equal(x.ve(0).d.linhas[1].saiu, 'Pessoa 2'); assert.ok(x.ve(0).d.linhas[1].fios.every(f => f.v !== null)); x.faz(3, 'cortar', { f: 1, i: [1], v: 2 });
  x.faz(1, 'tirar', { id: 4 }); assert.ok(x.S.d.linhas[1].fios.slice(2).every(f => f.ok) && x.S.d.linhas[3].fios.slice(1).every(f => f.ok)); x.faz(1, 'cortar', { f: 1, i: [0], v: 1 }); x.faz(3, 'sozinho', { v: 1 }); x.faz(1, 'cortar', { f: 3, i: [0], v: 2 }); assert.equal(x.S.d.res, 'desarmou');
  const y = comeca(3); y.faz(1, 'pista', { v: y.ve(1).d.escolhe[0] }); y.faz(2, 'pista', { v: y.ve(2).d.escolhe[0] }); y.faz(1, 'tirar', { id: 3 }); assert.equal(y.S.tela, 'vez');
  const z = comeca(2); z.faz(1, 'tirar', { id: 2 }); assert.equal(z.S.tela, 'lobby');
});
test('fora de hora, repetida ou torta', () => {
  const x = comeca(3); nega(x, 1, 'cortar', { f: 1, i: [0], v: 1 }); nega(x, 1, 'valendo'); nega(x, 1, 'pista', { v: 99 }); nega(x, 1, 'pista', { v: '1' }); x.faz(1, 'pista', { v: x.ve(1).d.escolhe[0] }); nega(x, 1, 'pista', { v: 1 }, /já foi/);
  monta(x, [[1, [1, 2, 3]], [2, [1, 2, 3]], [3, [1, 1, 2, 2, 3, 3]]]); const m = { f: 1, i: [0], v: 1 };
  nega(x, 2, 'cortar', m); for (const r of [{}, { ...m, f: 0 }, { ...m, f: 9 }, { ...m, f: '1' }, { ...m, i: 0 }, { ...m, i: [] }, { ...m, i: [0, 1] }, { ...m, i: [-1] }, { ...m, i: ['0'] }, { ...m, i: ['length'] }, { ...m, v: 4 }, { ...m, v: 'd' }, { ...m, v: '1' }, { ...m, v: null }, { ...m, com: 'x' }, { ...m, com: 'triplo', i: [0, 1, 2] }, { ...m, com: 'duplo', i: [0, 1] }, { ...m, com: 'duplo', i: [0, 0] }]) nega(x, 1, 'cortar', r);
  nega(x, 1, 'ferramenta', { id: 'constructor' }); nega(x, 1, 'sozinho', { v: 1 }); nega(x, 1, 'pista', { v: 1 }); x.faz(1, 'cortar', m); nega(x, 1, 'cortar', { ...m, i: [1], v: 2 });
});
test('vencíveis: o robô ganha todas as missões, e a primeira quase sempre', () => {
  for (const [m, piso] of [[1, .85], [4, .6], [8, .08]]) for (const n of [2, 3, 4, 5]) { let g = 0; for (let i = 0; i < 40; i++) g += partida(n, m).res === 'desarmou'; assert.ok(g / 40 >= piso, `missão ${m}, ${n} pessoas: ${g} de 40`); }
});
