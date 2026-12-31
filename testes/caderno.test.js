import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { confere, novaSala } from '../nucleo.js'; import { servidor, caderno } from '../local.js';
const acaba = x => { let i = 0; while (x.S.tela !== 'fim' && i++ < 500) x.faz(1, 'seguir'); assert.equal(x.S.tela, 'fim'); };
test('partida acabada anota uma vez só, sem nome de ninguém', () => {
  const x = sala('duelo', 4); x.faz(1, 'comecar'); assert.ok(!x.S.diario); x.passa(30); acaba(x); x.faz(1, 'lobby');
  assert.equal(x.S.diario.length, 1); const [p] = x.S.diario;
  assert.equal(p.jogo, 'duelo'); assert.equal(p.n, 4); assert.equal(p.acabou, true); assert.ok(p.fim - p.inicio >= 30000); assert.ok(p.tela && p.tela !== 'fim'); assert.ok(!/Pessoa|"d\d"/.test(JSON.stringify(x.S.diario)));
});
test('partida largada diz a etapa; trocar de jogo depois não anota de novo', () => {
  const x = sala('impostor', 4); x.faz(1, 'comecar'); const tela = x.S.tela; x.faz(1, 'lobby'); x.faz(1, 'escolher', { jogo: 'duelo' });
  assert.deepEqual(x.S.diario.map(p => [p.acabou, p.tela, p.jogo]), [[false, tela, 'impostor']]);
  x.faz(1, 'comecar'); confere(x.S, x.agora, true); confere(x.S, x.agora, true); assert.equal(x.S.diario.length, 2); assert.equal(x.S.diario[1].acabou, false);
});
test('nota: uma por pessoa, dá para mudar, vale até na partida seguinte, e o comentário não se perde', () => {
  const x = sala('duelo', 3); assert.throws(() => x.faz(2, 'avaliar', { nota: 3 })); x.faz(1, 'comecar'); assert.throws(() => x.faz(2, 'avaliar', { nota: 3 })); acaba(x); x.S.diario.length = 0;
  assert.deepEqual(x.ve(2).nota, { jogo: 'duelo', dei: null, contei: false }); assert.equal(x.ve(0).nota, null);
  for (const nota of [0, 4, 'a', null, 2.5]) assert.throws(() => x.faz(2, 'avaliar', { nota }));
  x.faz(2, 'avaliar', { nota: 3 }); x.faz(2, 'avaliar', { nota: '3', texto: '  muito   bom ' }); x.faz(1, 'escolher', { jogo: 'umadica' }); x.faz(1, 'comecar'); x.faz(2, 'avaliar', { nota: 1 });
  const l = x.S.diario; assert.equal(new Set(l.map(n => n.id)).size, 1); assert.deepEqual([l[2].jogo, l[2].nota, l[2].texto], ['duelo', 1, 'muito bom']); assert.deepEqual(x.ve(2).nota, { jogo: 'duelo', dei: 1, contei: true }); assert.equal(x.ve(3).nota.dei, null);
});
test('quem só assistiu não dá nota; recado vale em qualquer etapa, com limite', () => {
  const x = sala('duelo', 3); x.faz(2, 'recado', { texto: 'botão sumiu' }); x.faz(1, 'comecar'); x.faz(3, 'recado', { texto: 'a'.repeat(900) });
  assert.deepEqual(x.S.diario.map(r => [r.tela, r.texto.length]), [['lobby', 11], [x.S.tela, 400]]); assert.throws(() => x.faz(2, 'recado', { texto: ' ' }));
  for (let i = 0; i < 38; i++) x.faz(2, 'recado', { texto: 'de novo' }); assert.throws(() => x.faz(2, 'recado', { texto: 'de novo' }), /muitos/);
});
test('sala de teste não anota; o servidor só mostra o caderno com a chave', async () => {
  const S = novaSala('ABCD', 'duelo', true); assert.equal(S.teste, true);
  const srv = await servidor(0), base = 'http://localhost:' + srv.address().port, pede = async (c, b, h = {}) => { const r = await fetch(base + c, b ? { method: 'POST', body: JSON.stringify(b) } : { headers: h }); return [r.status, await r.json()]; };
  try {
    for (const teste of [true, false]) { const [, { cod, token }] = await pede('/api/salas', { jogo: 'duelo', nome: 'Ana', teste }); assert.equal((await pede(`/api/salas/${cod}/acao`, { token, a: 'recado', texto: 'teste ' + teste }))[0], 200); }
    assert.equal((await pede('/api/caderno'))[0], 403); assert.equal((await pede('/api/caderno', null, { Authorization: 'Bearer errada' }))[0], 403);
    const [st, d] = await pede('/api/caderno', null, { Authorization: 'Bearer local' }); assert.equal(st, 200); assert.deepEqual(d.recados.map(r => r.texto), ['teste false']); assert.deepEqual(caderno.ler(), d);
  } finally { srv.closeAllConnections(); srv.close(); }
});
