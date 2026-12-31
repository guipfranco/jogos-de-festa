// O que a sala (servidor) e a versão de um celular só têm em comum. Sem estado: quem chama passa o embaralhador `mix`.
import { CATEGORIAS, PARES } from './palavras.js';
export { PARES };
export const LISTA = Object.entries(CATEGORIAS).flatMap(([c, l]) => l.map(p => ({ c, p })));
// O sorteado vira a palavra da mesa (`certa`) e, no modo da parecida, a que o impostor recebe (`outra`).
export function carta(item, mix) { if (item.p) return { c: item.c, certa: item.p, outra: null, perto: [] }; const [certa, outra] = mix([item.a, item.b]); return { c: item.c, certa, outra, perto: item.perto }; }
// Oito opções da mesma categoria, uma delas a certa. A que o impostor recebeu não entra: ele já sabe que não é.
export function oito({ c, certa, outra, perto }, mix) { const ja = [certa, ...perto]; return mix([...ja, ...mix(CATEGORIAS[c].filter(p => p !== outra && !ja.includes(p))).slice(0, 8 - ja.length)]); }
// Pontos da rodada. votos: { quem: emQuem }, vazio quando a mesa acusou apontando.
export function ganhos({ gente, impostores, pego, acertou, votos = {} }) {
  const g = {};
  for (const id of gente) { const imp = impostores.includes(id); g[id] = imp ? (!pego ? 2 : acertou ? 1 : 0) : (pego && !acertou ? 1 : 0) + (impostores.includes(votos[id]) ? 1 : 0); }
  return g;
}
