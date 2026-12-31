import { comSala } from './navegador.mjs';
import assert from 'node:assert/strict';
// Nada rola de lado, nem em 360 px.
const cabe = async (q, onde) => { const v = q.viewportSize(); for (const w of v.width < 500 ? [360, v.width] : [v.width]) { await q.setViewportSize({ ...v, width: w }); const [a, b] = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); assert.ok(a <= b, `${onde} rola de lado em ${w}`); } const sobra = await q.evaluate(() => document.querySelector('.telao') ? document.documentElement.scrollHeight - innerHeight : 0); assert.ok(sobra <= 2, `${onde} passa da altura da TV: ${sobra}`); };
await comSala('impostor', ['Ana', 'Beto', 'Maria Aparecida', 'Zé'], async ({ p, telao, base, sala, erros, foto, toca }) => {
  const f = async (q, nome) => { await cabe(q, nome); await foto(q, nome); }, tela = (t, l = [...p, telao]) => Promise.all(l.map(q => q.waitForSelector(`[data-tela=${t}]`)));
  await toca(p[0], '5'); await p[0].locator('[aria-pressed=true]', { hasText: '5' }).waitFor(); await toca(p[0], '3'); await f(p[0], '01-lobby'); await toca(p[0], 'começar'); await tela('ver');
  await f(p[0], '02-ver-fechada'); let imp = -1;
  for (const [i, q] of p.entries()) { await q.click('#carta'); if (await q.locator('.segredo > b').textContent() === 'Impostor') imp = i; }
  assert.ok(imp >= 0); const bom = p.findIndex((_, i) => i !== imp);
  const alt = await Promise.all([imp, bom].map(i => p[i].locator('#carta').boundingBox())); assert.equal(alt[0].height, alt[1].height);
  await f(p[imp], '03-ver-impostor'); await f(p[bom], '04-ver-palavra');
  await p[bom].click('#carta'); await p[bom].locator('.segredo').waitFor({ state: 'hidden' });
  await toca(p[bom], 'Já vi'); await p[bom].getByText('Esperando todos').waitFor(); await f(p[bom], '05-ver-espera'); await f(telao, '06-ver-telao');
  // A carta aberta não fecha sozinha quando a sala muda, e fecha ao mudar de etapa.
  assert.ok(await p[imp].locator('.segredo').isVisible());
  for (const [i, q] of p.entries()) if (i !== bom) { assert.ok(await q.locator('#ja').isDisabled()); await q.click('#carta'); await toca(q, 'Já vi'); } await tela('dicas'); assert.ok(!await p[imp].locator('.segredo').isVisible()); await p[bom].click('#carta'); await f(p[bom], '07-dicas-aberta'); await p[bom].click('#carta');
  await f(p[0], '07-dicas'); await f(telao, '08-dicas-telao'); await toca(p[1], 'Mais uma volta'); await p[0].getByText('Volta 2').waitFor();
  await toca(p[1], 'votar'); await tela('votacao'); const nomes = ['Ana', 'Beto', 'Maria Aparecida', 'Zé'];
  const vota = async (i, em) => { await p[i].locator('label', { hasText: nomes[em] }).click(); await toca(p[i], 'Votar'); };
  await p[bom].locator('label').first().click(); await f(p[bom], '09-votar'); await vota(bom, imp); await p[bom].getByText('foi enviado').waitFor(); await f(p[bom], '10-votar-espera'); await f(telao, '11-votar-telao');
  for (let i = 0; i < 4; i++) if (i !== bom) await vota(i, i === imp ? bom : imp);
  await tela('revelacao'); await foto(telao, '13-revelacao-telao-antes'); await telao.getByText('É o impostor').waitFor(); await telao.waitForTimeout(400); await f(p[bom], '12-revelacao'); await f(telao, '13-revelacao-telao'); await toca(p[bom], 'palpite'); await tela('chance');
  await p[imp].locator('label').nth(2).click(); await f(p[imp], '14-chance'); await f(p[bom], '15-chance-outros'); await f(telao, '16-chance-telao'); await toca(p[imp], 'É esta');
  await tela('placar'); await f(p[bom], '17-placar'); await f(telao, '18-placar-telao');
  // Segunda partida, no modo da palavra parecida, com empate.
  await toca(p[0], 'Menu'); await toca(p[0], 'Encerrar'); await tela('lobby'); await toca(p[0], 'Palavra parecida'); await p[0].locator('[aria-pressed=true]', { hasText: 'parecida' }).waitFor(); await toca(p[0], 'começar'); await tela('ver');
  for (const q of p) { await q.click('#carta'); assert.notEqual(await q.locator('.segredo > b').textContent(), 'Impostor'); } await f(p[0], '19-parecida'); for (const q of p) { await q.click('#carta'); await toca(q, 'Já vi'); }
  await tela('dicas'); await toca(p[2], 'votar'); await tela('votacao'); for (const [i, em] of [[0, 1], [1, 0], [2, 1], [3, 0]]) await vota(i, em); await tela('revelacao'); await p[3].getByText('Ninguém foi pego').waitFor(); await p[3].waitForTimeout(400); await f(p[3], '20-empate');
  for (let r = 0; r < 2; r++) { await toca(p[0], 'pontos'); await tela('placar'); await p[0].waitForTimeout(300); await toca(p[0], 'Próxima'); await tela('ver'); for (const q of p) { await q.click('#carta'); await q.click('#carta'); await toca(q, 'Já vi'); } await tela('dicas'); await toca(p[2], 'votar'); await tela('votacao'); for (const [i, em] of [[0, 1], [1, 0], [2, 1], [3, 0]]) await vota(i, em); await tela('revelacao'); }
  await toca(p[0], 'pontos'); await tela('placar'); await p[0].waitForTimeout(300); await toca(p[0], 'resultado'); await tela('fim'); await f(p[0], '21-fim');
  // O quadro de 16 palavras, em 360x640: na hora de ver, de falar e de votar, com a carta ainda à mão.
  await toca(p[0], 'Voltar para a sala'); await tela('lobby'); await toca(p[0], '16 palavras'); await p[0].locator('[aria-pressed=true]', { hasText: '16' }).waitFor(); await toca(p[0], 'começar'); await tela('ver'); await p[1].setViewportSize({ width: 360, height: 640 });
  for (const q of p) { await q.click('#carta'); assert.equal(await q.locator('#ja').textContent(), 'Esconda a carta primeiro'); await q.click('#carta'); } await f(p[1], '21-quadro-ver'); for (const q of p) await toca(q, 'Já vi'); await tela('dicas'); await f(p[1], '21-quadro-dicas'); await f(telao, '21-quadro-dicas-telao'); assert.ok(await telao.evaluate(() => document.documentElement.scrollHeight - innerHeight) <= 2, 'quadro passa da altura');
  await toca(p[2], 'votar'); await tela('votacao'); await f(p[1], '21-quadro-votar'); await p[1].click('#carta'); assert.ok(await p[1].locator('.segredo').isVisible()); await p[1].click('#carta'); await p[1].setViewportSize({ width: 390, height: 780 });

  // Casa cheia: 15 pessoas e 2 impostores. As outras 11 jogam direto pela API.
  const api = async (cam, m) => { const r = await fetch(`${base}/api/salas/${sala.slice(-4)}/${cam}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) }), j = await r.json(); assert.ok(r.ok, j.erro); return j; };
  const gente = []; for (const q of p) gente.push(await q.evaluate(k => localStorage.getItem(k), 'sala-' + sala.slice(-4)));
  const faz = (i, a, m) => api('acao', { token: gente[i], a, ...m }); await faz(0, 'lobby'); await toca(p[0], 'Só a categoria'); await toca(p[0], '2 (com 6'); await p[0].locator('[aria-pressed=true]', { hasText: '2 (com' }).waitFor(); await p[0].getByText('Faltam 2 pessoas').waitFor(); await f(p[0], '22-dois-falta');
  for (const n of ['Francisco', 'Guilhermina', 'Luiz Fernando', 'Tia Conceição', 'Bia', 'Duda', 'João Pedro', 'Lia', 'Nando', 'Olívia', 'Rafa']) gente.push((await api('entrar', { nome: n })).token);
  await faz(0, 'comecar'); await tela('ver'); await f(telao, '23-cheia-ver-telao'); for (let i = 0; i < 15; i++) await faz(i, 'vi'); await tela('dicas'); await f(p[1], '24-cheia-dicas'); await f(telao, '25-cheia-dicas-telao');
  await faz(1, 'continuar'); await tela('votacao'); await f(p[1], '26-cheia-votar'); for (let i = 0; i < 15; i++) await faz(i, 'votar', { em: (i + 1 + i % 3) % 15 + 1 }).catch(() => faz(i, 'votar', { em: (i + 1) % 15 + 1 }));
  await tela('revelacao'); await p[1].waitForTimeout(2500); await f(p[1], '27-cheia-revelacao'); await f(telao, '28-cheia-revelacao-telao'); const sobra = await telao.evaluate(() => document.documentElement.scrollHeight - innerHeight); assert.ok(sobra <= 2, 'telão cheio passa da altura: ' + sobra); await faz(0, 'seguir'); if (await p[1].locator('[data-tela=chance]').count()) await faz(0, 'seguir'); await tela('placar'); await f(telao, '29-cheia-placar-telao');

  // Um celular só.
  const q = p[0]; await q.goto(base + '/?jogo=impostor'); await q.getByRole('link', { name: 'um celular só' }).click(); await q.waitForSelector('#nome');
  for (const n of nomes) { await q.fill('#nome', n); await q.press('#nome', 'Enter'); } await q.fill('#nome', 'ana'); await q.press('#nome', 'Enter'); await q.getByText('Já tem alguém').waitFor(); assert.equal(await q.locator('.gente li').count(), 4);
  await q.fill('#nome', ''); await q.waitForTimeout(4100); await f(q, '30-um-nomes');
  const t = s => q.waitForSelector(`[data-tela=${s}]`);
  const distribui = async () => { let imp = -1; for (let i = 0; i < 4; i++) { await t('passa'); if (!i) await f(q, '31-um-passa'); await toca(q, 'Sou'); await t('carta'); assert.ok(await q.locator('#ja').isDisabled()); assert.ok(!await q.locator('.segredo').isVisible()); await q.click('#carta'); if (await q.locator('.segredo > b').textContent() === 'Impostor') imp = i; if (!i) await f(q, '32-um-carta'); assert.ok(await q.locator('#ja').isDisabled()); await q.click('#carta'); if (!i) await f(q, '33-um-escondida'); await q.click('#ja'); } await t('dicas'); return imp; };
  await toca(q, 'Começar'); let mau = await distribui(); await f(q, '34-um-dicas');
  await q.reload(); await t('dicas'); // a partida continua depois de recarregar
  await toca(q, 'esqueceu'); await t('rever'); await toca(q, 'Beto'); await t('passa'); await toca(q, 'Sou Beto'); await q.click('#carta'); await q.click('#carta'); await q.click('#ja'); await t('dicas');
  await toca(q, 'acusar'); await t('acusar'); await q.locator('label', { hasText: nomes[mau] }).click(); await f(q, '35-um-acusar'); await toca(q, 'Confirmar'); await t('revelacao'); await f(q, '36-um-revelacao'); await toca(q, 'Sou'); await t('chance');
  const certa = await q.evaluate(() => { const d = JSON.parse(localStorage.getItem('impostor-um')).d; return d.opcoes.indexOf(d.carta.certa); });
  await q.locator('label').nth(certa).click(); await f(q, '37-um-chance'); await toca(q, 'É esta'); await t('placar'); await q.getByText('acertou a palavra').waitFor(); await f(q, '38-um-placar');
  await toca(q, 'Próxima'); mau = await distribui(); await toca(q, 'acusar'); await q.locator('label', { hasText: 'Empate' }).click(); await toca(q, 'Confirmar'); await t('placar'); await q.getByText('Empate').waitFor();
  await toca(q, 'Próxima'); mau = await distribui(); await toca(q, 'acusar'); await q.locator('label', { hasText: nomes[(mau + 1) % 4] }).click(); await toca(q, 'Confirmar'); await t('placar'); await q.getByText('não é impostor').waitFor(); await toca(q, 'resultado'); await t('fim'); await f(q, '39-um-fim');
  await toca(q, 'Menu'); await f(q, '40-um-menu');
});
console.log('ok');
