import { FAIXAS } from './info.js';
// O aparelho, em unidades do SVG: eixo em (X, E), janela em meia-lua de raio R. A posição vai de 0 (esquerda) a 100 (direita).
const X = 200, E = 200, R = 168;
const em = (p, r) => { const a = Math.PI * (1 - p / 100); return [X + r * Math.cos(a), E - r * Math.sin(a)].map(n => +n.toFixed(2)); };
// A posição embaixo do dedo. Passa de 0 e de 100 quando ele desce além da janela; quem usa é que prende.
const P = ({ x, y }) => { let a = Math.atan2(E - y, x - X); if (a < -Math.PI / 2) a += 2 * Math.PI; return 100 - a / Math.PI * 100; };
const prende = p => Math.min(100, Math.max(0, p));

function faixas(alvo) {
  let ate = 0, r = '', n = '';
  FAIXAS.forEach(([dist, pts], i) => {
    for (const lado of i ? [1, -1] : [0]) {
      const a = prende(alvo + (lado > 0 ? ate : -dist)), b = prende(alvo + (lado < 0 ? -ate : dist)); if (a >= b) continue;
      r += `<path class="f${pts}" d="M${X} ${E}L${em(a, R)}A${R} ${R} 0 0 1 ${em(b, R)}Z"/>`;
      const m = (a + b) / 2; if (b - a > 4) n += `<text class="n${pts}" transform="translate(${em(m, 143)}) rotate(${(m - 50) * 1.8})" y="7">${pts}</text>`;
    }
    ate = dist;
  });
  return `<g class="alvo" data-p="${alvo}">${r}${n}</g>`;
}
// Põe cada etiqueta o mais perto possível do ponto certo, sem encostar na vizinha. `l` em ordem crescente.
export function separa(l, vao, min, max) {
  const prende = (b) => Math.min(max - (b.n - 1) * vao, Math.max(min, b.s / b.n)), bl = [];
  for (const y of l) {
    let b = { s: y, n: 1 }; b.y = prende(b);
    while (bl.length && bl.at(-1).y + bl.at(-1).n * vao > b.y) { const a = bl.pop(); b = { s: a.s + b.s - a.n * b.n * vao, n: a.n + b.n }; b.y = prende(b); }
    bl.push(b);
  }
  return bl.flatMap(b => Array.from({ length: b.n }, (_, i) => b.y + i * vao));
}
const inicial = (id, h) => h.esc([...(h.J(id)?.nome ?? '?')][0].toUpperCase());
// Os palpites de todo mundo: um risco da cor da pessoa no ponto exato e a letra dela por fora do disco, sem encostar na vizinha.
function pinos(l, v, h) {
  l = [...l].sort((a, b) => a.p - b.p); const es = separa(l.map(x => x.p), 4.6, 0, 100);
  return `<g class="pinos">${l.map((x, i) => { const [cx, cy] = em(es[i], 211); return `<g class="pino${x.id === v.eu ? ' eu' : ''}" style="--p:${h.cor(x.id)}"><path d="M${em(x.p, 92)}L${em(x.p, R + 2)}"/><path class="fio" d="M${em(x.p, R + 2)}L${em(es[i], 198)}"/><circle cx="${cx}" cy="${cy}" r="13"/><text x="${cx}" y="${cy + 6}">${inicial(x.id, h)}</text></g>`; }).join('')}</g>`;
}
const MEIA = `M${X - R} ${E}A${R} ${R} 0 0 1 ${X + R} ${E}Z`;
// `nivel`: com ponteiro. `mexe`: dá para arrastar. `aberta`: a tampa já girou para baixo. `gira`: o disco de quem vai dar a dica. `largo`: com espaço em volta para as letras.
function escala(d, h, { alvo, nivel, mexe, marcas, largo, aberta, gira, ate } = {}) {
  let dentes = '', tr = ''; for (let i = 0; i < 40; i++) dentes += `<path d="M${X} ${E - 194}v11" transform="rotate(${i * 9} ${X} ${E})"/>`;
  for (let i = 0; i <= 20; i++) tr += `<path d="M${em(i * 5, R)}L${em(i * 5, R - (i % 5 ? 9 : 18))}"/>`;
  const tampa = `<g class="tampa"><path class="chapa" d="${MEIA}"/><path class="friso" d="${[146, 122, 98, 74].map(r => `M${X - r} ${E}A${r} ${r} 0 0 1 ${X + r} ${E}`).join('')}"/></g>`;
  const svg = `<svg class="termo${mexe ? ' mexe' : ''}${gira ? ' gira' : ''}${aberta ? ' aberta' : ''}" viewBox="${largo ? '-28 -28 456 290' : '0 0 400 262'}"${ate === undefined ? '' : ` style="--g:${ate}"`} aria-hidden="true"><defs><clipPath id="janela"><path d="${MEIA}"/></clipPath><clipPath id="corpo"><path d="M-10 -10H410V262H-10Z"/></clipPath></defs>
<g clip-path="url(#corpo)"><circle class="corpo" cx="${X}" cy="${E}" r="198"/><g class="aro">${dentes}</g><circle class="miolo" cx="${X}" cy="${E}" r="180"/></g>
<path class="fundo" d="${MEIA}"/><g clip-path="url(#janela)">${alvo === undefined ? '' : faixas(alvo)}<g class="tr">${tr}</g>${tampa}</g><path class="borda" d="${MEIA}"/>${marcas ?? ''}
${nivel ? `<g class="nivel"><path class="haste" d="M${X - 8} ${E}L${X - 3.5} ${E - 158}h7L${X + 8} ${E}Z"/>${mexe ? `<circle class="pega" cx="${X}" cy="${E - 112}" r="23"/><path class="setas" d="M${X - 14} ${E - 112}h28M${X - 8} ${E - 118}l-6 6 6 6M${X + 8} ${E - 118}l6 6 -6 6"/>` : ''}</g>` : ''}<circle class="eixo" cx="${X}" cy="${E}" r="27"/><circle class="eixo2" cx="${X}" cy="${E}" r="13"/></svg>`;
  return `<div class="escala">${mexe ? `<input class="tecla" id="nivel-${h.esc(d.k)}" type="range" min="0" max="100" step="1" value="50" aria-label="Palpite, de ${h.esc(d.escala[0])} a ${h.esc(d.escala[1])}">` : ''}${svg}<div class="carta"><p class="ex">${h.esc(d.escala[0])}</p><p class="ex">${h.esc(d.escala[1])}</p></div></div>`;
}
const conta = d => `<p class="sub">Dica ${d.rodada} de ${d.total}</p>`;
const dito = (d, h) => d.voz ? `Escute a dica de ${h.nome(d.vez)}` : `“${h.esc(d.dica)}”`;
// A rodada e o placar numa lista só: quanto cada pessoa fez agora e com quanto está.
function lista(v, h) {
  const d = v.d, { l, pd } = d.res, jog = v.jog.filter(j => !j.fora).sort((a, b) => b.pontos - a.pontos);
  return `<table class="feitos${jog.length > 8 ? ' muitos' : ''}"><thead><tr><th></th><th>Agora</th><th>Total</th></tr></thead><tbody>${jog.map(j => { const x = l.find(x => x.id === j.id), autor = j.id === d.vez; return `<tr style="--p:${h.cor(j.id)}"${j.id === v.eu ? ' class="eu"' : ''}><td><i>${inicial(j.id, h)}</i><span>${h.nome(j.id)}${autor ? ' <small>deu a dica</small>' : x?.p === null ? ' <small>sem palpite</small>' : ''}</span></td><td>${autor ? '+' + pd : x ? '+' + x.pts : ''}</td><td>${j.pontos}</td></tr>`; }).join('')}</tbody></table>`;
}
const cena = (fala, esc, resto = '') => `<section class="cena"><div class="fala">${fala}</div>${esc}<div class="resto">${resto}</div></section>`;
// O aparelho virado telão continua recebendo o segredo do dono: aqui ele não pode aparecer.
const dono = (v, h) => !h.telao && !h.assiste && v.eu === v.d.vez, joga = (v, h) => !h.telao && !h.assiste && v.eu !== v.d.vez;

// Estado do ponteiro neste celular. Vive fora da tela, que a base refaz quando quer.
let L = {}, V, H, socorro;
const espera = ms => new Promise(r => setTimeout(r, ms)), junto = () => V.d.modo === 'juntos';
// Cada um por si, a posição vai quando o dedo solta. Perto do fim do tempo ela vai mesmo com o dedo na tela: vale o que a pessoa está vendo.
const acabando = () => V.fimEm && V.fimEm - H.agora() < 1500, jaVai = () => junto() || acabando();
let alarme; function vigia() { clearTimeout(alarme); if (V.fimEm && !junto()) alarme = setTimeout(() => { if (V.tela === 'palpite' && !L.travando) manda(); }, Math.max(0, V.fimEm - H.agora() - 1400)); }
function acerta() {
  if (V?.tela !== 'palpite') return;
  const d = V.d, svg = document.querySelector('.termo'); if (!svg) return;
  if (L.k !== d.k) L = { k: d.k, p: 50, n: d.n ?? 0, vez: 0, tocou: false };
  // Só aceita a posição do servidor quando ele já viu o meu último movimento; senão o ponteiro voltaria atrás.
  if (!L.dedo && !L.sujo && !L.envia && (d.n ?? 0) >= L.n && d.p != null) { L.p = d.p; L.tocou = true; }
  mostra(svg);
}
function mostra(svg = document.querySelector('.termo')) {
  if (!svg) return;
  svg.style.setProperty('--g', L.p); svg.classList.toggle('mao', !!L.dedo);
  const r = document.querySelector('.tecla'); if (r) { if (Math.abs(r.value - L.p) >= 1) r.value = L.p; r.setAttribute('aria-valuetext', Math.round(L.p) + ' de 100'); }
  const t = document.getElementById('travar'), c = document.getElementById('confirma');
  if (t) { t.disabled = !L.tocou || !!L.travando; t.textContent = L.tocou ? 'Travar' : 'Gire o ponteiro'; t.hidden = !!c && !!L.conf; } if (c) c.hidden = !L.conf;
}
function poe(p, ja) { L.p = p; L.tocou = L.sujo = true; mostra(); if (ja) manda(); }
// Um envio por vez, com 150 ms entre eles; o que mudou no meio vai no próximo, então a última posição sempre chega.
async function manda() {
  const l = L; if (l.envia || !l.sujo) return;
  l.envia = true; l.sujo = false; const [ok] = await Promise.all([H.manda('mover', { p: Math.round(l.p * 2) / 2, n: ++l.n }), espera(150)]);
  if (!ok && (l.falhas = (l.falhas ?? 0) + 1) < 4) { l.sujo = true; await espera(600); } else { if (!ok) l.n = 0; l.falhas = 0; }
  l.envia = false; if (l !== L || V.tela !== 'palpite') return;
  if (l.sujo) { if (jaVai() || !l.dedo) manda(); } else acerta();
}
async function trava() {
  const l = L; if (l.travando) return; l.travando = true; mostra();
  if (junto()) { for (let i = 0; i < 60 && (l.sujo || l.envia); i++) await espera(50); await H.manda('travar'); }
  else { l.sujo = false; for (let i = 0; i < 60 && l.envia; i++) await espera(50); l.sujo = false; await H.manda('travar', { p: Math.round(l.p * 2) / 2, n: ++l.vez }); } // n: a base ignora dois envios iguais seguidos
  l.travando = l.conf = false; if (l === L) mostra();
}
const noSvg = (svg, e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
// Quem dá a dica gira o disco com a tampa fechada, ela se abre, e a pessoa fecha e abre quando quiser. Só neste celular: o sorteio é do servidor.
let G = {};
const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function mostraG() {
  const svg = document.querySelector('.termo.gira'); if (!svg) return;
  const i = id => document.getElementById(id), girou = G.fase === 'aberta' || G.fase === 'fechada';
  svg.classList.toggle('aberta', G.fase === 'aberta'); i('girar').hidden = girou; i('girar').disabled = G.fase === 'girando'; i('ditar').hidden = !girou; i('so').hidden = girou;
  i('tampa').textContent = G.fase === 'aberta' ? 'Fechar a tampa' : 'Abrir a tampa';
  i('titulo').textContent = girou ? 'Dê uma dica que caia no azul escuro' : 'Gire o disco';
}
function gira() {
  if (G.fase) return; const g = G; g.fase = 'girando'; mostraG(); navigator.vibrate?.(30);
  const de = g.a ?? 0; if (!calmo()) document.querySelector('.termo.gira .aro')?.animate([{ transform: `rotate(${de}deg)` }, { transform: `rotate(${de + (g.volta < 0 ? -900 : 900)}deg)` }], { duration: 1300, easing: 'cubic-bezier(.12,.7,.25,1)', fill: 'forwards' });
  setTimeout(() => { if (g !== G) return; g.fase = 'aberta'; mostraG(); }, calmo() ? 0 : 1150);
}
function viraTampa() { if (G.fase === 'aberta' || G.fase === 'fechada') { G.fase = G.fase === 'aberta' ? 'fechada' : 'aberta'; mostraG(); } }
function ligaG(app, k) {
  const svg = app.querySelector('.termo.gira'); if (!svg) return; if (G.k !== k) G = { k }; mostraG();
  let d = null;
  svg.addEventListener('pointerdown', e => { if (e.button || d) return; try { svg.setPointerCapture(e.pointerId); } catch {} d = { id: e.pointerId, n: P(noSvg(svg, e)) }; });
  // O disco acompanha o dedo; ao soltar, sai girando para o mesmo lado.
  svg.addEventListener('pointermove', e => { if (d?.id !== e.pointerId || G.fase) return; const n = P(noSvg(svg, e)); let x = n - d.n; if (x > 100) x -= 200; if (x < -100) x += 200; d.n = n; G.a = (G.a ?? 0) + x * 1.8; if (x) G.volta = x; svg.querySelector('.aro').style.transform = `rotate(${G.a}deg)`; });
  svg.addEventListener('pointerup', e => { if (d?.id !== e.pointerId) return; d = null; G.fase ? viraTampa() : gira(); }); svg.addEventListener('pointercancel', () => { d = null; });
  document.getElementById('girar').addEventListener('click', gira); document.getElementById('tampa').addEventListener('click', viraTampa);
  // A dica saiu: a tampa fecha antes de o celular ir para a mesa.
  const fecha = () => { if (G.fase === 'aberta') viraTampa(); };
  app.querySelector('[data-f=dica]').addEventListener('submit', fecha); app.querySelector('#voz button').addEventListener('click', fecha);
}
let ligado;
function ligaDedo() {
  if (ligado) return; ligado = true;
  // Na janela, para o arraste continuar mesmo se a tela for refeita debaixo do dedo.
  addEventListener('pointermove', e => {
    if (L.dedo?.id !== e.pointerId) return; const svg = document.querySelector('.termo.mexe'); if (!svg) return;
    // Em cima do eixo o ângulo não diz nada, e embaixo dele o ponteiro pularia de uma ponta para a outra.
    const q = noSvg(svg, e), n = P(q); if (Math.hypot(q.x - X, q.y - E) < 22 || Math.abs(n - L.dedo.n) > 90) return;
    L.dedo.n = n; const p = prende(n - L.dedo.dif);
    if (Math.floor(p / 5) !== Math.floor(L.p / 5)) navigator.vibrate?.(6);
    poe(p, jaVai());
  });
  const solta = e => { if (L.dedo?.id !== e.pointerId) return; L.dedo = null; mostra(); L.sujo = true; manda(); };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
}

export default {
  dica(v, h) {
    const d = v.d;
    if (!dono(v, h)) return cena(`<h1>${h.nome(d.vez)} está pensando numa dica</h1>${conta(d)}`, escala(d, h), joga(v, h) ? `<div class="pe" id="empacou" data-pula="${d.pula}" hidden>${h.botao(d.volta ? `Deixar ${h.nome(d.vez)} para o fim` : `Pular a vez de ${h.nome(d.vez)}`, 'pular', { k: d.k }, '')}</div>` : '');
    return cena(`<h1 id="titulo">Gire o disco</h1><p id="so">O que está embaixo da tampa é só para você.</p>${conta(d)}`, escala(d, h, { alvo: d.alvo, gira: true }),
      `<div class="pe"><button class="go" id="girar">Girar</button></div><div class="pilha" id="ditar" hidden><form data-f="dica"><input id="dica-${h.esc(d.k)}" name="dica" maxlength="40" autocomplete="off" enterkeyhint="send" placeholder="Sua dica" aria-label="Sua dica" required><button class="go">Mandar a dica</button></form><div id="voz">${h.botao('Vou falar em voz alta', 'dica', { voz: true }, '')}</div><div class="dupla"><button class="link" id="tampa">Fechar a tampa</button>${d.trocou ? '' : h.botao('Trocar de escala', 'trocar', {}, 'link')}</div></div>`);
  },
  palpite(v, h) {
    V = v; H = h; const d = v.d, g = d.modo === 'juntos';
    // A base só chama liga() quando o HTML muda. As posições ficam fora do HTML e entram aqui, para não refazer botão e ponteiro a cada movimento.
    queueMicrotask(acerta); vigia();
    if (L.dedo && L.k === d.k && L.html) return L.html;
    const mexe = joga(v, h) && !d.ok.includes(v.eu), meu = dono(v, h);
    const so = d.quem.length === 1 && h.nome(d.quem[0]); // em dupla, só uma pessoa gira
    const o = { nivel: g || joga(v, h), mexe, alvo: undefined };
    const fazer = meu ? (g ? `${so ? so + ' está' : 'Eles estão'} procurando o ponto. Não entregue!` : 'Esperando os palpites. Não entregue!') : h.telao || h.assiste ? (g ? `${so || 'O grupo'} procura o ponto.` : 'Cada um marca no próprio celular.') : mexe ? (g && !so ? 'Combinem e girem o ponteiro até a dica.' : 'Gire o ponteiro até a dica.') : 'Palpite travado. Esperando os outros.';
    let resto = '';
    // Os outros estão procurando ao lado: o alvo fica atrás de um toque, e o mostrador só o desenha enquanto está aberto.
    if (meu) { const s = h.segredo('<b>O ponto está no azul escuro</b>', 'Abrir a tampa', 'alvo'); if (s.includes('aria-expanded="true"')) { o.alvo = d.alvo; o.aberta = true; } resto += s; }
    if (mexe) resto += g ? `<div class="pe"><button class="go" id="travar">Gire o ponteiro</button><div class="pilha" id="confirma" hidden><p><b>${so ? 'É aí mesmo?' : 'Todo mundo concorda?'}</b></p><div class="seg"><button class="go" id="sim">Sim, travar</button><button id="nao">Ainda não</button></div></div></div>` : `<div class="pe"><button class="go" id="travar">Gire o ponteiro</button></div>`;
    else if (joga(v, h) && !g) resto += `<div class="pe">${h.botao('Mudar meu palpite', 'destravar', {}, '')}</div>`;
    if (!g) resto += h.gente(d.quem, d.ok);
    const html = cena(`<h1>${meu && d.voz ? 'Fale a dica em voz alta' : dito(d, h)}</h1><p>${fazer}</p>`, escala(d, h, o), resto);
    if (L.k === d.k) L.html = html; return html;
  },
  revelacao(v, h) {
    const d = v.d, g = d.modo === 'juntos', { l, pd } = d.res, eu = l.find(x => x.id === v.eu), sem = l.filter(x => x.p === null);
    const fez = (quem, n) => n ? `${quem} fez ${h.plural(n, 'ponto', 'pontos')}` : `${quem} não pontuou`, autor = h.nome(d.vez);
    const t = g ? (sem.length ? 'Ninguém mexeu no ponteiro' : v.jog.filter(j => !j.fora).length === 2 ? (l[0].pts ? `Vocês fizeram ${h.plural(l[0].pts, 'ponto', 'pontos')}` : 'Vocês não pontuaram') : fez('O grupo', l[0].pts)) : dono(v, h) ? (pd ? `Sua dica rendeu ${h.plural(pd, 'ponto', 'pontos')}` : 'Sua dica não rendeu pontos') : joga(v, h) && eu ? (eu.p === null ? 'Você não marcou' : fez('Você', eu.pts)) : d.voz ? `Dica de ${autor}` : dito(d, h);
    return cena(`<h1>${t}</h1><p>${d.voz ? 'Dica falada em voz alta.' : `Dica de ${autor}${t === dito(d, h) ? '' : `: <b>“${h.esc(d.dica)}”</b>`}`}</p>${g ? `<p>Total: ${d.grupo} de ${d.max}.</p>` : dono(v, h) ? '' : `<p>${fez(autor, pd)} com a dica.</p>`}`,
      escala(d, h, g ? { alvo: d.alvo, aberta: true, nivel: l[0].p !== null, ate: l[0].p ?? 50 } : { alvo: d.alvo, aberta: true, largo: true, marcas: pinos(l.filter(x => x.p !== null), v, h) }),
      `${g ? '' : lista(v, h)}${h.telao || h.assiste ? '' : `<div class="pe">${h.botao(d.prox === null ? 'Ver o resultado' : `Próxima dica: ${h.nome(d.prox)}`, 'proxima')}</div>`}`);
  },
  fim(v, h) {
    const d = v.d; if (d.modo !== 'juntos') {
      const l = v.jog.filter(j => !j.fora), top = Math.max(0, ...l.map(j => j.pontos)), g = l.filter(j => j.pontos === top).map(j => h.nome(j.id));
      return `${!top ? '<h1>Ninguém pontuou</h1>' : `<div class="venceu" style="--p:${h.cor(l.find(j => j.pontos === top).id)}"><h1>${g.length > 1 ? g.slice(0, -1).join(', ') + ' e ' + g.at(-1) + ' empataram' : g[0] + ' ganhou'}</h1><p>${h.plural(top, 'ponto', 'pontos')}</p></div>`}${h.ranking()}`;
    }
    const m = d.max ? d.grupo / d.max : 0;
    // O disco da partida: o ponteiro gira até a parte dos pontos que o grupo fez.
    return cena(`<h1>${m >= .75 ? 'Vocês pensam igual.' : m >= .5 ? 'Vocês se entendem bem.' : m >= .25 ? 'Vocês se entendem, às vezes.' : 'Cada cabeça, uma estação.'}</h1><div class="total"><b>${d.grupo}</b><span>de ${d.max} pontos</span></div>`, `<div class="final">${escala({ escala: ['0', h.plural(d.max, 'ponto', 'pontos')], k: '' }, h, { nivel: true, aberta: true, ate: m * 100 })}</div>`);
  },
  liga(v, h, app, mudou) {
    clearTimeout(socorro); const emp = app.querySelector('#empacou');
    if (emp) socorro = setTimeout(() => { emp.hidden = false; }, Math.max(0, emp.dataset.pula - h.agora() + 150));
    if (v.tela === 'revelacao') {
      if (mudou) { app.querySelector('.termo').classList.add('anima'); if (!h.telao && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(60); }
    }
    if (v.tela === 'dica') { H = h; ligaG(app, v.d.k); }
    if (v.tela !== 'palpite') return;
    V = v; H = h; ligaDedo(); acerta();
    const svg = app.querySelector('.termo.mexe'); if (!svg) return;
    svg.addEventListener('pointerdown', e => {
      if (e.button || L.dedo && L.dedo.svg.isConnected) return;
      e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch {}
      const q = noSvg(svg, e), n = Math.hypot(q.x - X, q.y - E) < 22 ? L.p : P(q), dif = n - L.p; L.dedo = { id: e.pointerId, svg, n, dif: Math.abs(dif) < 9 ? dif : 0 }; poe(prende(n - L.dedo.dif), jaVai());
    });
    let t; app.querySelector('.tecla').addEventListener('input', e => { poe(+e.target.value, junto()); if (!junto()) { clearTimeout(t); t = setTimeout(() => { if (!L.travando) manda(); }, 300); } });
    const clica = (id, f) => document.getElementById(id)?.addEventListener('click', f);
    clica('travar', () => { if (junto()) { L.conf = true; mostra(); } else trava(); }); clica('sim', trava); clica('nao', () => { L.conf = false; mostra(); });
  },
};
