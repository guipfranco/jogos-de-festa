import info from '../../public/jogos/espioes/info.js';
import { PACOTES } from './conteudo.js';
import { ativos, exige, mix, normal, prazo, sorteiaPacotes, texto } from '../../nucleo.js';

// Tipo de cada palavra: 0 e 1 são os times (Listras e Bolinhas), 2 é neutra, 3 é a armadilha.
const NEUTRA = 2, ARMADILHA = 3;
// Quantas do time que começa, do outro, neutras e armadilha.
const CONTA = { 25: [9, 8, 7, 1], 16: [6, 5, 4, 1] };
// Tantas vezes seguidas sem ninguém abrir nada: o jogo acaba sem vencedor.
const PARADAS = 6;

// Até quantas palavras a dica deixa abrir. Zero ("nenhuma combina") e "sem limite" não têm teto.
const teto = n => n ? n + 1 : Infinity;
const doTime = (d, t) => Object.keys(d.time).map(Number).filter(id => d.time[id] === t);
const faltam = d => [0, 1].map(t => d.tipo.filter((x, i) => x === t && !d.aberta[i]).length);
const adivinha = (d, id) => d.time[id] === d.de && d.dica[d.de] !== id;
// O que passa de uma partida para a outra na mesma sala: vitórias, times e quem começou.
const guarda = S => S.espioes ??= { vit: [0, 0], time: {}, comecou: null };

// Leva gente do time maior para o menor. Quem dá as dicas fica.
function equilibra(d, ate) {
  for (;;) {
    const [a, b] = [doTime(d, 0), doTime(d, 1)], maior = a.length > b.length ? 0 : 1;
    if (!ate(Math.min(a.length, b.length), Math.abs(a.length - b.length))) return;
    const id = mix((maior ? b : a).filter(x => x !== d.dica[maior]))[0];
    d.time[id] = 1 - maior; if (d.marcas) delete d.marcas[id];
  }
}
function abre(S, agora) {
  const d = S.d, g = guarda(S), n = S.cfg.palavras, c = CONTA[n];
  g.time = { ...d.time }; g.comecou = d.de = g.comecou === null ? Math.floor(Math.random() * 2) : 1 - g.comecou;
  d.pal = sorteiaPacotes(S, 'espioes', PACOTES, S.cfg.pacotes, n);
  d.tipo = mix([...Array(c[0]).fill(d.de), ...Array(c[1]).fill(1 - d.de), ...Array(c[2]).fill(NEUTRA), ...Array(c[3]).fill(ARMADILHA)]);
  d.aberta = d.pal.map(() => false);
  Object.assign(d, { marcas: {}, novo: [], hist: [], ult: null, paradas: 0, rod: 0, vence: null });
  vez(S, d.de, agora);
}
function vez(S, t, agora) { const d = S.d; d.de = t; d.rod++; d.toques = 0; d.marcas = {}; S.tela = 'dica'; prazo(S, agora, S.cfg.tempo); }
function passa(S, agora) {
  const d = S.d; d.paradas = d.toques ? 0 : d.paradas + 1;
  d.paradas >= PARADAS ? acaba(S, null, agora) : vez(S, 1 - d.de, agora);
}
function acaba(S, t, agora) {
  const g = guarda(S); S.d.vence = t; g.time = { ...S.d.time };
  if (t !== null) { g.vit[t]++; for (const j of ativos(S)) if (S.d.time[j.id] === t) j.pontos = 1; }
  S.tela = 'fim'; prazo(S, agora, null);
}
const falta = d => [0, 1].every(t => doTime(d, t).length >= 2 && d.dica[t] !== null);

export default {
  info,
  comeca(S, agora) {
    const g = guarda(S), d = S.d = { time: {}, dica: [null, null] };
    for (const j of mix(ativos(S))) if (g.time[j.id] !== undefined) d.time[j.id] = g.time[j.id];
    for (const j of mix(ativos(S))) if (d.time[j.id] === undefined) { const [a, b] = [doTime(d, 0).length, doTime(d, 1).length]; d.time[j.id] = a === b ? Math.floor(Math.random() * 2) : a < b ? 0 : 1; }
    equilibra(d, (menor, dif) => dif > 1);
    S.tela = 'times'; prazo(S, agora, null);
  },
  acoes: {
    trocar(S, j, m) {
      const d = S.d; exige(S.tela === 'times', 'O jogo já começou.');
      const t = d.time[j.id]; if (d.dica[t] === j.id) d.dica[t] = null; d.time[j.id] = 1 - t;
    },
    oferecer(S, j) {
      const d = S.d, t = d.time[j.id]; exige(S.tela === 'times', 'O jogo já começou.');
      exige(d.dica[t] === null || d.dica[t] === j.id, 'Outra pessoa do seu time já vai dar as dicas.');
      d.dica[t] = d.dica[t] === j.id ? null : j.id;
    },
    valendo(S, j, m, agora) {
      exige(S.tela === 'times', 'O jogo já começou.');
      exige(falta(S.d), 'Cada time precisa de duas pessoas, e uma delas dá as dicas.'); abre(S, agora);
    },
    // Quem assumiu as dicas no meio só recebe o mapa depois deste toque.
    verMapa(S, j) { exige(S.d.novo?.includes(j.id), 'O mapa já está aberto.'); S.d.novo = S.d.novo.filter(x => x !== j.id); },
    dica(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'dica', 'Agora não é hora de dar a dica.');
      exige(d.dica[d.de] === j.id, 'Quem dá a dica agora é outra pessoa.'); exige(!d.novo.includes(j.id), 'Veja o mapa primeiro.');
      const voz = m.voz === true || m.voz === 'on', p = voz ? null : texto(m.palavra, 24).toLowerCase();
      if (!voz) {
        exige(normal(p), 'Escreva a palavra da dica.'); exige(!p.includes(' '), 'A dica é uma palavra só.');
        const base = x => normal(x).replace(/s$/, '');
        exige(!d.pal.some((x, i) => !d.aberta[i] && base(x) === base(p)), 'Essa palavra está na grade. Use outra.');
      }
      const n = ['string', 'number'].includes(typeof m.n) ? String(m.n) : ''; exige(/^([0-9]|livre)$/.test(n), 'Escolha o número da dica.');
      d.hist.push({ t: d.de, p, n: n === 'livre' ? null : Number(n) });
      d.toques = 0; d.marcas = {}; d.ult = null; S.tela = 'palpites'; prazo(S, agora, S.cfg.tempo);
    },
    // Sugestão, visível a todos. Tocar de novo na mesma tira.
    marca(S, j, m) {
      const d = S.d; exige(S.tela === 'palpites' && adivinha(d, j.id), 'Agora não é a sua vez de escolher.');
      exige(Number.isInteger(m.i) && m.i >= 0 && m.i < d.pal.length, 'Palavra inválida.'); exige(!d.aberta[m.i], 'Essa palavra já foi aberta.');
      if (d.marcas[j.id] === m.i) delete d.marcas[j.id]; else d.marcas[j.id] = m.i;
    },
    confirma(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'palpites' && adivinha(d, j.id), 'Agora não é a sua vez de escolher.');
      exige(Number.isInteger(m.i) && d.marcas[j.id] === m.i, 'Toque na palavra antes de confirmar.');
      const i = m.i, tipo = d.tipo[i], n = d.hist.at(-1).n;
      d.aberta[i] = true; d.toques++; d.paradas = 0; d.ult = { o: 'abriu', quem: j.id, i, tipo };
      for (const id in d.marcas) if (d.marcas[id] === i) delete d.marcas[id];
      if (tipo === ARMADILHA) return acaba(S, 1 - d.de, agora);
      const f = faltam(d), ganhou = f.indexOf(0); if (ganhou >= 0) return acaba(S, ganhou, agora);
      if (tipo !== d.de || d.toques >= teto(n)) passa(S, agora);
    },
    parar(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'palpites' && adivinha(d, j.id), 'Agora não é a sua vez de escolher.');
      exige(d.toques, 'Abram pelo menos uma palavra antes de parar.');
      d.ult = { o: 'parou', quem: j.id }; passa(S, agora);
    },
  },
  segue(S, agora) {
    const d = S.d;
    if (S.tela === 'times') { equilibra(d, menor => menor < 2); for (const t of [0, 1]) d.dica[t] ??= mix(doTime(d, t))[0]; return abre(S, agora); }
    if (S.tela === 'fim') return;
    d.ult = { o: 'pulou', t: d.de }; passa(S, agora);
  },
  saiu(S, j, agora) {
    const d = S.d, t = d.time[j.id]; delete d.time[j.id]; if (d.marcas) delete d.marcas[j.id];
    const dava = d.dica[t] === j.id; if (dava) d.dica[t] = null;
    if (S.tela === 'times' || S.tela === 'fim') return;
    d.novo = d.novo.filter(x => x !== j.id);
    if (dava) {
      const id = mix(doTime(d, t))[0]; d.dica[t] = id; d.novo.push(id); delete d.marcas[id];
      if (S.tela === 'dica' && d.de === t && !S.resta) prazo(S, agora, S.cfg.tempo);
    }
    equilibra(d, menor => menor < 2);
  },
  visao(S, j) {
    const d = S.d, id = j?.id, g = guarda(S), v = { times: [doTime(d, 0), doTime(d, 1)], dica: d.dica, vit: g.vit, meu: d.time[id] ?? null };
    if (S.tela === 'times') return { ...v, pronto: falta(d) };
    const fim = S.tela === 'fim', da = id !== undefined && d.dica.includes(id), novo = da && d.novo.includes(id);
    const papel = S.tela === 'dica' && d.dica[d.de] === id && da ? 'dica' : S.tela === 'palpites' && id !== undefined && adivinha(d, id) ? 'toca' : null;
    const h = d.hist.at(-1);
    return { ...v, pal: d.pal, aberta: d.tipo.map((x, i) => d.aberta[i] ? x : null), mapa: fim || da && !novo ? d.tipo : null, novo, papel, vez: papel ? id : null,
      de: d.de, rod: d.rod, faltam: faltam(d), marcas: d.marcas, hist: d.hist, ult: d.ult, vence: d.vence, assumiu: d.novo,
      restam: S.tela === 'palpites' && h.n ? teto(h.n) - d.toques : null, toques: d.toques };
  },
};
