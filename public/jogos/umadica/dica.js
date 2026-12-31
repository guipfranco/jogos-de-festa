// Regras da dica, usadas pelo servidor (que decide) e pelo celular (que avisa enquanto a pessoa digita).
export const MAX = 20;
// Cópia de normal() do nucleo.js, que o navegador não carrega. O teste confere que as duas dão o mesmo.
export const normal = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const troca = (s, fim, por) => s.endsWith(fim) ? por.map(p => s.slice(0, -fim.length) + p) : [];
const plurais = s => [s + 's', ...(s === 'mao' ? [] : troca(s, 'ao', ['oes', 'aes'])), ...troca(s, 'm', ['ns']), ...troca(s, 'l', ['is']), ...troca(s, 'il', ['is', 'eis']), ...(/[rzsn]$/.test(s) ? [s + 'es'] : [])];
// Mesma palavra, sem ligar para acento, maiúscula, hífen nem singular e plural.
export function iguais(a, b) { a = normal(a); b = normal(b); return !!a && !!b && (a === b || plurais(a).includes(b) || plurais(b).includes(a)); }
// Devolve a frase para a pessoa, ou null se a dica serve.
export function problema(dica, palavra) {
  if (!normal(dica)) return 'Escreva uma dica.';
  if (/\s/.test(dica)) return 'Uma palavra só. Hífen vale.';
  if (dica.length > MAX) return `Até ${MAX} letras.`;
  if (!/^[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*$/u.test(dica)) return 'Só letras, números e hífen.';
  if (normal(dica).includes(normal(palavra)) || iguais(dica, palavra)) return 'A dica não pode ter a própria palavra.';
  if (palavra.split(/[\s-]+/).some(p => p.length > 2 && iguais(p, dica))) return 'Isso é um pedaço da palavra. Escolha outra dica.';
  return null;
}
