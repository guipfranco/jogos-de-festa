// A mesma carinha, de 1 (quase nada) a 10 (exagero total). A cor esquenta, o olho arregala, a boca abre e, do 6 em diante, pega fogo.
export const CALOR = ['#ffedb3', '#ffe28a', '#ffd55f', '#ffc53d', '#ffb02b', '#ff9a24', '#ff8220', '#ff6b24', '#fb5130', '#f2383f'];
const T = '#1d0533', r = n => +n.toFixed(1);
// Cabelo em chamas: labaredas em volta da cabeça, todas puxadas para cima.
const ponto = (g, d, sobe = 0) => { const a = g * Math.PI / 180; return `${r(50 + Math.sin(a) * d)} ${r(50 - Math.cos(a) * d - sobe)}`; };
const fogo = (alto, n = 9) => { const p = 270 / n; let x = 'M' + ponto(-135, 32); for (let i = 0; i < n; i++) { const g = -135 + p * i, m = g + p / 2, h = alto * (i % 2 ? .72 : 1) * (1 - Math.abs(m) / 330); x += `Q${ponto(g - p * .1, 40 + h * .3)} ${ponto(m, 37 + h * .62, h * .5)}Q${ponto(m + p * .15, 37 + h * .2)} ${ponto(g + p, 36)}`; } return x + 'L50 50z'; };
// Só o desenho, sem o <svg>, para caber também na capa.
export function rosto(n) {
  const k = n - 4, R = 33 + n * .3; let x = '';
  if (n > 5) x += `<path d="${fogo(6 + (n - 5) * 4.5)}" fill="${n > 7 ? '#ffb01f' : '#ff5a24'}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>`;
  if (n > 7) x += `<path d="${fogo((n - 5) * 2)}" fill="#ffe96b"/>`;
  x += `<circle cx="50" cy="50" r="${r(R)}" fill="${CALOR[n - 1]}" stroke="${T}" stroke-width="3.500"/>`;
  if (n < 3) x += `<path d="M31 46h13M56 46h13" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`;
  else if (n < 5) x += [38, 62].map(c => `<circle cx="${c}" cy="45" r="${n + .5}" fill="${T}"/>`).join('');
  else { const o = 3.5 + (n - 4) * 1.55, cy = 43 - (n - 5) * .9;
    x += [[37, n > 8 ? 1.2 : 1], [63, n > 8 ? .85 : 1]].map(([c, m]) => `<circle cx="${c}" cy="${r(cy)}" r="${r(o * m)}" fill="#fff" stroke="${T}" stroke-width="3"/><circle cx="${c}" cy="${r(cy)}" r="${n > 8 ? 2.2 : 2.8}" fill="${T}"/>`).join('');
    if (n > 6) x += `<path d="M${25 - (n - 7)} ${r(cy - o - 1)}l14 -5M${75 + (n - 7)} ${r(cy - o - 1)}l-14 -5" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`; }
  if (n < 4) return x + `<path d="M${42 - n} 64q${8 + n} ${[0, 0, 5, 12][n]} ${16 + 2 * n} 0" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`;
  const y = r(61 - k * .75), w = r(9 + k * 2.3), h = r(8 + k * 4), boca = `M${r(50 - w)} ${y}Q50 ${y + 3} ${r(50 + w)} ${y}C${r(50 + w)} ${r(y + h * 1.3)} ${r(50 - w)} ${r(y + h * 1.3)} ${r(50 - w)} ${y}z`;
  x += `<path d="${boca}" fill="${T}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>`;
  if (n > 5) x += `<path d="M${r(50 - w * .8)} ${y + 1}Q50 ${y + 4} ${r(50 + w * .8)} ${y + 1}l-2 ${r(2 + k * .6)}Q50 ${r(y + 6 + k * .6)} ${r(52 - w * .8)} ${r(y + 3 + k * .6)}z" fill="#fff"/>`;
  return x + `<ellipse cx="50" cy="${r(y + h * .76)}" rx="${r(w * .5)}" ry="${r(h * .17)}" fill="#ff5d7a"/>`;
}
export const carinha = n => `<svg class="carinha" viewBox="0 0 100 100" aria-hidden="true">${rosto(n)}</svg>`;
