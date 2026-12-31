import info from '../../public/jogos/fios/info.js';
import { MISSOES, FERRAMENTAS, limite } from '../../public/jogos/fios/missoes.js';
import { ativos, exige, mix, prazo } from '../../nucleo.js';

// S.d: { m: missão, n, comeca, vez, turno, linhas, erros, limite, fita, ferr: [{ id, num, usada }], duplos: ids que já usaram o alicate duplo,
//   esp: { a: [lugares], d: [lugares] }, tranca: número ou null, ult: último número dito, ev: últimos acontecimentos, tem: resposta do rádio, pista: ids que já deram, res, porque }
// linha: { dono, saiu: nome de quem saiu ou null, fios: [{ v, s, ok, m, rel }] }
// v: número, 'a' (amarelo) ou 'd' (armadilha). s: ordem na fileira. ok: já cortado (ou aberto, na armadilha).
// m: o que todos sabem dele: null, 'tudo' ou 'par' (só se é par ou ímpar). rel: '=' ou '≠' em relação ao vizinho da direita.
const regra = d => MISSOES[d.m];
const todos = d => d.linhas.flatMap(l => l.fios);
const restam = (d, v) => todos(d).filter(f => f.v === v && !f.ok);
const daMao = (d, id) => d.linhas.filter(l => l.dono === id && l.saiu === null).flatMap(l => l.fios).filter(f => !f.ok);
const cortados = (d, v) => todos(d).filter(f => f.v === v && f.ok).length;
const valores = d => [...Array(d.n)].map((_, i) => i + 1).concat(regra(d).a ? ['a'] : []);
const completos = d => valores(d).filter(v => v !== 'a' && v !== d.tranca && !restam(d, v).length).length;
const trancado = d => d.tranca !== null && completos(d) < regra(d).tranca;
// Os números que a pessoa pode dizer agora.
function podeDizer(d, id) {
  const l = daMao(d, id).map(f => f.v), pode = valores(d).filter(v => l.includes(v) && !(v === d.tranca && trancado(d)));
  const sem = regra(d).semRepetir ? pode.filter(v => v !== d.ult) : pode;
  return sem.length ? sem : pode;
}
const sozinhos = (d, id) => podeDizer(d, id).filter(v => daMao(d, id).filter(f => f.v === v).length === restam(d, v).length);
const pronta = (d, f) => !f.usada && cortados(d, f.num) >= 2;
const conta = (d, e) => { d.ev = [...d.ev, { t: d.turno, ...e }].slice(-3); };

function acaba(S, res, porque, agora) {
  S.d.res = res; S.d.porque = porque; S.d.vez = null; S.tela = 'fim'; prazo(S, agora, null);
  // Venceu: "Jogar de novo" já abre a missão seguinte.
  if (res === 'desarmou' && MISSOES[S.d.m + 1]) S.cfg.missao = S.d.m + 1;
}
// Depois de cada corte: junta o que sobrou só com quem saiu e abre as armadilhas de quem não tem mais nada. Diz se acabou.
function arruma(S, agora) {
  const d = S.d, soltos = d.linhas.filter(l => l.saiu !== null).flatMap(l => l.fios);
  for (const v of valores(d)) { const r = restam(d, v); if (r.length && r.every(f => soltos.includes(f))) r.forEach(f => { f.ok = true; }); }
  for (const j of ativos(S)) { const mao = daMao(d, j.id); if (mao.every(f => f.v === 'd')) mao.forEach(f => { f.ok = true; }); }
  if (d.tem && !restam(d, d.tem.v).length) d.tem = null;
  if (todos(d).some(f => f.v !== 'd' && !f.ok)) return false;
  acaba(S, 'desarmou', null, agora); return true;
}
// Passa a vez, de `de` em diante, a quem tem o que cortar. Sempre há alguém: o trancado abre quando os outros acabam.
function passa(S, de, agora) {
  const d = S.d, l = d.ordem, k = l.indexOf(de);
  for (let i = 1; i <= l.length; i++) { const id = l[(k + i) % l.length]; if (podeDizer(d, id).length) { d.vez = id; d.turno++; S.tela = 'vez'; return prazo(S, agora, S.cfg.tempo); } }
  acaba(S, 'desarmou', null, agora);
}
// Um erro. Devolve se a bomba estourou.
function erra(S, porque, agora) {
  const d = S.d; if (d.fita) { d.fita = false; return false; }
  d.erros = porque === 'armadilha' ? d.limite : d.erros + 1; if (d.erros < d.limite) return false;
  acaba(S, 'estourou', porque, agora); return true;
}
function comecaVez(S, agora) { const d = S.d, l = d.ordem; passa(S, l[(l.indexOf(d.comeca) - 1 + l.length) % l.length], agora); }
const daPista = (S, id) => podeDizer(S.d, id).concat(S.d.tranca ?? []).filter((v, i, l) => v !== 'a' && l.indexOf(v) === i && daMao(S.d, id).some(f => f.v === v)).sort((a, b) => a - b);
function pista(S, id, v) { daMao(S.d, id).find(f => f.v === v).m = 'tudo'; S.d.pista.push(id); }
const faltaPista = S => ativos(S).filter(j => !S.d.pista.includes(j.id));

function cortaDois(S, id, l, f, v, agora, e) {
  const d = S.d; f.ok = true; const meus = daMao(d, id).filter(x => x.v === v); (meus.find(x => x.m === 'tudo') ?? meus[0]).ok = true;
  d.ult = v; conta(d, { o: 'cortou', quem: id, de: l.dono, saiu: l.saiu, v, ...e }); if (!arruma(S, agora)) passa(S, id, agora);
}
function sozinho(S, id, v, agora) { const d = S.d, n = restam(d, v).length; restam(d, v).forEach(f => { f.ok = true; }); d.ult = v; conta(d, { o: 'sozinho', quem: id, v, n }); if (!arruma(S, agora)) passa(S, id, agora); }
const naVez = (S, j) => { exige(S.tela === 'vez', 'O jogo já passou dessa etapa.'); exige(S.d.vez === j.id, 'Agora é a vez de outra pessoa.'); };
// Confere os fios apontados: quantidade, todos da mesma fileira de outra pessoa, ainda soltos, sem repetir.
function aponta(d, id, m, n) {
  const l = Number.isInteger(m.f) ? d.linhas[m.f] : null; exige(l && (l.dono !== id || l.saiu !== null), 'Aponte um fio de outra pessoa.');
  exige(Array.isArray(m.i) && m.i.length === n && new Set(m.i).size === n && m.i.every(i => Number.isInteger(i) && l.fios[i]), n === 1 ? 'Aponte um fio.' : `Aponte ${n} fios da mesma fileira.`);
  const fios = m.i.map(i => l.fios[i]); exige(fios.every(f => !f.ok), 'Esse fio já foi cortado.'); return [l, fios];
}

const USA = {
  fita(d) { exige(!d.fita, 'A fita já está no lugar.'); d.fita = true; },
  balde(d) { exige(d.erros > 0, 'Ainda não há erro para apagar.'); d.erros--; },
  lanterna(d, j, m) { const f = daMao(d, j.id).find(x => x.v === m.v && x.v !== 'd' && x.m !== 'tudo'); exige(f, 'Escolha um fio seu que ainda não foi mostrado.'); f.m = 'tudo'; return { v: f.v }; },
  multimetro(d, j, m) {
    const [l, [a, b]] = aponta(d, j.id, m, 2), i = Math.min(...m.i); exige(Math.abs(m.i[0] - m.i[1]) === 1, 'Os dois fios precisam ser vizinhos.');
    exige(!l.fios[i].rel, 'Esses dois já foram comparados.'); l.fios[i].rel = a.v === b.v ? '=' : '≠'; return { de: l.dono, saiu: l.saiu, rel: l.fios[i].rel };
  },
  radio(d, j, m) {
    exige(valores(d).includes(m.v) && restam(d, m.v).length, 'Escolha um número que ainda falta.');
    d.tem = { v: m.v, ids: [...new Set(d.linhas.filter(l => l.saiu === null && l.fios.some(f => f.v === m.v && !f.ok)).map(l => l.dono))] }; return { v: m.v };
  },
};

export default {
  info,
  comeca(S, agora) {
    const jog = ativos(S).map(j => j.id), r = MISSOES[S.cfg.missao];
    // Quem começa roda de uma partida para a outra.
    const k = jog.findIndex(id => id > (S.fios ?? Infinity)), comeca = S.fios === undefined ? mix(jog)[0] : jog[Math.max(0, k)]; S.fios = comeca;
    const azuis = [...Array(r.n * 4)].map((_, i) => ({ v: 1 + (i >> 2), s: 1 + (i >> 2) })), lugar = () => mix([...Array(r.n - 1)].map((_, i) => i + 1));
    const am = lugar().slice(0, r.a), de = lugar().slice(0, r.dDe ?? r.d), sobe = l => [...l].sort((a, b) => a - b);
    const fios = mix([...azuis, ...am.map(x => ({ v: 'a', s: x + .1 })), ...de.slice(0, r.d).map(x => ({ v: 'd', s: x + .5 }))]).map(f => ({ ...f, ok: false, m: null, rel: null }));
    // Duas fileiras para cada um em dupla; em três, só para quem começa.
    const volta = [...jog.slice(jog.indexOf(comeca)), ...jog.slice(0, jog.indexOf(comeca))];
    const donos = volta.flatMap(id => jog.length === 2 || jog.length === 3 && id === comeca ? [id, id] : [id]);
    const linhas = donos.map(dono => ({ dono, saiu: null, fios: [] })), vira = mix(linhas.map((_, i) => i));
    fios.forEach((f, i) => linhas[vira[i % linhas.length]].fios.push(f)); linhas.forEach(l => l.fios.sort((a, b) => a.s - b.s));
    const nums = mix([...Array(r.n)].map((_, i) => i + 1));
    S.d = { m: S.cfg.missao, n: r.n, comeca, vez: null, turno: 0, ordem: jog, linhas, erros: 0, limite: limite(S.cfg.missao, jog.length), fita: false,
      ferr: r.ferr ? mix(Object.keys(FERRAMENTAS)).slice(0, jog.length).map((id, i) => ({ id, num: nums[i], usada: false })) : [], duplos: [],
      esp: { a: sobe(am), d: sobe(de) }, tranca: r.tranca ? nums.at(-1) : null, ult: null, ev: [], tem: null, pista: [], res: null, porque: null };
    S.tela = 'inicio'; prazo(S, agora, S.cfg.tempo);
  },
  acoes: {
    // Antes da primeira vez: cada pessoa mostra a todos onde está um fio seu.
    pista(S, j, m, agora) {
      exige(S.tela === 'inicio' && !regra(S.d).semPista, 'O jogo já passou dessa etapa.'); exige(!S.d.pista.includes(j.id), 'Sua pista já foi.');
      exige(daPista(S, j.id).includes(m.v), 'Escolha um número seu.'); pista(S, j.id, m.v); if (!faltaPista(S).length) comecaVez(S, agora);
    },
    valendo(S, j, m, agora) { exige(S.tela === 'inicio' && regra(S.d).semPista, 'O jogo já passou dessa etapa.'); comecaVez(S, agora); },
    // m: { f: fileira, i: [posições], v: número, com: 'duplo' ou 'triplo' }
    cortar(S, j, m, agora) {
      naVez(S, j); const d = S.d, com = m.com ?? null, ext = d.ferr.find(f => f.id === 'triplo');
      exige(com === null || com === 'duplo' || com === 'triplo', 'Ferramenta desconhecida.');
      if (com === 'duplo') exige(regra(d).ferr && !d.duplos.includes(j.id), 'Seu alicate duplo já foi usado.');
      if (com === 'triplo') exige(ext && pronta(d, ext), 'O alicate triplo ainda não está liberado.');
      const [l, fios] = aponta(d, j.id, m, com === 'triplo' ? 3 : com ? 2 : 1), v = m.v;
      exige(daMao(d, j.id).some(f => f.v === v) && v !== 'd', 'Você precisa ter um fio igual.'); exige(podeDizer(d, j.id).includes(v), v === d.tranca ? `O ${v} ainda está trancado.` : 'Esse número acabou de ser dito. Escolha outro.');
      for (const f of fios) exige(f.m === 'tudo' ? f.v === v : f.m !== 'par' || v !== 'a' && f.v % 2 === v % 2, 'Todo mundo já sabe que esse fio não é esse.');
      if (com === 'duplo') d.duplos.push(j.id); if (com) { if (com === 'triplo') ext.usada = true; }
      const certo = mix(fios.filter(f => f.v === v))[0]; if (certo) return cortaDois(S, j.id, l, certo, v, agora, { com });
      // Errou. Entre vários, marca um que não seja a armadilha; só estoura se todos forem.
      const f = mix(fios.filter(x => x.v !== 'd'))[0] ?? fios[0], fita = d.fita, so = regra(d).borrada && Number.isInteger(f.v);
      if (f.m !== 'tudo') f.m = so ? 'par' : 'tudo'; d.ult = v;
      conta(d, { o: 'errou', quem: j.id, de: l.dono, saiu: l.saiu, v, era: so ? (f.v % 2 ? 'impar' : 'par') : f.v, com, fita });
      if (!erra(S, f.v === 'd' ? 'armadilha' : 'erros', agora)) passa(S, j.id, agora);
    },
    sozinho(S, j, m, agora) { naVez(S, j); exige(sozinhos(S.d, j.id).includes(m.v), 'Ainda há fios desse número com outra pessoa.'); sozinho(S, j.id, m.v, agora); },
    // Ferramentas do grupo, na sua vez, sem gastar a vez. Os alicates duplo e triplo vão junto com `cortar`.
    ferramenta(S, j, m) {
      naVez(S, j); const d = S.d, f = d.ferr.find(x => x.id === m.id); exige(f && Object.hasOwn(USA, f.id), 'Ferramenta desconhecida.'); exige(!f.usada, 'Essa ferramenta já foi usada.');
      exige(pronta(d, f), `Destrava quando dois fios ${f.num} estiverem cortados.`); const e = USA[f.id](d, j, m); f.usada = true; conta(d, { o: 'usou', quem: j.id, id: f.id, ...e });
    },
  },
  // Joga por quem travou, só com o que é certeza; sem certeza, conta um erro. Assim sempre acaba.
  segue(S, agora) {
    const d = S.d;
    if (S.tela === 'inicio') { if (!regra(d).semPista) for (const j of faltaPista(S)) { const l = mix(daPista(S, j.id)); if (l.length) pista(S, j.id, l[0]); } return comecaVez(S, agora); }
    if (S.tela !== 'vez') return;
    const id = d.vez, so = sozinhos(d, id)[0]; if (so !== undefined) return sozinho(S, id, so, agora);
    const pode = podeDizer(d, id);
    for (const l of d.linhas) if (l.dono !== id || l.saiu !== null) for (const f of l.fios) if (!f.ok && f.m === 'tudo' && pode.includes(f.v)) return cortaDois(S, id, l, f, f.v, agora, { com: null });
    conta(d, { o: 'parou', quem: id, fita: d.fita }); if (!erra(S, 'erros', agora)) passa(S, id, agora);
  },
  // Os fios de quem saiu ficam abertos na mesa: quem tem um igual corta com eles.
  saiu(S, j, agora) {
    const d = S.d, k = d.ordem.indexOf(j.id), antes = d.ordem[(k - 1 + d.ordem.length) % d.ordem.length], prox = d.ordem[(k + 1) % d.ordem.length];
    for (const l of d.linhas) if (l.dono === j.id) { l.saiu = j.nome; l.fios.forEach(f => { f.m = 'tudo'; }); }
    d.ordem = d.ordem.filter(id => id !== j.id); d.pista = d.pista.filter(id => id !== j.id); if (d.comeca === j.id) d.comeca = prox;
    if (d.tem) { d.tem.ids = d.tem.ids.filter(id => id !== j.id); if (!d.tem.ids.length) d.tem = null; }
    if (S.tela === 'fim' || arruma(S, agora)) return;
    if (S.tela === 'inicio') { if (!regra(d).semPista && !faltaPista(S).length) comecaVez(S, agora); }
    else if (d.vez === j.id || !podeDizer(d, d.vez).length) passa(S, d.vez === j.id ? antes : d.vez, agora);
  },
  visao(S, j) {
    const d = S.d, id = j?.id ?? null, fim = S.tela === 'fim', minha = l => l.saiu === null && l.dono === id;
    const abre = (l, f) => fim || f.ok || f.m === 'tudo' || minha(l);
    const v = {
      m: d.m, n: d.n, comeca: d.comeca, vez: d.vez, turno: d.turno, erros: d.erros, limite: d.limite, fita: d.fita, esp: d.esp, ev: d.ev, tem: d.tem, duplos: d.duplos, pista: d.pista, res: d.res, porque: d.porque,
      linhas: d.linhas.map((l, f) => ({ f, dono: l.dono, saiu: l.saiu, fios: l.fios.map(x => ({ v: abre(l, x) ? x.v : null, e: x.ok ? 'ok' : x.m === 'tudo' ? 'visto' : x.m === 'par' ? (x.v % 2 ? 'impar' : 'par') : null, rel: x.rel })) })),
      feitos: Object.fromEntries(valores(d).map(x => [x, cortados(d, x)])), total: { a: regra(d).a, d: regra(d).d },
      ferr: d.ferr.map(f => ({ id: f.id, num: f.num, e: f.usada ? 'usada' : pronta(d, f) ? 'pronta' : 'presa' })),
      tranca: d.tranca === null ? null : { n: d.tranca, falta: trancado(d) ? regra(d).tranca - completos(d) : 0 }, ult: regra(d).semRepetir ? d.ult : null,
    };
    if (S.tela === 'inicio' && id !== null && !regra(d).semPista && !d.pista.includes(id)) v.escolhe = daPista(S, id);
    if (S.tela === 'vez' && d.vez === id && id !== null) { v.pode = podeDizer(d, id); v.so = sozinhos(d, id); }
    return v;
  },
};
