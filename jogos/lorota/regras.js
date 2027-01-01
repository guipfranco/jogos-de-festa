import { ativos, exige, mix, normal, pessoa, prazo, sorteia, texto } from '../../nucleo.js';
import info from '../../public/jogos/lorota/info.js';
import { PERGUNTAS } from './conteudo.js';

// Com muita opção, alguém lê todas em voz alta: mais tempo.
const ESCOLHER = 30, ESCOLHER_MUITAS = 45, REVELAR = 12, MINIMO = 4, ULTIMA = 3, INSISTIU = 2;
const PRONTAS = PERGUNTAS.map((_, i) => i);
// "A pé", "a cavalo": aqui o "a" não é artigo.
const ARTIGO = /^(?:(?:uma?|uns|umas|os?|as)\s+|a\s+(?!(?:p[eé]|cavalo|m[aã]o|nado|jato|vapor|g[aá]s|s[oó]s|dois|tr[eê]s|gente)(?:\s|$)))(?=\S)/i;
const LIGA = ['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'em', 'no', 'na'];
const limpa = t => { const s = texto(t, 80).replace(/^[\s"'“”‘’«».,;:!?…()-]+|[\s"'“”‘’«».,;:!?…()-]+$/g, ''); return s.replace(ARTIGO, ''); };
// Duas respostas são a mesma se só mudam artigo, acento, maiúscula, pontuação ou plural simples.
export const chave = t => limpa(t).split(/[\s-]+/).map(p => normal(p).replace(/(?<=..)s$/, '')).join('');
const palavras = t => limpa(t).split(/[\s-]+/).map(p => normal(p).replace(/(?<=..)s$/, '')).filter(p => p && !LIGA.includes(p));
const dentro = (item, resp) => { const p = palavras(item); return p.length > 0 && p.every(x => resp.includes(x)); };
// Igual à verdade, ou com ela dentro ("semáforo de trânsito"): apareceria duas vezes, e quem escolhesse a segunda perderia o ponto.
export function perto(t, q) {
  const k = chave(t), r = palavras(t);
  return [q.verdade, ...q.tambem].some(v => chave(v) === k || v[0] !== '=' && dentro(v, r));
}
// Todas as opções saem com a mesma cara, para a forma não entregar a verdade.
export function mostra(t, nome) {
  let s = limpa(t);
  if (s.length > 3 && s === s.toUpperCase()) s = s.toLowerCase();
  if (nome) return s.toLowerCase().replace(/[^\s-]+/g, (p, i) => i && LIGA.includes(p) ? p : p[0].toUpperCase() + p.slice(1));
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const atual = S => PERGUNTAS[S.d.perguntas[S.d.n]];
const vale = S => S.d.n === S.d.perguntas.length - 1 ? ULTIMA : 1;
const ganha = (S, id, pts) => { const j = pessoa(S, id); if (j) { j.pontos += pts; S.d.ganhos[id] = (S.d.ganhos[id] ?? 0) + pts; } };

function escrever(S, agora) { S.tela = 'escrever'; Object.assign(S.d, { resp: {}, ideias: {}, quase: {}, ops: [], votos: {}, passos: [], p: 0, ganhos: {} }); prazo(S, agora, S.cfg.tempo); }
function escolher(S, agora) {
  const q = atual(S), ops = [];
  for (const [id, t] of Object.entries(S.d.resp)) { const igual = ops.find(o => chave(o.t) === chave(t)); igual ? igual.de.push(+id) : ops.push({ t: mostra(t, q.nome), de: [+id] }); }
  // Completa com as prontas; as que já viraram ideia de alguém ficam por último, porque essa pessoa sabe que é mentira.
  const dadas = Object.values(S.d.ideias ?? {}), prontas = mix(q.mentiras).sort((a, b) => dadas.includes(a) - dadas.includes(b));
  for (const t of prontas) if (ops.length < MINIMO - 1 && !ops.some(o => chave(o.t) === chave(t))) ops.push({ t: mostra(t, q.nome), de: [] });
  ops.push({ t: mostra(q.verdade, q.nome), de: [], certa: true });
  S.d.ops = mix(ops); S.tela = 'escolher'; prazo(S, agora, ops.length > 6 ? ESCOLHER_MUITAS : ESCOLHER);
}
// A ideia do jogo, mandada sem mudar, vale como uma pessoa enganada, por mais gente que caia.
const sabia = (S, id) => (S.d.quase?.[id] ?? 0) >= INSISTIU;
const naIdeia = (S, id) => { const i = S.d.ideias?.[id], r = S.d.resp[id]; return !!i && r !== undefined && chave(i) === chave(r); };
const cairam = (S, i) => Object.keys(S.d.votos).filter(id => S.d.votos[id] === i).map(Number);
function revelar(S, agora) {
  const { ops } = S.d, certa = ops.findIndex(o => o.certa);
  // Da mentira que enganou menos para a que enganou mais; a verdade fecha.
  S.d.passos = [...mix(ops.keys()).filter(i => i !== certa && cairam(S, i).length).sort((a, b) => cairam(S, a).length - cairam(S, b).length), certa];
  S.d.p = -1; S.tela = 'revelar'; passo(S, agora);
}
// Os pontos entram junto com cada revelação: o placar aparece no menu e contaria o fim antes da hora.
function passo(S, agora) {
  const i = S.d.passos[++S.d.p], o = S.d.ops[i], quem = cairam(S, i);
  if (o.certa) { for (const id of quem) if (!sabia(S, id)) ganha(S, id, 2 * vale(S)); return prazo(S, agora, null); }
  for (const id of o.de) ganha(S, id, (naIdeia(S, id) ? Math.min(1, quem.length) : quem.length) * vale(S));
  if (o.de.length && quem.length > (S.d.melhor?.n ?? 0)) S.d.melhor = { t: o.t, de: o.de.map(id => pessoa(S, id)?.nome).filter(Boolean), n: quem.length, frase: atual(S).frase };
  prazo(S, agora, REVELAR);
}
function avanca(S, agora) {
  if (S.tela === 'escrever') escolher(S, agora);
  else if (S.tela === 'escolher') revelar(S, agora);
  else if (S.tela === 'revelar' && S.d.p < S.d.passos.length - 1) passo(S, agora);
  else if (S.d.n === S.d.perguntas.length - 1) { S.tela = 'fim'; prazo(S, agora, null); }
  else if (S.tela === 'revelar') { S.tela = 'placar'; S.d.p++; prazo(S, agora, null); }
  else { S.d.n++; escrever(S, agora); }
}
// De onde veio cada ponto desta pergunta: v, por achar a verdade; m, pelas n pessoas que caíram na mentira.
const motivo = (S, id) => {
  const { ops, votos } = S.d, achou = !!ops[votos[id]]?.certa, k = ops.findIndex(o => o.de.includes(id)), n = k < 0 ? 0 : cairam(S, k).length, ideia = naIdeia(S, id);
  return { v: achou && !sabia(S, id) ? 2 * vale(S) : 0, sabia: achou && sabia(S, id), n, m: (ideia ? Math.min(1, n) : n) * vale(S), ideia };
};
const todos = (S, feito) => ativos(S).every(j => feito[j.id] !== undefined);

export default {
  info,
  comeca(S, agora) { S.d = { perguntas: sorteia(S, 'lorota', PRONTAS, S.cfg.perguntas), n: 0, melhor: null }; escrever(S, agora); },
  acoes: {
    escrever(S, j, m, agora) {
      exige(S.tela === 'escrever', 'Agora não é hora de escrever.'); exige(S.d.resp[j.id] === undefined, 'Você já mandou a sua mentira.');
      exige(typeof m.t === 'string', 'Escreva a sua mentira.'); const t = texto(m.t, 40), k = chave(t), q = atual(S); exige(k, 'Escreva a sua mentira.');
      if (perto(t, q)) {
        // Envio automático do fim do tempo: some calado. Um aviso agora contaria a verdade logo antes da escolha.
        if (m.auto === true) return;
        // Uma vez é acaso. Quem insiste já sabe a resposta: nesta pergunta, achar a verdade deixa de dar ponto a essa pessoa.
        const n = (d => d[j.id] = (d[j.id] ?? 0) + 1)(S.d.quase ??= {});
        exige(false, n < INSISTIU ? 'Perto demais da verdade. Invente outra, bem diferente.' : 'De novo perto da verdade. Nesta pergunta, achar a verdade não te dá mais pontos.');
      }
      S.d.resp[j.id] = t; if (todos(S, S.d.resp)) avanca(S, agora);
    },
    // Para quem trava: uma das mentiras prontas, de preferência uma que ninguém recebeu nem escreveu.
    ideia(S, j) {
      const d = S.d; exige(S.tela === 'escrever', 'Agora não é hora de escrever.'); exige(d.resp[j.id] === undefined, 'Você já mandou a sua mentira.');
      d.ideias ??= {}; exige(!d.ideias[j.id], 'Você já pegou uma ideia.');
      const usos = t => Object.values(d.ideias).filter(x => x === t).length + Object.values(d.resp).filter(x => chave(x) === chave(t)).length;
      d.ideias[j.id] = mix(atual(S).mentiras).sort((a, b) => usos(a) - usos(b))[0];
    },
    // "escolher" já é ação de quem criou a sala (trocar de jogo).
    votar(S, j, m, agora) {
      exige(S.tela === 'escolher', 'Agora não é hora de escolher.'); exige(S.d.votos[j.id] === undefined, 'Você já escolheu.');
      const i = ['string', 'number'].includes(typeof m.i) && /^\d{1,2}$/.test(m.i) ? Number(m.i) : -1, o = S.d.ops[i]; exige(o, 'Escolha uma das opções.'); exige(!o.de.includes(j.id), 'Essa é a sua mentira. Escolha outra.');
      S.d.votos[j.id] = i; if (todos(S, S.d.votos)) avanca(S, agora);
    },
    // Botão de qualquer pessoa. Se duas tocam juntas, o segundo toque é da tela anterior e não pula nada.
    seguinte(S, j, m, agora) {
      if (Number.isInteger(m.n) && m.n < S.d.n) return;
      exige(['revelar', 'placar'].includes(S.tela), 'Ainda não dá para passar.');
      if (m.n === S.d.n && m.p === S.d.p) avanca(S, agora);
    },
  },
  segue: avanca,
  saiu(S, j, agora) {
    // A mentira de quem saiu continua na mesa, sem dono que pontue. Na revelação nada muda: já está tudo escolhido.
    if (S.tela === 'escrever') { delete S.d.resp[j.id]; delete S.d.ideias?.[j.id]; if (todos(S, S.d.resp)) avanca(S, agora); }
    else if (S.tela === 'escolher') { delete S.d.votos[j.id]; if (todos(S, S.d.votos)) avanca(S, agora); }
  },
  visao(S, j) {
    const d = S.d, q = atual(S), v = { n: d.n, total: d.perguntas.length, frase: q.frase, vale: vale(S), melhor: S.tela === 'fim' ? d.melhor : undefined };
    if (S.tela === 'escrever') return { ...v, prontos: Object.keys(d.resp).map(Number), minha: j ? d.resp[j.id] ?? null : null, ideia: j ? d.ideias?.[j.id] ?? null : null };
    if (S.tela === 'escolher') return { ...v, ops: d.ops.map(o => o.t), prontos: Object.keys(d.votos).map(Number), minha: j ? d.ops.findIndex(o => o.de.includes(j.id)) : -1, voto: j ? d.votos[j.id] ?? null : null };
    if (S.tela === 'revelar') {
      const i = d.passos[d.p], o = d.ops[i], x = { ...v, p: d.p, t: o.t, de: o.de, daIdeia: o.de.filter(id => naIdeia(S, id)), cairam: cairam(S, i), certa: !!o.certa, pts: Object.fromEntries(o.certa ? [] : o.de.map(id => [id, (naIdeia(S, id) ? Math.min(1, cairam(S, i).length) : cairam(S, i).length) * vale(S)])) };
      return o.certa ? { ...x, sabiam: x.cairam.filter(id => sabia(S, id)), verdade: q.verdade, explica: q.explica, resto: d.ops.filter((a, k) => !a.certa && a.de.length && !cairam(S, k).length).map(a => ({ t: a.t, de: a.de })) } : x;
    }
    if (S.tela === 'placar') return { ...v, p: d.p, ganhos: d.ganhos, motivos: Object.fromEntries(ativos(S).map(a => [a.id, motivo(S, a.id)])), proximaUltima: d.n === d.perguntas.length - 2 };
    return v;
  },
};
