import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { PACOTES } from '../jogos/duelo/conteudo.js';
const abre = (n, cfg) => { const x = sala('duelo', n, cfg); x.faz(1, 'comecar'); return x; };
const passo = x => x.S.d.passo, f = x => x.S.d.frases[x.S.d.vez];
// Responde a tudo; `t` dá o texto (null: não responde).
const escreve = (x, t = (id, q) => `r${id}-${q}`) => { for (const fr of [...x.S.d.frases]) for (const id of [...fr.autores]) { const v = t(id, fr.q); if (v != null && x.S.tela === 'escrever') x.faz(id, 'responder', { q: fr.q, t: v }); } if (x.S.tela === 'escrever') x.faz(1, 'seguir'); };
const eleitores = x => x.S.jog.map(j => j.id).filter(id => x.ve(id).d.posso);
const continua = x => x.faz(1, 'continuar', { passo: passo(x) });

test('cada partida tem a sua marca: o rascunho da anterior não serve na nova', () => {
  const x = abre(4), p = x.ve(1).d.p; while (x.S.tela !== 'fim') x.faz(1, 'seguir'); x.passa(5); x.faz(1, 'comecar'); assert.equal(x.ve(1).d.minhas[0].q <= 4, true); assert.notEqual(x.ve(1).d.p, p);
});
test('conteúdo: quantidade, tamanho e sem repetição', () => {
  const { geral: familia, adulto } = PACOTES;
  assert.ok(familia.length >= 120, 'família ' + familia.length); assert.ok(adulto.length >= 40, 'adulto ' + adulto.length);
  const t = [...familia, ...adulto]; assert.equal(new Set(t).size, t.length);
  for (const s of t) { assert.ok(s.length <= 80, s); assert.ok((s.match(/_+/g) ?? []).every(u => u === '___') && s.split('___').length <= 2, s); }
});
test('anel: duas frases cada, dois por frase, adversários diferentes', () => {
  for (let n = 4; n <= 12; n++) for (let v = 0; v < 20; v++) {
    const { frases } = abre(n).S.d; assert.equal(frases.length, n); assert.equal(new Set(frases.map(a => a.frase)).size, n);
    for (let id = 1; id <= n; id++) { const m = frases.filter(a => a.autores.includes(id)); assert.equal(m.length, 2); const adv = m.map(a => a.autores.find(b => b !== id)); assert.ok(adv[0] && adv[0] !== adv[1]); }
  }
});
test('partida inteira, com todos respondendo e votando, sem esperar relógio', () => {
  for (const n of [3, 4, 7, 12]) for (const rodadas of [1, 2, 3]) for (const pacotes of [['geral'], ['adulto'], ['geral', 'adulto']]) {
    const x = abre(n, { rodadas, pacotes }), vistas = {}; let i = 0;
    while (x.S.tela !== 'fim' && i++ < 500) {
      vistas[x.S.tela] = (vistas[x.S.tela] ?? 0) + 1;
      if (x.S.tela === 'escrever') escreve(x);
      else if (x.S.tela === 'votar') for (const e of eleitores(x)) x.faz(e, 'votar', { passo: passo(x), k: f(x).lados.find(l => !l.ids.includes(e)).k });
      else continua(x);
    }
    const votacoes = rodadas * (n === 3 ? 2 : n) + 1;
    assert.deepEqual(vistas, { escrever: rodadas + 1, votar: votacoes, revelar: votacoes, placar: rodadas });
  }
});
test('partida inteira só com o relógio, com e sem respostas', () => {
  for (const mudos of [true, false]) { const x = abre(5); let i = 0; while (x.S.tela !== 'fim' && i++ < 300) { if (x.S.tela === 'escrever' && !mudos) x.S.d.frases.forEach(a => a.autores.forEach(id => id > 1 && x.faz(id, 'responder', { q: a.q, t: 'r' + id }))); assert.ok(x.S.fimEm); x.zera(); } assert.equal(x.S.tela, 'fim'); if (mudos) assert.ok(x.S.jog.every(j => j.pontos === 0)); }
});
test('pontos do duelo: proporção, unanimidade e rodada em dobro', () => {
  const x = abre(5, { rodadas: 2 }); escreve(x);
  let [a, b] = f(x).lados, [e1, e2, e3] = eleitores(x);
  x.faz(e1, 'votar', { passo: passo(x), k: a.k }); x.faz(e2, 'votar', { passo: passo(x), k: a.k }); assert.equal(x.S.tela, 'votar'); x.faz(e3, 'votar', { passo: passo(x), k: b.k });
  assert.equal(x.S.tela, 'revelar'); assert.deepEqual(f(x).res.map(r => r.pontos), [67, 33]);
  const p = id => x.S.jog.find(j => j.id === id).pontos; assert.equal(p(a.ids[0]), 67); assert.equal(p(b.ids[0]), 33);
  continua(x); for (const e of eleitores(x)) x.faz(e, 'votar', { passo: passo(x), k: 0 }); assert.deepEqual(f(x).res.map(r => r.pontos), [150, 0]);
  // Um voto só, ou dois: leva tudo, mas não é unanimidade.
  continua(x); x.faz(eleitores(x)[0], 'votar', { passo: passo(x), k: 1 }); x.faz(1, 'seguir'); assert.deepEqual(f(x).res.map(r => r.pontos), [0, 100]);
  continua(x); for (const e of eleitores(x).slice(0, 2)) x.faz(e, 'votar', { passo: passo(x), k: 1 }); x.faz(1, 'seguir'); assert.deepEqual(f(x).res.map(r => r.pontos), [0, 100]);
  continua(x); x.faz(1, 'seguir'); assert.deepEqual(f(x).res.map(r => r.pontos), [0, 0]);
  while (x.S.tela !== 'escrever') x.faz(1, 'seguir');
  escreve(x); for (const e of eleitores(x)) x.faz(e, 'votar', { passo: passo(x), k: 0 }); assert.deepEqual(f(x).res.map(r => r.pontos), [300, 0]);
});
test('sem resposta perde sem votação; iguais dividem; ninguém respondeu é pulado', () => {
  const x = abre(4, { rodadas: 1 }), [q0, q1, q2, q3] = x.S.d.frases.map(a => a.q), quieto = x.S.d.frases[0].autores[0];
  escreve(x, (id, q) => q === q0 ? (id === quieto ? null : 'só eu') : q === q1 ? (id % 2 ? 'Pão de queijo!' : 'pao de  QUEIJO') : q === q2 ? null : 'r' + id);
  assert.equal(x.S.tela, 'revelar'); assert.deepEqual(f(x).res.map(r => r.pontos), [100]); assert.deepEqual(x.ve(0).d.faltou, [quieto]);
  continua(x); assert.equal(x.S.tela, 'revelar');
  // Os dois autores podem ter a mesma paridade; aí o texto é idêntico, e o resultado é o mesmo.
  assert.equal(f(x).res.length, 1); assert.equal(f(x).res[0].ids.length, 2); assert.equal(f(x).res[0].pontos, 50);
  continua(x); assert.equal(x.S.tela, 'votar'); assert.equal(f(x).q, q3); assert.equal(x.ve(0).d.lados.length, 2);
});
test('artigo e plural não separam respostas; tempo de voto dá para ler em voz alta', () => {
  for (const [a, b, juntas] of [['O pavê', 'pavê', 1], ['Pastéis!', 'um pastel', 1], ['\u{1F42B}', '\u{1F42B}', 1], ['\u{1F42B}', '\u{1F410}', 2], ['Minha avó', 'Meu avô', 2]]) {
    const x = abre(4), q = x.S.d.frases[0]; escreve(x, (id, k) => k !== q.q ? 'r' + id + k : id === q.autores[0] ? a : b); assert.equal(q.lados.length, juntas, a + ' ' + b); if (juntas === 2) assert.equal(x.S.fimEm - x.agora, 30000);
  }
});
test('final: não vota na própria, cada voto vale mais, iguais dividem', () => {
  const x = abre(5, { rodadas: 1 }); while (!x.S.d.final) x.faz(1, 'seguir');
  escreve(x, id => id <= 2 ? 'igual' : 'r' + id); assert.equal(x.S.tela, 'votar'); assert.equal(f(x).lados.length, 4);
  const k = id => f(x).lados.find(l => l.ids.includes(id)).k;
  assert.throws(() => x.faz(3, 'votar', { passo: passo(x), k: k(3) }), /na sua/); assert.throws(() => x.faz(2, 'votar', { passo: passo(x), k: k(1) }), /na sua/);
  const kk = [0, k(3), k(3), k(1), k(1), k(3)]; for (let id = 1; id <= 5; id++) x.faz(id, 'votar', { passo: passo(x), k: kk[id] });
  assert.equal(x.S.tela, 'revelar'); assert.deepEqual(x.S.jog.map(j => j.pontos), [100, 100, 300, 0, 0]);
  continua(x); assert.equal(x.S.tela, 'fim');
});
test('com 3 pessoas todos respondem e votam em todas as frases', () => {
  const x = abre(3); assert.equal(x.S.d.frases.length, 2); assert.ok(x.S.d.frases.every(a => a.autores.length === 3)); escreve(x);
  const k = id => f(x).lados.find(l => l.ids.includes(id)).k;
  x.faz(1, 'votar', { passo: passo(x), k: k(2) }); x.faz(3, 'votar', { passo: passo(x), k: k(2) }); x.faz(2, 'votar', { passo: passo(x), k: k(1) });
  assert.deepEqual(x.S.jog.map(j => j.pontos), [50, 100, 0]);
});
test('segredo: autor e resposta alheia nunca saem antes da revelação', () => {
  for (const n of [3, 5]) {
    const x = abre(n), txt = (id, q) => `segredo-${id}-${q}`; let i = 0;
    const olha = () => { for (let k = 0; k <= n; k++) { const v = x.ve(k), s = JSON.stringify(v.d);
      if (x.S.tela === 'escrever') { for (const m of s.matchAll(/segredo-(\d+)-/g)) assert.equal(+m[1], k); for (const a of x.S.d.frases) if (!a.autores.includes(k)) assert.ok(!s.includes(JSON.stringify(a.frase))); }
      if (x.S.tela === 'votar') {
        assert.ok(!/"(autores|ids|resp|votos)"/.test(s)); for (const l of v.d.lados) assert.deepEqual(Object.keys(l), ['k', 't']);
        if (!x.S.d.todos) assert.ok(!('jogam' in v.d) && !('prontos' in v.d)); if (!k) assert.ok(!('meu' in v.d) && !('voto' in v.d));
        else assert.equal(v.d.meu, f(x).lados.find(l => l.ids.includes(k))?.k ?? null);
        for (const a of x.S.d.frases.slice(x.S.d.vez + 1)) assert.ok(!s.includes(JSON.stringify(a.frase)));
      } } };
    while (x.S.tela !== 'fim' && i++ < 200) { olha();
      if (x.S.tela === 'escrever') { const a = x.S.d.frases[0]; x.faz(a.autores[0], 'responder', { q: a.q, t: txt(a.autores[0], a.q) }); olha(); for (const fr of [...x.S.d.frases]) for (const id of fr.autores) if (fr.resp[id] == null) x.faz(id, 'responder', { q: fr.q, t: txt(id, fr.q) }); }
      else if (x.S.tela === 'votar') { const e = eleitores(x)[0]; x.faz(e, 'votar', { passo: passo(x), k: f(x).lados.find(l => !l.ids.includes(e)).k }); if (x.S.tela === 'votar') { olha(); x.faz(1, 'seguir'); } }
      else x.faz(1, 'seguir'); }
    assert.equal(x.S.tela, 'fim');
  }
});
test('a ordem das respostas não entrega o autor', () => { const p = [0, 0]; for (let i = 0; i < 400; i++) { const x = abre(4); escreve(x); p[f(x).lados.find(l => l.ids[0] === f(x).autores[0]).k]++; } assert.ok(p[0] > 130 && p[1] > 130, String(p)); });
test('fora de hora, repetido e malformado', () => {
  const x = abre(4), a = x.S.d.frases[0], [dono] = a.autores, outro = [1, 2, 3, 4].find(i => !a.autores.includes(i));
  for (const t of ['', '   ', null, 5, { a: 1 }, ['x']]) assert.throws(() => x.faz(dono, 'responder', { q: a.q, t }), /Escreva/);
  for (const q of [undefined, 99, 'x', {}, null]) assert.throws(() => x.faz(dono, 'responder', { q, t: 'oi' }), /não é sua/);
  assert.throws(() => x.faz(outro, 'responder', { q: a.q, t: 'oi' }), /não é sua/); assert.throws(() => x.faz(1, 'votar', { k: 0, passo: passo(x) })); assert.throws(() => x.faz(1, 'continuar', { passo: passo(x) }));
  x.faz(dono, 'responder', { q: String(a.q), t: 'x'.repeat(200) }); assert.equal(a.resp[dono].length, 60); assert.throws(() => x.faz(dono, 'responder', { q: a.q, t: 'de novo' }), /já respondeu/);
  escreve(x, (id, q) => q === a.q && id === dono ? null : 'r' + id + q);
  const p = passo(x), [e] = eleitores(x), autor = f(x).autores[0];
  assert.throws(() => x.faz(autor, 'votar', { k: 0, passo: p }), /é seu/); for (const k of [2, -1, '0', null, undefined]) assert.throws(() => x.faz(e, 'votar', { k, passo: p }), /Escolha/);
  x.faz(e, 'votar', { k: 0, passo: p }); assert.throws(() => x.faz(e, 'votar', { k: 1, passo: p }), /já votou/); assert.throws(() => x.faz(e, 'responder', { q: a.q, t: 'x' }), /acabou/);
  x.faz(1, 'seguir'); const r = passo(x); x.faz(2, 'continuar', { passo: r }); assert.throws(() => x.faz(3, 'continuar', { passo: r })); assert.throws(() => x.faz(eleitores(x)[0], 'votar', { k: 0, passo: p }), /acabou/);
});
test('saída no meio, em qualquer etapa, não trava nem deixa rastro', () => {
  for (const n of [4, 5, 8]) for (let corte = 0; corte < 40; corte++) {
    const x = abre(n, { rodadas: 2 }); let i = 0, saiu = false;
    const sai = () => { if (saiu || i++ < corte || x.S.tela === 'fim') return; saiu = true; x.faz(1, 'tirar', { id: 2 }); assert.notEqual(x.S.tela, 'lobby'); };
    const vivo = () => x.S.jog.map(j => j.id); let g = 0;
    while (x.S.tela !== 'fim' && g++ < 800) {
      sai(); const t = x.S.tela, d = x.S.d;
      if (t === 'escrever') { const a = d.frases.find(a => a.autores.some(id => a.resp[id] == null)); assert.ok(a, 'preso escrevendo'); const id = a.autores.find(id => a.resp[id] == null); assert.ok(vivo().includes(id)); x.faz(id, 'responder', { q: a.q, t: `r${id}-${a.q}` }); }
      else if (t === 'votar') { const e = eleitores(x).find(e => x.ve(e).d.voto == null); assert.ok(e, 'preso votando'); x.faz(e, 'votar', { passo: passo(x), k: f(x).lados.find(l => !l.ids.includes(e)).k }); }
      else if (t !== 'fim') continua(x);
      for (const j of x.S.jog) assert.ok(Number.isInteger(j.pontos)); JSON.stringify(x.ve(0));
    }
    assert.equal(x.S.tela, 'fim');
  }
});
test('quem chega no meio assiste: não vota, não aparece na espera e não recebe segredo', async () => {
  const { entrar } = await import('../nucleo.js'); const x = abre(4); entrar(x.S, 'd5', 'Tarde'); assert.ok(!('minhas' in x.ve(5).d)); assert.ok(!x.ve(0).d.jogam.includes(5)); escreve(x); assert.ok(!('posso' in x.ve(5).d)); assert.throws(() => x.faz(5, 'votar', { k: 0, passo: passo(x) }), /próxima/);
});
