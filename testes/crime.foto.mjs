import { comSala } from './navegador.mjs'; import { ARMAS, VESTIGIOS } from '../jogos/crime/conteudo.js';
// Rolar de lado, letra cortada ou alvo pequeno derrubam o roteiro (depois das fotos).
const ruim = [];
const confere = (q, onde) => q.evaluate(o => {
  const r = [], de = document.documentElement, tl = !!document.querySelector('.telao'); if (de.scrollWidth > de.clientWidth) r.push(o + ': rola de lado'); if (tl && de.scrollHeight > innerHeight + 2) r.push(`${o}: telão passa da altura ${de.scrollHeight}`);
  for (const e of document.querySelectorAll('.k,.ops button,.faixa button,.tpis li,.tgente section,.papel')) if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) r.push(`${o}: cortado ${e.textContent.slice(0, 30)} ${e.scrollWidth}/${e.clientWidth} ${e.scrollHeight}/${e.clientHeight}`);
  if (!tl) for (const b of document.querySelectorAll('.crime button')) { const t = b.getBoundingClientRect(); if (t.height < 43.5 || t.width < 43.5) r.push(`${o}: alvo pequeno ${b.textContent} ${t.width}x${t.height}`); }
  return r;
}, onde).then(r => ruim.push(...r));
await comSala('crime', ['Ana', 'Beto', 'Caio', 'Dani'], async ({ p, telao, sala, foto, toca, dorme }) => {
  const tira = async (q, n) => { await dorme(150); await confere(q, n); await foto(q, n); };
  const menu = async x => { await toca(p[0], 'Menu'); await toca(p[0], x); await dorme(400); };
  const tem = (q, t) => q.getByText(t).first().waitFor();
  await tira(p[0], '01-lobby'); await toca(p[0], 'começar'); await tem(p[0], 'Quem vai ser o perito'); await tira(p[0], '02-perito'); await toca(p[0], 'Eu quero ser'); await tem(p[1], 'Veja seu papel');
  await tira(p[1], '03-papeis'); let culpa;
  for (const q of p.slice(1)) { await toca(q, 'Seu papel'); if (await q.getByText('Foi você').count()) culpa = q; }
  const inv = p.slice(1).filter(q => q !== culpa); await tira(inv[0], '04-papel-investiga'); await tira(culpa, '05-papel-culpa'); await tira(telao, '06-papeis-telao');
  for (const q of p.slice(1)) { await q.locator('.a .k').nth(1).click(); await q.locator('.v .k').nth(2).click(); if (await q.locator('.papel.aberto').count()) throw Error('o papel continuou aberto'); if (q === culpa) await tira(q, '07-escolhido'); await toca(q, 'Guardar'); }
  await tem(p[0], 'Marque as pistas'); await toca(p[0], 'Seu papel'); const sol = (await p[0].locator('.papel strong').innerText()).split(' + '); await tira(p[0], '08-perito-solucao'); await toca(p[0], 'Você é o perito');
  const marca = async () => { await p[0].locator('.paineis .cab').first().click(); await p[0].locator('.ops button').nth(2).click(); await p[0].locator('.paineis .go').click(); await dorme(150); };
  await marca(); await marca(); await p[0].locator('.paineis .cab').first().click(); await p[0].locator('.ops button').nth(1).click(); await tira(p[0], '09-perito-marca'); await p[0].locator('.paineis .go').click(); await dorme(150);
  await tira(inv[0], '10-pistas'); await tira(telao, '11-pistas-telao'); for (let i = 0; i < 3; i++) await marca(); await tem(inv[0], 'Conversem');
  const q = inv[0]; await q.locator('.gentes .cab').first().click(); await q.locator('.gentes .k').nth(0).click(); await q.locator('.gentes .k').nth(1).click(); await q.locator('.gentes .k').nth(1).click(); await q.locator('.faixa button').nth(2).click(); await tira(q, '12-conversa'); await q.locator('.faixa button').nth(2).click();
  await q.evaluate(() => scrollTo(0, 400)); await tira(q, '13-rolado'); await toca(q, 'Acusar'); const alvo = inv[1]; const nomeDe = async z => ['Ana', 'Beto', 'Caio', 'Dani'][p.indexOf(z)];
  await toca(q, await nomeDe(alvo)); await q.locator('.a .k').nth(0).click(); await q.locator('.v .k').nth(0).click(); await tira(q, '14-acusar'); await q.locator('.pe .go').click(); await tem(telao, 'Errado'); await tira(q, '15-errado'); await tira(telao, '16-errado-telao');
  for (const z of p.slice(1, 3)) { await z.locator('[data-a=pronto]').click(); await dorme(150); } await tem(p[0], 'Troque uma pista'); await p[0].locator('.paineis .ops').nth(0).locator('button').nth(3).click(); await p[0].locator('.paineis .ops').nth(1).locator('button').nth(1).click(); await tira(p[0], '17-troca'); await toca(p[0], 'Trocar e mostrar'); await tem(alvo, 'Conversem');
  await toca(alvo, 'Acusar'); await toca(alvo, await nomeDe(culpa)); await alvo.getByRole('button', { name: sol[0], exact: true }).click(); await alvo.getByRole('button', { name: sol[1], exact: true }).click(); await alvo.locator('.pe .go').click(); await tem(telao, 'desvendou'); await dorme(1900); await tira(alvo, '18-fim'); await tira(telao, '19-fim-telao');
  // Doze pessoas, com cúmplice e testemunha.
  await toca(p[0], 'Jogar de novo'); await tem(p[0], 'Quem vai ser'); await menu('Encerrar'); await toca(p[0], '5 de cada');
  for (const nome of ['Maria Aparecida', 'Zé', 'Guilhermina', 'Tio Carlos', 'Vó', 'Lu', 'João Pedro', 'Wanderleia Maria']) await fetch(sala.replace('/s/', '/api/salas/') + '/entrar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nome }) });
  await toca(p[0], 'começar'); await tem(p[0], 'Quem vai ser'); await toca(p[0], 'Eu quero ser'); await tem(p[1], 'Veja seu papel'); await toca(p[1], 'Seu papel'); await tira(p[1], '20-doze-papel'); await menu('Seguir sem'); await tem(p[0], 'Marque'); for (let i = 0; i < 6; i++) await marca();
  await tem(p[1], 'Conversem'); await dorme(300); await tira(telao, '21-doze-telao');
  // A carta mais larga também tem de caber na coluna do telão cheio.
  ruim.push(...await telao.evaluate(([a, b]) => ['.a', '.v'].flatMap((c, i) => { const k = document.querySelector('.tgente ' + c + ' .k'), s = getComputedStyle(k), base = parseFloat(getComputedStyle(k.parentElement).fontSize), x = document.createElement('canvas').getContext('2d'); if (c === '.a') console.log('letra das cartas no telão cheio', base); return [a, b][i].filter(t => { x.font = `${s.fontWeight} ${base * (t.length > 13 ? .8 : 1)}px ${s.fontFamily}`; return x.measureText(t).width > k.clientWidth; }).map(t => 'larga no telão: ' + t); }), [ARMAS, VESTIGIOS])); await tira(p[1], '22-doze'); await p[1].evaluate(() => scrollTo(0, 500)); await tira(p[1], '23-doze-rolado'); await toca(p[1], 'Abrir todas'); await tira(p[1], '24-doze-abertas');
  // Última chance: três conversas depois, cada um acusa ou desiste.
  for (let i = 0; i < 5; i++) await menu('Seguir sem'); await tem(p[1], 'Última chance'); await tira(p[1], '24-ultima-chance'); await tira(telao, '24-ultima-chance-telao');
  await toca(p[0], 'Seu papel'); const [arma, vest] = (await p[0].locator('.papel strong').innerText()).split(' + '), quem = (await p[0].locator('.papel span').nth(1).innerText()).replace(/^Foi |\.$/g, '');
  const foge = p.slice(1)[['Beto', 'Caio', 'Dani'].indexOf(quem) === 0 ? 2 : ['Beto', 'Caio', 'Dani'].indexOf(quem) === 1 ? 2 : 1]; await toca(foge, 'Desisto'); await tem(foge, 'Você desistiu'); await tira(foge, '24-desistiu');
  const ac = p.slice(1)[['Beto', 'Caio', 'Dani'].indexOf(quem) === 0 ? 1 : 0]; await toca(ac, 'Acusar'); await ac.locator('.fichas').getByRole('button', { name: quem, exact: true }).click(); await ac.getByRole('button', { name: arma, exact: true }).click(); await ac.getByRole('button', { name: vest, exact: true }).click(); await ac.evaluate(() => scrollTo(0, 0)); await tira(ac, '25-doze-acusar'); await ac.locator('.pe .go').click();
  await tem(telao, 'procura a testemunha'); await tira(telao, '26-testemunha-telao'); await tira(p[0], '27-testemunha'); await menu('Seguir sem'); await tem(p[1], 'desvendou'); await dorme(1900); await tira(p[1], '28-doze-fim'); await tira(telao, '29-doze-fim-telao');
}, { largura: 360, altura: 640 });
if (ruim.length) { console.log(ruim.join('\n')); process.exit(1); } console.log('ok');
