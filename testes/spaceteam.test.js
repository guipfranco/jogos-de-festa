import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { sala } from './ajuda.js'; import { normal } from '../nucleo.js';
import regras, { parecidos, TIPOS, segundos } from '../jogos/spaceteam/regras.js'; import { NOMES, BOMBAS, ESCOLHAS, TRECHOS } from '../jogos/spaceteam/conteudo.js'; import { partida } from '../jogos/spaceteam/simula.mjs';

const voa = (n, cfg) => { const x = sala('spaceteam', n, cfg); x.faz(1, 'comecar'); for (let i = 1; i <= n; i++) x.faz(i, 'pronto'); assert.equal(x.S.tela, 'voo'); return x; };
const dono = (d, i) => +Object.entries(d.pain).find(([, l]) => l.some(c => c.i === i))?.[0], ctl = (d, i) => Object.values(d.pain).flat().find(c => c.i === i);
const cumpre = (x, id) => { const o = x.S.d.ord[id]; x.faz(dono(x.S.d, o.c), 'mexer', { i: o.c, v: o.v }); };
const resta = (x, id) => x.S.fimEm + x.S.d.ord[id].r - x.agora;
// O que tem de valer em qualquer instante do voo.
function certo(x) {
  const { S } = x, d = S.d; if (!['voo', 'susto'].includes(S.tela)) return; const ids = S.jog.filter(j => !j.fora).map(j => j.id), os = Object.values(d.ord);
  assert.deepEqual(Object.keys(d.ord).map(Number).sort(), ids, 'uma ordem por pessoa'); assert.deepEqual(Object.keys(d.pain).map(Number).sort(), ids);
  assert.equal(new Set(os.map(o => o.c)).size, os.length, 'duas ordens no mesmo controle');
  for (const o of os) { const c = ctl(d, o.c); assert.ok(c, 'ordem sem controle'); if ('v' in c) { assert.ok(Number.isInteger(o.v)); assert.notEqual(o.v, c.v, 'já está no valor pedido'); } else assert.equal(o.v, undefined); assert.ok(o.r >= 0 && o.r <= o.t + 1); }
  assert.ok(S.fimEm > 0); if (S.tela === 'voo') assert.equal(Math.min(...os.map(o => o.r)), 0); assert.ok(d.saude > 0 && d.saude <= 100);
}

test('conteúdo: 120 nomes ou mais, sem repetição, curtos e que cabem no botão', () => {
  const l = [...NOMES, ...BOMBAS, ...ESCOLHAS].map(x => x[1]); assert.ok(NOMES.length >= 120, NOMES.length + ''); assert.equal(new Set(l.map(normal)).size, l.length);
  for (const n of l) { assert.ok(n.length <= 21, n); for (const p of n.split(' ')) assert.ok(p.length <= 15, p); }
  for (const [a, , op] of ESCOLHAS) { assert.match(a, /^[ao]$/); assert.equal(op.length, 3); assert.ok(op.every(o => o.length <= 9)); } assert.ok(TRECHOS.length >= 11);
});
test('painéis: nomes do mesmo trecho não se parecem e mudam no seguinte', () => {
  for (const n of [2, 5, 8]) for (let r = 0; r < 15; r++) { const x = sala('spaceteam', n, { trechos: 12 }); x.faz(1, 'comecar'); let antes = [];
    for (let t = 0; t < 8; t++) { const nomes = x.S.jog.flatMap((_, i) => x.ve(i + 1).d.painel.map(c => c.nome)); for (const a of nomes) for (const b of nomes) if (a !== b) assert.ok(!parecidos(a, b), a + ' / ' + b); assert.equal(new Set(nomes).size, nomes.length); assert.ok(nomes.filter(m => antes.includes(m)).length <= nomes.length * .2); antes = nomes;
      x.faz(1, 'seguir'); x.S.d.feito = x.S.d.meta - 1; x.S.d.quando = []; cumpre(x, 1); assert.equal(x.S.tela, 'preparar'); assert.equal(x.S.d.n, t + 2); } }
});
test('painel nunca passa de quatro linhas', () => { for (const n of [2, 3, 4, 5, 8]) { const x = sala('spaceteam', n, { trechos: 12 }); x.faz(1, 'comecar'); for (let t = 0; t < 11; t++) { for (const l of Object.values(x.S.d.pain)) { const altura = l.reduce((s, c) => s + ('se'.includes(c.q) ? 1 : .5), 0); assert.ok(altura >= 2 && altura <= 4); } x.faz(1, 'seguir'); x.S.d.feito = x.S.d.meta - 1; x.S.d.quando = []; cumpre(x, 1); } } });

test('ordem cumprida anda, ordem vencida fere, e cada uma vence na sua hora', () => {
  const x = voa(3), { d } = x.S, T = segundos(x.S, 1); x.passa(2); cumpre(x, 1); certo(x); assert.equal(d.feito, 1); assert.equal(d.res[1], 1); assert.ok(Math.abs(resta(x, 1) - T * 1000) < 2); assert.ok(Math.abs(resta(x, 2) - (T - 2) * 1000) < 2);
  const k1 = d.ord[1].k; x.passa(T - 2 + .01); x.passa(.01); assert.ok(d.saude < 100); assert.equal(d.res[2], 0); assert.equal(d.res[3], 0); assert.equal(d.ord[1].k, k1, 'a de quem começou depois continua'); const s = d.saude; x.passa(1.9); assert.equal(d.saude, s); x.passa(.2); assert.ok(d.saude < s); assert.notEqual(d.ord[1].k, k1); certo(x);
});
test('pausa leva todas as ordens juntas, mesmo longa e mesmo tirando alguém', () => {
  const x = voa(4), { S } = x; x.passa(3); cumpre(x, 1); x.passa(2); cumpre(x, 2); const antes = [1, 2, 3, 4].map(i => resta(x, i)), saude = S.d.saude;
  x.faz(1, 'pausar'); assert.equal(S.fimEm, null); x.passa(5000); assert.throws(() => cumpre(x, 1), /pausado/); for (let i = 0; i <= 4; i++) x.ve(i); assert.equal(S.d.saude, saude); x.faz(1, 'retomar'); assert.deepEqual([1, 2, 3, 4].map(i => resta(x, i)), antes); certo(x);
  x.faz(1, 'pausar'); x.passa(700); x.faz(1, 'tirar', { id: 3 }); assert.equal(S.fimEm, null); x.passa(700); x.faz(1, 'retomar'); certo(x); for (const [k, i] of [[0, 1], [1, 2], [3, 4]]) assert.ok(Math.abs(resta(x, i) - antes[k]) < 3 || Math.abs(resta(x, i) - S.d.ord[i].t) < 3);
});
test('susto para as ordens e devolve o tempo que faltava, também com pausa no meio', () => {
  const x = voa(3), { S } = x; x.passa(4); const antes = [1, 2, 3].map(i => resta(x, i)); regras._imprevisto(S, x.agora, 'calado'); assert.equal(S.tela, 'susto'); certo(x); x.passa(1); x.faz(1, 'pausar'); x.passa(100); x.faz(1, 'retomar'); x.passa(5.01); assert.equal(S.tela, 'voo'); assert.equal(S.d.nota.o, 'escapou');
  [1, 2, 3].forEach((i, k) => assert.ok(Math.abs(resta(x, i) - antes[k]) < 3)); certo(x);
});
test('imprevistos: cada um se resolve e cada um pode dar errado', () => {
  const abre = tipo => { const x = voa(3); regras._imprevisto(x.S, x.agora, tipo); return [x, x.S, x.S.d]; };
  for (const tipo of TIPOS) { const [x] = abre(tipo); certo(x); for (let i = 0; i <= 3; i++) x.ve(i); }
  { const [x, S, d] = abre('segura'), k = d.susto.k; x.faz(1, 'agarra', { k }); x.faz(2, 'agarra', { k }); x.passa(2); x.faz(3, 'agarra', { k }); assert.equal(S.tela, 'susto', 'toque velho não conta'); x.faz(1, 'agarra', { k }); x.passa(.5); x.faz(2, 'agarra', { k }); assert.equal(S.tela, 'voo'); assert.equal(d.nota.o, 'escapou'); }
  { const [x, S, d] = abre('segura'); x.passa(13); assert.equal(S.tela, 'voo'); assert.equal(d.saude, 90); assert.equal(d.nota.o, 'bateu'); }
  { const [x, S, d] = abre('calado'); assert.throws(() => x.faz(2, 'agarra', { k: -1 })); x.faz(2, 'agarra', { k: d.susto.k }); assert.equal(d.saude, 90); assert.deepEqual(d.nota.ids, [2]); }
  { const [x, S, d] = abre('fila'), s = d.susto, o = [1, 2, 3].sort((a, b) => s.num[a] - s.num[b]), m = { k: s.k }; x.faz(o[0], 'agarra', m); assert.throws(() => x.faz(o[0], 'agarra', m)); x.faz(o[2], 'agarra', m); assert.deepEqual(s.ok, []); assert.equal(s.erro, o[2]); for (const i of o) x.faz(i, 'agarra', m); assert.equal(S.tela, 'voo'); assert.equal(d.nota.o, 'escapou'); }
  { const x = voa(3), { d } = x.S, p = structuredClone(d.pain); regras._imprevisto(x.S, x.agora, 'troca'); const [a, b] = d.nota.ids; assert.deepEqual(d.pain[a], p[b]); assert.deepEqual(d.pain[b], p[a]); certo(x); const c = d.pain[a][0]; assert.throws(() => x.faz(b, 'mexer', { i: c.i, v: 0 }), e => e.cod === 'passou'); }
  { const [x, , d] = abre('chiado'), [a] = d.nota.ids, v = x.ve(a).d; assert.ok(v.ruim); const c = ctl(d, d.ord[a].c), cheio = { b: NOMES, c: NOMES, s: NOMES, m: BOMBAS, e: ESCOLHAS }[c.q][c.n][1]; assert.equal(v.ordem.nome.length, cheio.length); assert.equal(v.ordem.nome, x.ve(a).d.ordem.nome); for (let i = 0; i < 3; i++) cumpre(x, a); assert.ok(!x.ve(a).d.ruim); }
});
test('mexer à toa: dois toques de graça, o terceiro custa; logo depois da ordem não conta', () => {
  const x = voa(2), { d } = x.S, solto = () => d.pain[1].find(c => 'v' in c && !Object.values(d.ord).some(o => o.c === c.i)), vai = () => { const c = solto(); x.faz(1, 'mexer', { i: c.i, v: c.v ? 0 : 1 }); };
  vai(); vai(); assert.equal(d.saude, 100); vai(); assert.equal(d.saude, 98); assert.equal(d.nota.o, 'toa');
  const o = d.ord[2], q = dono(d, o.c), c = ctl(d, o.c); cumpre(x, 2); const antes = d.toa[q] ?? 0; if (!Object.values(d.ord).some(y => y.c === c.i)) x.faz(q, 'mexer', { i: c.i, v: 'v' in c ? (c.v ? 0 : 1) : undefined }); assert.equal(d.toa[q] ?? 0, antes);
});
test('ações inválidas ou fora de hora não mudam nada', () => {
  const x = sala('spaceteam', 3); x.faz(1, 'comecar'); assert.throws(() => x.faz(1, 'mexer', { i: 1 })); assert.throws(() => x.faz(1, 'agarra', { k: 1 })); x.faz(1, 'pronto'); assert.throws(() => x.faz(1, 'pronto')); x.faz(2, 'pronto'); x.faz(3, 'pronto');
  const { d } = x.S, seu = d.pain[2][0], meu = d.pain[1].find(c => c.q === 's') ?? d.pain[1].find(c => 'v' in c), foto = JSON.stringify(d);
  for (const m of [{}, { i: 'a' }, { i: null }, { i: 1e9 }, { i: [meu.i], v: 1 }, { i: seu.i, v: 0 }, { i: meu.i }, { i: meu.i, v: 99 }, { i: meu.i, v: -1 }, { i: meu.i, v: '1' }, { i: meu.i, v: 1.5 }, { i: meu.i, v: meu.v }, { i: meu.i, v: { a: 1 } }]) assert.throws(() => x.faz(1, 'mexer', m), JSON.stringify(m)); assert.throws(() => x.faz(1, 'pronto')); assert.throws(() => x.faz(1, 'agarra', {})); assert.equal(JSON.stringify(d), foto);
});
test('segredo: cada um vê só o próprio painel e a própria ordem; TV e visitas, nada', () => {
  const x = voa(4); x.S.jog[3].fora = false; for (const tipo of [null, ...TIPOS]) { if (tipo) { while (x.S.tela === 'susto') x.faz(1, 'seguir'); regras._imprevisto(x.S, x.agora, tipo); }
    for (let i = 0; i <= 4; i++) { const v = x.ve(i).d, t = JSON.stringify(v); if (!i) assert.ok(!v.painel && !v.ordem && v.susto?.num === undefined); for (const chave of ['pain"', 'ord"', 'recem', 'quando', 'toa":{']) assert.ok(!t.includes('"' + chave), chave);
      if (i && x.S.tela === 'voo') { assert.deepEqual(v.painel.map(c => c.i), x.S.d.pain[i].map(c => c.i)); assert.equal(v.ordem.k, x.S.d.ord[i].k); }
      if (i && v.susto && tipo === 'fila') assert.equal(v.susto.num, x.S.d.susto.num[i]); } }
  assert.ok(JSON.stringify(x.ve(1)).length < 3000, 'mensagem enxuta');
  const y = sala('spaceteam', 3); y.faz(1, 'comecar'); y.S.jog[2].fora = true; assert.ok(!y.ve(3).d.painel);
});
test('saída de gente em toda etapa: as ordens e os controles dela se resolvem', () => {
  for (const n of [3, 5, 8]) for (const tipo of ['preparar', null, ...TIPOS]) { const x = sala('spaceteam', n); x.faz(1, 'comecar');
    if (tipo !== 'preparar') { for (let i = 1; i <= n; i++) x.faz(i, 'pronto'); if (tipo) regras._imprevisto(x.S, x.agora, tipo); } else for (let i = 1; i < n; i++) x.faz(i, 'pronto');
    if (tipo === 'fila') { const s = x.S.d.susto; for (const [i] of Object.entries(s.num).filter(([i]) => +i !== n).sort((a, b) => a[1] - b[1])) if (s.num[i] < s.num[n]) x.faz(+i, 'agarra', { k: s.k }); }
    x.faz(1, 'tirar', { id: n }); if (tipo === 'preparar') assert.equal(x.S.tela, 'voo'); certo(x); for (let k = n - 1; k > 2; k--) { x.faz(1, 'tirar', { id: k }); certo(x); }
    if (x.S.tela === 'susto') x.passa(30); for (let r = 0; r < 4 && x.S.tela === 'voo'; r++) { cumpre(x, 1); certo(x); if (x.S.tela === 'susto') x.passa(30); } x.faz(1, 'tirar', { id: 2 }); assert.equal(x.S.tela, 'lobby'); }
});
test('sair quando o trecho já estava cheio fecha o trecho', () => { const x = voa(4); x.S.d.feito = 25; x.S.d.quando = []; x.faz(1, 'tirar', { id: 4 }); assert.equal(x.S.d.n, 2); assert.equal(x.S.tela, 'preparar'); });
test('ninguém joga: a nave quebra sozinha e a partida acaba', () => { for (const n of [2, 8]) { const x = sala('spaceteam', n); x.faz(1, 'comecar'); let i = 0; while (x.S.tela !== 'fim' && i++ < 500) { x.zera(); certo(x); } assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.venceu, false); assert.equal(x.S.fimEm, null); assert.equal(x.ve(0).d.conta.length, n); } });
test('robôs jogam partidas inteiras, com 2, 4 e 8 pessoas, e a dificuldade tem degraus', () => {
  const media = (n, j, cfg, N = 12) => { const l = Array.from({ length: N }, () => partida(n, j, cfg, certo)); return { t: l.reduce((s, x) => s + x.trecho + (x.venceu ? 1 : 0), 0) / N, min: l.reduce((s, x) => s + x.min, 0) / N, imp: l.reduce((s, x) => s + x.imprevistos, 0) }; };
  for (const n of [2, 4, 8]) { const facil = media(n, 'media', { dificuldade: 'calma' }), normal = media(n, 'media', {}), lenta = media(n, 'lenta', {}), doida = media(n, 'lenta', { dificuldade: 'doida' });
    assert.ok(facil.t > 8.8, 'tranquila: chega'); assert.ok(normal.t > 8, 'normal: gente média chega perto do fim'); assert.ok(lenta.t > 5.5 && lenta.t < 8.9, 'normal: gente lenta sofre ' + lenta.t); assert.ok(doida.t < lenta.t); assert.ok(normal.min > 5 && normal.min < 12, normal.min + ''); assert.ok(normal.imp > 0); }
  assert.ok(partida(3, 'rapida', { trechos: 5 }).venceu);
});
test('estilo só com o prefixo do jogo', () => { const css = readFileSync(new URL('../public/jogos/spaceteam/estilo.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})+\}/g, ''); for (const [, s] of css.matchAll(/(?:^|\})\s*([^{}@]+)\{/g)) assert.match(s.trim(), /^(body)?\[data-jogo=spaceteam\]/, s); });