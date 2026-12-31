import { comSala } from './navegador.mjs';
import assert from 'node:assert/strict';
// Mesa mínima (3) com a contagem de verdade, depois mesa cheia (10) com 7 pessoas pela API.
await comSala('finge', ['Ana', 'Beto', 'Maria Aparecida'], async ({ p, telao, base, sala, foto, toca, dorme }) => {
  const f = async (q, nome) => { const [a, b] = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); assert.ok(a <= b, nome + ' rola de lado'); await foto(q, nome); };
  const tela = (t, l = [...p, telao]) => Promise.all(l.map(q => q.waitForSelector(`[data-tela=${t}]`, { timeout: 25000 })));
  const cod = sala.slice(-4), api = async (cam, m) => { const r = await fetch(`${base}/api/salas/${cod}/${cam}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) }), j = await r.json(); assert.ok(r.ok, j.erro); return j; };
  const gente = []; for (const q of p) gente.push(await q.evaluate(k => localStorage.getItem(k), 'sala-' + cod));
  const faz = (i, a, m) => api('acao', { token: gente[i], a, ...m }), seguir = () => faz(0, 'seguir');
  // Conta as vibrações, sem depender do aparelho.
  for (const q of p) await q.evaluate(() => { window.vib = []; navigator.vibrate = x => { vib.push([x, Math.round(performance.timeOrigin + performance.now())]); return true; }; });
  await p[0].screenshot({ path: 'fotos/finge/01-lobby.png', fullPage: true }); await toca(p[0], 'começar'); await tela('roda'); await f(p[1], '02-roda'); await f(telao, '03-roda-telao');
  await toca(p[1], 'Estamos prontos'); await tela('ler'); await f(p[0], '04-ler-fechada'); await f(telao, '05-ler-telao');
  const le = async () => { let quem = -1; for (const [i, q] of p.entries()) { await q.click('#carta'); const t = await q.locator('.segredo').textContent(); if (t.startsWith('Só você')) quem = i; } return quem; };
  let mau = await le(); assert.ok(mau >= 0); const bom = (mau + 1) % 3;
  const [ca, cb] = await Promise.all([mau, bom].map(i => p[i].evaluate(() => { const c = document.querySelector('#carta'), s = getComputedStyle(c.querySelector('.segredo')), r = c.getBoundingClientRect(); return [r.width, r.height, r.top, s.color, s.fontSize, getComputedStyle(c).backgroundColor]; }))); assert.deepEqual(ca, cb);
  await f(p[mau], '06-ler-finge'); await f(p[bom], '07-ler-ordem');
  await tela('agir'); assert.equal(await p[bom].locator('.segredo').textContent(), '', 'a carta fecha ao mudar de etapa'); await f(p[mau], '08-conta'); await f(telao, '09-conta-telao');
  await Promise.all([...p, telao].map(q => q.waitForSelector('.valendo .ja'))); await f(p[mau], '10-ja-finge'); await f(p[bom], '11-ja-outro'); await f(telao, '12-ja-telao');
  const jas = await Promise.all(p.map(q => q.evaluate(() => vib.find(x => x[0] === 500)?.[1]))); assert.ok(jas.every(Boolean)); const dif = Math.max(...jas) - Math.min(...jas); console.log('diferença do “já” entre celulares:', dif, 'ms'); assert.ok(dif < 150);
  assert.deepEqual(await p[mau].evaluate(() => vib.map(x => x[0])), await p[bom].evaluate(() => vib.map(x => x[0])));
  await tela('votar'); assert.ok(!await p[0].evaluate(() => document.querySelector('main').matches('.valendo[data-tela=agir]'))); await f(p[bom], '13-votar'); await f(telao, '14-votar-telao');
  const vota = async (i, nome) => { await p[i].locator('.escolhas label', { hasText: nome }).click(); await toca(p[i], 'Votar'); }, nomes = ['Ana', 'Beto', 'Maria Aparecida'];
  await vota(bom, nomes[mau]); await p[bom].getByText('foi enviado').waitFor(); await f(p[bom], '15-votou'); const ter = 3 - mau - bom; await vota(ter, nomes[bom]); await vota(mau, nomes[ter]);
  await tela('resultado'); await f(p[bom], '16-erraram'); await f(telao, '17-erraram-telao'); await toca(p[ter], 'Próxima ordem'); await tela('ler'); await f(p[ter], '18-segunda'); assert.equal(await le(), mau);
  // Pausa no meio da contagem e volta.
  await seguir(); await tela('agir'); await faz(0, 'pausar'); await tela('pausa'); await dorme(1500); await faz(0, 'retomar'); await tela('agir'); await seguir(); await tela('votar');
  for (const i of [bom, ter]) await vota(i, nomes[mau]); await vota(mau, nomes[bom]);
  await tela('resultado'); await f(p[bom], '19-pegaram'); await f(telao, '20-pegaram-telao');

  await faz(0, 'lobby'); await tela('lobby'); for (const n of ['Francisco', 'Guilhermina', 'Luiz Fernando', 'Tia Conceição', 'Bia', 'João Pedro', 'Wanderleia Maria']) gente.push((await api('entrar', { nome: n })).token);
  await faz(0, 'comecar'); await tela('roda'); await f(p[1], '21-cheia-roda'); await seguir(); await tela('ler');
  for (const q of [...p, telao]) await q.setViewportSize(q === telao ? { width: 1280, height: 720 } : { width: 360, height: 640 });
  mau = await le(); await f(p[mau < 0 ? 0 : mau], '22-cheia-ler'); await seguir(); await tela('agir'); await p[1].click('#carta'); await f(p[1], '23-cheia-conta-aberta'); await seguir(); await tela('votar'); await f(p[1], '24-cheia-votar'); await f(telao, '25-cheia-votar-telao');
  const ids = await p[1].locator('.escolhas input').evaluateAll(l => l.map(i => +i.value)), todos = [...ids, 2].sort((a, b) => a - b);
  for (let i = 0; i < 10; i++) await faz(i, 'votar', { em: todos[(i + 1 + i % 3) % 10] === todos[i] ? todos[(i + 1) % 10] : todos[(i + 1 + i % 3) % 10] }); await tela('resultado'); await f(p[1], '26-cheia-ninguem'); await f(telao, '27-cheia-ninguem-telao');
  for (let k = 0; k < 7; k++) await seguir(); await tela('votar'); for (let i = 0; i < 10; i++) await faz(i, 'votar', { em: todos[(i + 1 + i % 3) % 10] === todos[i] ? todos[(i + 1) % 10] : todos[(i + 1 + i % 3) % 10] }); await tela('resultado'); await p[1].screenshot({ path: 'fotos/finge/28-cheia-escapou.png', fullPage: true }); await f(telao, '29-cheia-escapou-telao');
}, { largura: 360, altura: 640 });
console.log('ok');
