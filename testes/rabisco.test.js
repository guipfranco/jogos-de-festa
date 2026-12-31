import test from 'node:test'; import assert from 'node:assert/strict'; import v8 from 'node:v8';
import { sala } from './ajuda.js'; import { FRASES } from '../jogos/rabisco/conteudo.js';
import { LADO, MAX, compacta, svg, valida } from '../public/jogos/rabisco/desenho.js';
const abre = (n, cfg) => { const x = sala('rabisco', n, cfg); x.faz(1, 'comecar'); return x; };
const risco = (id, p) => [[id % 8, 1, 10 * id, 10 * p, 5, 7, 3, 3]];
const segredo = (id, p) => `obra-${id}-${p}-fim`;
const entrega = (x, id) => { const d = x.ve(id).d, passo = d.passo; if (!d.sug && !d.recebi) return; x.faz(id, 'entregar', { passo, x: d.recebi?.t === 'frase' ? risco(id, passo) : segredo(id, passo) }); };
const escreve = x => ['frase', 'caderno'].includes(x.S.tela);
const vira = (x, i = 1) => x.faz(i, 'virar', { pagina: x.ve(0).d.pagina });
const vota = (x, t) => { const d = x.S.d, vez = d.vez, c = d.cad[vez]; for (const j of [...x.S.jog]) if (x.S.tela === 'voto' && x.S.d.vez === vez) x.faz(+j.dev.slice(1), 'votar', { vez, i: c.itens.findIndex((i, k) => k && i.t !== 'nada' && i.por !== j.id && (!t || i.t === t)) }); };

test('frases: 200 ou mais, curtas e sem repetição', () => { assert.ok(FRASES.length >= 200, FRASES.length); assert.equal(new Set(FRASES.map(f => f.toLowerCase())).size, FRASES.length); for (const f of FRASES) assert.ok(f.length > 5 && f.length <= 60 && f === f.trim(), f); });
test('partida inteira de 3 a 12: cada caderno passa por gente diferente, alterna e termina em frase', () => {
  for (let n = 3; n <= 12; n++) for (const etapas of ['volta', 6, 4]) {
    const x = abre(n, { etapas }), volta = n === 3 ? 4 : n % 2 ? n - 1 : n, total = Math.min(volta, etapas === 'volta' ? 99 : etapas); let i = 0;
    while (escreve(x)) for (let k = 1; k <= n; k++) if (escreve(x)) entrega(x, k);
    assert.equal(x.S.tela, 'pagina'); const { cad } = x.S.d; assert.equal(cad.length, n);
    for (const c of cad) {
      assert.deepEqual(c.itens.map(k => k.t), Array.from({ length: total + 1 }, (_, k) => k % 2 ? 'desenho' : 'frase')); assert.equal(c.itens[0].por, c.dono);
      const q = c.itens.map(k => k.por), meio = n === 3 ? q.slice(0, 3) : q.slice(0, n); assert.equal(new Set(meio).size, meio.length); q.forEach((a, k) => assert.ok(!k || a !== q[k - 1]));
      if (total === n) assert.equal(q.at(-1), c.dono);
    }
    while (x.S.tela !== 'fim' && i++ < 999) x.S.tela === 'pagina' ? vira(x) : vota(x);
    assert.equal(x.S.tela, 'fim'); assert.equal(x.S.jog.reduce((s, j) => s + j.pontos, 0), n * n); const t = x.ve(0).d.top; assert.equal(t.length, 3); assert.ok(t[0].votos >= t[1].votos && t[1].votos >= t[2].votos);
  }
});
test('segredo: cada um só recebe o item anterior do caderno que está com ele', () => {
  const x = abre(6, { etapas: 'volta' });
  while (escreve(x)) {
    for (let k = 1; k <= 6; k++) if (escreve(x)) {
      for (let o = 0; o <= 6; o++) {
        const v = x.ve(o), t = JSON.stringify(v), minha = o && !v.d.prontos.includes(o), r = v.d.recebi;
        assert.equal(!!(r || v.d.sug), !!minha); assert.ok((t.match(/obra-/g) ?? []).length <= 1); assert.ok(!t.includes('"cad"') && !t.includes('"ordem"'));
        if (r) { const c = x.S.d.cad.find(c => c.itens.at(-1).x === r.x || c.itens.at(-1).x === JSON.stringify(r.x)); assert.ok(c); assert.notEqual(c.itens.at(-1).por, o); assert.equal(r.por, undefined); }
      }
      entrega(x, k);
    }
  }
  // Na apresentação, só as páginas já viradas do caderno aberto.
  const c = x.S.d.cad[0]; for (let p = 0; p < c.itens.length; p++) { const t = JSON.stringify(x.ve(2)); c.itens.forEach((i, k) => { if (i.t === 'frase' && k > p) assert.ok(!t.includes(i.x)); }); assert.ok(!t.includes(x.S.d.cad[1].itens[0].x)); vira(x); }
});
test('quem não entregou: página em branco, e o próximo recebe o último item útil', () => {
  const x = abre(5, { etapas: 'volta' }); for (let k = 1; k <= 5; k++) entrega(x, k);
  const fora = 3, c = x.S.d.cad.find(c => JSON.stringify(c.itens[0].x) === JSON.stringify(x.ve(fora).d.recebi.x)), frase = c.itens[0].x;
  for (let k = 1; k <= 5; k++) if (k !== fora) entrega(x, k);
  x.zera(); assert.equal(x.S.d.fechando, true); assert.equal(x.S.d.passo, 1); x.zera(); assert.equal(x.S.d.passo, 2); assert.deepEqual(c.itens[1], { por: fora, t: 'nada' });
  const prox = [1, 2, 3, 4, 5].find(k => x.ve(k).d.recebi.x === frase); assert.ok(prox && prox !== fora); assert.equal(x.ve(prox).d.recebi.t, 'frase');
  // Enquanto alguém desenha, vale o tempo de desenho.
  assert.equal(x.S.fimEm - x.agora, 90000); entrega(x, prox); assert.equal(c.itens[2].t, 'desenho');
});
test('fim do tempo: dá uns segundos para o celular mandar sozinho, e "nada" só vale aí', () => {
  const x = abre(3); assert.throws(() => x.faz(1, 'entregar', { passo: 0, nada: true })); x.zera(); assert.equal(x.S.fimEm - x.agora, 4000);
  entrega(x, 1); entrega(x, 2); x.faz(3, 'entregar', { passo: 0, nada: true }); assert.equal(x.S.d.passo, 1); assert.equal(x.S.d.fechando, false);
  const c = x.S.d.cad.find(c => c.dono === 3); assert.ok(c.itens[0].auto && FRASES.includes(c.itens[0].x));
});
test('ninguém faz nada: chega ao fim, sem votos', () => { const x = abre(4); let i = 0; while (x.S.tela !== 'fim' && i++ < 200) x.S.fimEm ? x.zera() : vira(x); assert.equal(x.S.tela, 'fim'); assert.deepEqual(x.ve(1).d.top, []); });
test('conforme a mesa: até 6 trocas, e 4 com 9 ou mais', () => { for (const [n, t] of [[4, 4], [6, 6], [8, 6], [9, 4], [12, 4]]) { const x = sala('rabisco', n); x.faz(1, 'comecar'); assert.equal(x.S.d.total, t, n + ' pessoas'); } });
test('se alguém sai depois da primeira frase, nenhum caderno acaba em desenho', () => {
  for (const n of [4, 5, 6, 9, 12]) for (let quando = 1; quando <= 4; quando++) for (let v = 0; v < 6; v++) {
    const x = abre(n, { etapas: 'volta' }); while (escreve(x) && x.S.d.passo < quando) for (let k = 1; k <= n; k++) if (escreve(x)) entrega(x, k);
    x.faz(1, 'tirar', { id: 2 + v % (n - 1) }); let g = 0;
    while (escreve(x) && g++ < 99) { for (const j of [...x.S.jog]) if (escreve(x)) { if (x.S.d.maos) { const r = x.ve(j.id).d.recebi; if (r) { assert.equal(r.t, 'desenho'); const c = x.S.d.cad[x.S.d.maos[j.id]]; assert.notEqual(c.itens.findLast(i => i.t !== 'nada').por, j.id); } else if (!x.S.d.ok.includes(j.id)) assert.throws(() => x.faz(j.id, 'entregar', { passo: x.S.d.passo, x: 'oi' }), /nenhum caderno/); } entrega(x, j.id); } }
    assert.equal(x.S.tela, 'pagina'); for (const c of x.S.d.cad) assert.equal(c.itens.findLast(i => i.t !== 'nada').t, 'frase', `n=${n} quando=${quando}`); assert.equal(x.S.d.maos, undefined);
  }
  // Ninguém escreve a frase que falta: segue assim mesmo.
  const x = abre(4, { etapas: 'volta' }); for (let p = 0; p < 1; p++) for (let k = 1; k <= 4; k++) entrega(x, k); x.faz(1, 'tirar', { id: 3 }); let g = 0; while (escreve(x) && g++ < 40) { if (x.S.d.passo < x.S.d.total) for (const j of [...x.S.jog]) entrega(x, j.id); else x.zera(); } assert.equal(x.S.tela, 'pagina');
});
test('pegar o caderno de volta: só o próprio, e só enquanto alguém falta', () => {
  const x = abre(4), rec = (i, m) => assert.throws(() => x.faz(i, 'reabrir', m), /acabou/); rec(1, { passo: 0 }); entrega(x, 1); assert.equal(x.ve(1).d.fiz, 'frase'); assert.ok(!('fiz' in x.ve(2).d) && !('fiz' in x.ve(0).d));
  rec(2, { passo: 0 }); rec(1, { passo: 1 }); x.faz(1, 'reabrir', { passo: 0 }); assert.ok(x.ve(1).d.sug); x.faz(1, 'entregar', { passo: 0, x: 'outra frase' }); assert.deepEqual(x.S.d.cad.find(c => c.dono === 1).itens.map(i => i.x), ['outra frase']);
  for (const k of [2, 3, 4]) entrega(x, k); rec(4, { passo: 0 }); rec(4, { passo: 1 }); entrega(x, 1); const r = x.ve(1).d; assert.equal(r.fiz, 'desenho'); x.faz(1, 'reabrir', { passo: 1 }); assert.equal(x.ve(1).d.recebi.t, 'frase'); entrega(x, 1); x.zera(); rec(1, { passo: 1 });
});
test('gente saindo em qualquer etapa não trava', () => {
  for (const n of [4, 5, 8, 12]) for (let quando = 0; quando < 70; quando += 1) {
    const x = abre(n, { etapas: 'volta' }); let i = 0, saiu = false;
    const tira = () => { saiu = true; x.faz(1, 'tirar', { id: 2 + quando % (n - 1) }); };
    while (x.S.tela !== 'fim' && i++ < 900) {
      if (!saiu && i > quando) tira(); if (x.S.tela === 'fim') break;
      const vivos = x.S.jog.map(j => j.id); for (let k = 0; k <= n; k++) if (!k || vivos.includes(k)) JSON.stringify(x.ve(k));
      if (escreve(x)) { const k = x.ve(0).d.jogam.find(k => !x.S.d.ok.includes(k)); assert.ok(vivos.includes(k), 'etapa parada com todos prontos'); entrega(x, k); }
      else if (x.S.tela === 'pagina') vira(x); else vota(x);
    }
    assert.equal(x.S.tela, 'fim', `n=${n} quando=${quando}`);
  }
});
test('fora de hora, repetido ou alheio é recusado', () => {
  const x = abre(4), rec = (i, a, m) => assert.throws(() => x.faz(i, a, m)); rec(1, 'entregar', { passo: 1, x: 'a' }); rec(1, 'entregar', { passo: 0, x: '  ' }); rec(1, 'entregar', { passo: 0, x: { a: 1 } }); rec(1, 'virar', { pagina: 0 }); rec(1, 'votar', { vez: 0, i: 0 });
  entrega(x, 1); rec(1, 'entregar', { passo: 0, x: 'de novo' }); for (const k of [2, 3, 4]) entrega(x, k); rec(1, 'entregar', { passo: 1, x: 'era para desenhar' }); rec(1, 'entregar', { passo: 1, x: [] });
  while (escreve(x)) for (let k = 1; k <= 4; k++) if (escreve(x)) entrega(x, k);
  vira(x, 2); rec(3, 'virar', { pagina: 0 }); while (x.S.tela === 'pagina') vira(x); const c = x.S.d.cad[0], meu = c.itens.findIndex(i => i.por === 1); rec(1, 'votar', { vez: 0, i: meu }); rec(1, 'votar', { vez: 0, i: 0 }); rec(1, 'votar', { vez: 0, i: 99 }); rec(1, 'votar', { vez: 0, i: '1' }); rec(1, 'votar', { vez: 1, i: 0 });
  const i = c.itens.findIndex((i, k) => k && i.por !== 1); x.faz(1, 'votar', { vez: 0, i }); rec(1, 'votar', { vez: 0, i });
});
test('desenho: o servidor recusa o que não é desenho', () => {
  for (const d of [null, {}, 'x', [], [[]], [[0, 1, 5]], [[0, 1, 5, 5, 1]], [[9, 1, 5, 5]], [[-1, 1, 5, 5]], [[0, 3, 5, 5]], [[0, 1, 5.5, 5]], [[0, 1, '5', 5]], [[0, 1, -1, 5]], [[0, 1, LADO, 5, 1, 0]], [[0, 1, 5, 5, null, 1]], Array(1501).fill([0, 0, 1, 1]), [[0, 1, 5, 5, ...Array(8002).fill(0)]], Array(800).fill([0, 0, 100, 100])]) assert.equal(valida(d), null);
  assert.deepEqual(valida([[8, 2, 0, 0, 600, 600]]), [[8, 2, 0, 0, 600, 600]]);
  assert.doesNotMatch(svg([[0, 0, 1, 1]], '"><script>'), /<script/);
});
// Rabisco pesado e tremido: o pior que sai de um dedo.
const pesado = (tracos, pontos, s = 1) => Array.from({ length: tracos }, (_, k) => { let x = 300, y = 300; const t = [k % 8, k % 3, x, y]; for (let i = 0; i < pontos; i++) { const r = n => { s = (s * 16807) % 2147483647; return s % n; }; let a = r(41) - 20, b = r(41) - 20; if (x + a < 0 || x + a > LADO) a = -a; if (y + b < 0 || y + b > LADO) b = -b; x += a; y += b; t.push(a, b); } return t; });
test('desenho: o que passa do tamanho é simplificado, nunca recusado', () => {
  for (const d of [pesado(5, 100), pesado(60, 200), pesado(1, 5000), pesado(1400, 1), Array.from({ length: 1400 }, (_, i) => [0, 0, i % 600, 300])]) { const c = compacta(d); assert.ok(JSON.stringify(c).length <= MAX); assert.ok(c.length); assert.ok(valida(c)); assert.ok(JSON.stringify(compacta(d, 1400)).length <= 1400); }
});
test('pior caso de tamanho: 12 pessoas, volta completa, desenhos no limite', t => {
  const x = abre(12, { etapas: 'volta' }), cheio = Array.from({ length: 60 }, (_, i) => pesado(30, 60 - i)).find(d => JSON.stringify(d).length <= MAX); let sala = 0, v8max = 0, vista = {}; assert.ok(JSON.stringify(cheio).length > 6700, JSON.stringify(cheio).length);
  const mede = () => { sala = Math.max(sala, JSON.stringify(x.S).length); v8max = Math.max(v8max, v8.serialize(x.S).length); for (let k = 0; k <= 12; k++) vista[x.S.tela] = Math.max(vista[x.S.tela] ?? 0, JSON.stringify(x.ve(k)).length); };
  while (escreve(x)) { for (let k = 1; k <= 12; k++) if (escreve(x)) { const d = x.ve(k).d; if (d.recebi || d.sug) x.faz(k, 'entregar', { passo: d.passo, x: d.recebi?.t === 'frase' ? cheio : 'é'.repeat(80) }); } mede(); }
  let i = 0; while (x.S.tela !== 'fim' && i++ < 999) { x.S.tela === 'pagina' ? vira(x) : vota(x, 'desenho'); mede(); }
  t.diagnostic(`desenho ${JSON.stringify(cheio).length}; sala ${sala} (gravada ${v8max}); visões ${JSON.stringify(vista)}`);
  assert.ok(v8max < 6e5 && sala < 6e5); assert.ok(vista.caderno < 9500 && vista.pagina < 9500 && vista.voto < 14000 && vista.fim < 26000);
});
