import { TOTAL } from './info.js';
const TIPO = ['ce', 'ne', 'ar'], QUE = ['certa', 'neutra', 'armadilha'];
// A largura de cada palavra, em "em", para a letra encolher só o preciso (ver .p no estilo.css). A fonte tem de ser a mesma de lá.
const FONTE = '"Roboto Condensed","sans-serif-condensed","Avenir Next Condensed","Arial Narrow",system-ui,"Segoe UI",sans-serif', larg = {};
let c2; const mede = p => { if (!larg[p]) { c2 ??= document.createElement('canvas').getContext('2d'); c2.font = '700 100px ' + FONTE; larg[p] = Math.max(.5, c2.measureText(p).width / 100).toFixed(2); } return larg[p]; };
const inicial = (id, h) => h.esc([...(h.J(id)?.nome ?? '?')][0].toUpperCase());
const meu = (v, h) => h.telao || h.assiste ? -1 : v.d.lados.indexOf(v.eu);
const am = t => `<i class="am ${TIPO[t]}" aria-hidden="true"></i>`;
const legenda = (extra = '') => `<p class="leg" ${extra}>${['para o outro achar', 'neutra', 'armadilha'].map((x, t) => `<span>${am(t)}${x}</span>`).join('')}</p>`;

// As duas latas e o barbante: cada conta é uma palavra, e enche quando ela é achada.
function fio(v, h) {
  const d = v.d, n = TOTAL - d.faltam, lata = (l, x) => { const id = d.lados[l]; return `<g class="lata${d.vez === id ? ' vez' : ''}" style="--p:${h.cor(id)}" transform="translate(${x} 3)"><path d="M0 4h32v32a16 4 0 0 1-32 0z"/><ellipse cx="16" cy="4" rx="16" ry="4"/><text x="16" y="29">${inicial(id, h)}</text></g>`; };
  let contas = ''; for (let i = 0; i < TOTAL; i++) { const t = (i + 1) / (TOTAL + 1); contas += `<circle class="${i < n ? 'cheia' : ''}" cx="${(36 + 268 * t).toFixed(1)}" cy="${(20 + 44 * t * (1 - t) * 2).toFixed(1)}" r="6.5"/>`; }
  const fim = v.tela === 'fim', vezes = d.vezes ? `<b>${d.vezes}</b> ${d.vezes === 1 ? 'vez' : 'vezes'}` : '<b>Sem dicas novas</b>';
  return `<div class="fio"><svg viewBox="0 0 340 51" aria-hidden="true"><path class="corda" d="M36 20Q170 64 304 20"/>${contas}${lata(0, 2)}${lata(1, 306)}</svg><p>${fim ? `<span><b>${n}</b> de ${TOTAL} palavras</span>` : `<span>${d.faltam === 1 ? 'Falta <b>1</b> palavra' : `Faltam <b>${d.faltam}</b> palavras`}</span><span>${vezes}</span>`}</p></div>`;
}
// `chave`: pinta a minha chave. No fim, cada palavra mostra as duas, uma metade para cada pessoa.
function mesa(v, h, chave) {
  const d = v.d, l = meu(v, h), toca = d.papel === 'toca' && l >= 0;
  return `<div class="mesa">${d.pal.map((p, i) => {
    const a = d.achada[i], m = !a && chave ? chave[i] : null, quem = Object.keys(d.marcas).filter(id => d.marcas[id] === i).map(Number), eu = quem.includes(v.eu), errou = [0, 1].filter(x => d.erro[i][x]);
    const pes = (ids, c) => ids.map(id => `<i class="${c}" style="--p:${h.cor(id)}">${inicial(id, h)}${c ? ' ×' : ''}</i>`).join('');
    const x = `<span class="p" style="--w:${mede(p)}">${h.esc(p)}</span>${quem.length || errou.length && !a ? `<span class="quem">${pes(quem, '')}${a ? '' : pes(errou.map(x => d.lados[x]), 'errou')}</span>` : ''}${d.chaves ? `<span class="duas">${[0, 1].map(s => `<i class="${TIPO[d.chaves[s][i]]}"></i>`).join('')}</span>` : ''}`;
    const nao = l >= 0 && d.erro[i][l], cls = `c${a ? ' achada' : ''}${m != null ? ' ' + TIPO[m] : ''}${eu ? ' eu' : ''}${toca && nao && !a ? ' nao' : ''}`;
    const diz = [h.esc(p), a ? 'já achada' : '', m != null ? QUE[m] + ' na sua chave' : '', ...a ? [] : errou.map(x => `${h.nome(d.lados[x])} tentou, é neutra`), d.chaves ? [0, 1].map(s => `${QUE[d.chaves[s][i]]} na chave de ${h.nome(d.lados[s])}`).join(', ') : ''].filter(Boolean).join(', ');
    return toca && !a && !nao ? h.botao(x, 'marca', { i }, cls, `aria-pressed="${eu}" aria-label="${diz}"`) : `<div class="${cls}" role="img" aria-label="${diz}">${x}</div>`;
  }).join('')}</div>`;
}
function ult(v, h) {
  const d = v.d, u = d.ult; if (!u) return ''; const w = u.i === undefined ? '' : `<b>${h.esc(d.pal[u.i])}</b>`;
  let t = u.o === 'abriu' ? `${h.nome(u.quem)} abriu ${w}: ${u.tipo ? 'neutra' : 'certa'}.` : u.o === 'parou' ? `${h.nome(u.quem)} parou por ali.` : u.o === 'pulou' ? 'A vez passou.' : '';
  // Por que a mesma pessoa dá a dica de novo.
  if (v.tela === 'dica' && d.de !== null && d.completa[1 - d.de]) t += ` Da chave de ${h.nome(d.lados[1 - d.de])}, já acharam todas.`;
  return t ? `<p class="ult${u.tipo === 1 ? ' ruim' : ''}">${t}</p>` : '';
}
const dita = (x, h) => `${x.p === null ? 'falada' : h.esc(x.p)} <b>${x.n}</b>`;
const antes = (l, h, d) => l.length ? `<div class="hist"><h2>Dicas até aqui</h2>${[0, 1].map(s => [s, l.filter(x => x.de === s)]).filter(x => x[1].length).map(([s, x]) => `<p>${h.nome(d.lados[s])}: ${x.map(y => `<span>${dita(y, h)}${y.ok ? `, ${y.ok} ${y.ok === 1 ? 'certa' : 'certas'}` : ''}</span>`).join('; ')}</p>`).join('')}</div>` : '';
// Na hora de tocar, a própria chave só atrapalha: fica atrás de um botão. Quem abre é a função liga, sem falar com a sala.
const verChave = () => `<button type="button" id="verchave" aria-expanded="false">Ver a minha chave</button>${legenda('id="legchave" hidden')}`;
const monta = (cls, cab, meio, acao) => `<div class="due ${cls}"><div class="cab">${cab}</div>${meio}<div class="acao">${acao}</div></div>`;

function dica(v, h) {
  const d = v.d, l = meu(v, h), dou = l >= 0 && d.papel === 'dica', quem = d.de === null ? null : h.nome(d.lados[d.de]);
  const t = d.de === null ? 'Quem tiver uma dica começa' : dou ? 'Dê uma dica para as verdes' : `${quem} está pensando na dica`;
  const sub = l < 0 || dou ? '' : d.completa[l] ? 'Da sua chave, já acharam todas.' : 'Esta é a sua chave. Vá pensando na sua dica.';
  const form = `<form data-f="dica" novalidate><div class="diz"><input class="pal" id="dica-${d.rod}" name="palavra" maxlength="24" placeholder="Uma palavra" aria-label="Uma palavra" autocomplete="off" autocapitalize="none" enterkeyhint="done">
  <select name="n" aria-label="Quantas palavras combinam"><option value="">Quantas?</option>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<option>${n}</option>`).join('')}</select></div>
  <div class="diz vai"><label class="voz"><input type="checkbox" name="voz"><span>Falar em voz alta</span></label><button class="go">Dar a dica</button></div></form>`;
  return monta('dica' + (dou ? ' dou' : ''), `${fio(v, h)}${ult(v, h)}<h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}`, mesa(v, h, l >= 0 ? d.chave : null), `${l >= 0 ? legenda() : ''}${antes(d.hist, h, d)}${dou ? form : ''}`);
}
function pe(v, h) {
  const d = v.d, i = d.marcas[v.eu], para = v.tela === 'palpites' && d.toques > 0;
  return `<div class="pe${para ? '' : ' so'}">${i != null ? h.botao(`Confirmar ${h.esc(d.pal[i])}`, 'confirma', { i }) : '<button class="go" disabled>Escolha uma palavra</button>'}${para ? h.botao('Parar por aqui', 'parar', {}, '') : ''}</div>`;
}
function palpites(v, h) {
  const d = v.d, l = meu(v, h), toca = l >= 0 && d.papel === 'toca', x = d.hist.at(-1), quem = h.nome(d.lados[1 - d.de]);
  const fala = toca ? (d.toques ? 'Pode continuar ou parar.' : 'Toque numa palavra e confirme.') : l >= 0 ? `${quem} está escolhendo. Não dê pistas.` : `${quem} está escolhendo.`;
  return monta('palpites', `${fio(v, h)}${ult(v, h)}<h1 class="adica"><span>${x.p === null ? 'Dica falada' : h.esc(x.p)}</span> <b>${x.n}</b></h1><p>${fala}</p>`, mesa(v, h), `${toca ? pe(v, h) : ''}${l >= 0 ? verChave() : ''}${antes(d.hist.slice(0, -1), h, d)}`);
}
function risco(v, h) {
  const d = v.d, l = meu(v, h), toca = l >= 0 && d.papel === 'toca';
  const fala = l < 0 ? 'Qualquer erro encerra o jogo.' : toca ? 'Um erro encerra o jogo. Combinem quem toca.' : `Você já achou todas as suas. Agora é com ${h.nome(d.lados[1 - l])}.`;
  return monta('risco', `${fio(v, h)}${ult(v, h)}<h1>Última chance</h1><p>${fala}</p>`, mesa(v, h), `${toca ? pe(v, h) : ''}${antes(d.hist, h, d)}${l >= 0 ? verChave() : ''}`);
}
function fim(v, h) {
  const d = v.d, u = d.ult, w = u?.i === undefined ? '' : `<b>${h.esc(d.pal[u.i])}</b>`;
  const pq = d.venceu ? (d.vezes ? `E ainda ${d.vezes === 1 ? 'sobrou 1 vez' : `sobraram ${d.vezes} vezes`}.` : 'Foi por um fio.') : u?.tipo === 2 ? `${h.nome(u.quem)} abriu ${w}, que era armadilha.` : u?.tipo === 1 ? `${h.nome(u.quem)} arriscou ${w}, que era neutra.` : 'O jogo parou antes de acharem todas.';
  return monta('fim', `<h1 class="${d.venceu ? 'ganhou' : 'perdeu'}">${d.venceu ? 'Vocês acharam todas!' : d.faltam < TOTAL ? (d.faltam === 1 ? 'Faltou só uma' : `Faltaram ${d.faltam}`) : 'Não foi desta vez'}</h1><p>${pq}</p>${fio(v, h)}<p class="sub">Nesta sala, ${h.plural(d.sala.ganhas, 'vitória', 'vitórias')} em ${h.plural(d.sala.jogadas, 'partida', 'partidas')}.</p>`, mesa(v, h),
    `<p class="leg"><span>${am(0)}certa</span><span>${am(1)}neutra</span><span>${am(2)}armadilha</span></p><p class="sub">Em cada palavra, a metade da esquerda é a chave de ${h.nome(d.lados[0])} e a da direita, a de ${h.nome(d.lados[1])}.</p>${antes(d.hist, h, d)}`);
}

// A base guarda o texto digitado, mas não o que está marcado; aqui guarda-se o número e "em voz alta" da vez.
let esc = {}, aberta = '', visto = null;
function chave(v, app) {
  const b = app.querySelector('#verchave'); if (!b) { aberta = ''; return; }
  const k = [v.cod, v.d.pal[0], v.d.rod, v.tela].join(); if (aberta !== k) aberta = '';
  const pinta = () => {
    const on = aberta === k; b.textContent = on ? 'Esconder a minha chave' : 'Ver a minha chave'; b.setAttribute('aria-expanded', on); app.querySelector('#legchave').hidden = !on;
    app.querySelectorAll('.mesa>.c').forEach((c, i) => { if (!v.d.achada[i]) c.classList.toggle(TIPO[v.d.chave[i]], on); });
  };
  b.onclick = () => { aberta = aberta ? '' : k; pinta(); }; pinta();
}
// A palavra que acabou de abrir salta uma vez; recarregar a página ou redesenhar não repete.
function salta(v, h, app) {
  const d = v.d, k = v.cod + d.pal[0], n = d.achada.filter(Boolean).length + d.erro.flat().filter(Boolean).length + (v.tela === 'fim' && d.ult?.tipo === 2 ? 1 : 0), novo = visto?.k === k && n > visto.n; visto = { k, n };
  if (!novo || d.ult?.i === undefined) return;
  app.querySelectorAll('.mesa>.c')[d.ult.i]?.classList.add('nova'); if (!h.telao && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(d.ult.tipo ? [60, 60, 60] : 40);
}
function liga(v, h, app) {
  salta(v, h, app); chave(v, app); const f = app.querySelector('form[data-f=dica]'); if (!f) return;
  const k = [v.cod, v.d.pal[0], v.d.rod].join(); if (esc.k !== k) esc = { k };
  if (esc.n) f.elements.n.value = esc.n; f.elements.voz.checked = !!esc.voz;
  f.addEventListener('change', () => { esc.n = f.elements.n.value || null; esc.voz = f.elements.voz.checked; });
}
export default { dica, palpites, risco, fim, liga };
