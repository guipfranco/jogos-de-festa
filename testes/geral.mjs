// Uma sala só passa por todos os jogos pela rede. Uso: node testes/geral.mjs [endereço]; sem endereço, sobe o servidor local.
import { WebSocket } from 'ws'; import { servidor } from '../local.js'; import { INFO } from '../public/jogos/indice.js';
let base = process.argv[2], srv; if (!base) { srv = await servidor(0); base = 'http://localhost:' + srv.address().port; }
const pede = async (cam, corpo) => { const r = await fetch(base + cam, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }), j = await r.json(); if (!r.ok) throw Error(cam + ': ' + j.erro); return j; };
const { cod, token } = await pede('/api/salas', { jogo: 'impostor', nome: 'P1', teste: true }), tk = [token]; for (let i = 2; i <= 6; i++) tk.push((await pede(`/api/salas/${cod}/entrar`, { nome: 'P' + i })).token);
const V = [], ws = await Promise.all([...tk, null].map((t, i) => new Promise((ok, ruim) => { const w = new WebSocket(`${base.replace('http', 'ws')}/api/salas/${cod}/ws${t ? '?token=' + t : ''}`); w.on('error', ruim).on('message', b => { if (String(b)[0] === '{') { V[i] = JSON.parse(b); ok(w); } }); })));
const faz = (a, m = {}) => pede(`/api/salas/${cod}/acao`, { token, a, ...m }), espera = async f => { for (let i = 0; i < 200; i++) { if (V.length === 7 && V.every(f)) return; await new Promise(r => setTimeout(r, 15)); } throw Error('os aparelhos não receberam: ' + V.map(v => v.jogo + '/' + v.tela)); };
for (const j of Object.keys(INFO)) {
  if (INFO[j].max < 6) { console.log(j + ': menos de 6 pessoas, fica para o teste do navegador'); continue; }
  await faz('escolher', { jogo: j }); await espera(v => v.jogo === j && v.tela === 'lobby'); await faz('comecar'); await espera(v => v.tela !== 'lobby'); const telas = new Set(); let n = 0;
  while (V[0].tela !== 'fim' && n++ < 300) { telas.add(V[0].tela); await faz('seguir'); await new Promise(r => setTimeout(r, 8)); } await espera(v => v.tela === 'fim'); console.log(j + ': ' + [...telas].join(' > ') + ' > fim');
}
ws.forEach(w => w.close()); srv?.close(); srv?.closeAllConnections(); process.exit(0);
