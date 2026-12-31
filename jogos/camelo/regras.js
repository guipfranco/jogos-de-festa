import info from '../../public/jogos/camelo/info.js';
import { exige, mix, ativos, prazo, pessoa } from '../../nucleo.js';

// Bichos: 0 a 4 são os camelos; 5 (preto) e 6 (branco) são os bodes, que andam na contramão e não valem para classificação.
// S.d: { bodes, pista: 18 casas, cada uma uma pilha de baixo para cima (0: saiu pela largada, 1 a 16: a pista, 17: cruzou a chegada),
//        dados: [{ b, n }] rolados na etapa, fichas: valores que restam de cada camelo, bil: { id: [[camelo, valor]] }, placas: [{ j, casa, lado }],
//        final: { vence, perde: [{ j, b }] } na ordem em que apostaram, ganho: { id: { dados, placa } } da etapa, já pagos,
//        ordem: ids, vez, n: número da jogada, etapa, reg: jogadas, fecha: fechamento da etapa, acabou, res: resultado da corrida }
// Nenhum dado é sorteado antes da hora: não há o que vazar.
const CAMELOS = 5, FIM = 17, POR_ETAPA = 5, PREMIO = [8, 5, 3, 2, 1], ANOTA = 12;
const sorte = n => Math.floor(Math.random() * n), dado = () => 1 + sorte(3), camelo = b => Number.isInteger(b) && b >= 0 && b < CAMELOS;
const onde = (d, b) => d.pista.findIndex(l => l.includes(b));
const ordem = d => d.pista.flat().filter(b => b < CAMELOS).reverse(); // do primeiro ao último: mais à frente, e na mesma casa quem está em cima
const depois = (d, id) => d.ordem[(d.ordem.indexOf(id) + 1) % d.ordem.length];
const anota = (d, x) => { d.reg.push(x); if (d.reg.length > ANOTA) d.reg.shift(); };

// A partida tem umas 41 jogadas com qualquer mesa: com 6 ou mais, a vez é mais curta, para ninguém esperar tanto.
const relogio = (S, agora) => prazo(S, agora, (S.cfg.tempo === 'auto' ? ativos(S).length >= 6 ? 30 : 60 : S.cfg.tempo) || null);

function abreEtapa(S, agora) {
  const d = S.d; d.etapa++; d.dados = []; d.placas = []; d.fecha = null; d.bil = {}; d.ganho = {};
  d.fichas = Array.from({ length: CAMELOS }, () => d.bodes ? [5, 3, 2, 2] : [5, 3, 2]);
  for (const id of d.ordem) { d.bil[id] = []; d.ganho[id] = { dados: 0, placa: 0 }; }
  S.tela = 'corrida'; relogio(S, agora);
}
function passa(S, agora) { const d = S.d; d.vez = depois(d, d.vez); d.n++; relogio(S, agora); }

// Qual bode anda: o do dado, a não ser que só um carregue camelo (anda ele) ou que um esteja direto em cima do outro (anda o de cima).
function qualBode(d, b) {
  const leva = [5, 6].filter(x => { const p = d.pista[onde(d, x)]; return p.slice(p.indexOf(x) + 1).some(y => y < CAMELOS); });
  if (leva.length === 1) return leva[0];
  const p = d.pista[onde(d, 5)], i = p.indexOf(5), k = p.indexOf(6);
  return k >= 0 && Math.abs(i - k) === 1 ? p[Math.max(i, k)] : b;
}
function anda(S, b, n) {
  const d = S.d, rumo = b < CAMELOS ? 1 : -1, de = onde(d, b), p = d.pista[de], tropa = p.splice(p.indexOf(b));
  let para = Math.max(0, Math.min(FIM, de + n * rumo)); const placa = d.placas.find(x => x.casa === para);
  if (placa) { pessoa(S, placa.j).pontos++; d.ganho[placa.j].placa++; para += placa.lado * rumo; }
  // Quem é mandado de volta entra por baixo da pilha.
  d.pista[para] = placa?.lado < 0 ? [...tropa, ...d.pista[para]] : [...d.pista[para], ...tropa];
  return { b, leva: tropa.slice(1), de, para, placa: placa ? { j: placa.j, casa: placa.casa, lado: placa.lado } : null };
}
function rola(S, agora, auto) {
  const d = S.d, j = pessoa(S, d.vez), faltam = Array.from({ length: CAMELOS }, (_, b) => b).filter(b => !d.dados.some(x => x.b === b));
  if (d.bodes && !d.dados.some(x => x.b >= CAMELOS)) faltam.push(CAMELOS + sorte(2)); // o dado dos bodes é um só, com as duas cores
  const saiu = faltam[sorte(faltam.length)], n = dado(); d.dados.push({ b: saiu, n }); j.pontos++; d.ganho[j.id].dados++;
  const x = anda(S, saiu < CAMELOS ? saiu : qualBode(d, saiu), n);
  d.acabou = x.para === FIM || x.para === 0; anota(d, { o: 'rolou', j: j.id, n, dado: saiu, ...x, auto: !!auto });
  if (d.acabou || d.dados.length === POR_ETAPA) fechaEtapa(S, agora); else passa(S, agora);
}
// Quem não tem moeda para pagar a perda fica com zero.
function paga(S, id, v) { const j = pessoa(S, id), antes = j.pontos; j.pontos = Math.max(0, antes + v); return j.pontos - antes; }
function fechaEtapa(S, agora) {
  const d = S.d, o = ordem(d);
  d.fecha = { ordem: o, l: d.ordem.map(id => {
    const bil = d.bil[id].map(([b, v]) => ({ b, g: b === o[0] ? v : b === o[1] ? 1 : -1 })), soma = bil.reduce((a, x) => a + x.g, 0), mudou = paga(S, id, soma), { dados, placa } = d.ganho[id];
    return { j: id, bil, dados, placa, soma: mudou + dados + placa, perdoado: mudou - soma, total: pessoa(S, id).pontos };
  }) };
  // Começa a próxima etapa quem vem depois de quem rolou o último dado.
  d.vez = depois(d, d.vez); d.n++; S.tela = 'etapa'; prazo(S, agora, null);
}
function fechaCorrida(S, agora) {
  const d = S.d, o = ordem(d), alvo = { vence: o[0], perde: o.at(-1) }; d.res = { ordem: o, l: {} };
  const soma = {};
  for (const k of ['vence', 'perde']) { let c = 0; d.res[k] = d.final[k].map(x => { const g = x.b === alvo[k] ? PREMIO[Math.min(c++, 4)] : -1; soma[x.j] = (soma[x.j] ?? 0) + g; return { ...x, g }; }); }
  for (const [id, v] of Object.entries(soma)) d.res.l[id] = paga(S, +id, v);
  d.vez = null; S.tela = 'fim'; prazo(S, agora, null);
}
function minhaVez(S, j, m) {
  exige(S.tela === 'corrida', 'O jogo já passou dessa etapa.'); exige(S.d.vez === j.id, 'Ainda não é a sua vez.');
  // Toque atrasado, dado olhando para a jogada anterior, não vale nesta.
  exige(m.k === S.d.n, 'A corrida andou. Olhe de novo antes de jogar.');
}
export const podePlaca = (d, id, casa) => Number.isInteger(casa) && casa >= 2 && casa < FIM && !d.pista[casa].length && !d.placas.some(p => p.j === id ? p.casa === casa : Math.abs(p.casa - casa) < 2);

export default {
  info,
  comeca(S, agora) {
    const o = mix(ativos(S).map(j => j.id)), bodes = S.cfg.edicao === 'bodes', pista = Array.from({ length: FIM + 1 }, () => []);
    for (const b of mix([0, 1, 2, 3, 4])) pista[dado()].push(b);
    if (bodes) for (const b of mix([5, 6])) pista[FIM - dado()].push(b);
    S.d = { bodes, pista, final: { vence: [], perde: [] }, ordem: o, vez: o[0], n: 1, etapa: 0, reg: [], acabou: false, res: null };
    for (const id of o) pessoa(S, id).pontos = 3;
    abreEtapa(S, agora);
  },
  acoes: {
    rolar(S, j, m, agora) { minhaVez(S, j, m); rola(S, agora); },
    etapa(S, j, m, agora) {
      minhaVez(S, j, m); const d = S.d; exige(camelo(m.b), 'Escolha um camelo.'); exige(d.fichas[m.b].length, 'As apostas nesse camelo acabaram nesta etapa.');
      const v = d.fichas[m.b].shift(); d.bil[j.id].push([m.b, v]); anota(d, { o: 'etapa', j: j.id, b: m.b, v }); passa(S, agora);
    },
    corrida(S, j, m, agora) {
      minhaVez(S, j, m); const d = S.d; exige(m.em === 'vence' || m.em === 'perde', 'Escolha se ele vence ou fica em último.'); exige(camelo(m.b), 'Escolha um camelo.');
      exige(![...d.final.vence, ...d.final.perde].some(x => x.j === j.id && x.b === m.b), 'Você já apostou nesse camelo para a corrida toda.');
      d.final[m.em].push({ j: j.id, b: m.b }); anota(d, { o: 'corrida', j: j.id, em: m.em }); passa(S, agora);
    },
    placa(S, j, m, agora) {
      minhaVez(S, j, m); const d = S.d; exige(m.lado === 1 || m.lado === -1, 'Escolha se a placa avança ou volta.');
      exige(podePlaca(d, j.id, m.casa), 'A placa vai numa casa vazia, fora da primeira e longe das outras placas.');
      d.placas = [...d.placas.filter(p => p.j !== j.id), { j: j.id, casa: m.casa, lado: m.lado }]; anota(d, { o: 'placa', j: j.id, casa: m.casa, lado: m.lado }); passa(S, agora);
    },
    continuar(S, j, m, agora) { exige(S.tela === 'etapa', 'O jogo já passou dessa etapa.'); segue(S, agora); },
  },
  segue,
  saiu(S, j, agora) {
    const d = S.d, era = d.vez === j.id, prox = depois(d, j.id);
    // As apostas dele voltam para a mesa; as da corrida toda e a placa somem.
    if (S.tela === 'corrida') for (const [b, v] of d.bil[j.id] ?? []) d.fichas[b] = [...d.fichas[b], v].sort((a, c) => c - a);
    delete d.bil[j.id]; delete d.ganho[j.id]; d.ordem = d.ordem.filter(id => id !== j.id); d.placas = d.placas.filter(p => p.j !== j.id);
    for (const k of ['vence', 'perde']) d.final[k] = d.final[k].filter(x => x.j !== j.id);
    if (d.fecha) d.fecha.l = d.fecha.l.filter(x => x.j !== j.id);
    d.reg = d.reg.filter(x => x.j !== j.id && x.placa?.j !== j.id); anota(d, { o: 'saiu', nome: j.nome });
    if (era) { d.vez = prox; d.n++; if (S.tela === 'corrida') relogio(S, agora); }
  },
  visao(S, j) {
    const d = S.d, eu = j && d.ordem.includes(j.id) ? j.id : null, quem = k => d.final[k].map(x => x.j);
    const v = { bodes: d.bodes, pista: d.pista, ordem: d.ordem, vez: d.vez, k: d.n, etapa: d.etapa, porEtapa: POR_ETAPA, dados: d.dados, fichas: d.fichas, bil: d.bil, placas: d.placas, final: { vence: quem('vence'), perde: quem('perde') }, reg: d.reg.slice(-6), fecha: d.fecha, acabou: d.acabou, lugar: ordem(d) };
    if (S.tela === 'fim') v.res = d.res;
    if (eu) { v.minhas = { vence: d.final.vence.filter(x => x.j === eu).map(x => x.b), perde: d.final.perde.filter(x => x.j === eu).map(x => x.b) }; if (S.tela === 'corrida' && d.vez === eu) v.livres = d.pista.map((_, c) => c).filter(c => podePlaca(d, eu, c)); }
    return v;
  },
};
function segue(S, agora) {
  if (S.tela === 'corrida') return rola(S, agora, true);
  if (S.tela !== 'etapa') return;
  if (S.d.acabou) fechaCorrida(S, agora); else abreEtapa(S, agora);
}
