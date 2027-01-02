import info, { FAIXAS, JUNTOS_ATE, voltas } from '../../public/jogos/termometro/info.js';
import { PACOTES } from './conteudo.js';
import { ativos, exige, mix, normal, pessoa, prazo, sorteiaPacotes, texto } from '../../nucleo.js';

// S.d: { modo: 'cada' ou 'juntos', resolvido ao começar, desde: quando a vez abriu, pulou: ids que já foram para o fim da fila, fila: quem ainda dá dica, rodada, grupo: pontos do modo juntos, vez, k: identifica a rodada, escala: [esquerda, direita], alvo, trocou, dica, voz,
//   pos: { id: posição } ('g' é o ponteiro do grupo), n: { id: número do último movimento aceito }, ok: ids que travaram, res: resultado }
const escala = S => sorteiaPacotes(S, 'escalas', PACOTES, S.cfg.pacotes, 1)[0];
export const EMPACOU = 60;
const juntos = S => (S.d.modo ?? S.cfg.modo) === 'juntos';
// Palavra que só está numa das pontas entrega o lado. A que está nas duas é o assunto, e pode.
const MIUDAS = new Set(['para', 'numa', 'mais', 'muito', 'nunca', 'quem', 'todo', 'toda', 'tudo', 'como', 'antes', 'depois', 'sempre', 'pela', 'pelo', 'vale']);
const palavras = t => String(t).split(/[^\p{L}\p{N}]+/u).map(normal).filter(p => p.length > 3 && !MIUDAS.has(p));
function entrega(dica, [a, b]) {
  if (/^[\d\s.,%/]+$/.test(dica)) return 'Número não vale. Dê uma dica em palavras.';
  const x = palavras(a), y = palavras(b), p = dica.split(/[^\p{L}\p{N}]+/u).find(p => { const n = normal(p); return x.includes(n) !== y.includes(n); });
  return p ? `“${p}” está na escala. Use outras palavras.` : null;
}
const chutam = S => ativos(S).map(j => j.id).filter(id => id !== S.d.vez);
const vale = (p, alvo) => FAIXAS.find(([dist]) => Math.abs(p - alvo) <= dist)?.[1] ?? 0;
const posicao = p => { exige(typeof p === 'number' && p >= 0 && p <= 100, 'Posição inválida.'); return Math.round(p * 2) / 2; };

function proxima(S, agora) {
  const d = S.d; prazo(S, agora, null);
  if (!d.fila.length) { S.tela = 'fim'; return; }
  d.vez = d.fila.shift(); d.rodada++; d.desde = agora;
  Object.assign(d, { k: agora + '-' + d.rodada, escala: escala(S), alvo: 4 + Math.floor(Math.random() * 93), trocou: false, dica: '', voz: false, pos: {}, n: {}, ok: [], res: null });
  S.tela = 'dica';
}
function revela(S, agora) {
  const d = S.d; let pd = 0, l;
  if (juntos(S)) {
    const p = d.pos.g ?? null, pts = p === null ? 0 : vale(p, d.alvo);
    l = [{ id: null, p, pts }]; d.grupo += pts; d.feitas++;
    for (const j of ativos(S)) j.pontos = d.grupo;
  } else {
    // Quem não mexeu no ponteiro não pontua nem entra na média de quem deu a dica.
    l = chutam(S).map(id => ({ id, p: d.pos[id] ?? null, pts: d.pos[id] === undefined ? 0 : vale(d.pos[id], d.alvo) }));
    const v = l.filter(x => x.p !== null); if (v.length) pd = Math.round(v.reduce((s, x) => s + x.pts, 0) / v.length);
    for (const j of ativos(S)) j.pontos += j.id === d.vez ? pd : l.find(x => x.id === j.id).pts;
  }
  d.res = { l, pd }; S.tela = 'revelacao'; prazo(S, agora, null);
}
const seTodos = (S, agora) => { if (!juntos(S) && chutam(S).every(id => S.d.ok.includes(id))) revela(S, agora); };

export default {
  info,
  comeca(S, agora) {
    const o = mix(ativos(S).map(j => j.id));
    S.d = { modo: S.cfg.modo === 'mesa' ? o.length <= JUNTOS_ATE ? 'juntos' : 'cada' : S.cfg.modo, pulou: [], fila: Array.from({ length: voltas(S.cfg, o.length) }, () => o).flat(), rodada: 0, grupo: 0, feitas: 0 };
    proxima(S, agora);
  },
  acoes: {
    trocar(S, j) {
      const d = S.d; exige(S.tela === 'dica' && j.id === d.vez, 'Agora não dá para trocar.'); exige(!d.trocou, 'Você já trocou uma vez.');
      d.trocou = true; d.escala = escala(S);
    },
    dica(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'dica' && j.id === d.vez, 'A dica não é sua agora.');
      d.voz = m.voz === true; d.dica = d.voz || typeof m.dica !== 'string' ? '' : texto(m.dica, 40);
      exige(d.voz || d.dica, 'Escreva a dica.'); const ruim = d.voz ? null : entrega(d.dica, d.escala); if (ruim) d.dica = ''; exige(!ruim, ruim);
      S.tela = 'palpite'; prazo(S, agora, S.cfg.tempo);
    },
    // Quem empacou vai para o fim da fila; na segunda vez, perde a vez.
    pular(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'dica' && m.k === d.k, 'O jogo já passou dessa etapa.'); exige(j.id !== d.vez, 'A dica é sua.');
      exige(!(agora - d.desde < EMPACOU * 1000), 'Dê mais um tempo para a dica.');
      if (!(d.pulou ??= []).includes(d.vez) && pessoa(S, d.vez)) { d.pulou.push(d.vez); d.fila.push(d.vez); d.rodada--; }
      proxima(S, agora);
    },
    mover(S, j, m) {
      const d = S.d; exige(S.tela === 'palpite' && j.id !== d.vez, 'Agora não dá para mexer.'); exige(!d.ok.includes(j.id), 'Você já travou.');
      d.pos[juntos(S) ? 'g' : j.id] = posicao(m.p);
      if (Number.isSafeInteger(m.n) && m.n > 0) d.n[j.id] = m.n;
    },
    travar(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'palpite' && j.id !== d.vez, 'Agora não dá para travar.');
      if (juntos(S)) { exige(d.pos.g !== undefined, 'Mexa no ponteiro antes de travar.'); return revela(S, agora); }
      exige(!d.ok.includes(j.id), 'Você já travou.'); d.pos[j.id] = posicao(m.p); d.ok.push(j.id); seTodos(S, agora);
    },
    destravar(S, j) {
      const d = S.d; exige(S.tela === 'palpite' && d.ok.includes(j.id), 'Agora não dá para mudar.'); d.ok = d.ok.filter(id => id !== j.id);
    },
    proxima(S, j, m, agora) { exige(S.tela === 'revelacao', 'O jogo já passou dessa etapa.'); proxima(S, agora); },
  },
  // Sem dica, a pessoa perde a vez.
  segue(S, agora) { S.tela === 'palpite' ? revela(S, agora) : proxima(S, agora); },
  saiu(S, j, agora) {
    const d = S.d; d.fila = d.fila.filter(id => id !== j.id);
    if (S.tela === 'revelacao') { d.res.l = d.res.l.filter(x => x.id !== j.id); return; }
    if (j.id === d.vez) return proxima(S, agora);
    delete d.pos[j.id]; delete d.n[j.id]; d.ok = d.ok.filter(id => id !== j.id);
    if (S.tela === 'palpite') seTodos(S, agora);
  },
  visao(S, j) {
    const d = S.d, g = juntos(S), v = { modo: g ? 'juntos' : 'cada', grupo: d.grupo, max: d.feitas * 4 };
    if (S.tela === 'fim') return v;
    Object.assign(v, { vez: d.vez, k: d.k, escala: d.escala, rodada: d.rodada, total: d.rodada + d.fila.length });
    const dono = !!j && j.id === d.vez;
    if (S.tela === 'dica') return dono ? { ...v, alvo: d.alvo, trocou: d.trocou } : { ...v, pula: d.desde + EMPACOU * 1000, volta: !d.pulou?.includes(d.vez) };
    Object.assign(v, { dica: d.dica, voz: d.voz });
    if (S.tela === 'revelacao') return { ...v, alvo: d.alvo, res: d.res, prox: d.fila[0] ?? null };
    Object.assign(v, { quem: chutam(S), ok: d.ok });
    if (dono) v.alvo = d.alvo;
    if (g) v.p = d.pos.g ?? null; else if (j && !dono) v.p = d.pos[j.id] ?? null;
    if (j && !dono) v.n = d.n[j.id] ?? 0;
    return v;
  },
};
