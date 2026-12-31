// O que a sala (servidor) e a versão de um celular só têm em comum. Sem estado: quem chama passa o embaralhador `mix`.
import { PACOTES } from './palavras.js';
// Listas por pacote, para o sorteio. Cada item leva o pacote (`pac`) de onde veio.
const porPacote = f => Object.fromEntries(Object.entries(PACOTES).map(([pac, x]) => [pac, f(x).map(i => ({ ...i, pac }))]));
export const LISTAS = porPacote(x => Object.entries(x.cat).flatMap(([c, l]) => l.map(p => ({ c, p }))));
export const PARES = porPacote(x => x.pares);
// O sorteado vira a palavra da mesa (`certa`) e, no modo da parecida, a que o impostor recebe (`outra`).
export function carta(item, mix) { const { c, pac } = item; if (item.p) return { c, pac, certa: item.p, outra: null, perto: [] }; const [certa, outra] = mix([item.a, item.b]); return { c, pac, certa, outra, perto: item.perto }; }
// n opções da mesma categoria, uma delas a certa. A que o impostor recebeu não entra: ele já sabe que não é.
// Com mais de um pacote ligado, as opções se dividem por igual entre eles: senão, o pacote mais numeroso entregaria a resposta.
export function opcoes({ c, certa, outra, perto, pac = 'geral' }, mix, ligados = ['geral'], n = 8) {
  const ja = [certa, ...perto], ids = [...new Set([pac, ...ligados])], conta = Object.fromEntries(ids.map(id => [id, id === pac ? 1 : 0]));
  const de = id => mix((PACOTES[id]?.cat[c] ?? []).filter(p => p !== outra && !ja.includes(p))), pilhas = Object.fromEntries(ids.map(id => [id, de(id)]));
  const resto = perto.length ? mix(Object.values(pilhas).flat()) : [];
  for (let com; !perto.length && (com = ids.filter(id => pilhas[id].length)).length;) { const id = mix(com).sort((a, b) => conta[a] - conta[b])[0]; conta[id]++; resto.push(pilhas[id].pop()); }
  return mix([...new Set([...ja, ...resto, ...de('geral')])].slice(0, n));
}
export const oito = (carta, mix, ligados) => opcoes(carta, mix, ligados);
// Pontos da rodada. votos: { quem: emQuem }, vazio quando a mesa acusou apontando.
export function ganhos({ gente, impostores, pego, acertou, votos = {} }) {
  const g = {};
  for (const id of gente) { const imp = impostores.includes(id); g[id] = imp ? (!pego ? 2 : acertou ? 1 : 0) : (pego && !acertou ? 1 : 0) + (impostores.includes(votos[id]) ? 1 : 0); }
  return g;
}
