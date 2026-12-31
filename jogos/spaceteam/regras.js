import info from '../../public/jogos/spaceteam/info.js';
import { Recusa, exige, mix, normal, ativos, prazo } from '../../nucleo.js';
import { NOMES, BOMBAS, ESCOLHAS, VERBOS, TRECHOS, ULTIMO } from './conteudo.js';

// S.d: { n: trecho, total, nome, saude: 0 a 100, feito, meta, pain: { id: [controle] }, ord: { id: ordem }, res: { id: 1 ou 0, como acabou a ordem anterior },
//        toa: { id: toques à toa }, conta: { id: [mexeu, pediu] }, quando: [em que ponto do trecho vem imprevisto], ja: últimos imprevistos,
//        po: { id: k } poeira no painel, ruim: { id: ordens com chiado }, nota: o imprevisto de agora, susto, prontos, sarou, venceu, k }
// controle: { i, q: 'b' botão | 'm' bomba | 'c' chave | 's' seletor | 'e' escolha, n: posição na lista de nomes, v: valor, w: verbo }
// ordem: { c: controle, v: valor pedido, t: duração em ms, r, k }
// TEMPO: r conta em relação a S.fimEm, que é sempre a ordem que vence primeiro (r = 0). Assim a pausa da base, que só guarda S.fimEm, leva todas juntas.
// Durante o susto as ordens ficam paradas e r é o que falta de cada uma.
export const DIF = { calma: { t: 15, q: .94, dano: 17 }, normal: { t: 12.5, q: .92, dano: 21 }, doida: { t: 10.5, q: .9, dano: 23 } };
const POR = 8, SARA = 18, MIN = 4.5, JUNTOS = 1500, LISTA = { b: NOMES, c: NOMES, s: NOMES, m: BOMBAS, e: ESCOLHAS };
const MULTA = 10, PREMIO = 5;
const uma = l => l[Math.floor(Math.random() * l.length)], ids = S => ativos(S).map(j => j.id), passou = () => { throw new Recusa('Já foi.', 'passou'); };
const todosC = d => Object.values(d.pain).flat(), acha = (d, i) => todosC(d).find(c => c.i === i);
const fere = (d, x) => { d.saude = Math.max(0, Math.round((d.saude - x) * 10) / 10); };
export const segundos = (S, n) => { const f = DIF[S.cfg.dificuldade]; return Math.max(MIN, (f.t + (ids(S).length - 2) * .25) * f.q ** (n - 1)); };

// Parecido de ouvido: palavra comprida em comum ou o mesmo começo.
const pedacos = n => n.split(/[\s-]+/).map(normal).filter(p => p.length > 3).map(p => p.slice(0, 5));
export const parecidos = (a, b) => normal(a).slice(0, 3) === normal(b).slice(0, 3) || pedacos(a).some(p => pedacos(b).includes(p));

// Linhas do painel: cheia (seletor ou escolha) ou dupla (botão, chave, bomba). No máximo quatro, para caber inteiro na tela pequena.
function linhas(n, gente) {
  const q = Math.min(gente > 4 ? 3 : 4, 2 + (gente < 4 ? 1 : 0) + Math.floor(n / 3)), cheias = q > 2 && (q === 4 || Math.random() < .5) ? 2 : 1;
  return [...Array(cheias).fill(0).flatMap(() => [n > 1 && Math.random() < .5 ? 'e' : 's']), ...Array(q - cheias).fill(0).flatMap(() => n > 2 && Math.random() < .35 ? ['m', uma(['b', 'c'])] : mix(['b', 'c']))];
}
function montaPaineis(S) {
  const d = S.d, gente = ids(S), usados = [], antes = d.antes ?? [], saco = {};
  const pega = q => {
    const L = LISTA[q], chave = L === NOMES ? 'n' : q; saco[chave] ??= mix(L.map((_, i) => i)).sort((a, b) => antes.includes(L[a][1]) - antes.includes(L[b][1]));
    const s = saco[chave], k = s.findIndex(i => !usados.some(u => parecidos(u, L[i][1]))), [i] = s.splice(Math.max(0, k), 1); usados.push(L[i][1]); return i;
  };
  d.pain = {};
  for (const id of gente) d.pain[id] = linhas(d.n, gente.length).map(q => ({ i: ++d.k, q, n: pega(q), ...q === 'b' && { w: Math.floor(Math.random() * VERBOS.length) }, ...!'bm'.includes(q) && { v: Math.floor(Math.random() * tam(q)) } }));
  d.antes = usados;
}
const tam = q => q === 'c' ? 2 : q === 's' ? 6 : 3;

function abreTrecho(S, agora) {
  const d = S.d, g = ids(S); d.n++; d.nome = d.n === d.total ? ULTIMO : TRECHOS[(d.n - 1) % TRECHOS.length]; d.feito = 0; d.meta = POR * g.length;
  Object.assign(d, { ord: {}, res: {}, toa: {}, po: {}, ruim: {}, nota: null, susto: null, prontos: [], recem: {} });
  const q = d.n < 2 ? 0 : d.n < 4 ? 1 : 2; d.quando = Array.from({ length: q }, (_, i) => Math.round(d.meta * (i + .8) / (q + .6)));
  montaPaineis(S); S.tela = 'preparar'; prazo(S, agora, d.n === 1 ? 20 : 12);
}
function fim(S, agora, venceu) { S.d.venceu = venceu; S.d.susto = null; S.tela = 'fim'; prazo(S, agora, null); }
function acabaTrecho(S, agora) {
  const d = S.d; if (d.n >= d.total) return fim(S, agora, true);
  const antes = d.saude; d.saude = Math.min(100, d.saude + SARA); d.sarou = Math.round(d.saude - antes); abreTrecho(S, agora);
}

// Roda f com os vencimentos em hora de relógio e, no fim, volta a guardá-los em relação ao próximo prazo.
function comHoras(S, agora, base, f) {
  const d = S.d; for (const o of Object.values(d.ord)) o.r += base;
  f(); if (!['voo', 'susto'].includes(S.tela)) return;
  const l = Object.values(d.ord); let zero = agora;
  if (S.tela === 'voo') { prazo(S, agora, Math.max(1, Math.min(...l.map(o => o.r)) - agora) / 1000); zero = S.fimEm; }
  for (const o of l) o.r = Math.max(0, Math.round(o.r - zero));
}
// Ordem nova: controle que existe, que ninguém mais está pedindo, num valor diferente do atual. Quase sempre no painel de outra pessoa.
function novaOrdem(S, id, agora) {
  const d = S.d, velha = d.ord[id]?.c; delete d.ord[id]; const pedidos = Object.values(d.ord).map(o => o.c);
  const livres = l => l.filter(c => !pedidos.includes(c.i) && c.i !== velha), meus = livres(d.pain[id]), outros = livres(Object.entries(d.pain).filter(([k]) => +k !== id).flatMap(([, l]) => l));
  const c = uma(outros.length && (!meus.length || Math.random() < .88) ? outros : meus), t = Math.round(segundos(S, d.n) * 1000);
  d.ord[id] = { c: c.i, t, r: agora + t, k: ++d.k };
  if ('v' in c) d.ord[id].v = uma([...Array(tam(c.q)).keys()].filter(v => v !== c.v));
}
function venceu(S, id, agora) {
  const d = S.d; d.recem[d.ord[id].c] = agora; fere(d, DIF[S.cfg.dificuldade].dano / ids(S).length); d.res[id] = 0; baixaChiado(d, id);
  if (!d.saude) return fim(S, agora, false); novaOrdem(S, id, agora);
}
const baixaChiado = (d, id) => { if (d.ruim[id] && !--d.ruim[id]) delete d.ruim[id]; };
function cumpriu(S, id, por, agora) {
  const d = S.d; d.recem[d.ord[id].c] = agora; d.feito++; d.res[id] = 1; d.conta[por][0]++; d.conta[id][1]++; baixaChiado(d, id);
  if (d.nota && d.feito >= d.nota.ate) d.nota = null;
  if (d.feito >= d.meta) return acabaTrecho(S, agora);
  novaOrdem(S, id, agora);
  if (d.quando.length && d.feito >= d.quando[0]) { d.quando.shift(); imprevisto(S, agora); }
}

// Três sustos param tudo e pedem a turma inteira; três estorvos atrapalham sem parar o jogo.
export const TIPOS = ['poeira', 'segura', 'chiado', 'fila', 'troca', 'calado'];
function imprevisto(S, agora, tipo) {
  const d = S.d, g = ids(S); tipo ??= uma(TIPOS.filter(t => !d.ja.includes(t) && (d.n > 2 || ['poeira', 'segura'].includes(t)))) ?? 'poeira'; d.ja = [...d.ja, tipo].slice(-3);
  const alvos = mix(g).slice(0, tipo === 'troca' ? 2 : Math.ceil(g.length / 3)), nota = { o: tipo, ids: alvos, ate: d.feito + g.length + 1, k: ++d.k };
  if (tipo === 'poeira') { for (const id of alvos) d.po[id] = d.k; d.nota = nota; return; }
  if (tipo === 'chiado') { for (const id of alvos) d.ruim[id] = 3; d.nota = nota; return; }
  if (tipo === 'troca') { const [a, b] = alvos; [d.pain[a], d.pain[b]] = [d.pain[b], d.pain[a]]; d.nota = nota; return; }
  d.susto = { o: tipo, k: d.k, ok: [] }; S.tela = 'susto';
  if (tipo === 'segura') d.susto.em = {};
  if (tipo === 'fila') { const n = mix(Array.from({ length: 98 }, (_, i) => i + 2)).slice(0, g.length); d.susto.num = Object.fromEntries(g.map((id, i) => [id, n[i]])); }
  prazo(S, agora, tipo === 'calado' ? 6 : tipo === 'segura' ? 12 : 8 + g.length * 1.5);
}
function acabaSusto(S, agora, bom) {
  const d = S.d, o = d.susto.o; d.nota = { o: bom ? 'escapou' : 'bateu', de: o, ids: [], ate: d.feito + 3, k: ++d.k }; d.susto = null;
  if (bom) d.saude = Math.min(100, d.saude + PREMIO); else fere(d, MULTA);
  if (!d.saude) return fim(S, agora, false);
  comHoras(S, agora, agora, () => { S.tela = 'voo'; });
}
const daVez = s => +Object.entries(s.num).filter(([id]) => !s.ok.includes(+id)).sort((a, b) => a[1] - b[1])[0]?.[0];
const decola = (S, agora) => { S.tela = 'voo'; S.d.prontos = []; comHoras(S, agora, agora, () => ids(S).forEach(id => novaOrdem(S, id, agora))); };

// Rádio com chiado: some mais ou menos um terço das letras do meio, sempre as mesmas para a mesma ordem.
const chia = (t, k) => t.replace(/\p{L}+/gu, (p, em) => p.length < 4 ? p : [...p].map((l, i) => i && i < p.length - 1 && (k * 7 + (em + i) * 5) % 3 === 0 ? '·' : l).join(''));
const nomeC = c => LISTA[c.q][c.n];
function lei(c, o) {
  const [a, nome, op] = nomeC(c);
  return { a, nome, faz: c.q === 'b' ? VERBOS[c.w] : c.q === 'm' ? 'Bombeie' : c.q === 'c' ? o.v ? 'Acenda' : 'Apague' : 'Ponha', ...c.q === 's' && { em: 'no ' + o.v }, ...c.q === 'e' && { em: 'em ' + op[o.v] } };
}

export default {
  info,
  comeca(S, agora) {
    S.d = { n: 0, total: S.cfg.trechos, saude: 100, ja: [], conta: Object.fromEntries(ids(S).map(id => [id, [0, 0]])), venceu: false, k: 0, sarou: 0 }; abreTrecho(S, agora);
  },
  acoes: {
    pronto(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'preparar', 'O jogo já passou dessa etapa.'); if (d.prontos.includes(j.id)) passou();
      d.prontos.push(j.id); if (ids(S).every(id => d.prontos.includes(id))) decola(S, agora);
    },
    mexer(S, j, m, agora) {
      const d = S.d; if (S.tela !== 'voo') passou(); exige(Number.isInteger(m.i), 'Toque num controle do seu painel.');
      // Trecho virou ou o painel trocou de mão no caminho do toque: não é culpa de ninguém.
      const c = d.pain[j.id].find(x => x.i === m.i); if (!c) passou();
      if ('v' in c) { exige(Number.isInteger(m.v) && m.v >= 0 && m.v < tam(c.q), 'Esse controle não vai até aí.'); if (m.v === c.v) passou(); c.v = m.v; }
      const e = Object.entries(d.ord).find(([, o]) => o.c === c.i && (!('v' in c) || o.v === c.v));
      if (e) return comHoras(S, agora, S.fimEm, () => cumpriu(S, +e[0], j.id, agora));
      // Uns toques a mais acontecem, e quem chega logo depois de a ordem acabar não tem culpa. De três em três, custa.
      if (agora - (d.recem[c.i] ?? -1e9) < 2500 || Object.values(d.ord).some(o => o.c === c.i)) return;
      d.toa[j.id] = (d.toa[j.id] ?? 0) + 1; if (d.toa[j.id] % 3) return;
      fere(d, 2); d.nota = { o: 'toa', ids: [j.id], ate: d.feito + 2, k: ++d.k }; if (!d.saude) fim(S, agora, false);
    },
    agarra(S, j, m, agora) {
      const d = S.d, s = d.susto; if (S.tela !== 'susto' || m.k !== s.k) passou();
      if (s.o === 'calado') { acabaSusto(S, agora, false); d.nota.ids = [j.id]; return; }
      if (s.o === 'segura') { s.em[j.id] = agora; if (ids(S).every(id => agora - (s.em[id] ?? -1e9) <= JUNTOS)) acabaSusto(S, agora, true); return; }
      if (s.ok.includes(j.id)) passou();
      if (daVez(s) !== j.id) { s.ok = []; s.erro = j.id; return; }
      s.ok.push(j.id); s.erro = null; if (s.ok.length === ids(S).length) acabaSusto(S, agora, true);
    },
  },
  // Chamado pelo relógio (a ordem que vence primeiro venceu) ou pelo botão "Seguir" (pula até esse mesmo instante): a conta é a mesma.
  segue(S, agora) {
    const d = S.d;
    if (S.tela === 'preparar') return decola(S, agora);
    if (S.tela === 'susto') return acabaSusto(S, agora, d.susto.o === 'calado');
    if (S.tela === 'voo') comHoras(S, agora, agora, () => venceu(S, +Object.entries(d.ord).sort((a, b) => a[1].r - b[1].r)[0][0], agora));
  },
  saiu(S, j, agora) {
    const d = S.d; for (const k of ['pain', 'ord', 'res', 'toa', 'po', 'ruim']) delete d[k][j.id]; d.prontos = d.prontos.filter(id => id !== j.id);
    if (d.nota?.ids.includes(j.id)) d.nota = null;
    d.meta = POR * ids(S).length; d.quando = d.quando.filter(q => q < d.meta);
    if (S.tela === 'preparar') { if (ids(S).every(id => d.prontos.includes(id))) decola(S, agora); return; }
    const refaz = () => { for (const id of ids(S)) if (!acha(d, d.ord[id].c)) novaOrdem(S, id, agora); };
    if (S.tela === 'voo') return comHoras(S, agora, S.fimEm, () => d.feito >= d.meta ? acabaTrecho(S, agora) : refaz());
    comHoras(S, agora, agora, refaz); const s = d.susto; s.ok = s.ok.filter(id => id !== j.id); if (s.erro === j.id) s.erro = null; for (const k of ['em', 'num']) if (s[k]) delete s[k][j.id];
    // Quem fica no susto resolve o resto; se só faltava essa pessoa, acabou bem. O trecho cheio fecha na próxima ordem.
    if (s.o === 'fila' && s.ok.length === ids(S).length || s.o === 'segura' && ids(S).every(id => s.em[id] && agora - s.em[id] <= JUNTOS)) acabaSusto(S, agora, true);
  },
  visao(S, j) {
    const d = S.d, id = j?.id, joga = !!d.pain[id], v = { n: d.n, total: d.total, nome: d.nome, saude: d.saude, feito: d.feito, meta: d.meta, sarou: d.sarou, venceu: d.venceu, nota: d.nota && { o: d.nota.o, de: d.nota.de, ids: d.nota.ids, k: d.nota.k } };
    if (S.tela === 'fim') v.conta = Object.entries(d.conta).map(([k, [a, b]]) => [+k, a, b]);
    if (S.tela === 'preparar') v.prontos = d.prontos;
    if (S.tela === 'susto') { const s = d.susto; v.susto = { o: s.o, k: s.k, feitos: s.ok.length, erro: s.erro ?? null, ...joga && s.num && { num: s.num[id], foi: s.ok.includes(id) } }; }
    if (!joga || S.tela === 'fim') return v;
    if (S.tela !== 'susto') v.painel = d.pain[id].map(c => { const [, nome, op] = nomeC(c); return { i: c.i, q: c.q, nome, v: c.v, ...op && { op }, ...c.q === 'b' && { w: VERBOS[c.w] } }; });
    const o = d.ord[id];
    if (S.tela === 'voo' && o) {
      v.ordem = { ...lei(acha(d, o.c), o), r: o.r, t: o.t, k: o.k }; if (d.ruim[id]) { v.ordem.nome = chia(v.ordem.nome, o.k); v.ruim = true; }
      v.res = d.res[id] ?? null; if (d.po[id]) v.po = d.po[id];
    }
    return v;
  },
  // Só para os testes e a simulação.
  _imprevisto: (S, agora, tipo) => comHoras(S, agora, S.fimEm, () => imprevisto(S, agora, tipo)),
};
