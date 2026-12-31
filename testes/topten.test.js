import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal, entrar } from '../nucleo.js'; import { PACOTES } from '../jogos/topten/conteudo.js'; import telas from '../public/jogos/topten/telas.js';
const abre = (n, cfg) => { const x = sala('topten', n, { ordena: 'nao', ...cfg }); x.faz(1, 'comecar'); return x; };
const ind = (x, id) => +x.S.jog.find(j => j.id === id).dev.slice(1), id = (x, i) => x.S.jog.find(j => j.dev === 'd' + i).id, chefe = x => ind(x, x.S.d.r.chefe), vivos = x => x.S.jog.map(j => ind(x, j.id));
const tema = x => x.faz(chefe(x), 'tema', { k: x.S.d.r.k, i: 1 });
// Números na ordem de r.quem, e a ordem escolhida é essa mesma.
const ate = (x, nums) => { tema(x); const r = x.S.d.r; r.quem.forEach((q, i) => { r.nums[q] = nums[i]; }); x.faz(chefe(x), 'ordenar'); for (const q of r.quem) x.faz(chefe(x), 'por', { id: q }); x.faz(chefe(x), 'revelar'); };
const vira = x => x.faz(chefe(x), 'virar', { i: x.S.d.r.abertos });
const tudo = (x, nums) => { ate(x, nums); while (!x.ve(0).d.acabou) vira(x); };

test('temas: 150 ou mais, sem repetir, curtos, três partes', () => {
  const l = Object.values(PACOTES).flat(); assert.ok(l.length >= 150); assert.deepEqual(Object.keys(PACOTES), ['geral', 'reveillon', 'praia', 'saopaulo', 'minas', 'adulto']);
  assert.equal(new Set(l.map(t => normal(t[0]))).size, l.length);
  for (const [p, ts] of Object.entries(PACOTES)) { assert.ok(ts.length >= 18, p); for (const t of ts) { assert.equal(t.length, 3, t[0]); assert.ok(t[0].length <= 80 && t[1].length <= 34 && t[2].length <= 38, String(t)); assert.notEqual(normal(t[1]), normal(t[2])); for (const s of t) assert.ok(s && s === s.trim() && /^[\p{Lu}“]/u.test(s) && !/["']|\.\.\.|\s{2}/.test(s), s); } }
});
test('partida inteira de 4 a 9: cinco rodadas até 5 pessoas, três com 6 ou mais; sem erro, vence com todas as vidas', () => {
  for (let n = 4; n <= 9; n++) for (const ordena of ['nao', 'sim']) {
    const x = abre(n, { ordena }), chefes = []; let r = 0;
    while (x.S.tela !== 'fim') {
      r++; chefes.push(chefe(x)); assert.equal(x.S.tela, 'tema'); tema(x);
      const R = x.S.d.r, nums = R.quem.map(q => R.nums[q]); assert.equal(R.quem.length, ordena === 'sim' && n < 9 ? n : n - 1); assert.equal(new Set(nums).size, nums.length); assert.ok(nums.every(v => Number.isInteger(v) && v >= 1 && v <= 10));
      for (const q of R.quem) x.faz(ind(x, q), 'falei'); assert.equal(x.S.tela, 'falar');
      x.faz(chefe(x), 'ordenar'); for (const q of [...R.quem].sort((a, b) => R.nums[a] - R.nums[b])) x.faz(chefe(x), 'por', { id: q }); x.faz(chefe(x), 'revelar');
      R.ordem.slice().forEach((q, i) => x.faz(i % 2 ? ind(x, q) : chefe(x), 'virar', { i }));
      assert.equal(x.ve(0).d.acabou, true); x.faz(r % n + 1, 'proxima', { k: R.k });
    }
    const total = n >= 6 ? 3 : 5; assert.equal(r, total); assert.equal(new Set(chefes).size, Math.min(total, n)); assert.deepEqual([x.ve(0).d.vidas, x.ve(0).d.max], [Math.min(8, n), Math.min(8, n)]); assert.equal(x.ve(0).d.feitas.length, total);
  }
});
test('erro só conta contra o número anterior', () => {
  for (const [nums, erros] of [[[1, 2, 3, 4], 0], [[4, 2, 3, 1], 2], [[4, 1, 3, 9], 1], [[9, 7, 5, 1], 3], [[1, 10, 2, 3], 1]]) { const x = abre(5); tudo(x, nums); assert.equal(x.S.d.vidas, 5 - erros, String(nums)); assert.equal(x.S.d.r.erros.length, erros); assert.equal(x.S.d.feitas[0].erros, erros); }
});
test('acabaram as vidas: a partida para ali, mostra o resto e vai ao fim', () => {
  const x = abre(5); tudo(x, [9, 7, 5, 1]); x.faz(1, 'proxima', { k: x.S.d.r.k }); assert.equal(x.S.d.vidas, 2);
  ate(x, [9, 7, 5, 1]); vira(x); vira(x); assert.equal(x.ve(0).d.acabou, false); assert.equal(Object.keys(x.ve(0).d.nums).length, 2); vira(x);
  const d = x.ve(0).d; assert.deepEqual([d.vidas, d.acabou, d.abertos, Object.keys(d.nums).length], [0, true, 3, 4]); assert.throws(() => vira(x));
  x.faz(2, 'proxima', { k: d.k }); assert.equal(x.S.tela, 'fim'); assert.equal(x.ve(0).d.vidas, 0); assert.equal(x.ve(0).d.feitas.length, 2);
});
test('rodadas: três, cinco e uma volta', () => { for (const [rodadas, n] of [[3, 3], [5, 5], ['volta', 6]]) { const x = abre(6, { rodadas }), c = []; while (x.S.tela !== 'fim') { c.push(chefe(x)); tudo(x, [1, 2, 3, 4, 5]); x.faz(1, 'proxima', { k: x.S.d.r.k }); } assert.equal(c.length, n); assert.equal(new Set(c).size, n); } });
test('segredo em todas as etapas', () => {
  for (const ordena of ['nao', 'sim']) {
    const x = abre(5, { ordena }); entrar(x.S, 'd6', 'Chegou depois'); const c = chefe(x), R = () => x.S.d.r;
    const olha = f => { for (let k = 0; k <= 6; k++) f(x.ve(k).d, k); };
    olha((d, k) => { assert.equal('temas' in d, k === c); assert.ok(!('meu' in d) && !('nums' in d)); }); tema(x);
    const eu = k => k >= 1 && k <= 5 ? R().nums[id(x, k)] : undefined;
    const fechado = () => olha((d, k) => { assert.equal(d.meu, eu(k)); assert.ok(!('nums' in d) && !('r' in d) && !('temas' in d)); assert.equal('notas' in d, k === c); });
    fechado(); const q = R().quem.find(q => ind(x, q) !== c); x.faz(c, 'notas', { ['n' + q]: 'segredinho' }); fechado(); olha((d, k) => assert.equal(JSON.stringify(d).includes('segredinho'), k === c));
    x.faz(c, 'ordenar', {}); fechado(); for (const p of [...R().quem]) { x.faz(c, 'por', { id: p }); fechado(); }
    // Números fixos para o fim não chegar antes da hora.
    R().ordem.forEach((p, i) => { R().nums[p] = i + 3; }); x.faz(c, 'revelar');
    for (let a = 0; a < R().ordem.length; a++) { olha((d, k) => { assert.deepEqual(Object.keys(d.nums).map(Number).sort(), R().ordem.slice(0, a).sort()); assert.equal(d.meu, eu(k)); assert.equal('notas' in d, k === c); }); vira(x); }
    olha(d => assert.equal(Object.keys(d.nums).length, R().ordem.length)); assert.equal(x.ve(6).eu !== null && x.ve(6).fora, true); assert.throws(() => x.faz(6, 'proxima', { k: R().k }));
  }
});
test('a vez de falar acaba quando a pessoa fala; a de ordenar começa quando todos falaram', () => {
  for (const ordena of ['nao', 'sim']) { const x = abre(5, { ordena }), c = chefe(x); tema(x); const q = x.S.d.r.quem.map(i => ind(x, i)); for (const i of q) { assert.equal(x.ve(i).d.vez, id(x, i)); assert.equal(x.ve(0).d.vez, undefined); x.faz(i, 'falei'); assert.equal(x.ve(i).d.vez, i === c && i === q.at(-1) ? id(x, c) : undefined); } assert.equal(x.ve(c).d.vez, id(x, c)); }
});
test('o número secreto só entra na tela por h.segredo, uma vez; o erro diz os dois números', () => {
  const vistos = [], h = { esc: String, nome: i => 'P' + i, cor: () => '#000', gente: () => '', botao: t => t, plural: (n, a, b) => n + ' ' + (n === 1 ? a : b), segredo: t => { vistos.push(t); return ''; }, telao: false, assiste: false };
  for (const ordena of ['nao', 'sim']) {
    const x = abre(5, { ordena }), c = chefe(x); tema(x); for (const q of x.S.d.r.quem) x.S.d.r.nums[q] += 7000; const ve = i => { vistos.length = 0; const v = x.ve(i); return [telas[v.tela](v, h), v.d.meu]; };
    const olha = () => { for (const i of vivos(x)) { const [t, meu] = ve(i); assert.doesNotMatch(t, /70\d\d/); assert.ok(vistos.length <= 1); if (vistos.length) assert.ok(vistos[0].includes(meu)); if (x.S.tela === 'falar' && meu) assert.equal(vistos.length, 1); } }; olha();
    for (const q of x.S.d.r.quem) x.faz(ind(x, q), 'falei'); olha(); x.faz(c, 'ordenar'); olha(); for (const q of [...x.S.d.r.quem]) { x.faz(c, 'por', { id: q }); olha(); } assert.equal(ve(c)[1] !== undefined, ordena === 'sim'); assert.equal(vistos.length, ordena === 'sim' ? 1 : 0);
  }
  const x = abre(5); ate(x, [4, 2, 3, 1]); vira(x); assert.doesNotMatch(telas.revelar(x.ve(0), h), /Fora de ordem/); vira(x); assert.match(telas.revelar(x.ve(0), h), /titulo erro.*Fora de ordem: 2 depois de 4/s); vira(x); assert.doesNotMatch(telas.revelar(x.ve(0), h), /Fora de ordem/);
});
test('ordenar: pôr, tirar, mover; tudo conferido', () => {
  const x = abre(5), c = chefe(x); tema(x); x.faz(c, 'ordenar'); const [a, b, e, f] = x.S.d.r.quem, o = () => x.S.d.r.ordem;
  for (const q of [a, b, e]) x.faz(c, 'por', { id: q }); assert.throws(() => x.faz(c, 'por', { id: a }), /já está/); assert.throws(() => x.faz(c, 'revelar'), /Falta/);
  x.faz(c, 'mover', { id: e, i: 0 }); assert.deepEqual(o(), [e, a, b]); x.faz(c, 'mover', { id: e, i: 0 }); assert.deepEqual(o(), [e, a, b]); x.faz(c, 'mover', { id: e, i: 2 }); x.faz(c, 'voltar', { id: b }); assert.deepEqual(o(), [a, e]);
  for (const m of [{ id: a, i: 2 }, { id: a, i: -1 }, { id: a, i: .5 }, { id: a, i: '0' }, { id: b, i: 0 }, { i: 0 }, {}]) assert.throws(() => x.faz(c, 'mover', m)); for (const q of [undefined, null, '1', 99, x.S.d.r.chefe, String(b)]) assert.throws(() => x.faz(c, 'por', { id: q })); assert.throws(() => x.faz(c, 'voltar', { id: b }));
  for (const [n, m] of [['por', { id: b }], ['mover', { id: a, i: 1 }], ['voltar', { id: a }], ['revelar', {}]]) assert.throws(() => x.faz(ind(x, a), n, m), /outra pessoa/); assert.deepEqual(o(), [a, e]);
});
test('ação fora de hora, de quem não pode ou repetida', () => {
  const x = abre(5), c = chefe(x), o = vivos(x).find(i => i !== c), k = x.S.d.r.k;
  assert.throws(() => x.faz(o, 'tema', { k, i: 0 }), /outra pessoa/); for (const m of [{}, { k, i: 2 }, { k, i: '0' }, { k: k + 1, i: 0 }]) assert.throws(() => x.faz(c, 'tema', m));
  for (const a of ['falei', 'notas', 'ordenar', 'por', 'mover', 'voltar', 'revelar', 'virar', 'proxima']) assert.throws(() => x.faz(c, a, { k, i: 0 }), /passou/, a);
  tema(x); assert.throws(() => tema(x), /passou/); assert.throws(() => x.faz(c, 'falei'), /não responde/); x.faz(o, 'falei'); assert.throws(() => x.faz(o, 'falei'), /já falou/); assert.throws(() => x.faz(o, 'ordenar'), /outra pessoa/); assert.throws(() => x.faz(o, 'notas', {}), /outra pessoa/);
  x.faz(c, 'ordenar', { ['n' + id(x, o)]: '  pastel \n frio ' + 'x'.repeat(90), n99: 'nada', ['n' + id(x, c)]: 'nada' }); assert.deepEqual(Object.keys(x.S.d.r.notas), [String(id(x, o))]); assert.equal(x.S.d.r.notas[id(x, o)].length, 40);
  for (const q of x.S.d.r.quem) x.faz(c, 'por', { id: q }); x.S.d.r.ordem.forEach((q, i) => { x.S.d.r.nums[q] = i + 1; }); x.faz(c, 'revelar'); const [p1, p2] = x.S.d.r.ordem.map(q => ind(x, q));
  assert.throws(() => x.faz(p2, 'virar', { i: 0 }), /vez/); assert.throws(() => x.faz(p1, 'proxima', { k }), /Ainda/); x.faz(p1, 'virar', { i: 0 }); assert.throws(() => x.faz(c, 'virar', { i: 0 }), /já virou/); assert.equal(x.S.d.r.abertos, 1);
  while (!x.ve(0).d.acabou) vira(x); x.faz(o, 'proxima', { k }); assert.throws(() => x.faz(o, 'proxima', { k }), /passou/); assert.equal(x.S.d.r.n, 2);
});
// Quem criou a sala (d1) não pode ser tirado: nos testes, a vez de ordenar vai para d2.
const comChefe2 = (n, cfg) => { for (;;) { const x = abre(n, cfg); if (chefe(x) === 2) return x; } };
const tira = (x, i) => x.faz(1, 'tirar', { id: id(x, i) });
test('quem ordena sai: a rodada recomeça com outra pessoa; na revelação, segue', () => {
  for (const passo of ['tema', 'falar', 'ordenar']) for (const rodadas of [5, 'volta']) {
    const x = comChefe2(6, { rodadas }); if (passo !== 'tema') tema(x); if (passo === 'ordenar') { x.faz(2, 'ordenar'); x.faz(2, 'por', { id: x.S.d.r.quem[0] }); }
    tira(x, 2); assert.equal(x.S.tela, 'tema'); assert.notEqual(chefe(x), 2); assert.match(x.ve(0).d.nota, /saiu/); assert.deepEqual([x.S.d.r.n, x.S.d.total], [1, 5]); let r = 0;
    while (x.S.tela !== 'fim') { r++; tudo(x, [1, 2, 3, 4]); x.faz(1, 'proxima', { k: x.S.d.r.k }); } assert.equal(r, 5);
  }
  const x = comChefe2(6, { rodadas: 'volta' }); x.S.d.vidas = 99; ate(x, [1, 2, 3, 4, 5]); vira(x); tira(x, 2); assert.equal(x.S.tela, 'revelar'); let i = 0; while (x.S.tela !== 'fim' && i++ < 200) { for (let k = 0; k <= 6; k++) if (k !== 2) x.ve(k); x.faz(1, 'seguir'); } assert.equal(x.S.d.feitas.length, 6);
});
test('quem responde sai: some da ordem e nada trava', () => {
  for (const passo of ['falar', 'ordenar', 'antes', 'depois', 'ultimo']) {
    const x = abre(6); let c = chefe(x); if (passo === 'falar' || passo === 'ordenar') tema(x); else ate(x, [1, 2, 3, 4, 5]); if (passo === 'ordenar') { x.faz(c, 'ordenar'); for (const q of x.S.d.r.quem) x.faz(c, 'por', { id: q }); }
    const R = x.S.d.r; if (passo === 'depois') { vira(x); vira(x); } if (passo === 'ultimo') for (let i = 0; i < 4; i++) vira(x);
    // O anfitrião não sai; se a posição for dele, troca de lugar.
    let q = passo === 'ultimo' ? 4 : 0; if (ind(x, R.quem[q]) === 1) { if (passo === 'ultimo' || passo === 'depois' || passo === 'antes') { const n = passo === 'ultimo' ? 0 : 1; [R.ordem[q], R.ordem[n]] = [R.ordem[n], R.ordem[q]]; [R.nums[R.ordem[q]], R.nums[R.ordem[n]]] = [R.nums[R.ordem[n]], R.nums[R.ordem[q]]]; } else q = 1; }
    const alvo = passo === 'falar' || passo === 'ordenar' ? R.quem[q] : R.ordem[q]; tira(x, ind(x, alvo));
    assert.equal(R.ordem.includes(alvo), passo === 'depois', passo); if (passo !== 'depois') assert.ok(!(alvo in R.nums));
    if (passo === 'ultimo') { assert.equal(x.ve(0).d.acabou, true); assert.equal(x.S.d.feitas.length, 1); }
    let i = 0; while (x.S.tela !== 'fim' && i++ < 200) { for (const k of [0, ...vivos(x)]) x.ve(k); x.faz(1, 'seguir'); } assert.equal(x.S.tela, 'fim');
  }
});
test('seguir em cada etapa; ordem incompleta é completada', () => {
  const x = abre(6); x.faz(1, 'seguir'); assert.equal(x.S.tela, 'falar'); x.faz(1, 'seguir'); assert.equal(x.S.tela, 'ordenar'); const q = x.S.d.r.quem[3]; x.faz(chefe(x), 'por', { id: q }); x.faz(1, 'seguir');
  assert.equal(x.S.tela, 'revelar'); assert.equal(x.S.d.r.ordem[0], q); assert.equal(new Set(x.S.d.r.ordem).size, 5); x.faz(1, 'seguir'); assert.equal(x.S.d.r.abertos, 1);
});
test('pacotes: só sai o que está ligado; volta de 9 com um pacote não repete tema', () => {
  for (const p of Object.keys(PACOTES)) { const x = abre(9, { pacotes: [p], rodadas: 'volta' }), v = []; while (x.S.tela !== 'fim') { v.push(...x.S.d.r.temas); tudo(x, [1, 2, 3, 4, 5, 6, 7, 8]); x.faz(1, 'proxima', { k: x.S.d.r.k }); } assert.equal(v.length, 18); assert.equal(new Set(v).size, 18); assert.ok(v.every(t => PACOTES[p].includes(t))); }
});
