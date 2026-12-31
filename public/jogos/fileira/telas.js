import { diz, encaixa, grupo, jogadas, precisa, vence, vira } from './grupos.js';
// Escolha em andamento neste celular. Vive fora da tela, que a base refaz quando quer.
// sel: [de, ate] na mão; pega: { ponta, virada, vao }; arrasta: { id, de, mexeu }.
let L = {}, V, H, ligado, erro = '', manda = false;
const N = ['', '#ffd84d', '#ffb84a', '#ff9f70', '#ff9292', '#f7a0c6', '#d9a8ef', '#b0b7fa', '#8ccdf3', '#78dcc8', '#aadd78'];
const joga = (v, h) => !h.telao && !h.assiste && !!v.d.mao, minha = () => V.tela === 'vez' && V.d.vez === V.eu;
const face = c => `<span class="f" style="--c:${N[c[0]]}"><b>${c[0]}</b><small style="--c:${N[c[1]]}">${c[1]}</small></span>`;
const flamula = '<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M1 1h10v12l-5-4-5 4z"/></svg>', ficha = '<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6"/><circle cx="7" cy="7" r="2.6" class="o"/></svg>';
const placar = (v, h) => `<ol class="roda n${v.d.quem.length}">${v.d.quem.map(q => `<li class="${q.id === v.d.vez ? 'vez' : ''}" style="--p:${h.cor(q.id)}"><b>${q.id === v.eu && !h.telao ? 'Você' : h.nome(q.id)}</b><span class="nn"><i>${flamula}${q.n}<span class="so"> na mão</span></i><i>${ficha}${q.fichas}<span class="so"> ${q.fichas === 1 ? 'ficha' : 'fichas'}</span></i></span><small>${v.d.dupla ? `pega mais ${q.pega}` : q.dobra ? `dobra<span class="longo">dinha</span>` : '&nbsp;'}</small></li>`).join('')}</ol>`;
// Só até a primeira jogada, o que quer dizer cada coisa debaixo dos nomes.
const legenda = (v, h) => v.d.rodada > 1 || v.d.ult || v.d.dupla ? '' : `<p class="legenda"><span>${flamula} na mão</span><span>${ficha} fichas</span><span>dobra${v.d.quem.length > 3 && !h.telao ? '' : 'dinha'}: ainda pode pegar e já baixar</span></p>`;
const contaRodada = d => `Rodada ${d.rodada} de ${d.total}`;
function ultima(d, h, v) {
  const u = d.ult; if (!u) return `${!h.telao && d.vez === v.eu ? 'Você' : h.nome(d.vez)} começa a rodada.`;
  const eu = !h.telao && u.id === v.eu, q = eu ? 'Você' : h.nome(u.id);
  if (u.tipo === 'baixou') return `${q} baixou ${u.que}${u.venceu ? ` e ganhou ${h.plural(u.venceu, 'ficha', 'fichas')}` : ''}.`;
  return `${q} pegou o ${u.que}.${d.dupla ? '' : ` ${!h.telao && u.dono === v.eu ? 'Você' : h.nome(u.dono)} ganhou 1 ficha.`}`;
}
const novato = () => { try { return !localStorage.getItem('fileira-jogou'); } catch { return false; } };
const jogou = () => { try { localStorage.setItem('fileira-jogou', '1'); } catch {} };

// ---- O que muda com o toque, sem passar pelo servidor ----
const carta = () => { const c = V.d.mesa.at(L.pega.ponta === 'e' ? 0 : -1); return L.pega.virada ? vira(c) : c; };
const resta = () => L.pega.ponta === 'e' ? V.d.mesa.slice(1) : V.d.mesa.slice(0, -1);
function mesa() {
  const d = V.d;
  if (L.pega) {
    const c = d.mesa.at(L.pega.ponta === 'e' ? 0 : -1);
    return `<p class="dono">Que lado fica para cima?</p><div class="lados">${[false, true].map(x => `<button data-fl="lado" data-x="${x}" aria-pressed="${L.pega.virada === x}" aria-label="${(x ? vira(c) : c)[0]} para cima">${face(x ? vira(c) : c)}</button>`).join('')}<button class="link" data-fl="cancela">Cancelar</button></div>`;
  }
  if (!d.mesa.length) return `<p class="dono">Mesa vazia</p><p class="vazia">${minha() && !H.telao && !H.assiste ? 'Baixe o grupo que quiser.' : `${H.nome(d.vez)} pode baixar qualquer grupo.`}</p>`;
  const pode = minha() && !d.deve && !H.telao && !H.assiste && (!d.dupla || d.quem.find(q => q.id === V.eu).pega), fim = d.mesa.length - 1;
  return `<p class="dono">Na mesa, de ${d.dono === V.eu && !H.telao ? 'você' : H.nome(d.dono)}: <b>${diz(d.mesa).replace(/^o /, 'um ')}</b></p><div class="grupo${pode ? ' pode' : ''}" style="--n:${fim + 1}">${d.mesa.map((c, i) => pode && (!i || i === fim) ? `<button data-fl="pega" data-x="${i ? 'd' : 'e'}" aria-label="Pegar o ${c[0]}">${face(c)}<em>Pegar</em></button>` : `<span class="c">${face(c)}</span>`).join('')}</div><p class="sub">${precisa(d.mesa)}</p>`;
}
const lista = () => { const m = V.tela === 'virar' && L.virada && !V.d.ok.includes(V.eu) ? V.d.mao.map(vira) : V.d.mao; return L.pega?.vao != null ? encaixa(m, carta(), L.pega.vao) : m; };
function estado() {
  const d = V.d, s = L.sel; if (!s) return null;
  const l = d.mao.slice(s[0], s[1] + 1), g = grupo(l);
  if (!g) return { cls: 'ruim', txt: 'Isso não é um grupo. Só iguais ou em sequência.' };
  if (!vence(g, grupo(d.mesa))) return { cls: 'fraco', txt: `${diz(l).replace(/^o /, 'O ')} não vence a mesa.` };
  return { cls: 'bom', txt: `Baixar ${diz(l)}` };
}
function acoes() {
  const d = V.d;
  if (V.tela === 'virar') return d.ok.includes(V.eu) ? '' : `<button data-fl="virar">Virar todas</button><button class="go" data-fl="pronto" ${manda ? 'disabled' : ''}>Ficar com estes números</button>`;
  if (L.pega) {
    const tem = L.pega.vao != null, q = d.quem.find(x => x.id === V.eu), dobra = tem && q.dobra && jogadas(lista(), resta()).length;
    return `<p class="diz">${tem ? 'Toque em outro lugar para mudar.' : 'Toque na sua fileira, onde ela vai entrar.'}</p><div class="dois">${q.dobra ? `<button data-fl="dobra" ${dobra && !manda ? '' : 'disabled'}>Dobradinha<small>${tem && !dobra ? 'aí nada vence a mesa' : 'pegar e já baixar'}</small></button>` : ''}<button class="go" data-fl="encaixa" ${tem && !manda ? '' : 'disabled'}>${tem ? `Pegar o ${carta()[0]}` : 'Pegar'}</button></div>`;
  }
  const e = estado(), eu = minha();
  if (!eu) return `<p class="diz ${e?.cls ?? ''}">${e ? e.cls === 'bom' ? `${e.txt.replace('Baixar', 'Pronto para baixar')}. Espere a sua vez.` : e.txt : 'Enquanto espera, pode ir escolhendo.'}</p>`;
  const nada = d.mesa.length && !d.deve && !jogadas(d.mao, d.mesa).length;
  if (nada) {
    const pegar = (x, txt) => `<button class="go" data-fl="pega" data-x="${x}" ${manda ? 'disabled' : ''}>${txt}</button>`, uma = d.mesa.length === 1;
    return `<p class="diz">Nada na sua fileira vence a mesa. ${uma ? 'Pegue a da mesa.' : 'Pegue uma das pontas.'}</p><div class="dois">${uma ? pegar('e', `Pegar o ${d.mesa[0][0]}`) : pegar('e', `Pegar o ${d.mesa[0][0]} da esquerda`) + pegar('d', `Pegar o ${d.mesa.at(-1)[0]} da direita`)}</div>`;
  }
  const dica = novato() ? `Arraste por cima de vizinhas iguais ou em sequência, ou toque na primeira e na última.${d.mesa.length && !d.deve ? ' Se preferir, pegue uma ponta da mesa.' : ''}` : d.mesa.length && !d.deve ? 'Escolha um grupo ou pegue uma ponta da mesa.' : 'Escolha um grupo de vizinhas.';
  return `<p class="diz ${e?.cls ?? ''}">${erro || (e ? e.cls === 'bom' ? 'Esse serve.' : e.txt : dica)}</p><button class="go" data-fl="baixa" ${e?.cls === 'bom' && !manda ? '' : 'disabled'}>${e?.cls === 'bom' ? e.txt : 'Baixar'}</button>`;
}
function pinta() {
  const $ = id => document.getElementById(id), m = $('fl-mao'); if ($('fl-mesa')) poe($('fl-mesa'), mesa()); if (!m || !V.d.mao) return;
  const l = lista(), e = L.pega ? null : estado(), novo = L.pega?.vao;
  poe(m, l.map((c, i) => `<button class="b" data-i="${i}" aria-label="${c[0]}, embaixo ${c[1]}">${face(c)}</button>`).join(''));
  m.className = `mao${L.pega ? ' encaixa' : ''}${V.tela === 'virar' ? ' parada' : ''} ${e?.cls ?? (novo != null ? 'bom' : '')}`;
  let topo = null, antes; for (const b of m.children) {
    const i = +b.dataset.i, s = L.pega ? i === novo : L.sel && i >= L.sel[0] && i <= L.sel[1];
    b.classList.toggle('s', !!s); b.classList.toggle('s1', !!s && (L.pega || i === L.sel[0])); b.classList.toggle('s2', !!s && (L.pega || i === L.sel[1])); b.setAttribute('aria-pressed', !!s);
    b.classList.remove('desce', 'segue'); if (topo !== null && b.offsetTop !== topo) { antes.classList.add('desce'); b.classList.add('segue'); } topo = b.offsetTop; antes = b;
  }
  document.getElementById('fl').classList.toggle('muitas', l.length > 14); poe($('fl-acoes'), acoes());
}
// Só troca o que mudou: trocar o botão debaixo do dedo perderia o toque.
const poe = (el, x) => { if (el.dataset.x !== x) { const f = el.contains(document.activeElement) && document.activeElement, k = f && [f.dataset.i, f.dataset.fl, f.dataset.x]; el.innerHTML = x; el.dataset.x = x; if (k) [...el.querySelectorAll('button')].find(b => b.dataset.i === k[0] && b.dataset.fl === k[1] && b.dataset.x === k[2])?.focus(); } };

function toca(i) {
  erro = ''; const s = L.sel, serve = (a, b) => !!grupo(V.d.mao.slice(a, b + 1));
  if (!s) L.sel = [i, i];
  else if (i < s[0] || i > s[1]) {
    // Fora do trecho: estica até ali. Se não dá grupo, começa de novo por ela e diz por quê.
    const n = [Math.min(i, s[0]), Math.max(i, s[1])]; if (serve(...n)) L.sel = n; else { L.sel = [i, i]; if (minha() && n[1] - n[0] > 0) erro = 'Até ali não dá grupo. Comecei de novo por esta.'; }
  } else if (s[0] === s[1]) L.sel = null; else if (i === s[0]) L.sel = [i + 1, s[1]]; else if (i === s[1]) L.sel = [s[0], i - 1]; else L.sel = [i, i];
  pinta();
}
// O vão mais perto do dedo, sem contar a que está sendo mostrada.
function vaoEm(b, x) { const r = b.getBoundingClientRect(), i = +b.dataset.i, v = L.pega.vao; if (v === i) return; const real = v != null && i > v ? i - 1 : i; L.pega.vao = real + (x > r.left + r.width / 2 ? 1 : 0); pinta(); }
const em = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#fl-mao .b'); return b ? +b.dataset.i : null; };
async function envia(a, m) { if (manda) return; manda = true; pinta(); const l = L, ok = await H.manda(a, { k: V.d.k, ...m }); manda = false; if (ok && a !== 'pronto') jogou(); if (ok && l === L && a !== 'pronto') { L.sel = L.pega = null; } if (document.getElementById('fl')) pinta(); }
const CLIQUE = {
  virar() { L.virada = !L.virada; pinta(); }, pronto: () => envia('pronto', { virada: !!L.virada }),
  baixa: () => estado()?.cls === 'bom' && envia('baixar', { de: L.sel[0], ate: L.sel[1] }),
  pega(x) { erro = ''; L.sel = null; L.pega = { ponta: x, virada: false, vao: null }; pinta(); }, lado(x) { L.pega.virada = x === 'true'; pinta(); }, cancela() { L.pega = null; pinta(); },
  encaixa: () => envia('pegar', { ...L.pega }), dobra: () => envia('pegar', { ...L.pega, dobra: true }),
};
function ligaTudo() {
  if (ligado) return; ligado = true; const vivo = () => document.body.dataset.jogo === 'fileira' && V && document.getElementById('fl-mao');
  document.addEventListener('click', e => {
    if (!vivo()) return; const b = e.target.closest('[data-fl]'); if (b && !b.disabled) return CLIQUE[b.dataset.fl](b.dataset.x);
    // Teclado: o clique vem sem dedo.
    const c = e.detail === 0 && e.target.closest('#fl-mao .b'); if (c && V.tela === 'vez') L.pega ? vaoEm(c, -1) : toca(+c.dataset.i);
  });
  document.addEventListener('pointerdown', e => {
    if (!vivo() || V.tela !== 'vez' || e.button || L.arrasta) return; const b = e.target.closest?.('#fl-mao .b'); if (!b) return;
    if (L.pega) return vaoEm(b, e.clientX);
    L.arrasta = { id: e.pointerId, de: +b.dataset.i, mexeu: false }; try { document.getElementById('fl-mao').setPointerCapture(e.pointerId); } catch {}
  });
  document.addEventListener('pointermove', e => {
    const a = L.arrasta; if (!a || a.id !== e.pointerId || !vivo()) return; const i = em(e); if (i === null || !a.mexeu && i === a.de || a.ate === i) return;
    a.mexeu = true; a.ate = i; erro = ''; L.sel = [Math.min(a.de, i), Math.max(a.de, i)]; pinta();
  });
  const solta = e => { const a = L.arrasta; if (!a || a.id !== e.pointerId) return; L.arrasta = null; if (vivo() && !a.mexeu && e.type === 'pointerup') toca(a.de); };
  document.addEventListener('pointerup', solta); document.addEventListener('pointercancel', solta); addEventListener('resize', () => vivo() && pinta());
}
const FOGUEIRA = '<svg class="fogueira" viewBox="0 0 130 140" aria-hidden="true"><path d="M65 4c9 24 34 35 40 64 4-6 5-12 4-19 17 22 20 47 7 66-9 13-28 20-51 20s-42-7-51-20c-12-18-7-42 8-58 1 8 4 14 8 17-3-27 25-40 35-70z" fill="#ff5a2b"/><path d="M66 40c6 18 25 29 27 52 1 24-12 38-28 38S35 118 36 96c1-20 21-31 30-56z" fill="#ffa02e"/><path d="M65 78c4 11 15 18 15 32 0 13-7 20-15 20s-16-7-16-20c0-12 12-18 16-32z" fill="#ffe27a"/><path d="m12 134 106-18" stroke="#6d3320" stroke-width="14" stroke-linecap="round"/><path d="m16 116 104 18" stroke="#8f4a28" stroke-width="14" stroke-linecap="round"/></svg>';
const corpo = (v, h, cima) => `<section class="cena" id="fl" data-k="${v.d.rodada}-${v.d.k}"><div class="cima">${cima}${placar(v, h)}${legenda(v, h)}${v.tela === 'vez' ? '<div class="mesa" id="fl-mesa"></div>' : ''}</div>${joga(v, h) ? '<div class="baixo"><div id="fl-mao" class="mao" role="group" aria-label="Sua fileira"></div><div class="acoes" id="fl-acoes"></div></div>' : ''}</section>`;

export default {
  virar(v, h) {
    const d = v.d, eu = joga(v, h), ok = eu && d.ok.includes(v.eu), falta = d.quem.filter(q => !d.ok.includes(q.id)).map(q => q.id);
    const cima = `<h1>${ok || !eu ? 'Escolhendo o lado' : 'Qual lado fica para cima?'}</h1>${d.nota ? `<p class="recomeca">${h.esc(d.nota)}</p>` : ''}<p>${eu && !ok ? 'Vale o número grande. Você pode virar todas de uma vez, só agora. A ordem nunca muda.' : `${falta.length === 1 ? 'Falta' : 'Faltam'} ${falta.map(h.nome).join(', ').replace(/, ([^,]*)$/, ' e $1')}.`}</p><p class="sub">${contaRodada(d)}. ${d.comeca === v.eu && !h.telao ? 'Você começa' : `${h.nome(d.comeca)} começa`}.</p>${d.dupla ? '<p class="sub">Com 2 pessoas, cada uma pode pegar 3 vezes e joga até baixar. Cada pegada que você não usar vale 1 ponto. Não há dobradinha nem ficha para o dono.</p>' : ''}`;
    return corpo(v, h, cima);
  },
  vez(v, h) {
    const d = v.d, eu = joga(v, h) && d.vez === v.eu;
    return corpo(v, h, `<h1>${eu ? d.deve ? 'Agora baixe um grupo' : 'Sua vez' : d.deve ? `${h.nome(d.vez)} pegou e vai baixar` : `Vez de ${h.nome(d.vez)}`}</h1><p class="ult">${ultima(d, h, v)}</p>`);
  },
  placar(v, h) {
    const d = v.d, r = d.res, q = !h.telao && r.quem === v.eu ? 'Você' : h.nome(r.quem);
    const t = r.motivo === 'acabou' ? `${q} ficou sem nenhuma` : r.motivo === 'pegaram' ? `Ninguém venceu ${q === 'Você' ? 'o seu grupo' : `o grupo de ${q}`}` : 'A rodada parou';
    const j = id => v.jog.find(x => x.id === id), l = [...r.l].sort((a, b) => (j(b.id)?.pontos ?? 0) - (j(a.id)?.pontos ?? 0));
    return `<div class="varal" aria-hidden="true"></div><h1>${t}</h1><p class="sub">${contaRodada(d)}.${r.motivo === 'parada' ? ' Passaram três voltas sem ninguém jogar.' : ''}</p><table class="contas"><thead><tr><th></th><th>${d.dupla ? 'Ganhou' : 'Fichas'}</th><th>Na mão</th><th>Total</th></tr></thead><tbody>${l.map(x => `<tr><th style="--p:${h.cor(x.id)}">${h.nome(x.id)}</th><td>${x.ganhou ? '+' + x.ganhou : 0}</td><td>${x.perdeu ? '−' + x.perdeu : 0}</td><td><b>${String(j(x.id)?.pontos ?? 0).replace('-', '−')}</b></td></tr>`).join('')}</tbody></table>${r.quem !== null && r.l.some(x => x.id === r.quem && x.mao) ? `<p class="sub">${q} baixou por último e não perde pelo que sobrou na mão.</p>` : ''}${h.telao || h.assiste ? '' : `<div class="pe">${h.botao(d.rodada === d.total ? 'Ver o resultado' : 'Próxima rodada', 'proxima')}</div>`}`;
  },
  // Quem ganhou aparece no varal da festa, junto da fogueira.
  fim(v, h) {
    const l = v.jog.filter(j => !j.fora).sort((a, b) => b.pontos - a.pontos), g = l.filter(j => j.pontos === l[0]?.pontos), n = g.map(j => h.nome(j.id)), todos = l.length > 1 && g.length === l.length;
    const t = todos ? l[0].pontos > 0 ? 'Todo mundo empatou' : 'Fim de jogo' : `${n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n.at(-1) + ' empataram' : (n[0] ?? 'Ninguém') + ' ganhou'}`;
    return `<div class="festa"><div class="varal" aria-hidden="true"></div>${FOGUEIRA}<h1>${t}</h1>${l.length && !(todos && l[0].pontos <= 0) ? `<p>${h.plural(l[0].pontos, 'ponto', 'pontos').replace('-', '−')}</p>` : ''}</div><ol class="rank">${l.map(j => `<li><span>${h.nome(j.id)}</span><b>${String(j.pontos).replace('-', '−')}</b></li>`).join('')}</ol>`;
  },
  liga(v, h) {
    V = v; H = h; const d = v.d; if (!document.getElementById('fl')) return;
    // A escolha vale enquanto a minha mão for a mesma; a pegada, só enquanto a mesa for a mesma.
    const k = `${v.cod}-${d.rodada}-${JSON.stringify(d.mao ?? 0)}`; if (L.mao !== k) { L = { mao: k, virada: false }; erro = ''; } if (L.k !== d.k) { L.k = d.k; L.pega = null; erro = ''; }
    ligaTudo(); pinta();
  },
};
