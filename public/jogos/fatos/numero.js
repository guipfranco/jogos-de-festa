// Ler e escrever os números, igual no servidor e no celular. p: { um, varios, min, max, dec }
// Devolve { v } ou { erro }. Aceita 1500, 1.500, 1,5 e 1.5 (teclado de celular em inglês não tem vírgula).
export function le(t, p) {
  t = typeof t === 'string' ? t.replace(/\s/g, '').replace(/^R\$/i, '') : '';
  if (!t) return { erro: 'Escreva um número.' };
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replaceAll('.', '');
  t = t.replace(',', '.'); if (!/^\d{1,9}(\.\d{1,6})?$/.test(t)) return { erro: 'Escreva só o número.' };
  const v = Number(t), c = 10 ** p.dec;
  if (Math.abs(v * c - Math.round(v * c)) > 1e-6) return { erro: p.dec ? `Use até ${p.dec === 1 ? 'uma casa' : p.dec + ' casas'} depois da vírgula.` : 'Aqui vai um número inteiro.' };
  if (v > p.max) return { erro: `O máximo aqui é ${numero(p.max)}.` };
  if (v < p.min) return { erro: `O mínimo aqui é ${numero(p.min)}.` };
  return { v: Math.round(v * c) / c };
}
export const numero = v => { const [a, b] = String(v).split('.'); return a.replace(/\B(?=(\d{3})+$)/g, '.') + (b ? ',' + b : ''); };
export const escreve = (v, p) => p.um === 'R$' ? 'R$ ' + (p.dec && v % 1 ? numero(v.toFixed(2)) : numero(v)) : numero(v) + (p.um ? ' ' + (v < 2 && v > 0 ? p.um : p.varios) : '');
