import info from '../../public/jogos/umadica/info.js';
import { exige, texto, mix, ativos, prazo, sorteiaPacotes } from '../../nucleo.js';
import { acerta, iguais, problema } from '../../public/jogos/umadica/dica.js';
import { FACEIS, DIFICEIS } from './conteudo.js';

// S.d: { fila: ids na ordem de adivinhar, total, volta, foram: ids que já adivinharam, feitas: [{ palavra, palpite, res, corrigido }], seq, r }
// r (rodada): { id, n, quem, palavra, por: dicas por pessoa, foi: ids que já mandaram, dicas: [{ j, t, igual, fora }], nota }
// desde: quando abriu a conferência. Por LER segundos ninguém mostra as dicas: o que foi visto não volta.
// res: 'certo', 'errado', 'passou', 'sumiram' (não sobrou dica) ou 'nada' (ninguém deu dica).
export const LER = 3;
const dao = S => ativos(S).filter(j => j.id !== S.d.r.quem);
const palavra = S => { const facil = S.cfg.nivel === 'facil' || Math.random() < .5; return sorteiaPacotes(S, facil ? 'umadica-facil' : 'umadica-dificil', facil ? FACEIS : DIFICEIS, S.cfg.pacotes, 1)[0]; };

function abre(S, agora, nota = null) {
  const d = S.d, n = d.feitas.length + 1;
  if (n > d.total) { S.tela = 'fim'; d.r = null; return prazo(S, agora, null); }
  const quem = d.fila.shift(); d.fila.push(quem);
  d.r = { id: ++d.seq, n, quem, palavra: palavra(S), por: ativos(S).length === 3 ? 2 : 1, foi: [], dicas: [], nota };
  S.tela = 'dicas'; prazo(S, agora, S.cfg.tempo);
}
function confere(S, agora) {
  const ds = S.d.r.dicas; if (!ds.length) return resultado(S, agora, 'nada');
  ds.forEach((a, i) => { a.igual = a.fora = ds.some((b, k) => k !== i && iguais(a.t, b.t)); });
  S.d.r.dicas = mix(ds); S.d.r.desde = agora; S.tela = 'conferir'; prazo(S, agora, null);
}
function mostra(S, agora) {
  if (S.d.r.dicas.every(x => x.fora)) return resultado(S, agora, 'sumiram');
  S.tela = 'adivinhar'; prazo(S, agora, null);
}
function resultado(S, agora, res, palpite = null) {
  const d = S.d; d.foram.push(d.r.quem);
  d.feitas.push({ palavra: d.r.palavra, palpite, res, corrigido: false });
  S.tela = 'resultado'; prazo(S, agora, null);
}
const prontos = (S, agora) => { if (dao(S).every(j => S.d.r.foi.includes(j.id))) confere(S, agora); };
const na = (S, tela) => exige(S.tela === tela, 'O jogo já passou dessa etapa.');

export default {
  info,
  comeca(S, agora) {
    const fila = mix(ativos(S).map(j => j.id)), volta = S.cfg.rodadas === 'volta';
    S.d = { fila, volta, total: volta ? fila.length : S.cfg.rodadas, foram: [], feitas: [], seq: 0, r: null };
    abre(S, agora);
  },
  acoes: {
    dica(S, j, m, agora) {
      na(S, 'dicas'); const r = S.d.r;
      exige(j.id !== r.quem, 'Nesta rodada você adivinha.'); exige(!r.foi.includes(j.id), 'Sua dica já foi.');
      exige(+m.r === r.id, 'A palavra mudou. Escreva outra dica.');
      const ts = [m.t, m.u].slice(0, r.por).filter(t => typeof t === 'string').map(t => texto(t, 60)).filter(Boolean);
      // No finzinho o celular manda sozinho o que já está escrito, mesmo que falte a segunda.
      const acabando = S.fimEm && S.fimEm - agora < 3000;
      exige(ts.length && (ts.length === r.por || acabando), r.por === 2 ? 'Escreva as duas dicas.' : 'Escreva uma dica.');
      for (const t of ts) { const p = problema(t, r.palavra); exige(!p, p); }
      exige(ts.length < 2 || !iguais(ts[0], ts[1]), 'As duas dicas precisam ser diferentes.');
      r.dicas.push(...ts.map(t => ({ j: j.id, t, igual: false, fora: false }))); r.foi.push(j.id); prontos(S, agora);
    },
    // Diz o estado que quer, e não "inverte": dois toques ao mesmo tempo não se desfazem.
    anula(S, j, m) {
      na(S, 'conferir'); const r = S.d.r; exige(j.id !== r.quem, 'Quem adivinha não confere as dicas.');
      exige(m.r === r.id && Number.isInteger(m.i) && r.dicas[m.i] && typeof m.fora === 'boolean', 'Dica desconhecida.'); r.dicas[m.i].fora = m.fora;
    },
    mostrar(S, j, m, agora) { na(S, 'conferir'); exige(j.id !== S.d.r.quem, 'Quem adivinha não confere as dicas.'); exige(!(agora - S.d.r.desde < LER * 1000), 'Confiram as dicas primeiro.'); mostra(S, agora); },
    palpite(S, j, m, agora) {
      na(S, 'adivinhar'); const r = S.d.r; exige(j.id === r.quem, 'Só quem adivinha dá o palpite.');
      const t = typeof m.t === 'string' ? texto(m.t, 40) : ''; exige(/[\p{L}\p{N}]/u.test(t), 'Escreva um palpite ou passe.');
      resultado(S, agora, acerta(t, r.palavra) ? 'certo' : 'errado', t);
    },
    passar(S, j, m, agora) { na(S, 'adivinhar'); exige(j.id === S.d.r.quem, 'Só quem adivinha pode passar.'); resultado(S, agora, 'passou'); },
    valeu(S, j, m) {
      na(S, 'resultado'); const f = S.d.feitas.at(-1); exige(j.id !== S.d.r.quem, 'Quem corrige é quem deu a dica.');
      exige(typeof m.sim === 'boolean' && f.palpite && (f.res === 'errado' || f.corrigido), 'Não há o que corrigir.');
      f.res = m.sim ? 'certo' : 'errado'; f.corrigido = m.sim;
    },
    // Deu errado: quem deu dica decide se valeu, e só então a rodada fecha.
    proxima(S, j, m, agora) { na(S, 'resultado'); exige(S.d.feitas.at(-1).res !== 'errado' || j.id !== S.d.r.quem, 'Quem deu dica confere o palpite e segue.'); abre(S, agora); },
  },
  segue(S, agora) {
    ({ dicas: confere, conferir: mostra, adivinhar: (s, a) => resultado(s, a, 'passou'), resultado: abre })[S.tela]?.(S, agora);
  },
  saiu(S, j, agora) {
    const d = S.d; d.fila = d.fila.filter(id => id !== j.id);
    if (d.volta && !d.foram.includes(j.id)) d.total--;
    if (S.tela === 'resultado') return;
    if (d.r.quem === j.id) return abre(S, agora, `${j.nome} saiu. A palavra é outra.`);
    if (S.tela === 'dicas') prontos(S, agora);
  },
  visao(S, j) {
    const d = S.d, r = d.r, base = { total: d.total, certas: d.feitas.filter(f => f.res === 'certo').length };
    if (S.tela === 'fim') return { ...base, feitas: d.feitas };
    const sou = !j ? null : j.id === r.quem ? 'adivinha' : 'dica', v = { ...base, id: r.id, n: r.n, quem: r.quem, sou };
    const sabe = sou === 'dica';
    if (sabe && S.tela !== 'resultado') v.palavra = r.palavra;
    if (S.tela === 'dicas') {
      Object.assign(v, { por: r.por, nota: r.nota, dao: dao(S).map(x => x.id), foi: r.foi });
      if (sabe) { v.minhas = r.dicas.filter(x => x.j === j.id).map(x => x.t); if (!v.minhas.length) v.vez = j.id; }
    }
    if (S.tela === 'conferir' && sabe) { v.dicas = r.dicas; v.libera = r.desde + LER * 1000; v.vez = j.id; }
    // Os outros veem de quem são os cartões e quais caíram, nunca o que está escrito.
    if (S.tela === 'conferir' && !sabe) v.cartas = r.dicas.map(x => ({ j: x.j, fora: x.fora }));
    if (S.tela === 'adivinhar') {
      // Quem adivinha e o telão recebem só o que vale, e quantas sumiram.
      v.dicas = sabe ? r.dicas : r.dicas.filter(x => !x.fora).map(x => ({ j: x.j, t: x.t })); v.sumiram = r.dicas.filter(x => x.fora).length;
      v.vez = r.quem;
    }
    if (S.tela === 'resultado') Object.assign(v, d.feitas.at(-1), { dicas: r.dicas, ultima: d.feitas.length >= d.total });
    return v;
  },
};
