import info from '../../public/jogos/impostor/info.js';
import { LISTAS, PARES, carta, ganhos, opcoes } from '../../public/jogos/impostor/comum.js';
import { ativos, exige, mix, prazo, sorteiaPacotes } from '../../nucleo.js';
const ids = S => ativos(S).map(j => j.id), tem = (S, id) => ids(S).includes(id);

function rodada(S, agora, r, aviso = null) {
  const parecida = S.cfg.ve === 'parecida', [item] = sorteiaPacotes(S, parecida ? 'impostor-pares' : 'impostor', parecida ? PARES : LISTAS, S.cfg.pacotes, 1);
  // Se saiu gente e sobraram menos de 6, a rodada volta a ter um impostor só.
  const quantos = ids(S).length >= (S.cfg.impostores === 'auto' ? 10 : S.cfg.impostores === 2 ? 6 : Infinity) ? 2 : 1;
  // n muda a cada sorteio: a tela sabe que a carta é nova.
  const c = carta(item, mix);
  // quadro: as 16 palavras à vista de todos, com a certa no meio. O palpite sai delas.
  S.d = { r, n: (S.d?.n ?? agora) + 1, carta: c, quadro: S.cfg.ve === 'quadro' ? opcoes(c, mix, S.cfg.pacotes, 16) : null, imp: mix(ids(S)).slice(0, quantos), ordem: mix(ids(S)), volta: 1, vistos: [], votos: {}, acusado: null, topo: [], pego: false, opcoes: null, escolha: null, acertou: false, ganhos: {}, aviso };
  S.tela = 'ver'; prazo(S, agora, null);
}
function dicas(S, agora) { S.tela = 'dicas'; S.d.aviso = null; prazo(S, agora, null); }
function apura(S, agora) {
  const d = S.d, soma = {}; for (const id of Object.values(d.votos)) soma[id] = (soma[id] ?? 0) + 1;
  const max = Math.max(0, ...Object.values(soma));
  d.topo = max ? ids(S).filter(id => soma[id] === max) : []; d.acusado = d.topo.length === 1 ? d.topo[0] : null; d.pego = d.imp.includes(d.acusado);
  if (!d.pego) pontua(S);
  S.tela = 'revelacao'; prazo(S, agora, null);
}
function pontua(S) { const d = S.d; d.ganhos = ganhos({ gente: ids(S), impostores: d.imp, pego: d.pego, acertou: d.acertou, votos: d.votos }); for (const j of ativos(S)) j.pontos += d.ganhos[j.id]; }
function placar(S, agora) { S.tela = 'placar'; prazo(S, agora, null); }
function palpite(S, agora, i) { const d = S.d; d.escolha = i === null ? null : d.opcoes[i]; d.acertou = d.escolha === d.carta.certa; pontua(S); placar(S, agora); }
function depoisDaRevelacao(S, agora) {
  if (!S.d.pego) return placar(S, agora);
  S.d.opcoes = S.d.quadro ?? opcoes(S.d.carta, mix, S.cfg.pacotes); S.tela = 'chance'; prazo(S, agora, 60);
  if (!tem(S, S.d.acusado)) palpite(S, agora, null);
}
function segue(S, agora) {
  const d = S.d;
  if (S.tela === 'ver') dicas(S, agora);
  else if (S.tela === 'dicas') { S.tela = 'votacao'; prazo(S, agora, null); }
  else if (S.tela === 'votacao') apura(S, agora);
  else if (S.tela === 'revelacao') depoisDaRevelacao(S, agora);
  else if (S.tela === 'chance') palpite(S, agora, null);
  else if (S.tela === 'placar') { if (d.r < S.cfg.rodadas) rodada(S, agora, d.r + 1); else { S.tela = 'fim'; prazo(S, agora, null); } }
}
const todosViram = S => ids(S).every(id => S.d.vistos.includes(id)), todosVotaram = S => ids(S).every(id => S.d.votos[id]);

export default {
  info, segue,
  comeca(S, agora) {
    exige(S.cfg.impostores !== 2 || ids(S).length >= 6, 'Com 2 impostores é preciso ter 6 pessoas. Escolha 1 impostor ou chame mais gente.');
    rodada(S, agora, 1);
  },
  acoes: {
    vi(S, j, m, agora) { exige(S.tela === 'ver', 'Todos já viram a palavra.'); if (!S.d.vistos.includes(j.id)) S.d.vistos.push(j.id); if (todosViram(S)) dicas(S, agora); },
    // m.volta é a volta que a pessoa via: dois toques ao mesmo tempo não pulam uma.
    volta(S, j, m) { exige(S.tela === 'dicas', 'A rodada de dicas já acabou.'); if (m.volta === S.d.volta) S.d.volta++; },
    votar(S, j, m, agora) {
      exige(S.tela === 'votacao', 'Agora não é hora de votar.'); exige(!S.d.votos[j.id], 'Você já votou.');
      const em = ['string', 'number'].includes(typeof m.em) ? Number(m.em) : 0; exige(m.em && tem(S, em), 'Escolha uma pessoa.'); exige(em !== j.id, 'Não vale votar em você.');
      S.d.votos[j.id] = em; if (todosVotaram(S)) apura(S, agora);
    },
    adivinhar(S, j, m, agora) {
      exige(S.tela === 'chance', 'Agora não é hora de adivinhar.'); exige(j.id === S.d.acusado, 'Só o impostor escolhe.');
      const i = ['string', 'number'].includes(typeof m.i) && /^\d{1,2}$/.test(m.i) ? Number(m.i) : -1; exige(i >= 0 && i < S.d.opcoes.length, 'Escolha uma palavra.'); palpite(S, agora, i);
    },
    continuar(S, j, m, agora) { exige(['dicas', 'revelacao', 'placar'].includes(S.tela), 'Falta gente responder.'); segue(S, agora); },
  },
  saiu(S, j, agora) {
    const d = S.d, id = j.id, era = d.imp.includes(id), antes = ['ver', 'dicas', 'votacao'].includes(S.tela);
    d.ordem = d.ordem.filter(x => x !== id); d.vistos = d.vistos.filter(x => x !== id); d.topo = d.topo.filter(x => x !== id); delete d.ganhos[id];
    delete d.votos[id];
    if (antes) {
      d.imp = d.imp.filter(x => x !== id);
      if (era && !d.imp.length) return rodada(S, agora, d.r, `${j.nome} saiu e era o impostor. A rodada recomeça com outra palavra.`);
      // Quem tinha votado em quem saiu vota de novo.
      for (const k of Object.keys(d.votos)) if (d.votos[k] === id) delete d.votos[k];
      if (S.tela === 'ver' && todosViram(S)) dicas(S, agora); else if (S.tela === 'votacao' && todosVotaram(S)) apura(S, agora);
    } else if (S.tela === 'chance' && id === d.acusado) palpite(S, agora, null);
  },
  visao(S, j) {
    const d = S.d, t = S.tela, v = { r: d.r, de: S.cfg.rodadas, n: d.n, quantos: d.imp.length }; if (t === 'fim') return {};
    // A categoria é de todos no modo em que o impostor também a recebe.
    const cat = ['categoria', 'quadro'].includes(S.cfg.ve) ? d.carta.c : null;
    // Na votação a carta continua à mão: é quando a mesa conversa, e perguntar a palavra entregaria a pessoa.
    if (['ver', 'dicas', 'votacao'].includes(t)) {
      Object.assign(v, { ordem: d.ordem, cat, quadro: d.quadro ?? null });
      if (j) { const imp = d.imp.includes(j.id); v.carta = imp ? d.carta.outra : d.carta.certa; } // null: é o impostor. Na parecida, ninguém é avisado.
      if (t === 'ver') Object.assign(v, { vistos: d.vistos, aviso: d.aviso }); else if (t === 'dicas') v.volta = d.volta;
    }
    if (t === 'votacao') Object.assign(v, { votaram: Object.keys(d.votos).map(Number) });
    if (t === 'revelacao' || t === 'placar') Object.assign(v, { votos: d.votos, topo: d.topo, acusado: d.acusado, pego: d.pego });
    // Pego: a palavra só aparece depois do palpite, e o outro impostor também.
    if (t === 'placar' || t === 'revelacao' && !d.pego) Object.assign(v, { imp: d.imp, palavra: d.carta.certa, outra: d.carta.outra });
    if (t === 'chance') Object.assign(v, { acusado: d.acusado, vez: d.acusado, opcoes: d.opcoes });
    if (t === 'placar') Object.assign(v, { escolha: d.escolha, acertou: d.acertou, ganhos: d.ganhos });
    return v;
  },
};
