// O que é igual em todos os jogos: sala, gente, configuração, relógio, pausa, fim. Sem rede: quem chama passa a hora.
import { JOGOS } from './jogos/indice.js';

export class Recusa extends Error { constructor(msg, cod) { super(msg); this.cod = cod; } }
export const exige = (ok, msg) => { if (!ok) throw new Recusa(msg); };
export const texto = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
export const mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// Lê o corpo de um pedido. Sem "toString" e "valueOf" vindos de fora, que quebrariam String() e Number() nas regras.
export function leCorpo(t) {
  let m; try { m = JSON.parse(t, (k, v) => k === 'toString' || k === 'valueOf' ? undefined : v); } catch {}
  exige(m && typeof m === 'object', 'Mensagem inválida.'); return m;
}
// Compara respostas sem ligar para acento, maiúscula, pontuação e espaço.
export const normal = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');

// Nome só de emoji ou de outro alfabeto fica vazio em normal(): aí vale o texto como veio.
const mesmoNome = (a, b) => (normal(a) || a) === (normal(b) || b);
const jogo = S => JOGOS[S.jogo];
const padroes = id => Object.fromEntries(Object.entries(JOGOS[id].info.cfg ?? {}).map(([k, c]) => [k, structuredClone(c.padrao)]));
export const ativos = S => S.jog.filter(j => !j.fora);
export const pessoa = (S, id) => S.jog.find(j => j.id === id);
export const prazo = (S, agora, seg) => { S.fimEm = seg ? agora + seg * 1000 : null; };
// Sorteia n itens da lista sem repetir o que já saiu nesta sala. Guarda a posição de cada um; quando acaba, recomeça.
export function sorteia(S, chave, lista, n) {
  const u = (S.usadas ??= {})[chave] ??= [];
  let livres = lista.map((_, i) => i).filter(i => !u.includes(i));
  if (livres.length < n) { u.length = 0; livres = lista.map((_, i) => i); }
  const l = mix(livres).slice(0, n); u.push(...l); return l.map(i => lista[i]);
}
// Sorteia n itens dos pacotes ligados ({ id: lista }) sem repetir na sala até acabar tudo. Com o geral e algum temático ligados, metade vem dos
// temáticos, divididos por igual; pacote que acaba cede a vez aos outros. Guarda as posições usadas por pacote.
export function sorteiaPacotes(S, chave, pacotes, ligados, n) {
  // Sala antiga: a lista única de posições era do geral, e a opção de pacotes não existia.
  const antes = (S.usadas ??= {})[chave], u = S.usadas[chave] = Array.isArray(antes) ? { geral: antes } : antes ?? {};
  let ids = Object.keys(pacotes).filter(p => ligados?.includes(p)); if (!ids.length) ids = Object.keys(pacotes).slice(0, 1);
  const saiu = [], livres = p => pacotes[p].map((_, i) => i).filter(i => !(u[p] ??= []).includes(i)), conta = p => saiu.filter(x => x.p === p).length;
  while (saiu.length < n) {
    let com = ids.filter(p => livres(p).length);
    // Acabou tudo: recomeça, menos o que saiu neste mesmo sorteio.
    if (!com.length) { for (const p of ids) u[p] = saiu.filter(x => x.p === p).map(x => x.i); com = ids.filter(p => livres(p).length); if (!com.length) break; }
    const tema = com.filter(p => p !== 'geral'), g = conta('geral'), t = saiu.length - g;
    const doTema = tema.length && (tema.length === com.length || t < g || t === g && Math.random() < .5);
    const p = doTema ? mix(tema).sort((a, b) => conta(a) - conta(b))[0] : 'geral', i = mix(livres(p))[0];
    u[p].push(i); saiu.push({ p, i });
  }
  return mix(saiu).map(({ p, i }) => pacotes[p][i]);
}

export function novaSala(cod, id, teste = false) {
  exige(Object.hasOwn(JOGOS, id), 'Jogo desconhecido.');
  return { cod, jogo: id, host: null, tela: 'lobby', seq: 1, jog: [], cfg: padroes(id), d: null, fimEm: null, resta: null, usadas: {}, ...teste && { teste } };
}
export const conhece = (S, dev) => S.jog.some(j => j.dev === dev);
export function entrar(S, dev, nome) {
  nome = texto(nome, 16); exige(nome, 'Escreva um nome.'); exige(S.jog.length < 20, 'A sala está cheia.');
  exige(!S.jog.some(j => mesmoNome(j.nome, nome)), 'Já tem alguém com esse nome. Use outro.');
  S.host ??= dev;
  let cor = 0; while (S.jog.some(j => j.cor === cor)) cor++;
  // Quem chega no meio assiste e entra na próxima partida.
  S.jog.push({ id: S.seq++, nome, dev, cor, pontos: 0, fora: S.tela !== 'lobby' });
}

const paraLobby = S => { S.tela = 'lobby'; S.d = null; S.fimEm = S.resta = null; S.jog.forEach(j => { j.fora = false; j.pontos = 0; }); };
const noJogo = S => !['lobby', 'fim'].includes(S.tela);
// Diário: o que cada partida, nota e recado deixa para o caderno, sem nome de ninguém. Quem cuida da rede leva embora e esvazia. Sala de teste não anota.
const anota = (S, x) => { if (!S.teste) (S.diario ??= []).push(x); };
// Percebe o fim da partida: acabou de verdade ou foi largada, e em que etapa.
export function confere(S, agora, largada = false) {
  const p = S.partida; if (!p || p.fim) return;
  if (noJogo(S) && !largada) { p.tela = S.tela; return; }
  p.fim = agora; const acabou = S.tela === 'fim';
  anota(S, { t: 'partida', id: p.id, jogo: p.jogo, n: p.quem.length, inicio: p.inicio, fim: agora, acabou, tela: p.tela, cfg: p.cfg });
  if (acabou) S.ultima = { id: p.id, jogo: p.jogo, quem: p.quem, notas: {} };
}
// Valem em qualquer etapa, para quem está na sala.
const LIVRES = {
  // A nota é da última partida acabada, mesmo que a sala já esteja em outra. 3 = jogaria de novo, 2 = talvez, 1 = não.
  avaliar(S, j, m, agora) {
    const u = S.ultima, nota = +m.nota; exige(u?.quem.includes(j.id), 'Ainda não há partida para avaliar.'); exige([1, 2, 3].includes(nota), 'Escolha uma das opções.');
    const x = u.notas[j.id] = { n: nota, t: m.texto === undefined ? u.notas[j.id]?.t ?? '' : texto(m.texto, 400) };
    anota(S, { t: 'nota', id: u.id + '-' + j.id, jogo: u.jogo, nota, texto: x.t, em: agora });
  },
  recado(S, j, m, agora) {
    const t = texto(m.texto, 400); exige(t.length > 2, 'Escreva o que aconteceu.'); exige((S.recados ??= 0) < 40, 'Esta sala já mandou muitos recados.'); S.recados++;
    anota(S, { t: 'recado', id: crypto.randomUUID(), jogo: S.jogo, tela: S.tela, n: S.jog.length, texto: t, em: agora });
  },
};
export function relogio(S, agora) {
  if (!S.fimEm || agora < S.fimEm) return false;
  S.fimEm = null; if (noJogo(S)) jogo(S).segue(S, agora); confere(S, agora); return true;
}
export const DE_TODOS = Object.keys(LIVRES).concat('virarHost');
export const DO_HOST = {
  escolher(S, m) { exige(!noJogo(S), 'Acabe a partida antes de trocar de jogo.'); exige(Object.hasOwn(JOGOS, m.jogo), 'Jogo desconhecido.'); paraLobby(S);
    // As opções de cada jogo ficam guardadas na sala, e os pacotes de palavras seguem de um jogo para o outro.
    (S.cfgs ??= {})[S.jogo] = S.cfg; if (S.cfg.pacotes) S.pacotes = S.cfg.pacotes;
    S.jogo = m.jogo; S.cfg = { ...padroes(m.jogo), ...S.cfgs[m.jogo] };
    const tem = jogo(S).info.cfg?.pacotes?.opcoes.map(o => o[0]).filter(p => S.pacotes?.includes(p)); if (tem?.length) S.cfg.pacotes = tem; },
  cfg(S, m) { exige(S.tela === 'lobby', 'O jogo já começou.'); const c = jogo(S).info.cfg ?? {}; exige(Object.hasOwn(c, m.k) && c[m.k].opcoes.some(o => o[0] === m.v), 'Opção inválida.');
    if (!c[m.k].varios) { S.cfg[m.k] = m.v; return; }
    // Várias ao mesmo tempo: o toque liga ou desliga, e sobra sempre ao menos uma. Fica na ordem das opções.
    const tem = S.cfg[m.k] ?? c[m.k].padrao, nova = c[m.k].opcoes.map(o => o[0]).filter(v => (v === m.v) !== tem.includes(v)); exige(nova.length, 'Deixe pelo menos um ligado.'); S.cfg[m.k] = nova; },
  comecar(S, m, agora) {
    exige(!noJogo(S), 'O jogo já começou.'); const i = { ...jogo(S).info, ...jogo(S).info.vagas?.(S.cfg) };
    exige(S.jog.length >= i.min, `Este jogo precisa de pelo menos ${i.min} pessoas.`); exige(S.jog.length <= i.max, `Este jogo vai até ${i.max} pessoas.`);
    paraLobby(S); jogo(S).comeca(S, agora); exige(S.tela !== 'lobby', 'O jogo não abriu.');
    S.partida = { id: crypto.randomUUID(), jogo: S.jogo, quem: S.jog.map(j => j.id), inicio: agora, tela: S.tela, cfg: structuredClone(S.cfg) };
  },
  lobby(S) { paraLobby(S); },
  // Alguém travou ou saiu: segue sem esperar.
  seguir(S, m, agora) { exige(noJogo(S), 'O jogo ainda não começou.'); S.resta = null; S.fimEm = null; jogo(S).segue(S, agora); },
  pausar(S, m, agora) { if (S.fimEm) { S.resta = Math.max(1000, S.fimEm - agora); S.fimEm = null; } },
  retomar(S, m, agora) { if (S.resta) { S.fimEm = agora + S.resta; S.resta = null; } },
  tirar(S, m, agora) {
    const j = pessoa(S, m.id); exige(j, 'Essa pessoa já saiu.'); exige(j.dev !== S.host, 'Quem criou a sala não pode ser removido.');
    S.jog = S.jog.filter(x => x !== j);
    if (!noJogo(S) || j.fora) return;
    if (ativos(S).length < jogo(S).info.min) return paraLobby(S);
    // Pausado: solta o relógio para o jogo mexer nele e pausa de novo com o tempo que ficou.
    const pausado = !!S.resta; if (pausado) DO_HOST.retomar(S, m, agora);
    jogo(S).saiu(S, j, agora); if (pausado && noJogo(S)) DO_HOST.pausar(S, m, agora);
  },
};
export function agir(S, dev, m, agora, hostOn = true) {
  relogio(S, agora); try { age(S, dev, m, agora, hostOn); } finally { confere(S, agora); }
}
function age(S, dev, m, agora, hostOn) {
  const a = String(m.a), j = S.jog.find(x => x.dev === dev); exige(j, 'Entre na sala primeiro.');
  if (a === 'virarHost') { exige(!hostOn, 'Quem criou a sala ainda está aqui.'); S.host = dev; return; }
  if (Object.hasOwn(LIVRES, a)) return void LIVRES[a](S, j, m, agora);
  if (Object.hasOwn(DO_HOST, a)) { exige(dev === S.host, 'Só quem criou a sala pode fazer isso.'); return void DO_HOST[a](S, m, agora); }
  exige(noJogo(S), 'O jogo já passou dessa etapa.'); exige(!S.resta, 'O jogo está pausado.'); exige(!j.fora, 'Você entra na próxima partida.');
  exige(Object.hasOwn(jogo(S).acoes, a), 'Ação desconhecida.');
  // A tela de onde veio o toque: toque atrasado não vale na etapa seguinte.
  if (m.tela && m.tela !== S.tela) throw new Recusa('O jogo já passou dessa etapa.', 'passou');
  jogo(S).acoes[a](S, j, m, agora);
}
export function visao(S, dev, agora, on = () => true) {
  const j = (dev && S.jog.find(x => x.dev === dev)) || null;
  return { cod: S.cod, jogo: S.jogo, tela: S.tela, agora, eu: j?.id ?? null, fora: !!j?.fora, host: !!j && dev === S.host, hostOn: on(S.host), fimEm: S.fimEm, resta: S.resta, cfg: S.cfg,
    nota: j && S.ultima?.quem.includes(j.id) ? { jogo: S.ultima.jogo, dei: S.ultima.notas[j.id]?.n ?? null, contei: !!S.ultima.notas[j.id]?.t } : null,
    jog: S.jog.map(x => ({ id: x.id, nome: x.nome, cor: x.cor, pontos: x.pontos, fora: x.fora, on: on(x.dev), dono: x.dev === S.host })),
    d: S.tela === 'lobby' ? null : jogo(S).visao(S, j?.fora ? null : j, agora) };
}
