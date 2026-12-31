import info from '../../public/jogos/teeko/info.js';
import { compacta, valida } from '../../public/jogos/rabisco/desenho.js';
import { PANOS } from '../../public/jogos/teeko/camiseta.js';
import { ativos, exige, mix, pessoa, prazo, sorteia, sorteiaPacotes, texto } from '../../nucleo.js';
import { CASA, DESENHOS, FRASES } from './conteudo.js';

export const LETRAS = 40, FRASE = 30, MONTAR = 80, LUTA = 25, GOLPE = 10, CAMPEA = 30, OP_D = 3, OP_F = 4, MINI = 2400;
// Pontos de quem montou, de quem desenhou e de quem escreveu.
const VITORIA = [2, 1, 1], TITULO = [4, 2, 2], FINAL = [6, 3, 3];
// S.d = { p: partida, r: torneio, rodadas, passo, nomes, pede: { d, f }, fez: { id: { d, f } }, ideia: { id: { d, f } },
//   desenhos: [{ de: id ou 0 (da casa), x: texto JSON, r, vezes, u: usado }], frases: [{ de, t, r, vezes, u }],
//   op: { id: { d: [índices], f: [índices] } }, camisas: [{ de, d, f, c, r, v: vitórias, so: montada pelo jogo, visto: autoria já aberta }],
//   fila: [camisas que faltam lutar], ringue: [dona do ringue, desafiante], luta, lutas, votos: { id: 0 ou 1 }, res, campeas, ganho }
// O desenho fica como texto JSON: o Durable Object grava lista de números em até três vezes o tamanho do texto.
const ids = S => ativos(S).map(j => j.id);
const vai = (S, agora, tela, seg) => { S.tela = tela; S.d.passo++; prazo(S, agora, seg); };
const ultimo = d => d.r === d.rodadas;

function oficina(S, agora) {
  const d = S.d; d.r++; d.pede = d.r === 1 ? { d: 2, f: 3 } : { d: 1, f: 2 };
  Object.assign(d, { fez: Object.fromEntries(ids(S).map(id => [id, { d: 0, f: 0 }])), ideia: {}, op: {}, fila: [], ringue: [], votos: {}, res: null, ganho: [] });
  vai(S, agora, 'desenhar', S.cfg.desenhar * d.pede.d);
}
const prontos = (S, k) => ids(S).filter(id => (S.d.fez[id]?.[k] ?? 0) >= S.d.pede[k]), todos = (S, k) => prontos(S, k).length === ids(S).length;
function escrever(S, agora) { if (todos(S, 'f')) return montar(S, agora); vai(S, agora, 'frases', FRASE * S.d.pede.f); }

// Garante peças para todo mundo escolher, mesmo que ninguém tenha entregado nada.
function completa(S, lista, minimo, nova) {
  const d = S.d, l = ids(S), livres = () => lista.filter(p => !p.u);
  for (let i = 0; i < 40 && (livres().length < l.length || l.some(id => livres().filter(p => p.de !== id).length < minimo)); i++) lista.push({ de: 0, r: d.r, vezes: 0, u: false, ...nova() });
}
// Peças dos outros: primeiro as que menos gente recebeu (a mesma vai para duas pessoas, no máximo, com a mesa entregando tudo), de autores diferentes.
function escolhe(S, lista, id, n, chave) {
  const l = [], cand = mix([...lista.keys()]).filter(i => !lista[i].u && lista[i].de !== id), autor = i => l.filter(k => lista[k].de === lista[i].de).length;
  while (cand.length && l.length < n) {
    cand.sort((a, b) => lista[a].vezes - lista[b].vezes || autor(a) - autor(b) || lista[b].r - lista[a].r);
    const i = cand.shift(); if (l.some(k => lista[k][chave] === lista[i][chave])) continue;
    lista[i].vezes++; l.push(i);
  }
  return mix(l);
}
function montar(S, agora) {
  const d = S.d;
  completa(S, d.desenhos, OP_D, () => ({ x: JSON.stringify(sorteia(S, 'teeko-casa', CASA, 1)[0]) })); completa(S, d.frases, OP_F, () => ({ t: sorteiaPacotes(S, 'teeko-frase', FRASES, S.cfg.pacotes, 1)[0] }));
  for (const id of mix(ids(S))) d.op[id] = { d: escolhe(S, d.desenhos, id, OP_D, 'x'), f: escolhe(S, d.frases, id, OP_F, 't') };
  vai(S, agora, 'montar', MONTAR);
}
const minha = (S, id) => S.d.camisas.find(c => c.r === S.d.r && c.de === id);
const costura = (S, id, d, f, c, so) => S.d.camisas.push({ de: id, d, f, c, r: S.d.r, v: 0, so, visto: false });
function torneio(S, agora) {
  const d = S.d;
  // Quem não montou entra com uma camiseta sorteada do próprio material.
  for (const id of ids(S)) if (!minha(S, id) && d.op[id]) costura(S, id, mix(d.op[id].d)[0], mix(d.op[id].f)[0], Math.floor(Math.random() * PANOS.length), true);
  const l = [...d.camisas.keys()].filter(i => d.camisas[i].r === d.r);
  for (const i of l) { d.desenhos[d.camisas[i].d].u = true; d.frases[d.camisas[i].f].u = true; }
  d.fila = mix(l); d.op = {}; d.luta = 0; d.lutas = l.length - 1; d.ringue = [d.fila.shift()]; proxima(S, agora);
}
const podem = S => ids(S).filter(id => !S.d.ringue.some(i => S.d.camisas[i].de === id));
const votaram = S => podem(S).every(id => S.d.votos[id] != null);
function luta(S, agora) { S.d.votos = {}; S.d.res = null; S.d.luta++; vai(S, agora, 'luta', LUTA); if (!podem(S).length) golpe(S, agora); }
function proxima(S, agora) {
  const d = S.d;
  if (d.fila.length) { d.ringue.push(d.fila.shift()); return luta(S, agora); }
  d.campeas.push(d.ringue[0]); d.ganho = premia(S, d.ringue[0], TITULO); vai(S, agora, 'campea', CAMPEA);
}
// Os pontos só entram quando a autoria aparece: o placar do menu contaria antes da hora quem está no ringue.
function premia(S, i, extra) {
  const d = S.d, c = d.camisas[i], g = {}; const n = c.visto ? 0 : c.v; c.visto = true;
  [c.de, d.desenhos[c.d].de, d.frases[c.f].de].forEach((id, k) => { const p = n * VITORIA[k] + (extra?.[k] ?? 0); if (id && p) { g[id] = (g[id] ?? 0) + p; const j = pessoa(S, id); if (j) j.pontos += p; } });
  return Object.entries(g).map(([id, n]) => ({ id: +id, n }));
}
function golpe(S, agora) {
  const d = S.d, v = [0, 1].map(k => Object.values(d.votos).filter(x => x === k).length), venceu = v[0] > v[1] ? 0 : 1;
  d.res = { votos: v, venceu, empate: v[0] === v[1] };
  if (d.final) d.ganho = premia(S, d.ringue[venceu], FINAL);
  else { d.camisas[d.ringue[venceu]].v++; d.ganho = premia(S, d.ringue[1 - venceu]); }
  vai(S, agora, 'golpe', d.final ? null : GOLPE);
}
function acaba(S, agora) {
  const d = S.d, campea = d.final ? d.ringue[d.res.venceu] : d.campeas[0];
  // Fim: só o que vai para a tela, com os desenhos em miniatura, menos o da campeã.
  const pecas = d.camisas.map((c, i) => ({ ...peca(d, i), ...credito(d, i), v: c.v, r: c.r, campea: i === campea, x: i === campea ? d.desenhos[c.d].x : JSON.stringify(compacta(JSON.parse(d.desenhos[c.d].x), MINI)) }));
  S.d = { nomes: d.nomes, ganho: d.ganho, camisas: pecas.sort((a, b) => b.campea - a.campea || b.v - a.v) }; S.tela = 'fim'; prazo(S, agora, null);
}
const peca = (d, i) => { const c = d.camisas[i]; return { x: d.desenhos[c.d].x, t: d.frases[c.f].t, c: c.c }; };
const credito = (d, i) => { const c = d.camisas[i]; return { de: c.de, so: c.so, des: d.desenhos[c.d].de, fra: d.frases[c.f].de }; };

function segue(S, agora) {
  const d = S.d;
  if (S.tela === 'desenhar') escrever(S, agora);
  else if (S.tela === 'frases') montar(S, agora);
  else if (S.tela === 'montar') torneio(S, agora);
  else if (S.tela === 'luta') golpe(S, agora);
  else if (S.tela === 'golpe') { if (d.final) return acaba(S, agora); d.ringue = [d.ringue[d.res.venceu]]; proxima(S, agora); }
  else if (S.tela === 'campea') {
    if (!ultimo(d)) return oficina(S, agora);
    if (d.campeas.length < 2) return acaba(S, agora);
    d.final = true; d.ringue = [...d.campeas]; d.luta = 0; d.lutas = 1; luta(S, agora);
  }
}

export default {
  info,
  comeca(S, agora) {
    S.d = { p: agora, r: 0, rodadas: S.cfg.rodadas, passo: 0, nomes: Object.fromEntries(ativos(S).map(j => [j.id, j.nome])), desenhos: [], frases: [], camisas: [], campeas: [], final: false };
    oficina(S, agora);
  },
  acoes: {
    entregar(S, j, m, agora) {
      const d = S.d, f = d.fez?.[j.id]; exige(S.tela === 'desenhar' && m.r === d.r, 'O tempo de desenhar acabou.'); exige(f && f.d < d.pede.d && m.n === f.d, 'Esse desenho você já entregou.');
      const x = valida(m.x); exige(x, 'O desenho não chegou direito. Tente de novo.');
      d.desenhos.push({ de: j.id, x: JSON.stringify(x), r: d.r, vezes: 0, u: false }); f.d++; delete d.ideia[j.id]?.d;
      if (todos(S, 'd')) escrever(S, agora);
    },
    // Quem acabou de desenhar já vai adiantando as frases.
    frase(S, j, m, agora) {
      const d = S.d, f = d.fez?.[j.id]; exige(['desenhar', 'frases'].includes(S.tela) && Number(m.r) === d.r, 'O tempo de escrever acabou.'); exige(f && f.f < d.pede.f && Number(m.n) === f.f, 'Essa frase você já mandou.'); exige(S.tela === 'frases' || f.d >= d.pede.d, 'Acabe os desenhos primeiro.');
      const t = typeof m.t === 'string' ? texto(m.t, LETRAS) : ''; exige(/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(t), 'Escreva uma frase.');
      d.frases.push({ de: j.id, t, r: d.r, vezes: 0, u: false }); f.f++; delete d.ideia[j.id]?.f;
      if (S.tela === 'frases' && todos(S, 'f')) montar(S, agora);
    },
    ideia(S, j, m) {
      const d = S.d; exige(['desenhar', 'frases'].includes(S.tela), 'Essa etapa já acabou.'); exige(m.k === 'd' || m.k === 'f', 'Ideia de quê?'); exige(d.fez[j.id]?.[m.k] < d.pede[m.k], 'Você já entregou tudo.');
      (d.ideia[j.id] ??= {})[m.k] = sorteiaPacotes(S, m.k === 'd' ? 'teeko-ideia' : 'teeko-frase', m.k === 'd' ? DESENHOS : FRASES, S.cfg.pacotes, 1)[0];
    },
    montar(S, j, m, agora) {
      const d = S.d, o = d.op?.[j.id]; exige(S.tela === 'montar' && m.r === d.r, 'O tempo de montar acabou.'); exige(o, 'Você entra no próximo torneio.'); exige(!minha(S, j.id), 'A sua camiseta já está na fila.');
      exige([m.d, m.f, m.c].every(Number.isInteger) && o.d[m.d] !== undefined && o.f[m.f] !== undefined && PANOS[m.c], 'Escolha um desenho, uma frase e uma cor.');
      costura(S, j.id, o.d[m.d], o.f[m.f], m.c, false); if (ids(S).every(id => minha(S, id) || !d.op[id])) torneio(S, agora);
    },
    votar(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'luta' && m.passo === d.passo, 'Essa luta já acabou.'); exige(podem(S).includes(j.id), 'A sua camiseta está no ringue: quem vota são os outros.');
      exige(d.votos[j.id] == null, 'Você já votou.'); exige(m.k === 0 || m.k === 1, 'Escolha uma das camisetas.'); d.votos[j.id] = m.k; if (votaram(S)) golpe(S, agora);
    },
    continuar(S, j, m, agora) { exige(['golpe', 'campea'].includes(S.tela) && m.passo === S.d.passo, 'O jogo já seguiu.'); segue(S, agora); },
  },
  segue,
  saiu(S, j, agora) {
    // Desenhos, frases e camisetas já entregues continuam no jogo.
    const d = S.d; if (d.fez) delete d.fez[j.id]; if (d.votos) delete d.votos[j.id];
    if (S.tela === 'desenhar') { if (todos(S, 'd')) escrever(S, agora); }
    else if (S.tela === 'frases') { if (todos(S, 'f')) montar(S, agora); }
    else if (S.tela === 'montar') { delete d.op[j.id]; if (ids(S).every(id => minha(S, id))) torneio(S, agora); }
    else if (S.tela === 'luta') { if (votaram(S)) golpe(S, agora); }
  },
  visao(S, j) {
    const d = S.d, id = j?.id, abre = c => ({ ...c, x: JSON.parse(c.x) });
    if (S.tela === 'fim') return { ...d, camisas: d.camisas.map(abre) };
    const v = { p: d.p, r: d.r, rodadas: d.rodadas, passo: d.passo, nomes: d.nomes };
    if (S.tela === 'desenhar' || S.tela === 'frases') {
      const k = S.tela === 'desenhar' ? 'd' : 'f';
      return { ...v, jogam: ids(S), prontos: prontos(S, k), pede: d.pede, ...(j && d.fez[id] ? { fiz: d.fez[id], ideia: d.ideia[id] ?? {} } : {}) };
    }
    if (S.tela === 'montar') {
      const o = j && d.op[id], c = j && minha(S, id), feitas = ids(S).filter(x => minha(S, x));
      return { ...v, jogam: ids(S), prontos: feitas, ...(c ? { minha: abre(peca(d, d.camisas.indexOf(c))) } : o ? { op: { d: o.d.map(i => JSON.parse(d.desenhos[i].x)), f: o.f.map(i => d.frases[i].t) } } : {}) };
    }
    Object.assign(v, { final: d.final, luta: d.luta, lutas: d.lutas });
    if (S.tela === 'campea') return { ...v, camisa: { ...abre(peca(d, d.ringue[0])), ...credito(d, d.ringue[0]), v: d.camisas[d.ringue[0]].v }, ganho: d.ganho, temFinal: ultimo(d) && d.campeas.length > 1, ultimo: ultimo(d) };
    // A autoria só sai quando a camiseta cai; na final, as duas já são conhecidas.
    v.ringue = d.ringue.map(i => ({ ...abre(peca(d, i)), v: d.camisas[i].v, ...(d.final ? credito(d, i) : {}) }));
    if (S.tela === 'luta') {
      const quem = podem(S); Object.assign(v, { podem: quem.length, votaram: quem.filter(x => d.votos[x] != null).length });
      if (j) { v.posso = quem.includes(id); v.voto = d.votos[id] ?? null; v.minhas = [0, 1].filter(k => d.camisas[d.ringue[k]].de === id); }
    } else Object.assign(v, { res: d.res, ganho: d.ganho, caiu: credito(d, d.ringue[1 - d.res.venceu]), falta: d.fila.length });
    return v;
  },
};
