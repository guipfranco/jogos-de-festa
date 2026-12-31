import info from '../../public/jogos/botao/info.js';
import { compacta, valida } from '../../public/jogos/rabisco/desenho.js';
import { ativos, exige, mix, prazo, sorteia, texto } from '../../nucleo.js';
import { PARES } from './conteudo.js';

export const TIPOS = Object.keys(PARES), LETRAS = 60, TETO = 24, SORTEAR = 30, PREPARO = 12;
export const TEMPO = { escrever: 50, desenhar: 60, escala: 25, escolher: 25 };
const PAPEIS = 45, ACUSAR = 40, VOTAR = 40, VEREDITO = 15, SUSPENSE = 6, MINI = 1400;
export const quantos = n => n < 7 ? 1 : n < 10 ? 2 : 3;
export const cabem = n => n < 5 ? 2 : n < 7 ? 3 : n < 9 ? 4 : 5;
// S.d = { papeis: { id: 'alien' | 'gente' }, k: alienígenas a bordo, hacks: { id: n }, nomes, fila: ids, cmd: quem comanda, passo, desde, aviso,
//   testes: [{ n, tipo, quem: ids, certa, outra, ops, trocas: { alvo: quem usou o hack }, recebe: { id: true se foi a outra }, resp: { id } }],
//   olhos: { id: [ids] } desta rodada, faro: { id: acertos }, pronto: ids, usou: ids que já apertaram o botão,
//   acus: { quem, suspeitos, votos, passou, vence }, acusacoes, volta: etapa que a acusação interrompeu,
//   falta: ms do relógio geral, fim: a hora em que ele zera, ou null se está parado }
const ids = S => ativos(S).map(j => j.id);
const alien = (S, id) => S.d.papeis[id] === 'alien';
const teste = S => S.d.testes.at(-1);
const vai = (S, agora, tela, seg) => { S.tela = tela; S.d.passo++; S.d.desde = agora; prazo(S, agora, seg); };

// Relógio geral. Só corre na escolha e na conversa, e nelas ele é o próprio prazo da sala: a pausa da base já o segura.
// Nas outras etapas fica parado em `falta`. O "Seguir" apaga o prazo antes de chamar o jogo, por isso `fim` guarda uma cópia, acertada depois de cada pausa.
const CORRE = ['escolha', 'discussao'];
function acerta(S, agora) {
  const d = S.d; if (!CORRE.includes(S.tela)) return;
  if (S.resta) { if (d.fim !== null) { d.fim = null; d.falta = S.resta; } }
  else if (S.fimEm && S.fimEm !== d.fim) { d.fim = S.fimEm; d.falta = S.fimEm - agora; }
}
function corre(S, agora, tela) { const d = S.d; vai(S, agora, tela, Math.max(1000, d.falta) / 1000); d.fim = S.fimEm; }
function para(S, agora) {
  const d = S.d; acerta(S, agora);
  // Muito depois da hora só pode ser "Seguir" direto de uma pausa que não chegou a ser anotada: vale o último valor conhecido.
  if (d.fim !== null && agora < d.fim + 5000) d.falta = Math.max(0, d.fim - agora);
  d.fim = null;
}

// O passo começa pela hora: assim não repete entre partidas, e o celular não confunde o que marcou numa com a outra.
function papeis(S, agora) {
  const l = mix(ids(S)), k = quantos(l.length);
  S.d = { papeis: Object.fromEntries(l.map((id, i) => [id, i < k ? 'alien' : 'gente'])), k, hacks: Object.fromEntries(l.slice(0, k).map(id => [id, k === 1 ? 3 : 2])),
    nomes: Object.fromEntries(ativos(S).map(j => [j.id, j.nome])), fila: mix(l), cmd: null, passo: S.d?.passo ?? agora % 1e9, desde: agora, aviso: null, testes: [], olhos: {}, faro: {}, pronto: [], viram: [],
    usou: [], acus: null, acusacoes: [], volta: null, falta: S.cfg.relogio * 60000, fim: null };
  vai(S, agora, 'papeis', PAPEIS);
}
function comanda(S) { const d = S.d, l = ids(S); d.fila = d.fila.filter(id => l.includes(id)); d.cmd = d.fila.shift(); d.fila.push(d.cmd); }
function escolha(S, agora) { comanda(S); S.d.pronto = []; corre(S, agora, 'escolha'); }
function prepara(S, agora, tipo, quem) {
  const d = S.d, [a, b, ops] = sorteia(S, 'botao-' + tipo, PARES[tipo], 1)[0], [certa, outra] = mix([a, b]);
  para(S, agora); d.aviso = null; d.olhos = {};
  // Na ordem da sala: a ordem dos toques de quem comanda não diz nada a ninguém.
  d.testes.push({ n: d.testes.length + 1, tipo, quem: ids(S).filter(id => quem.includes(id)), certa, outra, ops: ops ?? null, trocas: {}, recebe: {}, resp: {} });
  vai(S, agora, 'preparo', PREPARO);
}
const livres = S => { const ant = teste(S)?.tipo; return TIPOS.filter(t => t !== ant); };
const aoAcaso = (S, agora) => prepara(S, agora, mix(livres(S))[0], mix(ids(S)).slice(0, cabem(ids(S).length)));
function distribui(S, agora) {
  const d = S.d, t = teste(S);
  for (const por of Object.values(t.trocas)) d.hacks[por]--;
  for (const id of t.quem) t.recebe[id] = alien(S, id) !== (id in t.trocas);
  for (const [id, l] of Object.entries(d.olhos)) if (!alien(S, id)) d.faro[id] = (d.faro[id] ?? 0) + l.filter(q => alien(S, q)).length;
  vai(S, agora, 'testar', TEMPO[t.tipo]);
}
const responderam = S => teste(S).quem.every(id => id in teste(S).resp);
function conversa(S, agora) { S.d.pronto = []; corre(S, agora, 'discussao'); }
// O desenho fica como texto, e em miniatura depois da conversa: vai junto em cada aviso da sala.
function guarda(S) { const t = teste(S); if (t?.tipo === 'desenhar') for (const id in t.resp) t.resp[id] = JSON.stringify(compacta(JSON.parse(t.resp[id]), MINI)); }
function proxima(S, agora) {
  const d = S.d; para(S, agora); if (d.falta <= 0 || d.testes.length >= TETO) return acaba(S, agora, 'aliens', 'tempo');
  guarda(S); escolha(S, agora);
}
const basta = S => Math.floor(ids(S).length / 2) + 1;
function volta(S, agora) {
  const d = S.d; d.acus = null;
  if (ids(S).every(id => d.usou.includes(id))) return acaba(S, agora, 'aliens', 'botoes');
  corre(S, agora, d.volta);
}
const votantes = S => ids(S).filter(id => !S.d.acus.suspeitos.includes(id));
const votaram = S => votantes(S).every(id => id in S.d.acus.votos);
function apura(S, agora) {
  const d = S.d, a = d.acus, contra = votantes(S).filter(id => a.votos[id] !== true);
  a.contra = contra; a.passou = !contra.length; a.vence = a.passou ? a.suspeitos.every(id => alien(S, id)) ? 'gente' : 'aliens' : null;
  d.acusacoes.push({ quem: a.quem, suspeitos: a.suspeitos, passou: a.passou, contra }); vai(S, agora, 'veredito', a.passou ? SUSPENSE : VEREDITO);
}
function acaba(S, agora, vence, porque) {
  const d = S.d; guarda(S); d.vence = vence; d.porque = porque; d.aviso = null;
  for (const j of ativos(S)) j.pontos = +(alien(S, j.id) === (vence === 'aliens'));
  vai(S, agora, 'fim', null);
}
function segue(S, agora) {
  const d = S.d;
  if (S.tela === 'papeis') escolha(S, agora);
  else if (S.tela === 'escolha') { para(S, agora); if (d.falta <= 0) acaba(S, agora, 'aliens', 'tempo'); else aoAcaso(S, agora); }
  else if (S.tela === 'preparo') distribui(S, agora);
  else if (S.tela === 'testar') conversa(S, agora);
  else if (S.tela === 'discussao') proxima(S, agora);
  else if (S.tela === 'acusar') volta(S, agora);
  else if (S.tela === 'votar') apura(S, agora);
  else if (S.tela === 'veredito') { if (d.acus.passou) acaba(S, agora, d.acus.vence, 'comporta'); else volta(S, agora); }
}
// Número que veio de botão (número) ou de formulário (texto).
const inteiro = (v, max) => { const n = typeof v === 'number' ? v : typeof v === 'string' && /^\d{1,3}$/.test(v) ? +v : NaN; return Number.isInteger(n) && n >= 0 && n <= max ? n : null; };
const LE = {
  escrever: x => (typeof x === 'string' && texto(x, LETRAS)) || null,
  desenhar: x => { const v = valida(x); return v && JSON.stringify(v); },
  escala: x => inteiro(x, 10), escolher: x => inteiro(x, 3),
};

export default {
  info, segue,
  comeca(S, agora) { S.d = null; papeis(S, agora); },
  acoes: {
    vi(S, j, m, agora) { const d = S.d; exige(S.tela === 'papeis', 'Essa etapa já passou.'); if (!d.viram.includes(j.id)) d.viram.push(j.id); if (ids(S).every(id => d.viram.includes(id))) escolha(S, agora); },
    testar(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'escolha', 'O teste já começou.'); exige(j.id === d.cmd, 'Quem escolhe é quem está no comando.'); exige(TIPOS.includes(m.tipo), 'Escolha o tipo de teste.'); exige(livres(S).includes(m.tipo), 'Esse acabou de sair. Escolha outro teste.');
      const l = ids(S), n = cabem(l.length); exige(Array.isArray(m.quem) && m.quem.length === n && new Set(m.quem).size === n && m.quem.every(id => l.includes(id)), `Escolha ${n} pessoas.`);
      prepara(S, agora, m.tipo, m.quem);
    },
    // Quem comanda não segura a mesa: depois de um tempo, qualquer pessoa manda sortear.
    sortear(S, j, m, agora) { exige(S.tela === 'escolha' && m.passo === S.d.passo, 'O teste já começou.'); exige(agora - S.d.desde >= SORTEAR * 1000, 'Dê mais um tempinho para quem está no comando.'); aoAcaso(S, agora); },
    // O toque do painel secreto é o mesmo para todos e nunca é recusado por causa do papel: um aviso na tela entregaria a pessoa.
    olho(S, j, m) {
      const d = S.d, t = teste(S), id = j.id; exige(S.tela === 'preparo', 'O painel já fechou.'); exige(t.quem.includes(m.quem), 'Escolha uma das pessoas do teste.');
      const l = d.olhos[id] ??= [];
      if (l.includes(m.quem)) { d.olhos[id] = l.filter(q => q !== m.quem); if (t.trocas[m.quem] === id) delete t.trocas[m.quem]; return; }
      l.push(m.quem); if (alien(S, id) && !(m.quem in t.trocas) && Object.values(t.trocas).filter(q => q === id).length < d.hacks[id]) t.trocas[m.quem] = id;
    },
    responder(S, j, m, agora) {
      const t = teste(S); exige(S.tela === 'testar' && inteiro(m.n, 999) === t.n, 'Esse teste já acabou.'); exige(t.quem.includes(j.id), 'Desta vez o teste não é com você.'); exige(!(j.id in t.resp), 'Você já respondeu.');
      const x = LE[t.tipo](m.x); exige(x !== null, { escrever: 'Escreva uma resposta.', desenhar: 'O desenho não chegou direito. Tente de novo.', escala: 'Escolha um número.', escolher: 'Escolha uma das opções.' }[t.tipo]);
      t.resp[j.id] = x; if (responderam(S)) conversa(S, agora);
    },
    pronto(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'discussao' && m.n === teste(S).n, 'A conversa já acabou.');
      d.pronto = d.pronto.includes(j.id) ? d.pronto.filter(x => x !== j.id) : [...d.pronto, j.id]; if (d.pronto.length >= basta(S)) proxima(S, agora);
    },
    apertar(S, j, m, agora) {
      const d = S.d; exige(CORRE.includes(S.tela), 'Agora o botão está travado.'); exige(d.testes.length, 'Façam pelo menos um teste antes.'); exige(!d.usou.includes(j.id), 'Você já apertou o botão nesta partida.');
      para(S, agora); d.usou.push(j.id); d.volta = S.tela; d.acus = { quem: j.id }; vai(S, agora, 'acusar', ACUSAR);
    },
    acusar(S, j, m, agora) {
      const d = S.d, l = ids(S); exige(S.tela === 'acusar', 'Essa acusação já passou.'); exige(j.id === d.acus.quem, 'Quem acusa é quem apertou o botão.');
      exige(Array.isArray(m.quem) && m.quem.length === d.k && new Set(m.quem).size === d.k && m.quem.every(id => l.includes(id)), `Escolha exatamente ${d.k === 1 ? '1 pessoa' : d.k + ' pessoas'}.`); exige(!m.quem.includes(j.id), 'Você não pode se acusar.');
      Object.assign(d.acus, { suspeitos: l.filter(id => m.quem.includes(id)), votos: { [j.id]: true } }); vai(S, agora, 'votar', VOTAR); if (votaram(S)) apura(S, agora);
    },
    votar(S, j, m, agora) {
      const a = S.d.acus; exige(S.tela === 'votar' && m.passo === S.d.passo, 'Essa votação já acabou.'); exige(!a.suspeitos.includes(j.id), 'Quem é acusado não vota.'); exige(!(j.id in a.votos), 'Você já votou.'); exige(typeof m.sim === 'boolean', 'Vote sim ou não.');
      a.votos[j.id] = m.sim; if (votaram(S)) apura(S, agora);
    },
    continuar(S, j, m, agora) { exige(S.tela === 'veredito' && !S.d.acus.passou && m.passo === S.d.passo, 'O jogo já seguiu.'); volta(S, agora); },
    // O celular manda isto quando o relógio volta de uma pausa, para a cópia do relógio geral ficar gravada.
    acerta(S, j, m, agora) { acerta(S, agora); },
  },
  saiu(S, j, agora) {
    const d = S.d, id = j.id, era = alien(S, id);
    if (S.tela === 'papeis') return papeis(S, agora);
    // Comporta já aberta: a acusação está decidida.
    if (S.tela === 'veredito' && d.acus.passou) return;
    acerta(S, agora); d.aviso = `${j.nome} saiu da nave. ${era ? 'Era alienígena.' : 'Era gente de verdade.'}`;
    if (era && !--d.k) return acaba(S, agora, 'gente', 'fugiu');
    d.pronto = d.pronto.filter(x => x !== id); delete d.olhos[id];
    const t = teste(S);
    if (S.tela === 'escolha') { if (d.cmd === id) { comanda(S); d.passo++; d.desde = agora; } }
    else if (S.tela === 'preparo' || S.tela === 'testar') {
      const gasto = S.tela === 'testar';
      t.quem = t.quem.filter(x => x !== id); delete t.resp[id]; delete t.recebe[id];
      if (!gasto) { delete t.trocas[id]; for (const q in t.trocas) if (t.trocas[q] === id) delete t.trocas[q]; }
      // Com uma pessoa só não há o que comparar: o teste cai, os hacks voltam e a escolha é da mesma pessoa.
      if (t.quem.length < 2) {
        if (gasto) for (const por of Object.values(t.trocas)) d.hacks[por]++;
        d.testes.pop(); d.aviso += ' O teste foi cancelado.'; if (!ids(S).includes(d.cmd)) comanda(S); return corre(S, agora, 'escolha');
      }
      if (gasto && responderam(S)) conversa(S, agora);
    }
    else if (S.tela === 'discussao') { if (d.pronto.length >= basta(S)) proxima(S, agora); }
    else if (S.tela === 'acusar') { if (d.acus.quem === id) volta(S, agora); }
    else if (S.tela === 'votar') {
      const a = d.acus; delete a.votos[id];
      // Muda o acusador, um acusado ou o número de alienígenas: a acusação não vale mais, e quem apertou ganha o botão de volta.
      if (era || a.quem === id || a.suspeitos.includes(id)) { d.usou = d.usou.filter(x => x !== a.quem); d.aviso += ' A acusação foi cancelada.'; volta(S, agora); }
      else if (votaram(S)) apura(S, agora);
    }
  },
  visao(S, j, agora) {
    acerta(S, agora);
    const d = S.d, id = j?.id, t = teste(S), tela = S.tela, fim = tela === 'fim';
    const le = (t, x) => t.tipo === 'desenhar' ? JSON.parse(x) : x;
    // Só a tarefa verdadeira é pública. Que existia outra, quem a recebeu e quem usou hack aparecem no fim.
    const aberto = t => ({ n: t.n, tipo: t.tipo, certa: t.certa, ops: t.ops, resp: t.quem.map(q => ({ id: q, x: q in t.resp ? le(t, t.resp[q]) : null })) });
    if (fim) return { nomes: d.nomes, vence: d.vence, porque: d.porque, papeis: d.papeis, faro: d.faro, acusacoes: d.acusacoes, testes: d.testes.map(t => ({ ...aberto(t), outra: t.outra, recebe: t.recebe, trocas: t.trocas })) };
    const v = { passo: d.passo, nomes: d.nomes, k: d.k, cabem: cabem(ids(S).length), r: d.testes.length, falta: CORRE.includes(tela) ? null : d.falta, aviso: d.aviso, usou: d.usou };
    if (j) v.eu = alien(S, id) ? { papel: 'alien', aliados: ids(S).filter(q => q !== id && alien(S, q)), hacks: d.hacks[id] } : { papel: 'gente', aliados: [], hacks: 0 };
    if (tela === 'papeis') return { ...v, viram: d.viram };
    const pub = t && { n: t.n, tipo: t.tipo, quem: t.quem };
    v.antes = d.testes.slice(0, ['preparo', 'testar', 'discussao'].includes(tela) ? -1 : undefined).map(aberto);
    if (tela === 'escolha') {
      v.vez = v.cmd = d.cmd; v.tipos = livres(S); v.sorteia = d.desde + SORTEAR * 1000;
      v.feitos = Object.fromEntries(ids(S).map(q => [q, d.testes.filter(t => t.quem.includes(q)).length]));
    }
    if (tela === 'preparo') { v.t = pub; if (j) { v.olhos = d.olhos[id] ?? []; v.trocas = alien(S, id) ? t.trocas : {}; } }
    if (tela === 'testar') {
      v.t = { ...pub, foram: Object.keys(t.resp).map(Number) };
      if (j && t.quem.includes(id)) v.minha = { tarefa: t.recebe[id] ? t.outra : t.certa, ops: t.ops, fui: id in t.resp };
    }
    if (tela === 'discussao') { v.t = aberto(t); v.pronto = d.pronto; v.basta = basta(S); if (j && t.quem.includes(id)) v.minha = { tarefa: t.recebe[id] ? t.outra : t.certa }; }
    if (['acusar', 'votar', 'veredito'].includes(tela)) { v.quem = d.acus.quem; if (tela === 'acusar') v.vez = v.quem; else v.suspeitos = d.acus.suspeitos; }
    if (tela === 'votar') { v.votam = votantes(S); v.votaram = Object.keys(d.acus.votos).map(Number); if (j) v.meu = d.acus.votos[id] ?? null; }
    if (tela === 'veredito') { v.passou = d.acus.passou; v.contra = d.acus.contra; }
    return v;
  },
};
