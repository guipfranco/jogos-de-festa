import info from '../../public/jogos/duelo/info.js';
import { ativos, exige, mix, prazo, sorteiaPacotes, texto } from '../../nucleo.js';
import { iguais } from '../../public/jogos/sintonia/palavras.js';
import { PACOTES } from './conteudo.js';

export const MAX = 60, VOTAR = 30, REVELAR = 18, PLACAR = 20;
// S.d = { p: partida, rodada, final, todos, peso, passo, q, vez, frases: [{ q, frase, autores, resp: {id: texto}, lados, votos: {id: k}, res }] }
// todos: a sala inteira responde à mesma frase (final, e toda rodada com 3 pessoas).
// lado: { k, t, ids }, uma resposta e quem a escreveu. k é sorteado, para a ordem não entregar o autor.
const atual = S => S.d.frases[S.d.vez];
const ids = S => ativos(S).map(j => j.id);
const vai = (S, agora, tela, seg) => { S.tela = tela; S.d.passo++; prazo(S, agora, seg); };

// Quando os pacotes ligados não dão para uma partida deste tamanho, o geral completa: frase não se repete na mesma partida.
function sorteiaFrases(S, n) {
  const g = ids(S).length, on = (S.cfg.pacotes ?? ['geral']).filter(p => PACOTES[p]), partida = S.cfg.rodadas * (g === 3 ? 2 : g) + 1;
  const cabe = on.reduce((s, p) => s + PACOTES[p].length, 0) >= partida;
  return sorteiaPacotes(S, 'duelo', PACOTES, cabe ? on : [...on, 'geral'], n);
}
function abreRodada(S, agora) {
  const d = S.d, roda = mix(ids(S)), n = roda.length;
  d.rodada++; d.final = d.rodada > S.cfg.rodadas; d.peso = d.rodada; d.todos = d.final || n === 3; d.vez = -1;
  // Anel: cada um enfrenta o vizinho de um lado e o do outro.
  const autores = d.final ? [roda] : d.todos ? [roda, roda] : roda.map((id, i) => [id, roda[(i + 1) % n]]);
  const frases = sorteiaFrases(S, autores.length);
  d.frases = mix(autores.map((a, i) => ({ q: ++d.q, frase: frases[i], autores: [...a], resp: {}, lados: null, votos: {}, res: null })));
  vai(S, agora, 'escrever', S.cfg.tempo);
}
const falta = (d, id) => d.frases.filter(f => f.autores.includes(id) && f.resp[id] == null);
const escreveram = S => ids(S).every(id => !falta(S.d, id).length);

function fechaEscrita(S, agora) {
  for (const f of S.d.frases) {
    const lados = [];
    for (const id of f.autores) {
      const t = f.resp[id]; if (t == null) continue;
      // "O pavê" e "pavê" são a mesma resposta. Só de emoji, vale o texto como veio.
      const igual = lados.find(l => l.t === t || iguais(l.t, t));
      if (igual) igual.ids.push(id); else lados.push({ t, ids: [id] });
    }
    f.lados = mix(lados).map((l, k) => ({ k, ...l }));
  }
  proxima(S, agora);
}
const podem = (S, f) => ids(S).filter(id => S.d.todos ? f.lados.some(l => !l.ids.includes(id)) : !f.autores.includes(id));
const votaram = (S, f) => podem(S, f).every(id => f.votos[id] != null);

// Próxima frase com alguma resposta; sem adversário não há votação.
function proxima(S, agora) {
  const d = S.d;
  do d.vez++; while (atual(S) && !atual(S).lados.length);
  const f = atual(S);
  if (!f) return d.final ? vai(S, agora, 'fim', null) : vai(S, agora, 'placar', PLACAR);
  if (f.lados.length < 2 || !podem(S, f).length) return revela(S, agora);
  vai(S, agora, 'votar', VOTAR + 3 * (f.lados.length - 2));
}
function revela(S, agora) {
  const d = S.d, f = atual(S), votos = Object.entries(f.votos);
  f.res = f.lados.map(l => {
    const seus = votos.filter(v => v[1] === l.k).map(v => +v[0]);
    // Com dois votos, o bônus sairia por acaso: pede três ou mais. Só conta quem podia votar nesta resposta: ninguém vota na própria.
    const possiveis = votos.filter(v => !l.ids.includes(+v[0])).length, unanime = f.lados.length > 1 && seus.length > 2 && seus.length === possiveis;
    const base = f.lados.length < 2 ? 100 : d.final ? 50 * seus.length : possiveis ? 100 * seus.length / possiveis : 0;
    // Respostas iguais viram uma só, e os autores dividem os pontos.
    const pontos = Math.round((base + (unanime ? 50 : 0)) * d.peso / l.ids.length);
    for (const j of S.jog) if (l.ids.includes(j.id)) j.pontos += pontos;
    return { k: l.k, t: l.t, ids: l.ids, votos: seus, unanime, pontos };
  });
  vai(S, agora, 'revelar', d.final ? REVELAR + 2 * f.lados.length : REVELAR);
}

export default {
  info,
  comeca(S, agora) { S.d = { p: agora, rodada: 0, final: false, todos: false, peso: 1, passo: 0, q: 0, vez: -1, frases: [] }; abreRodada(S, agora); },
  acoes: {
    responder(S, j, m, agora) {
      exige(S.tela === 'escrever', 'O tempo de escrever acabou.');
      const f = S.d.frases.find(x => x.q === Number(m.q) && x.autores.includes(j.id)); exige(f, 'Essa frase não é sua.');
      exige(f.resp[j.id] == null, 'Você já respondeu a essa frase.');
      const t = typeof m.t === 'string' ? texto(m.t, MAX) : ''; exige(t, 'Escreva uma resposta.');
      f.resp[j.id] = t; if (escreveram(S)) fechaEscrita(S, agora);
    },
    votar(S, j, m, agora) {
      exige(S.tela === 'votar' && m.passo === S.d.passo, 'Essa votação já acabou.');
      const f = atual(S); exige(podem(S, f).includes(j.id), 'Este duelo é seu: quem vota são os outros.');
      exige(f.votos[j.id] == null, 'Você já votou.');
      const l = f.lados.find(x => x.k === m.k); exige(l, 'Escolha uma das respostas.'); exige(!l.ids.includes(j.id), 'Não vale votar na sua.');
      f.votos[j.id] = l.k; if (votaram(S, f)) revela(S, agora);
    },
    continuar(S, j, m, agora) {
      exige(['revelar', 'placar'].includes(S.tela) && m.passo === S.d.passo, 'O jogo já seguiu.');
      segue(S, agora);
    },
  },
  segue,
  saiu(S, j, agora) {
    const d = S.d, escrevendo = S.tela === 'escrever';
    for (const f of d.frases.slice(escrevendo ? 0 : S.tela === 'votar' ? d.vez : d.vez + 1)) {
      f.autores = f.autores.filter(id => id !== j.id); delete f.resp[j.id]; delete f.votos[j.id];
      if (!f.lados) continue;
      for (const l of f.lados) l.ids = l.ids.filter(id => id !== j.id);
      f.lados = f.lados.filter(l => l.ids.length);
      // Quem tinha votado na resposta que sumiu vota de novo.
      for (const [id, k] of Object.entries(f.votos)) if (!f.lados.some(l => l.k === k)) delete f.votos[id];
    }
    if (escrevendo) { if (escreveram(S)) fechaEscrita(S, agora); }
    else if (S.tela === 'votar') {
      const f = atual(S);
      if (!f.lados.length) proxima(S, agora); else if (f.lados.length < 2 || votaram(S, f)) revela(S, agora);
    }
  },
  visao(S, j) {
    const d = S.d, f = atual(S), id = j?.id, r = { p: d.p, rodada: d.rodada, rodadas: S.cfg.rodadas, final: d.final, todos: d.todos, peso: d.peso, passo: d.passo };
    if (S.tela === 'escrever') {
      r.jogam = ids(S); r.prontos = r.jogam.filter(x => !falta(d, x).length);
      if (j) r.minhas = d.frases.filter(x => x.autores.includes(id)).map(x => ({ q: x.q, frase: x.frase, t: x.resp[id] ?? null }));
    } else if (S.tela === 'votar') {
      const p = podem(S, f);
      Object.assign(r, { n: d.vez + 1, de: d.frases.length, frase: f.frase, lados: f.lados.map(l => ({ k: l.k, t: l.t })), podem: p.length, votaram: p.filter(x => f.votos[x] != null).length });
      // Em duelo de dois, dizer quem vota entregaria os autores: vai só o número.
      if (d.todos) { r.jogam = p; r.prontos = p.filter(x => f.votos[x] != null); }
      if (j) { r.voto = f.votos[id] ?? null; r.meu = f.lados.find(l => l.ids.includes(id))?.k ?? null; r.posso = p.includes(id); }
    } else if (S.tela === 'revelar') {
      Object.assign(r, { n: d.vez + 1, de: d.frases.length, ultima: !d.frases.slice(d.vez + 1).some(x => x.lados.length), frase: f.frase, res: f.res, faltou: f.autores.filter(x => f.resp[x] == null) });
    }
    return r;
  },
};
function segue(S, agora) {
  if (S.tela === 'escrever') fechaEscrita(S, agora);
  else if (S.tela === 'votar') revela(S, agora);
  else if (S.tela === 'revelar') proxima(S, agora);
  else if (S.tela === 'placar') abreRodada(S, agora);
}
