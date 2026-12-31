import info from '../../public/jogos/racha/info.js';
import { ativos, exige, mix, normal, pessoa, prazo, sorteiaPacotes, texto } from '../../nucleo.js';
import { PACOTES, PORTAS } from './conteudo.js';

export const MAX = 60, ESCREVER = 75, VOTAR = 30, PLACAR = 20, ABRIR = 50;
// S.d = { volta, voltas, passo, q, vez, leitor, fila, itens: [{ q, frase, sug, autor, t, auto, votos: {id: bool}, res }],
//   porta: { a, sug }, resp: {id: texto}, portas: [{ k, t, ids, auto, votos: {id: bool}, res }], contra: {id: vezes no lado menor}, melhor }
// Voto true é "sim" (nas portas, "fico com a 2"). res = { sim, nao, pontos }.
const ids = S => ativos(S).map(j => j.id);
const atual = S => S.d.itens[S.d.vez];
const vai = (S, agora, tela, seg) => { S.tela = tela; S.d.passo++; prazo(S, agora, seg); };
// Com pouca gente, mais dilemas por pessoa; com a mesa cheia, um só, para caber em 20 minutos.
export const voltas = (cfg, n) => cfg.vezes > 0 ? cfg.vezes : n === 3 ? 3 : n <= 6 ? 2 : 1;
// O lado menor comparado com o melhor racha possível: 3 a 2 com cinco votos vale o mesmo que 2 a 2 com quatro.
export const pontos = (a, b) => a + b < 2 ? 0 : Math.round(100 * Math.min(a, b) / Math.floor((a + b) / 2));
const limpa = v => typeof v === 'string' ? texto(v, MAX).replace(/[\s.,;:]+$/, '') : '';

// Quando os pacotes ligados não dão para a partida, o geral completa.
function dilemas(S, n) {
  const on = (S.cfg.pacotes ?? ['geral']).filter(p => PACOTES[p]);
  const cabe = on.reduce((s, p) => s + PACOTES[p].length, 0) >= ids(S).length * S.d.voltas;
  return sorteiaPacotes(S, 'racha', PACOTES, cabe ? on : [...on, 'geral'], n);
}
function abreVolta(S, agora) {
  const d = S.d, roda = mix(ids(S)), l = dilemas(S, roda.length);
  d.volta++; d.vez = -1;
  d.itens = roda.map((autor, i) => ({ q: ++d.q, frase: l[i].frase, sug: mix(l[i].sug), autor, t: null, auto: false, votos: {}, res: null }));
  vai(S, agora, 'escrever', ESCREVER);
}
function fechaEscrita(S, agora) {
  // Quem não escreveu joga com uma ideia pronta.
  for (const i of S.d.itens) if (i.t == null) { i.t = i.sug[0]; i.auto = true; }
  proximo(S, agora);
}
// Quem lê roda entre todos, sem olhar de quem é o dilema: a escolha não entrega o autor.
function leitor(S) {
  const d = S.d, vivos = ids(S); d.fila = d.fila.filter(id => vivos.includes(id));
  if (!d.fila.length) { d.fila = mix(vivos); if (d.fila[0] === d.leitor) d.fila.push(d.fila.shift()); }
  d.leitor = d.fila.shift();
}
function proximo(S, agora) {
  S.d.vez++;
  if (!atual(S)) return vai(S, agora, 'placar', PLACAR);
  leitor(S); vai(S, agora, 'votar', VOTAR);
}
const votam = (S, i) => ids(S).filter(id => id !== i.autor);
const votaram = (S, i) => votam(S, i).every(id => i.votos[id] != null);
function apura(S, votos, autores, peso) {
  const de = v => Object.keys(votos).filter(id => votos[id] === v).map(Number), sim = de(true), nao = de(false), p = pontos(sim.length, nao.length) * peso;
  for (const id of autores) { const j = pessoa(S, id); if (j) j.pontos += p; }
  if (sim.length !== nao.length) for (const id of sim.length < nao.length ? sim : nao) S.d.contra[id] = (S.d.contra[id] ?? 0) + 1;
  return { sim, nao, pontos: p };
}
function revela(S, agora) {
  const d = S.d, i = atual(S); i.res = apura(S, i.votos, [i.autor], 1);
  // No empate de pontos fica o que teve mais votos e, depois, o mais recente.
  const n = i.res.sim.length + i.res.nao.length;
  if (i.res.pontos && (!d.melhor || i.res.pontos > d.melhor.pontos || i.res.pontos === d.melhor.pontos && n >= d.melhor.n)) d.melhor = { frase: i.frase, t: i.t, autor: i.autor, pontos: i.res.pontos, n, sim: i.res.sim.length, nao: i.res.nao.length };
  vai(S, agora, 'racha', S.cfg.papo || null);
}

function abrePorta(S, agora) {
  const d = S.d, on = (S.cfg.pacotes ?? ['geral']).filter(p => PORTAS[p]);
  [d.porta] = sorteiaPacotes(S, 'racha-portas', PORTAS, on, 1); d.resp = {}; d.portas = [];
  vai(S, agora, 'porta', ESCREVER);
}
const escreveramPorta = S => ids(S).every(id => S.d.resp[id] != null);
function fechaPorta(S, agora) {
  const d = S.d, l = [], poe = (id, t, auto) => { const igual = l.find(p => (normal(p.t) || p.t) === (normal(t) || t)); if (igual) igual.ids.push(id); else l.push({ t, ids: [id], auto, votos: {}, res: null }); };
  for (const id of ids(S)) if (d.resp[id] != null) poe(id, d.resp[id], false);
  // Quem não escreveu fica com uma ideia que ninguém usou. Se acabarem, divide uma delas.
  for (const id of ids(S)) if (d.resp[id] == null) poe(id, d.porta.sug.find(s => !l.some(p => normal(p.t) === normal(s))) ?? d.porta.sug[id % d.porta.sug.length], true);
  d.portas = mix(l).map((p, k) => ({ k, ...p }));
  if (escolheram(S)) return abre(S, agora);
  vai(S, agora, 'portas', 20 + 7 * d.portas.length);
}
const minhas = (S, id) => S.d.portas.filter(p => !p.ids.includes(id));
const escolheu = (S, id) => minhas(S, id).every(p => p.votos[id] != null);
const escolheram = S => ids(S).every(id => escolheu(S, id));
function abre(S, agora) {
  for (const p of S.d.portas) p.res = apura(S, p.votos, p.ids, 2);
  vai(S, agora, 'abre', ABRIR);
}

export default {
  info,
  comeca(S, agora) {
    S.d = { volta: 0, voltas: voltas(S.cfg, ids(S).length), passo: 0, q: 0, vez: -1, leitor: null, fila: [], itens: [], porta: null, resp: {}, portas: [], contra: {}, melhor: null };
    abreVolta(S, agora);
  },
  acoes: {
    completar(S, j, m, agora) {
      exige(S.tela === 'escrever', 'O tempo de escrever acabou.');
      const i = S.d.itens.find(x => x.autor === j.id); exige(i && Number(m.q) === i.q, 'Esse dilema não é seu.');
      exige(i.t == null, 'Você já mandou o seu.');
      const t = limpa(m.t); exige(t, 'Escreva o que falta na frase.');
      i.t = t; if (S.d.itens.every(x => x.t != null)) fechaEscrita(S, agora);
    },
    votar(S, j, m, agora) {
      exige(S.tela === 'votar' && m.passo === S.d.passo, 'Essa votação já acabou.');
      const i = atual(S); exige(i.autor !== j.id, 'Este dilema é seu: quem vota são os outros.');
      exige(i.votos[j.id] == null, 'Você já votou.'); exige(typeof m.v === 'boolean', 'Escolha sim ou não.');
      i.votos[j.id] = m.v; if (votaram(S, i)) revela(S, agora);
    },
    inventar(S, j, m, agora) {
      exige(S.tela === 'porta', 'O tempo de escrever acabou.'); exige(S.d.resp[j.id] == null, 'Você já mandou a sua.');
      const t = limpa(m.t); exige(t, 'Escreva o que tem atrás da porta 2.');
      exige(normal(t) !== normal(S.d.porta.a), 'Essa é a porta 1. Invente outra coisa.');
      S.d.resp[j.id] = t; if (escreveramPorta(S)) fechaPorta(S, agora);
    },
    abrir(S, j, m, agora) {
      exige(S.tela === 'portas', 'Essa votação já acabou.');
      const p = S.d.portas.find(x => x.k === m.k); exige(p, 'Escolha uma das portas.'); exige(!p.ids.includes(j.id), 'Não vale votar na sua.');
      exige(p.votos[j.id] == null, 'Você já escolheu nesta.'); exige(typeof m.v === 'boolean', 'Escolha a porta 1 ou a 2.');
      p.votos[j.id] = m.v; if (escolheram(S)) abre(S, agora);
    },
    continuar(S, j, m, agora) {
      exige(['racha', 'placar', 'abre'].includes(S.tela) && m.passo === S.d.passo, 'O jogo já seguiu.');
      segue(S, agora);
    },
  },
  segue,
  saiu(S, j, agora) {
    const d = S.d, t = S.tela; delete d.contra[j.id];
    if (t === 'escrever') {
      d.itens = d.itens.filter(i => i.autor !== j.id);
      if (d.itens.every(i => i.t != null)) fechaEscrita(S, agora);
    } else if (['votar', 'racha'].includes(t)) {
      // O dilema que está na mesa continua; os próximos de quem saiu não aparecem.
      d.itens = d.itens.filter((i, k) => k <= d.vez || i.autor !== j.id);
      if (t !== 'votar') return;
      const i = atual(S); delete i.votos[j.id]; if (d.leitor === j.id) leitor(S);
      if (votaram(S, i)) revela(S, agora);
    } else if (t === 'porta') { delete d.resp[j.id]; if (escreveramPorta(S)) fechaPorta(S, agora); }
    else if (t === 'portas') {
      for (const p of d.portas) { p.ids = p.ids.filter(id => id !== j.id); delete p.votos[j.id]; }
      d.portas = d.portas.filter(p => p.ids.length); if (escolheram(S)) abre(S, agora);
    }
  },
  visao(S, j) {
    const d = S.d, id = j?.id, r = { volta: d.volta, voltas: d.voltas, passo: d.passo }, i = atual(S);
    if (S.tela === 'escrever') {
      r.jogam = ids(S); r.prontos = d.itens.filter(x => x.t != null).map(x => x.autor);
      const m = j && d.itens.find(x => x.autor === id); if (m) r.minha = { q: m.q, frase: m.frase, sug: m.sug, t: m.t };
    } else if (S.tela === 'votar') {
      const p = votam(S, i);
      // Só o número de quem votou: a lista de quem vota entregaria o autor.
      Object.assign(r, { n: d.vez + 1, de: d.itens.length, frase: i.frase, t: i.t, leitor: d.leitor, votam: p.length, votaram: p.filter(x => i.votos[x] != null).length });
      if (j) { r.meu = i.autor === id; r.voto = i.votos[id] ?? null; }
    } else if (S.tela === 'racha') Object.assign(r, { n: d.vez + 1, de: d.itens.length, frase: i.frase, t: i.t, autor: i.autor, auto: i.auto, res: i.res });
    else if (S.tela === 'porta') {
      Object.assign(r, { a: d.porta.a, jogam: ids(S), prontos: ids(S).filter(x => d.resp[x] != null) });
      // Cada pessoa começa por uma ideia diferente.
      if (j) { const s = d.porta.sug, k = ids(S).indexOf(id) % s.length; r.sug = [...s.slice(k), ...s.slice(0, k)]; r.minha = d.resp[id] ?? null; }
    } else if (S.tela === 'portas') {
      Object.assign(r, { a: d.porta.a, portas: d.portas.map(p => ({ k: p.k, t: p.t })), jogam: ids(S), prontos: ids(S).filter(x => escolheu(S, x)) });
      if (j) { const l = minhas(S, id); r.falta = l.filter(p => p.votos[id] == null).map(p => p.k); r.total = l.length; }
    } else if (S.tela === 'abre') Object.assign(r, { a: d.porta.a, portas: d.portas.map(p => ({ t: p.t, ids: p.ids, auto: p.auto, res: p.res })) });
    else if (S.tela === 'fim') {
      const c = Object.entries(d.contra), top = Math.max(0, ...c.map(x => x[1]));
      r.melhor = d.melhor; r.contra = top > 1 ? { vezes: top, ids: c.filter(x => x[1] === top).map(x => +x[0]) } : null;
    }
    return r;
  },
};
function segue(S, agora) {
  const d = S.d;
  if (S.tela === 'escrever') fechaEscrita(S, agora);
  else if (S.tela === 'votar') revela(S, agora);
  else if (S.tela === 'racha') proximo(S, agora);
  else if (S.tela === 'placar') d.volta < d.voltas ? abreVolta(S, agora) : abrePorta(S, agora);
  else if (S.tela === 'porta') fechaPorta(S, agora);
  else if (S.tela === 'portas') abre(S, agora);
  else if (S.tela === 'abre') vai(S, agora, 'fim', null);
}
