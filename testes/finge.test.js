import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal } from '../nucleo.js';
import { precisa } from '../jogos/finge/regras.js'; import { PACOTES } from '../jogos/finge/conteudo.js'; import { TIPOS } from '../public/jogos/finge/tipos.js';
// Pessoa i tem id i.
const abre = (n, cfg) => { const x = sala('finge', n, cfg); x.faz(1, 'comecar'); return x; };
const ids = x => x.S.jog.map(j => j.id), outros = x => ids(x).filter(i => i !== x.S.d.finge), pontos = x => Object.fromEntries(x.S.jog.map(j => [j.id, j.pontos]));
const segue = (x, i = 1) => x.faz(i, 'continuar', { n: x.S.d.n });
const ateVotar = x => { if (x.S.tela !== 'ler') segue(x); assert.equal(x.S.tela, 'ler'); x.passa(15); assert.equal(x.S.tela, 'agir'); x.passa(13); assert.equal(x.S.tela, 'votar'); };
// Todos votam conforme em(id).
const votam = (x, em) => { for (const i of ids(x)) x.faz(i, 'votar', { em: String(em(i)) }); assert.equal(x.S.tela, 'resultado'); };
const pega = x => { const f = x.S.d.finge, o = outros(x)[0]; votam(x, i => i === f ? o : f); };
const espalha = x => { const l = ids(x), livre = x.S.d.livres; votam(x, i => { let k = l.indexOf(i); do k = (k + 1) % l.length; while (livre.includes(l[k]) || l[k] === i); return l[k]; }); };

test('conteúdo: 200 no geral, 20 por tema, todos os gestos em todo pacote, sem repetir, cabe na carta', () => {
  const visto = new Set(); assert.deepEqual(Object.keys(PACOTES), ['geral', 'reveillon', 'praia', 'saopaulo', 'minas', 'adulto']);
  for (const [p, porTipo] of Object.entries(PACOTES)) {
    assert.deepEqual(Object.keys(porTipo), Object.keys(TIPOS)); const n = Object.values(porTipo).flat().length; assert.ok(n >= (p === 'geral' ? 200 : 20), `${p}: ${n}`);
    for (const [t, l] of Object.entries(porTipo)) for (const s of l) {
      const f = TIPOS[t].ordem(s); assert.ok(!visto.has(normal(f)), f); visto.add(normal(f)); assert.ok(f.length <= 105, `${f.length}: ${f}`);
      assert.equal(s, s.trim()); assert.ok(!/\s{2}|["']|\.\.\.|\s[,.!?]|\.$/.test(s), s); assert.equal(/[?]$/.test(s), t === 'cabeca' || t === 'dedos', s); assert.ok(!/undefined/.test(f));
    }
  }
  for (const t of Object.values(TIPOS)) assert.ok(t.finge.length > 50 && t.finge.length < 80);
});
test('quantos votos para pegar', () => assert.deepEqual([3, 4, 5, 6, 7, 8, 9, 10].map(precisa), [2, 3, 4, 4, 5, 6, 6, 7]));
test('partida inteira: quem finge é o mesmo até ser pego; pontos', () => {
  const x = abre(5); assert.equal(x.S.tela, 'roda');
  for (let r = 1; r <= 4; r++) {
    const antes = pontos(x), f = x.S.d.finge; assert.equal(x.S.d.r, r); ateVotar(x); espalha(x); assert.equal(x.S.d.finge, f); assert.deepEqual(pontos(x), antes, 'placar parado até o disfarce acabar');
    const certo = +Object.entries(x.S.d.votos).find(([, em]) => em === f)[0];
    ateVotar(x); assert.equal(x.S.d.finge, f); pega(x); assert.ok(x.S.d.pego);
    for (const i of ids(x)) assert.equal(pontos(x)[i] - antes[i], i === f ? 1 : i === certo ? 3 : 2);
    segue(x, 2);
  }
  assert.equal(x.S.tela, 'fim');
});
test('escapar: 3 ordens com 5 pessoas, 2 com 3 pessoas', () => {
  let x = abre(5), f = x.S.d.finge; for (let o = 0; o < 3; o++) { ateVotar(x); espalha(x); if (o < 2) assert.equal(x.S.d.acabou, false); } assert.equal(x.S.d.acabou, true); assert.equal(pontos(x)[f], 6);
  x = abre(3); f = x.S.d.finge; for (let o = 0; o < 2; o++) { ateVotar(x); espalha(x); } assert.equal(x.S.d.acabou, true); assert.equal(pontos(x)[f], 5);
});
test('inocente acusado sai da lista, e o disfarce segue', () => {
  const x = abre(4), [a, b] = outros(x); ateVotar(x); votam(x, i => i === a ? b : a); assert.equal(x.ve(0).d.acusado, a); assert.equal(x.S.d.acabou, false); ateVotar(x);
  assert.deepEqual(x.ve(0).d.livres, [a]); assert.throws(() => x.faz(b, 'votar', { em: a }), /lista/); x.faz(a, 'votar', { em: b });
});
test('acusar inocente até sobrarem dois suspeitos: escapa na hora', () => {
  let x = abre(3), [a, b] = outros(x), f = x.S.d.finge; ateVotar(x); votam(x, i => i === a ? b : a); assert.ok(x.S.d.acabou && !x.S.d.pego); assert.equal(pontos(x)[f], 4); assert.equal(pontos(x)[a], 0);
  x = abre(4); [a, b] = outros(x); ateVotar(x); votam(x, i => i === a ? b : a); assert.ok(!x.S.d.acabou); ateVotar(x); votam(x, i => i === b ? x.S.d.finge : b); assert.ok(x.S.d.acabou && x.S.d.o === 2);
});
test('segredo: em nenhuma etapa chega a outro aparelho quem finge, a ordem antes da hora ou quem votou', () => {
  for (const n of [3, 5, 8]) {
    const x = abre(n); let i = 0;
    while (x.S.tela !== 'fim' && i++ < 200) {
      const d = x.S.d, t = x.S.tela, f = d.finge;
      if (!(t === 'resultado' && d.acabou)) for (let k = 0; k <= n; k++) {
        const v = x.ve(k), s = JSON.stringify(v.d); for (const c of ['finge', 'certos', 'ganhos', 'pego', 'tipos']) assert.ok(!(c in v.d), `${c} em ${t}`);
        if (t === 'ler' || t === 'agir') {
          const frase = TIPOS[d.tipo].ordem(d.texto);
          if (!k) assert.ok(!v.d.carta && !s.includes(d.texto)); else assert.equal(v.d.carta, k === f ? TIPOS[d.tipo].finge : frase);
          if (k === f) assert.ok(!s.includes(d.texto));
          // Fora a carta, os aparelhos recebem exatamente o mesmo.
          const { carta, ...resto } = v.d; assert.deepEqual(resto, x.ve(0).d);
        }
        if (t === 'votar') { const { votei, ...resto } = v.d; assert.ok(!('votos' in v.d)); const { votei: _, ...tv } = x.ve(0).d; assert.deepEqual(resto, tv); }
      }
      if (t === 'votar' && !Object.keys(d.votos).length) x.faz(1, 'votar', { em: ids(x).find(q => q !== 1 && !d.livres.includes(q)) }); else x.faz(1, 'seguir');
    }
    assert.equal(x.S.tela, 'fim');
  }
});
test('ação fora de hora, repetida ou estragada', () => {
  const x = abre(4); assert.throws(() => x.faz(1, 'votar', { em: 2 }), /hora/); segue(x); assert.throws(() => segue(x), /Espere/);
  x.passa(15); x.passa(13); for (const em of [undefined, null, '', 'x', 1, 99, [2], {}, true, 2.5, '__proto__']) assert.throws(() => x.faz(1, 'votar', { em }));
  x.faz(1, 'votar', { em: 2 }); assert.throws(() => x.faz(1, 'votar', { em: 3 }), /já votou/); x.passa(90); assert.equal(x.S.tela, 'resultado');
  const n = x.S.d.n; segue(x); assert.equal(x.S.d.n, n + 1); x.passa(15); x.passa(13); x.passa(90); x.faz(2, 'continuar', { n }); assert.equal(x.S.tela, 'resultado', 'toque velho não pula');
});
test('sem voto nenhum, quem finge passa', () => { const x = abre(4); ateVotar(x); x.passa(90); assert.equal(x.S.d.acusado, null); assert.deepEqual(x.S.d.livres, []); });
test('saída de gente em toda etapa, de quem finge e de inocente', () => {
  for (const passos of [0, 1, 2, 3, 4]) for (const some of ['finge', 'inocente']) for (let vez = 0; vez < 6; vez++) {
    const x = abre(5); for (let k = 0; k < passos; k++) x.faz(1, 'seguir'); const d = x.S.d, t = x.S.tela, sai = some === 'finge' ? d.finge : outros(x).find(i => i !== 1); if (sai === 1) continue;
    if (t === 'votar') x.faz(1, 'votar', { em: sai });
    x.faz(1, 'tirar', { id: sai }); assert.ok(!Object.values(x.S.d.votos).includes(sai) || x.S.tela === 'resultado');
    if (some === 'finge') { assert.equal(x.S.tela, 'roda'); assert.match(x.ve(2 === sai ? 3 : 2).d.aviso, /Novo sorteio/); assert.ok(ids(x).includes(x.S.d.finge)); } else assert.equal(x.S.tela, t);
    let i = 0; while (x.S.tela !== 'fim' && i++ < 99) { JSON.stringify(x.ve(0)); x.faz(1, 'seguir'); } assert.equal(x.S.tela, 'fim');
  }
  // Só faltava votar quem saiu.
  const x = abre(5); ateVotar(x); const [a] = outros(x).filter(i => i !== 1), f = x.S.d.finge; for (const i of ids(x)) if (i !== a) x.faz(i, 'votar', { em: i === f ? ids(x).find(q => q !== f && q !== a) : f }); assert.equal(x.S.tela, 'votar'); x.faz(1, 'tirar', { id: a }); assert.equal(x.S.tela, 'resultado'); assert.ok(x.S.d.pego);
});
test('gestos: só os ligados; no padrão, começa por sim ou não e não repete no disfarce', () => {
  for (let k = 0; k < 30; k++) { const x = abre(5); assert.ok(['mao', 'cabeca'].includes(x.S.d.tipos[0])); assert.equal(new Set(x.S.d.tipos).size, 3); }
  const x = abre(5, { gestos: ['careta'] }); assert.deepEqual(x.S.d.tipos, ['careta', 'careta', 'careta']);
  assert.deepEqual([...abre(5, { gestos: ['mao', 'cabeca'] }).S.d.tipos].slice(0, 2).sort(), ['cabeca', 'mao']);
});
test('cada pacote sozinho sustenta uma partida só com ordens dele', () => {
  for (const p of Object.keys(PACOTES)) { const x = abre(4, { pacotes: [p], rodadas: 6 }); let i = 0; while (x.S.tela !== 'fim' && i++ < 200) { if (x.S.tela === 'ler') assert.ok(PACOTES[p][x.S.d.tipo].includes(x.S.d.texto)); x.faz(1, 'seguir'); } assert.equal(x.S.tela, 'fim'); }
});
