// Conteúdo dos cinco jogos com pacotes, e o sorteio entre eles.
import test from 'node:test'; import assert from 'node:assert/strict';
import { normal, novaSala, sorteiaPacotes } from '../nucleo.js'; import { sala } from './ajuda.js'; import { JOGOS } from '../jogos/indice.js';
import { PACOTES as espioes } from '../jogos/espioes/conteudo.js'; import { PACOTES as termometro } from '../jogos/termometro/conteudo.js'; import { PACOTES as duelo } from '../jogos/duelo/conteudo.js';
import { FACEIS, DIFICEIS } from '../jogos/umadica/conteudo.js'; import { PACOTES as impostor } from '../public/jogos/impostor/palavras.js'; import { LISTAS, PARES, carta, oito } from '../public/jogos/impostor/comum.js';
import { mix } from '../nucleo.js';
const IDS = ['geral', 'reveillon', 'praia', 'saopaulo', 'minas', 'adulto'], TEMAS = IDS.slice(1), mapa = f => Object.fromEntries(IDS.map(p => [p, f(p)]));
const umadica = mapa(p => [...FACEIS[p], ...DIFICEIS[p]]), palavras = mapa(p => LISTAS[p].map(i => i.p));
const TUDO = { espioes, impostor: palavras, umadica, termometro: mapa(p => termometro[p].map(e => e.join('|'))), duelo };
const MINIMO = { espioes: [700, 50], impostor: [250, 40], umadica: [250, 40], termometro: [120, 25], duelo: [120, 25] };

test('mesmos pacotes em todos, só o geral ligado, adulto explícito no nome', () => {
  for (const id of Object.keys(TUDO)) {
    const c = JOGOS[id].info.cfg.pacotes; assert.deepEqual(c, JOGOS.espioes.info.cfg.pacotes); assert.deepEqual(c.opcoes.map(o => o[0]), IDS); assert.deepEqual(Object.keys(TUDO[id]), IDS);
    assert.deepEqual(novaSala('ABCD', id).cfg.pacotes, ['geral']); assert.match(c.opcoes.at(-1)[1], /adultos/);
  }
});
for (const [id, pac] of Object.entries(TUDO)) test(id + ': mínimos, sem repetir entre pacotes, escrita', () => {
  const visto = {};
  for (const p of IDS) {
    assert.ok(pac[p].length >= MINIMO[id][p === 'geral' ? 0 : 1], `${p}: ${pac[p].length}`);
    for (const t of pac[p]) {
      const k = normal(t); assert.ok(k); assert.ok(!(k in visto), `"${t}" em ${p} e ${visto[k]}`); visto[k] = p;
      assert.equal(t, t.trim()); assert.ok(!/\s{2}|["']|\.\.\.|\s[,.!?]/.test(t), t);
    }
  }
});
test('espiões: até 9 letras, uma palavra', () => { for (const p of IDS) for (const t of espioes[p]) assert.match(t, /^[a-zà-ú]{2,9}$/); });
test('uma dica: até 20 letras; cada pacote tem fáceis e difíceis', () => { for (const p of IDS) { assert.ok(FACEIS[p].length >= 20 && DIFICEIS[p].length >= 20); for (const t of umadica[p]) assert.ok(/^\p{Lu}[\p{L} -]*$/u.test(t) && t.length <= 20, t); } });
test('termômetro: dois extremos de até 36 letras', () => { const v = new Set(); for (const p of IDS) for (const e of termometro[p]) { assert.equal(e.length, 2, String(e)); assert.notEqual(normal(e[0]), normal(e[1])); for (const t of e) { assert.ok(/^\p{Lu}|^\d/u.test(t) && t.length <= 36, t); assert.ok(!/[.!?]$/.test(t), t); } } });
test('duelo: até 80 letras, uma lacuna, aspas fechadas, pontuação', () => {
  for (const p of IDS) for (const t of duelo[p]) {
    const n = c => t.split(c).length - 1; assert.ok(t.length <= 80, `${t.length}: ${t}`); assert.ok(n('___') <= 1 && !/_{4}/.test(t) && (t.match(/_+/g) ?? []).every(u => u === '___'), t);
    assert.equal(n('“'), n('”'), t); assert.match(t, /^[\p{Lu}“]/u); assert.ok(!/[,;:]$/.test(t), t);
    if (/^(Por que|Onde|Quem|Qual) /.test(t)) assert.ok(t.includes('?'), t);
  }
});
test('impostor: 8 ou mais por categoria, pares da mesma categoria, sem repetir entre pacotes', () => {
  const visto = {};
  for (const p of IDS) {
    for (const [c, l] of Object.entries(impostor[p].cat)) { assert.ok(c in impostor.geral.cat, c); assert.ok(l.length >= 8, `${p} ${c}: ${l.length}`); for (const t of l) assert.ok(/^\p{Lu}/u.test(t) && t.length <= 25, t); }
    assert.ok(PARES[p].length >= 12, `${p}: ${PARES[p].length} pares`);
    for (const x of PARES[p]) { assert.ok(x.c in impostor[p].cat, x.c); assert.equal(new Set([x.a, x.b, ...x.perto].map(normal)).size, 5, x.a); for (const t of [x.a, x.b]) { const k = normal(t); assert.ok(!visto[k] || visto[k] === p, `par "${t}" em ${p} e ${visto[k]}`); visto[k] = p; } }
  }
});
test('impostor: oito opções diferentes, só de pacote ligado ou do geral, e a que destoa não entrega', () => {
  const de = t => IDS.find(p => palavras[p].includes(t));
  for (const p of IDS) for (const on of [[p], ['geral', p], IDS]) for (const i of [...LISTAS[p], ...PARES[p]]) {
    const c = carta(i, mix), o = oito(c, mix, on); assert.equal(new Set(o.map(normal)).size, 8, `${c.certa}: ${o}`); assert.ok(o.includes(c.certa) && !o.includes(c.outra));
    if (!on.includes('adulto')) for (const t of o) if (![c.certa, ...c.perto].includes(t)) assert.notEqual(de(t), 'adulto');
    if (i.p && on.length === 1) assert.ok(o.every(t => de(t) === p)); // Pacote sozinho não mostra o geral.
    if (i.p && p !== 'geral' && on.length === 2) assert.equal(o.filter(t => de(t) === p).length, 4);
  }
});

const L = { geral: Array.from({ length: 200 }, (_, i) => 'g' + i), praia: Array.from({ length: 30 }, (_, i) => 'p' + i), minas: Array.from({ length: 30 }, (_, i) => 'm' + i), adulto: ['a0'] };
const conta = (l, c) => l.filter(x => x[0] === c).length;
test('sorteio: metade temática, temáticos por igual, desligado nunca sai', () => {
  for (let k = 0; k < 50; k++) {
    let l = sorteiaPacotes({}, 'x', L, ['geral', 'praia'], 25); assert.ok([12, 13].includes(conta(l, 'p'))); assert.equal(new Set(l).size, 25);
    l = sorteiaPacotes({}, 'x', L, ['geral', 'praia', 'minas'], 24); assert.deepEqual(['g', 'p', 'm'].map(c => conta(l, c)), [12, 6, 6]);
    l = sorteiaPacotes({}, 'x', L, ['praia', 'minas'], 10); assert.deepEqual(['g', 'p', 'm'].map(c => conta(l, c)), [0, 5, 5]);
  }
  let p = 0; for (let k = 0; k < 2000; k++) p += conta(sorteiaPacotes({}, 'x', L, ['geral', 'praia'], 1), 'p'); assert.ok(p > 880 && p < 1120, String(p));
});
test('sorteio: não repete até acabar, nem quando troca de pacote; depois recomeça', () => {
  const S = {}, v = []; for (let k = 0; k < 230; k++) v.push(...sorteiaPacotes(S, 'x', L, ['geral', 'praia'], 1)); assert.equal(new Set(v).size, 230);
  assert.equal(sorteiaPacotes(S, 'x', L, ['geral', 'praia'], 5).length, 5);
  const T = {}, a = sorteiaPacotes(T, 'x', L, ['praia'], 20); sorteiaPacotes(T, 'x', L, ['geral'], 50); const b = sorteiaPacotes(T, 'x', L, ['geral', 'praia'], 40); assert.ok(!b.some(x => a.includes(x))); assert.equal(conta(b, 'p'), 10);
  // Vira a lista no meio do sorteio: sai o que falta primeiro, sem repetir dentro dele.
  const c = sorteiaPacotes(T, 'x', L, ['praia'], 25); assert.equal(new Set(c).size, 25); assert.equal(sorteiaPacotes({}, 'x', L, ['adulto'], 3).length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(T)), T);
});
test('sorteio: sala antiga, sem a opção e com a lista única de posições', () => {
  const S = { usadas: { x: Array.from({ length: 190 }, (_, i) => i) } }, l = sorteiaPacotes(S, 'x', L, undefined, 10); assert.ok(l.every(x => x[0] === 'g' && +x.slice(1) >= 190)); assert.equal(S.usadas.x.geral.length, 200);
  assert.equal(sorteiaPacotes({}, 'x', L, ['nada'], 1)[0][0], 'g'); assert.equal(sorteiaPacotes({ usadas: null }, 'x', L, [], 2).length, 2);
  for (const id of Object.keys(TUDO)) { const x = sala(id, 4); delete x.S.cfg.pacotes; delete x.S.usadas; x.faz(1, 'comecar'); let i = 0; while (x.S.tela !== 'fim' && i++ < 300) x.faz(1, 'seguir'); assert.equal(x.S.tela, 'fim'); }
});
test('na sala: cada pacote sozinho sustenta uma partida, e só aparece o que está ligado', () => {
  for (const p of TEMAS) {
    let x = sala('espioes', 4, { pacotes: [p] }); x.faz(1, 'comecar'); x.faz(1, 'seguir'); assert.equal(new Set(x.S.d.pal).size, 25); assert.ok(x.S.d.pal.every(t => espioes[p].includes(t)));
    x = sala('umadica', 5, { pacotes: [p], rodadas: 13 }); x.faz(1, 'comecar'); let i = 0; while (x.S.tela !== 'fim' && i++ < 99) x.faz(1, 'seguir'); assert.equal(new Set(x.S.d.feitas.map(f => f.palavra)).size, 13); assert.ok(x.S.d.feitas.every(f => umadica[p].includes(f.palavra)));
    x = sala('termometro', 5, { pacotes: [p] }); x.faz(1, 'comecar'); assert.ok(termometro[p].includes(x.S.d.escala));
    x = sala('impostor', 4, { pacotes: [p] }); x.faz(1, 'comecar'); assert.ok(palavras[p].includes(x.S.d.carta.certa));
  }
});
test('duelo: sala cheia não repete frase na partida; pacote pequeno é completado com o geral', () => {
  for (const pacotes of [...IDS.map(p => [p]), ['geral', 'praia'], TEMAS]) for (const [n, rodadas] of [[12, 3], [4, 1]]) {
    const x = sala('duelo', n, { pacotes, rodadas }), v = []; x.faz(1, 'comecar'); let r = 0;
    while (x.S.tela !== 'fim') { if (x.S.d.rodada !== r) { r = x.S.d.rodada; v.push(...x.S.d.frases.map(f => f.frase)); } x.faz(1, 'seguir'); }
    assert.equal(new Set(v).size, v.length); const fora = v.filter(t => !pacotes.some(p => duelo[p].includes(t)));
    if (n === 4) assert.equal(fora.length, 0); else assert.ok(fora.every(t => duelo.geral.includes(t)));
  }
});
