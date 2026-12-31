// Baixa do Google Fonts a letra de um jogo (só o alfabeto latino, com acentos) e guarda no repositório: na festa nada depende de outro site.
// Uso: node ferramentas/fonte.mjs <destino.woff2> "Família" [peso ou faixa, ex.: 700 ou 400..800]
import { writeFile } from 'node:fs/promises';
const [, , destino, familia, peso] = process.argv, UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' };
if (!destino || !familia) throw Error('Uso: node ferramentas/fonte.mjs <destino.woff2> "Família" [peso]');
const r = await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(familia).replace(/%20/g, '+')}${peso ? ':wght@' + peso : ''}`, { headers: UA }); if (!r.ok) throw Error('Família ou peso não existe: ' + r.status);
const css = await r.text(), bloco = css.split('@font-face').slice(1).find(b => /U\+0000-00FF/.test(b)) ?? css, url = bloco.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/)[1];
const b = Buffer.from(await (await fetch(url)).arrayBuffer()); if (b.subarray(0, 4).toString() !== 'wOF2') throw Error('Não veio woff2'); await writeFile(destino, b); console.log(destino, (b.length / 1024).toFixed(1) + ' KB');
