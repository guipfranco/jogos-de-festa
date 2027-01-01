// Fotografa a partida com 4 celulares; as outras seis pessoas entram pela API, para ver a tela com 11 opções.
import { comSala } from './navegador.mjs'; import { PERGUNTAS } from '../jogos/lorota/conteudo.js';
const MENTIRAS = ['Uma cabra de óculos', 'sorvete de rapadura com queijo coalho', 'GUARDA-CHUVA', 'dentadura', 'O chinelo do prefeito.', 'pamonha', 'um trio elétrico quebrado na garagem', 'galinha-d\'angola', 'sabonete', 'tamborim'];
await comSala('lorota', ['Ana', 'Beto', 'Maria Aparecida', 'Caio'], async ({ p, telao, base, sala, foto, toca, dorme, erros }) => {
  const cod = sala.slice(-4), api = async (cam, corpo) => { const r = await fetch(`${base}/api/salas/${cod}/${cam}`, { method: 'POST', body: JSON.stringify(corpo) }); return [r.ok, await r.json()]; };
  const extra = []; for (const nome of ['Dora', 'Edu', 'Fernanda', 'Gil', 'Helena', 'Igor']) extra.push((await api('entrar', { nome }))[1].token);
  const age = (i, a, m) => api('acao', { token: extra[i], a, ...m }), tela = async t => { for (const q of [...p, telao]) await q.waitForSelector(`#app[data-tela=${t}]`); await dorme(250); };
  const rola = async (q, nome) => { const [w, a] = await q.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]); if (w > 0) throw Error(nome + ' rola de lado'); console.log(nome, 'sobra na vertical', a); };
  await p[0].getByRole('button', { name: '5', exact: true }).click(); await dorme(200); await foto(p[0], '0-lobby'); await toca(p[0], 'começar');
  const verdade = async () => PERGUNTAS.find(q => q.frase.slice(0, 25) === textoFrase.slice(0, 25)); let textoFrase;
  for (let n = 0; n < 5; n++) {
    await tela('escrever'); textoFrase = (await p[0].locator('.frase').textContent()).trim(); const q = await verdade();
    if (n === 0) {
      await foto(p[0], '1-escrever'); await foto(telao, '1-escrever-telao');
      await p[1].fill('input[name=t]', q.verdade); await toca(p[1], 'Mandar'); await p[1].getByText('Perto demais da verdade').waitFor(); await foto(p[1], '1-recusa'); erros.length = 0; // a recusa é esperada
      await p[2].setViewportSize({ width: 360, height: 640 }); await toca(p[2], 'me dá uma ideia'); await p[2].getByText('Mandar esta').waitFor(); await foto(p[2], '1-ideia'); await p[2].setViewportSize({ width: 390, height: 780 });
      // Acabou o tempo com texto no campo: vai sozinho. O relógio da página é adiantado; o da sala continua no começo.
      await p[3].clock.install(); await p[3].reload(); await p[3].waitForSelector('input[name=t]'); await p[3].fill('input[name=t]', MENTIRAS[3]); await p[3].clock.runFor(58e3); if (await p[3].getByText('Sua mentira').count()) throw Error('mandou cedo demais'); await p[3].clock.runFor(1500); await p[3].getByText('Sua mentira').waitFor(); await p[3].clock.resume(); console.log('envio automático ok');
    }
    const muita = n === 0 || n === 4;
    for (let i = 0; i < 4; i++) { if (!muita && i > 0) break; if (n === 0 && i === 3) continue; await p[i].fill('input[name=t]', MENTIRAS[i]); await toca(p[i], 'Mandar'); if (n === 0 && i === 0) { await p[0].getByText('Esperando quem falta').waitFor(); await foto(p[0], '1-mandou'); } }
    if (muita) for (let i = 0; i < 6; i++) await age(i, 'escrever', { t: MENTIRAS[4 + i] }); else { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir'); }
    await tela('escolher');
    if (n === 0) { await foto(p[1], '2-escolher'); await rola(p[1], 'escolher com 11'); await foto(telao, '2-escolher-telao'); await rola(telao, 'telão escolher'); await p[2].setViewportSize({ width: 360, height: 640 }); await foto(p[2], '2-escolher-360'); await rola(p[2], 'escolher em 360x640'); }
    if (n === 1) await foto(p[1], '2-escolher-4');
    const bot = async (i, re) => { await p[i].locator('.ops label', { hasText: re }).first().click(); await toca(p[i], 'É esta'); };
    const vNorm = q.verdade.replace(/^./, c => c.toUpperCase());
    await p[0].locator('.ops label').filter({ hasText: vNorm }).first().click(); if (n === 0) await foto(p[0], '2-marcada'); await toca(p[0], 'É esta'); if (n === 0) { await p[0].getByText('Você escolheu').waitFor(); await foto(p[0], '2-escolheu'); }
    await bot(1, 'Cabra de óculos'); await bot(2, 'Cabra de óculos'); await bot(3, n === 0 ? 'Sorvete de rapadura' : 'Cabra de óculos');
    for (let i = 0; i < 6; i++) { let ok = false; for (let k = 0; k < 11 && !ok; k++) [ok] = await age(i, 'votar', { i: (k + (n ? 0 : i)) % 11 }); }
    await tela('revelar'); let passo = 0;
    while (!(await p[0].locator('.verdade').count())) { if (n === 0 && passo < 1 || n === 1 && !passo) { if (!n) { await foto(telao, '3-mentira-0-telao-antes'); await p[2].setViewportSize({ width: 360, height: 640 }); await foto(p[2], '3-mentira-0-antes-360'); } await dorme(1900); await foto(p[0], `3-mentira-${n}`); await foto(telao, `3-mentira-${n}-telao`); for (const [q, onde] of [[p[0], 'celular'], [telao, 'TV']]) { const s = await q.evaluate(() => { const g = [...document.querySelectorAll('.ganho')].at(-1), pe = document.querySelector('.pe'); return g ? g.getBoundingClientRect().bottom - (pe ? pe.getBoundingClientRect().top : innerHeight) : 0; }); if (s > 0) throw Error(`quem ganha ponto fica escondido: ${onde}, pergunta ${n}, ${s} px`); } } passo++; const a = await p[0].locator('#app').innerHTML(); await toca(p[passo % 4], 'Continuar'); await p[0].waitForFunction(a => document.querySelector('#app').innerHTML !== a, a); await dorme(150); }
    await dorme(200); if (n === 0 || n === 4) { await foto(p[2], `4-verdade-${n}`); await rola(p[2], 'verdade'); await foto(telao, `4-verdade-${n}-telao`); await rola(telao, 'telão verdade'); }
    await toca(p[1], n === 4 ? 'Ver o resultado' : 'Ver o placar'); if (n === 4) break;
    await tela('placar'); if (n === 0 || n === 3) { await foto(p[1], `5-placar-${n}`); await foto(telao, `5-placar-${n}-telao`); } await toca(p[3], 'Próxima');
  }
  await tela('fim'); await foto(p[0], '6-fim'); await foto(telao, '6-fim-telao'); await rola(telao, 'telão fim'); await rola(p[0], 'fim');
});
console.log('ok');
