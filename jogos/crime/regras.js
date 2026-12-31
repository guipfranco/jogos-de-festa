import info from '../../public/jogos/crime/info.js';
import { ARMAS, CAUSA, LUGARES, PAINEIS, VESTIGIOS } from './conteudo.js';
import { ativos, exige, mix, prazo, sorteia } from '../../nucleo.js';

const RODADAS = 3, EXTRAS = 6, FINAL = 60, JOGANDO = ['pistas', 'troca', 'conversa', 'final'];
const ids = S => ativos(S).map(j => j.id);
const mesa = S => ids(S).filter(id => id !== S.d.perito);
// Quem ganha se a mesa acertar. A culpada e o cúmplice ficam de fora.
const doBem = S => mesa(S).filter(id => id !== S.d.culpa && id !== S.d.cumplice);
// O que passa de uma partida para a outra na mesma sala.
const guarda = S => S.crime ??= { n: 0, vit: [0, 0], foram: [] };
const inteiro = (v, n) => Number.isInteger(v) && v >= 0 && v < n;

function abre(S, perito, agora) {
  const d = S.d, g = guarda(S); d.perito = perito; g.foram = [...g.foram.filter(x => x !== perito), perito];
  distribui(S, agora);
}
function distribui(S, agora) {
  const d = S.d; d.n = ++guarda(S).n; const l = mix(mesa(S)), n = S.cfg.cartas, extras = S.cfg.extras && l.length + 1 >= EXTRAS;
  d.culpa = l[0]; d.cumplice = extras ? l[1] : null; d.testemunha = extras ? l[2] : null;
  // A testemunha vê os dois nomes em ordem fixa, que não diz qual é qual. Os nomes ficam mesmo se um deles sair.
  d.dupla = extras ? [d.culpa, d.cumplice].sort((a, b) => a - b).map(id => S.jog.find(j => j.id === id).nome) : null;
  const a = sorteia(S, 'crime-a', ARMAS, n * l.length), v = sorteia(S, 'crime-v', VESTIGIOS, n * l.length);
  d.cartas = Object.fromEntries(mesa(S).map((id, i) => [id, { a: a.slice(i * n, i * n + n), v: v.slice(i * n, i * n + n) }]));
  Object.assign(d, { esc: {}, sol: null, pis: [], fora: [], novo: null, rod: 1, acus: [], usou: [], pronto: [], desistiu: [], vence: null, porque: null, alvo: null, assumiu: null });
  S.tela = 'papeis'; prazo(S, agora, null);
}
// Todos escolhem, para ninguém notar quem escolhe de verdade. Só vale a da culpada.
function investiga(S, agora) {
  const d = S.d, n = S.cfg.cartas, sorte = () => Math.floor(Math.random() * n), e = d.esc[d.culpa] ?? { a: sorte(), v: sorte() }, c = d.cartas[d.culpa];
  d.autor = d.culpa; d.sol = { a: e.a, v: e.v, arma: c.a[e.a], vest: c.v[e.v] }; d.esc = {};
  d.pis = [CAUSA, sorteia(S, 'crime-l', LUGARES, 1)[0], ...sorteia(S, 'crime-p', PAINEIS, 4)].map((p, i) => ({ k: i, fixo: i < 2, t: p.t, o: p.o, m: null, r: 1 }));
  S.tela = 'pistas'; prazo(S, agora, null);
}
const conversa = (S, agora) => { S.d.pronto = []; S.d.novo = null; S.tela = 'conversa'; prazo(S, agora, S.cfg.tempo === 'pessoa' ? Math.max(120, 30 * mesa(S).length) : S.cfg.tempo); };
// Acabou a última conversa: cada um acusa ou desiste. Sem isso, a pessoa culpada encerraria o caso, que é a vitória dela.
const final = (S, agora) => { S.d.pronto = []; S.d.desistiu = []; S.tela = 'final'; prazo(S, agora, FINAL); };
function proxima(S, agora) {
  const d = S.d; if (d.rod >= RODADAS) return final(S, agora);
  d.rod++; d.pronto = [];
  // Painel novo com nome diferente dos que já passaram.
  const ja = [...d.pis, ...d.fora].map(p => p.t); let p; do p = sorteia(S, 'crime-p', PAINEIS, 1)[0]; while (ja.includes(p.t));
  d.novo = { k: d.pis.length + d.fora.length, t: p.t, o: p.o }; S.tela = 'troca'; prazo(S, agora, null);
}
// vence: 0 a mesa, 1 o crime, null ninguém.
function acaba(S, vence, porque, agora) {
  const d = S.d, g = guarda(S); d.vence = vence; d.porque = porque; if (vence !== null) g.vit[vence]++;
  if (vence !== null) for (const j of ativos(S)) if ((j.id === d.culpa || j.id === d.cumplice) === (vence === 1)) j.pontos = 1;
  d.papeis = Object.fromEntries(ids(S).map(id => [id, papel(d, id)])); S.tela = 'fim'; prazo(S, agora, null);
}
const papel = (d, id) => id === d.perito ? 'perito' : id === d.culpa ? 'culpa' : id === d.cumplice ? 'cumplice' : id === d.testemunha ? 'testemunha' : 'investiga';
const basta = S => Math.floor(mesa(S).length / 2) + 1;
// O que pode ter ficado completo depois de um toque ou de uma saída.
function confere(S, agora) {
  const d = S.d;
  if (S.tela === 'papeis') return mesa(S).every(id => d.esc[id]) && investiga(S, agora);
  if (JOGANDO.includes(S.tela) && doBem(S).every(id => d.usou.includes(id))) return acaba(S, 1, 'tentativas', agora);
  if (S.tela === 'conversa' && d.pronto.length >= basta(S)) return proxima(S, agora);
  // Só conta quem investiga: o lado do crime não segura nem apressa o fim.
  if (S.tela === 'final' && doBem(S).every(id => d.usou.includes(id) || d.desistiu.includes(id))) acaba(S, 1, 'rodadas', agora);
}

export default {
  info,
  comeca(S, agora) { S.d = { perito: null }; S.tela = 'perito'; prazo(S, agora, null); },
  acoes: {
    souPerito(S, j, m, agora) { exige(S.tela === 'perito', 'Já tem perito nesta partida.'); abre(S, j.id, agora); },
    sortear(S, j, m, agora) { exige(S.tela === 'perito', 'Já tem perito nesta partida.'); sorteado(S, agora); },
    guardar(S, j, m, agora) {
      const d = S.d, n = S.cfg.cartas; exige(S.tela === 'papeis', 'O jogo já passou dessa etapa.'); exige(j.id !== d.perito, 'O perito só espera.');
      exige(!d.esc[j.id], 'Você já escolheu.'); exige(inteiro(m.x, n) && inteiro(m.y, n), 'Escolha uma arma e um vestígio.');
      d.esc[j.id] = { a: m.x, v: m.y }; confere(S, agora);
    },
    marcar(S, j, m, agora) {
      const d = S.d; exige(['pistas', 'conversa'].includes(S.tela), 'Agora não é hora de marcar.'); exige(j.id === d.perito, 'Só o perito marca as pistas.');
      const p = d.pis.find(p => p.k === m.k); exige(p, 'Painel inválido.'); exige(p.m === null, 'Esse painel já foi marcado.'); exige(inteiro(m.o, p.o.length), 'Escolha uma opção.');
      p.m = m.o; d.ult = p.k; if (S.tela === 'pistas' && d.pis.every(p => p.m !== null)) conversa(S, agora);
    },
    trocar(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'troca', 'Agora não é hora de trocar.'); exige(j.id === d.perito, 'Só o perito troca o painel.');
      const i = d.pis.findIndex(p => p.k === m.sai && !p.fixo); exige(i >= 0, 'Escolha o painel que sai.'); exige(inteiro(m.o, d.novo.o.length), 'Escolha uma opção do painel novo.');
      d.fora.push(d.pis[i]); d.pis[i] = { ...d.novo, fixo: false, m: m.o, r: d.rod }; d.ult = d.novo.k; conversa(S, agora);
    },
    acusar(S, j, m, agora) {
      const d = S.d, n = S.cfg.cartas; exige(JOGANDO.includes(S.tela), 'Agora não dá para acusar.'); exige(j.id !== d.perito, 'O perito não acusa.');
      exige(d.pis.some(p => p.m !== null), 'Espere a primeira pista.'); exige(!d.usou.includes(j.id), 'Você já usou sua tentativa.'); exige(!d.desistiu?.includes(j.id), 'Você já desistiu.');
      exige(mesa(S).includes(m.quem), 'Escolha uma pessoa.'); exige(m.quem !== j.id, 'Você não pode se acusar.'); exige(inteiro(m.x, n) && inteiro(m.y, n), 'Escolha uma arma e um vestígio.');
      const certo = m.quem === d.culpa && m.x === d.sol.a && m.y === d.sol.v, c = d.cartas[m.quem];
      d.usou.push(j.id); d.acus.push({ de: j.id, em: m.quem, arma: c.a[m.x], vest: c.v[m.y], certo });
      if (!certo) return confere(S, agora);
      if (d.testemunha === null) return acaba(S, 0, 'acertou', agora);
      S.tela = 'testemunha'; prazo(S, agora, 90);
    },
    pronto(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'conversa', 'O jogo já passou dessa etapa.'); exige(j.id !== d.perito, 'O perito só espera.');
      // Vale uma vez só: um segundo toque sem querer não desfaz.
      if (d.pronto.includes(j.id)) return; d.pronto.push(j.id); confere(S, agora);
    },
    desistir(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'final', 'Agora não é hora de desistir.'); exige(j.id !== d.perito, 'O perito só espera.'); exige(!d.usou.includes(j.id), 'Você já usou sua tentativa.');
      if (d.desistiu.includes(j.id)) return; d.desistiu.push(j.id); confere(S, agora);
    },
    apontar(S, j, m, agora) {
      const d = S.d; exige(S.tela === 'testemunha', 'Agora não é hora de apontar.'); exige(j.id === (d.culpa ?? d.cumplice), 'Quem aponta é a pessoa culpada.');
      exige(doBem(S).includes(m.quem), 'Escolha uma pessoa.'); d.alvo = m.quem;
      m.quem === d.testemunha ? acaba(S, 1, 'testemunha', agora) : acaba(S, 0, 'errou', agora);
    },
  },
  segue(S, agora) {
    if (S.tela === 'perito') sorteado(S, agora); else if (S.tela === 'papeis') investiga(S, agora);
    else if (S.tela === 'pistas' || S.tela === 'troca') conversa(S, agora); else if (S.tela === 'conversa') proxima(S, agora); else if (S.tela === 'final') acaba(S, 1, 'rodadas', agora);
    else if (S.tela === 'testemunha') acaba(S, 0, 'calou', agora);
  },
  saiu(S, j, agora) {
    const d = S.d, id = j.id; if (S.tela === 'perito') return;
    delete d.cartas[id]; delete d.esc[id]; d.pronto = d.pronto.filter(x => x !== id); d.desistiu = (d.desistiu ?? []).filter(x => x !== id); (d.nomes ??= {})[id] = j.nome;
    if (id === d.perito) {
      if (S.tela === 'testemunha') return; // A solução já é pública: não precisa de outro.
      // Assume alguém que investiga, de preferência quem já gastou a tentativa. Sempre há: com cúmplice e testemunha, a sala mínima ainda tem um.
      const l = mix(doBem(S).filter(x => x !== d.testemunha)).sort((a, b) => d.usou.includes(b) - d.usou.includes(a)); d.perito = d.assumiu = l[0];
      guarda(S).foram.push(l[0]); delete d.cartas[l[0]]; delete d.esc[l[0]]; d.pronto = d.pronto.filter(x => x !== l[0]);
    } else if (id === d.culpa) {
      if (S.tela === 'papeis') return distribui(S, agora);
      if (S.tela !== 'testemunha') return acaba(S, null, 'fugiu', agora);
      d.culpa = null; if (d.cumplice === null) return acaba(S, 0, 'calou', agora);
    } else if (id === d.cumplice) { d.cumplice = null; if (S.tela === 'testemunha' && d.culpa === null) return acaba(S, 0, 'calou', agora); }
    else if (id === d.testemunha) { d.testemunha = null; if (S.tela === 'testemunha') return acaba(S, 0, 'acertou', agora); }
    confere(S, agora);
  },
  visao(S, j) {
    const d = S.d, id = j?.id, g = guarda(S), v = { vit: g.vit, perito: d.perito };
    if (S.tela === 'perito') return { ...v, foram: g.foram };
    const p = id === undefined ? null : papel(d, id), fim = S.tela === 'fim', sabe = ['perito', 'culpa', 'cumplice'].includes(p);
    const sol = d.sol && { quem: d.culpa, arma: d.sol.arma, vest: d.sol.vest };
    Object.assign(v, { n: d.n, rod: d.rod, de: RODADAS, cartas: d.cartas, pis: d.pis, saiu: d.fora, ult: d.ult ?? null, acus: d.acus, usou: d.usou, assumiu: d.assumiu, nomes: d.nomes ?? {},
      escolheu: Object.keys(d.esc).map(Number), pronto: d.pronto, desistiu: d.desistiu ?? [], basta: basta(S),
      // Só para o próprio aparelho. Cúmplice e testemunha sabem dos outros desde o começo; a solução só existe depois da escolha.
      eu: p && { papel: p, sol: sabe ? sol : null, culpa: p === 'cumplice' ? d.culpa : null, cumplice: p === 'culpa' ? d.cumplice : null, dupla: p === 'testemunha' ? d.dupla : null, esc: d.esc[id] ?? null },
      novo: p === 'perito' ? d.novo : null });
    if (S.tela === 'testemunha') Object.assign(v, { culpa: d.culpa, cumplice: d.cumplice, aponta: d.culpa ?? d.cumplice, vez: d.culpa ?? d.cumplice, alvos: doBem(S), sol: { arma: d.sol.arma, vest: d.sol.vest } });
    if (fim) Object.assign(v, { culpa: d.autor, vence: d.vence, porque: d.porque, alvo: d.alvo, papeis: d.papeis, sol: sol && { arma: sol.arma, vest: sol.vest } });
    return v;
  },
};
// Sorteia entre quem foi perito há mais tempo ou nunca foi.
function sorteado(S, agora) {
  const g = guarda(S), l = ids(S), novos = l.filter(id => !g.foram.includes(id));
  abre(S, novos.length ? mix(novos)[0] : g.foram.find(id => l.includes(id)), agora);
}
