import info from '../../public/jogos/finge/info.js';
import { CONTA, GESTO, LER, TIPOS } from '../../public/jogos/finge/tipos.js';
import { PACOTES } from './conteudo.js';
import { ativos, exige, mix, prazo, sorteiaPacotes } from '../../nucleo.js';
const ids = S => ativos(S).map(j => j.id);
// Votos para pegar: todos os outros até 5 pessoas; acima disso, três quartos deles, senão a mesa grande nunca pega.
export const precisa = n => n <= 5 ? n - 1 : Math.ceil((n - 1) * .75);
const candidatos = (S, id) => ids(S).filter(x => x !== id && !S.d.livres.includes(x));
const faltam = S => ids(S).filter(id => !S.d.votos[id] && candidatos(S, id).length);

// Começa pelos gestos de sim ou não, em que é fácil fingir, e aperta depois. Só repete tipo se não houver outro ligado.
function sequencia(S, n) {
  const on = Object.keys(TIPOS).filter(t => S.cfg.gestos.includes(t)), facil = mix(on.filter(t => t === 'mao' || t === 'cabeca')), resto = mix(on.filter(t => !facil.includes(t)));
  const l = [...facil.slice(0, 1), ...resto, ...facil.slice(1)]; return Array.from({ length: n }, (_, i) => l[i % l.length]);
}
function disfarce(S, agora, r, aviso = null) {
  const g = ids(S), max = g.length === 3 ? 2 : 3;
  // O sorteio é livre, e a mesma pessoa pode sair de novo: "não repete" entregaria um inocente.
  S.d = { r, n: S.d?.n ?? 0, o: 0, max, finge: mix(g)[0], tipos: sequencia(S, max), livres: [], certos: {}, votos: {}, acusado: null, pego: false, acabou: false, ganhos: {}, aviso };
  if (r === 1 || aviso) { S.tela = 'roda'; prazo(S, agora, null); } else ordem(S, agora);
}
function ordem(S, agora) {
  const d = S.d; d.o++; d.n++; d.tipo = d.tipos[d.o - 1]; d.votos = {}; d.acusado = null; d.aviso = null;
  [d.texto] = sorteiaPacotes(S, 'finge-' + d.tipo, Object.fromEntries(Object.entries(PACOTES).map(([p, t]) => [p, t[d.tipo]])), S.cfg.pacotes, 1);
  // Tempo fixo para ler, sem botão de "já li": a pressa ou a demora de quem finge não aparece para ninguém.
  S.tela = 'ler'; prazo(S, agora, LER);
}
function votar(S, agora) { S.tela = 'votar'; prazo(S, agora, S.cfg.tempo); }
function apura(S, agora) {
  const d = S.d, g = ids(S), soma = {}; for (const em of Object.values(d.votos)) soma[em] = (soma[em] ?? 0) + 1;
  d.precisa = precisa(g.length); d.acusado = g.find(id => soma[id] >= d.precisa) ?? null; d.pego = d.acusado === d.finge;
  for (const id of g) if (id !== d.finge && d.votos[id] === d.finge) d.certos[id] = (d.certos[id] ?? 0) + 1;
  if (d.acusado && !d.pego) d.livres.push(d.acusado);
   // Com só dois suspeitos, o inocente dos dois já sabe quem é: errar até aí é deixar escapar.
  d.acabou = d.pego || d.o >= d.max || g.length - d.livres.length <= 2;
  // Os pontos só entram quando o disfarce acaba: antes disso, o placar entregaria quem finge.
  if (d.acabou) {
    for (const id of g) d.ganhos[id] = id === d.finge ? (d.pego ? d.o - 1 : d.o + 3) : (d.certos[id] ?? 0) + (d.pego && d.votos[id] === d.finge ? 1 : 0);
    for (const j of ativos(S)) j.pontos += d.ganhos[j.id];
  }
  S.tela = 'resultado'; prazo(S, agora, null);
}
function segue(S, agora) {
  const d = S.d;
  if (S.tela === 'roda') ordem(S, agora);
  else if (S.tela === 'ler') { S.tela = 'agir'; prazo(S, agora, CONTA + GESTO); }
  else if (S.tela === 'agir') votar(S, agora);
  else if (S.tela === 'votar') apura(S, agora);
  else if (S.tela === 'resultado') {
    if (!d.acabou) ordem(S, agora); else if (d.r < S.cfg.rodadas) disfarce(S, agora, d.r + 1); else { S.tela = 'fim'; prazo(S, agora, null); }
  }
}

export default {
  info, segue,
  comeca(S, agora) { S.d = null; disfarce(S, agora, 1); },
  acoes: {
    // m.n é a ordem que a pessoa via: dois toques ao mesmo tempo não pulam uma.
    continuar(S, j, m, agora) { exige(['roda', 'resultado'].includes(S.tela), 'Espere todos terminarem.'); if (m.n === S.d.n) segue(S, agora); },
    votar(S, j, m, agora) {
      exige(S.tela === 'votar', 'Agora não é hora de votar.'); exige(!S.d.votos[j.id], 'Você já votou.');
      const em = typeof m.em === 'string' || typeof m.em === 'number' ? Number(m.em) : NaN; exige(em !== j.id, 'Não vale votar em você.');
      exige(candidatos(S, j.id).includes(em), 'Escolha uma pessoa da lista.');
      S.d.votos[j.id] = em; if (!faltam(S).length) apura(S, agora);
    },
  },
  saiu(S, j, agora) {
    const d = S.d, id = j.id, valendo = S.tela !== 'resultado' || !d.acabou;
    if (valendo && id === d.finge) return disfarce(S, agora, d.r, `${j.nome} saiu e era quem fingia. Novo sorteio.`);
    d.livres = d.livres.filter(x => x !== id); delete d.certos[id]; delete d.ganhos[id];
    // No resultado, os votos ficam como foram. Na votação, quem tinha votado em quem saiu vota de novo.
    if (S.tela !== 'votar') return;
    delete d.votos[id]; for (const k of Object.keys(d.votos)) if (d.votos[k] === id) delete d.votos[k];
    if (!faltam(S).length) apura(S, agora);
  },
  visao(S, j) {
    const d = S.d, t = S.tela; if (t === 'fim') return {};
    const v = { r: d.r, de: S.cfg.rodadas, o: d.o, max: d.max, n: d.n, precisa: precisa(ids(S).length) };
    if (t === 'roda') return { ...v, aviso: d.aviso };
    const frase = f => TIPOS[f.tipo].ordem(f.texto); v.tipo = d.tipo; v.livres = d.livres;
    if ((t === 'ler' || t === 'agir') && j) v.carta = j.id === d.finge ? TIPOS[d.tipo].finge : frase(d);
    // Só a contagem de votos, sem nomes: quem votou rápido demais daria pista.
    if (t === 'votar') Object.assign(v, { ordem: frase(d), votei: !!(j && d.votos[j.id]), quantos: Object.keys(d.votos).length, total: Object.keys(d.votos).length + faltam(S).length });
    if (t === 'resultado') {
      Object.assign(v, { ordem: frase(d), votos: d.votos, acusado: d.acusado, acabou: d.acabou, precisa: d.precisa });
      if (d.acabou) Object.assign(v, { finge: d.finge, pego: d.pego, ganhos: d.ganhos });
    }
    return v;
  },
};
