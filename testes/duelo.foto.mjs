// Uma partida com 4 celulares e outra com 12 pessoas (8 só pela rede), com respostas curtas e de 60 caracteres.
import WebSocket from 'ws'; import { comSala } from './navegador.mjs';
const R = ['Uma geladeira cheia de potes de sorvete com feijão congelado', 'Dormir', 'O tio Jorge, sem camisa, explicando como se acende o carvão', 'Vender tudo e abrir uma barraca de pastel em Praia Grande', 'Só farinha', 'Chorar no banheiro da rodoviária',
  'A senha do banco escrita num guardanapo de pastelaria antiga', 'Cobrar o Pix do rateio da carne', 'Um áudio de nove minutos', 'Três voltas no quarteirão, de pijama e pantufa, sem explicar', 'Coentro', 'Fingir que caiu a ligação'];
// Doze diferentes: respostas iguais no mesmo duelo pulam a votação.
let i = 0; const resposta = () => R[i++ % R.length];
await comSala('duelo', ['Ana', 'Guilherme', 'Maria Aparecida', 'Zé'], async ({ p, telao, foto, toca, dorme, base, sala, erros }) => {
  const cod = sala.slice(-4), tela = () => telao.locator('#app').getAttribute('data-tela');
  const ate = async t => { for (let k = 0; k < 80 && await tela() !== t; k++) await dorme(100); if (await tela() !== t) throw Error(`Esperava ${t}, está em ${await tela()}`); await dorme(80); };
  const rola = async q => { const [a, b] = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); if (a > b) erros.push(`rola de lado: ${a} > ${b}`); };
  const cabe = async (q, n) => { const [a, b] = await q.evaluate(() => [document.documentElement.scrollHeight, innerHeight]); console.log(n, a > b ? `passa da tela: ${a} de ${b}` : 'cabe'); };
  const tira = async (q, n) => { await rola(q); await cabe(q, n); await foto(q, n); };
  const escreve = async (q, t) => { const c = q.locator('textarea'), id = await c.getAttribute('id'); await c.fill(t ?? resposta()); await toca(q, 'Enviar'); await q.waitForFunction(x => !document.getElementById(x), id); };
  const todosEscrevem = async lista => { for (const q of lista) while (await q.locator('textarea').count()) await escreve(q); };
  await p[3].setViewportSize({ width: 360, height: 640 });
  await tira(p[0], '01-lobby'); await tira(telao, '01-lobby-telao');
  await p[0].getByRole('button', { name: '1', exact: true }).click(); await toca(p[0], 'começar'); await ate('escrever');
  // Rascunho sobrevive à pausa.
  await p[0].locator('textarea').fill(R[0]); await toca(p[0], 'Menu'); await toca(p[0], 'Pausar'); await p[0].getByText('Pausado').waitFor(); await toca(p[0], 'Continuar'); await p[0].locator('textarea').waitFor();
  if (await p[0].locator('textarea').inputValue() !== R[0]) erros.push('rascunho perdido na pausa');
  await tira(p[0], '02-escrever'); await tira(p[3], '02-escrever-360'); await todosEscrevem([p[0], p[1]]); await tira(p[0], '03-espera'); await tira(telao, '02-escrever-telao');
  await todosEscrevem([p[2], p[3]]); await ate('votar');
  for (let d = 1; d <= 4; d++) {
    const vota = []; for (const q of p) if (await q.locator('button.resp').count()) vota.push(q);
    if (d < 3) { await tira(vota[0], `04-votar-${d}`); await tira(telao, `04-votar-${d}-telao`); const dono = p.find(q => !vota.includes(q)); await tira(dono, `04-votar-${d}-autor`); }
    await vota[0].locator('button.resp').nth(0).click(); await vota[0].getByText('Voto enviado').waitFor(); if (d === 1) await tira(vota[0], '05-votei');
    await vota[1].locator('button.resp').nth(d % 2 ? 0 : 1).click(); await ate('revelar');
    // Três tempos: votos, vencedora, autores. O botão só aparece no fim.
    if (d === 1) { await dorme(500); await foto(telao, '06-revelar-1-a-votos-telao'); if (await p[0].locator('.pe button').isVisible()) erros.push('botão antes da revelação acabar'); await dorme(1000); await foto(telao, '06-revelar-1-b-vencedora-telao'); }
    if (d < 3) { await dorme(d === 1 ? 1500 : 3000); await tira(p[0], `06-revelar-${d}`); await tira(p[3], `06-revelar-${d}-360`); await tira(telao, `06-revelar-${d}-telao`); }
    await toca(p[1], d < 4 ? 'Próximo duelo' : 'Ver o placar'); await ate(d < 4 ? 'votar' : 'placar');
  }
  await tira(p[0], '07-placar'); await tira(telao, '07-placar-telao'); await toca(p[2], 'Ir para a final'); await ate('escrever'); await tira(p[0], '08-final-escrever');
  await todosEscrevem(p); await ate('votar'); await tira(p[0], '09-final-votar'); for (const q of p) await q.locator('button.resp').first().click(); await ate('revelar'); await dorme(3000); await tira(p[0], '10-final-revelar'); await tira(telao, '10-final-revelar-telao');
  await toca(p[0], 'Ver quem ganhou'); await ate('fim'); await tira(p[0], '11-fim'); await tira(telao, '11-fim-telao');
  // 12 pessoas: as outras 8 respondem e votam sozinhas.
  const envia = (cam, m) => fetch(`${base}/api/salas/${cod}/${cam}`, { method: 'POST', body: JSON.stringify(m) }).then(r => r.json()), robos = [];
  for (const nome of ['Bia', 'Cadu', 'Dona Neide', 'Edu', 'Francisca', 'Gabi', 'Heitor Augusto', 'Ivone']) {
    const { token } = await envia('entrar', { nome }), w = new WebSocket(`${base.replace('http', 'ws')}/api/salas/${cod}/ws?token=${token}`), feito = new Set(); robos.push(w);
    w.on('message', async b => { const v = JSON.parse(b), d = v.d; if (!d) return; const uma = (k, m) => { if (feito.has(k)) return; feito.add(k); return envia('acao', { token, tela: v.tela, ...m }); };
      if (v.tela === 'escrever') for (const m of d.minhas ?? []) if (m.t == null) await uma('q' + m.q, { a: 'responder', q: m.q, t: resposta().slice(0, 57) + ' ' + v.eu });
      if (v.tela === 'votar' && d.posso && d.voto == null) { const l = d.lados.filter(l => l.k !== d.meu); await uma('p' + d.passo, { a: 'votar', passo: d.passo, k: l[Math.random() * Math.min(l.length, 3) | 0].k }); } });
  }
  await toca(p[0], 'Jogar de novo'); await ate('escrever');
  // O texto da partida anterior não volta, nem depois de enviar a primeira frase.
  for (const q of p) { const vazio = async () => { if (await q.locator('textarea').inputValue()) erros.push('veio texto da partida anterior'); }; await vazio(); await escreve(q); await vazio(); }
  await todosEscrevem(p); await ate('votar'); await dorme(300);
  for (const q of p) if (await q.locator('button.resp').count()) await q.locator('button.resp').first().click();
  await ate('revelar'); await dorme(3000); await tira(telao, '12-doze-revelar-telao'); await tira(p[0], '12-doze-revelar');
  // Segue até a final pelo menu de quem criou a sala.
  for (let k = 0; k < 60 && !(await telao.getByText('Todo mundo com a mesma frase').count()); k++) { const t = await tela(); if (t === 'votar' || t === 'escrever') { await toca(p[0], 'Menu'); await toca(p[0], 'Seguir sem esperar'); } else await p[0].locator('.pe button').click().catch(() => {}); await dorme(60); }
  await dorme(150); await tira(telao, '13-doze-escrever-telao'); await todosEscrevem(p); await ate('votar'); await dorme(400);
  await tira(telao, '14-doze-final-votar-telao'); await tira(p[3], '14-doze-final-votar-360'); for (const q of p) await q.locator('button.resp').first().click(); await ate('revelar'); await dorme(3000); await tira(telao, '15-doze-final-revelar-telao'); await tira(p[3], '15-doze-final-revelar-360'); await p[3].locator('summary').click(); await dorme(100); await tira(p[3], '15-doze-final-revelar-360-todas');
  robos.forEach(w => w.close());
});
console.log('ok');
