import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { JOGOS } from '../jogos/indice.js'; import { sala } from './ajuda.js'; import { DE_TODOS, DO_HOST, entrar, novaSala } from '../nucleo.js'; import { ORIGINAL } from '../public/jogos/originais.js';
for (const [id, J] of Object.entries(JOGOS)) test(id + ': ficha completa e "seguir" sempre chega ao fim', () => {
  for (const a of Object.keys(J.acoes)) assert.ok(!(a in DO_HOST) && !DE_TODOS.includes(a), `a ação "${a}" é da base; use outro nome`);
  assert.ok(ORIGINAL[id], 'falta o original em public/jogos/originais.js');
  const { info } = J; assert.ok(info.nome && info.min >= 2 && info.max <= 20 && /^#[0-9a-f]{6}$/i.test(info.cor));
  assert.ok(info.minutos > 0 && typeof info.tv === 'boolean' && typeof info.facil === 'boolean' && info.melhor[0] >= info.min && info.melhor[1] <= info.max, 'minutos, tv, facil e melhor'); assert.ok(info.resumo.length <= 90, 'resumo comprido: ' + info.resumo.length);
  // Identidade: capa e letra existem, são leves, e o texto da capa se lê.
  if (info.capa) { const f = a => readFileSync(new URL(`../public/jogos/${id}/${a}`, import.meta.url)), l = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return c[0] * .2126 + c[1] * .7152 + c[2] * .0722; }, [a, b] = [l(info.capa.cor), l(info.capa.tinta)];
    const svg = f('capa.svg').toString(); assert.ok(svg.length < 40000, 'capa pesada'); assert.match(svg, /viewBox="0 0 400 260"/); assert.doesNotMatch(svg, /<script|<text|href="http|<image/); assert.ok(f('fonte.woff2').length < 70000, 'letra pesada'); assert.ok((Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 4.5, 'contraste da capa'); }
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

test('trocar de jogo guarda as opções de cada um e leva os pacotes ligados', () => {
  const x = sala('topten', 4), vai = jogo => x.faz(1, 'escolher', { jogo }), [k, c] = Object.entries(JOGOS.topten.info.cfg).find(([, c]) => !c.varios), v = c.opcoes.map(o => o[0]).find(v => v !== c.padrao);
  x.faz(1, 'cfg', { k, v }); x.faz(1, 'cfg', { k: 'pacotes', v: 'reveillon' }); const p = x.S.cfg.pacotes; assert.ok(p.includes('reveillon'));
  vai('mind'); assert.equal(x.S.cfg.pacotes, undefined); vai('fatos'); assert.deepEqual(x.S.cfg.pacotes, p); x.faz(1, 'cfg', { k: 'pacotes', v: 'geral' }); vai('topten'); assert.equal(x.S.cfg[k], v); assert.deepEqual(x.S.cfg.pacotes, ['reveillon']);
});
test('nomes só de emoji: diferentes entram, igual não', () => {
  const S = novaSala('ABCD', 'duelo'); entrar(S, 'a', '\u{1F42B}'); entrar(S, 'b', '\u{1F410}'); assert.throws(() => entrar(S, 'c', '\u{1F410}')); entrar(S, 'c', 'Zé'); assert.throws(() => entrar(S, 'd', 'ze'));
});
test('mínimo que muda com as opções vale ao começar', () => {
  const x = sala('cidade', 5, { narra: 'dono' }); assert.throws(() => x.faz(1, 'comecar'), /pelo menos 6/); x.S.cfg.narra = 'sistema'; x.faz(1, 'comecar'); assert.notEqual(x.S.tela, 'lobby');
});
test('cada jogo tem capa e uma letra só dele', () => {
  const dona = {};
  for (const [id, { info }] of Object.entries(JOGOS)) { assert.ok(info.capa, id + ' sem capa'); const k = readFileSync(new URL(`../public/jogos/${id}/fonte.woff2`, import.meta.url)).toString('base64'); assert.ok(!dona[k], `${id} usa a letra de ${dona[k]}`); dona[k] = id; }
});
