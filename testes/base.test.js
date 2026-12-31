import test from 'node:test'; import assert from 'node:assert/strict';
import { JOGOS } from '../jogos/indice.js'; import { sala } from './ajuda.js'; import { DE_TODOS, DO_HOST } from '../nucleo.js'; import { ORIGINAL } from '../public/jogos/originais.js';
for (const [id, J] of Object.entries(JOGOS)) test(id + ': ficha completa e "seguir" sempre chega ao fim', () => {
  for (const a of Object.keys(J.acoes)) assert.ok(!(a in DO_HOST) && !DE_TODOS.includes(a), `a ação "${a}" é da base; use outro nome`);
  assert.ok(ORIGINAL[id], 'falta o original em public/jogos/originais.js');
  assert.ok(J.info.nome && J.info.min >= 2 && J.info.max <= 20 && /^#[0-9a-f]{6}$/i.test(J.info.cor));
  for (const n of [J.info.min, J.info.max]) {
    const x = sala(id, n); x.faz(1, 'comecar'); let i = 0;
    while (x.S.tela !== 'fim' && i++ < 2000) { for (let k = 0; k <= n; k++) JSON.stringify(x.ve(k)); JSON.stringify(x.S); x.faz(1, 'seguir'); }
    assert.equal(x.S.tela, 'fim'); x.faz(1, 'comecar'); assert.notEqual(x.S.tela, 'lobby');
    if (n > J.info.min) { x.faz(1, 'tirar', { id: x.S.jog[1].id }); x.faz(1, 'seguir'); }
  }
});
test('tirar alguém com o jogo pausado não solta o relógio', () => {
  const x = sala('umadica', 5); x.faz(1, 'comecar'); x.faz(1, 'pausar'); assert.ok(x.S.resta);
  x.faz(1, 'tirar', { id: x.S.jog[2].id }); assert.equal(x.S.fimEm, null); assert.ok(x.S.resta); x.faz(1, 'retomar'); assert.ok(x.S.fimEm);
});
