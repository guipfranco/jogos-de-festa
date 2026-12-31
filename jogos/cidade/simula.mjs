// Mede a chance de cada lado jogando pelas regras de verdade. Uso: node jogos/cidade/simula.mjs [partidas]
// Dois jeitos de roda: "acaso" (ninguém deduz nada) e "conversa" (a cidade acerta um pouco mais que o acaso e o detetive conta o que achou).
import { sala } from '../../testes/ajuda.js'; import { mix } from '../../nucleo.js';
const N = +process.argv[2] || 600, um = l => mix(l)[0], sorte = p => Math.random() < p;
const FARO = 1.5; // Peso de um assassino, contra 1 de um inocente, na desconfiança de cada cidadão.
const SEGUE = .7; // Chance de cada um acreditar no detetive que se revela.
function joga(n, k, conversa) {
  const x = sala('cidade', n, { assassinos: k }), S = x.S; x.faz(1, 'comecar'); const d = S.d; let sabido = null, seg = 0, dias = 0;
  const P = id => d.papeis[id], vivos = () => S.jog.map(j => j.id).filter(i => !d.mortos.some(m => m.id === i)), dev = {};
  const mau = id => P(id) === 'assassino', det = +Object.keys(d.papeis).find(i => P(i) === 'detetive');
  const desconfia = (id, l) => { l = l.filter(q => q !== id); if (!conversa) return um(l); const c = l.flatMap(q => Array(mau(q) ? FARO * 10 : 10).fill(q)); return um(c); };
  for (const i of vivos()) x.faz(i, 'vi'); seg += 40;
  while (S.tela !== 'fim') {
    const v = vivos();
    if (S.tela === 'noite') {
      const alvo = sabido && v.includes(det) ? det : um(v.filter(i => !mau(i)));
      for (const i of v) {
        const p = P(i); let q = mau(i) ? alvo : um(v.filter(z => z !== i));
        if (p === 'anjo') { const l = v.filter(z => z !== d.protegeu); q = sabido && l.includes(det) && sorte(.6) ? det : um(l); }
        if (p === 'detetive') { const l = v.filter(z => z !== i && !d.cad[i].some(c => c.q === z)); if (l.length) q = um(l); }
        x.faz(i, 'toca', { quem: q });
      }
      x.zera(); x.zera(); seg += 35;
    } else if (S.tela === 'manha') { x.faz(1, 'adiante'); seg += 15; }
    else if (S.tela === 'conversa') { dias++; seg += (S.fimEm - x.agora) / 1000; x.zera(); }
    else if (S.tela === 'voto') {
      const acha = v.includes(det) && d.cad[det].find(c => c.r && v.includes(c.q))?.q; if (conversa && acha) sabido = acha;
      const l = d.entre ?? v, inocentes = l.filter(i => !mau(i)), bando = um(inocentes.length ? inocentes : l);
      for (const i of v) {
        let q = mau(i) ? bando : desconfia(i, l);
        if (acha && l.includes(acha) && !mau(i) && (i === det || conversa && sorte(SEGUE))) q = acha;
        if (q === i || q === undefined) q = um(l.filter(z => z !== i)); x.faz(i, 'votar', { quem: q, turno: d.turno });
      }
      seg += 25;
    } else { x.faz(1, 'adiante'); seg += 20; }
  }
  return [d.vence === 0, seg / 60, dias];
}
console.log('pessoas | assassinos | cidade vence: acaso | cidade vence: conversa | minutos (média / 90%) | dias');
for (let n = 5; n <= 16; n++) for (let k = 1; k <= Math.min(4, Math.floor((n - 1) / 2)); k++) {
  if (process.argv[3] !== 'tudo' && k !== (await import('./regras.js')).quantos(n)) continue;
  const r = [false, true].map(c => Array.from({ length: N }, () => joga(n, k, c))), pc = l => Math.round(l.filter(z => z[0]).length / N * 100) + '%', m = r[1].map(z => z[1]).sort((a, b) => a - b), med = l => l.reduce((a, b) => a + b, 0) / l.length;
  console.log([n, k, pc(r[0]), pc(r[1]), `${med(m).toFixed(1)} / ${m[Math.floor(N * .9)].toFixed(1)}`, med(r[1].map(z => z[2])).toFixed(1)].join(' | '));
}
