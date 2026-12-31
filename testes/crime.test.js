import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal } from '../nucleo.js'; import { ARMAS, CAUSA, LUGARES, PAINEIS, VESTIGIOS } from '../jogos/crime/conteudo.js';
// Pessoa i tem id i. O perito é sempre a pessoa 1, salvo quando o teste diz outra coisa.
const EXTRA = { cumplice: 1, testemunha: 1 };
const abre = (n, cfg) => { const x = sala('crime', n, cfg); x.faz(1, 'comecar'); x.faz(1, 'souPerito'); return x; };
const mesa = x => x.S.jog.map(j => j.id).filter(i => i !== x.S.d.perito);
const bons = x => mesa(x).filter(i => i !== x.S.d.culpa && i !== x.S.d.cumplice);
const inv = x => bons(x).filter(i => i !== x.S.d.testemunha);
const guarda = x => { for (const i of mesa(x)) x.faz(i, 'guardar', { x: 1, y: 2 }); assert.equal(x.S.tela, 'pistas'); };
const marca = x => { for (const p of x.S.d.pis) if (p.m === null) x.faz(x.S.d.perito, 'marcar', { k: p.k, o: 0 }); assert.equal(x.S.tela, 'conversa'); };
const jogo = (n, cfg) => { const x = abre(n, cfg); guarda(x); marca(x); return x; };
const certa = x => ({ quem: x.S.d.culpa, x: x.S.d.sol.a, y: x.S.d.sol.v }), errada = x => ({ ...certa(x), x: 0 });
const tira = (x, id) => x.faz(1, 'tirar', { id });
// O que cada aparelho recebe, comparado com o que pode saber.
function segredo(x) {
  const S = x.S, d = S.d; if (['lobby', 'fim', 'perito'].includes(S.tela)) return;
  for (let k = 0; k <= 20; k++) {
    if (k && !S.jog.some(j => j.dev === 'd' + k)) continue;
    const v = x.ve(k), e = v.d.eu, id = v.eu, onde = `${S.tela}, aparelho ${k}`, publico = S.tela === 'testemunha';
    const chaves = ['vit', 'perito', 'n', 'rod', 'de', 'cartas', 'pis', 'saiu', 'ult', 'acus', 'usou', 'assumiu', 'nomes', 'escolheu', 'pronto', 'desistiu', 'basta', 'eu', 'novo', ...(publico ? ['culpa', 'cumplice', 'aponta', 'vez', 'alvos', 'sol'] : [])];
    assert.deepEqual(Object.keys(v.d).sort(), chaves.sort(), onde);
    const joga = id !== null && !v.fora; assert.equal(e === null, !joga, onde); if (id !== d.perito) assert.equal(v.d.novo, null, onde);
    if (!joga) continue;
    assert.equal(e.papel, id === d.perito ? 'perito' : id === d.culpa ? 'culpa' : id === d.cumplice ? 'cumplice' : id === d.testemunha ? 'testemunha' : 'investiga');
    const sabe = [d.perito, d.culpa, d.cumplice].includes(id);
    assert.equal(e.sol !== null, sabe && !!d.sol, onde + ': solução'); assert.equal(e.culpa !== null, id === d.cumplice && d.culpa !== null, onde); assert.equal(e.cumplice !== null, id === d.culpa && d.cumplice !== null, onde);
    assert.equal(e.dupla !== null, id === d.testemunha, onde); assert.deepEqual(e.esc, d.esc[id] ?? null, onde);
    assert.deepEqual(Object.keys(e).sort(), ['culpa', 'cumplice', 'dupla', 'esc', 'papel', 'sol']);
  }
}

test('conteúdo: quantidade, tamanho e repetição', () => {
  assert.ok(ARMAS.length >= 100); assert.ok(VESTIGIOS.length >= 200); assert.ok(PAINEIS.length + LUGARES.length + 1 >= 25);
  const t = [...ARMAS, ...VESTIGIOS]; assert.equal(new Set(t.map(normal)).size, t.length); for (const c of t) assert.ok(c.length >= 3 && c.length <= 18, c);
  assert.equal(new Set(PAINEIS.map(p => p.t)).size, PAINEIS.length);
  for (const p of [CAUSA, ...LUGARES, ...PAINEIS]) { assert.equal(new Set(p.o.map(normal)).size, 6, p.t); for (const o of p.o) assert.ok(o.length <= 20, o); }
});
test('cartas: quantidade certa, sem repetir na mesa, e papéis conforme o número de pessoas', () => {
  for (const [n, cartas, extras] of [[4, 4, true], [5, 3, true], [6, 4, true], [6, 4, false], [12, 5, true]]) {
    const x = abre(n, { cartas, extras }), d = x.S.d, l = Object.values(d.cartas); assert.equal(l.length, n - 1); assert.equal(d.cartas[1], undefined);
    for (const k of ['a', 'v']) { const t = l.flatMap(c => c[k]); assert.equal(t.length, (n - 1) * cartas); assert.equal(new Set(t).size, t.length); }
    const tem = n >= 6 && extras; assert.equal(d.cumplice !== null, tem); assert.equal(d.testemunha !== null, tem);
    const p = [1, d.culpa, ...(tem ? [d.cumplice, d.testemunha] : [])]; assert.equal(new Set(p).size, p.length); segredo(x);
  }
});
test('partida inteira de 3 rodadas sem ninguém acertar: o crime ganha', () => {
  const x = abre(7); segredo(x); guarda(x); segredo(x); assert.equal(x.S.d.pis.length, 6); assert.equal(x.S.d.pis[0].t, CAUSA.t); assert.equal(x.S.d.pis[1].t, 'Onde foi');
  x.faz(1, 'marcar', { k: 3, o: 5 }); segredo(x); assert.equal(x.ve(0).d.pis[3].m, 5); marca(x); segredo(x); assert.ok(x.S.fimEm);
  for (const r of [2, 3]) {
    x.passa(181); assert.equal(x.S.tela, 'troca'); assert.equal(x.S.d.rod, r); assert.equal(x.S.fimEm, null); segredo(x);
    for (const m of [{ sai: 0, o: 1 }, { sai: 1, o: 1 }, { sai: 99, o: 1 }, { sai: 2, o: 6 }, { sai: '2', o: 1 }, {}]) assert.throws(() => x.faz(1, 'trocar', m));
    assert.throws(() => x.faz(2, 'trocar', { sai: 2, o: 1 }), /perito/);
    const sai = x.S.d.pis[4].k; x.faz(1, 'trocar', { sai, o: 1 }); assert.equal(x.S.tela, 'conversa'); assert.equal(x.S.d.pis.length, 6); assert.equal(x.S.d.fora.length, r - 1); assert.equal(new Set(x.S.d.pis.map(p => p.k)).size, 6); segredo(x);
  }
  x.passa(181); assert.equal(x.S.tela, 'final'); segredo(x); assert.ok(x.S.fimEm); x.passa(61); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, 1); assert.equal(x.S.d.porque, 'rodadas'); assert.deepEqual(x.ve(0).d.vit, [0, 1]);
  assert.deepEqual(x.S.jog.filter(j => j.pontos).map(j => j.id).sort(), [x.S.d.culpa, x.S.d.cumplice].sort());
  const v = x.ve(0).d; assert.equal(v.culpa, x.S.d.culpa); assert.equal(v.papeis[1], 'perito');
  x.faz(1, 'comecar'); assert.equal(x.S.tela, 'perito'); assert.deepEqual(x.ve(0).d.vit, [0, 1]); x.faz(3, 'sortear'); assert.notEqual(x.S.d.perito, 1, 'quem já foi perito fica por último');
});
test('acusação: certo e errado, uma tentativa por pessoa', () => {
  const x = jogo(5), [a, b] = inv(x), c = x.S.d.culpa;
  for (const m of [{}, { quem: 1, x: 0, y: 0 }, { quem: a, x: 0, y: 0 }, { quem: b, x: 9, y: 0 }, { quem: b, x: 0 }, { quem: String(b), x: 0, y: 0 }, { quem: b, x: -1, y: 0 }, { quem: b, x: 0.5, y: 0 }]) assert.throws(() => x.faz(a, 'acusar', m));
  assert.throws(() => x.faz(1, 'acusar', certa(x)), /perito/); assert.throws(() => x.faz(c, 'acusar', certa(x)), /se acusar/);
  x.faz(a, 'acusar', errada(x)); assert.equal(x.S.tela, 'conversa'); assert.equal(x.ve(0).d.acus[0].certo, false); segredo(x);
  assert.throws(() => x.faz(a, 'acusar', certa(x)), /já usou/);
  x.faz(c, 'acusar', { quem: b, x: 0, y: 0 }); assert.equal(x.S.tela, 'conversa');
  x.faz(b, 'acusar', certa(x)); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, 0); assert.deepEqual(x.ve(0).d.vit, [1, 0]); assert.equal(x.S.jog.find(j => j.id === c).pontos, 0);
});
test('só um dos itens certo é errado, e a resposta não diz qual', () => {
  const x = jogo(6), [a, b] = bons(x); x.faz(a, 'acusar', { ...certa(x), y: 0 }); x.faz(b, 'acusar', { ...certa(x), x: 0 });
  for (const q of x.ve(0).d.acus) { assert.equal(q.certo, false); assert.deepEqual(Object.keys(q).sort(), ['arma', 'certo', 'de', 'em', 'vest']); }
});
test('acabaram as tentativas de quem investiga: o crime ganha, mesmo que a culpada ainda tenha a dela', () => {
  const x = jogo(6), l = bons(x); l.forEach((i, k) => { assert.equal(x.S.tela, 'conversa', String(k)); x.faz(i, 'acusar', errada(x)); }); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.porque, 'tentativas'); assert.equal(x.S.d.vence, 1);
});
test('testemunha: apontar certo, errado, calar, e quem não pode', () => {
  for (const [caso, vence] of [['certo', 1], ['errado', 0], ['cala', 0]]) {
    const x = jogo(8), d = x.S.d, i = inv(x)[0]; x.faz(i, 'acusar', certa(x)); assert.equal(x.S.tela, 'testemunha'); segredo(x);
    assert.throws(() => x.faz(d.cumplice, 'apontar', { quem: d.testemunha }), /culpada/); assert.throws(() => x.faz(i, 'apontar', { quem: d.testemunha }));
    for (const quem of [1, d.cumplice, d.culpa, 99, undefined, 'x']) assert.throws(() => x.faz(d.culpa, 'apontar', { quem }));
    if (caso === 'cala') x.passa(91); else x.faz(d.culpa, 'apontar', { quem: caso === 'certo' ? d.testemunha : i });
    assert.equal(x.S.tela, 'fim'); assert.equal(d.vence, vence, caso);
  }
});
test('todos escolhem, mas só vale a escolha da culpada; toques repetidos e fora de hora', () => {
  const x = sala('crime', 5); x.faz(1, 'comecar'); assert.throws(() => x.faz(2, 'guardar', { x: 0, y: 0 })); x.faz(2, 'souPerito'); assert.throws(() => x.faz(1, 'souPerito'), /Já tem/); assert.throws(() => x.faz(1, 'sortear'));
  assert.throws(() => x.faz(2, 'guardar', { x: 0, y: 0 }), /perito/); for (const m of [{}, { x: 4, y: 0 }, { x: '0', y: 0 }, { x: 0, y: null }]) assert.throws(() => x.faz(1, 'guardar', m));
  const c = x.S.d.culpa; for (const i of mesa(x)) x.faz(i, 'guardar', i === c ? { x: 3, y: 1 } : { x: 0, y: 0 });
  assert.deepEqual([x.S.d.sol.arma, x.S.d.sol.vest], [x.S.d.cartas[c].a[3], x.S.d.cartas[c].v[1]]);
  const i = inv(x)[0]; assert.throws(() => x.faz(i, 'acusar', certa(x)), /primeira pista/); assert.throws(() => x.faz(i, 'marcar', { k: 0, o: 0 }), /perito/); assert.throws(() => x.faz(i, 'pronto'));
  x.faz(2, 'marcar', { k: 0, o: 0 }); assert.throws(() => x.faz(2, 'marcar', { k: 0, o: 1 }), /já foi/); for (const m of [{ k: 9, o: 0 }, { k: 1, o: 6 }, {}]) assert.throws(() => x.faz(2, 'marcar', m)); assert.throws(() => x.faz(2, 'apontar', { quem: 1 }));
});
const ateFinal = x => { let i = 0; while (x.S.tela !== 'final' && i++ < 9) x.faz(1, 'seguir'); assert.equal(x.S.tela, 'final'); };
test('última chance: o lado do crime não encerra sozinho, e acaba quando quem investiga respondeu', () => {
  for (const n of [4, 6, 12]) {
    let x = jogo(n); assert.throws(() => x.faz(bons(x)[0], 'desistir'), /hora/); ateFinal(x); const d = x.S.d, crime = [d.culpa, d.cumplice].filter(Boolean), b = bons(x);
    for (const i of crime) { x.faz(i, 'desistir'); x.faz(i, 'desistir'); } assert.equal(x.S.tela, 'final'); segredo(x); assert.throws(() => x.faz(1, 'desistir'), /perito/); assert.throws(() => x.faz(crime[0], 'acusar', { quem: b[0], x: 0, y: 0 }), /desistiu/);
    for (const i of b.slice(1)) { assert.equal(x.S.tela, 'final'); x.faz(i, 'desistir'); } x.faz(b[0], 'acusar', errada(x)); assert.equal(x.S.tela, 'fim'); assert.equal(d.vence, 1); assert.equal(d.porque, 'rodadas');
    x = jogo(n); ateFinal(x); x.faz(inv(x)[0], 'acusar', certa(x)); assert.equal(x.S.tela, n < 6 ? 'fim' : 'testemunha'); if (n < 6) assert.equal(x.S.d.vence, 0);
  }
  // As três conversas puladas pela pessoa culpada e mais uma ainda deixam a tentativa de cada um.
  const x = jogo(4); for (let r = 1; r <= 3; r++) { x.faz(x.S.d.culpa, 'pronto'); x.faz(bons(x)[0], 'pronto'); if (r < 3) x.faz(1, 'trocar', { sai: x.S.d.pis[2].k, o: 0 }); } assert.equal(x.S.tela, 'final'); assert.equal(x.S.d.vence, null);
});
test('saídas na última chance não travam', () => {
  let x = jogo(6); ateFinal(x); const b = bons(x); for (const i of b.slice(1)) x.faz(i, 'desistir'); tira(x, b[0]); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, 1);
  x = sala('crime', 6); x.faz(1, 'comecar'); x.faz(2, 'souPerito'); ateFinal(x); tira(x, 2); assert.equal(x.S.tela, 'final'); segredo(x); for (const i of bons(x)) x.faz(i, 'desistir'); assert.equal(x.S.tela, 'fim');
});
test('conversa: 30 s por pessoa, no mínimo 2 minutos', () => { for (const [n, s] of [[4, 120], [6, 150], [12, 330]]) { const x = jogo(n); assert.equal((x.S.fimEm - x.agora) / 1000, s); } });
test('maioria encerra a conversa; segundo toque não desfaz', () => {
  const x = jogo(5, { tempo: 0 }), l = mesa(x); assert.equal(x.S.fimEm, null); assert.throws(() => x.faz(1, 'pronto'), /perito/);
  x.faz(l[0], 'pronto'); x.faz(l[0], 'pronto'); assert.deepEqual(x.S.d.pronto, [l[0]]); x.faz(l[1], 'pronto'); assert.equal(x.S.tela, 'conversa'); x.faz(l[2], 'pronto'); assert.equal(x.S.tela, 'troca');
});
test('seguir sem esperar leva até o fim de qualquer etapa; painel pulado pode ser marcado na conversa', () => {
  const x = sala('crime', 6); x.faz(1, 'comecar'); const visto = [];
  for (let k = 0; k < 20 && x.S.tela !== 'fim'; k++) { visto.push(x.S.tela); segredo(x); x.faz(1, 'seguir'); if (k === 2) x.faz(x.S.d.perito, 'marcar', { k: 0, o: 2 }); }
  assert.deepEqual(visto, ['perito', 'papeis', 'pistas', 'conversa', 'troca', 'conversa', 'troca', 'conversa', 'final']); assert.equal(x.S.d.vence, 1);
});
test('sai o perito: assume quem investiga, em qualquer etapa, e recebe a solução', () => {
  for (const ate of ['papeis', 'pistas', 'conversa', 'troca']) for (const n of [5, 7]) {
    const x = sala('crime', n); x.faz(1, 'comecar'); x.faz(2, 'souPerito'); if (ate !== 'papeis') guarda(x); if (ate === 'conversa' || ate === 'troca') marca(x); if (ate === 'troca') x.passa(181); assert.equal(x.S.tela, ate);
    const ok = inv(x); if (ate === 'conversa') x.faz(ok[1], 'acusar', { quem: ok[0], x: 0, y: 0 });
    tira(x, 2); const p = x.S.d.perito; assert.ok(ok.includes(p)); if (ate === 'conversa') assert.equal(p, ok[1], 'prefere quem já gastou a tentativa'); assert.equal(x.S.d.cartas[p], undefined); assert.equal(x.ve(p).d.assumiu, p); segredo(x);
    if (ate === 'papeis') guarda(x); assert.ok(x.ve(p).d.eu.sol); if (x.S.tela === 'pistas') marca(x); if (ate === 'troca') { assert.ok(x.ve(p).d.novo); x.faz(p, 'trocar', { sai: 2, o: 0 }); assert.equal(x.S.tela, 'conversa'); }
  }
});
// Tirar exige que a pessoa não seja quem criou a sala; repete até o sorteio permitir.
const com = (n, papel, f, cfg) => { for (let k = 0; k < 200; k++) { const x = sala('crime', n, cfg); x.faz(1, 'comecar'); x.faz(2, 'souPerito'); if (x.S.d[papel] !== 1) return f(x, x.S.d[papel]); } assert.fail('sorteio'); };
test('sai a culpada: antes da solução, novo sorteio; depois, partida anulada', () => {
  com(6, 'culpa', (x, c) => { const n = x.S.d.n; tira(x, c); assert.equal(x.S.tela, 'papeis'); assert.ok(x.S.d.n > n); assert.notEqual(x.S.d.culpa, c); assert.equal(x.S.d.perito, 2); assert.equal(x.S.d.cumplice, null); segredo(x); guarda(x); });
  for (const ate of ['pistas', 'conversa', 'troca']) com(6, 'culpa', (x, c) => { guarda(x); if (ate !== 'pistas') marca(x); if (ate === 'troca') x.passa(181); tira(x, c); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, null); const v = x.ve(0).d; assert.equal(v.culpa, c); assert.equal(v.nomes[c], 'Pessoa ' + c); assert.deepEqual(v.vit, [0, 0]); });
  com(7, 'culpa', (x, c) => { guarda(x); marca(x); x.faz(inv(x)[0], 'acusar', certa(x)); tira(x, c); assert.equal(x.S.tela, 'testemunha'); segredo(x); x.faz(x.S.d.cumplice, 'apontar', { quem: x.S.d.testemunha }); assert.equal(x.S.d.vence, 1); assert.equal(x.ve(0).d.culpa, c); });
});
test('sai o cúmplice: segue igual, e a testemunha continua sem saber quem é quem', () => {
  com(7, 'cumplice', (x, c) => { guarda(x); marca(x); const t = x.S.d.testemunha, antes = x.ve(t).d.eu; tira(x, c); assert.equal(x.S.tela, 'conversa'); assert.deepEqual(x.ve(t).d.eu, antes); segredo(x); x.faz(inv(x)[0], 'acusar', certa(x)); assert.equal(x.S.tela, 'testemunha'); segredo(x); });
});
test('sai a testemunha: acertar passa a ganhar na hora', () => {
  com(7, 'testemunha', (x, t) => { guarda(x); marca(x); tira(x, t); segredo(x); assert.equal(x.S.tela, 'conversa'); x.faz(inv(x)[0], 'acusar', certa(x)); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, 0); });
  com(7, 'testemunha', (x, t) => { guarda(x); marca(x); x.faz(inv(x)[0], 'acusar', certa(x)); tira(x, t); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, 0); });
});
test('sai quem faltava: a etapa anda; abaixo do mínimo volta para a sala', () => {
  let x = abre(5), f = mesa(x).find(i => i !== x.S.d.culpa); for (const i of mesa(x)) if (i !== f) x.faz(i, 'guardar', { x: 0, y: 0 }); tira(x, f); assert.equal(x.S.tela, 'pistas');
  x = jogo(5); const [a, b] = inv(x), c = inv(x)[2]; x.faz(a, 'acusar', errada(x)); if (c) x.faz(c, 'acusar', errada(x)); tira(x, b); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.porque, 'tentativas');
  x = jogo(4); tira(x, mesa(x)[0]); assert.equal(x.S.tela, 'lobby');
});
test('quem chega no meio só vê o público', () => { const x = jogo(6); x.S.jog.push({ id: 50, nome: 'Tarde', dev: 'd20', cor: 9, pontos: 0, fora: true }); segredo(x); assert.equal(x.ve(20).d.eu, null); assert.throws(() => x.faz(20, 'acusar', certa(x)), /próxima/); });
