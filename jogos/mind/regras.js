import info from '../../public/jogos/mind/info.js';
import { Recusa, exige, mix, ativos, pessoa, prazo } from '../../nucleo.js';

// S.d: { fase, fases, vidas, estrelas, ordem: ids, mao: { id: [números em ordem crescente] }, topo: última carta da pilha, quem: quem baixou,
//        k: muda a cada coisa que acontece na mesa (o toque diz qual k a pessoa via), prontos: ids, sim: quem aceitou a estrela,
//        ev: a última coisa que aconteceu, para explicar na tela, premio: 'vida', 'estrela' ou null, venceu }
// ev: { o: 'fase' } | { o: 'carta', j, n, auto } | { o: 'erro', j, n, menores: [[id, número]] } | { o: 'estrela', cartas: [[id, número]] }
//     | { o: 'pausa', j } | { o: 'nao', j } (estrela recusada) | { o: 'saiu', nome }
// Fases e vidas por número de pessoas. De 2 a 4 é a regra original; de 5 a 8 é nossa, calibrada para ficar tão difícil quanto.
const MESA = { 2: [12, 2], 3: [10, 3], 4: [8, 4], 5: [7, 5], 6: [6, 5], 7: [5, 5], 8: [5, 5] };
const PREMIO = { 2: 'estrela', 3: 'vida', 5: 'estrela', 6: 'vida', 8: 'estrela', 9: 'vida' }, MAX = { vida: 5, estrela: 3 }, CONTA = 3;

const muda = (S, agora, tela, ev, seg = null) => { const d = S.d; S.tela = tela; if (ev) d.ev = ev; d.k++; prazo(S, agora, seg); };
const vazia = d => d.ordem.every(id => !d.mao[id].length);
const concentra = (S, agora, ev) => { S.d.prontos = []; S.d.sim = []; muda(S, agora, 'concentra', ev); };
const conta = (S, agora, ev) => muda(S, agora, 'contagem', ev, CONTA);
function abreFase(S, agora) {
  const d = S.d, b = mix(Array.from({ length: 100 }, (_, i) => i + 1)); d.fase++; d.topo = 0; d.quem = null; d.premio = null;
  for (const id of d.ordem) d.mao[id] = b.splice(0, d.fase).sort((x, y) => x - y);
  concentra(S, agora, { o: 'fase' });
}
function fechaFase(S, agora, ev) {
  const d = S.d; d.prontos = []; d.sim = [];
  if (d.fase >= d.fases) { d.venceu = true; return muda(S, agora, 'fim', ev); }
  const p = PREMIO[d.fase], chave = p === 'vida' ? 'vidas' : 'estrelas'; d.premio = p && d[chave] < MAX[p] ? p : null; if (d.premio) d[chave]++;
  muda(S, agora, 'passou', ev);
}
function baixa(S, id, agora, auto) {
  const d = S.d, n = d.mao[id].shift(), menores = [];
  for (const o of d.ordem) while (d.mao[o].length && d.mao[o][0] < n) menores.push([o, d.mao[o].shift()]);
  d.topo = n; d.quem = id;
  const ev = menores.length ? { o: 'erro', j: id, n, menores } : { o: 'carta', j: id, n, auto: !!auto };
  // Um erro custa uma vida só, por mais cartas menores que houvesse.
  if (menores.length && !--d.vidas) return muda(S, agora, 'fim', ev);
  if (vazia(d)) return fechaFase(S, agora, ev);
  if (menores.length) return concentra(S, agora, ev);
  muda(S, agora, 'jogo', ev);
}
function usaEstrela(S, agora) {
  const d = S.d, cartas = d.ordem.filter(id => d.mao[id].length).map(id => [id, d.mao[id].shift()]); d.estrelas--;
  const ev = { o: 'estrela', cartas }; vazia(d) ? fechaFase(S, agora, ev) : concentra(S, agora, ev);
}
const todos = (d, l) => d.ordem.every(id => l.includes(id));
const repetido = () => { throw new Recusa('Já foi.', 'passou'); }; // o aparelho não mostra nada

export default {
  info,
  comeca(S, agora) {
    const ordem = ativos(S).map(j => j.id), [fases, vidas] = MESA[ordem.length];
    S.d = { fase: 0, fases, vidas, estrelas: 1, ordem, mao: {}, topo: 0, quem: null, k: 0, prontos: [], sim: [], ev: null, premio: null, venceu: false };
    abreFase(S, agora);
  },
  acoes: {
    pronto(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'concentra', 'O jogo já passou dessa etapa.');
      // Um toque de antes do que acabou de acontecer não confirma nada.
      if (m.k !== d.k || d.prontos.includes(j.id)) repetido();
      d.prontos.push(j.id); if (todos(d, d.prontos)) conta(S, agora);
    },
    // Vale a ordem de chegada. O toque diz a carta e a mesa que a pessoa via; se a mesa mudou no caminho, nada acontece e a carta fica.
    baixar(S, j, m, agora) {
      const d = S.d, mao = d.mao[j.id]; exige(Number.isInteger(m.k) && Number.isInteger(m.n), 'Toque na sua carta para baixar.');
      if (S.tela !== 'jogo' || m.k !== d.k) {
        if (d.quem === j.id && d.topo === m.n) repetido();
        const e = d.ev, q = id => id === j.id ? 'Você' : pessoa(S, id)?.nome ?? 'Alguém', fez = e.o === 'erro' || e.o === 'carta' ? `${q(e.j)} baixou o ${e.n} antes do seu toque.` : '';
        if (e.o === 'erro' && e.menores.some(x => x[0] === j.id && x[1] === m.n)) exige(false, `${fez} O seu ${m.n} era menor e saiu.`);
        exige(mao.includes(m.n), fez || 'Essa carta já saiu da sua mão.');
        exige(false, S.tela === 'jogo' && fez ? `${fez} O ${m.n} continua com você: se quiser, toque de novo.` : `O jogo parou antes do seu toque. O ${m.n} continua com você.`);
      }
      exige(mao.length, 'Você não tem mais cartas.'); exige(m.n === mao[0], 'Só dá para baixar a sua menor carta.');
      baixa(S, j.id, agora);
    },
    parar(S, j, m, agora) { exige(['jogo', 'contagem'].includes(S.tela), 'O jogo já está parado.'); concentra(S, agora, { o: 'pausa', j: j.id }); },
    estrela(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'jogo', 'A estrela só vale durante a fase.'); if (m.k !== d.k) throw new Recusa('A mesa mudou antes do seu toque. Se ainda quiser a estrela, toque de novo.');
      exige(d.estrelas > 0, 'O grupo não tem mais estrelas.'); d.sim = [j.id]; muda(S, agora, 'votacao', null);
    },
    votar(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'votacao', 'O jogo já passou dessa etapa.'); exige(typeof m.sim === 'boolean', 'Responda sim ou não.'); if (m.k !== d.k) repetido();
      if (!m.sim) { d.sim = []; return conta(S, agora, { o: 'nao', j: j.id }); }
      if (d.sim.includes(j.id)) repetido();
      d.sim.push(j.id); if (todos(d, d.sim)) usaEstrela(S, agora);
    },
    proxima(S, j, m, agora) { exige(S.tela === 'passou', 'O jogo já passou dessa etapa.'); if (m.k !== S.d.k) repetido(); abreFase(S, agora); },
  },
  segue(S, agora) {
    const d = S.d;
    if (S.tela === 'concentra') return conta(S, agora);
    if (S.tela === 'contagem') return muda(S, agora, 'jogo', null);
    // Sem esperar os votos: estrela só com todos de acordo, então não vale.
    if (S.tela === 'votacao') { d.sim = []; return conta(S, agora, { o: 'nao', j: null }); }
    if (S.tela === 'passou') return abreFase(S, agora);
    // Ninguém baixa: desce sozinha a menor carta da mesa.
    if (S.tela === 'jogo') baixa(S, d.ordem.filter(id => d.mao[id].length).sort((a, b) => d.mao[a][0] - d.mao[b][0])[0], agora, true);
  },
  saiu(S, j, agora) {
    const d = S.d; delete d.mao[j.id]; for (const k of ['ordem', 'prontos', 'sim']) d[k] = d[k].filter(id => id !== j.id);
    if (S.tela === 'passou') return;
    const ev = { o: 'saiu', nome: j.nome };
    if (vazia(d)) return fechaFase(S, agora, ev);
    if (S.tela === 'concentra') { if (todos(d, d.prontos)) conta(S, agora); return; }
    concentra(S, agora, ev);
  },
  visao(S, j) {
    const d = S.d, v = { fase: d.fase, fases: d.fases, vidas: d.vidas, estrelas: d.estrelas, topo: d.topo, quem: d.quem, k: d.k, prontos: d.prontos, sim: d.sim, ev: d.ev, premio: d.premio, venceu: d.venceu, quantas: d.ordem.map(id => [id, d.mao[id].length]) };
    if (j && d.mao[j.id]) v.minha = d.mao[j.id];
    return v;
  },
};
