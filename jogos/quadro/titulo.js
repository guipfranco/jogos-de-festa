// Como um título aparece na lista e quando dois títulos são o mesmo.
import { normal, texto } from '../../nucleo.js';
import { FINAIS, PACOTES } from './conteudo.js';

// "A pé", "a cavalo": aqui o "a" não é artigo.
const ARTIGO = /^(?:(?:uma?|uns|umas|os?|as)\s+|a\s+(?!(?:pé|pe|cavalo|mão|mao|dois|sós|sos)(?:\s|$)))(?=\S)/i;
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Quem digita com pressa esquece o acento, e a frase do jogo nunca esquece: o acento também denunciaria. Só palavras sem outra leitura.
const COMUNS = 'não você água café avião fogão balão coração cão pão mão irmão leão caminhão macarrão televisão feijão violão chão mamãe família polícia médico relógio óculos música fantástico último açúcar jacaré picolé chulé bebê robô vovô vovó bêbado árvore pássaro máquina ônibus lâmpada sanduíche hambúrguer está são três mês pé pés só céu chapéu xixi cocô fantasma vulcão dragão tubarão camarão lampião extraterrestre alienígena múmia ninguém alguém também príncipe esquimó sofá pajé tatuí esdrúxulo'.split(' ');
const ACENTO = (() => {
  const l = [...Object.values(PACOTES).flat().flatMap(i => [i.frase, i.casa]), ...FINAIS, ...COMUNS].join(' ').toLowerCase().split(/[\s-]+/), m = new Map();
  for (const p of l) { const s = semAcento(p); if (!m.has(s)) m.set(s, p); else if (m.get(s) !== p) m.set(s, s); }
  // Avó ou avô, está ou esta: não dá para saber.
  for (const s of ['avo', 'avos', 'esta', 'e', 'a', 'as', 'sabia', 'pais']) m.set(s, s);
  return m;
})();

// Todas as opções saem com a mesma cara: sem artigo no começo, sem pontuação nem emoji, minúsculas depois da primeira letra.
export function mostra(t) {
  let s = texto(t, 120).normalize('NFC').toLowerCase().replace(/[’`´]/g, "'").replace(/[^\p{L}\p{N}\s'-]+/gu, ' ').replace(/(?<![\p{L}\p{N}])['-]+|['-]+(?![\p{L}\p{N}])/gu, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(ARTIGO, '').replace(/[^\s-]+/g, p => ACENTO.get(p) ?? p);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const LIGA = new Set('o a os as um uma uns umas de do da dos das no na nos nas em num numa nuns numas com e para pra pro pras pros por pelo pela ao aos'.split(' '));
const NUM = { 1: 'um', 2: 'dois', 3: 'tres', 4: 'quatro', 5: 'cinco', 6: 'seis', 7: 'sete', 8: 'oito', 9: 'nove', 10: 'dez' };
// Como a palavra soa, no singular: "sebolas" e "cebola" ficam iguais.
function som(p) {
  p = normal(p); p = NUM[p] ?? p;
  if (p.length > 3) p = p.replace(/(?:oes|aes|aos)$/, 'ao').replace(/ns$/, 'm').replace(/([aeou])is$/, '$1l').replace(/([rz])es$/, '$1').replace(/s$/, '');
  return p.replace(/ch/g, 'x').replace(/sc(?=[ei])/g, 's').replace(/ss|z/g, 's').replace(/c(?=[ei])/g, 's').replace(/qu(?=[ei])/g, 'k').replace(/[cq]/g, 'k').replace(/gu(?=[ei])/g, 'g#').replace(/g(?=[ei])/g, 'j').replace(/#/g, '')
    .replace(/(^|[^nlk])h/g, '$1').replace(/y/g, 'i').replace(/w/g, 'v').replace(/m(?![aeiou])/g, 'n').replace(/l$/, 'u').replace(/(.)\1+/g, '$1');
}
const palavras = t => { const l = mostra(t).split(/[\s-]+/).filter(Boolean), c = l.filter(p => !LIGA.has(normal(p))); return (c.length ? c : l).map(som).filter(Boolean); };
const TECLAS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const vizinhas = (a, b) => { const pos = c => { const y = TECLAS.findIndex(l => l.includes(c)); return y < 0 ? null : [y, TECLAS[y].indexOf(c) + y * .4]; }, p = pos(a), q = pos(b); return !!p && !!q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.3; };
// Um escorregão do dedo em palavra comprida. Trocar uma letra por outra longe no teclado é outra palavra (gatinha e galinha).
function escorregou(a, b) {
  if (a === b) return true; if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  if (a.length < b.length) [a, b] = [b, a];
  let i = 0; while (i < b.length && a[i] === b[i]) i++;
  if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
  if (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return true;
  if (a.slice(i + 1) !== b.slice(i + 1)) return false;
  // No fim da palavra, "o" e "a" mudam o sentido (barata, barato).
  return i < a.length - 1 && (['ei', 'ie', 'ou', 'uo'].includes(a[i] + b[i]) || a.length > 5 && vizinhas(a[i], b[i]));
}
// Dois títulos são o mesmo se só mudam artigo e ligação, acento, plural, grafia que soa igual ou um escorregão por palavra.
export function mesmo(a, b) {
  const x = palavras(a), y = palavras(b); if (!x.length || !y.length) return false;
  return x.join('') === y.join('') || x.length === y.length && x.every((p, i) => escorregou(p, y[i]));
}
export const temPalavra = t => /\p{L}{2}/u.test(mostra(t));
