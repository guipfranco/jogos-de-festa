// Robôs que jogam gritando, para calibrar a dificuldade. Uso: node jogos/spaceteam/simula.mjs [partidas]
// Cada robô lê a própria ordem, grita, e quem tem o controle põe o pedido na fila e atende um de cada vez. Com muita gente gritando, às vezes ninguém ouve e é preciso repetir.
import { sala } from '../../testes/ajuda.js';
// Segundos para ler e gritar, para achar e mexer, e a chance de não ser ouvido por pessoa a mais na sala.
export const GENTE = { lenta: [2.4, 2.9, .035], media: [1.7, 2.1, .025], rapida: [1.2, 1.5, .015] };
const sorte = x => x * (.7 + Math.random() * .8);
export function partida(n, jeito, cfg = {}, confere) {
  const [le, mexe, surdo] = GENTE[jeito], x = sala('spaceteam', n, cfg), S = x.S, ouvi = {}, fila = {}, livre = {}, t0 = x.agora; let tela = '', em = 0, k = 0, imprevistos = 0;
  x.faz(1, 'comecar'); const faz = (i, a, m) => { try { x.faz(i, a, m); } catch (e) { if (e.name !== 'Error' || e.cod !== 'passou') throw e; } };
  for (let passo = 0; S.tela !== 'fim'; passo++) {
    if (passo > 40000) throw Error('partida sem fim'); x.passa(.1); const s = (x.agora - t0) / 1000, d = S.d;
    if (S.tela !== tela) { if (S.tela === 'susto') imprevistos++; tela = S.tela; em = s; for (let i = 1; i <= n; i++) { fila[i] = []; livre[i] = s + .3; if (tela !== 'voo') ouvi[i] = null; } if (tela === 'voo') for (let i = 1; i <= n; i++) ouvi[i] = null; }
    confere?.(x);
    if (S.tela === 'preparar') { if (s - em > (d.n === 1 ? 12 : 6)) for (let i = 1; i <= n; i++) if (S.tela === 'preparar') faz(i, 'pronto'); }
    else if (S.tela === 'susto') {
      const q = d.susto; k = q.k;
      if (q.o === 'segura' && s - em > 5) { const bom = Math.random() < (jeito === 'lenta' ? .75 : .9); for (let i = 1; i <= n && S.tela === 'susto'; i++) if (bom || i > 1) faz(i, 'agarra', { k }); if (!bom) em = s - 2; }
      if (q.o === 'fila' && s - em > 3 + q.ok.length * (mexe * .6)) { const [i] = Object.entries(q.num).filter(([i]) => !q.ok.includes(+i)).sort((a, b) => a[1] - b[1])[0]; faz(+i, 'agarra', { k }); }
      if (q.o === 'calado' && s - em > 1.5 && Math.random() < .002) faz(1, 'agarra', { k });
    } else for (let i = 1; i <= n && S.tela === 'voo'; i++) {
      const o = d.ord[i], rui = d.ruim[i] ? 1.5 : 1;
      if (ouvi[i]?.k !== o.k) ouvi[i] = { k: o.k, em: s + sorte(le) * rui };
      if (s >= ouvi[i].em && !ouvi[i].foi) {
        // Ninguém ouviu: grita de novo.
        if (Math.random() < surdo * (n - 1)) ouvi[i].em = s + sorte(1.8);
        else { ouvi[i].foi = true; const dono = +Object.entries(d.pain).find(([, l]) => l.some(c => c.i === o.c))[0], c = d.pain[dono].find(c => c.i === o.c); fila[dono].push({ i: o.c, v: o.v, k: o.k, dura: sorte(mexe) + (c.q === 'm' ? .8 : 0) + (d.po[dono] ? .8 : 0) }); }
      }
      const f = fila[i][0]; if (f && f.ini == null) f.ini = Math.max(s, livre[i]);
      if (f && s >= f.ini + f.dura) { fila[i].shift(); livre[i] = s; const c = d.pain[i].find(c => c.i === f.i); if (c && Object.values(d.ord).some(o => o.k === f.k)) faz(i, 'mexer', { i: f.i, v: f.v }); }
    }
  }
  return { trecho: S.d.n, venceu: S.d.venceu, min: (x.agora - t0) / 60000, saude: S.d.saude, imprevistos };
}
if (process.argv[1] === import.meta.filename) {
  const N = +process.argv[2] || 60, m = (l, f) => l.reduce((s, x) => s + f(x), 0) / l.length;
  for (const dificuldade of ['calma', 'normal', 'doida']) for (const n of [2, 4, 8]) console.log(dificuldade.padEnd(7), n, Object.keys(GENTE).map(j => { const l = Array.from({ length: N }, () => partida(n, j, { dificuldade, trechos: 8 })); return `${j}: chega ${Math.round(m(l, x => x.venceu) * 100)}%, trecho ${m(l, x => x.trecho).toFixed(1)}, ${m(l, x => x.min).toFixed(1)} min`; }).join(' | '));
}
