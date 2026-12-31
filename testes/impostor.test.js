import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal } from '../nucleo.js';
import { LISTAS, PARES as PP, ganhos, oito, opcoes, carta } from '../public/jogos/impostor/comum.js'; import info from '../public/jogos/impostor/info.js'; import { CATEGORIAS } from '../public/jogos/impostor/palavras.js'; import { mix } from '../nucleo.js';
const LISTA = LISTAS.geral, PARES = PP.geral;
// Pessoa i tem id i.
const abre = (n, cfg) => { const x = sala('impostor', n, cfg); x.faz(1, 'comecar'); return x; };
const todos = x => x.S.jog.map(j => j.id);
const dev = (x, id) => +x.S.jog.find(j => j.id === id).dev.slice(1);
const faz = (x, id, a, m) => x.faz(dev(x, id), a, m);
const ateVotar = x => { for (const i of todos(x)) faz(x, i, 'vi'); assert.equal(x.S.tela, 'dicas'); faz(x, todos(x)[0], 'continuar'); assert.equal(x.S.tela, 'votacao'); };
const pontos = x => Object.fromEntries(x.S.jog.map(j => [j.id, j.pontos]));
const pega = x => { ateVotar(x); const imp = x.S.d.imp[0], outro = todos(x).find(i => !x.S.d.imp.includes(i)); for (const i of todos(x)) faz(x, i, 'votar', { em: String(i === imp ? outro : imp) }); assert.equal(x.S.tela, 'revelacao'); return imp; };

test('palavras: 8 categorias, 60 pares ou mais, sem repetir, sempre 8 opções diferentes com a certa', () => {
  assert.equal(Object.keys(CATEGORIAS).length, 8); assert.ok(PARES.length >= 60);
  assert.equal(new Set(LISTA.map(i => normal(i.p))).size, LISTA.length);
  assert.equal(new Set(PARES.map(p => [p.a, p.b].map(normal).sort().join('|'))).size, PARES.length);
  for (const i of [...LISTA, ...PARES]) for (let k = 0; k < 5; k++) {
    if (i.a) assert.equal(new Set([i.a, i.b, ...i.perto].map(normal)).size, 5, i.a);
    const c = carta(i, mix), o = oito(c, mix); assert.equal(new Set(o.map(normal)).size, 8, JSON.stringify(c)); assert.ok(o.includes(c.certa)); assert.ok(!o.includes(c.outra));
  }
});
test('partida inteira de 3 rodadas, pego e errou', () => {
  const x = abre(4, { rodadas: 3 }); const saiu = new Set();
  for (let r = 1; r <= 3; r++) {
    assert.equal(x.S.d.r, r); saiu.add(x.S.d.carta.certa); const antes = pontos(x), imp = pega(x);
    faz(x, 2, 'continuar'); assert.equal(x.S.tela, 'chance'); assert.ok(x.S.fimEm);
    const outro = todos(x).find(i => i !== imp); assert.throws(() => faz(x, outro, 'adivinhar', { i: 0 }), /impostor/);
    for (const i of [-1, 8, 'x', null, undefined, '', [1, 2]]) assert.throws(() => faz(x, imp, 'adivinhar', { i }));
    faz(x, imp, 'adivinhar', { i: String(x.S.d.opcoes.findIndex(o => o !== x.S.d.carta.certa)) });
    assert.equal(x.S.tela, 'placar'); assert.equal(x.S.fimEm, null);
    for (const i of todos(x)) assert.equal(pontos(x)[i] - antes[i], i === imp ? 0 : 2);
    faz(x, 3, 'continuar');
  }
  assert.equal(x.S.tela, 'fim'); assert.equal(saiu.size, 3);
});
test('pego e acertou: impostor 1, quem votou certo 1', () => {
  const x = abre(4), imp = pega(x); faz(x, 1, 'continuar'); faz(x, imp, 'adivinhar', { i: x.S.d.opcoes.indexOf(x.S.d.carta.certa) });
  for (const i of todos(x)) assert.equal(pontos(x)[i], 1);
});
test('chance sem resposta em 60 s conta como erro', () => { const x = abre(4), imp = pega(x); faz(x, 1, 'continuar'); x.passa(59); assert.equal(x.S.tela, 'chance'); x.passa(2); assert.equal(x.S.tela, 'placar'); assert.equal(pontos(x)[imp], 0); assert.equal(x.ve(0).d.escolha, null); });
test('empate e voto errado: impostor 2, e quem acertou o voto 1', () => {
  let x = abre(4); ateVotar(x); let imp = x.S.d.imp[0], [a, b, c] = todos(x).filter(i => i !== imp);
  faz(x, a, 'votar', { em: imp }); faz(x, b, 'votar', { em: imp }); faz(x, c, 'votar', { em: a }); faz(x, imp, 'votar', { em: a });
  assert.equal(x.S.d.acusado, null); assert.deepEqual(x.S.d.topo.length, 2); assert.deepEqual(pontos(x), { [imp]: 2, [a]: 1, [b]: 1, [c]: 0 });
  faz(x, a, 'continuar'); assert.equal(x.S.tela, 'placar'); assert.deepEqual(pontos(x), { [imp]: 2, [a]: 1, [b]: 1, [c]: 0 });
  x = abre(3); ateVotar(x); imp = x.S.d.imp[0]; [a, b] = todos(x).filter(i => i !== imp);
  faz(x, a, 'votar', { em: b }); faz(x, imp, 'votar', { em: b }); faz(x, b, 'votar', { em: imp });
  assert.equal(x.S.d.acusado, b); assert.deepEqual(pontos(x), { [imp]: 2, [a]: 0, [b]: 1 });
});
test('sem voto nenhum, o impostor escapa', () => { const x = abre(3); ateVotar(x); x.faz(1, 'seguir'); assert.equal(x.S.d.pego, false); assert.equal(pontos(x)[x.S.d.imp[0]], 2); });
test('dois impostores: só com 6; pontos dos dois', () => {
  const y = sala('impostor', 5, { impostores: 2 }); assert.throws(() => y.faz(1, 'comecar'), /6 pessoas/); assert.equal(y.S.tela, 'lobby');
  const x = abre(6, { impostores: 2 }); assert.equal(x.S.d.imp.length, 2); const [p, q] = x.S.d.imp; pega(x);
  for (let k = 0; k <= 6; k++) assert.equal(x.ve(k).d.imp, undefined, 'o segundo impostor fica em segredo até o placar');
  faz(x, 1, 'continuar'); faz(x, p, 'adivinhar', { i: x.S.d.opcoes.indexOf(x.S.d.carta.certa) }); assert.equal(pontos(x)[p], 1); assert.equal(pontos(x)[q], 1);
  // Sai gente: a rodada seguinte tem um só.
  x.faz(1, 'tirar', { id: todos(x)[1] }); x.faz(1, 'continuar'); assert.equal(x.S.d.imp.length, 1);
  assert.deepEqual(ganhos({ gente: [1, 2, 3], impostores: [1, 2], pego: false, acertou: false, votos: { 2: 1, 3: 1 } }), { 1: 2, 2: 2, 3: 1 });
});
test('número de impostores: automático vira 2 com 10; escolher 2 pede 6 já no lobby', () => {
  for (const [n, k] of [[3, 1], [9, 1], [10, 2], [15, 2]]) { const x = abre(n); assert.equal(x.S.cfg.rodadas, 5); assert.equal(x.S.d.imp.length, k, n + ' pessoas'); }
  assert.equal(abre(12, { impostores: 1 }).S.d.imp.length, 1); assert.deepEqual(info.vagas({ impostores: 2 }), { min: 6 }); assert.deepEqual(info.vagas({ impostores: 'auto' }), {});
});
test('quadro: 16 palavras iguais para todos, nada marca a certa, e o palpite sai delas', () => {
  for (let k = 0; k < 40; k++) {
    const x = abre(5, { ve: 'quadro', pacotes: k % 2 ? ['geral'] : ['geral', 'praia', 'minas'] }), imp = x.S.d.imp[0], bom = todos(x).find(i => i !== imp), q = x.ve(0).d.quadro;
    assert.equal(new Set(q.map(normal)).size, 16); assert.ok(q.includes(x.S.d.carta.certa)); assert.equal(x.ve(imp).d.carta, null); assert.equal(x.ve(bom).d.carta, x.S.d.carta.certa);
    const igual = () => { const a = x.ve(dev(x, imp)).d, b = x.ve(dev(x, bom)).d; assert.deepEqual({ ...a, carta: 0 }, { ...b, carta: 0 }); assert.deepEqual(a.quadro, q); assert.ok(!('carta' in x.ve(0).d)); };
    igual(); for (const i of todos(x)) faz(x, i, 'vi'); igual(); faz(x, 1, 'continuar'); igual();
    for (const i of todos(x)) faz(x, i, 'votar', { em: i === imp ? bom : imp }); assert.ok(!('quadro' in x.ve(imp).d)); faz(x, 1, 'continuar'); assert.deepEqual(x.ve(0).d.opcoes, q);
    assert.throws(() => faz(x, imp, 'adivinhar', { i: 16 })); faz(x, imp, 'adivinhar', { i: String(q.indexOf(x.S.d.carta.certa)) }); assert.equal(x.S.d.acertou, true);
  }
});
test('opções se dividem por igual entre os pacotes ligados', () => {
  const on = ['geral', 'praia', 'saopaulo', 'minas'], de = t => on.find(p => LISTAS[p].some(i => i.p === t));
  for (const p of on) for (const i of LISTAS[p].filter(i => i.c === 'Comidas e bebidas')) { const o = opcoes(carta(i, mix), mix, on); for (const k of on) assert.equal(o.filter(t => de(t) === k).length, 2, `${i.p}: ${o}`); }
});
test('segredo: ninguém recebe o que não pode, em toda etapa e em todo modo', () => {
  for (const ve of ['categoria', 'nada', 'parecida']) for (let vez = 0; vez < 15; vez++) {
    const x = abre(6, { ve, impostores: vez % 2 + 1, rodadas: 3 });
    const olha = () => {
      const { d, tela } = x.S, certa = JSON.stringify(d.carta.certa);
      for (let k = 0; k <= 6; k++) {
        const v = x.ve(k).d, t = JSON.stringify(v), imp = d.imp.includes(k); if (tela === 'placar') continue;
        assert.ok(!('imp' in v) && !('palavra' in v));
        if (k === 0) assert.ok(!('carta' in v));
        if ((k === 0 || imp) && tela !== 'chance') assert.ok(!t.includes(certa), tela + ' entrega a palavra');
        if (!imp && d.carta.outra) assert.ok(!t.includes(JSON.stringify(d.carta.outra)), 'entrega a parecida');
        if (ve !== 'categoria') assert.ok(!t.includes(d.carta.c));
        // Na parecida, a visão do impostor não tem nada de diferente além da palavra; nos outros, só a falta dela.
        if (imp && 'carta' in v) { const c = x.ve([1, 2, 3, 4, 5, 6].find(i => !d.imp.includes(i))).d; assert.deepEqual({ ...v, carta: 0 }, { ...c, carta: 0 }); if (ve === 'parecida') assert.equal(v.carta, d.carta.outra); }
        if (tela === 'votacao') { assert.ok(!('votos' in v)); if (k) assert.equal(v.carta, imp ? d.carta.outra : d.carta.certa, 'a carta continua à mão na votação'); }
      }
    };
    olha(); faz(x, 1, 'vi'); olha(); for (const i of [2, 3, 4, 5, 6]) faz(x, i, 'vi'); olha(); faz(x, 1, 'volta', { volta: 1 }); olha(); faz(x, 1, 'continuar'); olha();
    const imp = x.S.d.imp[0], o = todos(x).find(i => !x.S.d.imp.includes(i)); for (const i of todos(x)) { olha(); faz(x, i, 'votar', { em: i === imp ? o : imp }); }
    assert.equal(x.S.tela, 'revelacao'); olha(); faz(x, 1, 'continuar'); olha(); faz(x, imp, 'adivinhar', { i: 0 }); olha();
  }
});
test('fora de hora, repetido e inválido', () => {
  const x = abre(4); assert.throws(() => faz(x, 1, 'votar', { em: 2 })); assert.throws(() => faz(x, 1, 'continuar')); assert.throws(() => faz(x, 1, 'volta', { volta: 1 })); assert.throws(() => faz(x, 1, 'adivinhar', { i: 0 }));
  faz(x, 1, 'vi'); faz(x, 1, 'vi'); assert.equal(x.S.d.vistos.length, 1); for (const i of [2, 3, 4]) faz(x, i, 'vi');
  assert.throws(() => faz(x, 1, 'vi')); faz(x, 1, 'volta', { volta: 1 }); faz(x, 2, 'volta', { volta: 1 }); assert.equal(x.S.d.volta, 2); faz(x, 2, 'continuar');
  for (const em of [1, 99, null, undefined, '', 'x', {}, true]) assert.throws(() => faz(x, 1, 'votar', { em }), JSON.stringify(em));
  faz(x, 1, 'votar', { em: 2 }); assert.throws(() => faz(x, 1, 'votar', { em: 3 }), /já votou/); assert.throws(() => faz(x, 1, 'continuar')); assert.equal(x.S.d.votos[1], 2);
});
test('saída no meio, em toda etapa, de impostor e de inocente', () => {
  const tira = (x, id) => x.faz(1, 'tirar', { id });
  const comImp = (n, quem) => { let x; do x = abre(n); while ((x.S.d.imp[0] === 1) || false); return [x, quem ? x.S.d.imp[0] : todos(x).find(i => i > 1 && i !== x.S.d.imp[0])]; };
  // Só faltava ela ver.
  let [x, id] = comImp(5); for (const i of todos(x)) if (i !== id) faz(x, i, 'vi'); tira(x, id); assert.equal(x.S.tela, 'dicas'); assert.ok(!x.S.d.ordem.includes(id));
  // O impostor sai: outra palavra, mesma rodada.
  [x, id] = comImp(5, true); for (const i of todos(x)) faz(x, i, 'vi'); const p = x.S.d.carta.certa, n = x.S.d.n; tira(x, id); assert.equal(x.S.tela, 'ver'); assert.equal(x.S.d.r, 1); assert.notEqual(x.S.d.carta.certa, p); assert.notEqual(x.S.d.n, n); assert.match(x.ve(1).d.aviso, /recomeça/);
  // Votos em quem saiu são refeitos.
  [x, id] = comImp(5); ateVotar(x); faz(x, 1, 'votar', { em: id }); tira(x, id); assert.equal(x.S.tela, 'votacao'); assert.deepEqual(x.ve(1).d.votaram, []); faz(x, 1, 'votar', { em: x.S.d.imp[0] });
  // Só faltava o voto dela.
  [x, id] = comImp(5); ateVotar(x); const imp = x.S.d.imp[0]; for (const i of todos(x)) if (i !== id) faz(x, i, 'votar', { em: i === imp ? 1 : imp }); tira(x, id); assert.equal(x.S.tela, 'revelacao');
  // O pego sai na revelação e na chance.
  for (const continua of [false, true]) { [x, id] = comImp(5, true); pega(x); if (continua) x.faz(1, 'continuar'); tira(x, id); if (!continua) x.faz(1, 'continuar'); assert.equal(x.S.tela, 'placar'); assert.equal(pontos(x)[1], 2); for (let k = 0; k <= 5; k++) x.ve(k); x.faz(1, 'continuar'); assert.equal(x.S.d.r, 2); }
});
