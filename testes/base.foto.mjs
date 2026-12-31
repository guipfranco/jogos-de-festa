import { comSala } from './navegador.mjs';
await comSala('impostor', ['Ana', 'Beto', 'Caio'], async ({ p, telao, foto, toca }) => { await foto(p[0], 'lobby'); await foto(telao, 'lobby-telao'); await toca(p[0], 'começar'); await p[2].getByText('Em construção').waitFor(); await foto(p[2], 'inicio'); });
console.log('ok');
