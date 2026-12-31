// Comparação de respostas, usada pelo servidor (que decide) e pelo celular (que avisa da repetida).
export const MAX = 24;
export const LINHAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];
// Cópia de normal() do nucleo.js, que o navegador não carrega. O teste confere que as duas dão o mesmo.
export const normal = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
// A grafia sem ligar para maiúscula nem pontuação, mas com o acento: é por ela que dá para separar um grupo.
export const grafia = t => String(t).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
// Palavras em que o acento muda o sentido. Sem acento nenhum, "avo" vale por "avô", e a sala separa se não for.
const chave = p => { const g = grafia(p); return /^(bis|tatar)?avós?$|^(vo)?vós?$/.test(g) ? normal(p).replace(/o(s?)$/, 'oh$1') : { cocô: 'cocoh', cocôs: 'cocohs', país: 'paish', países: 'paishs' }[g] ?? normal(p); };
const MIUDAS = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da', 'dos', 'das', 'no', 'na', 'nos', 'nas', 'em', 'meu', 'minha', 'meus', 'minhas']);
const troca = (s, fim, por) => s.endsWith(fim) ? por.map(p => s.slice(0, -fim.length) + p) : [];
const plurais = s => [s + 's', ...(s === 'mao' ? [] : troca(s, 'ao', ['oes', 'aes'])), ...troca(s, 'm', ['ns']), ...(s === 'mal' ? [] : troca(s, 'l', ['is'])), ...troca(s, 'il', ['is', 'eis']), ...(/[rzsn]$/.test(s) ? [s + 'es'] : [])];
const palavra = (a, b) => a === b || plurais(a).includes(b) || plurais(b).includes(a);
// Sem artigo nem preposição, a não ser que só haja isso.
const pedacos = t => { const p = String(t).split(/[\s-]+/).map(chave).filter(Boolean), g = p.filter(x => !MIUDAS.has(x)); return g.length ? g : p; };
// Mesma resposta, sem ligar para acento, maiúscula, hífen, artigo nem singular e plural.
export function iguais(a, b) {
  const x = pedacos(a), y = pedacos(b); if (!x.length || !y.length) return false;
  return palavra(x.join(''), y.join('')) || x.length === y.length && x.every((p, i) => palavra(p, y[i]));
}
