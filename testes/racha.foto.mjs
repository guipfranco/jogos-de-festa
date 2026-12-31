// Uma partida com 3 pessoas (celular de 360x640) e outra com 10: 4 celulares e o resto pela rede.
import WebSocket from 'ws'; import { comSala } from './navegador.mjs';
const LONGA = 'carregar para sempre no colo uma melancia chamada Maria Clara', T = [LONGA, 'dormir de sapato', 'cantar o hino em toda fila de banco', 'nunca mais comer pão'];
await comSala('racha', ['Ana', 'Guilherme', 'Maria Aparecida'], async ({ p, telao, foto, toca, dorme, base, sala, erros }) => {
  const cod = sala.slice(-4), tela = () => telao.locator('#app').getAttribute('data-tela');
  const ate = async t => { for (let k = 0; k < 80 && await tela() !== t; k++) await dorme(100); if (await tela() !== t) throw Error(`Esperava ${t}, está em ${await tela()}`); await dorme(80); };
  const tira = async (q, n) => { await dorme(n.includes('racha') ? 650 : 0); const [a, b, c, d] = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight, innerHeight]); if (a > b) erros.push(`${n} rola de lado: ${a} > ${b}`); console.log(n, c > d ? `passa da tela: ${c} de ${d}` : 'cabe'); await foto(q, n); };
  const escreve = async (q, t) => { if (!await q.locator('textarea').count()) return; await q.locator('textarea').fill(t); await toca(q, 'Enviar'); await q.getByText('Enviado').first().waitFor(); };
  // Fecha a votação do dilema em cartaz: o primeiro diz não, o resto diz sim, ou metade a metade.
  const vota = async (pares) => { let k = 0; for (const q of p) if (await q.locator('button.sim').count()) { await q.locator(pares && k % 2 ? 'button.nao' : 'button.sim').click(); k++; await dorme(60); } };
  for (const q of p) await q.setViewportSize({ width: 360, height: 640 });
  await tira(p[0], '01-lobby'); await tira(telao, '01-lobby-telao');
  await p[0].getByRole('button', { name: '1', exact: true }).click(); await toca(p[0], 'começar'); await ate('escrever');
  await tira(p[0], '02-escrever'); await toca(p[0], 'me dá uma ideia'); await tira(p[0], '02-escrever-ideia');
  // A ideia continua no campo quando outra pessoa envia e quando pausa.
  const ideia = await p[0].locator('textarea').inputValue(); await escreve(p[1], T[1]); await toca(p[0], 'Menu'); await toca(p[0], 'Pausar'); await p[0].getByText('Pausado').waitFor(); await toca(p[0], 'Continuar'); await p[0].locator('textarea').waitFor();
  if (await p[0].locator('textarea').inputValue() !== ideia || !ideia) erros.push('ideia perdida na pausa'); if (await p[0].locator('.vao').textContent() !== ideia) erros.push('a frase não mostra o que foi escrito');
  await tira(p[1], '03-enviado'); await tira(telao, '02-escrever-telao'); await escreve(p[0], T[0]); await p[2].locator('textarea').fill(T[2]); await toca(p[2], 'Enviar');
  for (let d = 1; d <= 3; d++) {
    await ate('votar'); if (d === 1) { const dono = []; for (const q of p) if (!await q.locator('button.sim').count()) dono.push(q); const e = p.find(q => !dono.includes(q)); await tira(dono[0], '04-votar-autor'); await tira(e, '04-votar'); await tira(telao, '04-votar-telao'); await e.locator('button.sim').click(); await e.getByText('Você votou').waitFor(); await tira(e, '05-votei'); }
    await vota(d !== 3); if (d === 1) for (const q of p) if (await q.locator('button.nao').count()) await q.locator('button.nao').click();
    await ate('racha'); await tira(p[0], `06-racha-${d}`); await tira(telao, `06-racha-${d}-telao`); await toca(p[1], 'Já brigamos');
  }
  await ate('placar'); await tira(p[0], '07-placar'); await toca(p[2], 'Ir para as duas portas'); await ate('porta'); await tira(p[0], '08-porta'); await tira(telao, '08-porta-telao');
  await escreve(p[0], 'Um cavalo que sabe dirigir e paga a gasolina do próprio bolso'); await tira(p[0], '08-porta-enviada'); await escreve(p[1], 'Um pônei'); await p[2].locator('textarea').fill('Dormir numa cama de pão de queijo'); await toca(p[2], 'Enviar');
  await ate('portas'); await tira(p[0], '09-portas'); await tira(telao, '09-portas-telao');
  const escolhe = async () => { for (const [k, q] of p.entries()) for (let g = 0; g < 12 && await q.locator('.escolha').count(); g++) { const s = await q.locator('.sub').first().textContent(); await q.locator((k + g) % 2 ? 'button.p1' : 'button.p2').click(); await q.waitForFunction(x => document.querySelector('.sub')?.textContent !== x, s); } };
  await escolhe(); await ate('abre'); await tira(p[0], '10-abre'); await tira(telao, '10-abre-telao'); await toca(p[0], 'Ver quem ganhou'); await ate('fim'); await tira(p[0], '11-fim'); await tira(telao, '11-fim-telao');
  // Mesa de 10.
  const envia = (cam, m) => fetch(`${base}/api/salas/${cod}/${cam}`, { method: 'POST', body: JSON.stringify(m) }).then(r => r.json()), robos = [];
  for (const nome of ['Zé', 'Bia', 'Dona Neide', 'Francisca Helena', 'Cadu', 'Heitor Augusto', 'Ivone']) {
    const { token } = await envia('entrar', { nome }), w = new WebSocket(`${base.replace('http', 'ws')}/api/salas/${cod}/ws?token=${token}`), feito = new Set(); robos.push(w);
    w.on('message', b => { if (String(b)[0] !== '{') return; const v = JSON.parse(b), d = v.d; if (!d) return; const uma = (k, m) => { if (feito.has(k)) return; feito.add(k); envia('acao', { token, tela: v.tela, ...m }); };
      if (v.tela === 'escrever' && d.minha?.t === null) uma('q' + d.minha.q, { a: 'completar', q: d.minha.q, t: `${LONGA.slice(0, 57)} ${v.eu}` });
      if (v.tela === 'votar' && d.meu === false && d.voto == null) uma('p' + d.passo, { a: 'votar', passo: d.passo, v: v.eu % 2 === 0 });
      if (v.tela === 'porta' && d.minha === null) uma('i' + d.passo, { a: 'inventar', t: `Uma casa na árvore com elevador, piscina e mordomo número ${v.eu}` });
      if (v.tela === 'portas') for (const k of d.falta ?? []) uma('k' + d.passo + '-' + k, { a: 'abrir', k, v: (v.eu * (k + 1)) % 3 > 0 }); });
  }
  await dorme(200); await toca(p[0], 'Jogar de novo'); await ate('escrever'); for (const [k, q] of p.entries()) { if (k < 2) await escreve(q, T[k]); else { await tira(telao, '12-dez-escrever-telao'); await q.locator('textarea').fill(LONGA); await toca(q, 'Enviar'); } }
  await ate('votar'); await tira(telao, '13-dez-votar-telao'); await vota(true); await ate('racha'); await tira(p[0], '14-dez-racha'); await tira(telao, '14-dez-racha-telao');
  for (let g = 0; g < 40 && await tela() !== 'porta'; g++) { const t = await tela(); if (t === 'votar') { await vota(true); await dorme(120); } else await p[0].locator('.pe button').first().click().catch(() => {}); await dorme(60); }
  await ate('porta'); for (const [k, q] of p.entries()) { await q.locator('textarea').fill(['Um pônei', 'Um iate cheio de gente que você não conhece e não pode sair', 'Nada'][k]); await toca(q, 'Enviar'); await dorme(80); }
  await ate('portas'); await tira(p[0], '15-dez-portas'); await tira(telao, '15-dez-portas-telao'); await escolhe(); await ate('abre'); await tira(p[0], '16-dez-abre'); await tira(telao, '16-dez-abre-telao');
  await toca(p[0], 'Ver quem ganhou'); await ate('fim'); await tira(p[0], '17-dez-fim'); await tira(telao, '17-dez-fim-telao'); robos.forEach(w => w.close());
});
console.log('ok');
