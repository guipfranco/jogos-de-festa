// A camiseta de verdade: pano, desenho estampado e frase. O servidor usa só PANOS.length.
import { svg } from '../rabisco/desenho.js';
// troca: tinta que sumiria naquele pano vira outra. A borracha do desenho pinta da cor do pano.
export const PANOS = [
  { nome: 'Branca', pano: '#f7f3e8', letra: '#1b1c20', troca: {} },
  { nome: 'Preta', pano: '#25202f', letra: '#fff6e0', troca: { '#1b1c20': '#fff6e0', '#7a4a21': '#d39a5c', '#1f6fd6': '#5aa2ff', '#d62828': '#ff5050', '#2b9348': '#45c268' } },
  { nome: 'Cinza', pano: '#bcc0c9', letra: '#1b1c20', troca: {} },
  { nome: 'Azul-marinho', pano: '#1f3a78', letra: '#fff6e0', troca: { '#1b1c20': '#fff6e0', '#7a4a21': '#d39a5c', '#1f6fd6': '#7dbcff', '#d62828': '#ff6b6b', '#2b9348': '#55cf78' } },
  { nome: 'Verde-água', pano: '#8fdcc8', letra: '#1b1c20', troca: {} },
  { nome: 'Amarela', pano: '#ffd95a', letra: '#1b1c20', troca: { '#f7c600': '#ffffff', '#f3801e': '#d95a00' } },
  { nome: 'Rosa', pano: '#ffb3cf', letra: '#1b1c20', troca: { '#f28fb8': '#d93a78' } },
];
const CORPO = 'M140 20 66 46C46 53 38 62 30 82L5 150l62 27 19-28v232c70 12 158 12 228 0V149l19 28 62-27-25-68c-8-20-16-29-36-36L260 20c-10 26-32 36-60 36s-50-10-60-36Z';
const tecido = `<svg class="tecido" viewBox="0 0 400 400" aria-hidden="true"><path d="${CORPO}" fill="var(--pano)" stroke="#0d0a14" stroke-width="7" stroke-linejoin="round"/><path d="M128 25c12 32 38 47 72 47s60-15 72-47" fill="none" stroke="#0d0a14" stroke-width="4"/><g fill="none" stroke="#0d0a14" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"><path d="M86 149c2-24 0-40-8-54M314 149c-2-24 0-40 8-54M17 143l58 25M383 143l-58 25M88 372c70 11 154 11 224 0"/><path d="M100 300c6 24 6 40 2 58M300 296c-7 26-6 42-2 60M98 200c4 12 5 22 4 32"/></g></svg>`;
const tamanho = t => t.length <= 12 ? 'g' : t.length <= 24 ? 'm' : 'p';
export function camiseta(h, { x, t, c }, extra = '') {
  const p = PANOS[c] ?? PANOS[0];
  const des = x ? svg(x, 'Desenho da camiseta').replace('style="background:#fff" ', '').replace(/stroke="(#[0-9a-f]+)"/g, (s, cor) => `stroke="${cor === '#fff' ? p.pano : p.troca[cor] ?? cor}"`) : '';
  return `<div class="camiseta ${extra}" style="--pano:${p.pano};--letra:${p.letra}">${tecido}<div class="estampa">${des}</div><p class="dizer ${tamanho(t)}"><span>${h.esc(t)}</span></p></div>`;
}
