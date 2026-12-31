import info from '../../public/jogos/fogos/info.js';
import { exige, mix, ativos, prazo } from '../../nucleo.js';

// S.d: { cores, max: teto de dicas, dicas, erros, baralho: [[cor, número]], mao: { id: [carta] }, ordem: ids, vez, n: número da jogada,
//        soltos: maior número de cada cor, descarte: [[cor, número]], fora: cartas de quem saiu na última volta,
//        finais: null ou quem ainda joga depois que o baralho acabou, reg: jogadas, ult: { id: última jogada dele }, seq, perdeu }
// carta: { id, c, n, sc, sn: já recebeu dica da cor / do número, nc, nn: cores e números que as dicas descartaram }. A mais antiga vem primeiro.
// O id nasce quando a carta é comprada: não diz nada sobre ela, nem se ela já passou por outra mão.
const QUANTAS = [0, 3, 2, 2, 2, 1], ERROS = 3;

function compra(d, id) { const x = d.baralho.pop(); if (x) d.mao[id].push({ id: ++d.seq, c: x[0], n: x[1], sc: false, sn: false, nc: [], nn: [] }); }
const acaba = (S, agora) => { S.d.finais = S.d.finais && []; S.d.vez = null; S.tela = 'fim'; prazo(S, agora, null); };
function abreVez(S, agora, id) { S.d.vez = id; S.d.n++; prazo(S, agora, S.cfg.tempo || null); }
const depois = (d, id) => d.ordem[(d.ordem.indexOf(id) + 1) % d.ordem.length];
function passa(S, agora) {
  const d = S.d, id = d.vez; d.ult[id] = d.n;
  if (d.erros >= ERROS) { d.perdeu = true; return acaba(S, agora); }
  if (d.soltos.every(n => n === 5)) return acaba(S, agora);
  if (d.finais) { d.finais = d.finais.filter(x => x !== id); if (!d.finais.length) return acaba(S, agora); }
  else if (!d.baralho.length) d.finais = [...d.ordem];
  abreVez(S, agora, depois(d, id));
}
const anota = (d, x) => { d.reg.push({ k: d.n, ...x }); if (d.reg.length > 40) d.reg.shift(); };
const bate = (tipo, val) => x => x[tipo] === val;

function fazDica(S, para, tipo, val, agora, auto) {
  const d = S.d, mao = d.mao[para], acha = bate(tipo, val); d.dicas--;
  for (const x of mao) if (acha(x)) x['s' + tipo] = true; else if (!x['n' + tipo].includes(val)) x['n' + tipo].push(val);
  const l = mao.filter(acha);
  anota(d, { o: 'dica', j: d.vez, p: para, tipo, v: val, ids: l.map(x => x.id), pos: l.map(x => mao.indexOf(x) + 1), auto }); passa(S, agora);
}
function tira(d, i) { const [x] = d.mao[d.vez].splice(i, 1); compra(d, d.vez); return x; }
function fazDescarte(S, i, agora, auto) {
  const d = S.d, x = tira(d, i); d.descarte.push([x.c, x.n]); d.dicas++;
  anota(d, { o: 'descarta', j: d.vez, c: x.c, n: x.n, auto }); passa(S, agora);
}
function fazSolta(S, i, agora) {
  const d = S.d, x = tira(d, i), deu = d.soltos[x.c] === x.n - 1; let ganhou = false;
  if (deu) { d.soltos[x.c] = x.n; if (x.n === 5 && d.dicas < d.max) { d.dicas++; ganhou = true; } } else { d.erros++; d.descarte.push([x.c, x.n]); }
  anota(d, { o: 'solta', j: d.vez, c: x.c, n: x.n, deu, ganhou }); passa(S, agora);
}
function minhaVez(S, j, m) {
  exige(S.tela === 'jogo', 'O jogo já passou dessa etapa.'); exige(S.d.vez === j.id, 'Ainda não é a sua vez.');
  // Toque atrasado, dado olhando para a jogada anterior, não vale nesta.
  exige(m.k === S.d.n, 'A mesa mudou. Olhe de novo antes de jogar.');
}
function carta(S, j, m) { minhaVez(S, j, m); const i = S.d.mao[j.id].findIndex(x => x.id === m.c); exige(i >= 0, 'Essa carta não está na sua mão.'); return i; }

export default {
  info,
  comeca(S, agora) {
    const ordem = mix(ativos(S).map(j => j.id)), cores = S.cfg.nivel === 'seis' ? 6 : 5, max = S.cfg.nivel === 'iniciante' ? 10 : 8, baralho = [];
    for (let c = 0; c < cores; c++) for (let n = 1; n <= 5; n++) for (let q = 0; q < QUANTAS[n]; q++) baralho.push([c, n]);
    const d = S.d = { cores, max, dicas: max, erros: 0, baralho: mix(baralho), mao: {}, ordem, vez: ordem[0], n: 0, soltos: Array(cores).fill(0), descarte: [], fora: [], finais: null, reg: [], ult: {}, seq: 0, perdeu: false };
    for (const id of ordem) { d.mao[id] = []; d.ult[id] = 0; }
    for (let q = ordem.length > 3 ? 4 : 5; q > 0; q--) for (const id of ordem) compra(d, id);
    S.tela = 'combinado'; prazo(S, agora, null);
  },
  acoes: {
    valendo(S, j, m, agora) { exige(S.tela === 'combinado', 'O jogo já passou dessa etapa.'); S.tela = 'jogo'; abreVez(S, agora, S.d.vez); },
    dica(S, j, m, agora) {
      minhaVez(S, j, m); const d = S.d; exige(d.dicas > 0, 'Acabaram as dicas. Descarte uma carta para recuperar uma.');
      exige(Number.isInteger(m.para) && m.para !== j.id && d.ordem.includes(m.para), 'Escolha outra pessoa.');
      exige(m.tipo === 'c' ? Number.isInteger(m.v) && m.v >= 0 && m.v < d.cores : m.tipo === 'n' && Number.isInteger(m.v) && m.v >= 1 && m.v <= 5, 'Escolha uma cor ou um número.');
      exige(d.mao[m.para].some(bate(m.tipo, m.v)), 'A dica precisa apontar pelo menos uma carta.'); fazDica(S, m.para, m.tipo, m.v, agora);
    },
    soltar(S, j, m, agora) { fazSolta(S, carta(S, j, m), agora); },
    descartar(S, j, m, agora) { const i = carta(S, j, m); exige(S.d.dicas < S.d.max, 'As dicas estão completas. Dê uma dica ou solte uma carta.'); fazDescarte(S, i, agora); },
  },
  segue(S, agora) {
    const d = S.d; if (S.tela === 'combinado') { S.tela = 'jogo'; return abreVez(S, agora, d.vez); }
    if (S.tela !== 'jogo') return;
    // Sai a mais antiga que ninguém apontou. Se todas já foram apontadas, a mais antiga que o grupo não sabe ser um 5, que é único.
    const mao = d.mao[d.vez], i = mao.findIndex(x => !x.sc && !x.sn), j = mao.findIndex(x => !(x.sn && x.n === 5));
    if (d.dicas < d.max) return fazDescarte(S, i >= 0 ? i : Math.max(0, j), agora, true);
    // Com as dicas completas não se descarta: sai uma dica sobre a carta mais antiga de quem joga depois.
    const p = depois(d, d.vez); fazDica(S, p, 'n', d.mao[p][0].n, agora, true);
  },
  saiu(S, j, agora) {
    const d = S.d, cartas = (d.mao[j.id] ?? []).map(x => [x.c, x.n]), era = d.vez === j.id, prox = depois(d, j.id);
    delete d.mao[j.id]; delete d.ult[j.id]; d.ordem = d.ordem.filter(id => id !== j.id);
    // As cartas voltam ao baralho. Na última volta não há mais compra: elas só saem do jogo.
    if (d.finais) { d.fora.push(...cartas); d.finais = d.finais.filter(id => id !== j.id); } else d.baralho = mix([...d.baralho, ...cartas]);
    anota(d, { o: 'saiu', nome: j.nome, volta: !d.finais });
    if (d.finais && !d.finais.length) return acaba(S, agora);
    if (era) { if (S.tela === 'jogo') abreVez(S, agora, prox); else d.vez = prox; }
  },
  visao(S, j) {
    const d = S.d, eu = j && d.mao[j.id] ? j.id : null;
    const v = { cores: d.cores, max: d.max, dicas: d.dicas, erros: d.erros, tetoErros: ERROS, soltos: d.soltos, descarte: d.descarte, baralho: d.baralho.length, ordem: d.ordem, vez: d.vez, k: d.n, finais: d.finais, pontos: d.soltos.reduce((a, b) => a + b, 0), reg: d.reg.slice(-10), perdeu: d.perdeu };
    if (S.tela !== 'jogo' || !eu) return v; // telão e quem assiste: a mão de ninguém
    // Das próprias cartas vai só o que as dicas já disseram, inclusive por eliminação.
    v.minha = d.mao[eu].map(x => ({ id: x.id, c: x.sc || x.nc.length === d.cores - 1 ? x.c : null, n: x.sn || x.nn.length === 4 ? x.n : null, nc: x.nc, nn: x.nn }));
    const i = d.ordem.indexOf(eu); // na ordem em que jogam depois de mim
    v.maos = [...d.ordem.slice(i + 1), ...d.ordem.slice(0, i)].map(id => ({ id, l: d.mao[id].map(x => ({ id: x.id, c: x.c, n: x.n, sc: x.sc || x.nc.length === d.cores - 1, sn: x.sn || x.nn.length === 4 })) }));
    v.recebidas = d.reg.filter(x => x.o === 'dica' && x.p === eu && x.k > d.ult[eu]);
    return v;
  },
};
