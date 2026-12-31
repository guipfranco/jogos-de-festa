// Estima se as missões são vencíveis: node jogos/fios/simula.mjs [partidas] [missões, ex.: 5,7]. O robô usa só a visao do próprio aparelho.
// Para cada fileira alheia, calcula a chance de cada posição ser cada número (sorteio sem reposição dos fios que ele não vê, em ordem crescente).
// Não lê intenção (por que alguém apontou ali), coisa que gente faz; e usa ferramentas de um jeito simples.
import { sala } from '../../testes/ajuda.js';
import { MISSOES } from '../../public/jogos/fios/missoes.js';
const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };

export function chances(d, eu) {
  // Tipos em ordem: números e, entre eles, os especiais anunciados.
  const tipos = []; for (let n = 1; n <= d.n; n++) { tipos.push({ v: n, q: 4 }); if (d.esp.a.includes(n)) tipos.push({ v: 'a', q: 1, s: n }); if (d.esp.d.includes(n)) tipos.push({ v: 'd', q: d.total.d / d.esp.d.length, s: n }); }
  const visto = {}; for (const l of d.linhas) for (const f of l.fios) if (Number.isInteger(f.v)) visto[f.v] = (visto[f.v] ?? 0) + 1;
  for (const t of tipos) if (Number.isInteger(t.v)) t.q -= visto[t.v] ?? 0;
  // Um especial visto entre dois números conhecidos: tira do bolo se o lugar for certo; senão, deixa (aproximação).
  const out = [];
  for (const l of d.linhas) {
    if (l.dono === eu && l.saiu === null) continue; const F = l.fios, N = F.length;
    const cabe = (i, t) => F[i].v !== null ? F[i].v === t.v : F[i].e === 'par' ? t.v % 2 === 0 : F[i].e === 'impar' ? t.v % 2 === 1 : true;
    // peso de pôr k fios do tipo t a partir de i; os já vistos não gastam do bolo.
    const peso = (i, k, t) => { let novos = 0; for (let x = i; x < i + k; x++) { if (!cabe(x, t)) return 0; if (F[x].v === null) novos++; } return t.q < 1 && t.q > 0 ? (novos ? (novos === 1 ? t.q : 0) : 1) : C(t.q, novos); };
    const max = t => Number.isInteger(t.v) ? 4 : 1, T = tipos.length, ida = [Array(N + 1).fill(0)], vinda = Array.from({ length: T + 1 }, () => Array(N + 1).fill(0)); ida[0][0] = 1; vinda[T][N] = 1;
    for (let t = 0; t < T; t++) { ida.push(Array(N + 1).fill(0)); for (let i = 0; i <= N; i++) if (ida[t][i]) for (let k = 0; k <= max(tipos[t]) && i + k <= N; k++) ida[t + 1][i + k] += ida[t][i] * peso(i, k, tipos[t]); }
    for (let t = T - 1; t >= 0; t--) for (let i = 0; i <= N; i++) for (let k = 0; k <= max(tipos[t]) && i + k <= N; k++) vinda[t][i] += peso(i, k, tipos[t]) * vinda[t + 1][i + k];
    const P = F.map(() => ({})), tot = vinda[0][0] || 1;
    for (let t = 0; t < T; t++) for (let i = 0; i < N; i++) if (ida[t][i]) for (let k = 1; k <= max(tipos[t]) && i + k <= N; k++) { const w = ida[t][i] * peso(i, k, tipos[t]) * vinda[t + 1][i + k] / tot; if (w) for (let x = i; x < i + k; x++) P[x][tipos[t].v] = (P[x][tipos[t].v] ?? 0) + w; }
    F.forEach((f, i) => { if (f.e !== 'ok') out.push({ f: l.f, i, P: f.v !== null ? { [f.v]: 1 } : P[i], sei: f.v !== null }); });
  }
  return out;
}
const medo = 3; // quanto pesa o risco de apagão contra o acerto
export function joga(x, k, usa = true) {
  const d = x.ve(k).d, eu = d.vez, tem = id => usa && d.ferr.some(f => f.id === id && f.e === 'pronta');
  if (d.so.length) return x.faz(k, 'sozinho', { v: d.so[0] });
  if (tem('disjuntor') && d.erros) return x.faz(k, 'ferramenta', { id: 'disjuntor' });
  const c = chances(d, eu), nota = (o, v) => (o.P[v] ?? 0) - medo * (o.P.d ?? 0) * (d.fita ? 0 : 1);
  const op = c.filter(o => !o.sei).flatMap(o => d.pode.map(v => ({ o, v, p: o.P[v] ?? 0, q: nota(o, v) }))).filter(z => z.p > 0).sort((a, b) => b.q - a.q);
  const sei = c.find(o => o.sei && d.pode.some(v => o.P[v]));
  if (sei) return x.faz(k, 'ligar', { f: sei.f, i: [sei.i], v: d.pode.find(v => sei.P[v]) });
  const b = op[0];
  if (b.p < .7) {
    if (tem('fita') && !d.fita) return x.faz(k, 'ferramenta', { id: 'fita' });
    if (tem('lanterna')) { const v = d.linhas.filter(l => l.dono === eu && l.saiu === null).flatMap(l => l.fios).find(f => !f.e && f.v !== 'd')?.v; if (v !== undefined) return x.faz(k, 'ferramenta', { id: 'lanterna', v }); }
    for (const [com, n] of [['extensao', 3], ['benjamim', 2]]) {
      if (com === 'extensao' ? !tem(com) : !usa || !d.ferr.length || d.benj.includes(eu)) continue;
      const g = op.filter(z => z.v === b.v && z.o.f === b.o.f).slice(0, n); if (g.length === n) return x.faz(k, 'ligar', { f: b.o.f, i: g.map(z => z.o.i), v: b.v, com });
    }
  }
  x.faz(k, 'ligar', { f: b.o.f, i: [b.o.i], v: b.v });
}
export function partida(n, missao) {
  const x = sala('fios', n, { missao }); x.faz(1, 'comecar');
  // Pista: o número de que tem mais fios nas pontas ajuda pouco; escolhe o do meio da fileira.
  if (MISSOES[missao].semPista) x.faz(1, 'valendo'); else for (let k = 1; k <= n; k++) { const e = x.ve(k).d.escolhe; x.faz(k, 'pista', { v: e[e.length >> 1] }); }
  for (let i = 0; x.S.tela === 'vez' && i < 400; i++) joga(x, x.S.jog.findIndex(j => j.id === x.S.d.vez) + 1);
  return x.S.d;
}
if (process.argv[1]?.endsWith('simula.mjs')) {
  const q = +process.argv[2] || 200;
  for (const m of process.argv[3]?.split(',') ?? Object.keys(MISSOES)) console.log(`missão ${m}: ` + [2, 3, 4, 5].map(n => { let g = 0, e = 0, t = 0; for (let i = 0; i < q; i++) { const d = partida(n, +m); g += d.res === 'luz'; e += d.porque === 'desencapado'; t += d.turno; } return `${n}p ${Math.round(100 * g / q)}% (curto ${Math.round(100 * e / q)}%, ${Math.round(t / q)} vezes)`; }).join('  '));
}
