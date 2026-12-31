import info from '../../public/jogos/fatos/info.js';
import { le } from '../../public/jogos/fatos/numero.js';
import { PACOTES } from './conteudo.js';
import { ativos, exige, mix, prazo, sorteiaPacotes } from '../../nucleo.js';

// S.d: { ordem: ids, o primeiro começa a rodada, rodada, total, k: identifica a pergunta, q: pergunta, nota, feitas: [{ t, pts, de }],
//   resp: { id: número, ou null para quem ficou de fora }, ok: ids que já responderam,
//   abre: dono da primeira seta, espera: ids que ainda vão colocar, vez, fila: ids do menor para o maior, sem: ids que não colocaram a tempo,
//   vistas: quantas setas já abriram, res: { fila: [{ id, v, fica }], sem: [{ id, v }], pts, de } }
const na = (S, tela) => exige(S.tela === tela, 'O jogo já passou dessa etapa.');
const tempo = (S, agora) => prazo(S, agora, S.cfg.tempo || null);

// Maior trecho em ordem, com empate valendo: índices das setas que ficam. Havendo mais de um jeito, fica o que começa mais embaixo.
export function ficam(v) {
  const n = []; for (let i = v.length - 1; i >= 0; i--) n[i] = 1 + Math.max(0, ...n.slice(i + 1).filter((_, k) => v[i + 1 + k] >= v[i]));
  const r = []; let falta = Math.max(0, ...n), ult = -Infinity;
  v.forEach((x, i) => { if (falta && n[i] === falta && x >= ult) { r.push(i); ult = x; falta--; } }); return r;
}
function pergunta(S) { const d = S.d; d.k++; d.q = sorteiaPacotes(S, 'perguntas', PACOTES, S.cfg.pacotes, 1)[0]; d.resp = {}; d.ok = []; }
function proxima(S, agora, nota = null) {
  const d = S.d; prazo(S, agora, null); if (d.rodada >= d.total) { S.tela = 'fim'; return; }
  if (d.rodada++) d.ordem.push(d.ordem.shift());
  Object.assign(d, { nota, abre: null, espera: [], vez: null, fila: [], sem: [], vistas: 0, res: null });
  pergunta(S); S.tela = 'responder'; tempo(S, agora);
}
function fecha(S, agora) {
  const d = S.d; d.espera = d.ordem.filter(id => typeof d.resp[id] === 'number');
  if (d.espera.length < 2) return proxima(S, agora, 'Quase ninguém respondeu. A pergunta anterior não valeu.');
  S.tela = 'colocar'; passa(S, agora);
}
// A primeira seta não tem o que escolher: entra sozinha.
function passa(S, agora) {
  const d = S.d; if (!d.fila.length && d.espera.length) d.fila.push(d.abre = d.espera.shift());
  if (d.espera.length) { d.vez = d.espera.shift(); return tempo(S, agora); }
  if (d.fila.length > 1 && d.fila.includes(d.abre)) { S.tela = 'ajuste'; d.vez = d.abre; return tempo(S, agora); }
  revelar(S, agora);
}
function revelar(S, agora) { S.d.vez = null; S.tela = 'revelar'; prazo(S, agora, null); acaba(S); }
function abre(S) { S.d.vistas++; acaba(S); }
function acaba(S) {
  const d = S.d; if (d.vistas < d.fila.length) return;
  const v = d.fila.map(id => d.resp[id]), f = ficam(v), diz = (id, i) => ({ id, v: d.resp[id], fica: f.includes(i) });
  d.res = { fila: d.fila.map(diz), sem: d.sem.map(id => ({ id, v: d.resp[id] })), pts: f.length, de: d.fila.length + d.sem.length };
  d.feitas.push({ t: d.q.t, pts: d.res.pts, de: d.res.de }); S.tela = 'resultado';
}
const seTodos = (S, agora) => { if (ativos(S).every(j => S.d.ok.includes(j.id))) fecha(S, agora); };
function lugar(S, m, n) {
  exige(m.k === S.d.k && m.n === n, 'A fila mudou. Escolha de novo.');
  exige(Number.isInteger(m.p) && m.p >= 0 && m.p <= n, 'Escolha um lugar na fila.'); return m.p;
}

export default {
  info,
  comeca(S, agora) {
    // Ordem de entrada na sala, começando por alguém sorteado; a cada pergunta começa o seguinte.
    const ids = ativos(S).map(j => j.id), i = ids.indexOf(mix(ids)[0]);
    S.d = { ordem: [...ids.slice(i), ...ids.slice(0, i)], rodada: 0, total: S.cfg.rodadas, k: 0, feitas: [] };
    proxima(S, agora);
  },
  acoes: {
    responder(S, j, m, agora) {
      na(S, 'responder'); const d = S.d; exige(+m.k === d.k, 'A pergunta mudou. Responda de novo.'); exige(!d.ok.includes(j.id), 'Você já respondeu.');
      const r = le(m.v, d.q); exige(!r.erro, r.erro); d.resp[j.id] = r.v; d.ok.push(j.id); seTodos(S, agora);
    },
    // A resposta antiga continua valendo se o tempo acabar.
    mudar(S, j, m) { na(S, 'responder'); const d = S.d; exige(m.k === d.k && d.ok.includes(j.id), 'Agora não dá para mudar.'); d.ok = d.ok.filter(id => id !== j.id); },
    pular(S, j, m, agora) {
      na(S, 'responder'); const d = S.d; exige(m.k === d.k, 'A pergunta mudou.'); exige(!d.ok.includes(j.id), 'Você já respondeu.');
      d.resp[j.id] = null; d.ok.push(j.id); seTodos(S, agora);
    },
    trocar(S, j, m, agora) {
      na(S, 'responder'); const d = S.d; exige(j.id === d.ordem[0], 'Só quem começa a rodada troca a pergunta.'); exige(m.k === d.k, 'A pergunta já mudou.');
      d.nota = 'A pergunta mudou.'; pergunta(S); tempo(S, agora);
    },
    colocar(S, j, m, agora) {
      na(S, 'colocar'); const d = S.d; exige(j.id === d.vez, 'Não é a sua vez.');
      d.fila.splice(lugar(S, m, d.fila.length), 0, j.id); passa(S, agora);
    },
    // p conta os lugares na fila sem a própria seta. Ficar no mesmo lugar é mandar o lugar atual.
    ajustar(S, j, m, agora) {
      na(S, 'ajuste'); const d = S.d; exige(j.id === d.vez, 'Só quem começou pode mudar a seta.');
      const outras = d.fila.filter(id => id !== j.id); outras.splice(lugar(S, m, outras.length), 0, j.id); d.fila = outras; revelar(S, agora);
    },
    // n: quantas já estavam abertas para quem tocou. Dois toques juntos abrem uma só.
    abrir(S, j, m) { na(S, 'revelar'); exige(m.k === S.d.k && m.n === S.d.vistas, 'Essa seta já abriu.'); abre(S); },
    proxima(S, j, m, agora) { na(S, 'resultado'); exige(m.k === S.d.k, 'O jogo já passou dessa etapa.'); proxima(S, agora); },
  },
  segue(S, agora) {
    const d = S.d;
    if (S.tela === 'responder') fecha(S, agora);
    else if (S.tela === 'colocar') { d.sem.push(d.vez); passa(S, agora); }
    else if (S.tela === 'ajuste') revelar(S, agora);
    else if (S.tela === 'revelar') abre(S);
    else proxima(S, agora);
  },
  saiu(S, j, agora) {
    const d = S.d, tira = l => l.filter(id => id !== j.id), i = d.fila.indexOf(j.id);
    // Se quem começou sai depois da rodada, a vez de começar já é do seguinte: o rodízio não pode pular essa pessoa.
    const comecava = d.ordem[0] === j.id; d.ordem = tira(d.ordem); if (comecava) d.ordem.unshift(d.ordem.pop());
    if (S.tela === 'resultado') return;
    if (S.tela === 'responder' && comecava) d.ordem.push(d.ordem.shift());
    delete d.resp[j.id]; d.ok = tira(d.ok); d.espera = tira(d.espera); d.sem = tira(d.sem); d.fila = tira(d.fila); if (d.abre === j.id) d.abre = null;
    if (S.tela === 'responder') return seTodos(S, agora);
    if (S.tela === 'revelar') { if (i >= 0 && i < d.vistas) d.vistas--; return d.fila.length ? acaba(S) : proxima(S, agora); }
    if (d.vez === j.id) return passa(S, agora);
    if (S.tela === 'colocar' && !d.fila.length) { d.fila.push(d.abre = d.vez); passa(S, agora); }
  },
  visao(S, j) {
    const d = S.d, soma = c => d.feitas.reduce((s, f) => s + f[c], 0), v = { pts: soma('pts'), de: soma('de'), total: d.total };
    if (S.tela === 'fim') return { ...v, feitas: d.feitas };
    Object.assign(v, { k: d.k, rodada: d.rodada, q: d.q });
    const minha = j ? d.resp[j.id] ?? null : null;
    if (S.tela === 'responder') return { ...v, nota: d.nota, comeca: d.ordem[0], quem: ativos(S).map(x => x.id), ok: d.ok, ...(j && { minha, fora: d.resp[j.id] === null }) };
    if (S.tela === 'colocar' || S.tela === 'ajuste') return { ...v, vez: d.vez, fila: d.fila, espera: d.espera, ...(j && { minha }) };
    if (S.tela === 'revelar') {
      const l = d.fila.slice(0, d.vistas).map(id => ({ id, v: d.resp[id] })), n = c => ficam(l.slice(0, c).map(x => x.v)).length;
      return { ...v, fila: d.fila, abertas: l, certas: n(l.length), cabe: l.length ? n(l.length) > n(l.length - 1) : null };
    }
    return { ...v, res: d.res, prox: d.rodada < d.total ? d.ordem[1] : null };
  },
};
