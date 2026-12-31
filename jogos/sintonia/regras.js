import info from '../../public/jogos/sintonia/info.js';
import { exige, texto, mix, ativos, prazo, sorteia } from '../../nucleo.js';
import { LINHAS, MAX, grafia, iguais, normal } from '../../public/jogos/sintonia/palavras.js';
import CATEGORIAS from './conteudo.js';

export const LER = 2;
const ESCOLHER = 20, PLACAR = 45, LINHA = 3;
// S.d: { pid, seq, rodada, n: categoria da rodada (1 a 3), fila: ids na ordem de escolher, estrela: extra da dupla, antes: pontos ao abrir a rodada,
//        grades: { id: [9 casas, null ou { t, ok }] }, pares: { 'a-b': vezes }, r }
// ok: null (não comparada), 'nao', 'sim' ou 'dupla'.
// r (categoria): { id, quem, cats: [2], cat, foi: ids, rasc: { id: [[casa, texto]] }, desde: quando abriu a conferência, ng: último número de grupo,
//   grupos: [{ g, itens: [{ j, c, t }], de? }] (de: os dois grupos que a sala juntou para fazer este), passos: [{ tipo, gs }], passo }
const ids = S => ativos(S).map(j => j.id);
const na = (S, tela) => exige(S.tela === tela, 'O jogo já passou dessa etapa.');
const gente = g => [...new Set(g.itens.map(x => x.j))];

function abre(S, agora) {
  const d = S.d;
  if (d.n === 3 || !d.rodada) {
    if (d.rodada >= S.cfg.rodadas) { S.tela = 'fim'; d.r = null; return prazo(S, agora, null); }
    d.rodada++; d.n = 0;
    d.grades = Object.fromEntries(ids(S).map(id => [id, Array(9).fill(null)])); d.antes = Object.fromEntries(ativos(S).map(j => [j.id, j.pontos]));
  }
  d.n++; const quem = d.fila.shift(); d.fila.push(quem);
  d.r = { id: `${d.pid}-${++d.seq}`, quem, cats: sorteia(S, 'sintonia', CATEGORIAS, 2), cat: null, foi: [], rasc: {}, grupos: [], passos: [], passo: 0 };
  S.tela = 'categoria'; prazo(S, agora, ESCOLHER);
}
function escreve(S, agora, k) { S.d.r.cat = S.d.r.cats[k]; S.tela = 'escrever'; prazo(S, agora, S.cfg.tempo); }

// Fica com o que serve: até três respostas, em casas livres, sem repetir nada da própria grade.
function limpa(S, j, casas) {
  const g = S.d.grades[j.id], bons = [], tem = g.filter(Boolean).map(x => x.t); let erro = null;
  for (const x of Array.isArray(casas) ? casas.slice(0, 3) : []) {
    const c = x?.[0], t = typeof x?.[1] === 'string' ? texto(x[1], MAX) : '';
    if (!normal(t)) erro ??= 'Escreva com letras.';
    else if (!Number.isInteger(c) || c < 0 || c > 8 || g[c] || bons.some(b => b[0] === c)) erro ??= 'Essa casa já está ocupada.';
    else if (tem.some(o => iguais(o, t))) erro ??= `Você já escreveu “${t}” nesta grade.`;
    else { bons.push([c, t]); tem.push(t); }
  }
  return { bons, erro };
}
const prontos = (S, agora) => { if (ids(S).every(id => S.d.r.foi.includes(id))) compara(S, agora); };

function compara(S, agora) {
  const d = S.d, r = d.r, grupos = [];
  for (const id of ids(S)) for (const [c, t] of r.rasc[id] ?? []) {
    d.grades[id][c] = { t, ok: null }; const x = { j: id, c, t };
    const g = grupos.find(g => g.itens.some(y => y.j !== id && iguais(y.t, t))); g ? g.itens.push(x) : grupos.push({ g: grupos.length + 1, itens: [x] });
  }
  r.grupos = mix(grupos); r.ng = grupos.length; r.rasc = {};
  // Primeiro quem ficou só, depois os grupos do maior para o menor: as duplas fecham a noite.
  const n = g => gente(g).length, sos = r.grupos.filter(g => n(g) < 2), juntos = r.grupos.filter(g => n(g) > 1).sort((a, b) => n(b) - n(a));
  r.passos = [...(sos.length ? [sos.map(g => g.g)] : []), ...juntos.map(g => [g.g])]; r.passo = 0;
  if (!r.passos.length) return confere(S, agora);
  S.tela = 'mostrar'; ritmo(S, agora);
}
const noPasso = r => r.passos[r.passo].map(k => r.grupos.find(g => g.g === k));
const ritmo = (S, agora) => { const gs = noPasso(S.d.r); prazo(S, agora, gs.length > 1 ? Math.min(12, 4 + gs.length * .6) : 4 + gente(gs[0]).length * .5); };
function anda(S, agora) { const r = S.d.r; if (++r.passo >= r.passos.length) return confere(S, agora); ritmo(S, agora); }

// Refaz as casas desta categoria e os pontos da rodada. Pode rodar quantas vezes for: nada soma duas vezes.
function conta(S) {
  const d = S.d;
  for (const g of d.r.grupos) {
    const n = gente(g).length, viu = new Set();
    // Quem tem duas respostas no mesmo grupo só ganha por uma.
    for (const x of g.itens) { const casa = d.grades[x.j]?.[x.c]; if (casa) casa.ok = n < 2 || viu.has(x.j) ? 'nao' : n === 2 ? 'dupla' : 'sim'; viu.add(x.j); }
  }
  for (const j of ativos(S)) j.pontos = d.antes[j.id] + soma(S, j.id).total;
}
function soma(S, id) {
  const g = S.d.grades[id], acertos = g.filter(c => c?.ok === 'sim' || c?.ok === 'dupla').length, duplas = g.filter(c => c?.ok === 'dupla').length;
  const linhas = LINHAS.filter(l => l.every(c => g[c]?.ok === 'sim' || g[c]?.ok === 'dupla')).length;
  return { id, acertos, duplas, linhas, total: acertos + duplas * S.d.estrela + linhas * LINHA };
}
function confere(S, agora) { conta(S); S.d.r.desde = agora; S.tela = 'conferir'; prazo(S, agora, null); }
function fecha(S, agora) {
  const d = S.d;
  for (const g of d.r.grupos) { const p = gente(g).sort((a, b) => a - b); if (p.length === 2) d.pares[p.join('-')] = (d.pares[p.join('-')] ?? 0) + 1; }
  if (d.n < 3) return abre(S, agora);
  S.tela = 'placar'; prazo(S, agora, PLACAR);
}
const separavel = g => !!g.de || new Set(g.itens.map(x => grafia(x.t))).size > 1;

export default {
  info,
  comeca(S, agora) {
    S.d = { pid: agora, seq: 0, rodada: 0, n: 0, fila: mix(ids(S)), estrela: ativos(S).length === 3 ? 1 : 2, antes: {}, grades: {}, pares: {}, r: null };
    abre(S, agora);
  },
  acoes: {
    categoria(S, j, m, agora) {
      na(S, 'categoria'); const r = S.d.r; exige(m.id === r.id, 'As categorias mudaram.'); exige(j.id === r.quem, 'Desta vez outra pessoa escolhe.');
      exige(m.k === 0 || m.k === 1, 'Escolha uma das duas.'); escreve(S, agora, m.k);
    },
    // O celular manda o que já está escrito, aos poucos: se o tempo acaba ou a tela apaga, vale o último.
    rascunho(S, j, m) { const r = S.d.r; if (S.tela === 'escrever' && m.id === r.id && !r.foi.includes(j.id)) r.rasc[j.id] = limpa(S, j, m.casas).bons; },
    enviar(S, j, m, agora) {
      na(S, 'escrever'); const r = S.d.r; exige(m.id === r.id, 'A categoria mudou.'); exige(!r.foi.includes(j.id), 'Suas respostas já foram.');
      const { bons, erro } = limpa(S, j, m.casas); exige(!erro, erro); exige(bons.length === 3, 'Escreva três respostas.');
      r.rasc[j.id] = bons; r.foi.push(j.id); prontos(S, agora);
    },
    adiante(S, j, m, agora) { na(S, 'mostrar'); if (m.id === S.d.r.id && m.passo === S.d.r.passo) anda(S, agora); },
    // Se outra pessoa mexeu antes, o toque não faz nada.
    juntar(S, j, m) {
      na(S, 'conferir'); const r = S.d.r, a = r.grupos.find(g => g.g === m.x), b = r.grupos.find(g => g.g === m.y); if (m.id !== r.id || !a || !b || a === b) return;
      a.de = [{ ...a }, b]; a.itens = [...a.itens, ...b.itens]; r.grupos = r.grupos.filter(g => g !== b); conta(S);
    },
    // Desfaz só a última junção. Grupo que ninguém juntou à mão se separa pela grafia. Número novo: o segundo toque de outra pessoa não desfaz mais uma.
    separar(S, j, m) {
      na(S, 'conferir'); const r = S.d.r, i = r.grupos.findIndex(g => g.g === m.x); if (m.id !== r.id || i < 0 || !separavel(r.grupos[i])) return;
      r.ng ??= Math.max(...r.grupos.map(g => g.g));
      const g = r.grupos[i], partes = g.de ?? Object.values(Object.groupBy(g.itens, x => 'n' + grafia(x.t))).map(itens => ({ itens }));
      r.grupos.splice(i, 1, ...partes.map(p => ({ ...p, g: ++r.ng }))); conta(S);
    },
    proxima(S, j, m, agora) { exige(['conferir', 'placar'].includes(S.tela) && m.id === S.d.r.id, 'O jogo já seguiu.');
      if (S.tela === 'placar') return abre(S, agora);
      // O toque atrasado em "Próxima" cai neste botão: nos primeiros segundos ele não vale.
      exige(!(agora - S.d.r.desde < LER * 1000), 'Confiram as respostas primeiro.'); fecha(S, agora);
    },
  },
  segue(S, agora) {
    ({ categoria: () => escreve(S, agora, Math.floor(Math.random() * 2)), escrever: () => compara(S, agora), mostrar: () => anda(S, agora), conferir: () => fecha(S, agora), placar: () => abre(S, agora) })[S.tela]?.();
  },
  saiu(S, j, agora) {
    const d = S.d, r = d.r; d.fila = d.fila.filter(id => id !== j.id);
    // O que a pessoa já tinha escrito e combinou com alguém continua valendo para quem ficou.
    delete d.grades[j.id]; if (!r) return; delete r.rasc[j.id]; r.foi = r.foi.filter(id => id !== j.id);
    if (S.tela === 'categoria' && r.quem === j.id) { r.quem = d.fila.shift(); d.fila.push(r.quem); prazo(S, agora, ESCOLHER); }
    if (S.tela === 'escrever') prontos(S, agora);
  },
  visao(S, j) {
    const d = S.d, r = d.r, v = { rodada: d.rodada, rodadas: S.cfg.rodadas, n: d.n, estrela: d.estrela };
    if (S.tela === 'fim') { v.pares = Object.entries(d.pares).map(([k, n]) => ({ ids: k.split('-').map(Number), n })).filter(p => p.ids.every(id => ids(S).includes(id))); return v; }
    v.id = r.id; v.quem = r.quem; if (j) v.grade = d.grades[j.id];
    if (S.tela === 'categoria') { v.cats = r.cats; v.vez = r.quem; return v; }
    v.cat = r.cat;
    if (S.tela === 'escrever') {
      v.jogam = ids(S); v.foi = r.foi;
      if (j) { v.rasc = r.rasc[j.id] ?? []; v.fui = r.foi.includes(j.id); if (!v.fui) v.vez = j.id; }
    }
    // Cada grafia uma vez, a mais usada primeiro.
    const lado = g => ({ g: g.g, textos: Object.values(Object.groupBy(g.itens, x => 'n' + grafia(x.t))).sort((a, b) => b.length - a.length || a[0].t.length - b[0].t.length).map(l => l[0].t), quem: gente(g) });
    // Só o que já foi revelado: quem abre as ferramentas do navegador não se adianta.
    if (S.tela === 'mostrar') Object.assign(v, { passo: r.passo, de: r.passos.length, gs: noPasso(r).map(lado) });
    if (S.tela === 'conferir') v.libera = r.desde + LER * 1000;
    if (S.tela === 'conferir') v.gs = r.grupos.map(g => ({ ...lado(g), separa: separavel(g) }));
    if (S.tela === 'placar') { v.somas = ids(S).map(id => ({ ...soma(S, id), casas: d.grades[id].map(c => c?.ok ?? 'nao') })); v.ultima = d.rodada >= S.cfg.rodadas; }
    return v;
  },
};
