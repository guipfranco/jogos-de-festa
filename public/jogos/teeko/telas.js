import { editor, esquece } from '../rabisco/desenho.js';
import { PANOS, camiseta } from './camiseta.js';
const mudo = h => h.telao || h.assiste;
const nome = (d, h, id) => id ? h.esc(d.nomes[id] ?? 'Quem saiu') : 'o jogo';
const vitorias = (h, n) => n ? h.plural(n, 'vitória', 'vitórias') : '';
const onde = (d, mais = '') => `<p class="sub">${d.final ? 'Grande final' : [d.rodadas > 1 ? `Torneio ${d.r} de ${d.rodadas}` : '', d.lutas ? `luta ${d.luta} de ${d.lutas}` : ''].filter(Boolean).join(' · ')}${mais}</p>`;
const falta = (v, h, oque) => { const n = v.d.jogam.length - v.d.prontos.length; return `<p>${n === 1 ? 'Falta 1 pessoa' : `Faltam ${n} pessoas`} ${oque}.</p>${h.gente(v.d.jogam, v.d.prontos)}`; };
const segue = (v, h, txt) => mudo(h) ? '' : `<div class="pe gruda">${h.botao(txt, 'continuar', { passo: v.d.passo })}</div>`;
// Quem fez o quê: montou, desenhou, escreveu.
const ficha = (d, h, c) => `<ul class="ficha"><li><small>${c.so ? 'Sorteada para' : 'Montou'}</small><b>${nome(d, h, c.de)}</b></li><li><small>Desenhou</small><b>${nome(d, h, c.des)}</b></li><li><small>Escreveu</small><b>${nome(d, h, c.fra)}</b></li></ul>`;
const pontos = (d, h) => d.ganho.length ? `<p class="ganho">${d.ganho.map(g => `<b>${nome(d, h, g.id)} +${g.n}</b>`).join(' ')}</p>` : '';
const formFrase = (v, h) => {
  const d = v.d, n = d.fiz.f, id = `frase-${d.p}-${d.r}-${n}`;
  return `<p class="sub">Frase ${n + 1} de ${d.pede.f}</p><h1>Escreva uma frase de camiseta</h1><form data-f="frase" id="ff"><input type="hidden" name="r" value="${d.r}"><input type="hidden" name="n" value="${n}"><label for="${id}" hidden>Frase</label><textarea id="${id}" name="t" rows="2" maxlength="40" autocomplete="off" enterkeyhint="send" placeholder="Curta e sem explicar" required></textarea><button class="go">Mandar frase</button></form>
    ${d.ideia.f ? `<div class="ideia"><p><small>Sugestão</small><br><b>${h.esc(d.ideia.f)}</b></p><button type="button" id="usa" data-t="${h.esc(d.ideia.f)}">Usar</button></div>` : ''}${h.botao(d.ideia.f ? 'Outra sugestão' : 'Me dá uma ideia', 'ideia', { k: 'f' }, 'link')}`;
};

let ed = null, olho, rel, V, H, sel = {}, cena = {}, rasc = {};
const chaveDe = d => `teeko-${d.p}-${d.r}-${d.fiz.d}`;
const larga = () => { if (ed) { ed.solta(); esquece(ed.k); ed = null; } };
const leSel = k => { if (sel.k === k) return sel; try { const g = JSON.parse(sessionStorage.getItem('teeko-monta')); if (g?.k === k) return sel = g; } catch {} return sel = { k, d: 0, f: 0, c: 0 }; };
// A folha é o maior quadrado que cabe com as ferramentas (104 px) entre o tema e o botão.
function cabe(vaga) { olho?.disconnect(); olho = new ResizeObserver(() => { if (vaga.clientHeight) ed?.no.firstChild.style.setProperty('--folha', Math.min(vaga.clientWidth, Math.max(220, vaga.clientHeight - 112)) + 'px'); }); olho.observe(vaga); }
async function entrega() {
  const d = V.d, b = document.getElementById('entregar'); if (!b || !ed || ed.k !== chaveDe(d) || b.disabled) return;
  if (ed.vazio) return H.aviso('Desenhe alguma coisa primeiro.');
  b.disabled = true; const ok = await H.manda('entregar', { r: d.r, n: d.fiz.d, x: ed.ler() }); if (!ok && b.isConnected) b.disabled = false;
}

export default {
  desenhar(v, h) {
    const d = v.d;
    if (mudo(h)) return `${onde(d)}<h1>Desenhem no celular</h1><p>${d.pede.d > 1 ? `${d.pede.d} desenhos cada` : 'Mais um desenho cada'}. Vale qualquer coisa que ficaria bem, ou mal, numa camiseta.</p>${falta(v, h, 'entregar')}`;
    if (!d.fiz) return `${onde(d)}<h1>Você entra no próximo torneio</h1>${falta(v, h, 'desenhar')}`;
    if (d.fiz.d < d.pede.d) return `<div class="mesa" data-n="${d.fiz.d}"><div class="tema"><h1><small>${d.pede.d > 1 ? `Desenho ${d.fiz.d + 1} de ${d.pede.d}` : 'Mais um desenho'}</small>${d.ideia.d ? h.esc(d.ideia.d) : 'Desenhe o que quiser'}</h1>${h.botao(d.ideia.d ? 'Outra ideia' : 'Me dá uma ideia', 'ideia', { k: 'd' }, 'link')}</div><div id="ed"></div><button class="go" id="entregar">Entregar desenho</button></div>`;
    if (d.fiz.f < d.pede.f) return `<p class="faixa">Desenhos entregues. Vá adiantando as frases.</p>${formFrase(v, h)}`;
    return `${onde(d)}<h1>Tudo entregue</h1>${falta(v, h, 'desenhar')}`;
  },
  frases(v, h) {
    const d = v.d;
    if (mudo(h)) return `${onde(d)}<h1>Agora, as frases</h1><p>${d.pede.f} frases de camiseta cada. Ninguém sabe em que desenho elas vão parar.</p>${falta(v, h, 'escrever')}`;
    if (d.fiz && d.fiz.f < d.pede.f) return formFrase(v, h);
    return `${onde(d)}<h1>${d.fiz ? 'Frases enviadas' : 'Você entra no próximo torneio'}</h1>${falta(v, h, 'escrever')}`;
  },
  montar(v, h) {
    const d = v.d;
    if (mudo(h)) return `${onde(d)}<h1>Montem a camiseta</h1><p>Um desenho, uma frase e uma cor. Nada ali é de quem está montando.</p>${falta(v, h, 'montar')}`;
    if (!d.op) return `${onde(d)}<h1>${d.minha ? 'Camiseta na fila da luta' : 'Você entra no próximo torneio'}</h1>${falta(v, h, 'montar')}${d.minha ? `<div class="vitrine">${camiseta(h, d.minha)}</div>` : ''}`;
    const troca = (k, txt) => `<div class="troca"><button type="button" data-k="${k}" data-v="-1" aria-label="${txt} anterior">‹</button><b id="n-${k}"></b><button type="button" data-k="${k}" data-v="1" aria-label="Próximo item: ${txt}">›</button></div>`;
    return `<div class="monta" data-r="${d.r}"><h1>Monte a sua camiseta</h1><div class="vitrine" id="vitrine"></div>${troca('d', 'Desenho')}${troca('f', 'Frase')}<div class="panos">${PANOS.map((p, i) => `<button type="button" data-c="${i}" style="--pano:${p.pano}" aria-label="${p.nome}"><i></i></button>`).join('')}</div><button type="button" class="go" id="pronta">Mandar para o ringue</button></div>`;
  },
  luta(v, h) {
    const d = v.d, livre = !mudo(h) && d.posso && d.voto == null;
    const canto = (c, k) => {
      const meu = !mudo(h) && d.minhas.includes(k), voto = !mudo(h) && d.voto === k;
      const lado = `<span class="lado"><b>${livre ? 'Votar' : voto ? 'Seu voto' : meu ? 'A sua' : ''}</b><small>${d.final ? `de ${nome(d, h, c.de)}` : vitorias(h, c.v)}</small></span>`, dentro = camiseta(h, c) + lado;
      return livre ? h.botao(dentro, 'votar', { passo: d.passo, k }, `canto c${k}`) : `<div class="canto c${k} ${!mudo(h) && d.voto != null && !voto ? 'apaga' : ''}">${dentro}</div>`;
    };
    const diz = mudo(h) ? 'Votem na melhor camiseta' : !d.posso ? 'A sua está no ringue. Os outros votam' : livre ? 'Qual você vestiria?' : 'Voto enviado';
    return `<div class="placa">${onde(d)}<p><b>${diz}</b> <span class="sub">${d.votaram} de ${d.podem}</span></p></div><div class="ringue">${d.ringue.map(canto).join('')}<i class="x" aria-hidden="true">×</i></div>`;
  },
  golpe(v, h) {
    const d = v.d, r = d.res, w = r.venceu;
    return `${onde(d, r.empate ? `. <b>${r.votos[0] ? 'Empate' : 'Ninguém votou'}, passa a desafiante</b>` : '')}<div class="ringue fim-luta">${d.ringue.map((c, k) => `<div class="canto c${k} ${k === w ? 'ganhou' : 'caiu'}">${camiseta(h, c)}${k === w ? '' : '<b class="ko">K.O.</b>'}<span class="lado"><b>${h.plural(r.votos[k], 'voto', 'votos')}</b></span></div>`).join('')}</div>
      <div class="queda"><h2>${d.final ? 'Quem perdeu a final' : 'A que caiu'}</h2>${ficha(d, h, d.caiu)}${d.final ? '' : pontos(d, h)}</div>${segue(v, h, d.final ? 'Ver a grande campeã' : d.falta ? 'Próxima luta' : 'Ver a campeã')}`;
  },
  campea(v, h) {
    const d = v.d, c = d.camisa;
    return `<div class="podio">${camiseta(h, c)}<div class="dados"><p class="sub">${d.rodadas > 1 ? `Torneio ${d.r} de ${d.rodadas}, ` : 'Com '}${h.plural(c.v, 'vitória', 'vitórias')}</p><h1>Camiseta campeã</h1>${ficha(d, h, c)}${pontos(d, h)}</div></div>${segue(v, h, d.temFinal ? 'Ir para a grande final' : d.ultimo ? 'Ver o resultado' : 'Próximo torneio')}`;
  },
  fim(v, h) {
    const d = v.d, [c, ...resto] = d.camisas;
    if (!c) return `<h1>Fim de jogo</h1>${h.ranking()}`;
    return `<div class="fim"><div class="podio">${camiseta(h, c)}<div class="dados"><h1>Grande campeã</h1>${ficha(d, h, c)}${pontos(d, h)}</div></div><div class="placar">${h.ranking()}</div>
      <div class="arara">${resto.map(x => `<figure>${camiseta(h, x)}<figcaption>${nome(d, h, x.de)}${x.v ? `, ${h.plural(x.v, 'vitória', 'vitórias')}` : ''}</figcaption></figure>`).join('')}</div></div>`;
  },
  liga(v, h, app) {
    V = v; H = h; clearTimeout(rel); const d = v.d, antes = f => { if (v.fimEm) rel = setTimeout(f, Math.max(0, v.fimEm - h.agora() - 1000)); };
    if (v.tela === 'golpe' || v.tela === 'campea') { if (cena.passo !== d.passo) cena = { passo: d.passo, em: performance.now() }; app.classList.toggle('chega', performance.now() - cena.em < 300); }
    const vaga = app.querySelector('#ed');
    if (!vaga) larga();
    else {
      const k = chaveDe(d);
      if (ed?.k !== k) { larga(); const no = document.createElement('div'), e = editor(no, { chave: k }); ed = { k, no, ler: e.ler, solta: e.fim, get vazio() { return e.vazio; } }; }
      vaga.append(ed.no); cabe(vaga); document.getElementById('entregar').onclick = entrega; antes(() => { if (ed && !ed.vazio) entrega(); }); return;
    }
    const c = app.querySelector('#ff textarea');
    if (c) {
      const p = c.form; if (!c.value && rasc.id === c.id) c.value = rasc.t; c.oninput = () => { rasc = { id: c.id, t: c.value }; }; c.oninput();
      c.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); p.requestSubmit(); } };
      const usa = app.querySelector('#usa'); if (usa) usa.onclick = () => { c.value = usa.dataset.t; c.oninput(); };
      // Quem está adiantando as frases tem a etapa seguinte para acabar: o relógio só manda na dela.
      if (v.tela === 'frases') antes(() => { if (c.isConnected && c.value.trim()) h.manda('frase', { r: p.r.value, n: p.n.value, t: c.value }); }); return;
    }
    const m = app.querySelector('.monta');
    if (m) {
      const s = leSel(`${d.p}-${d.r}`), op = d.op, n = { d: op.d.length, f: op.f.length };
      const pinta = () => {
        s.d %= n.d; s.f %= n.f; m.querySelector('#vitrine').innerHTML = camiseta(h, { x: op.d[s.d], t: op.f[s.f], c: s.c });
        m.querySelector('#n-d').textContent = `Desenho ${s.d + 1} de ${n.d}`; m.querySelector('#n-f').textContent = `Frase ${s.f + 1} de ${n.f}`;
        for (const b of m.querySelectorAll('[data-c]')) b.setAttribute('aria-pressed', +b.dataset.c === s.c);
        try { sessionStorage.setItem('teeko-monta', JSON.stringify(s)); } catch {}
      };
      const manda = async () => { const b = m.querySelector('#pronta'); if (b.disabled) return; b.disabled = true; const ok = await h.manda('montar', { r: d.r, d: s.d, f: s.f, c: s.c }); if (!ok && b.isConnected) b.disabled = false; };
      m.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'pronta') return manda(); if (b.dataset.c) s.c = +b.dataset.c; else s[b.dataset.k] = (s[b.dataset.k] + +b.dataset.v + n[b.dataset.k]) % n[b.dataset.k]; pinta(); };
      pinta(); antes(() => { if (m.isConnected) manda(); });
    }
  },
};
