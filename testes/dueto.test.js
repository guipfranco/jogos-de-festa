import test from 'node:test'; import assert from 'node:assert/strict'; import { sala } from './ajuda.js';
const abre = cfg => { const x = sala('dueto', 2, cfg); x.faz(1, 'comecar'); return x; };
const ap = (x, l) => +x.S.jog.find(j => j.id === x.S.d.lados[l]).dev.slice(1); // aparelho de um lado
const acha = (x, l, t) => x.S.d.chave[l].findIndex((y, i) => y === t && !x.S.d.achada[i] && !x.S.d.erro[i][1 - l]);
const dica = (x, l = x.S.d.de ?? 0, n = 2) => x.faz(ap(x, l), 'dica', { palavra: 'zzz', n });
const toca = (x, l, i) => { x.faz(ap(x, l), 'marca', { i }); x.faz(ap(x, l), 'confirma', { i }); };
const ateRisco = x => { while (x.S.tela !== 'risco') x.faz(1, 'seguir'); };

test('chaves: 9 certas, 13 neutras e 3 armadilhas; 15 no total e a sobreposição do original', () => {
  for (let r = 0; r < 20; r++) {
    const { chave, pal } = abre().S.d, c = (a, b) => pal.filter((_, i) => chave[0][i] === a && chave[1][i] === b).length;
    assert.equal(new Set(pal).size, 25); for (const k of chave) assert.deepEqual([0, 1, 2].map(t => k.filter(x => x === t).length), [9, 13, 3]);
    assert.deepEqual([[0, 0], [0, 2], [2, 0], [2, 2], [0, 1], [1, 0], [2, 1], [1, 2], [1, 1]].map(p => c(...p)), [3, 1, 1, 1, 5, 5, 1, 1, 7]);
  }
});
test('partida inteira ganha: qualquer um começa, alterna, e quem completou a chave não dá mais dica', () => {
  for (let r = 0; r < 30; r++) {
    const x = abre(); assert.equal(x.S.d.de, null); for (const i of [1, 2]) assert.equal(x.ve(i).d.papel, 'dica'); let quem = r % 2, n = 0;
    while (x.S.tela !== 'fim') {
      assert.ok(n++ < 9); dica(x, quem); assert.equal(x.S.d.de, quem); const alvo = 1 - quem;
      for (let k = 0; k < 4 && x.S.tela === 'palpites'; k++) toca(x, alvo, acha(x, quem, 0));
      if (x.S.tela === 'palpites') x.faz(ap(x, alvo), 'parar');
      if (x.S.tela === 'dica') { const sobra = x.S.d.chave[1 - quem].some((t, i) => !t && !x.S.d.achada[i]); assert.equal(x.S.d.de, sobra ? 1 - quem : quem); quem = x.S.d.de; }
    }
    assert.equal(x.S.d.venceu, true); assert.deepEqual(x.S.dueto, { ganhas: 1, jogadas: 1 }); assert.equal(x.ve(0).d.faltam, 0); x.faz(1, 'comecar'); assert.equal(x.S.tela, 'dica'); assert.equal(x.S.d.hist.length, 0);
  }
});
test('sem limite de acertos; a chave completa passa a vez', () => {
  const x = abre(); dica(x, 0, 1); for (let k = 0; k < 9; k++) { assert.equal(x.S.tela, 'palpites'); toca(x, 1, acha(x, 0, 0)); }
  assert.equal(x.S.tela, 'dica'); assert.equal(x.S.d.de, 1); assert.equal(x.S.d.vezes, 8); assert.equal(x.S.d.hist[0].ok, 9); assert.deepEqual(x.ve(0).d.completa, [true, false]);
  dica(x); toca(x, 0, acha(x, 1, 1)); assert.equal(x.S.d.de, 1); assert.equal(x.S.d.vezes, 7);
});
test('neutra gasta a vez e só fecha para quem errou', () => {
  const x = abre(); dica(x, 0); const i = x.S.d.chave[0].findIndex((t, k) => t === 1 && x.S.d.chave[1][k] === 0);
  toca(x, 1, i); assert.equal(x.S.tela, 'dica'); assert.equal(x.S.d.vezes, 8); assert.deepEqual(x.S.d.erro[i], [false, true]); assert.equal(x.S.d.de, 1);
  dica(x); toca(x, 0, i); assert.ok(x.S.d.achada[i]); x.faz(ap(x, 0), 'parar'); dica(x);
  const j = acha(x, 0, 1); x.S.d.erro[j][1] = true; assert.throws(() => x.faz(ap(x, 1), 'marca', { i: j }), /já tentou/); assert.throws(() => x.faz(ap(x, 1), 'marca', { i }), /já foi achada/);
});
test('armadilha perde na hora; vale a chave de quem deu a dica, não a de quem toca', () => {
  let x = abre(); dica(x, 0); toca(x, 1, acha(x, 0, 2)); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.venceu, false); assert.deepEqual(x.S.dueto, { ganhas: 0, jogadas: 1 });
  x = abre(); dica(x, 0); toca(x, 1, x.S.d.chave[0].findIndex((t, i) => t === 0 && x.S.d.chave[1][i] === 2)); assert.equal(x.S.tela, 'palpites'); assert.equal(x.ve(0).d.faltam, 14);
});
test('depois das vezes: os dois tocam, sem dica nem parar; um erro encerra', () => {
  for (const vezes of [7, 9, 11]) { const x = abre({ vezes }); for (let k = 0; k < vezes; k++) { assert.equal(x.S.tela, 'dica'); x.faz(1, 'seguir'); } assert.equal(x.S.tela, 'risco'); }
  let x = abre({ tempo: 90 }); ateRisco(x); assert.equal(x.S.fimEm, null); for (const i of [1, 2]) { assert.equal(x.ve(i).d.papel, 'toca'); assert.throws(() => x.faz(i, 'dica', { palavra: 'zz', n: 1 })); assert.throws(() => x.faz(i, 'parar')); }
  toca(x, 0, acha(x, 1, 0)); toca(x, 0, acha(x, 1, 0)); toca(x, 1, acha(x, 0, 0)); assert.equal(x.S.tela, 'risco'); toca(x, 1, acha(x, 0, 1)); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.venceu, false);
  x = abre(); ateRisco(x); while (x.S.d.chave[0].some((t, i) => !t && !x.S.d.achada[i])) toca(x, 1, acha(x, 0, 0));
  assert.equal(x.ve(ap(x, 1)).d.papel, null); assert.throws(() => x.faz(ap(x, 1), 'marca', { i: 0 }), /não é a sua vez/); while (x.S.tela === 'risco') toca(x, 0, acha(x, 1, 0)); assert.equal(x.S.d.venceu, true); assert.equal(x.S.d.vezes, 0);
});
test('marca órfã some quando a outra pessoa acha a palavra ou completa a chave', () => {
  const x = abre(); ateRisco(x); const i = x.S.d.chave[0].findIndex((t, k) => !t && !x.S.d.chave[1][k]); x.faz(ap(x, 0), 'marca', { i }); toca(x, 1, i); assert.deepEqual(x.S.d.marcas, {}); assert.throws(() => x.faz(ap(x, 0), 'confirma', { i }), /Toque/);
});
test('segredo: cada um vê só a própria chave, e quem olha não vê nenhuma, até o fim', () => {
  const x = abre(); x.S.jog.push({ id: 99, nome: 'Z', dev: 'd9', cor: 5, pontos: 0, fora: true });
  const confere = () => { for (const l of [0, 1]) { const d = x.ve(ap(x, l)).d; assert.deepEqual(d.chave, x.S.d.chave[l]); assert.ok(!('chaves' in d)); assert.ok(!JSON.stringify(d).includes(JSON.stringify(x.S.d.chave[1 - l]))); }
    for (const k of [0, 9]) { const d = x.ve(k).d; assert.equal(d.chave, null); assert.equal(d.minhas, null); assert.equal(d.papel, null); assert.ok(!('chaves' in d)); } };
  confere(); dica(x, 0); confere(); x.faz(ap(x, 1), 'marca', { i: acha(x, 0, 0) }); confere(); toca(x, 1, acha(x, 0, 1)); confere(); ateRisco(x); confere(); x.faz(1, 'seguir'); assert.equal(x.S.tela, 'fim'); for (const k of [0, 1, 2, 9]) assert.deepEqual(x.ve(k).d.chaves, x.S.d.chave);
});
test('dica: uma palavra, fora da grade, número de 1 a 9, ou falada', () => {
  const x = abre(), m = (a, r) => assert.throws(() => x.faz(1, 'dica', a), r);
  m({ palavra: 'duas palavras', n: 2 }, /uma palavra só/); m({ palavra: ' !! ', n: 2 }, /Escreva/); m({ n: 2 }, /Escreva/); m({ palavra: x.S.d.pal[3].toUpperCase(), n: 1 }, /está na grade/);
  for (const n of [0, 10, -1, 1.5, null, 'x', undefined, [1], {}]) m({ palavra: 'zz', n }, /número/); assert.equal(x.S.d.de, null);
  x.faz(1, 'dica', { voz: 'on', n: '3' }); assert.deepEqual(x.S.d.hist[0].p, null); assert.equal(x.S.d.hist[0].n, 3);
});
test('ações fora de hora, repetidas ou tortas', () => {
  const x = abre(); for (const a of ['marca', 'confirma', 'parar']) assert.throws(() => x.faz(1, a, { i: 0 })); dica(x, 0); const g = ap(x, 1), o = ap(x, 0), i = acha(x, 0, 0);
  assert.throws(() => dica(x, 0)); assert.throws(() => dica(x, 1)); assert.throws(() => x.faz(o, 'marca', { i })); assert.throws(() => x.faz(g, 'parar'), /pelo menos uma/); assert.throws(() => x.faz(g, 'confirma', { i }), /Toque/);
  for (const k of [-1, 25, 1.5, '0', null, undefined, {}]) assert.throws(() => x.faz(g, 'marca', { i: k }), /inválida/); x.faz(g, 'marca', { i }); x.faz(g, 'marca', { i }); assert.throws(() => x.faz(g, 'confirma', { i }), /Toque/);
  toca(x, 1, i); assert.throws(() => x.faz(g, 'confirma', { i })); x.faz(g, 'parar'); assert.throws(() => x.faz(g, 'parar')); assert.throws(() => dica(x, 0), /outra pessoa/);
});
test('prazo: gasta a vez e troca quem dá a dica; gente saindo volta para a sala', () => {
  const x = abre({ tempo: 90 }); x.passa(90); assert.equal(x.S.tela, 'dica'); assert.equal(x.S.d.vezes, 8); const de = x.S.d.de; dica(x); x.passa(89); assert.equal(x.S.tela, 'palpites'); x.passa(1); assert.equal(x.S.d.de, 1 - de); assert.equal(x.S.d.vezes, 7);
  x.faz(1, 'tirar', { id: 2 }); assert.equal(x.S.tela, 'lobby');
  const y = sala('dueto', 3); assert.throws(() => y.faz(1, 'comecar'), /até 2/);
});
