// Cada um por si: quem está com o dedo na tela quando o tempo acaba leva a posição que está vendo, parado ou mexendo.
import assert from 'node:assert/strict'; import { comSala } from './navegador.mjs';
await comSala('termometro', ['Ana', 'Beto', 'Caio'], async ({ p, toca, dorme }) => {
  await toca(p[0], 'Cada um por si'); await toca(p[0], '30 s'); await toca(p[0], 'começar'); await Promise.all(p.map(q => q.waitForSelector('#app[data-tela=dica] .termo')));
  let v; for (const q of p) if (await q.locator('[data-f=dica]').count()) v = q; const [a, b] = p.filter(q => q !== v);
  await toca(v, 'Girar'); await v.fill('[name=dica]', 'Morno'); await toca(v, 'Mandar'); await b.waitForSelector('#app[data-tela=palpite]');
  const caixa = async q => { const b = await q.locator('.termo').boundingBox(), s = b.width / 400; return k => { const a = Math.PI * (1 - k / 100); return [b.x + s * (200 + 140 * Math.cos(a)), b.y + s * (200 - 140 * Math.sin(a))]; }; }, ca = await caixa(a), cb = await caixa(b);
  const nivel = q => q.locator('.tecla').inputValue().then(Number);
  await a.mouse.move(...ca(30)); await a.mouse.down(); await a.mouse.move(...ca(70), { steps: 5 }); await b.mouse.move(...cb(70)); await b.mouse.down();
  let fim = [0, 0]; for (let i = 0; i < 400 && await a.locator('#app[data-tela=palpite]').count(); i++) { await b.mouse.move(...cb(70 - 40 * Math.min(1, i / 60))); try { fim = [await nivel(a), await nivel(b)]; } catch { break; } await dorme(100); }
  await b.waitForSelector('#app[data-tela=revelacao]'); for (const q of [a, b]) assert.ok(!await q.getByText('Você não marcou').count(), 'perdeu o palpite'); assert.equal(await a.getByText('Sem palpite').count(), 0); assert.ok(Math.abs(fim[0] - fim[1]) > 10);
}, { largura: 390, altura: 780 });
console.log('ok');
