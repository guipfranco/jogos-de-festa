// Imita o que o worker.js usa da Cloudflare: armazenamento, alarme, WebSocket com hibernação, limite de criação. Não é a Cloudflare: o relógio é `rel.t`.
import { registerHooks } from 'node:module'; import v8 from 'node:v8';
registerHooks({ resolve(s, c, n) { return s === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(c,e){this.ctx=c;this.env=e}}', shortCircuit: true } : n(s, c); } });
export const rel = { t: 1.8e12 }; Date.now = () => rel.t;
globalThis.WebSocketRequestResponsePair = class {}; const RR = globalThis.Response;
globalThis.Response = class extends RR { constructor(b, i) { if (i?.status === 101) { super(null); this.st = 101; this.webSocket = i.webSocket; } else super(b, i); } get status() { return this.st ?? super.status; } };
class Ponta { constructor() { this.readyState = 1; this.rec = []; } send(m) { if (this.readyState !== 1) throw Error('fechado'); est.msgs++; est.bytes += m.length; est.maiorMsg = Math.max(est.maiorMsg, m.length); this.par.rec.push(m); if (this.par.on) this.par.on(m); } close() { this.readyState = 3; } serializeAttachment(x) { this.anexo = v8.serialize(x); } deserializeAttachment() { return v8.deserialize(this.anexo); } }
globalThis.WebSocketPair = class { constructor() { this[0] = new Ponta(); this[1] = new Ponta(); this[0].par = this[1]; this[1].par = this[0]; } };
export const est = { puts: 0, alarmes: 0, maior: 0, msgs: 0, bytes: 0, maiorMsg: 0, falhas: [] };
const mod = await import('../worker.js');
export class Objeto {
  constructor(env) { this.env = env; this.dados = new Map(); this.alarme = null; this.ws = []; this.inst = null; }
  async acorda() { if (this.inst) return this.inst; const o = this; let p;
    const ctx = { setWebSocketAutoResponse() {}, waitUntil() {}, blockConcurrencyWhile(f) { p = f(); }, getWebSockets: () => o.ws.filter(w => w.readyState === 1), acceptWebSocket: w => o.ws.push(w), getWebSocketAutoResponseTimestamp: w => w.ping ? new Date(w.ping) : null,
      storage: { get: async k => o.dados.has(k) ? v8.deserialize(o.dados.get(k)) : undefined, put: async (k, v) => { const b = v8.serialize(v); est.puts++; est.maior = Math.max(est.maior, b.length); if (b.length + k.length > 2 * 1024 * 1024) throw Error('SQLITE_TOOBIG'); o.dados.set(k, b); }, getAlarm: async () => o.alarme, setAlarm: async t => { est.alarmes++; o.alarme = t; }, deleteAll: async () => { o.dados.clear(); o.alarme = null; } } };
    const i = new mod.Sala(ctx, this.env); await p; return this.inst = i; }
  dorme() { this.inst = null; }
  async fetch(r) { return (await this.acorda()).fetch(r); }
  async criar(...a) { return (await this.acorda()).criar(...a); }
  async toca() { if (this.alarme === null || this.alarme > rel.t) return false; this.alarme = null; try { await (await this.acorda()).alarm(); } catch (e) { est.falhas.push('alarme: ' + e.message); this.alarme = rel.t + 2000; } return true; }
  async cai(w) { w.readyState = 3; await (await this.acorda()).webSocketClose(w, 1006); } // fechamento avisado
}
export function nuvem({ limite = true } = {}) {
  const objs = new Map(), usos = new Map(), env = { ASSETS: { fetch: async () => new Response('html') }, CRIAR: { limit: async ({ key }) => { const k = key + Math.floor(rel.t / 60e3), n = (usos.get(k) ?? 0) + 1; usos.set(k, n); return { success: !limite || n <= 10 }; } }, CADERNO: { getByName: () => ({ guardar: async () => {}, ler: async () => ({}) }) }, SALA: { getByName: c => { if (!objs.has(c)) objs.set(c, new Objeto(env)); return objs.get(c); } } };
  const pede = async (cam, corpo, ip = '1.1.1.1', cru) => { const r = await mod.default.fetch(new Request('http://x' + cam, corpo === undefined && cru === undefined ? {} : { method: 'POST', body: cru ?? JSON.stringify(corpo), headers: { 'CF-Connecting-IP': ip } }), env); return { st: r.status, j: await r.json().catch(() => null) }; };
  const conecta = async (cod, token) => { const r = await mod.default.fetch(new Request(`http://x/api/salas/${cod}/ws${token ? '?token=' + token : ''}`, { headers: { Upgrade: 'websocket' } }), env); if (r.status !== 101) return { erro: (await r.json()).erro, st: r.status }; const c = r.webSocket; c.srv = c.par; Object.defineProperty(c, 'V', { get() { return JSON.parse(this.rec.findLast(m => m[0] === '{')); } }); return c; };
  return { objs, pede, conecta };
}
