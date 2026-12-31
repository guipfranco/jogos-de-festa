// Cada um por si: quem está com o dedo na tela quando o tempo acaba leva a posição que está vendo, parado ou mexendo.
import assert from 'node:assert/strict'; import { comSala } from './navegador.mjs';
await comSala('termometro', ['Ana', 'Beto', 'Caio'], async ({ p, toca, dorme }) => {
  await toca(p[0], 'Cada um por si'); await toca(p[0], '30 s'); await toca(p[0], 'começar'); await p[2].waitForSelector('#app[data-tela=dica]');
  let v; for (const q of p) if (await q.locator('[data-f=dica]').count()) v = q; const [a, b] = p.filter(q => q !== v);
  await v.fill('[name=dica]', 'Morno'); await toca(v, 'Mandar'); await b.waitForSelector('#app[data-tela=palpite]');
  const caixa = async q => { const c = await q.locator('.termo').boundingBox(); return [c.x + c.width / 2, k => c.y + c.height * k]; }, [xa, ya] = await caixa(a), [xb, yb] = await caixa(b);
  const nivel = q => q.locator('.tecla').inputValue().then(Number);
  await a.mouse.move(xa, ya(.7)); await a.mouse.down(); await a.mouse.move(xa, ya(.3), { steps: 5 }); await b.mouse.move(xb, yb(.3)); await b.mouse.down();
  let fim = [0, 0]; for (let i = 0; i < 400 && await a.locator('#app[data-tela=palpite]').count(); i++) { await b.mouse.move(xb, yb(.3 + .4 * Math.min(1, i / 60))); try { fim = [await nivel(a), await nivel(b)]; } catch { break; } await dorme(100); }
  await b.waitForSelector('#app[data-tela=revelacao]'); for (const q of [a, b]) assert.ok(!await q.getByText('Você não marcou').count(), 'perdeu o palpite'); assert.equal(await a.getByText('Sem palpite').count(), 0); assert.ok(Math.abs(fim[0] - fim[1]) > 10);
}, { largura: 390, altura: 780 });
console.log('ok');
