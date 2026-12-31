import { FAIXAS } from './info.js';
// O mostrador do rádio: a escala vai de y=BASE (0) a y=TOPO (100), em unidades do SVG. Faixa de 64 com centro em x=180.
const TOPO = 36, BASE = 346, M = 180, R = 32, Y = p => BASE - (BASE - TOPO) * p / 100, P = y => Math.min(100, Math.max(0, (BASE - y) / (BASE - TOPO) * 100));

function faixas(alvo) {
  let ate = 0, r = '', n = '';
  FAIXAS.forEach(([dist, pts], i) => {
    for (const lado of i ? [1, -1] : [0]) {
      const a = Math.min(100, alvo + (lado > 0 ? dist : lado < 0 ? -ate : dist)), b = Math.max(0, alvo + (lado > 0 ? ate : -dist)); if (a <= b) continue;
      const y = Y(a), alt = Y(b) - y; r += `<rect class="f${pts}" x="${M - R}" y="${y}" width="${2 * R}" height="${alt}"/>`;
      if (alt > 14) n += `<text class="n${pts}" x="${M}" y="${y + alt / 2 + 5.5}">${pts}</text>`;
    }
    ate = dist;
  });
  return `<g class="alvo" style="transform-origin:${M}px ${Y(alvo)}px">${r}${n}</g>`;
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
function etiquetas(l, v, h) {
  const muitos = l.length > 10, vao = muitos ? 30 : 34; let r = '';
  // Mesa cheia no celular: nome só no meu e em quem fez 4. Os outros ficam com a seta.
  const nomeia = x => !muitos || h.telao || x.id === v.eu || x.pts === 4;
  l = [...l].sort((a, b) => b.p - a.p);
  for (const lado of [-1, 1]) {
    const meus = l.filter((_, i) => (i % 2 ? 1 : -1) === lado), yn = separa(meus.filter(nomeia).map(x => Y(x.p)), vao, 16, 400), ys = meus.map(x => nomeia(x) ? yn.shift() : 0);
    meus.forEach((x, i) => {
      const y = Y(x.p), e = ys[i], b = M + lado * R, t = b + lado * 28, p = x.id === null ? '#c8321f' : h.cor(x.id);
      if (!nomeia(x)) { r += `<g class="marca" style="--p:${p}"><path class="seta" d="M${b - lado * 8} ${y}l${lado * 18} -8v16Z"/></g>`; return; }
      r += `<g class="marca${x.id !== null && x.id === v.eu ? ' eu' : ''}" style="--p:${p}"><path class="fio" d="M${b + lado * 9} ${y}L${t - lado * 3} ${e}"/>` + `<path class="seta" d="M${b - lado * 8} ${y}l${lado * 18} -8v16Z"/><text x="${t}" y="${e + 6}" text-anchor="${lado < 0 ? 'end' : 'start'}"><tspan class="nm">${x.id === null ? 'Grupo' : h.nome(x.id)}</tspan><tspan class="pt" dx="5">${x.pts}</tspan></text></g>`;
    });
  }
  return `<g class="marcas${muitos ? ' muitas' : ''}">${r}</g>`;
}
// `nivel`: com ponteiro. `largo`: com espaço dos lados para os nomes.
function escala(d, h, { alvo, nivel, mexe, marcas, largo, baixo, ate } = {}) {
  // As linhas das estações passam do desenho e enchem o vidro; a faixa do meio é onde o alvo aparece. O ponteiro e o botão seguem --y.
  let tr = '', est = ''; for (let i = 0; i <= 20; i++) { const c = i % 5 ? 8 : 16; tr += `<path d="M${M + R} ${Y(i * 5)}h${-c}M${M - R} ${Y(i * 5)}h${c}"/>`; if (i % 2 === 0) est += `<path d="M-400 ${Y(i * 5)}h1160"/>`; }
  const ondas = lado => `<path d="M${M + lado * 48} -8q${lado * 7} 8 0 16M${M + lado * 60} -15q${lado * 13} 15 0 30M${M + lado * 73} -22q${lado * 19} 22 0 44"/>`;
  const svg = `<svg class="termo${mexe ? ' mexe' : ''}${baixo ? ' baixo' : ''}" viewBox="${largo ? '0 0 360 444' : '60 0 240 444'}"${ate === undefined ? '' : ` style="--y:${Y(ate)}"`} aria-hidden="true"><g class="est">${est}</g><rect class="faixa" x="${M - R}" y="${TOPO - 14}" width="${2 * R}" height="${BASE - TOPO + 28}" rx="9"/><g class="tr">${tr}</g>${alvo === undefined ? '' : faixas(alvo)}<rect class="borda" x="${M - R}" y="${TOPO - 14}" width="${2 * R}" height="${BASE - TOPO + 28}" rx="9"/><g class="botao"><circle class="roda" cx="${M}" cy="402" r="32"/><circle class="roda2" cx="${M}" cy="402" r="21"/><path class="risco" d="M${M} 384v12"/></g>${marcas ?? ''}${nivel ? `<g class="nivel"><path class="linha" d="M${M - 38} 0h${mexe ? 82 : 76}"/><g class="ondas">${ondas(-1)}${mexe ? '' : ondas(1)}</g>${mexe ? `<rect class="pega" x="${M + 40}" y="-24" width="62" height="48" rx="14"/><path class="sobe" d="M${M + 62} -5l9 -9 9 9M${M + 62} 5l9 9 9 -9"/>` : ''}</g>` : ''}</svg>`;
  return `<div class="escala"><p class="ex">${h.esc(d.escala[1])}</p><div class="vidro">${mexe ? `<input class="tecla" id="nivel-${h.esc(d.k)}" type="range" min="0" max="100" step="1" value="50" aria-label="Palpite, de ${h.esc(d.escala[0])} a ${h.esc(d.escala[1])}">` : ''}${svg}</div><p class="ex">${h.esc(d.escala[0])}</p></div>`;
}
const conta = d => `<p class="sub">Dica ${d.rodada} de ${d.total}</p>`;
const dito = (d, h) => d.voz ? `Escute a dica de ${h.nome(d.vez)}` : `“${h.esc(d.dica)}”`;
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
  svg.style.setProperty('--y', Y(L.p)); svg.classList.toggle('mao', !!L.dedo);
  const r = document.querySelector('.tecla'); if (r) { if (Math.abs(r.value - L.p) >= 1) r.value = L.p; r.setAttribute('aria-valuetext', Math.round(L.p) + ' de 100'); }
  const t = document.getElementById('travar'), c = document.getElementById('confirma');
  if (t) { t.disabled = !L.tocou || !!L.travando; t.textContent = L.tocou ? 'Travar' : 'Arraste para marcar'; t.hidden = !!c && !!L.conf; } if (c) c.hidden = !L.conf;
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
const noSvg = (svg, e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()).y;
let ligado;
function ligaDedo() {
  if (ligado) return; ligado = true;
  // Na janela, para o arraste continuar mesmo se a tela for refeita debaixo do dedo.
  addEventListener('pointermove', e => { if (L.dedo?.id !== e.pointerId) return; const svg = document.querySelector('.termo.mexe'); if (svg) poe(P(noSvg(svg, e) - L.dedo.dif), jaVai()); });
  const solta = e => { if (L.dedo?.id !== e.pointerId) return; L.dedo = null; mostra(); L.sujo = true; manda(); };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
}

export default {
  dica(v, h) {
    const d = v.d;
    if (!dono(v, h)) return cena(`<h1>${h.nome(d.vez)} está pensando numa dica</h1>${conta(d)}`, escala(d, h), joga(v, h) ? `<div class="pe" id="empacou" data-pula="${d.pula}" hidden>${h.botao(d.volta ? `Deixar ${h.nome(d.vez)} para o fim` : `Pular a vez de ${h.nome(d.vez)}`, 'pular', { k: d.k }, '')}</div>` : '');
    return cena(`<h1>Dê uma dica que fique no azul escuro</h1>${conta(d)}`, escala(d, h, { alvo: d.alvo, baixo: true }),
      `<form data-f="dica"><input id="dica-${h.esc(d.k)}" name="dica" maxlength="40" autocomplete="off" enterkeyhint="send" placeholder="Sua dica" aria-label="Sua dica" required><button class="go">Mandar a dica</button></form>${h.botao('Vou falar em voz alta', 'dica', { voz: true }, '')}${d.trocou ? '' : h.botao('Trocar de escala', 'trocar', {}, 'link')}`);
  },
  palpite(v, h) {
    V = v; H = h; const d = v.d, g = d.modo === 'juntos';
    // A base só chama liga() quando o HTML muda. As posições ficam fora do HTML e entram aqui, para não refazer botão e ponteiro a cada movimento.
    queueMicrotask(acerta); vigia();
    if (L.dedo && L.k === d.k && L.html) return L.html;
    const mexe = joga(v, h) && !d.ok.includes(v.eu), meu = dono(v, h);
    const o = { nivel: g || joga(v, h), mexe, alvo: undefined };
    const fazer = meu ? (g ? 'Eles estão procurando o ponto. Não entregue!' : 'Esperando os palpites. Não entregue!') : h.telao || h.assiste ? (g ? 'O grupo procura o ponto.' : 'Cada um marca no próprio celular.') : mexe ? (g ? 'Combinem e arrastem até o ponto da dica.' : 'Arraste até o ponto da dica.') : 'Palpite travado. Esperando os outros.';
    let resto = '';
    // Os outros estão procurando ao lado: o alvo fica atrás de um toque, e o mostrador só o desenha enquanto está aberto.
    if (meu) { const s = h.segredo('<b>O ponto está no azul escuro</b>', 'Ver o ponto de novo', 'alvo'); if (s.includes('aria-expanded="true"')) o.alvo = d.alvo; resto += s; }
    if (mexe) resto += g ? `<div class="pe"><button class="go" id="travar">Arraste para marcar</button><div class="pilha" id="confirma" hidden><p><b>Todo mundo concorda?</b></p><div class="seg"><button class="go" id="sim">Sim, travar</button><button id="nao">Ainda não</button></div></div></div>` : `<div class="pe"><button class="go" id="travar">Arraste para marcar</button></div>`;
    else if (joga(v, h) && !g) resto += `<div class="pe">${h.botao('Mudar meu palpite', 'destravar', {}, '')}</div>`;
    if (!g) resto += h.gente(d.quem, d.ok);
    const html = cena(`<h1>${meu && d.voz ? 'Fale a dica em voz alta' : dito(d, h)}</h1><p>${fazer}</p>`, escala(d, h, o), resto);
    if (L.k === d.k) L.html = html; return html;
  },
  revelacao(v, h) {
    const d = v.d, g = d.modo === 'juntos', { l, pd } = d.res, eu = l.find(x => x.id === v.eu), sem = l.filter(x => x.p === null);
    const fez = (quem, n) => n ? `${quem} fez ${h.plural(n, 'ponto', 'pontos')}` : `${quem} não pontuou`, autor = h.nome(d.vez);
    const t = g ? (sem.length ? 'Ninguém mexeu no ponteiro' : fez('O grupo', l[0].pts)) : dono(v, h) ? (pd ? `Sua dica rendeu ${h.plural(pd, 'ponto', 'pontos')}` : 'Sua dica não rendeu pontos') : joga(v, h) && eu ? (eu.p === null ? 'Você não marcou' : fez('Você', eu.pts)) : d.voz ? `Dica de ${autor}` : dito(d, h);
    return cena(`<h1>${t}</h1><p>${d.voz ? 'Dica falada em voz alta.' : `Dica de ${autor}${t === dito(d, h) ? '' : `: <b>“${h.esc(d.dica)}”</b>`}`}</p>${g ? `<p>Total: ${d.grupo} de ${d.max}.</p>` : dono(v, h) ? '' : `<p>${fez(autor, pd)} com a dica.</p>`}`,
      escala(d, h, { alvo: d.alvo, largo: true, marcas: etiquetas(l.filter(x => x.p !== null), v, h) }),
      `${!g && sem.length ? `<p class="sub">Sem palpite: ${sem.map(x => h.nome(x.id)).join(', ')}</p>` : ''}${h.telao || h.assiste ? '' : `<div class="pe">${h.botao(d.prox === null ? 'Ver o resultado' : `Próxima dica: ${h.nome(d.prox)}`, 'proxima')}</div>`}${g ? '' : `<div class="placar"><h2>Placar</h2>${h.ranking()}</div>`}`);
  },
  fim(v, h) {
    const d = v.d; if (d.modo !== 'juntos') {
      const l = v.jog.filter(j => !j.fora), top = Math.max(0, ...l.map(j => j.pontos)), g = l.filter(j => j.pontos === top).map(j => h.nome(j.id));
      return `${!top ? '<h1>Ninguém pontuou</h1>' : `<div class="venceu" style="--p:${h.cor(l.find(j => j.pontos === top).id)}"><h1>${g.length > 1 ? g.slice(0, -1).join(', ') + ' e ' + g.at(-1) + ' empataram' : g[0] + ' ganhou'}</h1><p>${h.plural(top, 'ponto', 'pontos')}</p></div>`}${h.ranking()}`;
    }
    const m = d.max ? d.grupo / d.max : 0;
    // O mostrador da partida: o ponteiro sobe até a parte dos pontos que o grupo fez.
    return cena(`<h1>${m >= .75 ? 'Vocês pensam igual.' : m >= .5 ? 'Vocês se entendem bem.' : m >= .25 ? 'Vocês se entendem, às vezes.' : 'Cada cabeça, uma estação.'}</h1><div class="total"><b>${d.grupo}</b><span>de ${d.max} pontos</span></div>`, `<div class="final">${escala({ escala: ['0', h.plural(d.max, 'ponto', 'pontos')], k: '' }, h, { nivel: true, ate: m * 100 })}</div>`);
  },
  liga(v, h, app, mudou) {
    clearTimeout(socorro); const emp = app.querySelector('#empacou');
    if (emp) socorro = setTimeout(() => { emp.hidden = false; }, Math.max(0, emp.dataset.pula - h.agora() + 150));
    if (v.tela === 'revelacao') {
      if (mudou) app.querySelector('.termo').classList.add('anima');
      // Nome comprido encolhe para caber ao lado da faixa.
      for (const t of app.querySelectorAll('.marca text')) { const w = t.getComputedTextLength(), cabe = h.telao ? 190 : 112; if (w > cabe) t.style.fontSize = parseFloat(getComputedStyle(t).fontSize) * cabe / w + 'px'; }
    }
    if (v.tela !== 'palpite') return;
    V = v; H = h; ligaDedo(); acerta();
    const svg = app.querySelector('.termo.mexe'); if (!svg) return;
    svg.addEventListener('pointerdown', e => {
      if (e.button || L.dedo && L.dedo.svg.isConnected) return;
      e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch {}
      const y = noSvg(svg, e), dif = y - Y(L.p); L.dedo = { id: e.pointerId, svg, dif: Math.abs(dif) < 30 ? dif : 0 }; poe(P(y - L.dedo.dif), jaVai());
    });
    let t; app.querySelector('.tecla').addEventListener('input', e => { poe(+e.target.value, junto()); if (!junto()) { clearTimeout(t); t = setTimeout(() => { if (!L.travando) manda(); }, 300); } });
    const em = (id, f) => document.getElementById(id)?.addEventListener('click', f);
    em('travar', () => { if (junto()) { L.conf = true; mostra(); } else trava(); }); em('sim', trava); em('nao', () => { L.conf = false; mostra(); });
  },
};
