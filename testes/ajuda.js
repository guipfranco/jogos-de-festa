// Sala falsa para testar regras sem rede.
import { agir, entrar, novaSala, relogio, visao } from '../nucleo.js';
export function sala(jogo, n, cfg = {}) {
  const S = novaSala('ABCD', jogo); let t = 1e6;
  for (let i = 1; i <= n; i++) entrar(S, 'd' + i, 'Pessoa ' + i);
  Object.assign(S.cfg, cfg);
  const x = { S, faz: (i, a, m = {}) => agir(S, 'd' + i, { a, ...m }, t), ve: i => visao(S, i ? 'd' + i : null, t), passa: seg => { t += seg * 1000; relogio(S, t); }, zera: () => { if (S.fimEm) { t = S.fimEm; relogio(S, t); } }, get agora() { return t; } };
  return x;
}
