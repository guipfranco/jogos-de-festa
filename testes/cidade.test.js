import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal } from '../nucleo.js'; import { quantos } from '../jogos/cidade/regras.js'; import { ADEUS, CALMA, MORTE, NOITE, SALVO } from '../jogos/cidade/conteudo.js';
// Pessoa i tem id i. `papeis` troca o sorteio para o teste mandar: [assassinos], anjo, detetive.
function abre(n, cfg = {}, maus = [2], anjo = 3, det = 4) {
  const x = sala('cidade', n, cfg); x.faz(1, 'comecar'); if (x.S.tela === 'narrador') x.faz(1, 'souNarrador'); const d = x.S.d;
  for (const k in d.papeis) d.papeis[k] = maus.includes(+k) ? 'assassino' : +k === anjo ? 'anjo' : +k === det ? 'detetive' : 'cidadao'; d.roda = { assassino: maus.length, anjo: 1, detetive: 1, cidadao: Object.keys(d.papeis).length - maus.length - 2 };
  return x;
}
const vivos = x => x.S.jog.map(j => j.id).filter(i => i !== x.S.d.narra && !x.S.d.mortos.some(m => m.id === i));
const veem = x => { for (const i of vivos(x)) x.faz(i, 'vi'); };
const vota = (x, f) => { const t = x.S.d.turno; for (const i of vivos(x)) x.faz(i, 'votar', { quem: f(i), turno: t }); };
// Passa a noite do sistema com os toques dados.
const noite = (x, toques = {}) => { assert.equal(x.S.tela, 'noite'); for (const [i, q] of Object.entries(toques)) x.faz(+i, 'toca', { quem: q }); x.passa(25); assert.equal(x.S.tela, 'recado'); x.passa(10); assert.equal(x.S.tela, 'manha'); };
const ateVoto = x => { x.faz(1, 'adiante'); assert.equal(x.S.tela, 'conversa'); x.zera(); assert.equal(x.S.tela, 'voto'); };
const sai = (x, q) => { ateVoto(x); vota(x, i => i === q ? vivos(x).find(z => z !== q) : q); assert.equal(x.S.tela, 'veredito'); assert.equal(x.S.d.ver.sai, q); };

// O que cada aparelho recebe, comparado com o que pode saber.
function segredo(x) {
  const S = x.S, d = S.d; if (['lobby', 'fim', 'narrador'].includes(S.tela)) return;
  for (let k = 0; k <= 20; k++) {
    if (k && !S.jog.some(j => j.dev === 'd' + k)) continue;
    const v = x.ve(k), id = v.eu, D = v.d, onde = `${S.tela} ${d.passo ?? ''}, aparelho ${k}`, joga = id !== null && !v.fora, morto = joga && d.mortos.some(m => m.id === id), narra = joga && id === d.narra;
    assert.equal(D.tudo !== null, morto || narra, onde + ': quem é quem'); assert.equal('roteiro' in D, narra, onde); assert.equal('bolao' in D, morto, onde);
    const pode = ['vit', 'n', 'noite', 'narra', 'assumiu', 'vivos', 'mortos', 'nomes', 'roda', 'fala', 'abre', 'eu', 'tudo', 'viram', 'tocaram', 'passo', 'noticia', 'boca', 'pronto', 'basta', 'votaram', 'entre', 'turno', 'meu', 'antes', 'ver', 'bolao', 'roteiro'];
    for (const c of Object.keys(D)) assert.ok(pode.includes(c), `${onde}: sobra ${c}`);
    for (const m of D.mortos) assert.equal(m.papel, S.cfg.revela ? d.papeis[m.id] : null, onde);
    if (['noite', 'recado', 'sono'].includes(S.tela)) assert.ok(!('noticia' in D) && !('boca' in D), onde + ': notícia antes da hora');
    if (S.tela === 'voto') { assert.ok(!('votos' in D)); assert.equal(D.meu, d.votos[id] ?? null); }
    if (S.tela === 'noite') assert.equal(D.tocaram, Object.keys(d.picks).length);
    const e = D.eu; assert.equal(e !== null, joga && !narra, onde); if (!e) { if (!narra) assert.ok(!/"assassino"/.test(JSON.stringify({ ...D, roda: 0, mortos: 0, passo: 0 })), onde); continue; }
    assert.equal(e.papel, d.papeis[id]); assert.deepEqual(e.cad, d.cad[id]);
    assert.deepEqual(e.pares, e.papel === 'assassino' ? Object.keys(d.papeis).map(Number).filter(q => q !== id && d.papeis[q] === 'assassino') : [], onde);
    if (e.deles) for (const q of Object.keys(e.deles)) assert.ok(e.papel === 'assassino' && !morto && d.papeis[q] === 'assassino', onde);
    assert.deepEqual(Object.keys(e).filter(c => !['papel', 'vive', 'cad', 'pares', 'pick', 'evita', 'vez', 'deles', 'recado'].includes(c)), [], onde);
  }
}

test('conteúdo: quantidade, tamanho, {n} no lugar e sem repetir', () => {
  const pac = [NOITE, MORTE, SALVO, ADEUS].flatMap(p => Object.values(p).flat()), t = [...pac, ...CALMA]; assert.ok(t.length >= 80, String(t.length)); assert.equal(new Set(t.map(normal)).size, t.length);
  for (const x of t) { assert.ok(x.length >= 30 && x.length <= 130, `${x.length}: ${x}`); assert.match(x, /[.!?]$/, x); assert.ok(!/\s{2}|"/.test(x), x); }
  for (const p of [MORTE, ADEUS]) for (const x of Object.values(p).flat()) assert.equal(x.split('{n}').length, 2, x);
  for (const x of [...Object.values(NOITE).flat(), ...Object.values(SALVO).flat(), ...CALMA]) assert.ok(!x.includes('{'), x);
  for (const p of [NOITE, MORTE, SALVO, ADEUS]) assert.deepEqual(Object.keys(p), ['geral', 'reveillon', 'praia', 'saopaulo', 'minas']);
});
test('papéis: um anjo, um detetive e assassinos pela roda, de 5 a 16; quem narra fica de fora', () => {
  for (let n = 5; n <= 16; n++) for (const narra of ['sistema', 'dono']) {
    if (narra === 'dono' && n === 5) continue; const x = sala('cidade', n, { narra }); x.faz(1, 'comecar'); const p = Object.values(x.S.d.papeis), j = narra === 'dono' ? n - 1 : n, c = q => p.filter(z => z === q).length;
    assert.equal(p.length, j); assert.equal(c('assassino'), quantos(j)); assert.equal(c('anjo'), 1); assert.equal(c('detetive'), 1); if (narra === 'dono') assert.equal(x.S.d.papeis[1], undefined); segredo(x);
  }
  assert.throws(() => sala('cidade', 5, { narra: 'dono' }).faz(1, 'comecar'), /pelo menos 6/); assert.throws(() => sala('cidade', 5, { narra: 'outra' }).faz(1, 'comecar'), /pelo menos 6/); assert.throws(() => sala('cidade', 6, { assassinos: 3 }).faz(1, 'comecar'), /no máximo 2/);
});
test('partida inteira: a cidade tira o assassino e ganha', () => {
  const x = abre(5); segredo(x); assert.throws(() => x.faz(2, 'toca', { quem: 1 })); veem(x); segredo(x); noite(x, { 1: 2, 2: 1, 3: 1, 4: 2, 5: 2 }); segredo(x);
  assert.equal(x.S.d.mortos.length, 0, 'primeira noite sem morte'); assert.deepEqual(x.ve(0).d.boca, [2]); assert.deepEqual(x.ve(4).d.eu.cad, [{ n: 1, q: 2, r: true, s: false }]);
  sai(x, 2); segredo(x); x.faz(5, 'adiante'); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, 0); assert.deepEqual(x.S.jog.map(j => j.pontos), [1, 0, 1, 1, 1]); assert.deepEqual(x.ve(0).d.vit, [1, 0]);
  x.faz(1, 'comecar'); assert.equal(x.S.tela, 'papeis'); assert.deepEqual(x.ve(0).d.vit, [1, 0]); assert.equal(x.S.d.mortos.length, 0);
});
test('partida inteira: os assassinos igualam a cidade e ganham; o bolão conta', () => {
  const x = abre(7, {}, [1, 2]); veem(x); noite(x); sai(x, 7); x.faz(1, 'adiante'); assert.equal(x.S.tela, 'noite'); segredo(x);
  assert.throws(() => x.faz(7, 'toca', { quem: 1 }), /só assiste/); assert.throws(() => x.faz(6, 'bolao', { quem: 5 }), /já saiu/); assert.throws(() => x.faz(7, 'bolao', { quem: 7 })); x.faz(7, 'bolao', { quem: 5 });
  x.faz(1, 'toca', { quem: 6 }); assert.equal(x.ve(2).d.eu.deles[1], 6); assert.deepEqual(x.ve(3).d.eu.deles, {}); assert.equal(x.ve(7).d.tudo.picks[1], 6); segredo(x);
  noite(x, { 2: 6, 3: 5 }); assert.deepEqual(x.S.d.mortos.map(m => m.id), [7, 6]); assert.match(x.ve(0).d.fala.t, /Pessoa 6/); sai(x, 5); assert.equal(x.ve(7).d.bolao.acertos, 1); x.faz(1, 'adiante'); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.vence, 1);
  assert.deepEqual(x.S.jog.map(j => j.pontos), [1, 1, 0, 0, 0, 0, 0]); assert.equal(x.ve(0).d.hist.length, 2);
});
test('a noite dura sempre o mesmo, e a tela pública não muda com o papel de quem tocou', () => {
  for (const toques of [{}, { 2: 5 }, { 1: 2, 2: 5, 3: 5, 4: 2, 5: 1, 6: 1 }]) { const x = abre(6); veem(x); const t0 = x.agora; for (const [i, q] of Object.entries(toques)) x.faz(+i, 'toca', { quem: q }); assert.equal(x.S.fimEm, t0 + 25000); x.passa(24); assert.equal(x.S.tela, 'noite'); x.passa(1); assert.equal(x.S.tela, 'recado'); segredo(x); assert.equal(x.S.fimEm, x.agora + 10000); assert.throws(() => x.faz(1, 'adiante')); for (const i of vivos(x)) assert.ok(x.ve(i).d.eu.recado, 'todos têm recado'); }
  const a = abre(6), b = abre(6); for (const x of [a, b]) { veem(x); x.S.d.abre = ''; } a.faz(2, 'toca', { quem: 5 }); b.faz(1, 'toca', { quem: 5 }); assert.deepEqual(a.ve(0), b.ve(0));
});
test('anjo: salva, pode se proteger e não repete; troca de ideia vale até o fim', () => {
  const x = abre(7); veem(x); noite(x); sai(x, 7); x.faz(1, 'adiante'); noite(x, { 2: 3, 3: 3 }); assert.equal(x.S.d.noticia.morreu, null); assert.equal(x.S.d.mortos.length, 1); assert.match(x.S.d.noticia.t, /Ninguém morreu/);
  x.faz(1, 'adiante'); x.zera(); vota(x, i => i === 6 ? 5 : 6); x.faz(1, 'adiante'); assert.throws(() => x.faz(3, 'toca', { quem: 3 }), /noite passada/); assert.equal(x.ve(3).d.eu.evita, 3); x.faz(3, 'toca', { quem: 5 }); x.faz(3, 'toca', { quem: 1 }); noite(x, { 2: 5 }); assert.equal(x.S.d.noticia.morreu, 5);
});
test('assassinos: a escolha mais votada vale; divididos, sorteio entre as escolhas; sem toque, sorteio', () => {
  const chega = () => { const x = abre(9, {}, [1, 2, 5]); veem(x); noite(x); sai(x, 9); x.faz(1, 'adiante'); return x; }; const v = new Set();
  for (let k = 0; k < 40; k++) { let x = chega(); assert.throws(() => x.faz(1, 'toca', { quem: 2 }), /está com você/); noite(x, { 1: 6, 2: 6, 5: 7, 3: 3 }); assert.equal(x.S.d.hist[1].alvo, 6); x = chega(); noite(x, { 1: 6, 2: 7, 3: 3 }); v.add(x.S.d.hist[1].alvo); x = chega(); noite(x); assert.ok([3, 4, 6, 7, 8].includes(x.S.d.hist[1].alvo)); }
  assert.deepEqual([...v].sort(), [6, 7]);
});
test('toques estragados, repetidos e fora de hora', () => {
  const x = abre(5); x.faz(1, 'vi'); assert.throws(() => x.faz(1, 'vi'), /já viu/); for (const i of [2, 3, 4, 5]) x.faz(i, 'vi'); assert.throws(() => x.faz(1, 'vi'));
  for (const quem of [undefined, null, '2', 99, {}, [2], 1]) assert.throws(() => x.faz(1, 'toca', { quem })); for (const a of ['marca', 'mais', 'pronto', 'votar', 'souNarrador', 'sortearNarrador']) assert.throws(() => x.faz(1, a, { quem: 2 }));
  noite(x); assert.throws(() => x.faz(1, 'toca', { quem: 2 }), /não é noite/); ateVoto(x); for (const m of [{ quem: 2 }, { quem: 1, turno: 1 }, { quem: 99, turno: 1 }, { quem: '2', turno: 1 }, { turno: 1 }, { quem: 2, turno: 2 }]) assert.throws(() => x.faz(1, 'votar', m)); x.faz(1, 'votar', { quem: 2, turno: 1 }); assert.throws(() => x.faz(1, 'votar', { quem: 3, turno: 1 }), /já votou/); segredo(x);
});
test('empate: segunda votação só entre os empatados; empatou de novo, ninguém sai; sem voto, ninguém sai', () => {
  let x = abre(6); veem(x); noite(x); ateVoto(x); const f = i => i === 1 ? 2 : i === 2 ? 1 : i % 2 ? 1 : 2; vota(x, f); assert.equal(x.S.tela, 'voto'); assert.equal(x.S.d.turno, 2); assert.deepEqual(x.S.d.entre, [1, 2]); segredo(x);
  assert.throws(() => x.faz(3, 'votar', { quem: 4, turno: 2 }), /da lista/); assert.throws(() => x.faz(3, 'votar', { quem: 1, turno: 1 }), /já acabou/); vota(x, f); assert.equal(x.S.tela, 'veredito'); assert.equal(x.S.d.ver.sai, null); assert.equal(x.S.d.ver.porque, 'empate'); assert.equal(x.S.d.mortos.length, 0);
  x = abre(6); veem(x); noite(x); ateVoto(x); x.passa(46); assert.equal(x.S.d.ver.porque, 'ninguem');
  x = abre(6); veem(x); noite(x); ateVoto(x); x.faz(1, 'votar', { quem: 2, turno: 1 }); x.passa(46); assert.equal(x.S.d.ver.sai, 2, 'estourou o tempo: vale quem votou');
});
test('maioria abre a votação antes da hora, e dá para desistir', () => { const x = abre(5); veem(x); noite(x); x.faz(1, 'adiante'); x.faz(1, 'pronto'); x.faz(1, 'pronto'); x.faz(2, 'pronto'); x.faz(3, 'pronto'); assert.equal(x.S.tela, 'conversa'); x.faz(4, 'pronto'); assert.equal(x.S.tela, 'voto'); });
test('papel escondido até o fim', () => { const x = abre(7, { revela: false }, [2, 5]); veem(x); noite(x); sai(x, 2); segredo(x); assert.ok(!/assassino/.test(x.ve(0).d.fala.t)); assert.equal(x.ve(1).d.mortos[0].papel, null); x.faz(1, 'adiante'); segredo(x); noite(x); segredo(x); sai(x, 5); x.faz(1, 'adiante'); assert.equal(x.S.tela, 'fim'); assert.equal(x.ve(0).d.mortos[0].papel, 'assassino'); });

const passo = x => x.faz(x.S.d.narra, 'adiante', { passo: x.S.d.passo });
test('uma pessoa narra: escolhe quem, chama um papel por vez, controla o ritmo e vê tudo; o telão não', () => {
  const x = sala('cidade', 7, { narra: 'outra' }); x.faz(1, 'comecar'); assert.equal(x.S.tela, 'narrador'); assert.throws(() => x.faz(1, 'adiante')); x.faz(3, 'souNarrador'); assert.throws(() => x.faz(4, 'souNarrador'), /Já tem/); assert.equal(x.S.d.narra, 3); assert.equal(x.S.d.papeis[3], undefined); assert.throws(() => x.faz(3, 'vi'), /não tem papel/);
  const y = abre(7, { narra: 'dono' }); veem(y); assert.equal(y.S.tela, 'papeis', 'espera quem narra'); assert.equal(y.S.fimEm, null); assert.throws(() => y.faz(2, 'adiante', {}), /Quem narra/); passo(y); const ordem = [];
  const roda = () => { while (y.S.tela === 'sono') { segredo(y); const p = y.S.d.passo; ordem.push(p); assert.ok(y.ve(1).d.roteiro.ler.length); assert.equal(y.S.fimEm, null); if (p === 'assassino') { assert.throws(() => y.faz(3, 'toca', { quem: 5 }), /olhos fechados/); y.faz(2, 'toca', { quem: 7 }); } if (p === 'anjo') { y.faz(1, 'marca', { quem: 5 }); assert.throws(() => y.faz(2, 'marca', { quem: 5 }), /Só quem narra/); } if (p === 'detetive') { y.faz(4, 'toca', { quem: 2 }); assert.throws(() => y.faz(4, 'toca', { quem: 5 }), /já investigou/); assert.equal(y.ve(4).d.eu.cad.at(-1).r, true); } assert.throws(() => y.faz(1, 'adiante', { passo: 'outro' }), /já passou/); passo(y); } };
  roda(); assert.deepEqual(ordem, ['dorme', 'assassino', 'detetive', 'acorda']); assert.equal(y.S.tela, 'manha'); assert.equal(y.S.d.cad[4].length, 1); segredo(y);
  passo(y); assert.equal(y.S.tela, 'conversa'); const f = y.S.fimEm; assert.throws(() => y.faz(2, 'mais'), /Só quem narra/); y.faz(1, 'mais'); assert.equal(y.S.fimEm, f + 60000); passo(y); assert.throws(() => y.faz(1, 'votar', { quem: 2, turno: 1 })); vota(y, i => i === 6 ? 5 : 6); segredo(y); passo(y);
  ordem.length = 0; roda(); assert.deepEqual(ordem, ['dorme', 'assassino', 'anjo', 'detetive', 'acorda']); assert.deepEqual(y.S.d.mortos.map(m => m.id), [6, 7]); assert.equal(y.S.jog[0].pontos, 0);
});
test('narrando: papel que saiu em segredo é chamado assim mesmo; se a roda sabe, não é', () => {
  for (const revela of [true, false]) { const x = abre(8, { narra: 'dono', revela }); passo(x); while (x.S.tela === 'sono') passo(x); passo(x); passo(x); vota(x, i => i === 3 ? 5 : 3); passo(x); const l = []; while (x.S.tela === 'sono') { l.push(x.S.d.passo); if (x.S.d.passo === 'anjo') { assert.match(x.ve(1).d.roteiro.nota, /Conte até cinco/); assert.equal(x.ve(0).d.fala.t, null); assert.throws(() => x.faz(1, 'marca', { quem: 5 }), /já saiu/); } passo(x); } assert.equal(l.includes('anjo'), !revela); }
});
test('sai quem narra, em qualquer etapa: o celular assume e a partida acaba', () => {
  for (let k = 0; k < 14; k++) {
    const x = sala('cidade', 9, { narra: 'outra' }); x.faz(1, 'comecar'); x.faz(2, 'souNarrador'); for (let i = 0; i < k && x.S.tela !== 'fim'; i++) passo(x); if (x.S.tela === 'fim') continue;
    x.faz(1, 'tirar', { id: 2 }); assert.equal(x.S.d.narra, null); assert.notEqual(x.S.tela, 'sono'); segredo(x); if (x.S.tela !== 'conversa') assert.ok(x.S.fimEm); let i = 0; while (x.S.tela !== 'fim' && i++ < 300) { segredo(x); x.zera(); } assert.equal(x.S.tela, 'fim');
  }
});
test('sai qualquer pessoa em qualquer etapa, nos dois modos: ninguém trava e nada vaza', () => {
  for (const narra of ['sistema', 'dono']) for (const revela of [true, false]) for (let id = 2; id <= 8; id++) for (let k = 0; k < 16; k++) {
    const x = abre(8, { narra, revela }, [2, 5]); let i = 0; for (; i < k && x.S.tela !== 'fim'; i++) { if (x.S.tela === 'voto' && k % 2) x.faz(vivos(x)[0], 'votar', { quem: vivos(x)[1], turno: x.S.d.turno }); x.faz(1, 'seguir'); } if (x.S.tela === 'fim') continue;
    x.faz(1, 'tirar', { id }); segredo(x); for (i = 0; x.S.tela !== 'fim' && i < 400; i++) { x.faz(1, 'seguir'); segredo(x); assert.ok(!vivos(x).includes(id)); } assert.equal(x.S.tela, 'fim'); for (let a = 0; a <= 8; a++) if (a !== id) x.ve(a);
  }
});
test('sai o último assassino: a cidade ganha; sai quem faltava votar: apura; sai um empatado: vota de novo', () => {
  let x = abre(6); veem(x); x.faz(1, 'tirar', { id: 2 }); assert.equal(x.S.tela, 'fim'); assert.equal(x.S.d.porque, 'fugiu'); assert.equal(x.S.d.vence, 0); assert.equal(x.ve(0).d.nomes[2], 'Pessoa 2');
  x = abre(7); veem(x); noite(x); ateVoto(x); for (const i of [1, 2, 3, 4, 5, 6]) x.faz(i, 'votar', { quem: i === 5 ? 6 : 5, turno: 1 }); x.faz(1, 'tirar', { id: 7 }); assert.equal(x.S.d.ver.sai, 5);
  x = abre(7); veem(x); noite(x); ateVoto(x); vota(x, i => i === 6 ? 7 : i === 7 ? 6 : i === 1 ? 2 : i % 2 ? 7 : 6); assert.equal(x.S.d.turno, 2); x.faz(1, 'tirar', { id: 7 }); assert.equal(x.S.tela, 'voto'); assert.equal(x.S.d.turno, 1);
  x = abre(6); x.faz(1, 'tirar', { id: 3 }); assert.equal(x.S.tela, 'papeis'); assert.equal(Object.keys(x.S.d.papeis).length, 5);
});
test('quem chega no meio só vê o público', () => { const x = abre(6); veem(x); x.S.jog.push({ id: 50, nome: 'Tarde', dev: 'd20', cor: 9, pontos: 0, fora: true }); segredo(x); assert.equal(x.ve(20).d.eu, null); assert.throws(() => x.faz(20, 'toca', { quem: 1 }), /próxima/); });
test('a fala é pública e não entrega segredo: nenhum papel de quem está na roda', () => { const x = abre(9, {}, [2, 5]); veem(x); for (let i = 0; i < 60 && x.S.tela !== 'fim'; i++) { const f = x.ve(0).d.fala.t; for (const k of vivos(x)) assert.ok(!new RegExp(`Pessoa ${k} era`).test(f)); assert.deepEqual(x.ve(3).d.fala, x.ve(0).d.fala); x.faz(1, 'seguir'); } });
