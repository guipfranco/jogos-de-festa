import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal, entrar } from '../nucleo.js'; import { ficam } from '../jogos/fatos/regras.js'; import { PACOTES } from '../jogos/fatos/conteudo.js'; import { escreve, le } from '../public/jogos/fatos/numero.js'; import { JOGOS } from '../jogos/indice.js'; import telas from '../public/jogos/fatos/telas.js';
const Q = { t: 'Quantos tios você tem?', um: 'tio', varios: 'tios', min: 0, max: 1e6, dec: 0 };
const dev = (x, id) => +x.S.jog.find(j => j.id === id).dev.slice(1), id = (x, i) => x.S.jog.find(j => j.dev === 'd' + i).id;
const abre = (n, cfg) => { const x = sala('fatos', n, cfg); x.faz(1, 'comecar'); x.S.d.q = Q; return x; };
const responde = (x, i, v) => x.faz(i, 'responder', { k: String(x.S.d.k), v: String(v) });
const poe = (x, p) => x.faz(dev(x, x.S.d.vez), 'colocar', { k: x.S.d.k, n: x.S.d.fila.length, p });
const fica = x => x.faz(dev(x, x.S.d.vez), 'ajustar', { k: x.S.d.k, n: x.S.d.fila.length - 1, p: x.S.d.fila.indexOf(x.S.d.vez) });
const abrir = (x, i = 1) => x.faz(i, 'abrir', { k: x.S.d.k, n: x.S.d.vistas });
// Responde na ordem da rodada e empilha cada seta em cima: a fila fica igual à lista de valores.
const joga = (x, vs) => { const o = x.S.d.ordem.map(i => dev(x, i)); o.forEach((i, k) => responde(x, i, vs[k])); while (x.S.tela === 'colocar') poe(x, x.S.d.fila.length); return o; };

test('perguntas: 200 ou mais, 12 por temático, sem repetir, limites e unidades válidos', () => {
  const ids = JOGOS.fatos.info.cfg.pacotes.opcoes.map(o => o[0]), visto = new Set(); assert.deepEqual(Object.keys(PACOTES), ids); assert.ok(PACOTES.geral.length >= 200, String(PACOTES.geral.length));
  assert.deepEqual(JOGOS.fatos.info.cfg.pacotes, JOGOS.espioes.info.cfg.pacotes);
  for (const p of ids) { assert.ok(PACOTES[p].length >= 12, p); for (const q of PACOTES[p]) {
    const k = normal(q.t); assert.ok(!visto.has(k), q.t); visto.add(k); assert.ok(q.t.length <= 90 && /^\p{Lu}/u.test(q.t) && /[?.]$/.test(q.t) && !/["'<>&]|\s{2}/.test(q.t), q.t);
    assert.ok(Number.isInteger(q.min) && Number.isInteger(q.max) && q.min >= 0 && q.max > q.min && [0, 1].includes(q.dec) && typeof q.um === 'string' && typeof q.varios === 'string', q.t);
    if (/^De 0 a 100/.test(q.t)) assert.deepEqual([q.min, q.max, q.um], [0, 100, ''], q.t);
  } }
});
test('número: vírgula, ponto de milhar, limites, casas', () => {
  const p = { ...Q, dec: 1, max: 5000 }, v = (t, q = p) => le(t, q).v;
  assert.deepEqual([v('7,5'), v('7.5'), v(' 1.500 '), v('1.500,5'), v('0'), v('R$ 30'), v('007')], [7.5, 7.5, 1500, 1500.5, 0, 30, 7]);
  for (const t of ['', ' ', '-1', 'dez', '1e3', 'Infinity', 'NaN', '1,2,3', '1,25', '5001', '9'.repeat(12), null, undefined, 5, {}, [], ['5']]) assert.ok(le(t, p).erro, String(t));
  assert.ok(le('7,5', Q).erro); assert.ok(le('3', { ...Q, min: 5 }).erro); assert.equal(v('2,0', Q), 2);
  assert.deepEqual([[0, Q], [1, Q], [1500, Q], [1.5, { ...Q, um: 'hora', varios: 'horas' }], [2500, { ...Q, um: 'R$' }], [40, { ...Q, um: '', varios: '' }]].map(a => escreve(...a)), ['0 tios', '1 tio', '1.500 tios', '1,5 hora', 'R$ 2.500', '40']);
});
test('pontos: tira o mínimo de setas; empate vale; exemplo do livreto', () => {
  const n = l => ficam(l).length; assert.equal(n([20, 30, 50, 30, 60]), 4); assert.equal(n([20, 50, 30, 40, 60]), 4); assert.equal(n([5, 5, 5, 5]), 4); assert.equal(n([4, 3, 2, 1]), 1); assert.equal(n([]), 0); assert.equal(n([10, 90, 20, 30]), 3);
  for (let r = 0; r < 500; r++) { // contra a força bruta
    const l = Array.from({ length: 8 }, () => Math.floor(Math.random() * 7)); let melhor = 0;
    for (let b = 0; b < 256; b++) { const s = l.filter((_, i) => b >> i & 1); if (s.every((x, i) => !i || x >= s[i - 1])) melhor = Math.max(melhor, s.length); }
    const f = ficam(l); assert.equal(f.length, melhor, l.join()); assert.ok(f.every((i, k) => !k || i > f[k - 1] && l[i] >= l[f[k - 1]]));
  }
});
for (const n of [4, 8]) test('partida inteira, ' + n, () => {
  const x = abre(n, { rodadas: 8 }), comecou = [];
  for (let r = 1; r <= 8; r++) {
    x.S.d.q = Q; assert.equal(x.S.d.rodada, r); assert.equal(x.S.fimEm, x.agora + 60000); comecou.push(x.S.d.ordem[0]);
    joga(x, r === 1 ? [3, 1, 2, 2, 5, 5, 6, 7] : [1, 2, 3, 4, 5, 6, 7, 8]); assert.equal(x.S.tela, 'ajuste'); assert.equal(x.S.d.vez, comecou.at(-1)); assert.equal(x.S.d.fila[0], x.S.d.vez); fica(x);
    for (let i = 0; i < n; i++) { assert.equal(x.S.tela, 'revelar'); assert.equal(x.S.fimEm, null); abrir(x, 1 + i); }
    assert.equal(x.S.tela, 'resultado'); assert.equal(x.S.d.res.pts, r === 1 ? n - 1 : n); x.faz(2, 'proxima', { k: x.S.d.k });
  }
  assert.equal(x.S.tela, 'fim'); assert.equal(new Set(comecou.slice(0, n)).size, n); const d = x.ve(0).d; assert.deepEqual([d.pts, d.de, d.feitas.length], [8 * n - 1, 8 * n, 8]);
});
test('padrão: cinco perguntas', () => { const x = abre(4); let n = 0; while (x.S.tela !== 'fim') { joga(x, [1, 2, 3, 4]); fica(x); while (x.S.tela === 'revelar') abrir(x); n++; x.faz(1, 'proxima', { k: x.S.d.k }); if (x.S.tela !== 'fim') x.S.d.q = Q; } assert.equal(n, 5); });
// h de mentira, só para ler o texto das telas.
const hTela = { esc: String, nome: i => 'P' + i, cor: () => '#000', gente: () => '', botao: t => t, plural: (n, a, b) => n + ' ' + (n === 1 ? a : b), telao: true, assiste: false };
test('abertura das setas: diz que uma vai sair, sem acusar quem', () => {
  const x = abre(4); joga(x, [9, 1, 2, 3]); fica(x); const fala = () => telas.revelar(x.ve(0), hTela); abrir(x); assert.match(fala(), /É a primeira/); abrir(x); assert.match(fala(), /É menor que a anterior\. Uma das setas vai sair\./); assert.doesNotMatch(fala(), /Quebrou/);
  abrir(x); assert.match(fala(), /Cabe na ordem/); abrir(x); assert.deepEqual(x.S.d.res.fila.filter(f => !f.fica).map(f => f.v), [9]);
  // 3 é maior que a anterior, mas não cabe com 1, 5 e 9.
  const y = abre(5); joga(y, [1, 5, 9, 2, 3]); fica(y); for (let i = 0; i < 4; i++) abrir(y); assert.match(telas.revelar(y.ve(0), hTela), /É menor que a anterior\. Uma/); const l = y.ve(0); l.d.abertas.push({ id: y.S.d.fila[4], v: 3 }); l.d.fila = [...l.d.fila, 99]; Object.assign(l.d, { cabe: false, certas: 3 }); assert.match(telas.revelar(l, hTela), /Ainda não cabe com as de baixo\. 2 setas vão sair\./);
});
test('fim: elogio desconta o acaso e conta as filas perfeitas', () => {
  const fim = (n, pts) => telas.fim({ d: { pts: pts.reduce((a, b) => a + b), de: n * pts.length, total: 5, feitas: pts.map(p => ({ t: 'Q', pts: p, de: n })) } }, hTela);
  assert.match(fim(4, [3, 3, 2, 2, 2]), /Hora de conversar/); assert.match(fim(8, [6, 6, 6, 6, 6]), /se conhecem bem/); assert.match(fim(4, [4, 4, 4, 4, 4]), /Perfeito/); assert.match(fim(4, [4, 3, 4, 2, 4]), /<b>3<\/b> de 5/); assert.match(telas.fim({ d: { pts: 0, de: 0, total: 5, feitas: [] } }, hTela), /Nenhuma/);
});
test('quem começou muda só a própria seta; outros não', () => {
  const x = abre(4), o = joga(x, [9, 1, 2, 3]), antes = [...x.S.d.fila];
  assert.throws(() => x.faz(o[1], 'ajustar', { k: x.S.d.k, n: 3, p: 0 }), /começou/); for (const m of [{ p: 4 }, { p: -1 }, { p: 1.5 }, { p: '1' }, {}]) assert.throws(() => x.faz(o[0], 'ajustar', { k: x.S.d.k, n: 3, ...m }));
  x.faz(o[0], 'ajustar', { k: x.S.d.k, n: 3, p: 3 }); assert.deepEqual(x.S.d.fila, [...antes.slice(1), antes[0]]); for (let i = 0; i < 4; i++) abrir(x); assert.equal(x.S.d.res.pts, 4);
});
test('segredo: resposta alheia nunca sai antes de abrir', () => {
  const x = abre(5), vs = { 1: 71111, 2: 72222, 3: 73333, 4: 74444, 5: 75555 }; entrar(x.S, 'd6', 'Chegou depois');
  const olha = () => { const vistas = x.S.tela === 'revelar' ? x.S.d.fila.slice(0, x.S.d.vistas) : []; for (let k = 0; k <= 6; k++) { const t = JSON.stringify(x.ve(k)); for (let i = 1; i <= 5; i++) { const pode = x.S.tela === 'resultado' || vistas.includes(id(x, i)) || i === k && x.S.tela !== 'revelar'; if (!pode) assert.ok(!t.includes(vs[i]), `${x.S.tela}: resposta de ${i} vazou para ${k}`); } } };
  for (let i = 1; i <= 5; i++) { responde(x, i, vs[i]); olha(); } assert.match(JSON.stringify(x.ve(2)), /72222/);
  while (x.S.tela === 'colocar') { poe(x, 0); olha(); } olha(); fica(x); olha(); assert.ok(!JSON.stringify(x.ve(0)).includes('"res"'));
  while (x.S.tela === 'revelar') { abrir(x); olha(); } assert.match(JSON.stringify(x.ve(0)), /71111/);
});
test('ação fora de hora, repetida ou inválida', () => {
  const x = abre(4), k = x.S.d.k, o = x.S.d.ordem.map(i => dev(x, i)); responde(x, 1, 5); assert.throws(() => responde(x, 1, 6), /já respondeu/); assert.throws(() => x.faz(1, 'pular', { k }), /já respondeu/);
  for (const v of ['', 'abc', '-3', '9999999', '1,5']) assert.throws(() => responde(x, 2, v)); assert.throws(() => x.faz(2, 'responder', { k, v: { a: 1 } })); assert.throws(() => x.faz(2, 'responder', { k: k + 1, v: '3' }), /mudou/);
  assert.throws(() => x.faz(2, 'mudar', { k })); for (const a of ['colocar', 'ajustar', 'abrir', 'proxima']) assert.throws(() => x.faz(2, a, { k, n: 0, p: 0 }), /passou/);
  assert.throws(() => x.faz(o[1], 'trocar', { k }), /começa/); x.faz(o[0], 'trocar', { k }); assert.throws(() => x.faz(o[0], 'trocar', { k }), /já mudou/); assert.deepEqual([x.S.d.ok, x.S.d.resp], [[], {}]); x.S.d.q = Q;
  responde(x, 1, 5); x.faz(1, 'mudar', { k: x.S.d.k }); responde(x, 1, 7); assert.equal(x.S.d.resp[id(x, 1)], 7); for (const i of [2, 3, 4]) responde(x, i, i);
  assert.throws(() => responde(x, 2, 3), /passou/); const v = dev(x, x.S.d.vez), nv = o.find(i => i !== v), m = { k: x.S.d.k, n: 1, p: 0 };
  assert.throws(() => x.faz(nv, 'colocar', m), /sua vez/); for (const e of [{ p: 2 }, { p: -1 }, { p: '0' }, { p: .5 }, { p: null }, { n: 0 }, { k: 0 }]) assert.throws(() => x.faz(v, 'colocar', { ...m, ...e }));
  x.faz(v, 'colocar', m); assert.throws(() => x.faz(v, 'colocar', { ...m, n: 2 }), /sua vez/); while (x.S.tela === 'colocar') poe(x, 0); fica(x);
  x.faz(1, 'abrir', { k: x.S.d.k, n: 0 }); assert.throws(() => x.faz(2, 'abrir', { k: x.S.d.k, n: 0 }), /já abriu/); assert.equal(x.S.d.vistas, 1);
});

test('prazo: quem não responde fica de fora; quem não coloca perde o ponto; sem limite não tem prazo', () => {
  let x = abre(5, { tempo: 30 }), o = x.S.d.ordem.map(i => dev(x, i)); [1, 2, 3].forEach(k => responde(x, o[k], k)); x.faz(o[4], 'pular', { k: x.S.d.k }); assert.equal(x.ve(o[4]).d.fora, true);
  x.faz(o[3], 'mudar', { k: x.S.d.k }); x.passa(30); assert.equal(x.S.tela, 'colocar'); assert.equal(x.S.d.abre, id(x, o[1])); // a resposta antiga de quem ia mudar vale
  x.zera(); assert.deepEqual(x.S.d.sem, [id(x, o[2])]); poe(x, 1); assert.equal(x.S.tela, 'ajuste'); x.zera(); assert.equal(x.S.tela, 'revelar'); abrir(x); abrir(x); assert.deepEqual([x.S.d.res.pts, x.S.d.res.de], [2, 3]);
  x = abre(4); responde(x, 1, 3); x.zera(); assert.equal(x.S.tela, 'responder'); assert.equal(x.S.d.rodada, 2); assert.equal(x.S.d.feitas.length, 0); assert.match(x.ve(0).d.nota, /não valeu/);
  x = abre(4, { tempo: 0 }); assert.equal(x.S.fimEm, null); joga(x, [1, 2, 3, 4]); assert.equal(x.S.fimEm, null);
});
test('gente saindo em cada etapa', () => {
  const tira = (x, i) => x.faz(1, 'tirar', { id: id(x, i) }), ok = x => { const vivos = x.S.jog.map(j => j.id), d = x.S.d; if (x.S.tela !== 'resultado') for (const l of [d.fila, d.espera, d.ok, d.ordem, d.sem]) assert.ok(l.every(i => vivos.includes(i))); if (['colocar', 'ajuste'].includes(x.S.tela)) assert.ok(vivos.includes(d.vez)); for (let k = 0; k <= 6; k++) x.ve(k); let n = 0; while (x.S.tela !== 'fim' && n++ < 400) x.faz(1, 'seguir'); assert.equal(x.S.tela, 'fim'); };
  for (let r = 0; r < 60; r++) {
    // Só falta quem sai.
    let x = abre(6); for (let i = 1; i < 6; i++) responde(x, i, i); tira(x, 6); assert.equal(x.S.tela, 'colocar'); ok(x);
    for (let passos = 0; passos < 14; passos++) for (const qual of ['vez', 'abre', 'outra']) {
      x = abre(6); for (let i = 1; i <= 6; i++) responde(x, i, i * 3 % 5); for (let k = 0; k < passos; k++) if (x.S.tela === 'colocar') poe(x, 0); else if (x.S.tela === 'ajuste') fica(x); else if (x.S.tela === 'revelar') abrir(x);
      const a = x.S.d[qual] ?? x.S.d.fila.at(r % x.S.d.fila.length), i = dev(x, a); if (i === 1) continue; const seguinte = x.S.d.ordem.filter(q => q !== a && q !== x.S.d.ordem[0])[0], antes = x.S.tela, vistas = x.S.d.fila.slice(0, x.S.d.vistas).filter(q => q !== a);
      tira(x, i); if (x.S.tela === 'revelar') assert.deepEqual(x.S.d.fila.slice(0, x.S.d.vistas), vistas); if (antes !== 'resultado') assert.equal(x.S.jog.length, 5);
      const y = structuredClone(x.S); while (x.S.d.rodada === 1) x.faz(1, 'seguir'); assert.equal(x.S.d.ordem[0], seguinte, antes + ' ' + qual); assert.equal(new Set(x.S.d.ordem).size, 5); Object.assign(x.S, y); ok(x);
    }
    // Quem começa sai antes de responder: começa o seguinte.
    x = abre(5); const [a, b] = x.S.d.ordem; if (dev(x, a) !== 1) { tira(x, dev(x, a)); assert.equal(x.S.d.ordem[0], b); assert.equal(x.ve(0).d.comeca, b); }
  }
  const x = abre(4); x.faz(1, 'tirar', { id: id(x, 3) }); assert.equal(x.S.tela, 'lobby');
});
test('cada pacote sozinho sustenta 12 perguntas sem repetir', () => {
  for (const p of Object.keys(PACOTES)) { const x = sala('fatos', 4, { pacotes: [p], rodadas: 12 }), v = []; x.faz(1, 'comecar'); while (x.S.tela !== 'fim') { v.push(x.S.d.q.t); x.faz(1, 'seguir'); } assert.equal(new Set(v).size, 12); assert.ok(v.every(t => PACOTES[p].some(q => q.t === t))); }
});
