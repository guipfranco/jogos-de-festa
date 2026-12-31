import test from 'node:test'; import assert from 'node:assert/strict';
import { sala } from './ajuda.js'; import { normal } from '../nucleo.js'; import { FINAIS, PACOTES } from '../jogos/quadro/conteudo.js'; import { FRASES } from '../jogos/rabisco/conteudo.js';
import { mesmo, mostra } from '../jogos/quadro/titulo.js'; import { rodadas } from '../jogos/quadro/regras.js'; import { MAX, valida } from '../public/jogos/rabisco/desenho.js';
const IDS = ['geral', 'reveillon', 'praia', 'saopaulo', 'minas', 'adulto'], TUDO = IDS.flatMap(p => PACOTES[p]);
const T = ['Tijolo voador zangado', 'Mesa cheia de sapos', 'Foguete de papel molhado', 'Dente pulando corda', 'Bule em guerra', 'Navio de queijo mofado', 'Peteca triste no varal', 'Trovoada no quintal'];
const D = id => [[id % 8, 1, 10 + id, 20, 5, 7, 3, 3]];
const abre = (n, cfg) => { const x = sala('quadro', n, cfg); x.faz(1, 'comecar'); return x; };
const vivos = x => x.S.jog.map(j => j.id);
const desenha = (x, l = vivos(x)) => { const r = x.S.d.r; for (const id of l) if (x.S.tela === 'desenhar') x.faz(id, 'entregar', { r, x: D(id) }); };
const plateia = x => vivos(x).filter(id => id !== x.S.d.obras[x.S.d.n].de);
const escreve = (x, l = plateia(x), t = {}) => { const seq = x.S.d.seq; for (const id of l) x.faz(id, 'escrever', { seq, t: t[id] ?? T[id - 1] }); };
const vota = (x, f) => { const seq = x.S.d.seq; for (const id of plateia(x)) x.faz(id, 'votar', { seq, i: f(id) }); };
const certa = x => x.S.d.ops.findIndex(o => o.certa), de = (x, id) => x.S.d.ops.findIndex(o => o.de.includes(id));
const segue = (x, i = 1) => x.faz(i, 'seguinte', { seq: x.S.d.seq, k: x.S.d.k });
const recusa = (f, re) => assert.throws(f, e => { assert.match(e.message, re); return true; });
const pontos = x => Object.fromEntries(x.S.jog.map(j => [j.id, j.pontos]));

test('conteúdo: 250 frases, 25 por tema, escrita padronizada, nada repetido nem igual ao do rabisco', t => {
  assert.deepEqual(Object.keys(PACOTES), IDS); assert.ok(TUDO.length >= 250, TUDO.length); for (const p of IDS) assert.ok(PACOTES[p].length >= 25, `${p} ${PACOTES[p].length}`);
  const visto = new Map();
  for (const i of TUDO) for (const f of [i.frase, i.casa]) {
    assert.ok(f && f.length <= 50 && f.length > 5, f); assert.match(f, /^\p{Lu}[\p{L} -]+$/u, f); assert.ok(!visto.has(normal(f)), f); visto.set(normal(f), 1);
    assert.equal(mostra(f).toLowerCase(), f.toLowerCase(), `a tela muda "${f}" para "${mostra(f)}"`);
  }
  const l = TUDO.map(i => i.frase); for (const i of TUDO) assert.ok(!mesmo(i.frase, i.casa), i.casa); for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) assert.ok(!mesmo(l[a], l[b]), `${l[a]} = ${l[b]}`);
  const pal = s => new Set(s.split(' ').map(normal).filter(p => p.length > 3 && !['dentro', 'tomando', 'como', 'numa'].includes(p))), perto = [];
  for (const { frase } of TUDO) for (const r of FRASES) { assert.ok(!mesmo(frase, r), frase); const a = pal(frase), b = pal(r), n = [...b].filter(p => a.has(p)).length; if (n >= 2 && n / Math.min(a.size, b.size) > .6) perto.push(`${frase} ~ ${r}`); }
  t.diagnostic(`${TUDO.length} frases (${IDS.map(p => p + ' ' + PACOTES[p].length)}); quase iguais às do rabisco: ${perto.join(' | ') || 'nenhuma'}`); assert.deepEqual(perto, []);
  assert.ok(FINAIS.length >= 50); assert.equal(new Set(FINAIS).size, FINAIS.length); for (const f of FINAIS) assert.match(f, /^[\p{Ll} -]+$/u, f);
});
test('mesmo título: artigo, plural, acento, grafia e escorregão; não junta coisa diferente', () => {
  for (const [a, b] of [['Cobra engasgada com uma escada', 'a cobra engasgada com a escada!!'], ['Leão careca', 'LEOES CARECAS'], ['Cebola de moletom', 'sebola com moleton'], ['Cachorro-quente com frio', 'cachorro quente no frio'], ['Guarda-chuva romântico', 'guardachuva romantico'], ['Galinha chocando uma bola', 'galinha xocando bola'], ['Homem com 3 chapéus', 'homem com três chapéu'], ['Tartaruga na praia', 'tartarga na praia'], ['Tartaruga na praia', 'tartaurga na praia'], ['Piano com cárie', 'piano com carie'], ['Anel do rei', 'aneis do rei']]) assert.ok(mesmo(a, b), `${a} = ${b}`);
  for (const [a, b] of [['Gato de patins', 'Rato de patins'], ['Galinha na chuva', 'Gatinha na chuva'], ['Bolo na cabeça', 'Bola na cabeça'], ['Barata voando', 'Barato voando'], ['Rato com medo de gato', 'Gato com medo de rato'], ['Homem com chapéu', 'Homem sem chapéu'], ['Leão careca', 'Leão'], ['Bolha azul', 'Bola azul'], ['Pato gigante', 'Prato gigante']]) assert.ok(!mesmo(a, b), `${a} ≠ ${b}`);
});
test('maiúscula, pontuação, emoji, artigo e acento não denunciam', () => {
  for (const t of ['um LEÃO careca!!!', '"leao careca"', 'Leão Careca.', '😂 leao  careca', '- o leão, careca -']) assert.equal(mostra(t), 'Leão careca', t);
  const x = abre(4); desenha(x); const w = plateia(x); escreve(x, w, { [w[0]]: 'O BOI Zangado!', [w[1]]: 'papai noel (de sunga)', [w[2]]: 'dona Maria... no céu 😂' }); assert.equal(x.S.tela, 'escolher');
  for (const t of x.ve(0).d.ops) assert.match(t, /^\p{Lu}[\p{Ll}\p{N} '-]+$/u, t);
});
test('partida inteira de 3 a 8; rodadas automáticas', () => {
  for (let n = 3; n <= 8; n++) for (const r of ['auto', 1, 3]) {
    const x = abre(n, { rodadas: r, pacotes: IDS }), R = rodadas({ rodadas: r }, n); let vistos = 0; const frases = new Set();
    for (let k = 0; k < R; k++) {
      assert.equal(x.S.tela, 'desenhar'); for (const q of Object.values(x.S.d.quem)) frases.add(q.frase); desenha(x);
      for (let m = 0; m < n; m++) {
        assert.equal(x.S.tela, 'titulo'); escreve(x); assert.equal(x.S.tela, 'escolher'); assert.equal(x.S.d.ops.length, Math.max(4, n)); const c = certa(x); vota(x, () => c); vistos++;
        assert.equal(x.S.tela, 'revelar'); assert.ok(x.ve(0).d.certa); segue(x);
      }
      if (k < R - 1) { assert.equal(x.S.tela, 'placar'); segue(x); }
    }
    assert.equal(x.S.tela, 'fim'); assert.equal(vistos, n * R); assert.equal(frases.size, n * R); assert.equal(x.ve(0).d.galeria.length, n * R); for (const g of x.ve(0).d.galeria) assert.ok(valida(g.x));
    for (const p of Object.values(pontos(x))) assert.equal(p, R * (n - 1) * 3);
  }
  assert.deepEqual([3, 5, 6, 8].map(n => rodadas({ rodadas: 'auto' }, n)), [2, 2, 1, 1]);
});
test('pontos: título por enganado, verdadeiro 2, desenho 1 por acerto, um passo por vez e o verdadeiro por último', () => {
  const x = abre(5, { rodadas: 1 }); desenha(x); const a = x.S.d.obras[0].de, [b, c, d, e] = plateia(x); escreve(x);
  const B = de(x, b), C = de(x, c), V = certa(x); vota(x, id => ({ [b]: C, [c]: B, [d]: B, [e]: V })[id]);
  let v = x.ve(0).d; assert.equal(v.i, C); assert.deepEqual(v.cairam, [b]); assert.deepEqual(v.autores, [c]); assert.equal(v.certa, false); assert.equal(pontos(x)[c], 1); assert.equal(pontos(x)[b], 0); assert.equal(pontos(x)[e], 0); assert.ok(!('frase' in v) && !('resto' in v));
  segue(x); v = x.ve(0).d; assert.equal(v.i, B); assert.equal(pontos(x)[b], 2); assert.equal(pontos(x)[a], 0);
  segue(x); v = x.ve(0).d; assert.ok(v.certa); assert.deepEqual(v.cairam, [e]); assert.deepEqual(pontos(x), { [a]: 1, [b]: 2, [c]: 1, [d]: 0, [e]: 2 }); assert.deepEqual(v.resto.map(r => r.de[0]).sort(), [d, e].sort());
  // Toque repetido da tela anterior não pula.
  x.faz(2, 'seguinte', { seq: v.seq, k: v.k - 1 }); assert.equal(x.S.tela, 'revelar'); assert.equal(x.S.d.k, 2);
});
test('escreveu o verdadeiro: ninguém fica sabendo antes, a lista não encolhe, e valem 2 pontos', () => {
  const x = abre(5, { rodadas: 1 }); desenha(x); const o = x.S.d.obras[0], [b, c, d, e] = plateia(x); escreve(x, [b, c, d, e], { [b]: 'O ' + o.frase.toUpperCase() + '!!', [c]: T[0], [d]: T[0] + 's' });
  assert.equal(x.S.tela, 'escolher'); assert.equal(x.S.d.ops.length, 5); assert.deepEqual(x.S.d.ops[certa(x)].de, [b]);
  const v = x.ve(b).d; assert.equal(v.minha, certa(x)); assert.equal(v.ops[v.minha], mostra(o.frase)); assert.equal(x.ve(c).d.minha, x.ve(d).d.minha); recusa(() => x.faz(b, 'votar', { seq: v.seq, i: v.minha }), /seu título/);
  // Com outra redação, o próprio aparelho mostra o que a pessoa escreveu.
  assert.equal(x.ve(d).d.ops[x.ve(d).d.minha], mostra(T[0] + 's')); assert.equal(x.ve(b).d.ops[x.ve(d).d.minha], mostra(T[0]));
  const E = de(x, e), C = de(x, c); vota(x, id => id === e ? C : E); assert.equal(pontos(x)[c], 1); assert.equal(pontos(x)[d], 1); segue(x); segue(x);
  const r = x.ve(0).d; assert.ok(r.certa); assert.deepEqual(r.autores, [b]); assert.equal(r.cairam.length, 0); assert.equal(pontos(x)[b], 2); assert.equal(pontos(x)[o.de], 1); assert.equal(pontos(x)[e], 3);
});
test('segredo em toda etapa: frase só com quem desenha, autoria e certa só na revelação', () => {
  for (const n of [3, 8]) {
    const x = abre(n, { rodadas: 1 }), quem = structuredClone(x.S.d.quem), t = k => JSON.stringify(x.ve(k)), todos = Array.from({ length: n + 1 }, (_, k) => k);
    const semFrase = dono => { for (const k of todos) for (const [id, q] of Object.entries(quem)) if (k !== +id || dono) { if (!(dono === +id && k === dono)) assert.ok(!t(k).includes(q.frase), `${k} vê ${q.frase}`); assert.ok(!t(k).includes(q.casa)); } };
    semFrase(); for (const k of todos.slice(1)) assert.equal(x.ve(k).d.frase, quem[k].frase); desenha(x, [1]); semFrase(); assert.equal(x.ve(1).d.frase, quem[1].frase); desenha(x, todos.slice(2));
    for (let m = 0; m < n; m++) {
      const a = x.S.d.obras[m].de, w = plateia(x); semFrase(a);
      escreve(x, w.slice(0, 1)); for (const k of todos) assert.equal(t(k).includes(T[w[0] - 1]), k === w[0]); escreve(x, w.slice(1));
      const V = certa(x);
      for (const k of todos) {
        const d = x.ve(k).d; assert.deepEqual(Object.keys(d).sort(), ['curti', 'de', 'fechando', 'jogam', 'k', 'minha', 'n', 'nomes', 'ops', 'p', 'prontos', 'r', 'rodadas', 'seq', 'total', 'voto', 'x', ...(k === a ? ['frase'] : [])].sort());
        assert.ok(d.ops.every(o => typeof o === 'string')); assert.equal(d.minha, w.includes(k) ? de(x, k) : -1);
      }
      // Os votos dos outros também não aparecem.
      x.faz(w[0], 'votar', { seq: x.S.d.seq, i: V }); for (const k of todos) assert.equal(x.ve(k).d.voto ?? null, k === w[0] ? V : null);
      const f = de(x, w[0]); for (const id of w.slice(1)) x.faz(id, 'votar', { seq: x.S.d.seq, i: f });
      for (const k of todos) { const d = x.ve(k).d; assert.equal(d.certa, false); assert.ok(!('resto' in d) && !('ops' in d)); if (k !== a) { assert.ok(!('frase' in d)); assert.ok(!t(k).includes(mostra(quem[a].frase))); } }
      segue(x); assert.equal(x.ve(0).d.frase, quem[a].frase); delete quem[a]; segue(x);
    }
    assert.equal(x.S.tela, 'fim');
  }
});
test('a posição do verdadeiro é sorteada', () => { const c = [0, 0, 0, 0]; for (let i = 0; i < 400; i++) { const x = abre(3); desenha(x); escreve(x); c[certa(x)]++; } for (const n of c) assert.ok(n > 60, String(c)); });
test('curtidas: só depois de escolher, não contam ponto nem mostram quem, e o mais curtido sai no fim', () => {
  const x = abre(4, { rodadas: 1 }); desenha(x); const a = x.S.d.obras[0].de, [b, c, d] = plateia(x), seq = x.S.d.seq; escreve(x); const B = de(x, b), C = de(x, c), V = certa(x);
  recusa(() => x.faz(b, 'curtir', { seq, i: C }), /Escolha primeiro/); x.faz(a, 'curtir', { seq, i: B }); x.faz(c, 'votar', { seq, i: V }); x.faz(c, 'curtir', { seq, i: B }); recusa(() => x.faz(c, 'curtir', { seq, i: C }), /próprio/);
  x.faz(a, 'curtir', { seq, i: V }); x.faz(a, 'curtir', { seq, i: C }); x.faz(a, 'curtir', { seq, i: C }); assert.deepEqual(x.ve(a).d.curti, [B, V]); assert.deepEqual(x.ve(b).d.curti, []); assert.ok(!JSON.stringify(x.ve(0).d).includes('curtidas'));
  x.faz(b, 'votar', { seq, i: V }); x.faz(d, 'votar', { seq, i: C }); assert.equal(x.ve(0).d.i, C); assert.deepEqual(x.ve(a).d.curti, []); recusa(() => x.faz(d, 'curtir', { seq, i: B }), /ainda não/); recusa(() => x.faz(d, 'curtir', { seq, i: V }), /ainda não/);
  segue(x); x.faz(d, 'curtir', { seq, i: B }); assert.equal(x.ve(0).d.resto.find(r => r.i === B).curtidas, 3); const antes = pontos(x); assert.equal(antes[b], 2); x.passa(9); segue(x); assert.deepEqual(pontos(x), antes);
  while (x.S.tela !== 'fim') x.faz(1, 'seguir'); assert.deepEqual(x.ve(0).d.curtida, { n: 3, de: [b] }); assert.equal(x.ve(0).d.melhor.t, mostra(T[c - 1]));
});
test('relógio: recolhe o que está na tela, pula quem não desenhou, completa com título do jogo', () => {
  const x = abre(4, { rodadas: 1 }); desenha(x, [1, 2]); recusa(() => x.faz(3, 'entregar', { r: 0, nada: true }), /Ainda dá tempo/); x.zera(); assert.equal(x.S.tela, 'desenhar'); assert.ok(x.ve(3).d.fechando); x.faz(3, 'entregar', { r: 0, nada: true }); x.zera();
  assert.equal(x.S.tela, 'titulo'); assert.deepEqual(x.ve(0).d.faltou, [3, 4]); assert.equal(x.ve(0).d.total, 2);
  x.zera(); x.zera(); assert.equal(x.S.tela, 'escolher'); assert.equal(x.S.d.ops.length, 4); assert.ok(x.S.d.ops.some(o => o.t === mostra(x.S.d.obras[0].casa)));
  x.zera(); assert.equal(x.S.tela, 'revelar'); assert.ok(x.ve(0).d.certa); assert.equal(x.S.fimEm, null); assert.ok(Object.values(pontos(x)).every(p => !p));
  const w = plateia(x); segue(x); escreve(x); const casa = x.S.d.ops.findIndex(o => o.casa); if (casa >= 0) { vota(x, () => casa); assert.ok(x.ve(0).d.casa); } assert.ok(w.length);
  const y = abre(3, { rodadas: 2 }); y.zera(); y.zera(); assert.equal(y.S.d.r, 1); y.zera(); y.zera(); assert.equal(y.S.tela, 'fim'); assert.deepEqual(y.ve(0).d.galeria, []);
});
test('cair num título do jogo não dá ponto a ninguém', () => { const x = abre(3); desenha(x); escreve(x); const i = x.S.d.ops.findIndex(o => o.casa); assert.ok(i >= 0); vota(x, () => i); const v = x.ve(0).d; assert.ok(v.casa); assert.deepEqual(v.autores, []); segue(x); assert.ok(Object.values(pontos(x)).every(p => !p)); });
test('sai gente em toda etapa e o jogo não trava', () => {
  for (const etapa of ['desenhar', 'titulo', 'escolher', 'revelar', 'placar']) for (const alvo of ['autor', 'outro', 'faltava']) {
    const x = abre(5, { rodadas: 2 }), tira = id => x.faz(1, 'tirar', { id });
    if (etapa === 'desenhar') { desenha(x, alvo === 'faltava' ? [1, 2, 3, 4] : [1, 2]); tira(alvo === 'faltava' ? 5 : 2); if (alvo === 'faltava') assert.equal(x.S.tela, 'titulo'); }
    else {
      desenha(x); while (x.S.d.obras[x.S.d.n].de === 1) { for (const e of [0, 1, 2, 3, 4, 5, 6]) if (x.S.d.obras[x.S.d.n].de === 1) x.faz(1, 'seguir'); }
      const a = x.S.d.obras[x.S.d.n].de, w = plateia(x), fora = alvo === 'autor' ? a : w.at(-1);
      if (etapa === 'titulo') { if (alvo === 'faltava') escreve(x, w.slice(0, -1)); else escreve(x, w.slice(-1)); tira(fora); if (alvo === 'faltava') assert.equal(x.S.tela, 'escolher'); }
      else {
        escreve(x); const V = certa(x), seq = x.S.d.seq;
        if (etapa === 'escolher') { for (const id of alvo === 'faltava' ? w.slice(0, -1) : w.slice(-1)) x.faz(id, 'votar', { seq, i: V }); tira(fora); if (alvo === 'faltava') assert.equal(x.S.tela, 'revelar'); }
        else { vota(x, id => id === w[0] ? de(x, w.at(-1)) : de(x, w[0])); if (etapa === 'placar') while (x.S.tela !== 'placar') x.faz(1, 'seguir'); assert.equal(x.S.tela, etapa); tira(fora); }
      }
    }
    let i = 0; while (x.S.tela !== 'fim' && i++ < 300) { for (let k = 0; k <= 5; k++) if (!k || vivos(x).includes(k)) JSON.stringify(x.ve(k)); if (x.S.tela === 'desenhar') desenha(x, vivos(x).filter(id => !(id in x.S.d.feitos))); else if (x.S.tela === 'titulo') { const l = plateia(x).filter(id => !(id in x.S.d.resp)); escreve(x, l); } else x.faz(1, 'seguir'); }
    assert.equal(x.S.tela, 'fim', `${etapa} ${alvo}`);
  }
});
test('ação fora de hora, repetida ou estragada', () => {
  const x = abre(4); recusa(() => x.faz(1, 'votar', { seq: 0, i: 0 }), /já acabou/); recusa(() => x.faz(1, 'escrever', { seq: 0, t: 'x' }), /já acabou/); recusa(() => x.faz(1, 'seguinte', {}), /Ainda não/); recusa(() => x.faz(1, 'curtir', { i: 0 }), /já passou/);
  for (const m of [{}, { r: 0 }, { r: 0, x: 'a' }, { r: 0, x: [] }, { r: 0, x: [[99, 1, 2, 3]] }, { r: 0, x: [[0, 0, 1e9, 1]] }, { r: 5, x: D(1) }]) assert.throws(() => x.faz(1, 'entregar', m));
  const f = x.ve(1).d.frase; x.faz(1, 'trocarFrase'); assert.notEqual(x.ve(1).d.frase, f); recusa(() => x.faz(1, 'trocarFrase'), /uma vez/); desenha(x, [1]); recusa(() => x.faz(1, 'entregar', { r: 0, x: D(1) }), /já entregou/); recusa(() => x.faz(1, 'trocarFrase'), /já entregou/);
  desenha(x, [2, 3, 4]); const seq = x.S.d.seq, a = x.S.d.obras[0].de, w = plateia(x); recusa(() => x.faz(a, 'escrever', { seq, t: 'oi gente' }), /é seu/);
  for (const t of [undefined, null, 5, {}, [], '', '   ', '!!!', '😂', '7']) assert.throws(() => x.faz(w[0], 'escrever', { seq, t })); x.faz(w[0], 'escrever', { seq, t: 'z'.repeat(5000) }); assert.equal(x.S.d.resp[w[0]].length, 50); recusa(() => x.faz(w[0], 'escrever', { seq, t: 'outro' }), /já mandou/);
  escreve(x, w.slice(1)); recusa(() => x.faz(a, 'votar', { seq, i: 0 }), /é seu/); for (const i of [undefined, -1, 99, '0', 1.5, null, {}, '__proto__']) assert.throws(() => x.faz(w[0], 'votar', { seq, i }));
  recusa(() => x.faz(w[0], 'votar', { seq, i: de(x, w[0]) }), /seu título/); x.faz(w[0], 'votar', { seq, i: certa(x) }); recusa(() => x.faz(w[0], 'votar', { seq, i: certa(x) }), /já escolheu/);
});
test('estado guardado cabe com folga: 8 desenhos no tamanho máximo', () => {
  const x = abre(8, { rodadas: 3 }), cheio = [Array.from({ length: 1700 }, (_, i) => i < 2 ? [0, 1][i] : i < 4 ? 300 : i % 4 < 2 ? 11 : -11)]; assert.ok(JSON.stringify(cheio).length < MAX && valida(cheio)); let maior = 0;
  while (x.S.tela !== 'fim') { if (x.S.tela === 'desenhar') for (let i = 1; i <= 8; i++) x.faz(i, 'entregar', { r: x.S.d.r, x: cheio }); else x.faz(1, 'seguir'); maior = Math.max(maior, JSON.stringify(x.S).length); } assert.ok(maior < 100000, maior);
});
