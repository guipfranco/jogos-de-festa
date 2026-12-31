import info from '../../public/jogos/cidade/info.js';
import { ADEUS, CALMA, MORTE, NOITE, SALVO } from './conteudo.js';
import { ativos, exige, mix, pessoa, prazo, sorteia, sorteiaPacotes } from '../../nucleo.js';

// Assassinos por número de jogadores, sem contar quem narra. Os números vêm de jogos/cidade/simula.mjs.
export const quantos = n => n < 7 ? 1 : n < 15 ? 2 : 3;
const cabem = n => Math.max(1, Math.floor((n - 1) / 2));
const NOITE_S = 25, RECADO_S = 10, VOTO_S = 45;
const PLURAL = { assassino: ['assassino', 'assassinos'], anjo: ['anjo', 'anjos'], detetive: ['detetive', 'detetives'], cidadao: ['cidadão', 'cidadãos'] };

const ids = S => ativos(S).map(j => j.id);
const jogam = S => ids(S).filter(id => id !== S.d.narra);
const vivos = S => jogam(S).filter(id => !S.d.mortos.some(m => m.id === id));
const papel = (S, id) => S.d.papeis[id];
const com = (S, p) => vivos(S).filter(id => papel(S, id) === p);
const guarda = S => S.cidade ??= { n: 0, vit: [0, 0], narraram: [] };
const nome = (S, id) => pessoa(S, id)?.nome ?? S.d.nomes[id] ?? 'Quem saiu';
const calma = S => S.d.noite === 1;
const conta = l => { const c = {}; for (const x of l) c[x] = (c[x] ?? 0) + 1; return c; };
const maisVotados = l => { const c = conta(l), m = Math.max(0, ...Object.values(c)); return Object.keys(c).filter(k => c[k] === m).map(Number); };
const cronica = (S, chave, pac, n) => sorteiaPacotes(S, 'cidade-' + chave, pac, S.cfg.pacotes, 1)[0].replaceAll('{n}', n);
const basta = S => Math.floor(vivos(S).length / 2) + 1;

// Relógio de cada etapa. Com uma pessoa narrando, só a conversa tem relógio: o resto é no ritmo dela.
function vai(S, tela, agora) {
  const d = S.d; S.tela = tela;
  const seg = { papeis: 60, noite: NOITE_S, recado: RECADO_S, manha: 40, voto: VOTO_S, veredito: 45 }[tela];
  prazo(S, agora, tela === 'conversa' ? S.cfg.conversa : d.narra === null ? seg : null);
}
function distribui(S, agora) {
  const d = S.d, g = guarda(S); d.n = ++g.n; d.mortos = []; d.papeis = {}; const l = mix(jogam(S)), n = l.length;
  const k = Math.min(cabem(n), S.cfg.assassinos === 'auto' ? quantos(n) : S.cfg.assassinos);
  l.forEach((id, i) => d.papeis[id] = i < k ? 'assassino' : i === k ? 'anjo' : i === k + 1 ? 'detetive' : 'cidadao');
  d.roda = { assassino: k, anjo: 1, detetive: 1, cidadao: n - k - 2 };
  Object.assign(d, { noite: 0, viram: [], picks: {}, passo: null, travou: false, noticia: null, boca: [], cad: Object.fromEntries(l.map(id => [id, []])), protegeu: null,
    pronto: [], votos: {}, turno: 1, entre: null, ver: null, bolao: {}, acertos: {}, hist: [], vence: null, porque: null });
  vai(S, 'papeis', agora);
}
function abre(S, narra, agora) {
  const g = guarda(S); S.d.narra = narra; if (narra !== null) g.narraram = [...g.narraram.filter(x => x !== narra), narra];
  distribui(S, agora);
}
function sorteado(S, agora) {
  const g = guarda(S), l = ids(S), novos = l.filter(id => !g.narraram.includes(id));
  abre(S, novos.length ? mix(novos)[0] : g.narraram.find(id => l.includes(id)), agora);
}

// Noite. Pelo sistema: 'noite' (todos tocam num nome) e 'recado' (todos leem uma linha), sempre com o mesmo tempo.
// Com uma pessoa narrando: 'sono', em passos, com um papel acordado por vez.
function anoitece(S, agora) {
  const d = S.d; d.noite++; d.picks = {}; d.travou = false; d.noticia = null; d.boca = []; d.passo = 'dorme'; d.abre = cronica(S, 'noite', NOITE, '');
  vai(S, d.narra === null ? 'noite' : 'sono', agora);
}
// Papel que a mesa já sabe que saiu não é chamado. Se ninguém sabe, quem narra chama assim mesmo.
const passos = S => ['dorme', 'assassino', ...['anjo', 'detetive'].filter(p => !(p === 'anjo' && calma(S)) && (com(S, p).length || !S.cfg.revela && S.d.roda[p])), 'acorda'];
const vez = S => ['assassino', 'anjo', 'detetive'].includes(S.d.passo) ? S.d.passo : null;
function passa(S, agora) {
  const d = S.d, l = passos(S); d.passo = l[l.indexOf(d.passo) + 1] ?? 'acorda'; if (d.passo === 'acorda') resolve(S); vai(S, 'sono', agora);
}
const anota = (S, id, q, x = {}) => S.d.cad[id]?.push({ n: S.d.noite, q, ...x });
const investiga = (S, id, q, s) => anota(S, id, q, { r: papel(S, q) === 'assassino', s });
// Decide a noite. Quem não tocou é sorteado, menos cidadão. As mortes só valem ao amanhecer.
function resolve(S) {
  const d = S.d, v = vivos(S), sorte = l => mix(l)[0] ?? null, h = { n: d.noite };
  const maus = com(S, 'assassino'), alvos = v.filter(id => papel(S, id) !== 'assassino'); let alvo = null, prot = null;
  if (!calma(S)) {
    const p = maus.map(id => d.picks[id]).filter(q => alvos.includes(q)); alvo = sorte(p.length ? maisVotados(p) : alvos);
    for (const id of com(S, 'anjo')) { const q = d.picks[id], s = q === undefined; prot = s ? sorte(v.filter(x => x !== d.protegeu)) : q; anota(S, id, prot, { s }); }
    d.protegeu = prot;
  } else for (const id of com(S, 'anjo')) anota(S, id, null);
  for (const id of maus) anota(S, id, alvo, { s: alvo !== null && !maus.some(x => d.picks[x] === alvo) });
  for (const id of com(S, 'detetive')) {
    if (d.travou) { h.inv = d.cad[id].at(-1)?.q; continue; }
    const vistos = d.cad[id].map(c => c.q), outros = v.filter(x => x !== id), novos = outros.filter(x => !vistos.includes(x)), q = d.picks[id] ?? sorte(novos.length ? novos : outros);
    if (q !== null) investiga(S, id, q, d.picks[id] === undefined); h.inv = q;
  }
  const falam = com(S, 'cidadao').map(id => d.picks[id]).filter(q => q !== undefined);
  for (const id of com(S, 'cidadao')) anota(S, id, d.picks[id] ?? null);
  // Na boca do povo: só quem juntou duas ou mais desconfianças, sem número, para não dizer quantos cidadãos restam.
  const topo = maisVotados(falam); d.boca = d.narra === null && topo.length <= 2 && falam.filter(q => q === topo[0]).length > 1 ? topo : [];
  const salvo = alvo !== null && alvo === prot; Object.assign(h, { alvo, prot, salvo }); d.hist.push(h);
  d.noticia = { morreu: salvo ? null : alvo, t: calma(S) ? sorteia(S, 'cidade-calma', CALMA, 1)[0] : salvo ? cronica(S, 'salvo', SALVO, '') : cronica(S, 'morte', MORTE, nome(S, alvo)) };
}
function amanhece(S, agora) {
  const d = S.d, q = d.noticia.morreu; if (q !== null && vivos(S).includes(q)) d.mortos.push({ id: q, n: d.noite, como: 'noite' });
  d.picks = {}; d.passo = null; vai(S, 'manha', agora);
}
// 0 a cidade, 1 os assassinos, null segue o jogo.
const vencedor = S => { const m = com(S, 'assassino').length, v = vivos(S).length; return !m ? 0 : m * 2 >= v ? 1 : null; };
function acaba(S, vence, agora, porque = null) {
  const d = S.d; d.vence = vence; d.porque = porque; guarda(S).vit[vence]++;
  for (const id of jogam(S)) if ((papel(S, id) === 'assassino') === (vence === 1)) pessoa(S, id).pontos = 1;
  S.tela = 'fim'; prazo(S, agora, null);
}
const ouAcaba = (S, agora, f) => { const q = vencedor(S); q === null ? f(S, agora) : acaba(S, q, agora); };

const conversa = (S, agora) => { S.d.pronto = []; vai(S, 'conversa', agora); };
function votacao(S, agora, entre = null) { const d = S.d; d.entre = entre; d.turno = entre ? 2 : 1; d.votos = {}; d.pronto = []; vai(S, 'voto', agora); }
function apura(S, agora) {
  const d = S.d, l = maisVotados(Object.values(d.votos));
  if (l.length > 1 && d.turno === 1) { d.antes = { ...d.votos }; return votacao(S, agora, l); }
  const sai = l.length === 1 ? l[0] : null; d.ver = { sai, votos: { ...d.votos }, porque: sai !== null ? null : l.length ? 'empate' : 'ninguem', t: sai === null ? null : cronica(S, 'adeus', ADEUS, nome(S, sai)) };
  if (sai !== null) { d.mortos.push({ id: sai, n: d.noite, como: 'voto' }); for (const [id, q] of Object.entries(d.bolao)) if (q === sai) d.acertos[id] = (d.acertos[id] ?? 0) + 1; }
  d.hist.at(-1).sai = sai; d.bolao = {}; vai(S, 'veredito', agora);
}
function segue(S, agora) {
  const d = S.d;
  if (S.tela === 'narrador') sorteado(S, agora);
  else if (S.tela === 'papeis') anoitece(S, agora);
  else if (S.tela === 'noite') { resolve(S); vai(S, 'recado', agora); }
  else if (S.tela === 'recado' || S.tela === 'sono' && d.passo === 'acorda') amanhece(S, agora);
  else if (S.tela === 'sono') passa(S, agora);
  else if (S.tela === 'manha') ouAcaba(S, agora, conversa);
  else if (S.tela === 'conversa') votacao(S, agora);
  else if (S.tela === 'voto') apura(S, agora);
  else if (S.tela === 'veredito') ouAcaba(S, agora, anoitece);
}
// O que pode ter ficado completo depois de um toque ou de uma saída. A noite nunca acaba antes do tempo.
function confere(S, agora) {
  const d = S.d, v = vivos(S);
  if (S.tela === 'papeis' && d.narra === null && v.every(id => d.viram.includes(id))) return anoitece(S, agora);
  if (S.tela === 'conversa' && d.pronto.length >= basta(S)) return votacao(S, agora);
  if (S.tela === 'voto' && v.every(id => d.votos[id] !== undefined)) apura(S, agora);
}

const E = (S, l) => l.map(id => nome(S, id)).join(' e ');
const eraDe = (S, id) => S.cfg.revela ? ` ${nome(S, id)} era ${PLURAL[papel(S, id)][0]}.` : '';
// O que se ouve em voz alta. Só o que é público: vai para todos os aparelhos.
function fala(S) {
  const d = S.d, q = d.ver?.sai;
  switch (S.tela) {
    case 'papeis': return 'Cada um olha o seu papel, sem mostrar a ninguém.';
    case 'noite': return `${d.abre} Toquem em um nome, em silêncio.`;
    case 'recado': return 'Agora cada um lê o seu recado.';
    case 'manha': return `Amanheceu. ${d.noticia.t}${d.noticia.morreu !== null ? eraDe(S, d.noticia.morreu) : ''}`;
    case 'conversa': return vivos(S).length < 4 ? 'Conversem. É a hora da verdade.' : 'Conversem. Quem está mentindo?';
    case 'voto': return d.turno === 2 ? `Deu empate. Votem de novo, só entre ${E(S, d.entre)}.` : 'Hora de votar. Quem sai da cidade?';
    case 'veredito': return q === null ? (d.ver.porque === 'empate' ? 'Empate outra vez. Ninguém sai.' : 'Ninguém votou. Ninguém sai.') : `${d.ver.t}${eraDe(S, q)}`;
    case 'fim': return d.vence === 0 ? 'Fim de jogo. A cidade venceu.' : d.roda.assassino > 1 ? 'Fim de jogo. Os assassinos venceram.' : 'Fim de jogo. O crime venceu.';
  }
  return null;
}
// Para quem narra: o que ler em voz alta, um lembrete só dela e o nome do botão que segue.
function roteiro(S) {
  const d = S.d, r = (ler, nota, botao) => ({ ler, nota, botao }), varios = d.roda.assassino > 1, CHAMA = { assassino: varios ? 'Assassinos' : 'Assassino', anjo: 'Anjo', detetive: 'Detetive' };
  if (S.tela === 'papeis') return r(['Cada um olha o seu papel, sem mostrar a ninguém.', 'Quem souber demais, finja que não sabe.'], 'Espere todos olharem.', 'Começar a noite');
  if (S.tela === 'sono') {
    const l = passos(S), ant = l[l.indexOf(d.passo) - 1], dorme = CHAMA[ant] ? `${CHAMA[ant]}, ${ant === 'assassino' && varios ? 'durmam' : 'durma'}.` : null, seg = l[l.indexOf(d.passo) + 1], prox = CHAMA[seg] ? `Chamar ${seg === 'assassino' && varios ? 'os assassinos' : 'o ' + seg}` : 'Amanhecer', p = vez(S);
    if (d.passo === 'dorme') return r([d.abre, 'Todos de olhos fechados, com o celular na mão.'], 'Espere o silêncio.', prox);
    if (d.passo === 'acorda') return r([dorme, 'Cidade, acorde.', d.noticia.t + (d.noticia.morreu !== null ? eraDe(S, d.noticia.morreu) : '')].filter(Boolean), 'A notícia só aparece nos outros celulares quando você tocar no botão.', 'Mostrar a notícia');
    const ler = [dorme, `${CHAMA[p]}, ${p === 'assassino' && varios ? 'acordem' : 'acorde'}.`, p === 'assassino' ? calma(S) ? (varios ? 'Vejam quem está com vocês. ' : '') + 'Nesta noite ninguém morre.' : varios ? 'Combinem sem falar e toquem na vítima.' : 'Toque na vítima.' : p === 'anjo' ? 'Toque em quem você quer proteger.' : 'Toque em quem você quer investigar.'].filter(Boolean);
    return r(ler, !com(S, p).length ? 'Esse papel já saiu, e a roda não sabe. Conte até cinco e siga.' : null, prox);
  }
  if (S.tela === 'manha') return r([d.noticia.morreu !== null ? `${nome(S, d.noticia.morreu)}, a partir de agora, silêncio.` : 'Todos continuam na roda.'], null, vencedor(S) === null ? 'Abrir a conversa' : 'Mostrar o fim');
  if (S.tela === 'conversa') return r(['Conversem. Quem está mentindo?'], 'Puxe quem está calado. Quando o tempo acabar, a votação abre.', 'Abrir a votação');
  if (S.tela === 'voto') return r([fala(S)], 'Quando todos votarem, o resultado aparece para a roda inteira.', 'Contar os votos');
  if (S.tela === 'veredito') return r([fala(S), d.ver.sai !== null ? `${nome(S, d.ver.sai)}, uma frase de despedida. Depois, silêncio.` : null].filter(Boolean), null, vencedor(S) === null ? 'Começar a noite' : 'Mostrar o fim');
  return null;
}

export default {
  info,
  comeca(S, agora) {
    const n = ativos(S).length, narra = S.cfg.narra !== 'sistema'; exige(!narra || n >= 6, 'Com uma pessoa narrando, são pelo menos 6: 5 jogam e 1 narra.');
    const j = n - narra; exige(S.cfg.assassinos === 'auto' || S.cfg.assassinos <= cabem(j), `Com ${j} jogando, são no máximo ${cabem(j)} assassinos.`);
    S.d = { narra: null, papeis: {}, mortos: [], nomes: {} };
    if (S.cfg.narra === 'dono') return abre(S, (S.jog.find(j => j.dev === S.host) ?? ativos(S)[0]).id, agora);
    if (narra) { S.tela = 'narrador'; prazo(S, agora, null); } else abre(S, null, agora);
  },
  acoes: {
    souNarrador(S, j, m, agora) { exige(S.tela === 'narrador', 'Já tem gente narrando.'); abre(S, j.id, agora); },
    sortearNarrador(S, j, m, agora) { exige(S.tela === 'narrador', 'Já tem gente narrando.'); sorteado(S, agora); },
    vi(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'papeis', 'O jogo já passou dessa etapa.'); exige(j.id !== d.narra, 'Quem narra não tem papel.'); exige(!d.viram.includes(j.id), 'Você já viu.');
      d.viram.push(j.id); confere(S, agora);
    },
    // O toque da noite. Vale para todos, com as mesmas recusas, e pode mudar até a noite acabar.
    toca(S, j, m) {
      const d = S.d, p = papel(S, j.id), v = vivos(S); exige(['noite', 'sono'].includes(S.tela), 'Agora não é noite.'); exige(v.includes(j.id), 'Quem saiu só assiste.');
      if (S.tela === 'sono') exige(vez(S) === p, 'Continue de olhos fechados.');
      escolhe(S, j.id, m.quem);
    },
    // Quem narra marca por quem apontou com o dedo ou está sem celular.
    marca(S, j, m) {
      const d = S.d, p = vez(S); exige(S.tela === 'sono' && p, 'Agora não é hora de marcar.'); exige(j.id === d.narra, 'Só quem narra marca.');
      const l = com(S, p); exige(l.length, 'Esse papel já saiu.'); for (const id of l) escolhe(S, id, m.quem);
    },
    adiante(S, j, m, agora) {
      const d = S.d; exige(d.narra === null ? ['manha', 'veredito'].includes(S.tela) : S.tela !== 'narrador', 'Agora não dá para seguir.'); exige(d.narra === null || j.id === d.narra, 'Quem narra é que segue.');
      if (d.narra !== null && S.tela === 'sono') exige(m.passo === d.passo, 'O jogo já passou dessa etapa.');
      segue(S, agora);
    },
    pronto(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'conversa', 'O jogo já passou dessa etapa.'); exige(vivos(S).includes(j.id), 'Só quem está na roda pede a votação.');
      d.pronto = d.pronto.includes(j.id) ? d.pronto.filter(x => x !== j.id) : [...d.pronto, j.id]; confere(S, agora);
    },
    mais(S, j) { exige(S.tela === 'conversa' && S.fimEm, 'Agora não há relógio.'); exige(j.id === S.d.narra, 'Só quem narra dá mais tempo.'); S.fimEm += 60000; },
    votar(S, j, m, agora) {
      const d = S.d, v = vivos(S); exige(S.tela === 'voto', 'Agora não é hora de votar.'); exige(v.includes(j.id), 'Só vota quem está na roda.'); exige(d.votos[j.id] === undefined, 'Você já votou.');
      exige(m.turno === d.turno, 'Essa votação já acabou.'); exige((d.entre ?? v).includes(m.quem), 'Escolha uma pessoa da lista.'); exige(m.quem !== j.id, 'Você não pode votar em si.');
      d.votos[j.id] = m.quem; confere(S, agora);
    },
    bolao(S, j, m) {
      const d = S.d; exige(!['narrador', 'papeis', 'voto', 'veredito'].includes(S.tela), 'O bolão abre de novo na próxima noite.'); exige(d.mortos.some(x => x.id === j.id), 'O bolão é de quem já saiu.');
      exige(vivos(S).includes(m.quem), 'Escolha alguém que está na roda.'); d.bolao[j.id] = m.quem;
    },
  },
  segue,
  saiu(S, j, agora) {
    const d = S.d, id = j.id; d.nomes[id] = j.nome; if (S.tela === 'narrador') return;
    if (id === d.narra) {
      d.narra = null; d.assumiu = true;
      // Sem quem narrava, o sistema assume. A noite pela metade vira uma noite comum, com o que já foi tocado.
      const t = S.tela === 'sono' ? d.passo === 'acorda' ? 'recado' : 'noite' : S.tela; d.passo = null; const f = S.fimEm; vai(S, t, agora); if (t === 'conversa') S.fimEm = f; return confere(S, agora);
    }
    if (S.tela === 'papeis') return distribui(S, agora);
    const p = d.papeis[id], vivia = !d.mortos.some(m => m.id === id);
    delete d.picks[id]; delete d.votos[id]; delete d.bolao[id]; d.pronto = d.pronto.filter(x => x !== id);
    for (const l of [d.picks, d.votos, d.bolao]) for (const k in l) if (l[k] === id) delete l[k];
    d.boca = d.boca.filter(x => x !== id); if (d.protegeu === id) d.protegeu = null; if (!vivia) return;
    d.mortos.push({ id, n: d.noite, como: 'saiu' });
    // Na manhã e no veredito a conta é feita ao seguir; nas outras etapas, na hora.
    const q = vencedor(S); if (q !== null) return acaba(S, q, agora, q === 0 && p === 'assassino' ? 'fugiu' : null);
    if (S.tela === 'sono' && vez(S) && !passos(S).includes(d.passo)) { d.passo = d.passo === 'anjo' ? 'assassino' : passos(S).at(-2); return passa(S, agora); }
    if (S.tela === 'voto' && d.entre?.includes(id)) return votacao(S, agora);
    confere(S, agora);
  },
  visao(S, j) {
    const d = S.d, g = guarda(S), id = j?.id; if (S.tela === 'narrador') return { vit: g.vit, narraram: g.narraram };
    const fim = S.tela === 'fim', morto = d.mortos.find(m => m.id === id), narra = id !== undefined && id === d.narra, p = id === undefined ? null : papel(S, id) ?? null, tudo = narra || !!morto || fim, v = vivos(S);
    const mostra = m => ({ ...m, papel: S.cfg.revela || fim ? papel(S, m.id) : null }), noite = ['noite', 'sono'].includes(S.tela);
    const x = { vit: g.vit, n: d.n, noite: d.noite, narra: d.narra, assumiu: !!d.assumiu, vivos: v, mortos: d.mortos.map(mostra), nomes: d.nomes, roda: d.roda, fala: { k: [d.n, d.noite, S.tela, d.turno].join('.'), t: fala(S) }, abre: d.abre ?? null,
      eu: p && { papel: p, vive: !morto, cad: d.cad[id], pares: p === 'assassino' ? Object.keys(d.papeis).map(Number).filter(q => q !== id && papel(S, q) === p) : [] },
      tudo: tudo ? { papeis: d.papeis } : null };
    if (S.tela === 'papeis') x.viram = d.viram;
    if (noite) {
      x.tocaram = S.tela === 'noite' ? Object.keys(d.picks).length : null; x.passo = S.tela === 'sono' ? d.passo : null;
      const escolhas = f => Object.fromEntries(Object.entries(d.picks).filter(([k]) => f(+k)));
      if (x.eu) { x.eu.pick = d.picks[id] ?? null; x.eu.evita = p === 'anjo' ? d.protegeu : null; x.eu.vez = !morto && (S.tela === 'noite' || vez(S) === p); x.eu.deles = p === 'assassino' && !morto ? escolhas(k => k !== id && papel(S, k) === p) : {}; }
      if (x.tudo) x.tudo.picks = escolhas(k => papel(S, k) !== 'cidadao');
    }
    if (S.tela === 'recado' && x.eu) x.eu.recado = !morto ? d.cad[id].at(-1) ?? null : null;
    if (['manha', 'conversa', 'voto'].includes(S.tela)) { x.noticia = d.noticia; x.boca = d.boca; }
    if (S.tela === 'conversa') { x.pronto = d.pronto; x.basta = basta(S); }
    if (S.tela === 'voto') { x.votaram = Object.keys(d.votos).map(Number); x.entre = d.entre; x.turno = d.turno; x.meu = d.votos[id] ?? null; x.antes = d.entre ? d.antes : null; }
    if (S.tela === 'veredito') x.ver = d.ver;
    if (morto) x.bolao = { meu: d.bolao[id] ?? null, acertos: d.acertos[id] ?? 0, aberto: !['voto', 'veredito', 'fim'].includes(S.tela) };
    if (narra) x.roteiro = roteiro(S);
    if (fim) Object.assign(x, { vence: d.vence, porque: d.porque, hist: d.hist, acertos: d.acertos });
    return x;
  },
};
function escolhe(S, id, quem) {
  const d = S.d, p = papel(S, id); exige(vivos(S).includes(quem), 'Escolha alguém que está na roda.');
  exige(p === 'anjo' || quem !== id, 'Escolha outra pessoa.'); exige(p !== 'assassino' || papel(S, quem) !== p, 'Essa pessoa está com você.');
  exige(p !== 'anjo' || quem !== d.protegeu, 'Você protegeu essa pessoa na noite passada. Escolha outra.');
  // O detetive de olhos abertos vê a resposta na hora, então só investiga uma vez por noite.
  if (p === 'detetive') { exige(!d.travou, 'Você já investigou nesta noite.'); if (S.tela === 'sono') { d.travou = true; investiga(S, id, quem, false); } }
  d.picks[id] = quem;
}
