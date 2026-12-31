import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal } from '../nucleo.js'; import { PACOTES } from '../jogos/espioes/conteudo.js';
const idx = (x, id) => x.S.jog.find(j => j.id === id).dev.slice(1) | 0;
const dador = (x, t = x.S.d.de) => idx(x, x.S.d.dica[t]);
const palpiteiros = (x, t = x.S.d.de) => x.S.jog.filter(j => x.S.d.time[j.id] === t && x.S.d.dica[t] !== j.id).map(j => idx(x, j.id));
const acha = (x, tipo) => x.S.d.tipo.findIndex((y, i) => y === tipo && !x.S.d.aberta[i]);
const abre = (x, tipo, k = palpiteiros(x)[0]) => { const i = acha(x, tipo); x.faz(k, 'marca', { i }); x.faz(k, 'confirma', { i }); return i; };
const dica = (x, n = 2, palavra = 'zzdica') => x.faz(dador(x), 'dica', { palavra, n });
function oferece(x) { for (const t of [0, 1]) x.faz(idx(x, x.ve(1).d.times[t][0]), 'oferecer'); }
function aberto(n = 6, cfg) { const x = sala('espioes', n, cfg); x.faz(1, 'comecar'); oferece(x); x.faz(1, 'valendo'); return x; }
// Só quem dá as dicas recebe o mapa; os outros aparelhos recebem apenas o tipo das abertas.
function segredo(x) {
  for (let k = 0; k <= 20; k++) {
    if (k && !x.S.jog.some(j => j.dev === 'd' + k)) continue;
    const v = x.ve(k), d = v.d, sabe = v.eu !== null && x.S.d.dica.includes(v.eu) && !x.S.d.novo.includes(v.eu);
    assert.equal('tipo' in d, false); if (x.S.tela === 'fim') continue;
    assert.equal(d.mapa !== null, sabe, `mapa no aparelho ${k}`);
    d.aberta.forEach((a, i) => assert.equal(a, x.S.d.aberta[i] ? x.S.d.tipo[i] : null));
  }
}

test('palavras: 700 ou mais no geral, até 9 letras, sem repetir', () => {
  const PALAVRAS = PACOTES.geral;
  assert.ok(PALAVRAS.length >= 700, String(PALAVRAS.length));
  const vistas = new Set(); for (const p of PALAVRAS) { assert.ok(/^[a-zà-ú]{2,9}$/.test(p), p); assert.ok(!vistas.has(normal(p)), 'repetida: ' + p); vistas.add(normal(p)); }
});
test('times: sorteio equilibrado, troca, oferta e quando pode começar', () => {
  const x = sala('espioes', 5); x.faz(1, 'comecar'); let d = x.ve(0).d;
  assert.deepEqual(d.times.map(t => t.length).sort(), [2, 3]); assert.equal(d.pronto, false);
  assert.throws(() => x.faz(1, 'valendo'), /duas pessoas/);
  const p = idx(x, d.times[0][0]), q = idx(x, d.times[0][1]);
  x.faz(p, 'oferecer'); assert.throws(() => x.faz(q, 'oferecer'), /Outra pessoa/);
  x.faz(p, 'trocar'); assert.equal(x.S.d.dica[0], null); x.faz(p, 'trocar'); x.faz(p, 'oferecer'); x.faz(p, 'oferecer'); assert.equal(x.S.d.dica[0], null);
  oferece(x); x.faz(3, 'valendo'); assert.equal(x.S.tela, 'dica'); assert.throws(() => x.faz(1, 'trocar'), /já começou/); assert.throws(() => x.faz(1, 'valendo'), /já começou/);
});
test('proporções de 25 e 16', () => {
  for (const [n, c] of [[25, [9, 8, 7, 1]], [16, [6, 5, 4, 1]]]) { const { S } = aberto(4, { palavras: n }), k = t => S.d.tipo.filter(x => x === t).length; assert.deepEqual([k(S.d.de), k(1 - S.d.de), k(2), k(3)], c); assert.equal(new Set(S.d.pal).size, n); }
});
test('partida inteira, segredo em toda etapa, vitória contada', () => {
  const x = aberto(7), t = x.S.d.de; segredo(x);
  for (let g = 0; g < 3; g++) { dica(x, 3); segredo(x); for (let i = 0; i < 3; i++) { abre(x, t); if (x.S.tela !== 'fim') segredo(x); } if (x.S.tela === 'fim') break; x.faz(palpiteiros(x)[0], 'parar'); assert.equal(x.S.d.de, 1 - t); segredo(x); dica(x, 1); abre(x, 2); segredo(x); assert.equal(x.S.d.de, t); }
  assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, t); assert.equal(x.ve(0).d.vit[t], 1); assert.deepEqual(x.ve(0).d.mapa, x.S.d.tipo);
  for (const j of x.S.jog) assert.equal(j.pontos, x.S.d.time[j.id] === t ? 1 : 0);
  const antes = { ...x.S.d.time }; x.faz(1, 'comecar'); assert.deepEqual(x.S.d.time, antes); assert.equal(x.ve(0).d.vit[t], 1); oferece(x); x.faz(1, 'valendo'); assert.equal(x.S.d.de, 1 - t, 'começa o outro');
});
test('dica zero não tem limite; parar só depois de abrir uma', () => {
  const x = aberto(4), t = x.S.d.de; dica(x, 0); assert.equal(x.ve(0).d.restam, null); assert.throws(() => x.faz(palpiteiros(x)[0], 'parar'), /pelo menos uma/); assert.equal(x.S.tela, 'palpites');
  for (let i = 0; i < 4; i++) abre(x, t); assert.equal(x.S.tela, 'palpites'); assert.equal(x.S.d.de, t); x.faz(palpiteiros(x)[0], 'parar'); assert.equal(x.S.d.de, 1 - t);
  dica(x, 2); assert.equal(x.ve(0).d.restam, 3); abre(x, 1 - t); assert.equal(x.ve(0).d.restam, 2);
});
test('toques: número + 1, sem limite, erro passa, armadilha perde, última do outro dá a vitória a ele', () => {
  let x = aberto(4), t = x.S.d.de; dica(x, 1); abre(x, t); assert.equal(x.S.tela, 'palpites'); abre(x, t); assert.equal(x.S.tela, 'dica'); assert.equal(x.S.d.de, 1 - t);
  dica(x, 0); abre(x, 1 - t); abre(x, 2); assert.equal(x.S.d.de, t); dica(x, 'livre'); for (let i = 0; i < 6; i++) abre(x, t); assert.equal(x.S.tela, 'palpites'); abre(x, 1 - t); assert.equal(x.S.d.de, 1 - t);
  dica(x, 2); abre(x, 3); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, t);
  x = aberto(4); t = x.S.d.de; dica(x, 'livre'); for (let i = 0; i < 8; i++) abre(x, t); x.faz(palpiteiros(x)[0], 'parar'); dica(x, 2); abre(x, t); assert.equal(x.S.d.vence, t);
});
test('dica: uma palavra, fora da grade, ou falada', () => {
  const x = aberto(), k = dador(x), m = (a, r) => assert.throws(() => x.faz(k, 'dica', a), r);
  m({ palavra: 'duas palavras', n: '2' }, /uma palavra só/); m({ palavra: ' !! ', n: '2' }, /Escreva/); m({ n: '2' }, /Escreva/); m({ palavra: x.S.d.pal[3].toUpperCase() + 's', n: 1 }, /está na grade/);
  for (const n of [10, -1, 1.5, null, 'x', undefined, [], [1], {}, { toString: 0 }]) m({ palavra: 'zz', n }, /número/);
  assert.throws(() => x.faz(palpiteiros(x)[0], 'dica', { palavra: 'zz', n: 1 }), /outra pessoa/); assert.throws(() => x.faz(dador(x, 1 - x.S.d.de), 'dica', { palavra: 'zz', n: 1 }), /outra pessoa/);
  x.faz(k, 'dica', { voz: 'on', palavra: 'nao vai', n: '9' }); assert.deepEqual(x.ve(0).d.hist, [{ t: x.S.d.de, p: null, n: 9 }]); m({ palavra: 'zz', n: 1 }, /não é hora/);
});
test('palpite: só quem é da vez, só o que marcou, uma vez só', () => {
  const x = aberto(8), t = x.S.d.de, [a, b] = palpiteiros(x), i = acha(x, t); assert.throws(() => x.faz(a, 'marca', { i }), /sua vez/);
  dica(x, 5); for (const k of [dador(x), dador(x, 1 - t), palpiteiros(x, 1 - t)[0]]) for (const f of ['marca', 'confirma', 'parar']) assert.throws(() => x.faz(k, f, { i }), /sua vez/);
  for (const y of [-1, 25, '1', null, 1.5, 'length']) { assert.throws(() => x.faz(a, 'marca', { i: y }), /inválida/); assert.throws(() => x.faz(a, 'confirma', { i: y }), /antes de confirmar/); }
  assert.throws(() => x.faz(a, 'confirma', {}), /antes/);
  x.faz(a, 'marca', { i }); x.faz(b, 'marca', { i }); assert.deepEqual(Object.values(x.ve(0).d.marcas), [i, i]); assert.equal(x.S.d.aberta[i], false);
  x.faz(a, 'marca', { i }); assert.throws(() => x.faz(a, 'confirma', { i }), /antes/); x.faz(b, 'confirma', { i });
  assert.throws(() => x.faz(b, 'confirma', { i }), /antes/); assert.throws(() => x.faz(a, 'marca', { i }), /já foi aberta/);
});
test('sair: quem dá as dicas é trocado, com o mapa só depois do toque; time de um recebe gente', () => {
  for (let volta = 0; volta < 30; volta++) for (const etapa of ['dica', 'palpites']) for (const lado of [0, 1]) {
    const x = aberto(6); if (etapa === 'palpites') { dica(x); x.faz(palpiteiros(x)[0], 'marca', { i: 0 }); }
    while (x.S.jog.length > 4) {
      let alvo = x.S.d.dica[lado]; if (idx(x, alvo) === 1) alvo = x.S.jog.find(j => idx(x, j.id) !== 1 && !x.S.d.dica.includes(j.id)).id;
      const era = x.S.d.dica[lado] === alvo; x.faz(1, 'tirar', { id: alvo }); segredo(x);
      for (const t of [0, 1]) assert.ok(x.ve(0).d.times[t].length >= 2 && x.S.d.time[x.S.d.dica[t]] === t);
      if (era) { const k = dador(x, lado); assert.equal(x.ve(k).d.novo, true); x.faz(k, 'verMapa'); assert.ok(x.ve(k).d.mapa); assert.throws(() => x.faz(k, 'verMapa')); segredo(x); }
    }
    if (etapa === 'dica') dica(x); x.S.d.marcas = {}; abre(x, x.S.d.de); x.faz(1, 'tirar', { id: x.S.jog.find(j => idx(x, j.id) !== 1).id }); assert.equal(x.S.tela, 'lobby');
  }
});
test('sair durante os times, e "seguir" completa o que falta', () => {
  const x = sala('espioes', 7); x.faz(1, 'comecar'); const t = x.S.d.time[2]; x.faz(2, 'oferecer'); x.faz(1, 'tirar', { id: 2 }); assert.equal(x.S.d.dica[t], null);
  for (const j of x.S.jog) if (x.S.d.time[j.id] === 0) x.faz(idx(x, j.id), 'trocar'); assert.equal(x.ve(0).d.times[0].length, 0);
  x.faz(1, 'seguir'); assert.equal(x.S.tela, 'dica'); assert.ok(x.ve(0).d.times.every(l => l.length >= 2)); segredo(x);
});
test('tempo: passa a vez; seis vezes sem abrir nada acaba sem vencedor', () => {
  const x = aberto(4, { tempo: 60 }), t = x.S.d.de; assert.ok(x.S.fimEm); x.passa(59); assert.equal(x.S.d.de, t); x.passa(1); assert.equal(x.S.d.de, 1 - t); dica(x); abre(x, 1 - t); x.zera(); assert.equal(x.S.d.paradas, 0);
  for (let i = 0; i < 6; i++) x.zera(); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, null); assert.deepEqual(x.ve(0).d.vit, [0, 0]); assert.equal(x.S.fimEm, null);
  assert.equal(aberto(4, { tempo: 0 }).S.fimEm, null); const y = aberto(4); y.passa(119); assert.equal(y.S.d.rod, 1); y.passa(1); assert.equal(y.S.d.rod, 2, 'relógio de 120 s é o padrão');
});
test('quem chega no meio assiste sem mapa e entra na próxima', async () => {
  const { entrar } = await import('../nucleo.js'), x = aberto(4); entrar(x.S, 'd5', 'Tarde'); segredo(x); assert.equal(x.ve(5).d.papel, null);
  dica(x); abre(x, 3); x.faz(1, 'comecar'); assert.deepEqual(x.ve(0).d.times.map(l => l.length).sort(), [2, 3]);
});
