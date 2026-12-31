import test from 'node:test'; import assert from 'node:assert/strict';
import { nuvem, rel } from './nuvem.js';
const abre = async (C, jogo, n) => {
  const { j: { cod, token } } = await C.pede('/api/salas', { jogo, nome: 'P1' }), tk = [token]; for (let k = 2; k <= n; k++) tk.push((await C.pede(`/api/salas/${cod}/entrar`, { nome: 'P' + k })).j.token);
  const ws = []; for (const t of tk) ws.push(await C.conecta(cod, t));
  return { cod, tk, ws, o: C.objs.get(cod), faz: (k, a, m = {}) => C.pede(`/api/salas/${cod}/acao`, { token: tk[k], a, ...m }) };
};
// O tempo passa de segundo em segundo, com a sala dormindo; quem está vivo dá sinal a cada 15 s.
const passa = async (s, seg, vivos) => { for (const fim = rel.t + seg * 1000; rel.t < fim;) { rel.t += 1000; if (rel.t % 15000 < 1000) for (const k of vivos) s.ws[k].srv.ping = rel.t; s.o.dorme(); await s.o.toca(); } };

test('quem some sem fechar a conexão aparece sem sinal em um minuto, e outra pessoa assume', async () => {
  const s = await abre(nuvem(), 'topten', 5); await s.faz(0, 'comecar'); assert.equal(s.ws[1].V.hostOn, true);
  await passa(s, 60, [1, 2, 3, 4]); assert.equal(s.ws[1].V.hostOn, false); assert.deepEqual(s.ws[1].V.jog.map(j => j.on), [false, true, true, true, true]);
  assert.equal((await s.faz(1, 'virarHost')).st, 200);
});
test('com todos dando sinal, ninguém aparece como caído', async () => {
  const s = await abre(nuvem(), 'topten', 4); await s.faz(0, 'comecar'); for (let i = 0; i < 20; i++) { await passa(s, 15, [0, 1, 2, 3]); assert.ok(s.ws[1].V.jog.every(j => j.on)); }
});
test('conexões mortas não enchem a sala', async () => {
  const C = nuvem(), s = await abre(C, 'impostor', 10);
  for (let r = 0; r < 12; r++) { rel.t += 25e3; for (let k = 0; k < 10; k++) assert.ok(!(await C.conecta(s.cod, s.tk[k])).erro); }
  assert.equal(s.o.ws.filter(w => w.readyState === 1).length, 10);
  // Sem dono: só saem quando a sala enche e já estão mudas.
  let q = 0; while (!(await C.conecta(s.cod, null)).erro) q++; assert.equal(q, 70); rel.t += 60e3; assert.ok(!(await C.conecta(s.cod, s.tk[1])).erro);
});
test('duas abas vivas da mesma pessoa convivem', async () => {
  const C = nuvem(), s = await abre(C, 'mind', 3), b = await C.conecta(s.cod, s.tk[0]); assert.equal(s.ws[0].srv.readyState, 1); assert.equal(b.srv.readyState, 1);
});
test('pedido estranho é recusado com frase, e nome vazio não gasta o limite', async () => {
  const C = nuvem(), s = await abre(C, 'mind', 3);
  for (const c of ['', 'null', '{', '"x"', '{"token":5,"a":"x"}', `{"token":"${s.tk[0]}","a":{"toString":1}}`]) { const r = await C.pede(`/api/salas/${s.cod}/acao`, undefined, '1', c); assert.equal(r.st, 400, c); assert.ok(r.j.erro); }
  for (let i = 0; i < 20; i++) assert.equal((await C.pede('/api/salas', { jogo: 'mind', nome: '' }, '2')).st, 400); assert.equal((await C.pede('/api/salas', { jogo: 'mind', nome: 'Ana' }, '2')).st, 200);
});
