import { GESTO, TIPOS } from './tipos.js';
// aberta: a ordem cuja carta a pessoa abriu, com a etapa. A carta fecha sozinha quando a etapa muda.
let aberta = '', marcado = '', rel = 0, tocou = '', som = null;
const joga = h => !h.assiste && !h.telao, chave = v => v.tela + v.d.n;
// iPhone não vibra pelo navegador: o bipe cobre. O som só é liberado depois de um toque na tela.
if (typeof document !== 'undefined') document.addEventListener('pointerdown', () => { try { som ??= new AudioContext(); if (som.state === 'suspended') som.resume(); } catch {} });
function bipe(f, seg) { if (som?.state !== 'running') return; const o = som.createOscillator(), g = som.createGain(), t = som.currentTime; o.frequency.value = f; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + seg); o.connect(g).connect(som.destination); o.start(t); o.stop(t + seg); }

const onde = v => `<p class="sub">Disfarce ${v.d.r} de ${v.d.de}${v.d.o ? ` · Ordem ${v.d.o} de ${v.d.max}` : ''}</p>`;
// Igual para quem sabe e para quem finge: mesma moldura, mesma letra, mesma altura.
const carta = v => { const a = aberta === chave(v); return `<button class="carta" id="carta" aria-expanded="${a}"><span class="tapada" ${a ? 'hidden' : ''}>Toque para ver</span><span class="segredo" ${a ? '' : 'hidden'}></span></button>`; };
const pe = (v, h, t) => joga(h) ? `<div class="pe">${h.botao(t, 'continuar', { n: v.d.n })}</div>` : '';
const livres = (v, h) => v.d.livres.length ? `<p class="sub">Já se sabe que não finge: ${v.d.livres.map(h.nome).join(', ')}.</p>` : '';
function votos(d, h) {
  const por = {}; for (const [q, em] of Object.entries(d.votos)) (por[em] ??= []).push(+q);
  const l = Object.entries(por).sort((a, b) => b[1].length - a[1].length);
  return l.length ? `<ul class="votos">${l.map(([em, q]) => `<li style="--p:${h.cor(+em)}"><b>${h.nome(+em)}</b><b>${h.plural(q.length, 'voto', 'votos')}</b><small>De ${q.map(h.nome).join(', ')}</small></li>`).join('')}</ul>` : '<p>Ninguém votou.</p>';
}

export default {
  roda: (v, h) => `${onde(v)}${v.d.aviso ? `<p class="nota">${h.esc(v.d.aviso)}</p>` : ''}<h1>Fiquem em roda, todos se vendo</h1><p>Cada um vai receber uma ordem no celular. Uma pessoa não recebe e finge.</p><p>Leia sem mostrar a ninguém. Na contagem, levante os olhos: o gesto é de todos juntos, no “já”.</p>${pe(v, h, 'Estamos prontos')}`,
  ler: (v, h) => `${onde(v)}<h1>${TIPOS[v.d.tipo].nome}</h1>${joga(h) ? `<p>Leia em segredo e espere a contagem.</p>${carta(v)}` : '<p>Todos estão lendo a ordem no celular. A contagem já vem.</p>'}${v.d.o === 1 && v.d.r > 1 ? '<p class="sub">Novo sorteio: qualquer um pode estar fingindo, até quem já fingiu.</p>' : livres(v, h)}`,
  agir: (v, h) => `<div class="agir" data-n="${v.d.n}"><div class="conta"><p>${TIPOS[v.d.tipo].na}</p><b id="num" role="timer"></b><p>Olhe para a roda. Faça no “já”.</p>${joga(h) ? carta(v) : ''}</div><div class="ja" hidden><b>Já!</b><p>${TIPOS[v.d.tipo].segura}</p><p class="olhe">Olhe para todo mundo</p><i><i id="barra"></i></i></div></div>`,
  votar: (v, h) => {
    const d = v.d, t = `${onde(v)}<p class="sub">A ordem era</p><h1 class="ordem">${h.esc(d.ordem)}</h1>`, n = `<p class="sub">${d.quantos} de ${d.total} já votaram. Para pegar: ${d.precisa} votos na mesma pessoa.</p>`;
    if (!joga(h) || d.votei) return `${t}<p>${d.votei ? 'Seu voto foi enviado. Continuem a conversa.' : 'Alguém leia em voz alta. Cobrem explicações e votem no celular.'}</p>${n}${livres(v, h)}`;
    const g = v.jog.filter(j => !j.fora && j.id !== v.eu && !d.livres.includes(j.id));
    return `${t}<p>Alguém leia em voz alta. Cobrem explicações: quem está fingindo?</p><form data-f="votar" class="cresce"><div class="escolhas ${g.length > 4 ? 'duas' : ''}">${g.map(j => `<label><input type="radio" name="em" value="${j.id}" required ${marcado === d.n + '-' + j.id ? 'checked' : ''}><span>${h.esc(j.nome)}</span></label>`).join('')}</div>${n}<div class="pe"><button class="go">Votar</button></div></form>`;
  },
  resultado: (v, h) => {
    const d = v.d;
    if (!d.acabou) return `${onde(v)}<h1>${d.acusado ? `${h.nome(d.acusado)} não finge` : 'Ninguém foi pego'}</h1><p>${d.acusado ? 'Vocês erraram. Quem finge continua na roda.' : `Eram precisos ${d.precisa} votos na mesma pessoa. Quem finge continua na roda.`}</p>${votos(d, h)}${pe(v, h, 'Próxima ordem')}`;
    const nome = h.nome(d.finge);
    return `${onde(v)}<h1>${d.pego ? `Pegaram ${nome}` : `${nome} fingiu e escapou`}</h1>${!d.pego && d.acusado ? `<p>Vocês acusaram ${h.nome(d.acusado)}, que não fingia.${d.o < d.max ? ' Só sobraram dois suspeitos.' : ''}</p>` : ''}<p>${nome}, conte como você se virou.</p>${h.telao && Object.keys(d.ganhos).length > 5 ? `<p>Votaram em ${nome}: ${Object.keys(d.votos).filter(q => d.votos[q] === d.finge).map(q => h.nome(+q)).join(', ') || 'ninguém'}.</p>` : votos(d, h)}<ol class="rank pts">${v.jog.filter(j => !j.fora).sort((a, b) => b.pontos - a.pontos).map(j => `<li><span>${h.esc(j.nome)}<small>${motivo(d, j.id, h)}</small></span><b class="mais">${d.ganhos[j.id] ? '+' + d.ganhos[j.id] : '0'}</b><b>${j.pontos}</b></li>`).join('')}</ol>${pe(v, h, d.r < d.de ? 'Próximo disfarce' : 'Ver o resultado final')}`;
  },
  liga(v, h, app) {
    clearInterval(rel);
    // O texto entra e sai do HTML com o toque; a letra e a altura são as mesmas para todos.
    const c = app.querySelector('#carta');
    if (c) { const s = c.querySelector('.segredo'), t = c.querySelector('.tapada'), mostra = a => { c.setAttribute('aria-expanded', a); s.hidden = !a; t.hidden = a; s.textContent = a ? v.d.carta : ''; }; mostra(aberta === chave(v)); c.onclick = () => { const a = aberta !== chave(v); aberta = a ? chave(v) : ''; mostra(a); }; }
    for (const i of app.querySelectorAll('.escolhas input')) i.onchange = () => marcado = v.d.n + '-' + i.value;
    const vibra = p => { if (joga(h) && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(p); };
    // Aviso de ordem nova, igual em todos os aparelhos.
    if (v.tela === 'ler' && tocou !== 'ler' + v.d.n) { tocou = 'ler' + v.d.n; vibra(80); }
    if (v.tela !== 'agir') return;
    const q = s => app.querySelector(s), f = () => {
      // Na pausa e ao encerrar, a base troca a tela sem chamar liga.
      if (!q('#num')) return clearInterval(rel);
      const falta = (v.fimEm - h.agora()) / 1000 - GESTO, ja = falta <= 0, n = ja ? 0 : Math.ceil(falta), k = v.d.n + '-' + n;
      q('.conta').hidden = ja; q('.ja').hidden = !ja; q('#num').textContent = n; app.classList.toggle('valendo', ja);
      if (ja) q('#barra').style.width = Math.max(0, 100 * (1 + falta / GESTO)) + '%';
      if (tocou === k) return; tocou = k;
      // Quem abriu a tela com o gesto já no meio não leva o susto atrasado.
      if (ja && falta < -1) return;
      if (ja) vibra(500); else if (n <= 3) vibra(60);
      if (v.cfg.som !== 'nao' && n <= 3) bipe(ja ? 880 : 440, ja ? .7 : .15);
    };
    f(); rel = setInterval(f, 40);
  },
};
// Por que o ponto veio.
function motivo(d, id, h) {
  const n = d.ganhos[id] ?? 0;
  if (id === d.finge) { const o = d.pego ? d.o - 1 : d.o; return o ? `Fingiu e passou por ${h.plural(o, 'ordem', 'ordens')}${d.pego ? '' : ', e escapou'}` : 'Fingiu e caiu logo na primeira'; }
  const bonus = d.pego && d.votos[id] === d.finge ? 1 : 0; return n ? h.plural(n - bonus, 'voto certo', 'votos certos') + (bonus ? ', e ajudou a pegar' : '') : 'Não votou em quem fingia';
}
