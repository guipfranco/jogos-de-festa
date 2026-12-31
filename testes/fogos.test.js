import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { entrar } from '../nucleo.js';
// Nestes testes a pessoa i tem id i e aparelho d<i>.
const comeca = (n, cfg, ja = true) => { const x = sala('fogos', n, { nivel: 'normal', tempo: 0, ...cfg }); x.faz(1, 'comecar'); if (ja) x.faz(1, 'valendo'); return x; };
const d = x => x.S.d, vez = x => d(x).vez;
const joga = (x, a, m = {}) => x.faz(vez(x), a, { k: d(x).n, ...m });
const r = n => Math.floor(Math.random() * n), um = l => l[r(l.length)];
const total = x => d(x).cores * 10;
const conta = x => { const D = d(x); return D.baralho.length + Object.values(D.mao).flat().length + D.descarte.length + D.fora.length + D.soltos.reduce((a, b) => a + b, 0); };
// Multiconjunto exato: todas as cartas continuam existindo, nenhuma repetida.
const todas = x => { const D = d(x); return [...D.baralho, ...Object.values(D.mao).flat().map(c => [c.c, c.n]), ...D.descarte, ...D.fora, ...D.soltos.flatMap((n, c) => Array.from({ length: n }, (_, i) => [c, i + 1]))].map(String).sort().join(); };
const troca = (x, id, l) => { d(x).mao[id].forEach((c, i) => { if (l[i]) { [c.c, c.n] = l[i]; } }); };
const nega = (f, re) => assert.throws(f, e => e.constructor.name === 'Recusa' && (!re || re.test(e.message)));

// O segredo, conferido campo a campo: nada de fora da lista, e da própria carta só o que as dicas permitem saber.
function segredo(x, pessoas, publicos) {
  const D = d(x), PUB = ['cores', 'max', 'dicas', 'erros', 'tetoErros', 'soltos', 'descarte', 'baralho', 'ordem', 'vez', 'k', 'finais', 'pontos', 'reg', 'perdeu'];
  for (const k of publicos) { const v = x.ve(k).d; assert.deepEqual(Object.keys(v).sort(), [...PUB].sort()); assert.equal(typeof v.baralho, 'number'); }
  for (const i of pessoas) {
    const v = x.ve(i).d; if (x.S.tela !== 'jogo') { assert.deepEqual(Object.keys(v).sort(), [...PUB].sort()); continue; }
    assert.deepEqual(Object.keys(v).sort(), [...PUB, 'minha', 'maos', 'recebidas'].sort()); assert.ok(!v.maos.some(m => m.id === i)); assert.equal(v.maos.length, D.ordem.length - 1);
    v.minha.forEach((c, q) => {
      const real = D.mao[i][q]; assert.deepEqual(Object.keys(c).sort(), ['c', 'id', 'n', 'nc', 'nn']); assert.equal(c.id, real.id);
      assert.equal(c.c, real.sc || real.nc.length === D.cores - 1 ? real.c : null); assert.equal(c.n, real.sn || real.nn.length === 4 ? real.n : null); assert.ok(!c.nc.includes(real.c) && !c.nn.includes(real.n));
    });
  }
  for (const e of D.reg) assert.ok({ dica: ['k', 'o', 'j', 'p', 'tipo', 'v', 'ids', 'pos', 'auto'], solta: ['k', 'o', 'j', 'c', 'n', 'deu', 'ganhou'], descarta: ['k', 'o', 'j', 'c', 'n', 'auto'], saiu: ['k', 'o', 'nome', 'volta'] }[e.o] && Object.keys(e).every(k => ({ dica: 'k o j p tipo v ids pos auto', solta: 'k o j c n deu ganhou', descarta: 'k o j c n auto', saiu: 'k o nome volta' })[e.o].split(' ').includes(k)));
}
function sorteada(x) {
  const D = d(x), op = []; if (D.dicas) op.push('dica', 'dica'); if (D.dicas < D.max) op.push('descartar', 'descartar'); op.push(...(D.erros < 2 || r(8) === 0 ? ['soltar'] : [])); if (!op.length) op.push('soltar');
  const a = um(op), eu = vez(x);
  if (a === 'dica') { const para = um(D.ordem.filter(i => i !== eu)), c = um(D.mao[para]), tipo = um(['c', 'n']); return joga(x, a, { para, tipo, v: c[tipo] }); }
  // Metade das vezes solta uma que serve, para a partida render.
  const boa = D.mao[eu].find(c => D.soltos[c.c] === c.n - 1); joga(x, a, { c: (a === 'soltar' && boa && r(3) ? boa : um(D.mao[eu])).id });
}

test('baralho e mãos conforme as pessoas e a dificuldade', () => {
  for (const [n, mao] of [[2, 5], [3, 5], [4, 4], [5, 4]]) for (const [nivel, cores, max] of [['normal', 5, 8], ['seis', 6, 8], ['iniciante', 5, 10]]) {
    const x = comeca(n, { nivel }, false); assert.equal(x.S.tela, 'combinado'); assert.equal(d(x).dicas, max); assert.ok(Object.values(d(x).mao).every(m => m.length === mao)); assert.equal(conta(x), cores * 10); assert.equal(d(x).baralho.length, cores * 10 - n * mao);
    const q = {}; for (const c of todas(x).split(/,(?=\d,)/)) q[c] = (q[c] ?? 0) + 1; assert.equal(todas(x).length, cores * 10 * 4 - 1);
    const l = [...d(x).baralho, ...Object.values(d(x).mao).flat().map(c => [c.c, c.n])]; for (let c = 0; c < cores; c++) assert.deepEqual([1, 2, 3, 4, 5].map(k => l.filter(y => y[0] === c && y[1] === k).length), [3, 2, 2, 2, 1]);
  }
});
test('800 partidas sorteadas: cartas fecham, limites valem, segredo guardado, sempre acabam, com gente saindo', () => {
  const fins = { perdeu: 0, baralho: 0, saiu: 0, saiuNoFim: 0 };
  for (let g = 0; g < 800; g++) {
    const n = 2 + g % 4, x = comeca(n, { nivel: um(['normal', 'seis', 'iniciante']) }, false); let gente = Array.from({ length: n }, (_, i) => i + 1), i = 0;
    entrar(x.S, 'd9', 'Chegou depois'); const antes = todas(x), olha = () => { segredo(x, gente, [0, 9]); assert.equal(todas(x), antes); assert.ok(d(x).dicas >= 0 && d(x).dicas <= d(x).max && d(x).erros <= 3); assert.ok(d(x).finais === null ? d(x).baralho.length > 0 || x.S.tela === 'fim' : d(x).baralho.length === 0); };
    olha(); x.faz(1, 'valendo');
    while (x.S.tela !== 'fim') {
      assert.ok(i++ < 400, 'não acaba'); olha(); assert.ok(d(x).ordem.includes(vez(x))); assert.deepEqual([...d(x).ordem].sort(), gente);
      if (gente.length > 2 && r(40) === 0) { const s = um(gente.filter(k => k !== 1)), fim = !!d(x).finais; x.faz(1, 'tirar', { id: s }); gente = gente.filter(k => k !== s); fins.saiu++; if (fim) fins.saiuNoFim++; continue; }
      r(12) ? sorteada(x) : x.faz(1, 'seguir');
    }
    olha(); if (d(x).perdeu) fins.perdeu++; else fins.baralho++; assert.equal(x.ve(0).d.pontos, d(x).soltos.reduce((a, b) => a + b)); assert.ok(x.S.jog.every(j => j.pontos === 0));
  }
  console.log(fins); assert.ok(fins.perdeu && fins.baralho && fins.saiu && fins.saiuNoFim);
});
test('partida perfeita vendo tudo: 25 e 30 pontos acabam na hora', () => {
  for (const nivel of ['normal', 'seis']) { let certo = 0;
    for (let g = 0; g < 60; g++) { const x = comeca(3, { nivel }); while (x.S.tela !== 'fim') {
      const D = d(x), m = D.mao[vez(x)], serve = m.find(c => D.soltos[c.c] === c.n - 1), morta = m.find(c => D.soltos[c.c] >= c.n), par = m.find(c => m.some(o => o !== c && o.c === c.c && o.n === c.n) || D.ordem.some(q => q !== vez(x) && D.mao[q].some(o => o.c === c.c && o.n === c.n)));
      if (serve) joga(x, 'soltar', { c: serve.id }); else if (D.dicas < D.max && (morta || par)) joga(x, 'descartar', { c: (morta || par).id }); else if (D.dicas) { const p = D.ordem.find(q => q !== vez(x)); joga(x, 'dica', { para: p, tipo: 'c', v: D.mao[p][0].c }); } else joga(x, 'descartar', { c: m.reduce((a, b) => b.n < 5 && b.n > a.n || a.n === 5 ? b : a).id }); }
      if (d(x).soltos.every(q => q === 5)) { certo++; assert.equal(x.ve(1).d.pontos, nivel === 'seis' ? 30 : 25); assert.equal(d(x).perdeu, false); } }
    assert.ok(certo, nivel); }
});
test('dica: aponta todas as que batem, ensina as outras por eliminação e chega destacada', () => {
  const x = comeca(3), eu = vez(x), p = d(x).ordem[1], o = d(x).ordem[2]; troca(x, p, [[0, 1], [1, 3], [0, 3], [2, 2], [3, 5]]);
  joga(x, 'dica', { para: p, tipo: 'c', v: 0 }); let v = x.ve(p).d;
  assert.equal(v.dicas, 7); assert.deepEqual(v.minha.map(c => c.c), [0, null, 0, null, null]); assert.ok(v.minha.every(c => c.n === null)); assert.deepEqual(v.minha[1].nc, [0]);
  assert.deepEqual(v.recebidas.map(e => [e.j, e.tipo, e.v, e.pos, e.ids]), [[eu, 'c', 0, [1, 3], [v.minha[0].id, v.minha[2].id]]]); assert.deepEqual(x.ve(o).d.recebidas, []); assert.equal(v.vez, p);
  assert.deepEqual(x.ve(o).d.maos.find(m => m.id === p).l.map(c => c.sc), [true, false, true, false, false]);
  joga(x, 'dica', { para: o, tipo: 'n', v: d(x).mao[o][0].n }); assert.deepEqual(x.ve(p).d.recebidas, []);
  // Quatro cores negadas dizem a quinta; idem para números.
  const c = d(x).mao[p][3]; c.nc = [0, 1, 3, 4]; c.nn = [1, 3, 4, 5]; v = x.ve(p).d; assert.deepEqual([v.minha[3].c, v.minha[3].n], [2, 2]);
});
test('soltar: encaixa, erra, completa a cor e devolve dica; a nova entra por último', () => {
  const x = comeca(2), a = vez(x), D = d(x); troca(x, a, [[0, 1], [0, 3]]); const ids = D.mao[a].map(c => c.id);
  joga(x, 'soltar', { c: ids[0] }); assert.equal(D.soltos[0], 1); assert.equal(D.dicas, 8); assert.deepEqual(D.mao[a].slice(0, 4).map(c => c.id), ids.slice(1)); assert.ok(D.mao[a][4].id > Math.max(...ids));
  joga(x, 'dica', { para: a, tipo: 'n', v: 3 }); joga(x, 'soltar', { c: ids[1] }); assert.equal(D.erros, 1); assert.deepEqual(D.descarte, [[0, 3]]); assert.equal(D.dicas, 7);
  const b = vez(x); D.soltos[1] = 4; troca(x, b, [[1, 5]]); joga(x, 'soltar', { c: D.mao[b][0].id }); assert.equal(D.soltos[1], 5); assert.equal(D.dicas, 8); assert.equal(D.reg.at(-1).ganhou, true);
  D.soltos[2] = 4; troca(x, a, [[2, 5]]); joga(x, 'soltar', { c: D.mao[a][0].id }); assert.equal(D.dicas, 8); assert.equal(D.reg.at(-1).ganhou, false);
});
test('terceiro erro acaba na hora; os pontos continuam visíveis', () => {
  const x = comeca(4); for (let i = 0; i < 3; i++) { assert.equal(x.S.tela, 'jogo'); troca(x, vez(x), [[0, 4]]); joga(x, 'soltar', { c: d(x).mao[vez(x)][0].id }); }
  assert.equal(x.S.tela, 'fim'); assert.equal(x.ve(0).d.perdeu, true); assert.equal(x.S.fimEm, null); nega(() => x.faz(1, 'soltar', { c: 1, k: 4 }));
});
test('baralho acaba: cada um joga mais uma vez, inclusive quem comprou a última, e ninguém compra', () => {
  for (const n of [2, 5]) { const x = comeca(n), D = d(x); D.dicas = 2; D.descarte.push(...D.baralho.splice(0, D.baralho.length - 1));
    const a = vez(x); joga(x, 'descartar', { c: D.mao[a][0].id }); assert.deepEqual(D.finais, D.ordem); const q = []; while (x.S.tela !== 'fim') { q.push(vez(x)); joga(x, 'descartar', { c: D.mao[vez(x)][0].id }); }
    assert.equal(q.length, n); assert.equal(q.at(-1), a); assert.equal(new Set(q).size, n); assert.ok(D.ordem.every(i => D.mao[i].length === (n > 3 ? 3 : 4))); assert.equal(conta(x), 50); }
});
test('seguir e tempo: descarta a mais antiga sem dica, ou dá dica se não puder', () => {
  const x = comeca(3, { tempo: 60 }), D = d(x), a = vez(x), b = D.ordem[1]; assert.ok(x.S.fimEm); x.passa(59); assert.equal(vez(x), a); x.passa(2);
  assert.equal(vez(x), b); assert.equal(D.reg.at(-1).o, 'dica'); assert.equal(D.reg.at(-1).auto, true); assert.equal(D.dicas, 7);
  const velha = D.mao[b].find(c => !c.sn) ?? D.mao[b][0]; x.faz(1, 'seguir'); assert.deepEqual(D.descarte, [[velha.c, velha.n]]); assert.equal(D.dicas, 8); assert.ok(x.S.fimEm); assert.equal(comeca(3).S.fimEm, null);
});
test('o relógio poupa a carta apontada, e o 5 conhecido quando todas foram apontadas', () => {
  for (const nada of ['passa', 'seguir']) {
    const x = comeca(3, { tempo: 60 }), D = d(x), a = vez(x), anda = () => nada === 'passa' ? x.passa(61) : x.faz(1, 'seguir'); D.dicas = 5; troca(x, a, [[0, 5], [1, 2], [2, 3], [3, 3], [4, 4]]);
    D.mao[a][0].sn = true; D.mao[a][1].sc = true; anda(); assert.deepEqual(D.descarte, [[2, 3]]); assert.equal(D.mao[a][0].n, 5);
    D.vez = a; for (const c of D.mao[a]) c.sc = true; D.mao[a][0].sn = true; anda(); assert.deepEqual(D.descarte.at(-1), [1, 2]);
    D.vez = a; troca(x, a, [[0, 5], [1, 5], [2, 5], [3, 5], [4, 5]]); for (const c of D.mao[a]) c.sn = true; anda(); assert.deepEqual(D.descarte.at(-1), [0, 5]);
  }
});
test('o fim diz a jogada que acabou a partida', () => {
  const x = comeca(3); for (let i = 0; i < 3; i++) { troca(x, vez(x), [[0, 4]]); joga(x, 'soltar', { c: d(x).mao[vez(x)][0].id }); }
  for (const k of [0, 1, 2, 3]) { const v = x.ve(k).d, e = v.reg.at(-1); assert.deepEqual([e.o, e.c, e.n, e.deu], ['solta', 0, 4, false]); assert.equal(v.finais, null); }
});
test('fora de hora, repetida ou estragada', () => {
  const x = comeca(3, {}, false), D = d(x), a = vez(x), b = D.ordem[1], c = D.mao[a][0].id; nega(() => x.faz(a, 'soltar', { k: D.n, c })); x.faz(2, 'valendo'); nega(() => x.faz(1, 'valendo'));
  nega(() => x.faz(b, 'soltar', { k: D.n, c: D.mao[b][0].id }), /vez/); nega(() => joga(x, 'soltar', { c: D.mao[b][0].id })); nega(() => joga(x, 'soltar', { c: '1' })); nega(() => joga(x, 'soltar')); nega(() => x.faz(a, 'soltar', { c, k: D.n - 1 }), /mudou/); nega(() => x.faz(a, 'soltar', { c }));
  nega(() => joga(x, 'descartar', { c }), /completas/);
  troca(x, b, [[0, 1], [0, 1], [0, 1], [0, 1], [0, 1]]);
  for (const m of [{ para: a, tipo: 'c', v: 0 }, { para: 99, tipo: 'c', v: 0 }, { para: String(b), tipo: 'c', v: 0 }, { para: b, tipo: 'c', v: 5 }, { para: b, tipo: 'c', v: -1 }, { para: b, tipo: 'c', v: '0' }, { para: b, tipo: 'id', v: 1 }, { para: b, tipo: 'n', v: 0 }, { para: b, tipo: 'n', v: 6 }, { para: b, tipo: 'n', v: 2 }, { para: b, v: 1 }, {}]) nega(() => joga(x, 'dica', m));
  assert.equal(D.dicas, 8); const k = D.n; joga(x, 'dica', { para: b, tipo: 'n', v: 1 }); nega(() => x.faz(a, 'dica', { k, para: b, tipo: 'n', v: 1 })); D.dicas = 0; nega(() => joga(x, 'dica', { para: a, tipo: 'n', v: D.mao[a][0].n }), /Acabaram/);
});
test('sair: na vez, fora dela, antes de começar e na última volta', () => {
  const abre = (cond, ja) => { let x; do x = comeca(4, {}, ja); while (!cond(x)); return x; };
  let x = abre(x => vez(x) === 3), D = d(x), prox = D.ordem[1], k = D.n; x.faz(1, 'tirar', { id: 3 }); assert.equal(vez(x), prox); assert.equal(D.n, k + 1); assert.equal(D.baralho.length, 38); assert.equal(conta(x), 50); assert.equal(D.reg.at(-1).nome, 'Pessoa 3');
  x = abre(x => vez(x) === 2); D = d(x); k = D.n; x.faz(1, 'tirar', { id: 3 }); assert.equal(vez(x), 2); assert.equal(D.n, k); nega(() => joga(x, 'dica', { para: 3, tipo: 'n', v: 1 }));
  x = abre(x => vez(x) === 3, false); x.faz(1, 'tirar', { id: 3 }); assert.equal(x.S.tela, 'combinado'); assert.notEqual(vez(x), 3); x.faz(1, 'valendo');
  // Última volta: as cartas saem do jogo e, se só faltava essa pessoa, acaba.
  x = abre(x => d(x).ordem[0] === 3); D = d(x); D.descarte.push(...D.baralho.splice(0)); D.finais = [3]; x.faz(1, 'tirar', { id: 3 }); assert.equal(x.S.tela, 'fim'); assert.equal(D.fora.length, 4); assert.equal(conta(x), 50);
});
