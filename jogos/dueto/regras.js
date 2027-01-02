import info, { TOTAL } from '../../public/jogos/dueto/info.js';
import { PACOTES } from '../espioes/conteudo.js';
import { ativos, exige, mix, normal, prazo, sorteiaPacotes, texto } from '../../nucleo.js';

// Conferido em resumos das regras do original: 9 certas, 13 neutras e 3 armadilhas por chave, com a sobreposição abaixo; qualquer um dá a primeira
// dica; sem limite de acertos por vez; parar só depois de abrir uma; a neutra de um continua valendo para o outro; no fim das vezes, um erro encerra.
// Invenção nossa: 11 e 7 vezes, o relógio, e a vez que passa sozinha quando a chave de quem deu a dica se completa.
const CERTA = 0, NEUTRA = 1, ARMADILHA = 2;
// [na chave de um, na chave do outro, quantas].
const PARES = [[0, 0, 3], [0, 2, 1], [2, 0, 1], [2, 2, 1], [0, 1, 5], [1, 0, 5], [2, 1, 1], [1, 2, 1], [1, 1, 7]];

// S.d: { lados: [id, id], pal, chave: [tipos, tipos], achada: [bool], erro: [[bool, bool]] (quem já errou ali), de: lado que dá a dica ou null na
//   primeira vez, vezes: quantas restam, toques, marcas: { id: i }, hist: [{ de, p, n, ok }], ult, venceu, rod }
const lado = (d, j) => d.lados.indexOf(j?.id);
const restam = (d, l) => d.chave[l].filter((t, i) => t === CERTA && !d.achada[i]).length;
const achadas = d => d.achada.filter(Boolean).length;
// Lado de quem toca agora: o de quem não deu a dica; depois das vezes, qualquer um que ainda tenha o que achar na chave do outro.
const toca = (S, l) => l >= 0 && (S.tela === 'palpites' ? l === 1 - S.d.de : S.tela === 'risco' && restam(S.d, 1 - l) > 0);

function vez(S, de, agora) { const d = S.d; d.de = de; d.rod++; d.toques = 0; d.marcas = {}; S.tela = 'dica'; prazo(S, agora, S.cfg.tempo); }
function passa(S, agora) {
  const d = S.d; d.vezes--; d.marcas = {};
  if (!d.vezes) { S.tela = 'risco'; return prazo(S, agora, null); }
  // Quem já não tem palavra na própria chave não dá mais dica.
  const outro = 1 - d.de; vez(S, restam(d, outro) ? outro : d.de, agora);
}
function acaba(S, venceu, agora) {
  const g = S.dueto ??= { ganhas: 0, jogadas: 0 }; g.jogadas++; if (venceu) g.ganhas++;
  S.d.venceu = venceu; S.d.marcas = {}; S.tela = 'fim'; prazo(S, agora, null);
}

export default {
  info,
  comeca(S, agora) {
    const pares = mix(PARES.flatMap(([a, b, n]) => Array.from({ length: n }, () => [a, b])));
    S.d = { lados: mix(ativos(S).map(j => j.id)), pal: sorteiaPacotes(S, 'espioes', PACOTES, S.cfg.pacotes, 25), chave: [0, 1].map(l => pares.map(p => p[l])),
      achada: pares.map(() => false), erro: pares.map(() => [false, false]), vezes: S.cfg.vezes, hist: [], ult: null, venceu: null, rod: 0 };
    vez(S, null, agora);
  },
  acoes: {
    dica(S, j, m, agora) {
      const d = S.d, l = lado(d, j); exige(S.tela === 'dica', 'Agora não é hora de dar a dica.'); exige(l >= 0 && (d.de === null || d.de === l), 'A dica agora é da outra pessoa.');
      const voz = m.voz === true || m.voz === 'on', p = voz ? null : texto(m.palavra, 24).toLowerCase();
      if (!voz) {
        exige(normal(p), 'Escreva a palavra da dica.'); exige(!p.includes(' '), 'A dica é uma palavra só.');
        const base = x => normal(x).replace(/s$/, '');
        exige(!d.pal.some((x, i) => !d.achada[i] && base(x) === base(p)), 'Essa palavra está na grade. Use outra.');
      }
      const n = ['string', 'number'].includes(typeof m.n) ? String(m.n) : ''; exige(/^[1-9]$/.test(n), 'Escolha o número da dica.');
      d.de = l; d.hist.push({ de: l, p, n: +n, ok: 0 }); d.toques = 0; d.marcas = {}; d.ult = null; S.tela = 'palpites'; prazo(S, agora, S.cfg.tempo);
    },
    // Tocar escolhe, e a outra pessoa vê; tocar de novo desmarca.
    marca(S, j, m) {
      const d = S.d, l = lado(d, j); exige(toca(S, l), 'Agora não é a sua vez de escolher.');
      exige(Number.isInteger(m.i) && m.i >= 0 && m.i < d.pal.length, 'Palavra inválida.'); exige(!d.achada[m.i], 'Essa palavra já foi achada.'); exige(!d.erro[m.i][l], 'Você já tentou essa: é neutra.');
      if (d.marcas[j.id] === m.i) delete d.marcas[j.id]; else d.marcas[j.id] = m.i;
    },
    confirma(S, j, m, agora) {
      const d = S.d, l = lado(d, j), i = m.i; exige(toca(S, l), 'Agora não é a sua vez de escolher.');
      exige(Number.isInteger(i) && d.marcas[j.id] === i, 'Toque na palavra antes de confirmar.');
      const tipo = d.chave[1 - l][i], risco = S.tela === 'risco';
      d.ult = { o: 'abriu', quem: j.id, i, tipo, risco }; for (const id in d.marcas) if (d.marcas[id] === i) delete d.marcas[id];
      if (tipo === ARMADILHA) return acaba(S, false, agora);
      if (tipo === NEUTRA) { d.erro[i][l] = true; return risco ? acaba(S, false, agora) : passa(S, agora); }
      d.achada[i] = true; d.toques++;
      if (achadas(d) === TOTAL) return acaba(S, true, agora);
      if (risco) { for (const id in d.marcas) if (!toca(S, d.lados.indexOf(+id))) delete d.marcas[id]; return; }
      d.hist.at(-1).ok++;
      if (!restam(d, d.de)) passa(S, agora);
    },
    parar(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'palpites' && toca(S, lado(d, j)), 'Agora não é a sua vez de escolher.');
      exige(d.toques, 'Abra pelo menos uma palavra antes de parar.'); d.ult = { o: 'parou', quem: j.id }; passa(S, agora);
    },
  },
  segue(S, agora) {
    const d = S.d; if (S.tela === 'fim') return;
    if (S.tela === 'risco') { d.ult = { o: 'desistiu' }; return acaba(S, false, agora); }
    d.de ??= Math.floor(Math.random() * 2); d.ult = { o: 'pulou' }; passa(S, agora);
  },
  // São sempre duas pessoas: se uma sai, a base já leva a sala para o começo.
  saiu() {},
  visao(S, j) {
    const d = S.d, l = lado(d, j), fim = S.tela === 'fim', dou = S.tela === 'dica' && l >= 0 && (d.de === null || d.de === l), t = toca(S, l);
    return { lados: d.lados, pal: d.pal, achada: d.achada, erro: d.erro, de: d.de, rod: d.rod, vezes: d.vezes, faltam: TOTAL - achadas(d), toques: d.toques, marcas: d.marcas, hist: d.hist, ult: d.ult,
      // Completa: a chave desse lado não tem mais palavra a achar. Vira público porque muda quem dá a dica e quem ainda pode tocar.
      completa: [0, 1].map(x => !restam(d, x)), papel: dou ? 'dica' : t ? 'toca' : null, vez: S.tela === 'risco' || d.de === null ? null : dou || t ? j.id : null,
      // A chave é só de quem é dono dela até a partida acabar.
      chave: l >= 0 ? d.chave[l] : null, minhas: l >= 0 ? restam(d, l) : null, ...fim && { chaves: d.chave, venceu: d.venceu, sala: S.dueto } };
  },
};
