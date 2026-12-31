import { anima, editor, svg } from './desenho.js';
const mudo = h => h.telao || h.assiste;
const NADA = ['O lápis quebrou bem na hora.', 'Acabou a tinta da caneta.', 'O cachorro comeu esta página.', 'Obra minimalista. Ou não deu tempo.', 'Foi buscar gelo e não voltou.', 'Esta página está em reforma.'];
// Também muda o HTML quando a etapa está fechando: é o que faz a base chamar liga(), que manda o que está na tela.
const ACABOU = 'Acabou o tempo, mandando';
const chaveDe = d => `rabisco-${d.p}-${d.passo}`, nome = (d, h, id) => h.esc(d.nomes[id] ?? 'Quem saiu');
const folha = (x, h, t) => `<div class="folha">${svg(x, t)}</div>`;
const linhas = (x, h, cls = '') => `<p class="linhas ${cls} ${x.length > 50 ? 'longa' : ''}">${h.esc(x)}</p>`;
const espera = (v, h) => { const d = v.d, falta = d.jogam.filter(id => !d.prontos.includes(id)).length; return `<p>${d.fechando ? 'Recolhendo os cadernos.' : `${falta === 1 ? 'Falta' : 'Faltam'} ${h.plural(falta, 'pessoa', 'pessoas')}.`}</p>${h.gente(d.jogam, d.prontos)}`; };
const onde = d => `<p class="sub">${d.ultima ? 'Última frase' : `Troca ${d.passo} de ${d.total}`}</p>`;
const volta = (d, h) => d.fiz ? `<div class="pe">${h.botao(d.fiz === 'desenho' ? 'Voltar a desenhar' : 'Mudar o que escrevi', 'reabrir', { passo: d.passo }, '')}</div>` : '';
const escreve = (v, rotulo, botao, dica) => `<form id="escreve"><textarea id="frase-${v.d.p}-${v.d.passo}" rows="2" maxlength="80" autocomplete="off" enterkeyhint="send" aria-label="${rotulo}" placeholder="${dica}"></textarea><button class="go">${v.d.fechando ? ACABOU : botao}</button></form>`;

// Uma página do caderno, na apresentação: em cima o que a pessoa recebeu, embaixo o que ela fez.
function pagina(d, h, { i, antes, pag = 1 }) {
  const quem = `<b>${nome(d, h, i.por)}</b>`;
  if (i.t === 'nada') return `<div class="pg vazia"><p class="fez">${quem} deixou em branco</p><div class="folha branca"><p>${NADA[(i.por * 7 + pag) % NADA.length]}</p></div></div>`;
  if (i.t === 'desenho') return `<div class="pg des"><p class="cita">“${h.esc(antes.x)}”</p><p class="fez">${quem} desenhou</p>${folha(i.x, h, 'Desenho de ' + (d.nomes[i.por] ?? ''))}</div>`;
  if (!antes) return `<div class="pg so"><p class="fez">${i.auto ? `${quem} não escreveu, e o caderno escolheu` : `${quem} começou com`}</p>${linhas(i.x, h, 'nova')}</div>`;
  return `<div class="pg fr">${folha(antes.x, h, 'Desenho')}<p class="fez">${quem} viu</p>${linhas(i.x, h, 'nova')}</div>`;
}

// No fim, a TV mostra um dos melhores momentos por vez.
const PASSA = 5000;
let roda, ed = null, rel, rel15, olho, V, H, mandando = '', cena = {}, visto = '';
const texto = () => document.querySelector('#escreve textarea');
const rasc = 'rabisco-texto', le = () => { try { return JSON.parse(sessionStorage.getItem(rasc)) ?? {}; } catch { return {}; } };
function guarda(c) { try { sessionStorage.setItem(rasc, JSON.stringify({ id: c.id, t: c.value })); } catch {} }
// O desenho entregue fica guardado até a etapa acabar, para quem quiser voltar a ele.
function limpa(k) { try { for (const x of Object.keys(sessionStorage)) if (x.startsWith('desenho:rabisco-') && x !== 'desenho:' + k) sessionStorage.removeItem(x); } catch {} }
// Manda o que está na tela. `so`: foi o relógio, não o dedo.
async function entrega(so, vez = 0) {
  clearTimeout(rel); const d = V?.d, passo = d?.passo, k = d && chaveDe(d), c = texto(), des = !c && ed?.k === k && document.getElementById('entregar');
  if (!c && !des || mandando === k) return;
  const x = des ? (ed.vazio ? null : ed.ler()) : c.value.trim() || null;
  if (x === null && !d.fechando) { if (!so) H.aviso(des ? 'Desenhe alguma coisa primeiro.' : 'Escreva alguma coisa primeiro.'); return; }
  mandando = k; const b = document.querySelector('#entregar,#escreve button'); if (b) b.disabled = true;
  const ok = await H.manda('entregar', { passo, ...(x === null ? { nada: true } : { x }), ...(vez ? { vez } : {}) }); mandando = '';
  if (ok) return;
  if (b?.isConnected) b.disabled = false;
  // Pelo relógio, insiste enquanto a etapa ainda está aberta.
  if (so && vez < 8) rel = setTimeout(() => { if (V.d.passo === passo && V.d.p === d.p) entrega(true, vez + 1); }, 450);
}

// A folha é o maior quadrado que cabe com as ferramentas (104 px) entre a frase e o botão.
function cabe(vaga) { olho?.disconnect(); olho = new ResizeObserver(() => { if (vaga.clientHeight) ed?.no.firstChild.style.setProperty('width', Math.min(vaga.clientWidth, Math.max(230, vaga.clientHeight - 104)) + 'px'); }); olho.observe(vaga); }

export default {
  frase(v, h) {
    const d = v.d;
    if (mudo(h)) return `<h1>Cada um começa um caderno com uma frase</h1>${espera(v, h)}`;
    if (!d.sug) return `<h1>Caderno começado</h1>${espera(v, h)}${volta(d, h)}`;
    return `<h1>Comece com uma frase</h1><p>Alguém vai ter que desenhar isso.</p>${escreve(v, 'Sua frase', 'Começar o caderno', 'Escreva a sua ou escolha embaixo')}<div class="pilha">${d.sug.map(s => `<button type="button" class="sug">${h.esc(s)}</button>`).join('')}</div>`;
  },
  caderno(v, h) {
    const d = v.d, r = d.recebi;
    if (mudo(h)) return `${onde(d)}<h1>${{ desenho: 'Desenhem a frase que chegou', frase: 'Escrevam o que estão vendo no desenho', misto: 'Chegou frase, desenhe. Chegou desenho, escreva' }[d.fazem]}</h1>${espera(v, h)}`;
    if (!r) return `${onde(d)}<h1>${d.ultima && !d.fiz ? 'Falta uma frase em alguns cadernos' : d.passo >= d.total ? 'Entregue. Já vamos abrir os cadernos' : 'Entregue. O próximo caderno já vem'}</h1>${espera(v, h)}${volta(d, h)}`;
    if (r.t === 'frase') return `<div class="mesa"><h1 class="tema ${r.x.length > 40 ? 'longa' : ''}"><small>Desenhe</small> ${h.esc(r.x)}</h1><div id="ed"></div><button class="go" id="entregar">${d.fechando ? ACABOU : 'Entregar desenho'}</button></div>`;
    return `<div class="olha"><h1>O que é isto?</h1>${folha(r.x, h, 'Desenho que você recebeu')}${escreve(v, 'O que você está vendo', 'Entregar', 'Escreva o que está vendo')}</div>`;
  },
  pagina(v, h) {
    const d = v.d, meu = !mudo(h) && v.eu === d.dono, dono = h.J(d.dono), some = !dono || dono.on === false, ult = d.pag === d.paginas - 1;
    const b = h.botao(ult ? 'Votar no melhor momento' : 'Virar a página', 'virar', { pagina: d.pagina });
    return `<div class="cab"><h2>Caderno de ${nome(d, h, d.dono)}</h2><p class="sub">Caderno ${d.vez + 1} de ${d.de}</p></div><div class="pontos" role="img" aria-label="Página ${d.pag + 1} de ${d.paginas}">${Array.from({ length: d.paginas }, (_, i) => `<i class="${i <= d.pag ? 'foi' : ''}"></i>`).join('')}</div>
      ${pagina(d, h, d)}${mudo(h) ? '' : `<div class="pe">${meu || some ? b : `<p class="sub" id="vira">${nome(d, h, d.dono)} vira a página.</p><div id="socorro" hidden>${b}</div>`}</div>`}`;
  },
  voto(v, h) {
    const d = v.d, livre = !mudo(h) && d.jogam.includes(v.eu) && d.voto == null;
    const cartas = d.itens.map((i, k) => {
      const minha = !mudo(h) && i.por === v.eu, dentro = `${i.t === 'desenho' ? svg(i.x, 'Desenho') : `<span class="tx">${i.t === 'nada' ? 'Em branco' : h.esc(i.x)}</span>`}<span class="de">${nome(d, h, i.por)}${minha ? ' (você)' : ''}</span>`;
      return livre && !minha && k && i.t !== 'nada' ? h.botao(dentro, 'votar', { vez: d.vez, i: k }, 'mini') : `<div class="mini ${d.voto === k && !mudo(h) ? 'escolhi' : livre || !k || i.t === 'nada' ? 'apaga' : ''}">${dentro}</div>`;
    }).join('');
    return `<div class="cab"><h1>${livre || mudo(h) ? 'Qual foi o melhor momento?' : 'Voto dado'}</h1><p class="sub">Caderno de ${nome(d, h, d.dono)}</p></div>${livre ? '' : h.telao && d.itens.length > 8 ? `<p>${d.prontos.length} de ${h.plural(d.jogam.length, 'voto', 'votos')}</p>` : h.gente(d.jogam, d.prontos)}<div class="album ${d.itens.length > 8 ? 'cheio' : ''}">${cartas}</div>`;
  },
  fim(v, h) {
    const d = v.d;
    if (!d.top.length) return '<h1>Fim dos cadernos</h1><p>Ninguém votou, então todo mundo ganhou.</p>';
    return `<h1>${d.top.length > 1 ? 'Os melhores momentos' : 'O melhor momento'}</h1><div class="top">${d.top.map((i, k) => `<section class="${k ? '' : 'viva'}"><p class="votos">${h.plural(i.votos, 'voto', 'votos')}</p>${pagina(d, h, { i, antes: i.antes })}</section>`).join('')}</div><div class="quadro"><h2>Votos recebidos</h2>${h.ranking()}</div>`;
  },
  liga(v, h, app) {
    V = v; H = h; clearTimeout(rel); clearTimeout(rel15); clearInterval(roda); const d = v.d, agora = performance.now();
    // Mesma etapa com outro conteúdo: a base só volta ao topo quando muda o nome da tela.
    const k = [v.tela, d.p, d.passo, d.pagina, d.vez, !!d.recebi].join(); if (k !== visto) { if (visto) scrollTo(0, 0); if (visto && d.recebi) navigator.vibrate?.(60); visto = k; }
    limpa(chaveDe(d));
    const momentos = v.tela === 'fim' && h.telao ? [...app.querySelectorAll('.top section')] : [];
    if (momentos.length > 1) {
      if (cena.k !== k) cena = { k, em: agora }; let qual = -1;
      const passa = () => {
        if (!momentos[0].isConnected) return clearInterval(roda);
        const t = performance.now() - cena.em, i = Math.floor(t / PASSA) % momentos.length; if (i === qual) return; qual = i;
        momentos.forEach((m, n) => m.classList.toggle('viva', n === i)); const des = momentos[i].querySelector('.des .desenho'); if (des) anima(des, { desde: t % PASSA });
      };
      passa(); roda = setInterval(passa, 200);
    }
    if (v.tela === 'pagina') {
      const des = app.querySelector('.des .desenho');
      if (cena.k !== k) cena = { k, em: agora };
      app.querySelector('.pg').classList.toggle('chega', agora - cena.em < 500);
      if (des) anima(des, { desde: agora - cena.em });
      if (app.querySelector('#socorro')) rel15 = setTimeout(() => { const s = document.getElementById('socorro'); if (s) { s.hidden = false; document.getElementById('vira').hidden = true; } }, Math.max(0, 15000 - (agora - cena.em)));
      return;
    }
    const vaga = app.querySelector('#ed');
    if (vaga) {
      const chave = chaveDe(d);
      if (ed?.k !== chave) { ed?.solta(); const no = document.createElement('div'), e = editor(no, { chave, mudou: () => {} }); ed = { k: chave, no, ler: e.ler, solta: e.fim, get vazio() { return e.vazio; } }; }
      vaga.append(ed.no); cabe(vaga); document.getElementById('entregar').onclick = () => entrega(false);
    } else if (ed) { ed.solta(); ed = null; }
    const c = texto();
    if (c) {
      const g = le(); if (!c.value && g.id === c.id) c.value = g.t;
      c.oninput = () => guarda(c); c.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); entrega(false); } };
      c.form.onsubmit = e => { e.preventDefault(); c.blur(); entrega(false); };
      const marca = () => { for (const b of app.querySelectorAll('.sug')) b.setAttribute('aria-pressed', b.textContent === c.value); }; marca(); c.addEventListener('input', marca);
      for (const b of app.querySelectorAll('.sug')) b.onclick = () => { c.value = b.textContent; guarda(c); marca(); };
    }
    if (c || vaga) { if (d.fechando) entrega(true); else if (v.fimEm) rel = setTimeout(() => entrega(true), Math.max(0, v.fimEm - h.agora()) + 150); }
  },
};
