// O que é um grupo e quem vence quem. Usado pelas regras e pelas telas. Uma bandeirinha é [lado de cima, lado de baixo]; vale o de cima.
export function grupo(l) {
  if (!l.length) return null;
  const v = l.map(c => c[0]), passo = v.length > 1 ? v[1] - v[0] : 0;
  if (Math.abs(passo) > 1 || v.some((x, i) => i && x - v[i - 1] !== passo)) return null;
  return { n: v.length, igual: !passo, min: Math.min(...v) };
}
// Mais bandeirinhas; depois iguais sobre sequência; depois a menor delas mais alta. Empate não vence.
export const vence = (a, b) => !!a && (!b || (a.n !== b.n ? a.n > b.n : a.igual !== b.igual ? a.igual : a.min > b.min));
// Todos os trechos [de, ate] da mão que vencem a mesa.
export function jogadas(mao, mesa) {
  const alvo = grupo(mesa), r = [];
  for (let de = 0; de < mao.length; de++) for (let ate = de; ate < mao.length; ate++) { const g = grupo(mao.slice(de, ate + 1)); if (!g) break; if (vence(g, alvo)) r.push([de, ate]); }
  return r;
}
export const encaixa = (mao, carta, vao) => [...mao.slice(0, vao), carta, ...mao.slice(vao)];
export const vira = c => [c[1], c[0]];
export const diz = l => { const g = grupo(l); return g.n === 1 ? `o ${g.min}` : `${g.n} ${g.igual ? 'iguais' : 'em sequência'}`; };
export function precisa(mesa) {
  const g = grupo(mesa); if (!g) return 'Mesa vazia: qualquer grupo serve.';
  const mais = `com ${g.n + 1} ou mais`;
  if (g.n === 1) return g.min === 10 ? 'Vence com um grupo de 2 ou mais.' : `Vence com ${g.min === 9 ? 'o 10' : `${g.min + 1} para cima`} ou com um grupo de 2 ou mais.`;
  if (g.igual) return g.min === 10 ? `Vence ${mais}.` : `Vence com ${g.n} iguais acima de ${g.min} ou ${mais}.`;
  return `Vence com ${g.n} iguais, ${g.min + g.n > 10 ? '' : `${g.n} em sequência a partir do ${g.min + 1} `}ou ${mais}.`.replace(', ou', ' ou');
}
