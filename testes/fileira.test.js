import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { baralho } from '../jogos/fileira/regras.js'; import { grupo, jogadas, precisa, vence, vira } from '../public/jogos/fileira/grupos.js';
const cheia = { rodadas: 'todas' }, abre = (n, cfg) => { const x = sala('fileira', n, cfg); x.faz(1, 'comecar'); return x; };
const dev = (x, id) => +x.S.jog.find(j => j.id === id).dev.slice(1), vez = x => dev(x, x.S.d.vez), pts = x => x.S.jog.map(j => j.pontos);
const prontos = x => { for (const j of [...x.S.jog]) if (x.S.tela === 'virar') x.faz(+j.dev.slice(1), 'pronto', { k: x.S.d.k }); };
const C = (...v) => v.map(a => [a, a === 1 ? 2 : 1]), g = (...v) => grupo(C(...v));
// Monta a rodada na mão: mãos na ordem da vez.
const monta = (n, maos, cfg) => { const x = abre(n, cfg); prontos(x); x.S.d.ordem.forEach((id, i) => x.S.d.p[id].mao = C(...maos[i])); return x; };
const baixa = (x, de, ate = de) => x.faz(vez(x), 'baixar', { k: x.S.d.k, de, ate }), pega = (x, m = {}) => x.faz(vez(x), 'pegar', { k: x.S.d.k, ponta: 'e', virada: false, vao: 0, ...m });

test('baralho e mãos por número de pessoas', () => {
  for (const [n, total, cada] of [[2, 44, 11], [3, 36, 12], [4, 44, 11], [5, 45, 9]]) {
    const b = baralho(n); assert.equal(b.length, total); assert.equal(new Set(b.map(String)).size, total); assert.ok(b.every(([a, z]) => a < z && a >= 1 && z <= 10));
    const x = abre(n); assert.ok(Object.values(x.S.d.p).every(p => p.mao.length === cada));
    const dadas = [...Object.values(x.S.d.p).flatMap(p => p.mao), ...x.S.d.resto ?? []].map(c => [...c].sort((a, z) => a - z).join()); assert.deepEqual(dadas.sort(), b.map(String).sort());
  }
  assert.ok(!baralho(3).flat().includes(10)); assert.ok(!baralho(4).some(c => String(c) === '9,10')); assert.equal(baralho(5).flat().filter(v => v === 10).length, 9);
});
test('o que é grupo e o que vence o quê', () => {
  for (const v of [[1, 3], [1, 2, 4], [5, 5, 6], [3, 4, 3], [10, 1]]) assert.equal(g(...v), null, String(v));
  for (const v of [[7], [5, 5], [3, 4, 5], [5, 4, 3]]) assert.ok(g(...v), String(v));
  // Do mais fraco ao mais forte.
  const l = [[1], [2], [10], [1, 2], [2, 1], [9, 10], [1, 1], [10, 10], [1, 2, 3], [4, 3, 2], [8, 9, 10], [1, 1, 1], [10, 10, 10], [1, 2, 3, 4], [1, 1, 1, 1]].map(v => g(...v)), forca = [0, 1, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  l.forEach((a, i) => l.forEach((b, j) => assert.equal(vence(a, b), forca[i] > forca[j], `${i} ${j}`))); assert.ok(vence(l[0], null));
  assert.deepEqual(jogadas(C(3, 3, 4, 9), C(2, 2)), [[0, 1]]); assert.deepEqual(jogadas(C(3, 3, 4, 9), C(3, 3)), []);
});
test('a frase do que vence está certa', () => {
  assert.equal(precisa(C(4)), 'Vence com 5 para cima ou com um grupo de 2 ou mais.'); assert.equal(precisa(C(9)), 'Vence com o 10 ou com um grupo de 2 ou mais.');
  assert.equal(precisa(C(5, 5, 5)), 'Vence com 3 iguais acima de 5 ou com 4 ou mais.'); assert.equal(precisa(C(3, 4)), 'Vence com 2 iguais, 2 em sequência a partir do 4 ou com 3 ou mais.');
  assert.equal(precisa(C(10, 9)), 'Vence com 2 iguais ou com 3 ou mais.');
});
test('virar a mão: só no começo, uma vez, sem mudar a ordem', () => {
  const x = abre(3), id = x.S.jog[0].id, antes = structuredClone(x.S.d.p[id].mao);
  x.faz(1, 'pronto', { k: x.S.d.k, virada: true }); assert.deepEqual(x.S.d.p[id].mao, antes.map(vira));
  assert.throws(() => x.faz(1, 'pronto', { k: x.S.d.k, virada: true }), /já escolheu/); assert.equal(x.S.tela, 'virar');
  prontos2(x); assert.equal(x.S.tela, 'vez'); assert.equal(x.S.d.vez, x.S.d.comeca); assert.throws(() => x.faz(1, 'pronto', { k: x.S.d.k }), /já começou/);
});
function prontos2(x) { for (const i of [2, 3]) x.faz(i, 'pronto', { k: x.S.d.k }); }
test('baixar, vencer, pegar, encaixar e fichas', () => {
  const x = monta(3, [[3, 4, 9, 9, 1], [5, 5, 7, 1], [2, 8, 8, 8]]), [a, b, c] = x.S.d.ordem, p = x.S.d.p;
  assert.throws(() => pega(x), /vazia/); assert.throws(() => baixa(x, 1, 2), /iguais ou em sequência/); assert.throws(() => baixa(x, 0, 9), /Escolha/); assert.throws(() => baixa(x, 1, 0), /Escolha/);
  baixa(x, 0, 1); assert.equal(x.S.d.vez, b); assert.throws(() => baixa(x, 2), /não vence/);
  baixa(x, 0, 1); assert.equal(p[b].fichas, 2); assert.equal(p[a].fichas, 0);
  x.S.d.mesa = [[5, 2], [5, 6]]; assert.throws(() => pega(x, { ponta: 'x' }), /pontas/); assert.throws(() => pega(x, { vao: 5 }), /encaixar/);
  pega(x, { ponta: 'd', virada: true, vao: 1 }); assert.deepEqual(p[c].mao.map(z => z[0]), [2, 6, 8, 8, 8]); assert.deepEqual(p[c].mao[1], [6, 5]); assert.equal(p[b].fichas, 3); assert.deepEqual(x.S.d.mesa, [[5, 2]]);
  // Mesa esvaziada: o próximo baixa o que quiser.
  pega(x, { vao: 0 }); assert.equal(x.S.tela, 'placar'); // os outros dois pegaram em seguida
  assert.deepEqual(x.S.d.res.l, [{ id: a, ganhou: 0, perdeu: 4, mao: 4 }, { id: b, ganhou: 4, perdeu: 0, mao: 2 }, { id: c, ganhou: 0, perdeu: 5, mao: 5 }]); assert.equal(x.S.jog.find(j => j.id === b).pontos, 4);
});
test('mesa esvaziada antes de todos pegarem: o seguinte baixa qualquer coisa', () => {
  const x = monta(4, [[9, 1, 1], [2, 3], [1, 4], [5, 7]]); baixa(x, 0); pega(x); assert.equal(x.S.d.mesa.length, 0); assert.throws(() => pega(x), /vazia/); baixa(x, 0); assert.equal(x.S.d.p[x.S.d.dono].fichas, 0); assert.equal(x.S.tela, 'vez');
});
test('dobradinha: só se der para baixar, uma por rodada, e a rodada segue', () => {
  const x = monta(3, [[7, 7, 1, 1], [6, 7, 2, 4], [1, 1, 3, 3]]), [a, b] = x.S.d.ordem, p = x.S.d.p; baixa(x, 0, 1);
  p[b].mao = C(2, 4); assert.throws(() => pega(x, { dobra: true, vao: 2, virada: true }), /nada vence/); assert.equal(p[a].fichas, 0); assert.ok(p[b].dobra);
  p[b].mao = C(6, 7, 2, 4); pega(x, { dobra: true, vao: 2 }); assert.equal(x.S.d.vez, b); assert.equal(p[a].fichas, 1); assert.throws(() => pega(x), /precisa baixar/);
  baixa(x, 1, 2); assert.equal(p[b].fichas, 1); assert.equal(p[b].dobra, false); assert.equal(x.S.d.seguidas, 0); assert.equal(x.S.d.dono, b);
  pega(x); assert.throws(() => pega(x, { dobra: 1, vao: 99 }), /encaixar/); x.S.d.p[x.S.d.vez].dobra = false; assert.throws(() => pega(x, { dobra: true }), /já fez/);
});
test('acabou a mão: fim na hora, sem perder pontos', () => {
  const x = monta(3, [[5, 6], [1, 2, 3], [4]]), [a, b, c] = x.S.d.ordem; baixa(x, 0, 1); assert.equal(x.S.tela, 'placar'); assert.equal(x.S.d.res.motivo, 'acabou');
  assert.deepEqual(x.S.d.res.l.map(l => l.ganhou - l.perdeu), [0, -3, -1]); assert.equal(x.S.d.res.quem, a);
});
test('dupla: três pegadas, continua na vez, sem ficha para o outro, e a segunda metade do baralho', () => {
  const x = monta(2, [[9, 9, 9, 1, 3], [2, 4, 6]]), [a, b] = x.S.d.ordem, p = x.S.d.p, resto = structuredClone(x.S.d.resto); assert.equal(resto.length, 22);
  baixa(x, 0, 2); assert.throws(() => pega(x, { dobra: true }), /não há dobradinha/);
  pega(x, { virada: true, vao: 0 }); assert.equal(x.S.d.vez, b); assert.equal(p[a].fichas, 0); assert.equal(p[b].pega, 2);
  pega(x, { vao: 0 }); pega(x, { vao: 0 }); assert.equal(p[b].pega, 0); assert.equal(x.S.d.vez, b); assert.equal(x.S.d.mesa.length, 0); assert.equal(x.S.tela, 'vez'); baixa(x, 0, 1); assert.equal(x.S.d.vez, a);
  // Sem pegadas e sem vencer: a rodada acaba sozinha.
  p[b].mao = C(2, 4); p[a].mao = C(10, 10, 10, 1); baixa(x, 0, 2); assert.equal(x.S.tela, 'placar'); assert.equal(x.S.d.res.quem, a); assert.deepEqual(x.S.d.res.l.map(l => [l.ganhou, l.perdeu]), [[5, 0], [0, 2]]);
  x.faz(1, 'proxima'); assert.deepEqual(x.S.d.ordem.flatMap(id => x.S.d.p[id].mao), resto); assert.equal(x.S.d.comeca, b); assert.equal(x.S.d.resto, null); assert.ok(Object.values(x.S.d.p).every(q => q.pega === 3));
});
const sorteado = l => l[Math.random() * l.length | 0];
test('mil partidas sorteadas: acabam, as contas fecham e a mão alheia não vaza', () => {
  const motivos = {}; let maior = 0, jog = 0;
  for (let t = 0; t < 1000; t++) {
    const n = 2 + t % 4, x = abre(n, cheia), d = x.S.d, quer = Math.random(); let rodadas = 0, i = 0, soma = Array(n).fill(0);
    while (x.S.tela !== 'fim') {
      assert.ok(i++ < 5000, 'não acaba');
      if (x.S.tela === 'virar') { for (let q = 1; q <= n; q++) x.faz(q, 'pronto', { k: d.k, virada: Math.random() < .5 }); continue; }
      if (x.S.tela === 'placar') { rodadas++; motivos[d.res.motivo] = (motivos[d.res.motivo] ?? 0) + 1; d.res.l.forEach(l => { const q = x.S.jog.findIndex(j => j.id === l.id); soma[q] += l.ganhou - l.perdeu; assert.ok(l.id !== d.res.quem || !l.perdeu); }); assert.deepEqual(pts(x), soma); x.faz(1, 'proxima'); continue; }
      jog++; const id = d.vez, p = d.p[id], q = vez(x), l = d.deve || !d.mesa.length || Math.random() < .3 + quer * .7 ? jogadas(p.mao, d.mesa) : [];
      assert.ok(d.mesa.length === 0 || grupo(d.mesa));
      if (l.length) { const m = l.reduce((a, b) => b[1] - b[0] > a[1] - a[0] ? b : a); const [de, ate] = Math.random() < .7 ? m : sorteado(l), ordem = p.mao.filter((_, z) => z < de || z > ate).map(String); x.faz(q, 'baixar', { k: d.k, de, ate }); assert.deepEqual(d.p[id].mao.map(String), ordem); }
      else if (n > 2 || p.pega) { const m = { k: d.k, ponta: sorteado(['e', 'd']), virada: Math.random() < .5, vao: Math.random() * (p.mao.length + 1) | 0 }; try { x.faz(q, 'pegar', { ...m, dobra: Math.random() < .3 }); } catch (e) { assert.match(e.message, /obradinha|nada vence/); x.faz(q, 'pegar', m); } }
      else { const s = jogadas(p.mao, d.mesa); assert.ok(s.length); x.faz(q, 'baixar', { k: d.k, de: s[0][0], ate: s[0][1] }); }
      maior = Math.max(maior, ...Object.values(d.p).map(z => z.mao.length));
      if (t < 60) { const maos = Object.entries(d.p); for (let k = 0; k <= n; k++) { const v = JSON.stringify(x.ve(k).d); assert.ok(!v.includes('resto')); for (const [de, z] of maos) if (x.S.tela === 'vez' && z.mao.length > 3) assert.equal(v.includes(JSON.stringify(z.mao)), k > 0 && x.S.jog[k - 1].id === +de); } }
    }
    assert.equal(rodadas, n);
  }
  console.log(`mão mais comprida: ${maior}; ${(jog / 1000 / 3.5).toFixed(0)} jogadas por rodada; fins:`, motivos);
});
test('visão: telão, quem assiste e quem é da sala não recebem mão alheia nem o que sobrou do baralho', () => {
  const x = abre(2); for (const tela of ['virar', 'vez', 'placar']) {
    while (x.S.tela !== tela) x.faz(1, 'seguir');
    for (let k = 0; k <= 2; k++) { const d = x.ve(k).d; assert.deepEqual(d.mao, k && tela !== 'placar' ? x.S.d.p[x.S.jog[k - 1].id].mao : undefined); assert.ok(!('p' in d) && !('resto' in d)); assert.ok(d.quem.every(q => Object.keys(q).join() === 'id,n,fichas,dobra,pega')); }
  }
});
test('toque repetido, fora da vez ou atrasado não vale', () => {
  const x = monta(3, [[3, 4, 9], [5, 5, 7], [2, 8, 8]]), k = x.S.d.k, q = vez(x), outro = dev(x, x.S.d.ordem[1]);
  assert.throws(() => x.faz(outro, 'baixar', { k, de: 0, ate: 0 }), /sua vez/); assert.throws(() => x.faz(q, 'baixar', { k: k - 1, de: 0, ate: 0 }), /mudou/); assert.throws(() => x.faz(q, 'proxima'), /etapa/);
  for (const m of [{ de: '0', ate: 0 }, { de: -1, ate: 0 }, { de: .5, ate: 1 }, {}, { de: null, ate: [] }]) assert.throws(() => x.faz(q, 'baixar', { k, ...m }), /Escolha/);
  x.faz(q, 'baixar', { k, de: 0, ate: 0 }); assert.throws(() => x.faz(q, 'baixar', { k, de: 0, ate: 0 }), /sua vez/);
});
test('tempo por vez joga sozinho e a rodada parada acaba', () => {
  for (const n of [2, 3, 4, 5]) { const x = abre(n, { tempo: 45, rodadas: 1 }); assert.ok(x.S.fimEm); let i = 0; while (x.S.tela !== 'placar') { assert.equal(x.S.fimEm, x.agora + 45000); x.zera(); assert.ok(i++ < 60); } assert.equal(x.S.fimEm, null); x.faz(1, 'proxima'); assert.equal(x.S.tela, 'fim'); }
  const y = monta(3, [[3, 4, 9], [5, 5, 7], [2, 8, 8]]); assert.equal(y.S.fimEm, null); y.faz(1, 'seguir'); assert.deepEqual(y.S.d.mesa.map(c => c[0]), [3]); y.faz(1, 'seguir'); assert.equal(y.S.d.mesa.length, 0);
  // Dobradinha pela metade: o relógio baixa.
  const z = monta(3, [[7, 7, 1], [7, 2, 4], [1, 3, 5]]); baixa(z, 0, 1); pega(z, { dobra: true, vao: 0 }); const b = z.S.d.vez; z.faz(1, 'seguir'); assert.equal(z.S.d.dono, b); assert.equal(z.S.d.deve, false);
});
test('número de rodadas', () => { for (const [n, r, e] of [[2, 'normal', 2], [3, 'normal', 3], [4, 'normal', 2], [5, 'normal', 2], [2, 'todas', 2], [5, 'todas', 5], [5, 2, 2], [2, 1, 1]]) assert.equal(abre(n, { rodadas: r }).ve(0).d.total, e); for (const n of [2, 3, 4, 5]) assert.equal(abre(n).ve(0).d.total, n === 3 ? 3 : 2); });
test('alguém sai: rodada sem valor, cartas novas, segue até o fim', () => {
  for (const n of [3, 4, 5]) for (const etapa of ['virar', 'vez', 'placar']) for (let q = 2; q <= n; q++) for (let r = 0; r < n; r++) {
    const x = abre(n, cheia); while (x.S.d.rodada <= r || x.S.tela !== etapa) x.faz(1, 'seguir');
    const antes = Object.fromEntries(x.S.jog.map(j => [j.id, j.pontos])), id = x.S.jog[q - 1].id; x.faz(1, 'tirar', { id });
    assert.ok(!x.S.d.ordem.includes(id) && x.S.d.comeca !== id || etapa === 'placar'); for (const j of x.S.jog) assert.equal(j.pontos, antes[j.id]);
    if (etapa !== 'placar') { assert.equal(x.S.tela, 'virar'); assert.match(x.ve(1).d.nota, /saiu/); assert.equal(x.S.d.p[x.S.jog[0].id].mao.length, [, , 11, 12, 11][n - 1]); }
    let i = 0; while (x.S.tela !== 'fim') { for (let k = 0; k < x.S.jog.length; k++) JSON.stringify(x.ve(k)); x.faz(1, 'seguir'); assert.ok(i++ < 300); }
  }
});
