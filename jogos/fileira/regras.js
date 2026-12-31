import info from '../../public/jogos/fileira/info.js';
import { diz, encaixa, grupo, jogadas, vence, vira } from '../../public/jogos/fileira/grupos.js';
import { ativos, exige, mix, pessoa, prazo } from '../../nucleo.js';

// S.d: { ordem: ids na ordem da vez, fila: quem ainda vai começar uma rodada, rodada, comeca: quem começou esta, resto: as 22 da segunda rodada em dupla,
//   p: { id: { mao: [[cima, baixo]], fichas, dobra: ainda tem a dobradinha, pega: pegadas que restam (só em dupla) } }, ok: quem já escolheu o lado,
//   mesa: [[cima, baixo]], dono: quem baixou por último, vez, deve: já pegou na dobradinha e falta baixar, seguidas: pegadas desde a última baixada,
//   autos: jogadas seguidas feitas pelo relógio, k: número da jogada, ult: a última jogada, nota: aviso no começo, res: placar da rodada }
// Baralho: cada par de números diferentes de 1 a 10, uma vez. Em 3 sai todo 10; em 2 ou 4 sai só a 9/10.
export function baralho(n) {
  const l = []; for (let a = 1; a < 10; a++) for (let b = a + 1; b <= 10; b++) l.push([a, b]);
  return l.filter(([a, b]) => n === 5 || (n === 3 ? b < 10 : a < 9 || b < 10));
}
const dupla = S => S.d.ordem.length === 2;

function rodada(S, agora, nota = null) {
  const d = S.d, n = d.ordem.length;
  if (d.resto?.length !== 22 || n !== 2) d.resto = null;
  const l = d.resto ?? mix(baralho(n)).map(c => Math.random() < .5 ? vira(c) : c), cada = n === 2 ? 11 : l.length / n;
  d.p = Object.fromEntries(d.ordem.map((id, i) => [id, { mao: l.slice(i * cada, (i + 1) * cada), fichas: 0, dobra: n > 2, pega: n === 2 ? 3 : 0 }]));
  d.resto = n === 2 && !d.resto ? l.slice(22) : null;
  Object.assign(d, { ok: [], mesa: [], dono: null, vez: null, deve: false, seguidas: 0, autos: 0, ult: null, nota, res: null, k: d.k + 1 });
  S.tela = 'virar'; prazo(S, agora, S.cfg.tempo || null);
}
function proxima(S, agora, nota) {
  const d = S.d;
  if (!d.fila.length) { S.tela = 'fim'; prazo(S, agora, null); return; }
  d.comeca = d.fila.shift(); d.rodada++; rodada(S, agora, nota);
}
function acaba(S, agora, motivo) {
  const d = S.d;
  d.res = { motivo, quem: d.dono, l: d.ordem.map(id => { const p = d.p[id], ganhou = p.fichas + p.pega, perdeu = id === d.dono ? 0 : p.mao.length; pessoa(S, id).pontos += ganhou - perdeu; return { id, ganhou, perdeu, mao: p.mao.length }; }) };
  d.vez = null; d.deve = false; S.tela = 'placar'; prazo(S, agora, null);
}
function vezDe(S, id, agora) {
  const d = S.d; d.vez = id; d.k++; S.tela = 'vez';
  if (d.autos >= 3 * d.ordem.length) return acaba(S, agora, 'parada');
  // Em dupla, quem gastou as pegadas e não vence a mesa encerra a rodada.
  if (dupla(S) && !d.p[id].pega && !jogadas(d.p[id].mao, d.mesa).length) return acaba(S, agora, 'pegaram');
  prazo(S, agora, S.cfg.tempo || null);
}
const seguinte = d => d.ordem[(d.ordem.indexOf(d.vez) + 1) % d.ordem.length];
const comecou = (S, agora) => vezDe(S, S.d.comeca, agora);

function baixa(S, id, de, ate, agora) {
  const d = S.d, p = d.p[id], l = p.mao.splice(de, ate - de + 1);
  p.fichas += d.mesa.length; d.ult = { tipo: 'baixou', id, que: diz(l), venceu: d.mesa.length };
  d.mesa = l; d.dono = id; d.seguidas = 0; d.deve = false;
  if (!p.mao.length) { d.k++; return acaba(S, agora, 'acabou'); }
  vezDe(S, seguinte(d), agora);
}
function pega(S, id, ponta, virada, vao, dobra, agora) {
  const d = S.d, p = d.p[id], c = ponta === 'e' ? d.mesa.shift() : d.mesa.pop();
  p.mao = encaixa(p.mao, virada ? vira(c) : c, vao); d.ult = { tipo: 'pegou', id, que: c[0], dono: d.dono };
  if (dupla(S)) { p.pega--; return vezDe(S, id, agora); } // continua até baixar ou não poder mais
  d.p[d.dono].fichas++;
  if (dobra) { p.dobra = false; d.deve = true; d.k++; return prazo(S, agora, S.cfg.tempo || null); }
  if (++d.seguidas >= d.ordem.length - 1) { d.k++; return acaba(S, agora, 'pegaram'); }
  vezDe(S, seguinte(d), agora);
}
function minha(S, j, m) {
  exige(S.tela === 'vez' && S.d.vez === j.id, 'Não é a sua vez.'); exige(m.k === S.d.k, 'A mesa mudou. Olhe de novo.'); return S.d.p[j.id];
}
const inteiro = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

export default {
  info,
  comeca(S, agora) {
    const ordem = mix(ativos(S).map(j => j.id)), r = S.cfg.rodadas;
    // Com 4 ou 5, uma rodada por pessoa passa de 20 minutos: o normal são duas.
    const n = r === 'todas' || r === 'normal' && ordem.length === 3 ? ordem.length : Math.min(r === 'normal' ? 2 : r, ordem.length);
    S.d = { ordem, fila: ordem.slice(0, n), rodada: 0, k: 0, resto: null }; proxima(S, agora);
  },
  acoes: {
    pronto(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'virar', 'A rodada já começou.'); exige(!d.ok.includes(j.id), 'Você já escolheu.'); exige(m.k === d.k, 'As bandeirinhas mudaram. Olhe de novo.');
      if (m.virada === true) d.p[j.id].mao = d.p[j.id].mao.map(vira);
      d.ok.push(j.id); if (d.ordem.every(id => d.ok.includes(id))) comecou(S, agora);
    },
    baixar(S, j, m, agora) {
      const p = minha(S, j, m), d = S.d; exige(inteiro(m.de, 0, p.mao.length - 1) && inteiro(m.ate, m.de, p.mao.length - 1), 'Escolha o que baixar.');
      const g = grupo(p.mao.slice(m.de, m.ate + 1)); exige(g, 'Só iguais ou em sequência.'); exige(vence(g, grupo(d.mesa)), 'Esse grupo não vence a mesa.');
      d.autos = 0; baixa(S, j.id, m.de, m.ate, agora);
    },
    pegar(S, j, m, agora) {
      const p = minha(S, j, m), d = S.d, dobra = m.dobra === true;
      exige(!d.deve, 'Agora você precisa baixar.'); exige(d.mesa.length, 'A mesa está vazia. Baixe um grupo.'); exige(['e', 'd'].includes(m.ponta), 'Pegue uma das pontas.');
      exige(inteiro(m.vao, 0, p.mao.length), 'Escolha onde encaixar.'); exige(!dupla(S) || p.pega, 'Você já pegou 3 vezes nesta rodada.');
      if (dobra) {
        exige(p.dobra, dupla(S) ? 'Em dupla não há dobradinha.' : 'Você já fez a dobradinha nesta rodada.');
        const c = d.mesa.at(m.ponta === 'e' ? 0 : -1), resta = m.ponta === 'e' ? d.mesa.slice(1) : d.mesa.slice(0, -1);
        exige(jogadas(encaixa(p.mao, m.virada === true ? vira(c) : c, m.vao), resta).length, 'Assim nada vence a mesa.');
      }
      d.autos = 0; pega(S, j.id, m.ponta, m.virada === true, m.vao, dobra, agora);
    },
    proxima(S, j, m, agora) { exige(S.tela === 'placar', 'O jogo já passou dessa etapa.'); proxima(S, agora); },
  },
  // Na vez de alguém: pega uma da mesa; se não dá, baixa. Três voltas só de relógio encerram a rodada, senão ela não acabaria nunca.
  segue(S, agora) {
    const d = S.d; if (S.tela === 'virar') return comecou(S, agora); if (S.tela !== 'vez') return proxima(S, agora);
    const id = d.vez, p = d.p[id]; d.autos++;
    if (d.mesa.length && !d.deve && (!dupla(S) || p.pega)) return pega(S, id, 'e', false, p.mao.length, false, agora);
    const l = jogadas(p.mao, d.mesa);
    const [de, ate] = d.mesa.length || d.deve ? l.reduce((a, b) => b[1] - b[0] > a[1] - a[0] ? b : a) : l.filter(x => x[0] === x[1]).reduce((a, b) => p.mao[b[0]][0] < p.mao[a[0]][0] ? b : a);
    baixa(S, id, de, ate, agora);
  },
  // Sem uma pessoa o baralho é outro: a rodada não vale e as bandeirinhas são dadas de novo.
  saiu(S, j, agora) {
    const d = S.d; d.ordem = d.ordem.filter(id => id !== j.id); d.fila = d.fila.filter(id => id !== j.id); d.resto = null;
    if (S.tela === 'placar') { d.res.l = d.res.l.filter(x => x.id !== j.id); return; }
    const nota = `${j.nome} saiu. Esta rodada não valeu e recomeçou.`;
    if (d.comeca !== j.id) return rodada(S, agora, nota);
    // Quem saiu era quem começava: começa o seguinte da fila, ou qualquer um se era a última rodada.
    d.comeca = d.fila.shift() ?? d.ordem[0]; rodada(S, agora, nota);
  },
  visao(S, j) {
    const d = S.d; if (S.tela === 'fim') return {};
    const v = { k: d.k, rodada: d.rodada, total: d.rodada + d.fila.length, comeca: d.comeca, dupla: dupla(S), quem: d.ordem.map(id => { const p = d.p[id]; return { id, n: p.mao.length, fichas: p.fichas, dobra: p.dobra, pega: p.pega }; }) };
    if (S.tela === 'placar') return { ...v, res: d.res };
    Object.assign(v, { ok: d.ok, nota: d.nota, mesa: d.mesa, dono: d.dono, vez: d.vez, deve: d.deve, ult: d.ult });
    if (j && d.p[j.id]) v.mao = d.p[j.id].mao;
    return v;
  },
};
