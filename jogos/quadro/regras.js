import info from '../../public/jogos/quadro/info.js';
import { compacta, valida } from '../../public/jogos/rabisco/desenho.js';
import { ativos, exige, mix, pessoa, prazo, sorteiaPacotes, texto } from '../../nucleo.js';
import { FINAIS, PACOTES } from './conteudo.js';
import { mesmo, mostra, temPalavra } from './titulo.js';

export const LETRAS = 50, RECOLHE = 4, ESCOLHER = 35, REVELAR = 14, MINIMO = 4, MINI = 1400;
// S.d = { p: partida, r: rodada, rodadas, nomes, seq: desenho contado na partida inteira, fechando,
//   quem: { id: { frase, casa } }, trocou: ids, feitos: { id: desenho ou null },
//   obras: [{ de, frase, casa, x }], n: qual está na parede, faltou: ids,
//   resp: { id: título }, finais: { id: ajudas }, ops: [{ t, de: ids, casa?, certa? }], votos: { id: i }, curti: { id: [i] }, passos, k,
//   galeria: desenhos já vistos, em miniatura, curtidas: { id: n }, melhor }
// O desenho fica como texto JSON: o Durable Object grava lista de números em até três vezes o tamanho do texto.
const ids = S => ativos(S).map(j => j.id);
const obra = S => S.d.obras[S.d.n];
// Quem escreve e escolhe: todos, menos quem desenhou.
const plateia = S => ids(S).filter(id => id !== obra(S).de);
const cairam = (S, i) => Object.keys(S.d.votos).filter(id => S.d.votos[id] === i).map(Number);
const ganha = (S, id, pts) => { const j = pessoa(S, id); if (j) j.pontos += pts; };
export const rodadas = (cfg, n) => cfg.rodadas === 'auto' ? n <= 5 ? 2 : 1 : cfg.rodadas;

function desenhar(S, agora) {
  const d = S.d, l = ids(S), f = sorteiaPacotes(S, 'quadro', PACOTES, S.cfg.pacotes, l.length);
  Object.assign(d, { quem: Object.fromEntries(l.map((id, i) => [id, f[i]])), trocou: [], feitos: {}, obras: [], n: -1, fechando: false });
  S.tela = 'desenhar'; prazo(S, agora, S.cfg.desenhar);
}
const desenharam = S => ids(S).every(id => id in S.d.feitos);
function pendura(S, agora) {
  const d = S.d;
  d.obras = mix(Object.keys(d.feitos).filter(id => d.feitos[id])).map(id => ({ de: +id, ...d.quem[id], x: d.feitos[id] }));
  d.faltou = ids(S).filter(id => !d.feitos[id]); d.quem = {}; d.feitos = {};
  proxima(S, agora);
}
function proxima(S, agora) {
  const d = S.d;
  if (d.n < d.obras.length - 1) {
    d.n++; d.seq++; const l = plateia(S);
    Object.assign(d, { resp: {}, finais: Object.fromEntries(l.map(id => [id, mix(FINAIS).slice(0, 9)])), ops: [], votos: {}, curti: {}, passos: [], k: 0, fechando: false });
    S.tela = 'titulo'; return prazo(S, agora, S.cfg.escrever);
  }
  if (d.r === d.rodadas - 1) return acaba(S, agora);
  if (S.tela === 'revelar') { S.tela = 'placar'; d.k++; return prazo(S, agora, null); }
  d.r++; desenhar(S, agora);
}
function escolher(S, agora) {
  const d = S.d, o = obra(S), certa = { t: mostra(o.frase), de: [], certa: true }, ops = [certa], quer = Math.max(MINIMO, plateia(S).length + 1);
  for (const [id, t] of Object.entries(d.resp)) { const igual = ops.find(a => mesmo(a.t, t)); igual ? igual.de.push(+id) : ops.push({ t: mostra(t), de: [+id] }); }
  // A lista tem sempre o mesmo tamanho: se encolhesse, contaria que alguém escreveu o verdadeiro.
  const casa = [o.casa, ...mix(Object.values(PACOTES.geral)).slice(0, 40).map(i => i.casa)];
  for (const t of casa) if (ops.length < quer && !ops.some(a => mesmo(a.t, t))) ops.push({ t: mostra(t), de: [], casa: true });
  d.ops = mix(ops); d.finais = {}; d.fechando = false; S.tela = 'escolher'; prazo(S, agora, ESCOLHER);
}
function revelar(S, agora) {
  const d = S.d, certa = d.ops.findIndex(o => o.certa);
  // Do título que enganou menos para o que enganou mais; o verdadeiro fecha.
  d.passos = [...mix(d.ops.keys()).filter(i => i !== certa && cairam(S, i).length).sort((a, b) => cairam(S, a).length - cairam(S, b).length), certa];
  d.k = -1; S.tela = 'revelar'; passo(S, agora);
}
// Os pontos entram junto com cada revelação: o placar aparece no menu e contaria o fim antes da hora.
function passo(S, agora) {
  const d = S.d, i = d.passos[++d.k], o = d.ops[i], quem = cairam(S, i);
  if (o.certa) { const l = [...quem, ...o.de]; for (const id of l) ganha(S, id, 2); ganha(S, obra(S).de, l.length); return prazo(S, agora, null); }
  for (const id of o.de) ganha(S, id, quem.length);
  if (o.de.length && quem.length > (d.melhor?.n ?? 0)) d.melhor = { t: o.t, de: o.de, n: quem.length };
  prazo(S, agora, REVELAR);
}
const curtiram = (S, i) => Object.values(S.d.curti).filter(l => l.includes(i)).length;
function guarda(S) {
  const d = S.d, o = obra(S), certa = d.ops.findIndex(a => a.certa);
  d.ops.forEach((a, i) => { if (!a.certa) for (const id of a.de) d.curtidas[id] = (d.curtidas[id] ?? 0) + curtiram(S, i); });
  d.galeria.push({ de: o.de, frase: o.frase, n: cairam(S, certa).length + d.ops[certa].de.length, x: JSON.stringify(compacta(JSON.parse(o.x), MINI)) });
  o.x = null;
}
function acaba(S, agora) {
  const d = S.d, n = Math.max(0, ...Object.values(d.curtidas));
  S.d = { nomes: d.nomes, galeria: d.galeria, melhor: d.melhor, curtida: n ? { n, de: Object.keys(d.curtidas).filter(id => d.curtidas[id] === n).map(Number) } : null };
  S.tela = 'fim'; prazo(S, agora, null);
}
function avanca(S, agora) {
  const d = S.d;
  // Acabou o tempo: uns segundos para os celulares mandarem o que está na tela.
  if (S.tela === 'desenhar') { if (desenharam(S) || d.fechando) return pendura(S, agora); d.fechando = true; return prazo(S, agora, RECOLHE); }
  if (S.tela === 'titulo') { if (escreveram(S) || d.fechando) return escolher(S, agora); d.fechando = true; return prazo(S, agora, RECOLHE); }
  if (S.tela === 'escolher') return revelar(S, agora);
  if (S.tela === 'revelar') { if (d.k < d.passos.length - 1) return passo(S, agora); guarda(S); return proxima(S, agora); }
  if (S.tela === 'placar') { d.r++; desenhar(S, agora); }
}
const escreveram = S => plateia(S).every(id => id in S.d.resp), votaram = S => plateia(S).every(id => id in S.d.votos);
// O que já foi aberto nesta revelação: o título da vez e, no fim, também os que não enganaram ninguém.
const aberto = (S, i) => { const d = S.d, o = d.ops[i]; return !o.certa && (d.passos[d.k] === i || d.k === d.passos.length - 1); };

export default {
  info,
  comeca(S, agora) {
    const l = ativos(S);
    S.d = { p: agora, r: 0, rodadas: rodadas(S.cfg, l.length), seq: 0, nomes: Object.fromEntries(l.map(j => [j.id, j.nome])), faltou: [], galeria: [], curtidas: {}, melhor: null };
    desenhar(S, agora);
  },
  acoes: {
    // Uma troca por rodada, para quem não faz ideia de como desenhar a frase.
    trocarFrase(S, j) {
      const d = S.d; exige(S.tela === 'desenhar' && !d.fechando, 'Essa etapa já acabou.'); exige(d.quem[j.id] && !(j.id in d.feitos), 'Você já entregou.'); exige(!d.trocou.includes(j.id), 'Só dá para trocar uma vez.');
      d.trocou.push(j.id); d.quem[j.id] = sorteiaPacotes(S, 'quadro', PACOTES, S.cfg.pacotes, 1)[0];
    },
    entregar(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'desenhar' && m.r === d.r, 'Essa etapa já acabou.'); exige(d.quem[j.id], 'Você entra no próximo desenho.'); exige(!(j.id in d.feitos), 'Você já entregou.');
      if (m.nada === true) { exige(d.fechando, 'Ainda dá tempo.'); d.feitos[j.id] = null; }
      else { const x = valida(m.x); exige(x, 'O desenho não chegou direito. Tente de novo.'); d.feitos[j.id] = JSON.stringify(x); }
      if (desenharam(S)) pendura(S, agora);
    },
    escrever(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'titulo' && m.seq === d.seq, 'Essa etapa já acabou.'); exige(obra(S).de !== j.id, 'O desenho é seu. Deixe os outros inventarem.'); exige(!(j.id in d.resp), 'Você já mandou o seu título.');
      const t = typeof m.t === 'string' ? texto(m.t, LETRAS) : ''; exige(temPalavra(t), 'Escreva um título com palavras.');
      // Se for o verdadeiro, entra do mesmo jeito: avisar entregaria a resposta.
      d.resp[j.id] = t; if (escreveram(S)) escolher(S, agora);
    },
    votar(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'escolher' && m.seq === d.seq, 'Essa escolha já acabou.'); exige(obra(S).de !== j.id, 'O desenho é seu, você já sabe.'); exige(!(j.id in d.votos), 'Você já escolheu.');
      const o = Number.isInteger(m.i) ? d.ops[m.i] : null; exige(o, 'Escolha um dos títulos.'); exige(!o.de.includes(j.id), 'Esse é o seu título. Escolha outro.');
      d.votos[j.id] = m.i; if (votaram(S)) revelar(S, agora);
    },
    // Liga e desliga. Não vale ponto e ninguém vê quem curtiu.
    curtir(S, j, m) {
      const d = S.d; exige(['escolher', 'revelar'].includes(S.tela) && m.seq === d.seq, 'Esse desenho já passou.');
      const o = Number.isInteger(m.i) ? d.ops[m.i] : null; exige(o, 'Escolha um dos títulos.'); exige(!o.de.includes(j.id), 'Curtir o próprio título não vale.');
      if (S.tela === 'escolher') exige(j.id in d.votos || obra(S).de === j.id, 'Escolha primeiro o verdadeiro.'); else exige(aberto(S, m.i), 'Esse título ainda não foi aberto.');
      const l = d.curti[j.id] ?? []; d.curti[j.id] = l.includes(m.i) ? l.filter(i => i !== m.i) : [...l, m.i];
    },
    // Botão de qualquer pessoa. Se duas tocam juntas, o segundo toque é da tela anterior e não pula nada.
    seguinte(S, j, m, agora) {
      const d = S.d; exige(['revelar', 'placar'].includes(S.tela), 'Ainda não dá para passar.');
      if (m.seq === d.seq && m.k === d.k) avanca(S, agora);
    },
  },
  segue: avanca,
  saiu(S, j, agora) {
    // O desenho já entregue continua na parede. Título e voto de quem saiu, enquanto a etapa corre, somem.
    const d = S.d;
    if (S.tela === 'desenhar') { if (desenharam(S)) pendura(S, agora); }
    else if (S.tela === 'titulo') { delete d.resp[j.id]; if (escreveram(S)) escolher(S, agora); }
    else if (S.tela === 'escolher') { delete d.votos[j.id]; if (votaram(S)) revelar(S, agora); }
  },
  visao(S, j) {
    const d = S.d, id = j?.id;
    if (S.tela === 'fim') return { ...d, galeria: d.galeria.map(g => ({ ...g, x: JSON.parse(g.x) })) };
    const v = { p: d.p, r: d.r, rodadas: d.rodadas, nomes: d.nomes, fechando: d.fechando };
    if (S.tela === 'desenhar') {
      const meu = j && d.quem[id];
      return { ...v, jogam: ids(S), prontos: Object.keys(d.feitos).map(Number), ...(meu ? { frase: meu.frase, entreguei: id in d.feitos, podeTrocar: !d.trocou.includes(id) } : {}) };
    }
    const o = obra(S), x = { ...v, seq: d.seq, n: d.n, de: o.de, total: d.obras.length, k: d.k };
    if (S.tela === 'placar') return x;
    const minha = !!j && o.de === id, quadro = { ...x, x: JSON.parse(o.x), ...(minha ? { frase: o.frase } : {}) };
    if (S.tela === 'titulo') return { ...quadro, faltou: d.n ? [] : d.faltou, jogam: plateia(S), prontos: Object.keys(d.resp).map(Number), ...(j && !minha ? { meu: d.resp[id] ?? null, finais: d.finais[id] ?? [] } : {}) };
    if (S.tela === 'escolher') {
      const i = j ? d.ops.findIndex(a => a.de.includes(id)) : -1;
      // Na própria opção a pessoa vê o que ela escreveu: se virasse outra redação, saberia que acertou.
      return { ...quadro, ops: d.ops.map((a, k) => k === i ? mostra(d.resp[id]) : a.t), minha: i, voto: j ? d.votos[id] ?? null : null, curti: j ? d.curti[id] ?? [] : [], jogam: plateia(S), prontos: Object.keys(d.votos).map(Number) };
    }
    const i = d.passos[d.k], a = d.ops[i], y = { ...quadro, i, t: a.t, autores: a.de, casa: !!a.casa, cairam: cairam(S, i), certa: !!a.certa, curtidas: curtiram(S, i), curti: j ? d.curti[id] ?? [] : [] };
    // Só as curtidas do que já foi aberto: a posição do verdadeiro não escapa antes.
    y.curti = y.curti.filter(k => aberto(S, k));
    return a.certa ? { ...y, frase: o.frase, resto: d.ops.flatMap((b, k) => !b.certa && b.de.length && !cairam(S, k).length ? [{ i: k, t: b.t, de: b.de, curtidas: curtiram(S, k) }] : []) } : y;
  },
};
