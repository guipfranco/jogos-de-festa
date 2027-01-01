import info, { FASES, MIN_TIMES } from '../../public/jogos/papelitos/info.js';
import { PALAVRAS } from './conteudo.js';
import { ativos, exige, mix, normal, pessoa, prazo, sorteia, texto } from '../../nucleo.js';

// Regras do Papelitos do Guilherme, com os padrões dele fixos: três fases, falta só perde o papel, pular é livre e só na primeira fase.
// S.d: { estilo: 'times' ou 'solo', time: { id: 0 ou 1 } (em times), cores: { id: 0 a 4 } (solo), papeis: [{ id, t, de }], rasc: { id: { k, l: [{ v, c }] } } (o que cada um escreve; k e c dão nome novo ao campo),
//   fase, placar: [[azul, verde] por fase], ace e ori: { id: pontos } (solo), filas: uma por time (só a primeira no solo), vezTime, pote: [ids], passou: vezes seguidas que a vez foi pulada,
//   carry: tempo que sobrou e segue para a próxima fase { time, jog, resta em ms }, saiu: [ids já adivinhados], dif: { id: vezes que voltou }, fez: { id: papéis acertados na vez dela }, mudou: quem trocou de time para não deixar ninguém sozinho, falta: acabou por falta de gente
//   turno: { k, time, jog, resta, extra, fila: [ids], itens: { id: { r: ok, volta, falta ou nada, pulos, quem } }, hist: [{ id, antes, pula }] } }
const SOBRA = 5000;
const solo = S => S.d.estilo === 'solo';
const doTime = (S, t) => ativos(S).map(j => j.id).filter(id => S.d.time[id] === t);
const papel = (S, id) => S.d.papeis.find(p => p.id === id);
const igual = t => normal(t) || t.toLowerCase();
const total = (S, t) => S.d.placar.reduce((a, f) => a + f[t], 0);
const guarda = S => S.papelitos ??= { time: {} };

// Papéis prontos que ainda não estão no pote.
function prontos(S, n) {
  const ja = new Set(S.d.papeis.map(p => igual(p.t))), l = [];
  for (let i = 0; l.length < n && i < 2000; i++) { const [t] = sorteia(S, 'papelitos', PALAVRAS, 1); if (!ja.has(igual(t))) { ja.add(igual(t)); l.push(t); } }
  return l;
}
const poe = (S, l, de) => l.forEach(t => S.d.papeis.push({ id: S.d.seq++, t, de }));
// Leva gente do time maior para o menor, menos quem está com a vez.
function equilibra(S, dif) {
  const d = S.d;
  for (;;) {
    const a = doTime(S, 0), b = doTime(S, 1), maior = a.length > b.length ? 0 : 1, [g, p] = maior ? [b, a] : [a, b];
    if (g.length - p.length < 2 || p.length >= 2 && !dif) return;
    const id = mix(g.filter(x => x !== d.turno?.jog && x !== d.carry?.jog))[0];
    d.time[id] = 1 - maior; d.mudou.push(id); d.filas = d.filas.map(f => f.filter(x => x !== id)); d.filas[1 - maior].push(id);
  }
}
function sorteiaTimes(S) { S.d.time = {}; mix(ativos(S)).forEach((j, i) => { S.d.time[j.id] = i % 2; }); }
function viraSolo(S) { Object.assign(S.d, { estilo: 'solo', time: {}, mudou: [], cores: Object.fromEntries(ativos(S).map((j, i) => [j.id, i])) }); }

function abreEscrita(S, agora) {
  const d = S.d; prazo(S, agora, null);
  if (!solo(S)) { equilibra(S); d.mudou = []; guarda(S).time = { ...d.time }; }
  if (S.cfg.origem === 'prontos') { poe(S, prontos(S, ativos(S).length * S.cfg.n), null); return comecaJogo(S, agora); }
  for (const j of ativos(S)) folha(S, j.id);
  S.tela = 'escrita';
}
const folha = (S, id, l = []) => { const k = (S.d.rasc[id]?.k ?? 0) + 1; S.d.rasc[id] = { k, l: Array.from({ length: S.cfg.n }, (_, i) => ({ v: l[i] ?? '', c: 0 })) }; };
const prontoDe = (S, id) => S.d.papeis.some(p => p.de === id);
const seTodos = (S, agora) => { if (ativos(S).every(j => prontoDe(S, j.id))) comecaJogo(S, agora); };
// Quem não terminou de escrever entra com papéis prontos.
function completa(S, agora) { for (const j of ativos(S)) if (!prontoDe(S, j.id)) poe(S, prontos(S, S.cfg.n), null); comecaJogo(S, agora); }

function comecaJogo(S, agora) {
  const d = S.d, ids = mix(ativos(S).map(j => j.id));
  Object.assign(d, { rasc: {}, fase: 0, filas: solo(S) ? [ids] : [0, 1].map(t => ids.filter(id => d.time[id] === t)), vezTime: solo(S) || Math.random() < .5 ? 0 : 1 });
  abreFase(S, agora);
}
function abreFase(S, agora) { const d = S.d; d.placar.push([0, 0]); d.pote = d.papeis.map(p => p.id); d.passou = 0; S.tela = 'fase'; prazo(S, agora, null); }
const proximo = S => S.d.carry ?? { time: S.d.vezTime, jog: S.d.filas[S.d.vezTime][0], resta: S.cfg.t * 1000 };
const roda = f => { f.push(f.shift()); };
// A fila anda para a próxima pessoa. No cada um por si, há uma fila só.
function anda(S, v, extra) { if (!extra) { const f = S.d.filas[v.time]; if (f[0] === v.jog) roda(f); } S.d.vezTime = solo(S) ? 0 : 1 - v.time; }

const podePular = S => S.d.fase === 0 && S.d.turno.fila.length > 1;
// Quem escreveu já sabe a resposta: na primeira fase, não disputa o próprio papel.
const autor = (S, id) => solo(S) && S.d.fase === 0 ? papel(S, id).de : null;
const acertos = S => Object.values(S.d.turno.itens).filter(i => i.r === 'ok').length;
function pontos(S) {
  const t = S.d.turno, p = Object.fromEntries(ativos(S).map(j => [j.id, 0]));
  for (const i of Object.values(t.itens)) if (i.r === 'ok') { if (i.quem in p) p[i.quem]++; if (t.jog in p) p[t.jog]++; }
  return p;
}
function encerra(S, agora, resta) {
  const t = S.d.turno; t.resta = resta; if (!resta && t.fila.length) t.itens[t.fila[0]] ??= { r: 'volta', pulos: 0 };
  S.tela = 'revisa'; prazo(S, agora, null);
}
// Os pontos do turno passam a valer.
function soma(S) {
  const d = S.d, t = d.turno;
  if (solo(S)) { for (const [id, n] of Object.entries(pontos(S))) { const q = +id === t.jog ? d.ori : d.ace; q[id] = (q[id] ?? 0) + n; } } else d.placar[d.fase][t.time] += acertos(S);
  for (const j of ativos(S)) j.pontos = solo(S) ? (d.ace[j.id] ?? 0) + (d.ori[j.id] ?? 0) : total(S, d.time[j.id]);
  for (const [k, i] of Object.entries(t.itens)) {
    const id = +k; if (i.r === 'ok') { d.fez[t.jog] = (d.fez[t.jog] ?? 0) + 1; if (!d.saiu.includes(id)) d.saiu.push(id); }
    d.dif[id] = (d.dif[id] ?? 0) + i.pulos + (i.r === 'ok' ? 0 : 1);
  }
  // No cada um por si, o papel empatado também sai: a resposta já foi dita.
  d.pote = d.pote.filter(id => !['ok', 'nada'].includes(t.itens[id]?.r)); d.turno = null; d.mudou = [];
}
function confirma(S, agora) {
  const d = S.d, t = d.turno; soma(S); anda(S, t, t.extra); prazo(S, agora, null);
  if (d.pote.length) { S.tela = 'vez'; return; }
  if (d.fase < FASES.length - 1 && t.resta >= SOBRA && pessoa(S, t.jog)) d.carry = { time: t.time, jog: t.jog, resta: t.resta };
  fimDaFase(S, agora);
}
function fimDaFase(S, agora) { S.tela = S.d.fase === FASES.length - 1 ? 'fim' : 'fimfase'; prazo(S, agora, null); }
function passaVez(S, agora) {
  const d = S.d, v = proximo(S), extra = !!d.carry; d.carry = null; anda(S, v, extra);
  // Todo mundo passou e ninguém jogou: a fase acaba.
  if (++d.passou >= (solo(S) ? d.filas[0].length : 2 * Math.max(d.filas[0].length, d.filas[1].length))) fimDaFase(S, agora);
}
const daVez = (S, j) => exige(S.d.turno?.jog === j.id, 'Não é a sua vez.');
const etapa = (S, ...t) => exige(t.includes(S.tela), 'O jogo já passou dessa etapa.');

export default {
  info,
  comeca(S, agora) {
    const l = ativos(S);
    S.d = { estilo: S.cfg.estilo === 'mesa' ? l.length < MIN_TIMES ? 'solo' : 'times' : S.cfg.estilo, time: {}, cores: {}, seq: 1, papeis: [], rasc: {}, fase: 0, placar: [], ace: {}, ori: {}, filas: [[], []], vezTime: 0,
      pote: [], passou: 0, carry: null, saiu: [], dif: {}, fez: {}, mudou: [], falta: false, turno: null, nTurno: 0 };
    if (solo(S)) { viraSolo(S); return abreEscrita(S, agora); }
    // Na revanche ficam os mesmos times, e quem chegou completa o menor.
    const antes = guarda(S).time, d = S.d;
    if (!l.some(j => antes[j.id] !== undefined)) sorteiaTimes(S);
    else { for (const j of l) if (antes[j.id] !== undefined) d.time[j.id] = antes[j.id]; for (const j of mix(l)) d.time[j.id] ??= doTime(S, 0).length <= doTime(S, 1).length ? 0 : 1; equilibra(S, true); d.mudou = []; }
    S.tela = 'times'; prazo(S, agora, null);
  },
  acoes: {
    trocar(S, j, m) {
      etapa(S, 'times'); const id = m.id === undefined ? j.id : m.id; exige(id === j.id || j.dev === S.host, 'Cada pessoa troca a si mesma de time.');
      exige(ativos(S).some(x => x.id === id), 'Essa pessoa já saiu.'); S.d.time[id] = 1 - S.d.time[id];
    },
    sortear(S, j) { etapa(S, 'times'); exige(j.dev === S.host, 'Só quem criou a sala pode sortear.'); sorteiaTimes(S); },
    timesProntos(S, j, m, agora) { etapa(S, 'times'); exige([0, 1].every(t => doTime(S, t).length >= 2), 'Cada time precisa de pelo menos 2 pessoas.'); abreEscrita(S, agora); },
    // Sugestão para uma linha da folha. Vale também para trocar a sugestão anterior.
    sugerir(S, j, m) {
      etapa(S, 'escrita'); exige(!prontoDe(S, j.id), 'Seus papéis já estão no pote.');
      const l = S.d.rasc[j.id].l; exige(Number.isInteger(m.i) && m.i >= 0 && m.i < l.length, 'Papel inválido.');
      const evita = l.map(x => igual(x.v)); let t; for (let i = 0; i < 50; i++) { [t] = prontos(S, 1); if (!evita.includes(igual(t))) break; } l[m.i] = { v: t, c: l[m.i].c + 1 };
    },
    papeis(S, j, m, agora) {
      etapa(S, 'escrita'); exige(!prontoDe(S, j.id), 'Seus papéis já estão no pote.');
      const l = Array.from({ length: S.cfg.n }, (_, i) => { const v = m['p' + i]; return typeof v === 'string' ? texto(v, 60) : ''; });
      const vazio = l.findIndex(t => !t); exige(vazio < 0, `Falta o papel ${vazio + 1}.`);
      const ja = new Set(S.d.papeis.map(p => igual(p.t)));
      l.forEach((t, i) => { exige(!ja.has(igual(t)), `O papel ${i + 1} já está no pote. Troque por outro.`); ja.add(igual(t)); });
      poe(S, l, j.id); seTodos(S, agora);
    },
    refazer(S, j) {
      etapa(S, 'escrita'); exige(prontoDe(S, j.id), 'Seus papéis ainda não estão no pote.');
      folha(S, j.id, S.d.papeis.filter(p => p.de === j.id).map(p => p.t)); S.d.papeis = S.d.papeis.filter(p => p.de !== j.id);
    },
    abrirFase(S) { etapa(S, 'fase'); S.tela = 'vez'; },
    proximaFase(S, j, m, agora) { etapa(S, 'fimfase'); S.d.fase++; abreFase(S, agora); },
    jogar(S, j, m, agora) {
      etapa(S, 'vez'); const d = S.d, v = proximo(S); exige(v.jog === j.id, 'Não é a sua vez.');
      d.turno = { k: ++d.nTurno, time: v.time, jog: v.jog, resta: v.resta, extra: !!d.carry, fila: mix(d.pote), itens: {}, hist: [] };
      d.carry = null; d.passou = 0; S.tela = 'joga'; prazo(S, agora, v.resta / 1000);
    },
    marca(S, j, m, agora) {
      etapa(S, 'joga'); daVez(S, j); const t = S.d.turno, id = t.fila[0];
      // Toque duplo ou atrasado: o papel já não é aquele.
      if (m.papel !== id) return;
      exige((solo(S) ? ['ok', 'nada', 'falta', 'pula'] : ['ok', 'falta', 'pula']).includes(m.r), 'Marcação inválida.');
      exige(m.r !== 'pula' || podePular(S), 'Agora não dá para pular.');
      if (solo(S) && m.r === 'ok') disputa(S, id, m.quem);
      const antes = t.itens[id] ?? null, pula = m.r === 'pula'; t.hist.push({ id, antes, pula }); t.fila.shift();
      t.itens[id] = { r: pula ? 'volta' : m.r, pulos: (antes?.pulos ?? 0) + pula, ...solo(S) && m.r === 'ok' && { quem: m.quem } };
      if (pula) t.fila.push(id); else if (!t.fila.length) encerra(S, agora, Math.max(0, S.fimEm - agora));
    },
    // n: quantas marcações a pessoa via. Toque duplo não desfaz duas.
    desfaz(S, j, m, agora) {
      etapa(S, 'joga', 'revisa'); daVez(S, j); const t = S.d.turno; if (m.n !== t.hist.length || !t.hist.length) return;
      exige(S.tela === 'joga' || t.resta > 0, 'O tempo já acabou.');
      const { id, antes, pula } = t.hist.pop(); if (pula) t.fila.pop(); t.fila.unshift(id); if (antes) t.itens[id] = antes; else delete t.itens[id];
      if (S.tela === 'revisa') { S.tela = 'joga'; prazo(S, agora, t.resta / 1000); }
    },
    corrige(S, j, m) {
      etapa(S, 'revisa'); daVez(S, j); const t = S.d.turno;
      exige(Number.isInteger(m.papel) && Object.hasOwn(t.itens, m.papel) && (solo(S) ? ['ok', 'nada', 'volta', 'falta'] : ['ok', 'volta', 'falta']).includes(m.r), 'Correção inválida.');
      if (solo(S) && m.r === 'ok') disputa(S, m.papel, m.quem);
      t.itens[m.papel] = { r: m.r, pulos: t.itens[m.papel].pulos, ...solo(S) && m.r === 'ok' && { quem: m.quem } };
    },
    // De qualquer pessoa, para o jogo não parar em quem acabou de jogar.
    valer(S, j, m, agora) { etapa(S, 'revisa'); confirma(S, agora); },
  },
  segue(S, agora) {
    if (S.tela === 'times') abreEscrita(S, agora); else if (S.tela === 'escrita') completa(S, agora); else if (S.tela === 'fase') S.tela = 'vez'; else if (S.tela === 'vez') passaVez(S, agora);
    else if (S.tela === 'joga') encerra(S, agora, 0); else if (S.tela === 'revisa') confirma(S, agora); else if (S.tela === 'fimfase') { S.d.fase++; abreFase(S, agora); }
  },
  saiu(S, j, agora) {
    const d = S.d, antes = ['times', 'escrita'].includes(S.tela);
    delete d.time[j.id]; delete d.rasc[j.id]; d.filas = d.filas.map(f => f.filter(id => id !== j.id)); d.mudou = d.mudou.filter(id => id !== j.id); if (d.carry?.jog === j.id) d.carry = null;
    if (S.tela === 'escrita') d.papeis = d.papeis.filter(p => p.de !== j.id);
    if (!solo(S) && ativos(S).length < MIN_TIMES) {
      // Não dá mais para dois times: antes de começar vira cada um por si; no meio, acaba com o placar que houver.
      if (!antes) { if (d.turno) soma(S); d.falta = true; S.tela = 'fim'; return prazo(S, agora, null); }
      viraSolo(S); if (S.tela === 'times') return abreEscrita(S, agora);
    } else if (!solo(S) && S.tela !== 'times') equilibra(S);
    if (S.tela === 'escrita') return seTodos(S, agora);
    if (S.tela === 'joga' && d.turno.jog === j.id) encerra(S, agora, 0); // O que já foi acertado vale, e qualquer pessoa segue.
  },
  visao(S, j) {
    const d = S.d, s = solo(S), id = j?.id ?? null, v = { estilo: d.estilo, cores: d.cores, times: s ? null : [doTime(S, 0), doTime(S, 1)], meu: s ? null : d.time[id] ?? null, fase: d.fase, mudou: d.mudou };
    if (S.tela === 'times') return { ...v, pronto: v.times.every(l => l.length >= 2), escreve: S.cfg.origem !== 'prontos' };
    if (S.tela === 'escrita') { const ok = ativos(S).map(x => x.id).filter(x => prontoDe(S, x)), meu = id !== null && !ok.includes(id); return { ...v, quem: ativos(S).map(x => x.id), ok, folha: meu ? d.rasc[id] : null }; }
    Object.assign(v, { placar: d.placar, tot: [total(S, 0), total(S, 1)], ace: d.ace, ori: d.ori, n: d.papeis.length, pote: d.pote.length });
    if (S.tela === 'fim') {
      const m = ativos(S).filter(x => d.fez[x.id]).sort((a, b) => d.fez[b.id] - d.fez[a.id])[0], dif = d.papeis.filter(p => d.saiu.includes(p.id) && d.dif[p.id]).sort((a, b) => d.dif[b.id] - d.dif[a.id])[0];
      // Papel que ninguém adivinhou continua em segredo, e o telão não mostra nenhum.
      return { ...v, falta: d.falta, fez: m ? { id: m.id, n: d.fez[m.id] } : null, ...j && { palavras: alfabeto(d.papeis.filter(p => d.saiu.includes(p.id)).map(p => p.t)), dificil: dif ? { t: dif.t, n: d.dif[dif.id] } : null } };
    }
    if (S.tela === 'fase' || S.tela === 'fimfase') return { ...v, sobra: d.carry && { jog: d.carry.jog, resta: d.carry.resta } };
    if (S.tela === 'vez') { const p = proximo(S); return { ...v, vez: p.jog, time: p.time, resta: p.resta }; }
    const t = d.turno, meu = id === t.jog; Object.assign(v, { vez: t.jog, k: t.k, time: t.time, restam: t.fila.length, acertos: acertos(S), total: S.cfg.t, ...s && { pts: pontos(S) } });
    if (S.tela === 'revisa') v.tempo = !t.resta;
    if (!meu) return v;
    v.hist = S.tela === 'revisa' && !t.resta ? 0 : t.hist.length;
    if (S.tela === 'revisa') v.lista = Object.entries(t.itens).map(([k, i]) => ({ id: +k, t: papel(S, +k).t, r: i.r, quem: i.quem ?? null, autor: autor(S, +k) }));
    // Pausado, o papel se esconde.
    else { v.pode = podePular(S); if (!S.resta) v.papel = { id: t.fila[0], t: papel(S, t.fila[0]).t, autor: autor(S, t.fila[0]) }; }
    return v;
  },
};
function disputa(S, id, quem) {
  exige(quem !== S.d.turno.jog && ativos(S).some(x => x.id === quem), 'Escolha quem acertou.');
  exige(quem !== autor(S, id), 'Quem escreveu o papel não disputa na primeira fase.');
}
// Ordem alfabética: não diz quem escreveu.
const alfabeto = l => l.sort((a, b) => a.localeCompare(b, 'pt-BR'));
