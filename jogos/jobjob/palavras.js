// Transforma uma frase em recortes: cada palavra sem a pontuação das pontas, com acento, hífen e apóstrofo no lugar.
const PONTA = /^[^\p{L}\p{N}\p{Extended_Pictographic}$@#+]+|[^\p{L}\p{N}\p{Extended_Pictographic}\p{EMod}\u200d\ufe0f%ªº°$+]+$/gu;
const minuscula = p => p[0].toLocaleLowerCase('pt-BR') + p.slice(1);
export function palavras(frase) {
  let t = String(frase).normalize('NFC');
  // Tudo em maiúscula é gente gritando, não nome próprio.
  if (t.length > 3 && /\p{L}{2}/u.test(t) && t === t.toLocaleUpperCase('pt-BR')) t = t.toLocaleLowerCase('pt-BR');
  t = t.replace(/(\p{Extended_Pictographic}[\p{Extended_Pictographic}\p{EMod}\u200d\ufe0f]*)/gu, ' $1 ')
    .replace(/["“”«»()[\]{}<>*_~|\\]/g, ' ').replace(/\s[-–—]+\s|[–—]/g, ' ').replace(/\/(?=\p{L})/gu, ' ')
    // "sim,claro" são duas; "3,50" e "10:30" são uma.
    .replace(/([,;:.!?…])(?=\p{L})/gu, '$1 ');
  const r = []; let comeco = true;
  for (const bruto of t.split(/\s+/)) {
    const p = bruto.replace(PONTA, '');
    if (p) {
      // A maiúscula de começo de frase cai; sigla (RH, SUS) e nome no meio da frase ficam.
      const sigla = p.length > 1 && /\p{L}/u.test(p) && p === p.toLocaleUpperCase('pt-BR');
      r.push(comeco && !sigla ? minuscula(p) : p);
    }
    if (p || /[.!?…]/.test(bruto)) comeco = /[.!?…]["”)]*$/.test(bruto);
  }
  return r;
}
// Sempre à mão, sem limite de uso. A ordem é a de uso, para o polegar achar logo.
export const LIGACAO = ['e', 'de', 'o', 'a', 'que', 'não', 'com', 'para', 'em', 'um', 'uma', 'eu', 'é', 'meu', 'minha', 'do', 'da', 'no', 'na', 'sem', 'mas', 'porque', 'muito', 'mais', 'os', 'as', 'se', 'já', 'por', 'como', 'sou', 'tenho', 'foi', 'seu', 'sua', 'todo', ',', '!', '?', '.'];
export const PONTO = /^[,.!?]$/;
const DE_LIGACAO = new Set(LIGACAO), MIUDAS = new Set(['ao', 'à', 'dos', 'das', 'nos', 'nas', 'pra', 'pro', 'ou', 'me']);
export const forte = p => { const m = p.toLowerCase(); return !DE_LIGACAO.has(m) && !MIUDAS.has(m); };
// Junta os recortes numa frase para ler em voz alta.
export function junta(l) {
  const t = l.reduce((s, p) => s + (s && !PONTO.test(p) ? ' ' : '') + p, '');
  return t && t[0].toLocaleUpperCase('pt-BR') + t.slice(1);
}
