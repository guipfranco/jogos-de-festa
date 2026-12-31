// Desenho a dedo, para qualquer jogo da casa. Sem dependência; o servidor usa valida() e compacta(), o navegador usa tudo.
//
// O desenho é um quadrado de LADO x LADO em papel branco: uma lista de traços [cor, espessura, x, y, dx, dy, dx, dy, ...], só inteiros.
// cor é a posição em CORES (BORRACHA é a borracha); espessura é 0, 1 ou 2; depois do primeiro ponto, cada par é a distância do ponto anterior.
//
//   const ed = editor(elemento, { chave, mudou })   monta a folha e as ferramentas dentro do elemento
//     chave: guarda o desenho em sessionStorage e o recupera ao montar de novo; use uma por folha
//     mudou(vazio): chamada a cada traço, desfazer etc.
//     ed.ler()       o desenho, com o traço em andamento, já em até MAX caracteres de JSON
//     ed.carregar(d) troca o desenho      ed.vazio   se não há nada      ed.fim()   solta os eventos (o guardado fica)
//     Se a página for refeita, ponha o mesmo elemento de volta: nada se perde, nem o traço debaixo do dedo.
//   esquece(chave)                 apaga o guardado
//   svg(d, titulo)                 HTML do desenho parado, que estica até a largura do lugar
//   anima(svgNoDocumento, { desde })   redesenha traço a traço em 1 a 2 s; `desde` em ms continua do meio. Respeita prefers-reduced-motion
//   valida(d)                      confere o que veio da rede: devolve uma cópia limpa ou null
//   compacta(d, max)               simplifica até caber em max caracteres
export const LADO = 600, MAX = 7000, BORRACHA = 8;
export const CORES = [['#1b1c20', 'Preto'], ['#d62828', 'Vermelho'], ['#f3801e', 'Laranja'], ['#f7c600', 'Amarelo'], ['#2b9348', 'Verde'], ['#1f6fd6', 'Azul'], ['#7a4a21', 'Marrom'], ['#f28fb8', 'Rosa']];
const FINO = [6, 14, 32], APAGA = [20, 44, 90], TRACOS = 1500, PONTOS = 4000;
const cor = t => t[0] === BORRACHA ? '#fff' : CORES[t[0]][0], largura = t => (t[0] === BORRACHA ? APAGA : FINO)[t[1]];
const tam = d => JSON.stringify(d).length;

export function valida(d) {
  if (!Array.isArray(d) || !d.length || d.length > TRACOS) return null;
  let total = 0; const r = [];
  for (const t of d) {
    if (!Array.isArray(t) || t.length < 4 || t.length % 2 || (total += t.length / 2 - 1) > PONTOS || !t.every(Number.isInteger)) return null;
    if (t[0] < 0 || t[0] > BORRACHA || t[1] < 0 || t[1] > 2) return null;
    let x = 0, y = 0; for (let i = 2; i < t.length; i += 2) { x += t[i]; y += t[i + 1]; if (x < 0 || y < 0 || x > LADO || y > LADO) return null; }
    r.push([...t]);
  }
  return tam(r) <= MAX ? r : null;
}
// Do formato para pontos [x, y] e de volta.
const abre = t => { const p = []; let x = 0, y = 0; for (let i = 2; i < t.length; i += 2) p.push([x += t[i], y += t[i + 1]]); return p; };
function fecha(c, e, p) {
  const t = [c, e]; let x = 0, y = 0;
  p.forEach(([a, b], i) => { a = Math.round(a); b = Math.round(b); if (i && a === x && b === y) return; t.push(a - x, b - y); x = a; y = b; });
  return t;
}
// Tira os pontos que quase não mudam a linha (Douglas-Peucker).
function simplifica(p, tol) {
  if (p.length < 3) return p;
  const fica = new Set([0, p.length - 1]), fila = [[0, p.length - 1]];
  while (fila.length) {
    const [a, b] = fila.pop(), [ax, ay] = p[a], ux = p[b][0] - ax, uy = p[b][1] - ay, q = ux * ux + uy * uy; let pior = tol, k = 0;
    for (let i = a + 1; i < b; i++) {
      const vx = p[i][0] - ax, vy = p[i][1] - ay, s = q ? Math.max(0, Math.min(1, (vx * ux + vy * uy) / q)) : 0, dist = Math.hypot(vx - s * ux, vy - s * uy);
      if (dist > pior) { pior = dist; k = i; }
    }
    if (k) { fica.add(k); fila.push([a, k], [k, b]); }
  }
  return p.filter((_, i) => fica.has(i));
}
export function compacta(d, max = MAX) {
  let r = d; if (tam(r) <= max) return r;
  const l = d.map(t => [t, abre(t)]);
  for (const tol of [1.5, 2, 2.6, 3.4, 4.5, 6, 8, 11, 16, 24]) { r = l.map(([t, p]) => fecha(t[0], t[1], simplifica(p, tol))); if (tam(r) <= max) return r; }
  // Só com centenas de pinguinhos: saem os menores.
  const peso = t => { let s = largura(t); for (let i = 4; i < t.length; i += 2) s += Math.hypot(t[i], t[i + 1]); return s; };
  const ordem = r.map((t, i) => [i, peso(t), tam(t) + 1]).sort((a, b) => a[1] - b[1]), fora = new Set(); let sobra = tam(r) - max;
  for (const [i, , n] of ordem.slice(0, -1)) { if (sobra <= 0) break; fora.add(i); sobra -= n; }
  r = r.filter((_, i) => !fora.has(i)); if (tam(r) <= max) return r;
  // Um rabisco só, enorme: fica com pontos espaçados.
  const [c, e, ...resto] = r[0], p = abre([c, e, ...resto]), cada = Math.ceil(p.length / ((max - 20) / 10)); return [fecha(c, e, p.filter((_, i) => i % cada === 0))];
}
// Curva que passa pelos pontos. Canto fechado continua canto, e reta comprida não embarriga.
function caminho(p) {
  const n = p.length, f = v => Math.round(v * 10) / 10; let s = `M${f(p[0][0])} ${f(p[0][1])}`; if (n === 1) return s + 'h.01';
  const seg = []; for (let i = 1; i < n; i++) { const x = p[i][0] - p[i - 1][0], y = p[i][1] - p[i - 1][1], l = Math.hypot(x, y) || 1; seg.push([x / l, y / l, l]); }
  const tg = i => { const a = seg[i - 1], b = seg[i]; if (!a || !b || a[0] * b[0] + a[1] * b[1] < .5) return null; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l, Math.min(a[2], b[2]) / 3]; };
  for (let i = 1; i < n; i++) {
    const [ax, ay] = p[i - 1], [bx, by] = p[i], a = tg(i - 1), b = tg(i);
    s += a || b ? `C${f(ax + (a ? a[0] * a[2] : 0))} ${f(ay + (a ? a[1] * a[2] : 0))} ${f(bx - (b ? b[0] * b[2] : 0))} ${f(by - (b ? b[1] * b[2] : 0))} ${f(bx)} ${f(by)}` : `L${f(bx)} ${f(by)}`;
  }
  return s;
}
export const svg = (d, titulo = 'Desenho') => `<svg class="desenho" viewBox="0 0 ${LADO} ${LADO}" role="img" aria-label="${String(titulo).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)}" style="background:#fff" fill="none" stroke-linecap="round" stroke-linejoin="round">${d.map(t => `<path d="${caminho(abre(t))}" stroke="${cor(t)}" stroke-width="${largura(t)}"/>`).join('')}</svg>`;

export function anima(el, { desde = 0 } = {}) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const l = [...el.querySelectorAll('path')].map(n => ({ n, l: n.getTotalLength() })); if (!l.length) return;
  // Cada traço leva um tempo pelo comprimento, mais um pouco pela mudança de lugar.
  let soma = 0; for (const x of l) { x.de = soma; soma += x.l + 40; x.ate = soma; }
  const dura = Math.min(2000, 1000 + soma / 8), t0 = performance.now() - desde;
  const quadro = () => {
    const k = (performance.now() - t0) / dura * soma, fim = k >= soma;
    for (const x of l) {
      if (fim || k >= x.ate) { if (x.fez !== 2) { x.fez = 2; x.n.style.cssText = ''; } }
      else if (k <= x.de) { if (!x.fez) { x.fez = 1; x.n.style.visibility = 'hidden'; } }
      else x.n.style.cssText = `stroke-dasharray:${x.l + 1} ${x.l + 200};stroke-dashoffset:${(x.l + 1) * (1 - (k - x.de) / (x.ate - x.de))}`;
    }
    if (!fim && el.isConnected) requestAnimationFrame(quadro);
  };
  quadro();
}

const guardado = k => 'desenho:' + k;
export function esquece(k) { try { sessionStorage.removeItem(guardado(k)); } catch {} }
const icone = p => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = { borracha: '<path d="M8 20h12M4.6 14.6 14 5.2a2 2 0 0 1 2.8 0l3 3a2 2 0 0 1 0 2.8L11 19.8H8.4l-3.8-3.8a1 1 0 0 1 0-1.4ZM9.5 9.7l5.8 5.8"/>', desfazer: '<path d="M8 5 4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11H9"/>', refazer: '<path d="m16 5 4 4-4 4M20 9H10a5.5 5.5 0 0 0 0 11h5"/>', limpar: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10.5 11v5M13.5 11v5"/>' };
const ESTILO = `.ed{display:grid;gap:6px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.ed canvas{display:block;width:100%;aspect-ratio:1;background:#fff;border-radius:6px;touch-action:none;cursor:crosshair}
.ed-l{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;min-height:46px}
.ed-l button{display:grid;place-items:center;min-height:46px;padding:0;border:0;border-radius:10px;background:none;color:#1b1c20}
.ed-l button[aria-pressed=true]{background:#dfe3e8;color:#1b1c20}.ed-l button:disabled{opacity:.28}
.ed-l i{display:block;border-radius:50%;background:currentColor}
.ed-c i{width:30px;height:30px;background:var(--c);box-shadow:0 0 0 1px #0003}.ed-c button[aria-pressed=true]{background:none}.ed-c button[aria-pressed=true] i{box-shadow:0 0 0 3px #fff,0 0 0 6px #1b1c20}
.ed-s{grid-template-columns:1fr auto auto;align-items:center;gap:8px;padding:0 8px}.ed-s button{padding:0 16px;border:2px solid #1b1c20;font-weight:700}.ed-s .ed-sim{background:#b3261e;border-color:#b3261e;color:#fff}`;

export function editor(el, { chave, mudou } = {}) {
  if (!document.getElementById('ed-estilo')) { const s = document.createElement('style'); s.id = 'ed-estilo'; s.textContent = ESTILO; document.head.append(s); }
  // t: traços; r: desfeitos; lixo: o que o "limpar" levou, para o desfazer trazer de volta.
  let t = [], r = [], lixo = null, c = 0, e = 1, atual = null, caneta = 0;
  try { const g = JSON.parse(sessionStorage.getItem(guardado(chave))); if (g) { t = Array.isArray(g.t) && g.t.length ? valida(compacta(g.t)) ?? [] : []; c = CORES[g.c] || g.c === BORRACHA ? g.c : 0; e = [0, 1, 2].includes(g.e) ? g.e : 1; } } catch {}
  let ultima = c === BORRACHA ? 0 : c;
  el.innerHTML = `<div class="ed"><canvas role="img" aria-label="Folha para desenhar com o dedo"></canvas>
<div class="ed-l ed-c">${CORES.map(([h, n], i) => `<button type="button" data-cor="${i}" style="--c:${h}" aria-label="${n}"><i></i></button>`).join('')}</div>
<div class="ed-l ed-f">${[8, 15, 25].map((p, i) => `<button type="button" data-esp="${i}" aria-label="Traço ${['fino', 'médio', 'grosso'][i]}"><i style="width:${p}px;height:${p}px"></i></button>`).join('')}${Object.entries({ borracha: 'Borracha', desfazer: 'Desfazer', refazer: 'Refazer', limpar: 'Limpar tudo' }).map(([k, n]) => `<button type="button" data-f="${k}" aria-label="${n}">${icone(I[k])}</button>`).join('')}</div>
<div class="ed-l ed-s" hidden><b>Apagar tudo?</b><button type="button" class="ed-sim" data-f="sim">Apagar</button><button type="button" data-f="nao">Não</button></div></div>`;
  const q = s => el.querySelector(s), cv = q('canvas'), g = cv.getContext('2d'), solta = new AbortController(), op = { signal: solta.signal };
  const risca = (tr, p) => { g.strokeStyle = cor(tr); g.lineWidth = largura(tr); g.stroke(new Path2D(caminho(p))); };
  function pinta() {
    const k = cv.width / LADO; g.setTransform(k, 0, 0, k, 0, 0); g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#fff'; g.fillRect(0, 0, LADO, LADO);
    for (const x of t) risca(x, abre(x)); if (atual) { risca(atual.t, atual.p); }
  }
  function guarda() { if (chave != null) try { sessionStorage.setItem(guardado(chave), JSON.stringify({ t: api.ler(), c, e })); } catch {} }
  function mostra() {
    for (const b of el.querySelectorAll('[data-cor]')) b.setAttribute('aria-pressed', +b.dataset.cor === c);
    for (const b of el.querySelectorAll('[data-esp]')) b.setAttribute('aria-pressed', +b.dataset.esp === e);
    q('[data-f=borracha]').setAttribute('aria-pressed', c === BORRACHA);
    q('[data-f=desfazer]').disabled = !t.length && !lixo; q('[data-f=refazer]').disabled = !r.length; q('[data-f=limpar]').disabled = !t.length;
  }
  const mudei = () => { mostra(); guarda(); mudou?.(api.vazio); };
  const pergunta = sim => { q('.ed-f').hidden = sim; q('.ed-s').hidden = !sim; };
  // Tira o tremido e o excesso de pontos. O que aparece depois de levantar o dedo é o que vai ser mandado.
  const longe = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 12;
  const acaba = a => fecha(a.t[0], a.t[1], simplifica(a.p.map((p, i, l) => i && i < l.length - 1 && !longe(p, l[i - 1]) && !longe(p, l[i + 1]) ? [(l[i - 1][0] + 2 * p[0] + l[i + 1][0]) / 4, (l[i - 1][1] + 2 * p[1] + l[i + 1][1]) / 4] : p), 1.1));
  const onde = ev => { const b = cv.getBoundingClientRect(), f = v => Math.min(LADO, Math.max(0, v * LADO / b.width)); return [f(ev.clientX - b.left), f(ev.clientY - b.top)]; };
  const meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // Risca só o pedaço novo, sem repintar a folha.
  function anda(ev) {
    const p = onde(ev), l = atual.p, u = l.at(-1); if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 1.5) return;
    l.push(p); const n = l.length, a = n > 2 ? meio(l[n - 3], u) : u, b = meio(u, p);
    g.strokeStyle = cor(atual.t); g.lineWidth = largura(atual.t); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...u, ...b); g.stroke();
  }
  function larga() { if (!atual) return; t.push(acaba(atual)); atual = null; r = []; lixo = null; pinta(); mudei(); }
  cv.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    // Um dedo por vez. Palma (toque largo) não conta, nem dedo logo depois da caneta.
    if (ev.button || atual || ev.pointerType === 'touch' && (Math.max(ev.width, ev.height) > 90 || Date.now() - caneta < 1500)) return;
    if (ev.pointerType === 'pen') caneta = Date.now();
    pergunta(false); atual = { id: ev.pointerId, t: [c, e], p: [onde(ev)] }; try { cv.setPointerCapture(ev.pointerId); } catch {}
    risca(atual.t, atual.p);
  }, op);
  // Na janela, para o traço continuar mesmo se a página for refeita debaixo do dedo.
  addEventListener('pointermove', ev => { if (atual?.id !== ev.pointerId || !cv.isConnected) return; if (ev.pointerType === 'pen') caneta = Date.now(); const l = ev.getCoalescedEvents?.() ?? []; for (const x of l.length ? l : [ev]) anda(x); }, op);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, ev => { if (atual?.id === ev.pointerId) larga(); }, op);
  addEventListener('pagehide', guarda, op); document.addEventListener('visibilitychange', () => { if (document.hidden) guarda(); }, op);
  // No iPhone, sem isto a página ainda rola, dá zoom ou abre a lupa.
  for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu']) cv.addEventListener(n, ev => ev.preventDefault(), { ...op, passive: false });
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || !el.contains(b) || atual) return; const { cor: nova, esp, f } = b.dataset;
    if (nova) c = ultima = +nova; else if (esp) e = +esp;
    else if (f === 'borracha') c = c === BORRACHA ? ultima : BORRACHA;
    else if (f === 'desfazer') { if (t.length) r.push(t.pop()); else if (lixo) { t = lixo; lixo = null; } }
    else if (f === 'refazer') { if (r.length) t.push(r.pop()); }
    else if (f === 'limpar') return pergunta(true); else if (f === 'nao') return pergunta(false);
    else if (f === 'sim') { lixo = t; t = []; r = []; pergunta(false); }
    pinta(); mudei();
  }, op);
  const ro = new ResizeObserver(() => { const w = Math.round(cv.clientWidth * Math.min(3, devicePixelRatio || 1)); if (w && w !== cv.width) { cv.width = cv.height = w; pinta(); } }); ro.observe(cv);
  const api = {
    ler: () => compacta(atual ? [...t, acaba(atual)] : [...t]),
    carregar(d) { t = valida(d) ?? []; r = []; lixo = atual = null; pinta(); mudei(); },
    // Só borracha em folha branca também é nada.
    get vazio() { return !t.some(x => x[0] !== BORRACHA) && !(atual && atual.t[0] !== BORRACHA); },
    fim() { solta.abort(); ro.disconnect(); },
  };
  pinta(); mostra(); return api;
}
