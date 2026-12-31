import info from '../../public/jogos/jobjob/info.js';
import { ativos, exige, mix, pessoa, prazo, sorteia, sorteiaPacotes, texto } from '../../nucleo.js';
import { ENTREVISTA, GELO, PRONTAS } from './conteudo.js';
import { LIGACAO, forte, junta, palavras } from './palavras.js';

export const LETRAS = 90, PECAS = 18, COMPRIDA = 130, GELAR = 45, MONTAR = 85, VOTAR = 30, REVELAR = 22, PLACAR = 25;
// Material de cada pessoa: pelo menos 4 tiras e 22 palavras que não são de ligação, em até 7 tiras.
export const TIRAS = 4, FORTES = 22, TETO = 7;
// S.d = { p: partida, r: rodada, rodadas, passo, q: contador, nomes,
//   gelo: { id: [{ q, p: pergunta, t: resposta ou null }] }, banco: [{ de, pal, r, deu: ids que já receberam }],
//   mat: { id: [{ de: id ou 0 (arquivo do RH), pal }] },
//   duelos: [{ q, p: pergunta, autores, resp: { id: [{ t, de, l }] }, lados: [{ k, de, pal }], votos: { id: k }, res }], vez,
//   cedeu: { id: palavras aproveitadas pelos outros }, melhor }
const ids = S => ativos(S).map(j => j.id);
const atual = S => S.d.duelos[S.d.vez];
const vai = (S, agora, tela, seg) => { S.tela = tela; S.d.passo++; prazo(S, agora, seg); };
const peso = d => d.r === d.rodadas ? 2 : 1;

function quebraGelo(S, agora) {
  const d = S.d, l = ids(S), cada = l.length < 5 ? 3 : 2, p = sorteiaPacotes(S, 'jobjob-gelo', GELO, S.cfg.pacotes, l.length * cada);
  d.r++; d.duelos = []; d.mat = {}; d.vez = -1;
  d.gelo = Object.fromEntries(l.map((id, i) => [id, p.slice(i * cada, (i + 1) * cada).map(t => ({ q: ++d.q, p: t, t: null }))]));
  vai(S, agora, 'gelo', Math.round(GELAR * cada * S.cfg.ritmo));
}
const gelaram = S => ids(S).every(id => (S.d.gelo[id] ?? []).every(g => g.t != null));

function abreEntrevista(S, agora) {
  const d = S.d, roda = mix(ids(S)), n = roda.length;
  for (const [id, l] of Object.entries(d.gelo)) for (const g of l) if (g.t != null) d.banco.push({ de: +id, pal: palavras(g.t), r: d.r, deu: [] });
  d.gelo = {};
  // Três: todos na mesma pergunta, duas vezes. Até seis: um anel, cada pessoa contra dois vizinhos. Mais gente: pares, com um trio se sobrar.
  let grupos;
  if (n === 3) grupos = [[...roda], [...roda]];
  else if (n <= 6) grupos = roda.map((id, i) => [id, roda[(i + 1) % n]]);
  else { grupos = []; for (let i = 0; i + 1 < n; i += 2) grupos.push([roda[i], roda[i + 1]]); if (n % 2) grupos.at(-1).push(roda[n - 1]); }
  const p = sorteiaPacotes(S, 'jobjob-entrevista', ENTREVISTA, S.cfg.pacotes, grupos.length);
  d.duelos = mix(grupos.map((autores, i) => ({ q: ++d.q, p: p[i], autores, resp: {}, lados: null, votos: {}, res: null })));
  for (const id of roda) d.mat[id] = material(S, id);
  vai(S, agora, 'montar', Math.round((MONTAR + (n <= 6 ? 50 : 0)) * S.cfg.ritmo));
}
// Ninguém recebe a própria frase. Primeiro as desta rodada, de gente diferente, começando pelas que saíram menos; faltando, o arquivo do RH completa.
function material(S, id) {
  const d = S.d, l = [], fortes = () => l.reduce((s, x) => s + x.pal.filter(forte).length, 0), chega = () => l.length >= TIRAS && fortes() >= FORTES;
  const livres = mix(d.banco.filter(b => b.de !== id && !b.deu.includes(id) && b.pal.length));
  const vezes = b => l.filter(x => x.de === b.de).length;
  while (livres.length && l.length < TETO && !chega()) {
    livres.sort((a, b) => b.r - a.r || vezes(a) - vezes(b) || a.deu.length - b.deu.length);
    const b = livres.shift(); b.deu.push(id); l.push({ de: b.de, pal: b.pal });
  }
  while (!chega() && l.length < TETO + 2) l.push({ de: 0, pal: palavras(sorteia(S, 'jobjob-prontas', PRONTAS, 1)[0]) });
  return mix(l);
}
const falta = (d, id) => d.duelos.filter(f => f.autores.includes(id) && !f.resp[id]);
const montaram = S => ids(S).every(id => !falta(S.d, id).length);

function abreVotacao(S, agora) {
  const d = S.d; d.mat = {};
  for (const f of d.duelos) f.lados = mix(f.autores.filter(id => f.resp[id])).map((id, k) => ({ k, de: id, pal: f.resp[id] }));
  proxima(S, agora);
}
// Quem não tem resposta na disputa vota. Com três pessoas todos estão no páreo: cada um vota numa que não é a sua.
const podem = (S, f) => { const fora = ids(S).filter(id => !f.lados.some(l => l.de === id)); return fora.length > 1 || f.lados.length < 3 ? fora : ids(S); };
const votaram = (S, f) => podem(S, f).every(id => f.votos[id] != null);
function proxima(S, agora) {
  const d = S.d;
  do d.vez++; while (atual(S) && !atual(S).lados.length);
  const f = atual(S);
  if (!f) return d.r >= d.rodadas ? acaba(S, agora) : vai(S, agora, 'placar', PLACAR);
  if (f.lados.length < 2 || !podem(S, f).length) return revela(S, agora);
  vai(S, agora, 'votar', VOTAR + 5 * (f.lados.length - 2));
}
function revela(S, agora) {
  const d = S.d, f = atual(S), votos = Object.entries(f.votos).map(([id, k]) => [+id, k]);
  f.res = f.lados.map(l => {
    const seus = votos.filter(v => v[1] === l.k).map(v => v[0]);
    const pontos = Math.round(peso(d) * (f.lados.length < 2 ? 100 : votos.length ? 100 * seus.length / votos.length : 0));
    const j = pessoa(S, l.de); if (j) j.pontos += pontos;
    for (const p of l.pal) if (p.de) d.cedeu[p.de] = (d.cedeu[p.de] ?? 0) + 1;
    const parte = votos.length ? seus.length / votos.length : 0;
    if (f.lados.length > 1 && seus.length && (!d.melhor || parte > d.melhor.parte || parte === d.melhor.parte && seus.length > d.melhor.votos)) d.melhor = { p: f.p, pal: l.pal, de: l.de, votos: seus.length, parte };
    return { ...l, votos: seus, pontos };
  });
  vai(S, agora, 'revelar', REVELAR);
}
function acaba(S, agora) {
  const d = S.d, n = Math.max(0, ...Object.values(d.cedeu));
  S.d = { nomes: d.nomes, melhor: d.melhor, cedeu: n ? { n, de: Object.keys(d.cedeu).filter(id => d.cedeu[id] === n).map(Number) } : null };
  S.tela = 'fim'; prazo(S, agora, null);
}
function segue(S, agora) {
  if (S.tela === 'gelo') abreEntrevista(S, agora);
  else if (S.tela === 'montar') abreVotacao(S, agora);
  else if (S.tela === 'votar') revela(S, agora);
  else if (S.tela === 'revelar') proxima(S, agora);
  else if (S.tela === 'placar') quebraGelo(S, agora);
}
// Cada peça é [tira, palavra] ou [-1, palavra de ligação]. O texto sai do material guardado aqui, nunca do que o celular mandou.
function confereFrase(mat, l) {
  exige(Array.isArray(l) && l.length && l.length <= PECAS, `Use de 1 a ${PECAS} palavras.`);
  const ja = new Set(), r = l.map(x => {
    exige(Array.isArray(x) && x.length === 2 && x.every(Number.isInteger), 'Essa palavra não é do seu material.');
    const [a, b] = x, t = a === -1 ? LIGACAO[b] : mat[a]?.pal[b]; exige(t, 'Essa palavra não é do seu material.');
    if (a === -1) return { t, de: 0, l: 1 };
    exige(!ja.has(a + '.' + b), 'Cada recorte só pode ser usado uma vez.'); ja.add(a + '.' + b);
    return { t, de: mat[a].de, l: 0 };
  });
  exige(ja.size, 'Use pelo menos uma palavra recortada.'); exige(junta(r.map(p => p.t)).length <= COMPRIDA, 'Ficou comprida demais. Tire alguma palavra.');
  return r;
}
// Antes da revelação vai só o texto: a origem das palavras e o autor ficam aqui.
const publico = pal => pal.map(p => ({ t: p.t, l: p.l }));

export default {
  info,
  comeca(S, agora) {
    S.d = { p: agora, r: 0, rodadas: S.cfg.rodadas, passo: 0, q: 0, nomes: Object.fromEntries(ativos(S).map(j => [j.id, j.nome])), gelo: {}, banco: [], mat: {}, duelos: [], vez: -1, cedeu: {}, melhor: null };
    quebraGelo(S, agora);
  },
  acoes: {
    responder(S, j, m, agora) {
      exige(S.tela === 'gelo', 'O quebra-gelo acabou.');
      const g = S.d.gelo[j.id]?.find(x => x.q === Number(m.q)); exige(g, 'Essa pergunta não é sua.'); exige(g.t == null, 'Você já respondeu a essa.');
      const t = typeof m.t === 'string' ? texto(m.t, LETRAS) : '', n = palavras(t).length;
      // Pelo relógio vale o que houver.
      exige(n >= (m.auto === true ? 1 : 3), 'Escreva uma frase inteira, com pelo menos três palavras.');
      g.t = t; if (gelaram(S)) abreEntrevista(S, agora);
    },
    montar(S, j, m, agora) {
      exige(S.tela === 'montar', 'O tempo de montar acabou.');
      const f = S.d.duelos.find(x => x.q === m.q && x.autores.includes(j.id)); exige(f, 'Essa pergunta não é sua.'); exige(!f.resp[j.id], 'Você já entregou essa.');
      f.resp[j.id] = confereFrase(S.d.mat[j.id], m.l); if (montaram(S)) abreVotacao(S, agora);
    },
    votar(S, j, m, agora) {
      exige(S.tela === 'votar' && m.passo === S.d.passo, 'Essa votação já acabou.');
      const f = atual(S), l = f.lados.find(x => x.k === m.k); exige(podem(S, f).includes(j.id), 'Esta entrevista é sua: quem vota são os outros.');
      exige(f.votos[j.id] == null, 'Você já votou.'); exige(l, 'Escolha uma das respostas.'); exige(l.de !== j.id, 'Não vale votar na sua.');
      f.votos[j.id] = l.k; if (votaram(S, f)) revela(S, agora);
    },
    continuar(S, j, m, agora) { exige(['revelar', 'placar'].includes(S.tela) && m.passo === S.d.passo, 'O jogo já seguiu.'); segue(S, agora); },
  },
  segue,
  saiu(S, j, agora) {
    // As frases que a pessoa já escreveu continuam valendo como recorte dos outros.
    const d = S.d;
    if (S.tela === 'gelo') { const l = d.gelo[j.id]; if (l && !l.some(g => g.t != null)) delete d.gelo[j.id]; if (gelaram(S)) abreEntrevista(S, agora); return; }
    delete d.mat[j.id];
    for (const f of d.duelos.slice(S.tela === 'montar' ? 0 : S.tela === 'votar' ? d.vez : d.vez + 1)) {
      f.autores = f.autores.filter(id => id !== j.id); delete f.resp[j.id]; delete f.votos[j.id];
      if (!f.lados) continue;
      f.lados = f.lados.filter(l => l.de !== j.id);
      for (const [id, k] of Object.entries(f.votos)) if (!f.lados.some(l => l.k === k)) delete f.votos[id];
    }
    if (S.tela === 'montar') { if (montaram(S)) abreVotacao(S, agora); }
    else if (S.tela === 'votar') { const f = atual(S); if (!f.lados.length) proxima(S, agora); else if (f.lados.length < 2 || votaram(S, f)) revela(S, agora); }
  },
  visao(S, j) {
    const d = S.d, id = j?.id; if (S.tela === 'fim') return d;
    const f = atual(S), v = { p: d.p, r: d.r, rodadas: d.rodadas, passo: d.passo, vale: 100 * peso(d) };
    if (S.tela === 'gelo') {
      v.jogam = ids(S); v.prontos = v.jogam.filter(x => (d.gelo[x] ?? []).every(g => g.t != null));
      if (j) v.minhas = d.gelo[id] ?? [];
    } else if (S.tela === 'montar') {
      v.jogam = ids(S); v.prontos = v.jogam.filter(x => !falta(d, x).length);
      if (j) { v.minhas = d.duelos.filter(x => x.autores.includes(id)).map(x => ({ q: x.q, p: x.p, pal: x.resp[id] ? publico(x.resp[id]) : null })); if (falta(d, id).length) { v.tiras = d.mat[id].map(x => x.pal); v.ligacao = LIGACAO; } }
    } else if (S.tela === 'votar') {
      const quem = podem(S, f), todos = quem.length === ids(S).length;
      Object.assign(v, { n: d.vez + 1, de: d.duelos.length, perg: f.p, lados: f.lados.map(l => ({ k: l.k, pal: publico(l.pal) })), podem: quem.length, votaram: quem.filter(x => f.votos[x] != null).length });
      // Dizer quem vota entregaria os autores: vai só o número, a não ser que votem todos.
      if (todos) { v.jogam = quem; v.prontos = quem.filter(x => f.votos[x] != null); }
      if (j) { v.voto = f.votos[id] ?? null; v.meu = f.lados.find(l => l.de === id)?.k ?? null; v.posso = quem.includes(id); }
    } else if (S.tela === 'revelar') Object.assign(v, { n: d.vez + 1, de: d.duelos.length, ultima: !d.duelos.slice(d.vez + 1).some(x => x.lados.length), perg: f.p, res: f.res, nomes: d.nomes, faltou: f.autores.filter(x => !f.resp[x]) });
    return v;
  },
};
