// Abre a sala de verdade em vários celulares e no telão, para fotografar as telas. Um navegador por vez no PC: quem chega espera.
import { chromium } from 'playwright-core'; import { mkdir, open, rm, readFile, stat } from 'node:fs/promises'; import { freemem } from 'node:os'; import path from 'node:path';
import { servidor } from '../local.js';
const TRAVA = path.join(import.meta.dirname, '..', '.navegador.lock'), dorme = ms => new Promise(r => setTimeout(r, ms));
const vive = pid => { try { process.kill(pid, 0); return true; } catch { return false; } };
async function trava() {
  for (let i = 0; i < 45; i++) {
    if (freemem() > 2.6e9) try { const f = await open(TRAVA, 'wx'); await f.write(String(process.pid)); await f.close(); return; } catch (e) { if (e.code !== 'EEXIST') throw e; const pid = +await readFile(TRAVA, 'utf8').catch(() => 0) || 0, velha = await stat(TRAVA).then(s => Date.now() - s.mtimeMs > 10e3, () => false); if (pid ? !vive(pid) : velha) await rm(TRAVA, { force: true }); }
    await dorme(2000);
  }
  throw Error('Navegador ocupado por outro jogo, ou menos de 2,6 GB livres, por 90 s. Faça outra coisa e tente de novo.');
}
// await comSala('impostor', ['Ana', 'Beto', 'Caio'], async ({ p, telao, foto, toca, erros }) => { ... })
export async function comSala(jogo, nomes, f, { largura = 390, altura = 780 } = {}) {
  await trava(); let b, srv;
  try {
    srv = await servidor(0); const base = 'http://localhost:' + srv.address().port, erros = [];
    b = await chromium.launch({ channel: 'msedge', headless: true });
    const abre = async (url, w, a, eu) => { const c = await b.newContext({ viewport: { width: w, height: a } }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => erros.push(eu + ': ' + e.message)); p.on('console', m => m.type() === 'error' && !(/400/.test(m.text()) && /\/acao$/.test(m.location().url)) && erros.push(eu + ': ' + m.text())); await p.goto(url); return p; };
    const p = []; p[0] = await abre(`${base}/?jogo=${jogo}`, largura, altura, nomes[0]); await p[0].fill('#nome', nomes[0]); await p[0].click('#cria button'); await p[0].waitForURL(/\/s\//);
    const sala = p[0].url(); for (const n of nomes.slice(1)) { const q = await abre(sala, largura, altura, n); await q.fill('#nome', n); await q.click('#entra button'); await q.waitForSelector('.gente'); p.push(q); }
    const telao = await abre(sala + '?telao', 1280, 720, 'telão'); const dir = path.join(import.meta.dirname, '..', 'fotos', jogo); await mkdir(dir, { recursive: true });
    await f({ p, telao, base, sala, erros, dorme, foto: (q, nome) => q.screenshot({ path: path.join(dir, nome + '.png') }), // Encerrar e Tirar perguntam antes: já responde que sim.
      toca: async (q, texto) => { await q.getByRole('button', { name: texto }).first().click(); if (/^(Encerrar|Tirar)/.test(texto)) { const c = q.locator('#dlg[open] [data-certo]'); if (await c.count()) await c.click(); } } });
    if (erros.length) throw Error('Erros no navegador:\n' + erros.join('\n'));
  } finally { await b?.close().catch(() => {}); srv?.closeAllConnections(); srv?.close(); await rm(TRAVA, { force: true }); }
}
