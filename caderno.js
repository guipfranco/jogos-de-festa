// O caderno local: mesmas anotações da Cloudflare, guardadas por id para repetir sem duplicar.
import fs from 'node:fs';
export function criaCaderno() {
  const tudo = { partida: new Map(), nota: new Map(), recado: new Map() }; let onde = null;
  const poe = l => { for (const { t, ...x } of l) tudo[t]?.set(x.id, x); };
  const ler = () => ({ partidas: [...tudo.partida.values()], notas: [...tudo.nota.values()], recados: [...tudo.recado.values()] });
  return {
    ler,
    guardar(l) { poe(l); if (onde) fs.writeFileSync(onde, JSON.stringify(ler())); },
    arquivo(f) { onde = f; if (!fs.existsSync(f)) return; const x = JSON.parse(fs.readFileSync(f, 'utf8')); for (const [t, k] of [['partida', 'partidas'], ['nota', 'notas'], ['recado', 'recados']]) poe(x[k].map(y => ({ t, ...y }))); },
  };
}
