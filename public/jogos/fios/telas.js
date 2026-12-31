import { MISSOES, FERRAMENTAS, DUPLO } from './missoes.js';
// O que a pessoa está montando antes de confirmar. Zera quando o jogo anda.
let E = {}, chave = '', quadro = false;
const zera = (d, tela) => { const k = tela + d.turno + JSON.stringify(d.ev) + d.pista.length * (tela === 'inicio' && !d.escolhe); if (k !== chave) { chave = k; E = { i: [] }; } };
const FER = id => id === 'duplo' ? DUPLO : FERRAMENTAS[id], QUANTOS = { duplo: 2, triplo: 3, multimetro: 2 };
const diz = v => v === 'a' ? 'amarelo' : v === 'd' ? 'armadilha' : v;
const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
const dono = (l, h) => l.saiu !== null ? `${h.esc(l.saiu)}, que saiu` : h.nome(l.dono);
const minha = (v, l) => v.eu !== null && l.dono === v.eu && l.saiu === null;

// `inteiro`: há espaço para escrever "ímpar" por extenso.
const rosto = (f, inteiro) => f.v === 'a' ? '<b>A</b>' : f.v === 'd' ? '<b>!</b>' : f.v !== null ? `<b>${f.v}</b>` : f.e === 'par' ? '<b class="pi">par</b>' : f.e === 'impar' ? `<b class="pi">${inteiro ? 'ímpar' : 'ímp'}</b>` : '';
const classe = f => ['f', f.v === 'a' ? 'am' : f.v === 'd' ? 'de' : f.v === null ? 'costas' : '', f.e === 'ok' ? 'ok' : f.e === 'visto' ? 'visto' : ''].join(' ');
const fala = (f, i) => `${i + 1}º fio, ${f.v !== null ? diz(f.v) : f.e === 'par' ? 'par' : f.e === 'impar' ? 'ímpar' : 'fechado'}${f.e === 'ok' ? ', cortado' : ''}`;
const sinal = (f, viz) => f.rel && f.e !== 'ok' && viz?.e !== 'ok' ? `<u>${f.rel}</u>` : '';
const curta = l => `<span class="fileira" style="--q:${l.fios.length}">${l.fios.map((f, i) => `<span class="${classe(f)}">${rosto(f)}${sinal(f, l.fios[i + 1])}</span>`).join('')}</span>`;
// A fileira aberta para apontar: fios grandes, sete por linha.
const longa = (l, v) => `<div class="grande">${l.fios.map((f, i) => {
  const eu = E.f === l.f && E.i.includes(i), x = rosto(f, true) + sinal(f, l.fios[i + 1]);
  return f.e === 'ok' || f.v === 'd' ? `<span class="${classe(f)}" aria-label="${fala(f, i)}">${x}</span>` : `<button type="button" class="${classe(f)}${eu ? ' eu' : ''}" data-x="fio" data-f="${l.f}" data-i="${i}" aria-pressed="${eu}" aria-label="${fala(f, i)}">${x}</button>`; }).join('')}</div>`;

// A bomba: preta, redonda e mais nervosa que a equipe. `cara`: medo, alivio ou cabum.
const OLHO = (x, dx, dy) => `<ellipse cx="${x}" cy="66" rx="13" ry="16" fill="#fff"/><circle cx="${x + dx}" cy="${66 + dy}" r="6" fill="#1a1712"/>`;
const BOMBA = cara => cara === 'cabum' ? `<svg class="bomba" viewBox="0 0 140 130" aria-hidden="true"><path d="m70 0 13 22 23-15 1 27 31-4-16 24 18 15-22 11 10 28-28-6-5 26-22-17-19 19-9-26-29 10 8-28-24-7 20-17L2 40l29-4-3-27 26 13z" fill="#d3261c" stroke="#1a1712" stroke-width="5" stroke-linejoin="round"/><path d="m70 24 9 15 17-8 0 18 19 4-14 12 9 16-18 1-3 18-15-10-16 12-4-19-19-1 10-15-13-13 19-4 1-18 13 8z" fill="#ffc917"/><path d="m50 52 12 12m0-12L50 64M78 52l12 12m0-12L78 64" stroke="#1a1712" stroke-width="5" stroke-linecap="round"/><ellipse cx="70" cy="80" rx="8" ry="9" fill="#1a1712"/></svg>`
  : `<svg class="bomba" viewBox="0 0 140 130" aria-hidden="true"><path d="M72 20c0-12 12-8 16-15" fill="none" stroke="#1a1712" stroke-width="9" stroke-linecap="round"/><path d="M72 20c0-12 12-8 16-15" fill="none" stroke="#f4e3b8" stroke-width="4" stroke-dasharray="5 4"/>${cara === 'medo' ? '' : '<g fill="#fff" stroke="#1a1712" stroke-width="3"><circle cx="99" cy="9" r="6"/><circle cx="110" cy="7" r="4"/></g>'}<path d="M56 18h30v14H56z" fill="#3a352c" stroke="#1a1712" stroke-width="4"/><circle cx="70" cy="76" r="50" fill="#1a1712"/><path d="M31 62c5-13 12-20 22-24" fill="none" stroke="#5c564b" stroke-width="6" stroke-linecap="round"/>${cara === 'medo' ? `${OLHO(55, 5, 4)}${OLHO(85, 5, 4)}<path d="M54 98q16-10 32 0v8q-16-8-32 0z" fill="#fff"/>` : '<path d="M44 68q10-12 20 0M76 68q10-12 20 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M50 84h40c-1 16-10 23-20 23s-19-7-20-23z" fill="#fff"/><path d="M62 84h16v9H62z" fill="#1a1712" opacity=".18"/>'}</svg>`;
// O pavio: um pedaço por erro que ainda cabe, com o fogo na ponta. Na TV, o que acabou de queimar solta cinza.
function pavio(d, tv) {
  const sobra = d.limite - d.erros, u = d.ev.at(-1), agora = u && u.t >= d.turno - 1 && (u.o === 'errou' || u.o === 'parou') && !u.fita;
  return `<div class="pavio${sobra === 1 ? ' fim-do-pavio' : ''}">${BOMBA('medo')}<span class="corda" aria-hidden="true">${[...Array(Math.max(0, d.limite))].map((_, i) => `<i class="${i < sobra ? 'inteiro' : i === sobra && tv && agora ? 'queimou' : ''}${i === sobra - 1 ? ' ponta' : ''}"></i>`).join('')}</span><p>${sobra === 1 ? 'Mais 1 erro e estoura' : `${sobra} erros para estourar`}${d.fita ? '. <b>Fita no lugar</b>' : ''}</p></div>`;
}
const entre = l => l.map(x => `<span class="par">${x} e ${x + 1}</span>`).join('; ');
function placar(d) {
  const cel = [...Array(d.n)].map((_, i) => { const n = i + 1, q = d.feitos[n], tr = d.tranca?.n === n && d.tranca.falta; return `<span class="num ${q === 4 ? 'cheio' : ''} ${tr ? 'tranca' : ''}" aria-label="${n}: ${q} de 4 cortados${tr ? ', trancado' : ''}"><b>${n}</b><span class="pt">${[0, 1, 2, 3].map(k => `<i class="${k < q ? 'x' : ''}"></i>`).join('')}</span>${d.esp.a.includes(n) ? '<em class="ea"></em>' : ''}${d.esp.d.includes(n) ? '<em class="ed"></em>' : ''}</span>`; }).join('');
  const notas = [d.total.a ? `<span><i class="ma"></i>amarelos: ${d.feitos.a} de ${d.total.a}</span>` : '', d.esp.d.length ? `<span><i class="md"></i>${d.esp.d.length > 1 ? 'armadilhas' : 'armadilha'}${d.esp.d.length > d.total.d ? `: ${d.total.d} destes ${d.esp.d.length}` : ''}</span>` : '', d.tranca?.falta ? `<span>${d.tranca.n} trancado: falta completar ${d.tranca.falta}</span>` : '', d.ult !== null ? `<span>Não repita: ${diz(d.ult)}</span>` : ''].filter(Boolean);
  return `<div class="placar" style="--n:${d.n}">${cel}</div>${notas.length ? `<p class="notas">${notas.join('')}</p>` : ''}`;
}
// Na minha vez o quadro vira uma linha, com o que não dá para esquecer.
function resumo(d) {
  const l = [d.esp.d.length ? `${d.esp.d.length > d.total.d ? 'Talvez armadilha' : 'Armadilha'} entre ${entre(d.esp.d)}` : '', d.tranca?.falta ? `${d.tranca.n} trancado` : '', d.ult !== null ? `Não repita: ${diz(d.ult)}` : ''].filter(Boolean);
  return `<button type="button" class="dobra" data-x="quadro" aria-expanded="${quadro}"><b>${quadro ? 'Fechar o quadro' : 'Ver o quadro'}</b>${!quadro && l.length ? `<span>${l.join('. ')}</span>` : ''}</button>${quadro ? placar(d) : ''}`;
}
function conta(e, h) {
  const q = h.nome(e.quem), de = e.saiu != null ? h.esc(e.saiu) : e.de !== undefined ? h.nome(e.de) : '', com = e.com ? ` com ${e.com === 'duplo' ? 'o alicate duplo' : 'o alicate triplo'}` : '';
  if (e.o === 'cortou') return `<b>${q}</b> acertou${com}: ${diz(e.v)} de <b>${de}</b>.`;
  if (e.o === 'sozinho') return `<b>${q}</b> cortou os ${e.n} últimos fios ${e.v === 'a' ? 'amarelos' : e.v}.`;
  if (e.o === 'parou') return `<b>${q}</b> não jogou. ${e.fita ? 'A fita segurou o erro.' : 'Contou um erro.'}`;
  if (e.o === 'errou') return `<b>${q}</b> errou${com}: disse ${diz(e.v)} para <b>${de}</b> e era ${e.era === 'par' || e.era === 'impar' ? `${e.v !== 'a' && (e.v % 2 ? 'impar' : 'par') === e.era ? 'outro' : 'um'} número ${e.era === 'par' ? 'par' : 'ímpar'}` : diz(e.era)}.${e.fita ? ' A fita segurou.' : ''}`;
  return { fita: `<b>${q}</b> pôs a fita isolante.`, balde: `<b>${q}</b> molhou o pavio: um erro a menos.`, lanterna: `<b>${q}</b> mostrou um ${diz(e.v)}.`, multimetro: `<b>${q}</b> comparou dois fios de <b>${de}</b>: ${e.rel === '=' ? 'iguais' : 'diferentes'}.`, radio: `<b>${q}</b> chamou no rádio.` }[e.id];
}
// Só a última jogada e o que se usou depois dela.
const ultima = (d, h) => { const l = d.ev.filter(e => e.t >= d.turno - 1).slice(-2), ruim = l.some(e => e.o === 'errou' || e.o === 'parou'); return l.length || d.tem ? `<p class="ult ${ruim ? 'ruim' : ''}" role="status">${l.map(e => conta(e, h)).join(' ')}${d.tem ? ` Ainda têm ${diz(d.tem.v)}: ${lista(d.tem.ids.map(h.nome))}.` : ''}</p>` : ''; };

const numeros = (l, bom = () => true) => `<div class="nums">${l.map(n => `<button type="button" class="${n === 'a' ? 'am' : ''}" data-x="num" data-v="${n}" aria-pressed="${E.v === n}" ${bom(n) ? '' : 'disabled'}>${n === 'a' ? 'A' : n}</button>`).join('')}</div>`;
const cancela = '<button type="button" class="link" data-x="volta">Voltar</button>';
function minhas(v, h) {
  const l = v.d.linhas.filter(l => minha(v, l)); if (!l.length) return '';
  const sabem = l.some(x => x.fios.some(f => f.e && f.e !== 'ok'));
  return `<section class="meus" style="--p:${h.cor(v.eu)}"><h2>Seus fios${sabem ? ' <small>com ponto: todos sabem</small>' : ''}</h2>${l.map(x => `<span class="fileira" style="--q:${x.fios.length}">${x.fios.map((f, i) => `<span class="${classe(f)} ${f.e && f.e !== 'ok' ? 'sabem' : ''}">${rosto({ ...f, e: null })}${sinal(f, x.fios[i + 1])}</span>`).join('')}</span>`).join('')}</section>`;
}
function outras(v, h, joga) {
  const d = v.d, ls = d.linhas, k = ls.findIndex(l => minha(v, l)), roda = k < 0 ? ls : [...ls.slice(k), ...ls.slice(0, k)], l = roda.filter(l => !minha(v, l)), abre = joga && l.length <= 2;
  return `<section class="outros">${l.map((x, i) => {
    const vez = x.saiu === null && d.vez === x.dono, soltos = x.fios.filter(f => f.e !== 'ok').length, rep = i && l[i - 1].dono === x.dono;
    const cor = `style="--p:${x.saiu !== null ? 'var(--cinza)' : h.cor(x.dono)}"`, nome = `<span class="quem"><b>${dono(x, h)}</b>${vez && !rep ? ' <em>na vez</em>' : ''}<small>${rep ? 'segunda fileira, ' : ''}${soltos ? h.plural(soltos, 'fio', 'fios') : 'tudo cortado'}</small></span>`;
    if (joga && soltos && (abre || E.f === x.f)) return `<div class="alguem aberta" ${cor}>${nome}${longa(x, v)}</div>`;
    return joga && soltos ? `<button type="button" class="alguem" ${cor} data-x="abre" data-f="${x.f}">${nome}${curta(x)}</button>` : `<div class="alguem" ${cor}>${nome}${curta(x)}</div>`;
  }).join('')}</section>`;
}
function caixa(v, h) {
  const d = v.d, sou = d.vez === v.eu;
  const linha = (id, est, usa) => `<li class="${est[0]}"><div><b>${FER(id).nome}</b> <small>${est[1]}</small><p>${FER(id).faz}</p></div>${usa ? (id === 'fita' || id === 'balde') ? h.botao('Usar', 'ferramenta', { id }, 'go', id === 'balde' && !d.erros || id === 'fita' && d.fita ? 'disabled' : '') : `<button type="button" class="go" data-x="usa" data-id="${id}">Usar</button>` : ''}</li>`;
  const usei = d.duplos.includes(v.eu);
  return `<div class="painel"><h2>Ferramentas</h2><ul class="caixa">${linha('duplo', usei ? ['usada', 'você já usou'] : ['pronta', 'só seu'], sou && !usei)}${d.ferr.map(f => linha(f.id, f.e === 'usada' ? ['usada', 'já usaram'] : f.e === 'pronta' ? ['pronta', 'pode usar'] : ['presa', `destrava com dois fios ${f.num}`], sou && f.e === 'pronta')).join('')}</ul>${sou ? '' : '<p class="sub">Só quem está na vez usa.</p>'}<button type="button" data-x="fecha">Fechar</button></div>`;
}
function painel(v, h) {
  const d = v.d, sou = d.vez === v.eu;
  if (E.lista) return caixa(v, h);
  const prontas = d.ferr.filter(f => f.e === 'pronta').length + (d.ferr.length && !d.duplos.includes(v.eu) ? 1 : 0);
  const fer = d.ferr.length ? `<button type="button" data-x="lista">Ferramentas: ${h.plural(prontas, 'pronta', 'prontas')}</button>` : '';
  if (!sou) return fer ? `<div class="pe">${fer}</div>` : '';
  const { com, i, f, v: n } = E, l = d.linhas[f], q = QUANTOS[com] ?? 1;
  const meus = [...new Set(d.linhas.filter(x => minha(v, x)).flatMap(x => x.fios).filter(x => !x.e || x.e === 'par' || x.e === 'impar').map(x => x.v))].filter(x => x !== 'd');
  if (com === 'lanterna' || com === 'radio') {
    const lan = com === 'lanterna', op = lan ? meus : [...Array(d.n)].map((_, k) => k + 1).concat(d.total.a ? ['a'] : []);
    return `<div class="painel"><h2>${lan ? 'Lanterna: que fio seu você mostra?' : 'Rádio: quem ainda tem…'}</h2>${numeros(op, x => lan || d.feitos[x] < (x === 'a' ? d.total.a : 4))}${h.botao(n === undefined ? 'Escolha um número' : lan ? `Mostrar meu ${diz(n)}` : `Perguntar pelo ${diz(n)}`, 'ferramenta', { id: com, v: n }, 'go', n === undefined ? 'disabled' : '')}${cancela}</div>`;
  }
  if (i.length < q) {
    const so = !com && !i.length ? d.so.map(x => h.botao(`Cortar os ${d.linhas.flatMap(y => y.fios).filter(y => y.v === x && y.e !== 'ok').length} últimos ${x === 'a' ? 'amarelos' : x}, todos seus`, 'sozinho', { v: x })).join('') : '';
    if (com) return `<div class="painel"><h2>${FER(com).nome}: aponte ${com === 'multimetro' ? 'dois fios vizinhos' : q === 2 ? 'dois fios da mesma fileira' : 'três fios da mesma fileira'}</h2>${i.length ? `<p class="sub">${i.length} de ${q}</p>` : ''}${cancela}</div>`;
    return `<div class="pe">${so}${fer}</div>`;
  }
  const quais = lista([...i].sort((a, b) => a - b).map(x => x + 1 + 'º'));
  if (com === 'multimetro') { const viz = Math.abs(i[0] - i[1]) === 1; return `<div class="painel"><h2>Comparar o ${quais} fio de ${dono(l, h)}</h2>${h.botao(viz ? 'Comparar' : 'Escolha dois vizinhos', 'ferramenta', { id: com, f, i }, 'go', viz ? '' : 'disabled')}${cancela}</div>`; }
  const fs = i.map(x => l.fios[x]), bom = x => fs.every(y => y.v !== null ? y.v === x : !y.e || x !== 'a' && (y.e === 'par') === (x % 2 === 0));
  return `<div class="painel"><h2>${q > 1 ? `Um destes de ${dono(l, h)} é` : `O ${quais} fio de ${dono(l, h)} é`}…</h2>${numeros(d.pode, bom)}${h.botao(n === undefined ? 'Escolha um número seu' : `Cortar com o meu ${diz(n)}`, 'cortar', { f, i, v: n, ...com && { com } }, 'go', n === undefined || !bom(n) ? 'disabled' : '')}${com ? cancela : ''}</div>`;
}
function inicio(v, h) {
  const d = v.d, m = MISSOES[d.m], joga = v.eu !== null && !h.telao && !h.assiste, gente = [...new Set(d.linhas.filter(l => l.saiu === null).map(l => l.dono))];
  const onde = `${d.esp.a.length ? `<p class="onde"><i class="ma"></i>Amarelo entre ${entre(d.esp.a)}.</p>` : ''}${d.esp.d.length ? `<p class="onde"><i class="md"></i>${d.esp.d.length > d.total.d ? 'Talvez armadilha' : 'Armadilha'} entre ${entre(d.esp.d)}.</p>` : ''}${d.tranca ? `<p class="onde">O número trancado é o <b>${d.tranca.n}</b>.</p>` : ''}`;
  let pe;
  if (m.semPista) pe = joga ? `<div class="pe">${h.botao('Todos leram, começar', 'valendo')}</div>` : `<p>Leiam a missão. ${h.nome(d.comeca)} começa.</p>`;
  else if (joga && d.escolhe) pe = `<div class="painel"><h2>Mostre a todos um fio seu, de pista</h2><p class="sub">Toda fileira vai do menor para o maior: quem vê a sua pista já imagina os vizinhos.</p>${numeros(d.escolhe)}${h.botao(E.v === undefined ? 'Escolha um número' : `Mostrar o ${E.v}`, 'pista', { v: E.v }, 'go', E.v === undefined ? 'disabled' : '')}</div>`;
  else pe = `<div class="pe"><p>${joga ? 'Pista dada. Faltam os tracejados.' : 'Cada pessoa mostra um fio, de pista. Toda fileira vai do menor para o maior, da esquerda para a direita.'}</p>${h.gente(gente, d.pista)}</div>`;
  return `<div class="gam ini"><p class="sub">Missão ${d.m} de 8</p><h1>${m.nome}</h1><p>${m.texto}</p>${onde}${pavio(d, h.telao)}${joga ? minhas(v, h) : ''}${pe}</div>`;
}
function vez(v, h) {
  const d = v.d, joga = v.eu !== null && !h.telao && !h.assiste, sou = joga && d.vez === v.eu;
  const h1 = sou ? `<div class="minhavez"><h1>Sua vez</h1><p>Toque ${E.com || E.f !== undefined || d.linhas.filter(l => !minha(v, l)).length <= 2 ? 'em um fio' : 'numa fileira'}</p></div>` : `<h1>Vez de ${h.nome(d.vez)}</h1>`;
  return `<div class="gam vez ${sou ? 'sou' : ''}">${pavio(d, h.telao)}${sou ? '' : placar(d)}${h1}${ultima(d, h)}${sou ? resumo(d) : ''}${h.telao ? '' : '<p class="sobe">Toda fileira: do menor para o maior →</p>'}${outras(v, h, sou && E.com !== 'lanterna' && E.com !== 'radio' && !E.lista)}${joga ? minhas(v, h) + painel(v, h) : ''}</div>`;
}
function fim(v, h) {
  const d = v.d, ok = d.res === 'desarmou', prox = MISSOES[d.m + 1], u = d.ev.at(-1), solto = d.linhas.flatMap(l => l.fios).filter(f => f.e !== 'ok' && f.v !== 'd').length;
  return `<div class="gam fim ${ok ? 'salvos' : 'perdeu'}">${h.telao ? '<div class="clarao" aria-hidden="true"></div>' : ''}<div class="placa"><p class="sub">Missão ${d.m}: ${MISSOES[d.m].nome}</p><div class="final">${BOMBA(ok ? 'alivio' : 'cabum')}<h1>${ok ? 'Bomba desarmada' : 'Cabum!'}</h1></div>${u ? `<p class="ult ${ok ? '' : 'ruim'}">${conta(u, h)}</p>` : ''}
    <p>${ok ? (d.erros ? `Tudo cortado, com ${h.plural(d.erros, 'erro', 'erros')}.` : 'Tudo cortado, sem nenhum erro.') + (prox ? ` A próxima partida já é a missão ${d.m + 1}: ${prox.nome}.` : ' Era a última missão.') : `${d.porque === 'armadilha' ? 'Era a armadilha. Sobrancelha cresce de novo.' : 'O pavio acabou. Sobrancelha cresce de novo.'} ${solto === 1 ? 'Faltava 1 fio.' : `Faltavam ${solto} fios.`}`}</p>
    <section class="outros">${d.linhas.map(l => `<div class="alguem" style="--p:${l.saiu !== null ? 'var(--cinza)' : h.cor(l.dono)}"><span class="quem"><b>${dono(l, h)}</b></span>${curta(l)}</div>`).join('')}</section></div></div>`;
}
const TELAS = { inicio, vez, fim };
const desenha = nome => (v, h) => { zera(v.d, nome); return TELAS[nome](v, h); };
const X = {
  abre(b) { E.f = +b.f; E.i = []; delete E.v; },
  fio(b, v) {
    const f = +b.f, i = +b.i, q = QUANTOS[E.com] ?? 1; if (E.f !== f) { E.f = f; E.i = []; }
    E.i = E.i.includes(i) ? E.i.filter(x => x !== i) : [...E.i, i].slice(-q);
    const sei = E.i.map(x => v.d.linhas[f].fios[x].v).find(x => x !== null); if (sei !== undefined && v.d.pode.includes(sei)) E.v = sei; else if (!E.i.length) delete E.v;
  },
  quadro() { quadro = !quadro; }, num(b) { E.v = b.v === 'a' ? 'a' : +b.v; }, lista() { E = { i: [], lista: true }; }, fecha() { E = { i: [] }; }, volta() { E = { i: [] }; }, usa(b) { E = { i: [], com: b.id }; },
};
export default {
  inicio: desenha('inicio'), vez: desenha('vez'), fim: desenha('fim'),
  liga(v, h, app) {
    const prende = () => { const r = app.querySelector('.gam'); if (r) r.onclick = e => {
      const b = e.target.closest('[data-x]'); if (!b || b.disabled) return; X[b.dataset.x](b.dataset, v);
      // Redesenha só o miolo, sem falar com a sala.
      const foco = [b.dataset.x, b.dataset.f, b.dataset.i, b.dataset.v]; r.outerHTML = TELAS[v.tela](v, h); prende();
      [...app.querySelectorAll('[data-x]')].find(c => foco.every((q, k) => c.dataset[['x', 'f', 'i', 'v'][k]] === q))?.focus({ preventScroll: true });
      // A fileira escolhida não pode ficar atrás do painel, que gruda embaixo.
      const el = E.f !== undefined && app.querySelector(`[data-x=fio][data-f="${E.f}"]`)?.closest('.alguem'), pn = app.querySelector('.painel');
      if (el) { const sobra = el.getBoundingClientRect().bottom + 10 - (pn ? pn.getBoundingClientRect().top : innerHeight); if (sobra > 0) scrollBy(0, sobra); }
    }; };
    prende();
  },
};
