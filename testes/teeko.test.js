import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { CASA, DESENHOS, FRASES } from '../jogos/teeko/conteudo.js'; import { LETRAS } from '../jogos/teeko/regras.js'; import { MAX, valida } from '../public/jogos/rabisco/desenho.js';
const abre = (n, cfg) => { const x = sala('teeko', n, cfg); x.faz(1, 'comecar'); return x; };
const gente = x => x.S.jog.map(j => j.id), tela = x => x.S.tela, passo = x => x.S.d.passo;
const risco = (id, n, r = 1) => [[id % 8, 1, 100 + id, 100 + n * 10 + r, 50, 60]];
const dono = x => JSON.stringify(x);
const desenha = (x, quem = () => true, d = risco) => { for (const id of gente(x)) while (tela(x) === 'desenhar' && quem(id) && x.S.d.fez[id].d < x.S.d.pede.d) x.faz(id, 'entregar', { r: x.S.d.r, n: x.S.d.fez[id].d, x: d(id, x.S.d.fez[id].d, x.S.d.r) }); if (tela(x) === 'desenhar') x.faz(1, 'seguir'); };
const escreve = (x, quem = () => true) => { for (const id of gente(x)) while (tela(x) === 'frases' && quem(id) && x.S.d.fez[id].f < x.S.d.pede.f) x.faz(id, 'frase', { r: x.S.d.r, n: x.S.d.fez[id].f, t: `frase ${x.S.d.fez[id].f} r${x.S.d.r} da ${id}` }); if (tela(x) === 'frases') x.faz(1, 'seguir'); };
const monta = (x, quem = () => true) => { for (const id of gente(x)) if (tela(x) === 'montar' && quem(id)) x.faz(id, 'montar', { r: x.S.d.r, d: 0, f: 1, c: id % 7 }); if (tela(x) === 'montar') x.faz(1, 'seguir'); };
const vota = (x, k = () => 0) => { for (const id of gente(x)) if (tela(x) === 'luta' && x.ve(id).d.posso && x.ve(id).d.voto == null) x.faz(id, 'votar', { passo: passo(x), k: k(id) }); if (tela(x) === 'luta') x.faz(1, 'seguir'); };
const anda = x => { const t = tela(x); if (t === 'desenhar') desenha(x); else if (t === 'frases') escreve(x); else if (t === 'montar') monta(x); else if (t === 'luta') vota(x, id => id % 2); else x.faz(1, 'continuar', { passo: passo(x) }); };

test('conteúdo: quantidade, tamanho, sem repetição e desenhos da casa válidos', () => {
  assert.ok(DESENHOS.geral.length >= 60 && FRASES.geral.length >= 60, `${DESENHOS.geral.length} ${FRASES.geral.length}`); assert.deepEqual(Object.keys(DESENHOS), Object.keys(FRASES));
  for (const g of [DESENHOS, FRASES]) { const l = Object.values(g).flat(); assert.equal(new Set(l).size, l.length); for (const t of l) assert.ok(t.length <= LETRAS, t); }
  assert.ok(CASA.length >= 10); for (const d of CASA) assert.ok(valida(d)); assert.equal(new Set(CASA.map(dono)).size, CASA.length);
});
test('partida inteira de 3 a 8: uma camiseta para cada um, n-1 lutas por torneio, final entre as campeãs', () => {
  for (let n = 3; n <= 8; n++) for (const rodadas of [1, 2]) {
    const x = abre(n, { rodadas }), vistas = {}; let i = 0;
    while (tela(x) !== 'fim' && i++ < 200) {
      vistas[tela(x)] = (vistas[tela(x)] ?? 0) + 1;
      if (tela(x) === 'montar') for (const id of gente(x)) { const o = x.S.d.op[id]; assert.equal(o.d.length, 3); assert.equal(o.f.length, 4); for (const l of [x.S.d.desenhos, x.S.d.frases]) assert.ok(x.S.d.r > 1 || n < 4 || l.every(p => p.vezes <= 2)); for (const k of o.d) assert.ok(x.S.d.desenhos[k].de !== id && !x.S.d.desenhos[k].u); for (const k of o.f) assert.notEqual(x.S.d.frases[k].de, id); assert.equal(new Set(o.d).size, 3); }
      if (tela(x) === 'luta' && x.S.d.luta === 1 && !x.S.d.final) assert.deepEqual(x.S.d.camisas.filter(c => c.r === x.S.d.r).map(c => c.de).sort(), gente(x));
      if (tela(x) === 'luta') assert.ok(x.ve(0).d.podem >= 1);
      anda(x);
    }
    const l = rodadas * (n - 1) + (rodadas > 1 ? 1 : 0); assert.deepEqual(vistas, { desenhar: rodadas, frases: rodadas, montar: rodadas, luta: l, golpe: l, campea: rodadas }); assert.equal(x.S.d.camisas.length, rodadas * n); assert.ok(x.S.d.camisas[0].campea);
    // Sem peça da casa, todo ponto tem dono: 4 por vitória, 8 por título, 12 na final.
    assert.equal(x.S.jog.reduce((s, j) => s + j.pontos, 0), rodadas * ((n - 1) * 4 + 8) + (rodadas > 1 ? 12 : 0));
  }
});
test('só relógio, sem ninguém entregar: peças da casa, camiseta sorteada para todos, chega ao fim', () => {
  for (const n of [3, 8]) { const x = abre(n); let i = 0; while (tela(x) !== 'fim' && i++ < 200) { if (tela(x) === 'montar') for (const id of gente(x)) { const d = x.ve(id).d.op.d.map(dono); assert.equal(new Set(d).size, 3); } if (x.S.fimEm) x.zera(); else x.faz(1, 'seguir'); } assert.equal(tela(x), 'fim'); assert.equal(x.S.d.camisas.length, 2 * n); assert.ok(x.S.d.camisas.every(c => c.so && !c.des && !c.fra)); }
});
test('um só entrega: os outros têm o que escolher e ele não recebe o próprio', () => {
  const x = abre(5); desenha(x, id => id === 2); escreve(x, id => id === 2); const o = x.S.d.op[2]; assert.ok(o.d.length === 3 && o.f.length >= 4 && o.d.every(k => x.S.d.desenhos[k].de === 0)); monta(x, id => id === 2); assert.equal(x.S.d.camisas.length, 5); assert.equal(x.S.d.camisas.filter(c => c.so).length, 4);
});
test('pontos: vitória, título, e só entram quando a autoria aparece', () => {
  const x = abre(4, { rodadas: 1 }); desenha(x); escreve(x); monta(x); const p = () => x.S.jog.map(j => j.pontos), d = x.S.d, soma = () => p().reduce((a, b) => a + b);
  const a = d.ringue[0]; vota(x); assert.equal(x.S.d.res.venceu, 0); assert.equal(d.camisas[a].v, 1); assert.equal(soma(), 0, 'o placar entregaria a dona do ringue'); anda(x); vota(x); assert.equal(soma(), 0); anda(x); const nova = d.ringue[1]; vota(x, () => 1); assert.equal(d.camisas[a].v, 2);
  assert.equal(soma(), 8); assert.deepEqual(d.ganho.reduce((s, g) => s + g.n, 0), 8); anda(x); assert.equal(tela(x), 'campea'); assert.equal(soma(), 8 + 4 + 8); assert.equal(d.campeas[0], nova);
  const c = d.camisas[nova], g = {}; [[c.de, 6], [d.desenhos[c.d].de, 3], [d.frases[c.f].de, 3]].forEach(([id, v]) => { g[id] = (g[id] ?? 0) + v; }); assert.deepEqual(Object.fromEntries(d.ganho.map(y => [y.id, y.n])), g); anda(x); assert.equal(tela(x), 'fim');
});
test('empate e luta sem voto: passa a desafiante', () => {
  const x = abre(4); desenha(x); escreve(x); monta(x); const [e1, e2] = gente(x).filter(id => x.ve(id).d.posso); x.faz(e1, 'votar', { passo: passo(x), k: 0 }); x.faz(e2, 'votar', { passo: passo(x), k: 1 }); assert.deepEqual([x.S.d.res.venceu, x.S.d.res.empate], [1, true]); anda(x); x.zera(); assert.equal(x.S.d.res.venceu, 1);
});
test('ações erradas, repetidas ou fora de hora', () => {
  const x = abre(4), não = (id, a, m) => assert.throws(() => x.faz(id, a, m), undefined, a + JSON.stringify(m));
  for (const v of [undefined, [], 'oi', [[0]], [[0, 1, -5, 0]], [[9, 0, 1, 1]], [[0, 1, 700, 0]]]) não(1, 'entregar', { r: 1, n: 0, x: v });
  não(1, 'frase', { r: 1, n: 0, t: 'cedo' }); não(1, 'entregar', { r: 2, n: 0, x: risco(1, 0) }); não(1, 'entregar', { r: 1, n: 1, x: risco(1, 0) }); não(1, 'ideia', { k: '__proto__' }); não(1, 'montar', { r: 1, d: 0, f: 0, c: 0 }); não(1, 'votar', { k: 0, passo: passo(x) }); não(1, 'continuar', { passo: passo(x) });
  x.faz(1, 'ideia', { k: 'd' }); assert.ok(x.ve(1).d.ideia.d); assert.deepEqual(x.ve(2).d.ideia, {});
  x.faz(1, 'entregar', { r: 1, n: 0, x: risco(1, 0) }); não(1, 'entregar', { r: 1, n: 0, x: risco(1, 0) }); assert.ok(!x.ve(1).d.ideia.d); x.faz(1, 'entregar', { r: 1, n: 1, x: risco(1, 1) }); não(1, 'entregar', { r: 1, n: 2, x: risco(1, 2) }); não(1, 'ideia', { k: 'd' });
  for (const t of ['', '  ', '!!!', null, {}, 5]) não(1, 'frase', { r: '1', n: '0', t }); x.faz(1, 'frase', { r: '1', n: '0', t: 'adiantada' }); não(1, 'frase', { r: 1, n: 0, t: 'adiantada' }); desenha(x); assert.equal(tela(x), 'frases'); assert.equal(x.S.d.fez[1].f, 1); escreve(x);
  for (const m of [{}, { d: 3, f: 0, c: 0 }, { d: 0, f: 4, c: 0 }, { d: 0, f: 0, c: 7 }, { d: -1, f: 0, c: 0 }, { d: '0', f: 0, c: 0 }, { d: 'length', f: 0, c: 0 }]) não(1, 'montar', { r: 1, ...m }); x.faz(1, 'montar', { r: 1, d: 0, f: 0, c: 0 }); não(1, 'montar', { r: 1, d: 0, f: 0, c: 0 }); monta(x, id => id > 1);
  const d = x.S.d, dona = d.camisas[d.ringue[0]].de, e = gente(x).find(id => x.ve(id).d.posso); não(dona, 'votar', { passo: passo(x), k: 1 }); for (const k of [2, '0', null, -1]) não(e, 'votar', { passo: passo(x), k }); não(e, 'votar', { passo: passo(x) - 1, k: 0 }); x.faz(e, 'votar', { passo: passo(x), k: 0 }); não(e, 'votar', { passo: passo(x), k: 1 }); vota(x); const p = passo(x); anda(x); não(2, 'continuar', { passo: p });
});
test('todos adiantaram as frases: pula a etapa de escrever', () => {
  const x = abre(3), fr = id => { for (let n = 0; n < 3; n++) x.faz(id, 'frase', { r: 1, n, t: `x${id}${n}` }); }; for (const id of [1, 2]) { for (const n of [0, 1]) x.faz(id, 'entregar', { r: 1, n, x: risco(id, n) }); fr(id); } x.faz(3, 'entregar', { r: 1, n: 0, x: risco(3, 0) }); x.faz(3, 'entregar', { r: 1, n: 1, x: risco(3, 1) }); assert.equal(tela(x), 'frases'); fr(3); assert.equal(tela(x), 'montar');
});
test('segredo: cada um só recebe os desenhos de que precisa, e autoria só na queda', () => {
  for (const n of [3, 6]) {
    const x = abre(n); let i = 0;
    while (tela(x) !== 'fim' && i++ < 200) {
      const S = x.S, d = S.d;
      for (let k = 0; k <= n; k++) {
        const v = x.ve(k).d, s = JSON.stringify(v), tem = d.desenhos.filter(o => s.includes(o.x)).length;
        if (['desenhar', 'frases'].includes(tela(x))) { assert.equal(tem, 0); assert.ok(!d.frases.some(f => s.includes(f.t))); }
        if (tela(x) === 'montar') { assert.equal(tem, k ? 3 : 0); assert.ok(!/"de"|"des"|"fra"/.test(s)); if (!k) assert.ok(!v.op); }
        if (tela(x) === 'luta') { assert.equal(tem, new Set(d.ringue.map(r => d.camisas[r].d)).size); if (!d.final) assert.ok(v.ringue.every(c => Object.keys(c).sort().join() === 'c,t,v,x')); if (!k) assert.ok(!('minhas' in v)); assert.ok(!('votos' in v) && !('res' in v)); }
        if (tela(x) === 'golpe' && !d.final) { assert.ok(v.ringue.every(c => !('de' in c))); const c = d.camisas[d.ringue[1 - d.res.venceu]]; assert.equal(v.caiu.de, c.de); assert.ok(!('voto' in v)); }
      }
      anda(x);
    }
  }
});
test('saída de gente em cada etapa não trava', () => {
  for (const n of [4, 5, 8]) for (const etapa of ['desenhar', 'frases', 'montar', 'luta', 'golpe', 'campea']) for (const so of [false, true]) for (const vez of [0, n + 3]) {
    const x = abre(n); let i = 0; while (!(tela(x) === etapa && i >= vez) && i++ < 200 && tela(x) !== 'fim') anda(x); if (tela(x) === 'fim') continue;
    const d = x.S.d, sai = etapa === 'luta' ? d.camisas[d.ringue[0]].de === 1 ? d.camisas[d.ringue[1]].de : d.camisas[d.ringue[0]].de : n; if (sai === 1) continue;
    if (so && etapa !== 'luta') for (const id of gente(x)) if (id !== sai) { if (etapa === 'desenhar') while (d.fez[id].d < d.pede.d) x.faz(id, 'entregar', { r: d.r, n: d.fez[id].d, x: risco(id, 5) }); if (etapa === 'frases') while (d.fez[id].f < d.pede.f) x.faz(id, 'frase', { r: d.r, n: d.fez[id].f, t: 'oi ' + id }); if (etapa === 'montar') x.faz(id, 'montar', { r: d.r, d: 0, f: 0, c: 0 }); }
    x.faz(1, 'tirar', { id: sai }); if (so && ['desenhar', 'frases', 'montar'].includes(etapa)) assert.notEqual(tela(x), etapa);
    i = 0; while (tela(x) !== 'fim' && i++ < 200) { for (const j of [0, ...gente(x)]) JSON.stringify(x.ve(j)); anda(x); } assert.equal(tela(x), 'fim');
  }
});
test('tamanho: com 8 pessoas e desenhos no limite, a sala fica bem abaixo de 2 MB', () => {
  const cheio = () => { const d = []; while (JSON.stringify(d).length < MAX - 220) d.push([Math.floor(Math.random() * 8), 1, 300, 300, ...Array.from({ length: 48 }, (_, i) => i % 4 < 2 ? 10 + Math.floor(Math.random() * 9) : -10)]); return valida(d) ?? assert.fail('desenho de teste inválido'); };
  const x = abre(8); let sala = 0, aviso = 0, i = 0;
  while (tela(x) !== 'fim' && i++ < 200) { if (tela(x) === 'desenhar') desenha(x, undefined, cheio); else anda(x); sala = Math.max(sala, JSON.stringify(x.S).length); for (let k = 0; k <= 8; k++) aviso = Math.max(aviso, JSON.stringify(x.ve(k)).length); }
  console.log(`maior sala: ${(sala / 1024).toFixed(0)} KB; maior aviso: ${(aviso / 1024).toFixed(0)} KB; no fim: ${(JSON.stringify(x.S).length / 1024).toFixed(0)} KB`); assert.ok(sala < 300e3 && aviso < 60e3, `${sala} ${aviso}`);
});
