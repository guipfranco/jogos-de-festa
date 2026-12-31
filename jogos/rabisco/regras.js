import info from '../../public/jogos/rabisco/info.js';
import { compacta, valida } from '../../public/jogos/rabisco/desenho.js';
import { ativos, exige, mix, prazo, sorteia, texto } from '../../nucleo.js';
import { FRASES } from './conteudo.js';

export const LETRAS = 80, RECOLHE = 4, VOTAR = 20, MINI = 1400;
// S.d = { p: partida, passo, total: trocas de mão, fazem: desenho, frase ou misto, ordem: ids, pulos, nomes, fechando, ok: ids que entregaram, cad, vez, pag, votos }
// cad: [{ dono, sug: 3 frases, itens: [{ por, t: 'frase' | 'desenho' | 'nada', x, auto? }] }]. No passo s, o caderno c está com ordem[(c + pulos[s]) % n].
// O x do desenho fica como texto JSON: o Durable Object grava lista de números em até três vezes o tamanho do texto. A visão devolve os números.
// maos: só quando alguém saiu e sobrou caderno acabando em desenho: { id: posição do caderno }, para uma última frase. extras: quantas vezes isso já foi feito.
// passo 0 é a primeira frase. pulos varia a distância: ninguém recebe sempre da mesma pessoa.
const ids = S => ativos(S).map(j => j.id);
const mao = (d, c) => d.ordem[(c + d.pulos[d.passo]) % d.ordem.length];
const util = (itens, ate = itens.length) => itens.slice(0, ate).findLast(i => i.t !== 'nada');
const cadernoDe = (S, id) => S.d.maos ? S.d.cad[S.d.maos[id]] : S.d.cad.find((_, c) => mao(S.d, c) === id);
const jogam = S => ids(S).filter(id => S.d.maos ? id in S.d.maos : S.d.ordem.includes(id));
const todos = S => jogam(S).every(id => S.d.ok.includes(id));

function arruma(S) {
  // Com 9 ou mais, abrir os cadernos já é o mais demorado: "Conforme a mesa" fica em 4 trocas.
  const d = S.d, n = d.ordem.length, etapas = S.cfg.etapas === 'mesa' ? n > 8 ? 4 : 6 : S.cfg.etapas;
  // Sempre par, para o caderno terminar em frase. Com número par de pessoas, quem fecha é o dono. Com 3, são quase duas voltas.
  d.total = Math.min(n === 3 ? 4 : n % 2 ? n - 1 : n, etapas === 'volta' ? 99 : etapas);
  const z = Array.from({ length: n }, (_, i) => i % 2 ? (i + 1) / 2 : (n - i / 2) % n);
  d.pulos = Array.from({ length: d.total + 1 }, (_, i) => n === 3 ? i % 3 : z[i % n]);
}
function etapa(S, agora) {
  const d = S.d; d.ok = []; d.fechando = false; S.tela = d.passo ? 'caderno' : 'frase';
  // Quando alguém não entrega, naquele caderno a ordem de desenhar e escrever se desloca: vale o tempo maior.
  const l = d.passo ? jogam(S).map(id => util(cadernoDe(S, id).itens).t === 'frase') : [];
  d.fazem = l.every(x => x) ? 'desenho' : l.some(x => x) ? 'misto' : 'frase';
  prazo(S, agora, l.some(x => x) ? S.cfg.desenhar : S.cfg.escrever);
}
// Entrega cada caderno que parou num desenho a quem não o desenhou, um por pessoa.
function distribui(S) {
  const d = S.d; delete d.maos; const gente = mix(jogam(S)), de = {};
  const tenta = (c, visto) => gente.some(id => { if (visto.has(id) || util(d.cad[c].itens).por === id) return false; visto.add(id); if (de[id] !== undefined && !tenta(de[id], visto)) return false; de[id] = c; return true; });
  d.cad.forEach((c, i) => { if (util(c.itens).t === 'desenho') tenta(i, new Set()); });
  if (!Object.keys(de).length) return false; d.maos = de; return true;
}
function fecha(S, agora) {
  const d = S.d;
  for (const id of jogam(S)) if (!d.ok.includes(id)) { const c = cadernoDe(S, id); c.itens.push(d.passo ? { por: id, t: 'nada' } : { por: id, t: 'frase', x: c.sug[0], auto: true }); }
  if (d.passo < d.total) { d.passo++; return etapa(S, agora); }
  if (d.saiu && (d.extras ??= 0) < 2 && distribui(S)) { d.extras++; d.passo++; return etapa(S, agora); }
  delete d.maos; d.vez = d.pag = 0; d.fechando = false; for (const c of d.cad) delete c.sug;
  S.tela = 'pagina'; prazo(S, agora, null);
}
// A primeira frase não concorre: a graça é o que fizeram com ela.
const vale = (c, k, id) => k > 0 && !!c.itens[k] && c.itens[k].t !== 'nada' && c.itens[k].por !== id;
const podeVotar = S => { const c = S.d.cad[S.d.vez]; return jogam(S).filter(id => c.itens.some((_, k) => vale(c, k, id))); };
const votaram = S => podeVotar(S).every(id => S.d.votos[id] != null);
function vira(S, agora) {
  const d = S.d, c = d.cad[d.vez];
  if (d.pag < c.itens.length - 1) { d.pag++; return; }
  d.votos = {}; if (!podeVotar(S).length) return apura(S, agora);
  d.mini = c.itens.map(i => i.t === 'desenho' ? JSON.stringify(compacta(JSON.parse(i.x), MINI)) : null);
  S.tela = 'voto'; prazo(S, agora, VOTAR);
}
function apura(S, agora) {
  const d = S.d, c = d.cad[d.vez];
  for (const k of Object.values(d.votos)) { const i = c.itens[k]; i.votos = (i.votos ?? 0) + 1; const j = ativos(S).find(x => x.id === i.por); if (j) j.pontos++; }
  delete d.mini; d.votos = {}; prazo(S, agora, null);
  if (d.vez < d.cad.length - 1) { d.vez++; d.pag = 0; S.tela = 'pagina'; return; }
  const l = d.cad.flatMap(x => x.itens.flatMap((i, k) => i.votos ? [{ ...i, dono: x.dono, antes: k ? util(x.itens, k) : null }] : []));
  // Acabou: só os mais votados ficam guardados.
  S.d = { nomes: d.nomes, top: mix(l).sort((a, b) => b.votos - a.votos).slice(0, 3) }; S.tela = 'fim';
}
const solta = i => i?.t === 'desenho' ? { ...i, x: JSON.parse(i.x) } : i;
const pagina = d => d.vez * 100 + d.pag;

export default {
  info,
  comeca(S, agora) {
    const ordem = mix(ids(S)), sug = sorteia(S, 'rabisco', FRASES, ordem.length * 3);
    S.d = { p: agora, passo: 0, ordem, nomes: Object.fromEntries(ativos(S).map(j => [j.id, j.nome])), cad: ordem.map((dono, c) => ({ dono, sug: sug.slice(c * 3, c * 3 + 3), itens: [] })), vez: 0, pag: 0, votos: {} };
    arruma(S); etapa(S, agora);
  },
  acoes: {
    entregar(S, j, m, agora) {
      const d = S.d; exige(['frase', 'caderno'].includes(S.tela) && m.passo === d.passo, 'Essa etapa já acabou.');
      exige(jogam(S).includes(j.id), 'Desta vez nenhum caderno está com você.'); exige(!d.ok.includes(j.id), 'Você já entregou.');
      const c = cadernoDe(S, j.id), desenha = d.passo > 0 && util(c.itens).t === 'frase';
      if (m.nada === true) { exige(d.fechando, 'Ainda dá tempo.'); c.itens.push(d.passo ? { por: j.id, t: 'nada' } : { por: j.id, t: 'frase', x: c.sug[0], auto: true }); }
      else if (desenha) { const x = valida(m.x); exige(x, 'O desenho não chegou direito. Tente de novo.'); c.itens.push({ por: j.id, t: 'desenho', x: JSON.stringify(x) }); }
      else { const x = typeof m.x === 'string' ? texto(m.x, LETRAS) : ''; exige(x, 'Escreva alguma coisa.'); c.itens.push({ por: j.id, t: 'frase', x }); }
      d.ok.push(j.id); if (todos(S)) fecha(S, agora);
    },
    // Enquanto alguém ainda não entregou, dá para pegar o caderno de volta.
    reabrir(S, j, m) {
      const d = S.d; exige(['frase', 'caderno'].includes(S.tela) && m.passo === d.passo && d.ok.includes(j.id) && !d.fechando, 'Essa etapa já acabou.');
      cadernoDe(S, j.id).itens.pop(); d.ok = d.ok.filter(id => id !== j.id);
    },
    // Quem vira a página é o dono do caderno; a tela libera o botão para os outros se ele sumir ou demorar.
    virar(S, j, m, agora) { exige(S.tela === 'pagina' && m.pagina === pagina(S.d), 'Essa página já virou.'); vira(S, agora); },
    votar(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'voto' && m.vez === d.vez, 'Essa votação já acabou.'); exige(podeVotar(S).includes(j.id), 'Você não vota neste caderno.'); exige(d.votos[j.id] == null, 'Você já votou.');
      exige(Number.isInteger(m.i) && vale(d.cad[d.vez], m.i, j.id), 'Escolha uma página de outra pessoa.');
      d.votos[j.id] = m.i; if (votaram(S)) apura(S, agora);
    },
  },
  segue(S, agora) {
    const d = S.d;
    if (S.tela === 'pagina') return vira(S, agora);
    if (S.tela === 'voto') return apura(S, agora);
    // Acabou o tempo: uns segundos para os celulares mandarem o que está na tela.
    if (!d.fechando && !todos(S)) { d.fechando = true; return prazo(S, agora, RECOLHE); }
    fecha(S, agora);
  },
  saiu(S, j, agora) {
    const d = S.d;
    if (S.tela === 'frase') { d.cad = d.cad.filter(c => c.dono !== j.id); d.ordem = d.ordem.filter(id => id !== j.id); d.ok = d.ok.filter(id => id !== j.id); arruma(S); }
    // Depois da primeira frase o caderno de quem saiu continua rodando; a vez dessa pessoa é pulada, sem página em branco.
    if (S.tela === 'caderno') { d.saiu = true; if (d.maos) delete d.maos[j.id]; d.ok = d.ok.filter(id => id !== j.id); }
    if (S.tela === 'voto') { delete d.votos[j.id]; if (votaram(S)) apura(S, agora); }
    else if (S.tela !== 'pagina' && todos(S)) fecha(S, agora);
  },
  visao(S, j) {
    const d = S.d, id = j?.id;
    if (S.tela === 'fim') return { nomes: d.nomes, top: d.top.map(i => ({ ...solta(i), antes: solta(i.antes) })) };
    if (S.tela === 'frase' || S.tela === 'caderno') {
      const v = { p: d.p, passo: d.passo, total: d.total, fechando: d.fechando, fazem: d.fazem, jogam: jogam(S), prontos: d.ok };
      if (d.maos) v.ultima = true;
      if (j && d.ok.includes(id) && !d.fechando) v.fiz = cadernoDe(S, id).itens.at(-1).t;
      if (!j || !v.jogam.includes(id) || d.ok.includes(id)) return v;
      const c = cadernoDe(S, id); if (!d.passo) return { ...v, sug: c.sug };
      const { t, x } = solta(util(c.itens)); return { ...v, recebi: { t, x } };
    }
    const c = d.cad[d.vez], v = { p: d.p, nomes: d.nomes, vez: d.vez, de: d.cad.length, dono: c.dono };
    if (S.tela === 'pagina') { const i = c.itens[d.pag]; return { ...v, pagina: pagina(d), pag: d.pag, paginas: c.itens.length, i: solta(i), antes: d.pag && i.t !== 'nada' ? solta(util(c.itens, d.pag)) : null }; }
    const podem = podeVotar(S);
    return { ...v, itens: c.itens.map((i, k) => solta(d.mini[k] ? { ...i, x: d.mini[k] } : i)), jogam: podem, prontos: podem.filter(x => d.votos[x] != null), voto: d.votos[id] ?? null };
  },
};
