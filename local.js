// Servidor local leve, com a mesma API do worker.js. Uso: node local.js [porta]
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { networkInterfaces } from 'node:os'; import path from 'node:path'; import { randomUUID } from 'node:crypto';
import { WebSocketServer } from 'ws';
import { criaCaderno } from './caderno.js';
import { Recusa, agir, conhece, entrar, leCorpo, novaSala, relogio, visao } from './nucleo.js';
const RAIZ = path.join(import.meta.dirname, 'public'), TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
// As notas ficam num arquivo só quando o servidor é o de jogar (porta fixa); nos testes, na memória.
export const caderno = criaCaderno();
const salas = new Map(), wss = new WebSocketServer({ noServer: true, maxPayload: 1000 });
// Quem está sem dar sinal há 50 s conta como fora, igual ao worker.js.
const presentes = s => new Set([...s.ws].filter(w => Date.now() - w.sinal < 50e3).map(w => w.dev));
const avisa = s => { const vivos = presentes(s); s.vi = vivos.size; for (const w of s.ws) w.send(JSON.stringify(visao(s.S, w.dev, Date.now(), d => vivos.has(d)))); };
function depois(s) { clearTimeout(s.t); avisa(s); if (s.S.diario?.length) caderno.guardar(s.S.diario.splice(0)); if (s.S.fimEm) s.t = setTimeout(() => { try { relogio(s.S, Date.now()); } catch (e) { console.error(e); } depois(s); }, Math.max(0, s.S.fimEm - Date.now()) + 5); s.t?.unref?.(); }
setInterval(() => { for (const s of salas.values()) if (presentes(s).size !== s.vi) avisa(s); }, 5000).unref();
export function servidor(porta) {
  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'), json = (st, o) => { res.writeHead(st, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    try {
      if (u.pathname.startsWith('/api/')) {
        let m = {}; if (req.method === 'POST') { let t = ''; for await (const c of req) { t += c; if (t.length > 8000) throw new Recusa('Mensagem grande demais.'); } m = leCorpo(t); }
        if (u.pathname === '/api/caderno') return req.headers.authorization === 'Bearer ' + (process.env.CHAVE || 'local') ? json(200, caderno.ler()) : json(403, { erro: 'Chave errada.' });
        if (u.pathname === '/api/salas') {
          let cod; do cod = Array.from({ length: 4 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.random() * 23 | 0]).join(''); while (salas.has(cod));
          const S = novaSala(cod, m.jogo, m.teste === true), token = randomUUID(); entrar(S, token, m.nome); salas.set(cod, { S, ws: new Set() }); return json(200, { cod, token });
        }
        const [, cod, oque] = u.pathname.match(/^\/api\/salas\/([a-z]{4})(?:\/(\w+))?$/i) ?? [], s = salas.get(cod?.toUpperCase());
        if (!s) return json(404, { erro: 'Essa sala não existe ou já acabou.' });
        if (!oque) return json(200, { cod: s.S.cod });
        if (oque === 'entrar') { const token = randomUUID(); entrar(s.S, token, m.nome); depois(s); return json(200, { cod: s.S.cod, token }); }
        try { agir(s.S, m.token, m, Date.now(), presentes(s).has(s.S.host)); } finally { depois(s); }
        return json(200, { ok: true });
      }
      let p = u.pathname; if (/^\/s\/[a-z]{4}$/i.test(p)) p = '/sala.html'; if (p === '/') p = '/index.html'; if (!path.extname(p)) p += '.html';
      const f = path.join(RAIZ, path.normalize(decodeURIComponent(p))); if (!f.startsWith(RAIZ + path.sep)) throw 0;
      const b = await readFile(f); res.writeHead(200, { 'Content-Type': (TIPO[path.extname(f)] ?? 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(b);
    } catch (e) { if (e instanceof Recusa) return json(400, { erro: e.message, cod: e.cod }); if (e?.code === 'ENOENT' || e === 0) return json(404, { erro: 'Não encontrado.' }); console.error(e); json(500, { erro: 'Deu erro no servidor.' }); }
  });
  srv.on('upgrade', (req, sock, head) => {
    const u = new URL(req.url, 'http://x'), s = salas.get(u.pathname.match(/^\/api\/salas\/([a-z]{4})\/ws$/i)?.[1].toUpperCase()); if (!s) return sock.destroy();
    wss.handleUpgrade(req, sock, head, w => {
      const t = u.searchParams.get('token'); w.dev = conhece(s.S, t) ? t : null; w.sinal = Date.now(); s.ws.add(w); avisa(s);
      w.on('message', b => { w.sinal = Date.now(); const m = String(b); if (m === 'ping') w.send('pong'); else if (/^h\d{1,12}$/.test(m)) w.send(m + ',' + Date.now()); });
      w.on('close', () => { s.ws.delete(w); avisa(s); }); w.on('error', () => {});
    });
  });
  return new Promise((ok, ruim) => srv.on('error', ruim).listen(porta, () => ok(srv)));
}
if (process.argv[1] === import.meta.filename) {
  const porta = +process.argv[2] || 8800; caderno.arquivo('notas-locais.json'); await servidor(porta); console.log(`Neste PC: http://localhost:${porta}`);
  for (const l of Object.values(networkInterfaces())) for (const i of l) if (i.family === 'IPv4' && !i.internal) console.log(`Na rede: http://${i.address}:${porta}`);
}
