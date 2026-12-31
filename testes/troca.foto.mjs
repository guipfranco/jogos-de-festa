// No navegador, a mesma sala troca de jogo pelo botão e percorre todas as telas de cada um.
import { comSala } from './navegador.mjs'; import { INFO } from '../public/jogos/indice.js';
await comSala('impostor', ['Ana', 'Beto', 'Caio', 'Duda'], async ({ p, telao, toca, dorme }) => {
  const a = p[0], tela = q => q.locator('#app').getAttribute('data-tela');
  for (const [id, i] of Object.entries(INFO)) {
    await a.getByRole('button', { name: 'Trocar de jogo' }).click(); await a.locator('dialog').getByRole('button', { name: i.nome, exact: true }).click(); await a.waitForSelector('#app[data-tela=lobby]'); await telao.waitForSelector(`body[data-jogo=${id}]`); await toca(a, 'começar'); await a.waitForSelector('#app:not([data-tela=lobby])');
    const vistas = new Set();
    for (let n = 0; n < 60 && await tela(a) !== 'fim'; n++) { vistas.add(await tela(a));
      for (const q of [...p, telao]) { const r = await q.evaluate(() => [document.querySelector('#app').textContent, document.documentElement.scrollWidth - innerWidth]); if (/não existe\.|deu erro|undefined|NaN/.test(r[0])) throw Error(id + ': ' + r[0].slice(0, 200)); if (r[1] > 0) throw Error(id + ' rola de lado'); }
      await a.evaluate(() => { const t = localStorage.getItem('sala-' + location.pathname.slice(3)); return fetch('/api/salas/' + location.pathname.slice(3) + '/acao', { method: 'POST', body: JSON.stringify({ token: t, a: 'seguir' }) }); }); await dorme(30); }
    await a.waitForSelector('#app[data-tela=fim]'); console.log(id, [...vistas].join(' '));
  }
}, { largura: 360, altura: 640 });
console.log('ok');
