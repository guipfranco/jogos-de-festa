import { DurableObject } from 'cloudflare:workers';
import { Recusa, agir, confere, conhece, entrar, leCorpo, novaSala, relogio, visao } from './nucleo.js';

const VIDA = 6 * 3600e3, QUEDA = 3000, SEM_SINAL = 50e3, LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const json = (st, o) => Response.json(o, { status: st, headers: { 'Cache-Control': 'no-store' } });
const NAO_EXISTE = 'Essa sala não existe ou já acabou.';
async function corpo(req) {
  if (+req.headers.get('Content-Length') > 8000) throw new Recusa('Mensagem grande demais.');
  const t = await req.text(); if (t.length > 8000) throw new Recusa('Mensagem grande demais.');
  return leCorpo(t);
}
async function responde(f) {
  try { return await f(); } catch (e) {
    if (e instanceof Recusa) return json(400, { erro: e.message, cod: e.cod });
    console.error(e); return json(500, { erro: 'Deu erro no servidor.' });
  }
}

export default {
  fetch: (req, env) => responde(async () => {
    const url = new URL(req.url);
    if (/^\/s\/[a-z]{4}$/i.test(url.pathname)) return env.ASSETS.fetch(new Request(new URL('/sala', url)));
    if (req.method === 'POST' && url.pathname === '/api/salas') {
      // Nome vazio ou jogo errado é recusado antes, para não gastar o limite do Wi-Fi inteiro.
      const m = await corpo(req); entrar(novaSala('', m.jogo), '', m.nome);
      const { success } = await env.CRIAR.limit({ key: req.headers.get('CF-Connecting-IP') || 'local' });
      if (!success) throw new Recusa('Muitas salas criadas agora. Tente daqui a um minuto.');
      for (let i = 0; i < 6; i++) {
        const cod = Array.from(crypto.getRandomValues(new Uint32Array(4)), n => LETRAS[n % LETRAS.length]).join('');
        let r; try { r = await env.SALA.getByName(cod).criar(cod, m.jogo, m.nome, m.teste === true); } catch (e) { console.warn('criar falhou, tentando outro código:', e.message); continue; }
        if (r) return r.erro ? json(400, r) : json(200, r);
      }
      throw new Recusa('Não consegui criar a sala. Tente de novo.');
    }
    if (url.pathname === '/api/caderno') {
      // Só com a chave guardada na Cloudflare (npx wrangler secret put CHAVE).
      if (!env.CHAVE || req.headers.get('Authorization') !== 'Bearer ' + env.CHAVE) return json(403, { erro: 'Chave errada.' });
      return json(200, await env.CADERNO.getByName('geral').ler());
    }
    const r = url.pathname.match(/^\/api\/salas\/([a-z]{4})(?:\/(?:entrar|acao|ws))?$/i);
    if (r) return env.SALA.getByName(r[1].toUpperCase()).fetch(req);
    return json(404, { erro: 'Não encontrado.' });
  }),
};

// Uma sala por objeto. O estado fica gravado; entre um toque e outro o objeto pode dormir com os celulares conectados.
export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => {
      const d = await ctx.storage.get('sala');
      this.S = d?.S ?? null; this.visto = d?.visto ?? 0; this.queda = 0;
      this.gravado = this.S && JSON.stringify(this.S); this.alarme = await ctx.storage.getAlarm();
    });
  }
  // As conexões abertas: de quem é cada uma e quando deu o último sinal de vida.
  abertas() {
    return this.ctx.getWebSockets().filter(ws => ws.readyState === WebSocket.OPEN).map(ws => { const a = ws.deserializeAttachment(); return { ws, dev: a.dev, sinal: Math.max(a.em, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0) }; });
  }
  // Aparelhos com sinal de vida recente. `menos` é a conexão que está fechando.
  vivos(menos) {
    const agora = Date.now(), l = new Set(this.abertas().filter(c => c.ws !== menos && c.dev && agora - c.sinal < SEM_SINAL).map(c => c.dev));
    return d => l.has(d);
  }
  // Cada linha gravada conta na cota diária: só grava o que mudou.
  async grava() {
    const novo = JSON.stringify(this.S);
    if (novo !== this.gravado) { this.visto = Date.now(); await this.ctx.storage.put('sala', { S: this.S, visto: this.visto }); this.gravado = novo; }
    await this.agenda();
  }
  // Só existe um alarme por objeto: vale o que vier primeiro. Se já há um marcado para antes, ele toca e remarca.
  async agenda() {
    const l = [this.visto + VIDA];
    if (this.S.fimEm) l.push(this.S.fimEm);
    if (this.queda) l.push(this.queda);
    // Quem some sem fechar a conexão não avisa: volta a conferir quando o primeiro sinal vencer.
    const agora = Date.now(); for (const c of this.abertas()) if (c.dev && agora - c.sinal < SEM_SINAL) l.push(c.sinal + SEM_SINAL);
    const quando = Math.min(...l);
    if (this.alarme === null || quando < this.alarme) { this.alarme = quando; await this.ctx.storage.setAlarm(quando); }
  }
  // Leva o diário da sala para o caderno. Se falhar, fica na sala para a próxima; repetir não duplica, porque cada anotação tem o seu id.
  async despeja() {
    if (this.levando || !this.S?.diario?.length) return;
    this.levando = true; const l = [...this.S.diario];
    try { await this.env.CADERNO.getByName('geral').guardar(l); if (this.S) { this.S.diario = this.S.diario.slice(l.length); await this.grava(); } }
    catch (e) { console.error('caderno:', e.message); } finally { this.levando = false; }
  }
  avisa(menos) {
    const on = this.vivos(menos), agora = Date.now();
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === menos) continue;
      try { ws.send(JSON.stringify(visao(this.S, ws.deserializeAttachment().dev, agora, on))); } catch {}
    }
  }
  async alarm() {
    this.alarme = null; this.queda = 0;
    if (!this.S) return;
    const agora = Date.now();
    relogio(this.S, agora);
    if (agora >= this.visto + VIDA) {
      if (!this.ctx.getWebSockets().length) { confere(this.S, this.visto, true); await this.despeja(); this.S = this.gravado = null; await this.ctx.storage.deleteAll(); return; }
      this.gravado = null; // Ainda tem gente: grava de novo para renovar a validade.
    }
    await this.grava(); this.avisa(); await this.despeja();
  }
  async criar(cod, jogo, nome, teste) {
    if (this.S) return null;
    const token = crypto.randomUUID(); let S;
    try { S = novaSala(cod, jogo, teste); entrar(S, token, nome); } catch (e) { if (e instanceof Recusa) return { erro: e.message }; throw e; }
    this.S = S; await this.grava(); return { cod, token };
  }
  fetch(req) {
    return responde(async () => {
      if (!this.S) return json(404, { erro: NAO_EXISTE });
      const url = new URL(req.url), oque = url.pathname.split('/')[4];
      if (!oque) return json(200, { cod: this.S.cod });
      if (oque === 'ws') {
        if (req.headers.get('Upgrade') !== 'websocket') return json(426, { erro: 'Conexão inválida.' });
        const t = url.searchParams.get('token'), dev = conhece(this.S, t) ? t : null, agora = Date.now(); let l = this.abertas();
        // Conexão morta que ainda se diz aberta: sai a do mesmo aparelho e, se a sala encheu, a de qualquer um. O celular dá sinal a cada 15 s.
        const morta = c => agora - c.sinal > (dev && c.dev === dev ? 20e3 : l.length >= 80 ? SEM_SINAL : Infinity), fora = l.filter(morta);
        for (const c of fora) try { c.ws.close(1000); } catch {}
        l = l.filter(c => !fora.includes(c)); if (l.length >= 80) throw new Recusa('A sala está cheia.');
        const [cliente, ws] = Object.values(new WebSocketPair());
        this.ctx.acceptWebSocket(ws);
        ws.serializeAttachment({ dev, em: agora });
        this.avisa(); await this.agenda();
        return new Response(null, { status: 101, webSocket: cliente });
      }
      if (req.method !== 'POST') return json(405, { erro: 'Método não aceito.' });
      const m = await corpo(req);
      if (oque === 'entrar') {
        const token = crypto.randomUUID(); entrar(this.S, token, m.nome);
        await this.grava(); this.avisa(); return json(200, { cod: this.S.cod, token });
      }
      if (typeof m.token !== 'string') throw new Recusa('Entre na sala primeiro.');
      try { agir(this.S, m.token, m, Date.now(), this.vivos()(this.S.host)); } finally { await this.grava(); this.avisa(); this.ctx.waitUntil(this.despeja()); }
      return json(200, { ok: true });
    });
  }
  // "ping" é respondido sem acordar a sala. "h<número>" pergunta a hora, para os celulares contarem juntos os segundos finais.
  webSocketMessage(ws, m) { if (typeof m === 'string' && /^h\d{1,12}$/.test(m)) try { ws.send(m + ',' + Date.now()); } catch {} }
  async webSocketClose(ws, code) {
    try { code === 1005 || code === 1006 ? ws.close() : ws.close(code); } catch {}
    if (!this.S) return;
    // Dá uns segundos para o celular voltar antes de avisar que caiu.
    this.queda = Date.now() + QUEDA; await this.agenda();
  }
  async webSocketError(ws) { await this.webSocketClose(ws, 1006); }
}

// Um só para todas as salas: notas, recados e a ficha de cada partida, sem nome de ninguém.
export class Caderno extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS anotacoes (id TEXT PRIMARY KEY, tipo TEXT NOT NULL, em INTEGER NOT NULL, dados TEXT NOT NULL)'); }
  guardar(l) { for (const { t, ...x } of l) this.ctx.storage.sql.exec('INSERT OR REPLACE INTO anotacoes VALUES (?, ?, ?, ?)', t + ':' + x.id, t, x.em ?? x.fim, JSON.stringify(x)); }
  ler() {
    const tipo = t => this.ctx.storage.sql.exec('SELECT dados FROM anotacoes WHERE tipo = ? ORDER BY em DESC LIMIT 5000', t).toArray().map(l => JSON.parse(l.dados));
    return { partidas: tipo('partida'), notas: tipo('nota'), recados: tipo('recado') };
  }
}
