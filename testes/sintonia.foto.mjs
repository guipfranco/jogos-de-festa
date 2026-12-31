import { comSala } from './navegador.mjs';
await comSala('sintonia', ['Ana', 'Beto', 'Caio Augusto', 'Duda'], async ({ p, telao, foto, toca, dorme, erros }) => {
  const tela = (q, t) => q.waitForSelector(`#app[data-tela=${t}]`), qual = q => q.locator('#app').getAttribute('data-tela');
  const cabe = async () => { for (const q of [...p, telao]) { const s = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (s > 0) throw Error('rola de lado ' + s); } };
  const diz = (ok, m) => { if (!ok) throw Error(m); };
  const escolhe = async () => { await tela(p[0], 'categoria'); await dorme(250); for (const q of p) if (await q.locator('button.opcao').count()) { await q.locator('button.opcao').first().click(); break; } await tela(p[0], 'escrever'); await dorme(200); };
  const escreve = async (q, ts, envia = true) => { for (const t of ts) { await q.locator('.campo').fill(t); await q.locator('.campo').press('Enter'); } if (envia) await q.locator('.envia').click(); };
  await toca(p[0], '3'); await foto(p[0], '01-lobby'); await toca(p[0], 'começar'); await tela(p[0], 'categoria'); await dorme(250);
  for (const q of p) await foto(q, await q.locator('button.opcao').count() ? '02-escolhe' : '02-espera'); await foto(telao, '02-telao'); await escolhe();
  const a = p[0]; await a.setViewportSize({ width: 360, height: 400 }); await foto(a, '03-teclado-vazio');
  await escreve(a, ['Controle remoto', 'desentupidor de privada'], false); await a.locator('.campo').fill('Tampa de panela'); await foto(a, '04-teclado');
  // Enquanto digita, os outros mandam: o campo é o mesmo, com foco e cursor no lugar.
  await a.evaluate(() => { window.antigo = document.querySelector('.campo'); antigo.setSelectionRange(2, 2); });
  await escreve(p[1], ['controles remotos', 'Tampa da panela', 'TV']); await escreve(p[2], ['o controle remoto', 'Paciência', 'desentupidor']); await dorme(250);
  diz(await a.evaluate(() => antigo.isConnected && document.activeElement === antigo && antigo.selectionStart === 2 && antigo.value === 'Tampa de panela'), 'mexeu no campo');
  await a.locator('.campo').fill('controle remoto'); await foto(a, '05-repetida'); diz(await a.locator('.envia').isDisabled(), 'deixou repetir'); await a.locator('.campo').fill('Tampa de panela');
  await a.locator('.casa[data-c="8"]').click(); diz(/panela/.test(await a.locator('.casa[data-c="8"]').textContent()) && !(await a.locator('.casa[data-c="2"]').textContent()).trim(), 'não mudou de casa'); await a.locator('.casa[data-c="2"]').click();
  // Pausa e recarga não perdem nada.
  await dorme(300); await a.setViewportSize({ width: 360, height: 720 }); await toca(a, 'Menu'); await toca(a, 'Pausar'); await dorme(300); await toca(a, 'Continuar'); await dorme(300); diz(/remoto/.test(await a.locator('.grade').textContent()), 'pausa apagou');
  await dorme(100); await a.reload(); await a.waitForSelector('.campo'); await dorme(300); diz(/remoto[\s\S]*panela/.test(await a.locator('.grade').textContent()), 'recarga apagou'); await foto(a, '06-pronta');
  // A base vibra antes do primeiro toque depois de recarregar; o navegador só avisa no console.
  for (let i = erros.length; i--;) if (/navigator\.vibrate/.test(erros[i])) erros.splice(i, 1);
  await foto(p[1], '07-enviadas'); await foto(telao, '07-telao'); await a.locator('.envia').click(); await dorme(200); await escreve(p[3], ['Televisão', 'Chave de fenda', 'meia']);
  await tela(a, 'mostrar'); await dorme(1500); await foto(a, '08-sos'); await foto(telao, '08-telao'); await cabe();
  await toca(a, 'Próxima'); await dorme(2600); await foto(a, '09-grupo'); await foto(telao, '09-telao'); await toca(a, 'Próxima'); await dorme(2200); await foto(a, '10-dupla'); await foto(p[2], '10-dupla-outro'); await foto(telao, '10-telao'); await cabe();
  while (await qual(a) === 'mostrar') { await a.getByRole('button', { name: 'Próxima' }).click({ timeout: 1000 }).catch(() => {}); await dorme(300); }
  await foto(a, '11-conferir-trava'); if (!await a.locator('#certo').isDisabled()) erros.push('dá para pular a conferência');
  await dorme(2300); if (await a.locator('#certo').isDisabled()) erros.push('a conferência não abriu'); await foto(a, '11-conferir'); await foto(telao, '11-telao');
  const item = (q, t) => q.locator('[data-g]', { hasText: t }).first(); await item(a, 'TV').click(); await foto(a, '12-juntando'); await item(a, 'Televisão').click(); await dorme(400); diz(await item(p[1], 'Televisão').evaluate(b => b.classList.contains('dupla')), 'não juntou');
  await item(a, 'TV').click(); await foto(a, '13-separar'); await item(a, 'TV').click(); await cabe();
  // Mesa cheia, na página: oito pessoas, 24 respostas; três grupos levam 7 ou mais, sobram 17 soltas.
  const cheia = async (q, l, n, nome) => { const h = await q.evaluate(() => document.querySelector('#app').innerHTML); await q.evaluate(([l, n]) => { const u = document.querySelector(l), c = [...u.children]; for (let i = c.length; i < n; i++) u.append(c[i % c.length].cloneNode(true)); if (n > 12) document.querySelectorAll('.sos,.itens').forEach(u => u.classList.add('cheio')); }, [l, n]); await dorme(l === '.sos' ? 900 : 50); await foto(q, nome); await q.evaluate(h => { document.querySelector('#app').innerHTML = h; }, h); };
  await cheia(telao, '.soltos', 17, '20-telao-conferir-cheio');
  await toca(p[1], 'Tudo certo');
  // Segunda: o tempo acaba com a Ana no meio de uma palavra, sem ter apertado nada.
  await tela(p[1], 'categoria'); await dorme(300); await foto(a, '14-categoria-2'); await escolhe();
  await a.evaluate(() => { const o = setTimeout; window.setTimeout = (f, t, ...x) => o(f, t > 20000 ? 1500 : t, ...x); });
  await escreve(p[1], ['Pipoca', 'Bolo', 'Suco']); await escreve(p[2], ['bolos', 'Coxinha', 'Brigadeiro']); await escreve(p[3], ['pipoca', 'bolo', 'brigadeiros']); await a.locator('.campo').pressSequentially('coxi'); await dorme(1900);
  await toca(a, 'Menu'); await toca(a, 'Seguir sem'); await tela(telao, 'mostrar'); await dorme(400); diz(/coxi/.test(await telao.locator('#app').textContent()), 'o rascunho não foi');
  await cheia(telao, '.sos', 24, '21-telao-sos-cheio'); await cheia(a, '.sos', 24, '21-sos-cheio');
  while (await qual(a) === 'mostrar') { await a.getByRole('button', { name: 'Próxima' }).click({ timeout: 1000 }).catch(() => {}); await dorme(250); } await toca(a, 'Tudo certo');
  await escolhe(); await foto(p[3], '15-terceira'); for (const q of p.slice(1)) await escreve(q, ['sal', 'mel', 'alho']); await escreve(a, ['sal', 'mel', 'água de coco']);
  while (await qual(p[1]) !== 'conferir') { await p[1].getByRole('button', { name: 'Próxima' }).click({ timeout: 1000 }).catch(() => {}); await dorme(250); } await dorme(200); await p[3].evaluate(() => scrollTo(0, 9999)); await foto(p[3], '16-conferir-3'); await toca(a, 'Tudo certo');
  await tela(a, 'placar'); await dorme(250); await foto(a, '17-placar'); await foto(telao, '17-telao'); await cheia(telao, '.somas', 8, '22-telao-placar-cheio'); await cabe();
  for (let i = 0; i < 40 && await qual(a) !== 'fim'; i++) { await toca(a, 'Menu'); await toca(a, 'Seguir sem'); await dorme(200); } await foto(p[1], '18-fim'); await foto(telao, '18-telao');
}, { largura: 360, altura: 720 });
console.log('ok');
