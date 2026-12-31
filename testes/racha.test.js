import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal, entrar } from '../nucleo.js'; import { PACOTES, PORTAS } from '../jogos/racha/conteudo.js'; import { pontos } from '../jogos/racha/regras.js'; import info from '../public/jogos/racha/info.js'; import duelo from '../public/jogos/duelo/info.js';
const IDS = ['geral', 'reveillon', 'praia', 'saopaulo', 'minas', 'adulto'];
const abre = (n, cfg) => { const x = sala('racha', n, cfg); x.faz(1, 'comecar'); return x; };
const passo = x => x.S.d.passo, i = x => x.S.d.itens[x.S.d.vez], vivos = x => x.S.jog.filter(j => !j.fora).map(j => j.id), pt = (x, id) => x.S.jog.find(j => j.id === id).pontos;
const escreve = x => { for (const a of [...x.S.d.itens]) if (a.t == null) x.faz(a.autor, 'completar', { q: a.q, t: `r${a.autor}-${a.q}` }); };
// f(ordem do eleitor, id) diz o voto.
const vota = (x, f) => { const p = passo(x); vivos(x).filter(id => id !== i(x).autor).forEach((id, k) => x.faz(id, 'votar', { passo: p, v: f(k, id) })); };
const continua = x => x.faz(vivos(x)[1], 'continuar', { passo: passo(x) });
// Uma jogada qualquer que faz a etapa andar; falha se ninguém tem o que fazer.
function anda(x) {
  const d = x.S.d, t = x.S.tela;
  if (t === 'escrever') { const a = d.itens.find(a => a.t == null); assert.ok(a && vivos(x).includes(a.autor), 'preso escrevendo'); x.faz(a.autor, 'completar', { q: a.q, t: `r${a.autor}-${a.q}` }); }
  else if (t === 'votar') { const e = vivos(x).find(id => id !== i(x).autor && i(x).votos[id] == null); assert.ok(e, 'preso votando'); x.faz(e, 'votar', { passo: passo(x), v: e % 2 === 0 }); }
  else if (t === 'porta') { const e = vivos(x).find(id => d.resp[id] == null); assert.ok(e, 'preso na porta'); x.faz(e, 'inventar', { t: `porta-${e}-` }); }
  else if (t === 'portas') { const e = vivos(x).find(id => x.ve(id).d.falta.length); assert.ok(e, 'preso nas portas'); x.faz(e, 'abrir', { k: x.ve(e).d.falta[0], v: e % 2 === 0 }); }
  else continua(x);
}
const ate = (x, tela) => { let g = 0; while (x.S.tela !== tela && g++ < 2000) x.faz(1, 'seguir'); assert.equal(x.S.tela, tela); };

test('conteúdo: quantidade, lacuna, pergunta, tamanho, sugestões, sem repetição', () => {
  assert.deepEqual(info.cfg.pacotes, duelo.cfg.pacotes); assert.deepEqual(Object.keys(PACOTES), IDS); assert.deepEqual(Object.keys(PORTAS), IDS);
  const visto = new Set();
  for (const p of IDS) {
    assert.ok(PACOTES[p].length >= (p === 'geral' ? 150 : 15), `${p}: ${PACOTES[p].length}`); assert.ok(PORTAS[p].length >= (p === 'geral' ? 15 : 4));
    for (const { frase, sug } of PACOTES[p]) {
      assert.equal(frase.split('____').length, 2, frase); assert.ok(!/_{5}/.test(frase) && frase.endsWith('?'), frase); assert.ok(frase.length <= 150, `${frase.length}: ${frase}`);
      assert.ok(sug.length >= 2 && sug.length <= 3, frase); assert.ok(!visto.has(normal(frase)), frase); visto.add(normal(frase));
      for (const t of [frase, ...sug]) { assert.ok(!/\s{2}|["']|\.\.\.|\s[,.!?]|\|/.test(t) && t === t.trim(), t); assert.equal(t.split('“').length, t.split('”').length, t); }
      for (const s of sug) { assert.ok(s && s.length <= 60, `${s.length}: ${s}`); assert.ok(!/[.,;:]$/.test(s), s); }
      assert.equal(new Set(sug.map(normal)).size, sug.length);
    }
    for (const { a, sug } of PORTAS[p]) { assert.ok(!visto.has(normal(a)), a); visto.add(normal(a)); assert.equal(sug.length, 3); assert.equal(new Set([a, ...sug].map(normal)).size, 4, a); for (const t of [a, ...sug]) assert.ok(t.length <= 60 && /^\p{Lu}/u.test(t) && !/["'.]$/.test(t), t); }
  }
});
test('conta dos pontos: par, ímpar, dois votos, sem voto', () => {
  for (const [a, b, p] of [[1, 1, 100], [2, 0, 0], [2, 1, 100], [3, 0, 0], [2, 2, 100], [3, 1, 50], [3, 2, 100], [1, 4, 50], [5, 4, 100], [6, 3, 75], [8, 1, 25], [0, 0, 0], [1, 0, 0]]) assert.equal(pontos(a, b), p, `${a}x${b}`);
});
test('partida inteira só com jogadas: quantos dilemas e quantas etapas', () => {
  for (const [n, vezes, v] of [[3, 'auto', 3], [4, 'auto', 2], [6, 'auto', 2], [7, 'auto', 1], [10, 'auto', 1], [10, 3, 3], [3, 1, 1]]) {
    const x = abre(n, { vezes }), vistas = {}, frases = new Set(); let antes = null, g = 0;
    while (x.S.tela !== 'fim' && g++ < 3000) { if (passo(x) !== antes) { antes = passo(x); vistas[x.S.tela] = (vistas[x.S.tela] ?? 0) + 1; if (x.S.tela === 'votar') frases.add(i(x).frase); } anda(x); }
    assert.deepEqual(vistas, { escrever: v, votar: n * v, racha: n * v, placar: v, porta: 1, portas: 1, abre: 1 }); assert.equal(frases.size, n * v);
    assert.deepEqual(x.S.jog.map(j => typeof x.ve(j.id).d.melhor), x.S.jog.map(() => 'object'));
  }
});
test('partida só com o relógio: o jogo completa com ideia pronta e chega ao fim', () => {
  for (const n of [3, 10]) { const x = abre(n); let g = 0; while (x.S.tela !== 'fim' && g++ < 500) { assert.ok(x.S.fimEm, x.S.tela); if (x.S.tela === 'votar') { assert.ok(i(x).auto && i(x).sug.includes(i(x).t)); } x.zera(); } assert.equal(x.S.tela, 'fim'); assert.ok(x.S.jog.every(j => j.pontos === 0)); assert.equal(x.ve(0).d.melhor, null); }
});
test('mesa cheia, com todos os prazos estourando, não passa de 21 minutos', () => {
  for (let n = 3; n <= 10; n++) { const x = abre(n), t0 = x.agora; while (x.S.tela !== 'fim') x.zera(); const min = (x.agora - t0) / 6e4; assert.ok(min <= 21, `${n}: ${min}`); assert.ok(min >= 10, `${n}: ${min}`); }
});
test('pontos vão para quem escreveu, uma vez só', () => {
  const x = abre(6); escreve(x); const a = i(x).autor; vota(x, k => k < 2); assert.equal(x.S.tela, 'racha'); assert.equal(pt(x, a), 100); assert.equal(x.S.jog.reduce((s, j) => s + j.pontos, 0), 100);
  continua(x); const b = i(x).autor; vota(x, k => k < 1); assert.equal(pt(x, b), 50); assert.equal(x.ve(0).d.res.pontos, 50); continua(x); const c = i(x).autor; vota(x, () => true); assert.equal(pt(x, c), 0);
  // Quem não votou não conta contra.
  continua(x); const e = i(x).autor, [p, q] = vivos(x).filter(id => id !== e); x.faz(p, 'votar', { passo: passo(x), v: true }); x.faz(q, 'votar', { passo: passo(x), v: false }); x.faz(1, 'seguir'); assert.equal(pt(x, e), 100);
});
test('mesa de 3: dois votos, 1 a 1 é o racha perfeito', () => { const x = abre(3); escreve(x); const a = i(x).autor; vota(x, k => !k); assert.equal(pt(x, a), 100); assert.deepEqual(x.S.d.contra, {}); });
test('portas: vale o dobro, não vota na própria, iguais viram uma só e os dois autores ganham', () => {
  const x = abre(5, { vezes: 1 }); ate(x, 'porta');
  assert.throws(() => x.faz(1, 'inventar', { t: x.S.d.porta.a.toUpperCase() }), /porta 1/);
  x.faz(1, 'inventar', { t: 'Um pônei' }); x.faz(2, 'inventar', { t: 'um ponei.' }); for (const id of [3, 4, 5]) x.faz(id, 'inventar', { t: 'porta ' + id });
  assert.equal(x.S.tela, 'portas'); assert.equal(x.S.d.portas.length, 4); const de = id => x.S.d.portas.find(p => p.ids.includes(id));
  assert.throws(() => x.faz(2, 'abrir', { k: de(1).k, v: true }), /na sua/); assert.equal(x.ve(1).d.total, 3); assert.equal(x.ve(3).d.total, 3);
  for (let id = 1; id <= 5; id++) for (const k of x.ve(id).d.falta) x.faz(id, 'abrir', { k, v: k === de(1).k ? id === 3 : k === de(3).k ? id === 1 : id < 3 });
  // Pônei: 3 votos, 1 a 2. Porta 3: 4 votos, 1 a 3. Portas 4 e 5: 4 votos, 2 a 2.
  assert.equal(x.S.tela, 'abre'); assert.deepEqual(x.S.jog.map(j => j.pontos), [200, 200, 100, 200, 200]); continua(x); assert.equal(x.S.tela, 'fim');
});
test('porta de quem não escreveu recebe ideias diferentes', () => { const x = abre(3); ate(x, 'portas'); assert.equal(x.S.d.portas.length, 3); assert.ok(x.S.d.portas.every(p => p.auto)); const y = abre(10); ate(y, 'portas'); assert.equal(y.S.d.portas.length, 3); });
test('segredo: rascunho, autor, voto e porta alheios só saem na hora', () => {
  for (const n of [3, 5]) {
    const x = abre(n); let g = 0;
    const olha = () => { for (let k = 0; k <= n; k++) { const d = x.ve(k).d, s = JSON.stringify(d), t = x.S.tela;
      if (t === 'escrever') { for (const m of s.matchAll(/r(\d+)-\d+/g)) assert.equal(+m[1], k); for (const a of x.S.d.itens) if (a.autor !== k) assert.ok(!s.includes(JSON.stringify(a.frase))); if (!k) assert.ok(!('minha' in d)); }
      if (t === 'votar') { assert.ok(!/"(autor|votos|sug|itens|res|auto)"/.test(s)); if (!k) assert.ok(!('meu' in d) && !('voto' in d)); else { assert.equal(d.meu, i(x).autor === k); assert.equal(d.voto, i(x).votos[k] ?? null); } for (const a of x.S.d.itens.slice(x.S.d.vez + 1)) assert.ok(!s.includes(JSON.stringify(a.frase))); }
      if (t === 'racha') for (const a of x.S.d.itens.slice(x.S.d.vez + 1)) assert.ok(!s.includes(JSON.stringify(a.frase)));
      if (t === 'porta') { for (const m of s.matchAll(/porta-(\d+)-/g)) assert.equal(+m[1], k); if (!k) assert.ok(!('minha' in d) && !('sug' in d)); }
      if (t === 'portas') { assert.ok(!/"(ids|votos|res|auto|sug)"/.test(s)); for (const p of d.portas) assert.deepEqual(Object.keys(p), ['k', 't']); if (!k) assert.ok(!('falta' in d)); }
      if (t === 'fim') assert.deepEqual(Object.keys(d).sort(), ['contra', 'melhor', 'passo', 'volta', 'voltas']);
    } };
    while (x.S.tela !== 'fim' && g++ < 1000) { olha(); anda(x); } olha(); assert.equal(x.S.tela, 'fim');
  }
});
test('quem lê não entrega o autor, e a leitura roda', () => {
  let igual = 0, tot = 0; for (let k = 0; k < 300; k++) { const x = abre(5, { vezes: 1 }), l = []; escreve(x); while (x.S.tela !== 'placar') { if (x.S.tela === 'votar') { tot++; l.push(x.S.d.leitor); if (x.S.d.leitor === i(x).autor) igual++; } x.faz(1, 'seguir'); } assert.equal(new Set(l).size, 5); }
  assert.ok(igual / tot > .14 && igual / tot < .26, String(igual / tot));
});
test('fora de hora, repetido e estragado', () => {
  const x = abre(4), a = x.S.d.itens[0], b = x.S.d.itens[1], p0 = passo(x);
  for (const t of ['', '  ', ' . ', null, 5, {}, ['x'], undefined]) assert.throws(() => x.faz(a.autor, 'completar', { q: a.q, t }), /Escreva/);
  for (const q of [undefined, 99, 'x', {}, b.q]) assert.throws(() => x.faz(a.autor, 'completar', { q, t: 'oi' }), /não é seu/);
  for (const [n, m] of [['votar', { passo: p0, v: true }], ['continuar', { passo: p0 }], ['abrir', { k: 0, v: true }], ['inventar', { t: 'x' }]]) assert.throws(() => x.faz(1, n, m));
  x.faz(a.autor, 'completar', { q: String(a.q), t: 'x'.repeat(200) + '.' }); assert.equal(a.t.length, 60); assert.throws(() => x.faz(a.autor, 'completar', { q: a.q, t: 'y' }), /já mandou/);
  x.faz(b.autor, 'completar', { q: b.q, t: 'comer jiló. ' }); assert.equal(b.t, 'comer jiló'); escreve(x);
  const p = passo(x), [e, f] = vivos(x).filter(id => id !== i(x).autor);
  assert.throws(() => x.faz(i(x).autor, 'votar', { passo: p, v: true }), /é seu/); for (const v of [1, 'true', null, undefined, {}]) assert.throws(() => x.faz(e, 'votar', { passo: p, v }), /sim ou não/);
  x.faz(e, 'votar', { passo: p, v: false }); assert.throws(() => x.faz(e, 'votar', { passo: p, v: true }), /já votou/); x.faz(1, 'seguir'); assert.throws(() => x.faz(f, 'votar', { passo: p, v: true }), /acabou/);
  const r = passo(x); x.faz(2, 'continuar', { passo: r }); assert.throws(() => x.faz(3, 'continuar', { passo: r }));
  ate(x, 'porta'); for (const t of ['', null, 7]) assert.throws(() => x.faz(1, 'inventar', { t }), /Escreva/); x.faz(1, 'inventar', { t: 'a' }); assert.throws(() => x.faz(1, 'inventar', { t: 'b' }), /já mandou/);
  x.faz(1, 'seguir'); const k = x.ve(1).d.falta[0]; for (const q of [99, null, 'x', String(k)]) assert.throws(() => x.faz(1, 'abrir', { k: q, v: true }), /Escolha/); assert.throws(() => x.faz(1, 'abrir', { k, v: 1 }), /Escolha/); x.faz(1, 'abrir', { k, v: true }); assert.throws(() => x.faz(1, 'abrir', { k, v: false }), /já escolheu/);
});
test('saída em qualquer ponto não trava nem deixa rastro', () => {
  for (const n of [4, 5, 8]) for (let corte = 0; corte < 130; corte++) {
    const x = abre(n, { vezes: 1 }); let g = 0;
    while (x.S.tela !== 'fim' && g < 1000) {
      if (g++ === corte) { x.faz(1, 'tirar', { id: 2 }); assert.notEqual(x.S.tela, 'lobby'); if (x.S.tela === 'fim') break; }
      if (g > corte && x.S.tela === 'votar') assert.ok(vivos(x).includes(x.S.d.leitor));
      for (let k = 0; k <= 1; k++) JSON.stringify(x.ve(k)); anda(x);
    }
    assert.equal(x.S.tela, 'fim'); assert.ok(x.S.jog.every(j => Number.isInteger(j.pontos))); if (g > corte) assert.ok(!x.ve(0).d.contra?.ids.includes(2));
  }
});
test('quem chega no meio assiste', () => { const x = abre(4); entrar(x.S, 'd5', 'Tarde'); const ve = () => x.ve(5).d; assert.ok(!('minha' in ve()) && !ve().jogam.includes(5)); escreve(x); assert.ok(!('meu' in ve())); assert.throws(() => x.faz(5, 'votar', { passo: passo(x), v: true }), /próxima/); ate(x, 'portas'); assert.ok(!('falta' in ve())); });
test('pacotes: só o que está ligado; o que falta vem do geral, sem repetir', () => {
  const de = (p, f) => PACOTES[p].some(a => a.frase === f);
  for (const p of IDS) for (const [n, vezes] of [[4, 1], [10, 3]]) { const x = abre(n, { pacotes: [p], vezes }), v = []; let volta = 0; while (x.S.tela !== 'fim') { if (x.S.d.volta !== volta) { volta = x.S.d.volta; v.push(...x.S.d.itens.map(a => a.frase)); } if (x.S.tela === 'porta') assert.ok(PORTAS[p].some(a => a.a === x.S.d.porta.a)); x.faz(1, 'seguir'); }
    assert.equal(new Set(v).size, v.length); assert.ok(v.every(f => de(p, f) || n === 10 && de('geral', f))); }
});
