import info from '../../public/jogos/topten/info.js';
import { PACOTES } from './conteudo.js';
import { ativos, exige, mix, prazo, sorteiaPacotes, texto } from '../../nucleo.js';

// S.d: { fila: ids na ordem de ordenar, volta, total, foram: ids que já ordenaram, vidas, max, feitas: [{ tema, chefe, erros }], seq, r }
// r (rodada): { k, n, chefe: quem ordena, nota: aviso, temas: os dois para escolher, tema, quem: ids que respondem, nums: { id: número }, falou: ids,
//   notas: { id: texto }, ordem: ids do menor ao maior, abertos: quantos já viraram, erros: ids que vieram menores que o anterior }
// Um tema é [situação, nível 1, nível 10].
const acabouRodada = S => S.d.vidas <= 0 || S.d.r.abertos >= S.d.r.ordem.length;
// As vidas param em 8 e os erros crescem com a mesa: com 6 ou mais, cinco rodadas quase sempre acabam em derrota.
const rodadas = (c, n) => c === 'auto' ? n >= 6 ? 3 : 5 : c;
const na = (S, tela) => exige(S.tela === tela, 'O jogo já passou dessa etapa.');
const chefe = (S, j) => exige(j.id === S.d.r.chefe, 'Nesta rodada, outra pessoa ordena.');

function abre(S, agora, nota = null) {
  const d = S.d, n = d.feitas.length + 1; prazo(S, agora, null);
  if (n > d.total || d.vidas <= 0) { S.tela = 'fim'; d.r = null; return; }
  const id = d.fila.shift(); d.fila.push(id);
  d.r = { k: ++d.seq, n, chefe: id, nota, temas: sorteiaPacotes(S, 'topten', PACOTES, S.cfg.pacotes, 2), tema: null, quem: [], nums: {}, falou: [], notas: {}, ordem: [], abertos: 0, erros: [] };
  S.tela = 'tema';
}
function escolhe(S, agora, i) {
  const r = S.d.r, todos = ativos(S).map(j => j.id);
  // Com 9 pessoas, quem ordena nunca responde.
  r.tema = r.temas[i]; r.quem = S.cfg.ordena === 'sim' && todos.length <= 8 ? todos : todos.filter(id => id !== r.chefe);
  const nums = mix([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); r.quem.forEach((id, i) => { r.nums[id] = nums[i]; });
  S.tela = 'falar'; prazo(S, agora, null);
}
const ordenar = (S, agora) => { S.tela = 'ordenar'; prazo(S, agora, null); };
function revelar(S, agora) {
  const r = S.d.r; r.ordem.push(...mix(r.quem.filter(id => !r.ordem.includes(id))));
  S.tela = 'revelar'; prazo(S, agora, null);
}
const fecha = S => { const d = S.d, r = d.r; if (acabouRodada(S) && d.feitas.length < r.n) { d.feitas.push({ tema: r.tema, chefe: r.chefe, erros: r.erros.length }); d.foram.push(r.chefe); } };
function vira(S) {
  const d = S.d, r = d.r, id = r.ordem[r.abertos], antes = r.ordem[r.abertos - 1]; r.abertos++;
  if (antes !== undefined && r.nums[id] < r.nums[antes]) { r.erros.push(id); d.vidas--; }
  fecha(S);
}

export default {
  info,
  comeca(S, agora) {
    const fila = mix(ativos(S).map(j => j.id)), volta = S.cfg.rodadas === 'volta', vidas = Math.min(8, fila.length);
    S.d = { fila, volta, total: volta ? fila.length : rodadas(S.cfg.rodadas, fila.length), foram: [], vidas, max: vidas, feitas: [], seq: 0, r: null };
    abre(S, agora);
  },
  acoes: {
    tema(S, j, m, agora) { na(S, 'tema'); chefe(S, j); exige(m.k === S.d.r.k && (m.i === 0 || m.i === 1), 'Tema desconhecido.'); escolhe(S, agora, m.i); },
    falei(S, j) {
      na(S, 'falar'); const r = S.d.r; exige(r.quem.includes(j.id), 'Nesta rodada você não responde.'); exige(!r.falou.includes(j.id), 'Você já falou.'); r.falou.push(j.id);
    },
    // As notas são só de quem ordena. Os campos se chamam n<id>.
    notas(S, j, m) { na(S, 'falar'); chefe(S, j); anota(S, m); },
    ordenar(S, j, m, agora) { na(S, 'falar'); chefe(S, j); anota(S, m); ordenar(S, agora); },
    por(S, j, m) { na(S, 'ordenar'); chefe(S, j); const r = S.d.r; exige(r.quem.includes(m.id), 'Essa pessoa não responde nesta rodada.'); exige(!r.ordem.includes(m.id), 'Essa pessoa já está na ordem.'); r.ordem.push(m.id); },
    mover(S, j, m) {
      na(S, 'ordenar'); chefe(S, j); const o = S.d.r.ordem; exige(o.includes(m.id), 'Essa pessoa não está na ordem.'); exige(Number.isInteger(m.i) && m.i >= 0 && m.i < o.length, 'Posição inválida.');
      o.splice(o.indexOf(m.id), 1); o.splice(m.i, 0, m.id);
    },
    voltar(S, j, m) { na(S, 'ordenar'); chefe(S, j); const r = S.d.r; exige(r.ordem.includes(m.id), 'Essa pessoa não está na ordem.'); r.ordem = r.ordem.filter(id => id !== m.id); },
    revelar(S, j, m, agora) { na(S, 'ordenar'); chefe(S, j); const r = S.d.r; exige(r.ordem.length === r.quem.length, 'Falta gente na ordem.'); revelar(S, agora); },
    // Cada pessoa vira o seu; quem ordena pode virar por ela. `i` diz qual, para um toque repetido não virar o seguinte.
    virar(S, j, m) {
      na(S, 'revelar'); const r = S.d.r; exige(!acabouRodada(S) && m.i === r.abertos, 'Esse número já virou.');
      exige(j.id === r.ordem[r.abertos] || j.id === r.chefe, 'Espere a sua vez de virar.'); vira(S);
    },
    proxima(S, j, m, agora) { na(S, 'revelar'); exige(m.k === S.d.r.k && acabouRodada(S), 'Ainda há número para virar.'); abre(S, agora); },
  },
  segue(S, agora) {
    if (S.tela === 'tema') escolhe(S, agora, 0); else if (S.tela === 'falar') ordenar(S, agora); else if (S.tela === 'ordenar') revelar(S, agora);
    else if (S.tela === 'revelar') acabouRodada(S) ? abre(S, agora) : vira(S);
  },
  saiu(S, j, agora) {
    const d = S.d, r = d.r; d.fila = d.fila.filter(id => id !== j.id);
    const revelando = S.tela === 'revelar';
    // Numa volta, quem saiu sem ter ordenado desconta uma rodada. A que já está sendo revelada vale.
    if (d.volta && !d.foram.includes(j.id) && !(revelando && j.id === r.chefe)) d.total--;
    if (!revelando && j.id === r.chefe) return abre(S, agora, `${j.nome} saiu. Esta rodada recomeça.`);
    // Número que já virou fica; o que não virou sai da ordem.
    if (revelando && r.ordem.indexOf(j.id) < r.abertos) return;
    for (const c of ['quem', 'ordem', 'falou']) r[c] = r[c].filter(id => id !== j.id);
    delete r.nums[j.id]; delete r.notas[j.id];
    if (revelando) fecha(S);
  },
  visao(S, j) {
    const d = S.d, r = d.r, v = { total: d.total, vidas: d.vidas, max: d.max };
    if (S.tela === 'fim') return { ...v, feitas: d.feitas };
    const sou = !!j && j.id === r.chefe; Object.assign(v, { k: r.k, n: r.n, chefe: r.chefe, nota: r.nota });
    if (S.tela === 'tema') return sou ? { ...v, vez: j.id, temas: r.temas } : v;
    Object.assign(v, { tema: r.tema, quem: r.quem });
    if (j && r.nums[j.id]) v.meu = r.nums[j.id];
    if (sou) v.notas = r.notas;
    if (S.tela === 'falar') { v.falou = r.falou; if (v.meu && !r.falou.includes(j.id) || sou && r.falou.length === r.quem.length) v.vez = j.id; return v; }
    v.ordem = r.ordem;
    if (S.tela === 'ordenar') { if (sou) v.vez = j.id; return v; }
    const acabou = acabouRodada(S);
    // Só sai daqui o número que já virou; quando a rodada acaba, todos.
    return { ...v, abertos: r.abertos, acabou, nums: Object.fromEntries(r.ordem.slice(0, acabou ? undefined : r.abertos).map(id => [id, r.nums[id]])), erros: r.erros, vez: acabou ? null : r.ordem[r.abertos] };
  },
};
function anota(S, m) { const r = S.d.r; for (const id of r.quem) if (typeof m['n' + id] === 'string') r.notas[id] = texto(m['n' + id], 40); }
