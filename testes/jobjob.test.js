import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { ENTREVISTA, GELO, PRONTAS } from '../jogos/jobjob/conteudo.js'; import { FORTES, PECAS } from '../jogos/jobjob/regras.js';
import { LIGACAO, forte, junta, palavras } from '../jogos/jobjob/palavras.js';
const abre = (n, cfg) => { const x = sala('jobjob', n, cfg); x.faz(1, 'comecar'); return x; };
const gente = x => x.S.jog.map(j => j.id), f = x => x.S.d.duelos[x.S.d.vez], passo = x => x.S.d.passo, seg = (x, i = 1) => x.faz(i, 'continuar', { passo: passo(x) });
const responde = (x, t = (id, q) => `Eu${id} comi zebra${id}q${q} com farofa${id} molhada ontem`) => { for (const id of gente(x)) for (const g of [...(x.S.d.gelo[id] ?? [])]) { const v = t(id, g.q); if (v != null && x.S.tela === 'gelo') x.faz(id, 'responder', { q: g.q, t: v }); } if (x.S.tela === 'gelo') x.faz(1, 'seguir'); };
const monta = (x, quem = () => true) => { for (const id of gente(x)) for (const d of [...x.S.d.duelos]) if (x.S.tela === 'montar' && d.autores.includes(id) && quem(id, d)) x.faz(id, 'montar', { q: d.q, l: [[0, 0], [-1, 0], [1, 1]] }); if (x.S.tela === 'montar') x.faz(1, 'seguir'); };
const vota = (x, k) => { for (const id of gente(x)) { const d = x.S.tela === 'votar' && x.ve(id).d; if (d && d.posso) x.faz(id, 'votar', { passo: passo(x), k: d.lados.find(l => l.k !== d.meu && (k == null || l.k === k))?.k ?? d.lados.find(l => l.k !== d.meu).k }); } };

test('palavras: pontuação, acento, hífen, número, emoji', () => {
  const c = (t, l) => assert.deepEqual(palavras(t), l, t);
  c('Meu tio, o João, caiu.', ['meu', 'tio', 'o', 'João', 'caiu']);
  c('“Pé-de-moleque” é bom... Não é?', ['pé-de-moleque', 'é', 'bom', 'não', 'é']);
  c('sim,claro!Vamos', ['sim', 'claro', 'vamos']); c('Paguei R$ 3,50 às 10:30', ['paguei', 'R$', '3,50', 'às', '10:30']);
  c('copo d’água / d\'água', ['copo', 'd’água', 'd\'água']); c('MINHA AVÓ É BRAVA', ['minha', 'avó', 'é', 'brava']); c('O RH ligou', ['o', 'RH', 'ligou']); c('RH ligou', ['RH', 'ligou']);
  c('amo pizza🍕🍕demais ❤️', ['amo', 'pizza', '🍕🍕', 'demais', '❤️']); c('casa — e/ou rua – aqui - ali', ['casa', 'e', 'ou', 'rua', 'aqui', 'ali']);
  c('... !!! ,', []); c('cafe\u0301 100% (bom)', ['café', '100%', 'bom']); c('Eu. Ana foi', ['eu', 'ana', 'foi']);
  assert.equal(junta(['não', 'sei', ',', 'mas', 'vou', '!']), 'Não sei, mas vou!');
});
test('conteúdo: quantidade, tamanho, sem repetição, e prontas com palavras que servem', () => {
  assert.ok(GELO.geral.length >= 60 && ENTREVISTA.geral.length >= 60 && PRONTAS.length >= 30); assert.deepEqual(Object.keys(GELO), Object.keys(ENTREVISTA));
  for (const g of [GELO, ENTREVISTA]) { const l = Object.values(g).flat(); assert.equal(new Set(l).size, l.length); for (const t of l) assert.ok(t.length <= 80, t); }
  for (const t of PRONTAS) { assert.ok(t.length <= 90); assert.ok(palavras(t).filter(forte).length >= 4, t); }
  assert.equal(new Set(LIGACAO).size, LIGACAO.length);
});
test('partida inteira com todos agindo, de 3 a 10', () => {
  for (const n of [3, 4, 5, 6, 7, 8, 9, 10]) for (const rodadas of [1, 2, 3]) {
    const x = abre(n, { rodadas, pacotes: n % 2 ? ['geral'] : ['geral', 'minas', 'adulto'] }), vistas = {}; let i = 0;
    while (x.S.tela !== 'fim' && i++ < 300) {
      vistas[x.S.tela] = (vistas[x.S.tela] ?? 0) + 1;
      if (x.S.tela === 'gelo') responde(x);
      else if (x.S.tela === 'montar') {
        const { duelos } = x.S.d; for (const id of gente(x)) assert.equal(duelos.filter(d => d.autores.includes(id)).length, n <= 6 ? 2 : 1);
        for (const d of duelos) assert.ok(d.autores.length >= 2 && new Set(d.autores).size === d.autores.length); monta(x);
      } else if (x.S.tela === 'votar') { assert.ok(x.ve(0).d.podem >= 2, `${n}: vota pouca gente`); vota(x); } else seg(x, n);
    }
    const g = rodadas * (n <= 6 ? n === 3 ? 2 : n : Math.floor(n / 2)); assert.deepEqual(vistas, { gelo: rodadas, montar: rodadas, votar: g, revelar: g, ...rodadas > 1 && { placar: rodadas - 1 } });
    const total = x.S.jog.reduce((s, j) => s + j.pontos, 0), certo = g / rodadas * 100 * (rodadas + 1); assert.ok(Math.abs(total - certo) <= g * 2, `${total} de ${certo}`);
  }
});
test('material: ninguém recebe a própria frase, há palavras de sobra, e o arquivo completa', () => {
  for (const n of [3, 6, 10]) for (const modo of ['todos', 'curto', 'ninguem', 'um']) {
    const x = abre(n); for (let r = 0; r < 2; r++) {
      responde(x, (id, q) => modo === 'todos' ? `Eu${id} comi zebra${id}q${q} com farofa${id} molhada ontem` : modo === 'curto' ? `sim${id} de novo` : modo === 'um' && id === 1 ? `Eu1 falo bastante coisa` : null);
      assert.equal(x.S.tela, 'montar');
      for (const id of gente(x)) { const m = x.S.d.mat[id]; assert.ok(m.every(t => t.de !== id)); assert.ok(m.length >= 4 && m.length <= 9); assert.ok(m.flatMap(t => t.pal).filter(forte).length >= FORTES, `${n} ${modo}`); assert.ok(!JSON.stringify(m).includes(`Eu${id} `)); if (modo === 'todos' && !r) assert.ok(m.some(t => t.de)); }
      while (x.S.tela !== 'gelo' && x.S.tela !== 'fim') x.faz(1, 'seguir');
    }
  }
});
test('só relógio, sem ninguém entregar, chega ao fim com zero', () => {
  for (const n of [3, 10]) { const x = abre(n); let i = 0; while (x.S.tela !== 'fim' && i++ < 200) { assert.ok(x.S.fimEm); x.zera(); } assert.equal(x.S.tela, 'fim'); assert.ok(x.S.jog.every(j => j.pontos === 0)); assert.equal(x.S.d.cedeu, null); }
});
test('o servidor confere cada palavra', () => {
  const x = abre(4); responde(x); const d = x.S.d.duelos[0], id = d.autores[0], q = d.q, manda = l => x.faz(id, 'montar', { q, l });
  for (const l of [undefined, [], 'oi', [[0]], [[0, 0, 0]], [[99, 0]], [[0, 99]], [[0, -1]], [[-2, 0]], [[-1, 999]], [['0', 0]], [[0, 0.5]], [[0, 'length']], [['length', 0]], [null], [[0, 0], [0, 0]], [[-1, 0], [-1, 1]], Array(PECAS + 1).fill([-1, 0])]) assert.throws(() => manda(l), undefined, JSON.stringify(l));
  assert.throws(() => x.faz([1, 2, 3, 4].find(i => !d.autores.includes(i)), 'montar', { q, l: [[0, 0]] }), /não é sua/);
  const t = x.S.d.mat[id][1].pal[2]; manda([[1, 2], [-1, 0], [-1, 0], [0, 0]]); assert.deepEqual(d.resp[id].map(p => p.t), [t, 'e', 'e', x.S.d.mat[id][0].pal[0]]); assert.equal(d.resp[id][0].de, x.S.d.mat[id][1].de);
  assert.throws(() => manda([[0, 0]]), /já entregou/);
});
test('quebra-gelo: frase curta não vale, a não ser pelo relógio; pergunta alheia e repetida, não', () => {
  const x = abre(4), q = x.S.d.gelo[1][0].q; for (const t of ['', null, {}, 'sim', 'sim claro', '... !!! ???']) assert.throws(() => x.faz(1, 'responder', { q, t }));
  assert.throws(() => x.faz(2, 'responder', { q, t: 'uma frase inteira' }), /não é sua/); assert.throws(() => x.faz(1, 'montar', { q, l: [[0, 0]] })); assert.throws(() => x.faz(1, 'continuar', { passo: passo(x) }));
  x.faz(1, 'responder', { q, t: 'sim', auto: true }); assert.throws(() => x.faz(1, 'responder', { q, t: 'uma frase inteira' }), /já respondeu/);
});
test('pontos: divisão, última rodada em dobro, resposta sozinha, e ninguém vota na própria', () => {
  const x = abre(5, { rodadas: 2 }); responde(x); monta(x); let a = f(x), fora = gente(x).filter(i => !a.autores.includes(i));
  assert.throws(() => x.faz(a.autores[0], 'votar', { passo: passo(x), k: 0 }), /é sua/); assert.throws(() => x.faz(fora[0], 'votar', { passo: passo(x), k: 9 })); assert.throws(() => x.faz(fora[0], 'votar', { passo: passo(x) - 1, k: 0 }));
  x.faz(fora[0], 'votar', { passo: passo(x), k: 0 }); assert.throws(() => x.faz(fora[0], 'votar', { passo: passo(x), k: 1 }), /já votou/); x.faz(fora[1], 'votar', { passo: passo(x), k: 0 }); x.faz(fora[2], 'votar', { passo: passo(x), k: 1 });
  assert.deepEqual(a.res.map(r => r.pontos), [67, 33]); const p = passo(x); seg(x); assert.throws(() => x.faz(2, 'continuar', { passo: p }));
  while (x.S.tela !== 'gelo') x.faz(1, 'seguir'); responde(x); const alvo = x.S.d.duelos[0].q; monta(x, (id, d) => d.q !== alvo || id === d.autores[0]);
  let viu = 0; while (x.S.tela !== 'fim') { if (x.S.tela === 'votar') vota(x, 0); const g = f(x); if (g.q === alvo) { viu++; assert.deepEqual(g.res.map(r => r.pontos), [200]); assert.equal(x.ve(0).d.faltou.length, 1); } else assert.deepEqual(g.res.map(r => r.pontos), [200, 0]); seg(x); } assert.equal(viu, 1);
  const y = abre(3); responde(y); monta(y); const eu = f(y).lados[0]; assert.throws(() => y.faz(eu.de, 'votar', { passo: passo(y), k: 0 }), /na sua/); vota(y); assert.equal(y.S.tela, 'revelar');
  // Com três e uma falta, quem não entregou vota.
  const z = abre(3); responde(z); const c = z.S.d.duelos[0].q; monta(z, (id, d) => d.q !== c || id !== d.autores[0]); assert.equal(z.S.tela, 'votar'); assert.equal(z.ve(0).d.podem, 1); vota(z); assert.equal(z.S.tela, 'revelar');
});
test('segredo: material só para o dono, autoria e origem só na revelação', () => {
  for (const n of [3, 5, 8]) {
    const x = abre(n), feitas = new Set(); let i = 0;
    while (x.S.tela !== 'fim' && i++ < 200) {
      const S = x.S, t = S.tela;
      for (let k = 0; k <= n; k++) {
        const d = x.ve(k).d, s = JSON.stringify(d);
        if (t === 'gelo') { for (let o = 1; o <= n; o++) if (o !== k) for (const g of S.d.gelo[o]) assert.ok(!s.includes(JSON.stringify(g.p))); }
        if (t === 'montar') { if (!k) assert.ok(!d.tiras && !d.minhas); else for (const a of d.tiras ?? []) assert.ok(Array.isArray(a) && a.every(p => typeof p === 'string')); }
        if (t === 'votar') { assert.ok(d.lados.every(l => Object.keys(l).join() === 'k,pal' && l.pal.every(p => Object.keys(p).join() === 't,l'))); assert.ok(!('autores' in d) && !('res' in d) && !('faltou' in d)); if (n > 3) assert.ok(!d.jogam); if (!k) assert.ok(!('meu' in d) && !('voto' in d)); }
      }
      feitas.add(t); if (t === 'gelo') responde(x); else if (t === 'montar') monta(x); else if (t === 'votar') vota(x); else seg(x);
    }
    assert.ok(['gelo', 'montar', 'votar', 'revelar', 'placar'].every(t => feitas.has(t)));
  }
});
test('saída de gente em cada etapa não trava', () => {
  for (const n of [4, 5, 7, 10]) for (const etapa of ['gelo', 'montar', 'votar', 'revelar', 'placar']) for (const parte of [0, 1]) {
    const x = abre(n); let i = 0;
    while (x.S.tela !== etapa && i++ < 60) { if (x.S.tela === 'gelo') responde(x); else if (x.S.tela === 'montar') monta(x); else if (x.S.tela === 'votar') vota(x); else seg(x); }
    const sai = etapa === 'votar' ? f(x).autores.find(a => a !== 1) : n;
    if (parte && etapa === 'gelo') for (const id of gente(x)) if (id !== sai) for (const g of [...x.S.d.gelo[id]]) x.faz(id, 'responder', { q: g.q, t: 'uma frase bem inteira' });
    if (parte && etapa === 'montar') for (const d of [...x.S.d.duelos]) for (const id of [...d.autores]) if (id !== sai) x.faz(id, 'montar', { q: d.q, l: [[0, 0]] });
    if (parte && etapa === 'votar') { const l = gente(x).filter(id => x.ve(id).d.posso); for (const id of l.slice(1)) x.faz(id, 'votar', { passo: passo(x), k: 0 }); }
    x.faz(1, 'tirar', { id: sai }); if (parte && etapa !== 'votar' && ['gelo', 'montar'].includes(etapa)) assert.notEqual(x.S.tela, etapa, 'só faltava quem saiu');
    i = 0; while (x.S.tela !== 'fim' && i++ < 100) { for (const j of [0, ...gente(x)]) JSON.stringify(x.ve(j)); if (x.S.tela === 'gelo') responde(x); else if (x.S.tela === 'montar') monta(x); else if (x.S.tela === 'votar') vota(x); else seg(x); } assert.equal(x.S.tela, 'fim');
  }
});
