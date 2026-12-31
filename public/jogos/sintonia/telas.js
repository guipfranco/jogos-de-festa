import { LINHAS, iguais } from './palavras.js';
const mudo = h => h.telao || h.assiste;
const onde = d => `<p class="sub">${d.rodadas > 1 ? `Rodada ${d.rodada} de ${d.rodadas} · ` : ''}categoria ${d.n} de 3</p>`;
const cat = d => `<h1 class="cat">${d.cat}</h1>`;
const vale = (d, n) => n === 2 ? 1 + d.estrela : n > 1 ? 1 : 0;
const pts = n => n === 1 ? '1 ponto' : n + ' pontos';
const bom = c => c?.ok === 'sim' || c?.ok === 'dupla';
// Linha ou coluna: feita, ainda possível ou perdida.
const linha = (g, l) => l.every(c => bom(g[c])) ? 'feita' : l.some(c => g[c]?.ok === 'nao') ? 'perdida' : '';
// Letra menor quando a resposta não cabe na casa.
const longa = t => t.length > 17 || t.split(/\s+/).some(p => p.length > 9) ? 'longa' : '';
const ROTULO = { sim: ', acertou', dupla: ', só vocês dois', nao: ', ninguém mais escreveu' };
// A grade com os +3 de cada linha e coluna. `toca`: casas livres viram botões, pintadas em liga().
function grade(h, g, toca) {
  const casa = c => { const x = g[c]; return toca && !x ? `<button type="button" class="casa" data-c="${c}"></button>` : `<div class="casa ${x ? (x.ok ?? 'espera') + ' ' + longa(x.t) : 'vazia'}">${x ? `<span>${h.esc(x.t)}</span>${x.ok ? `<i class="so-voz">${ROTULO[x.ok]}</i>` : ''}` : ''}</div>`; };
  const extra = i => `<div class="extra ${linha(g, LINHAS[i])}">+3</div>`;
  return `<div class="grade ${toca ? 'baixa' : ''}">${[0, 1, 2].map(l => [0, 1, 2].map(c => casa(l * 3 + c)).join('') + extra(l)).join('')}${extra(3)}${extra(4)}${extra(5)}<div></div></div>`;
}
const textos = (h, g) => g.textos.map(h.esc).join(' <small>ou</small> ');
const nomes = (h, l) => l.map(h.nome).join(', ');

// O que está sendo escrito em cada categoria: { id, casas: { casa: texto }, ativa }.
let rasc = {}, manda, fim, sel = null, selDe = '', vibrou = '';
const lista = () => Object.entries(rasc.casas).filter(x => x[1].trim()).map(([c, t]) => [+c, t.trim()]);

export default {
  categoria(v, h) {
    const d = v.d, minha = !mudo(h) && d.quem === v.eu;
    return `${onde(d)}<h1>${minha ? 'Escolha a categoria' : `${h.nome(d.quem)} escolhe a categoria`}</h1>
      <div class="cats">${d.cats.map((c, k) => minha ? h.botao(c, 'categoria', { id: d.id, k }, 'opcao') : `<div class="opcao">${c}</div>`).join('')}</div>
      ${!mudo(h) && d.n > 1 ? `<p class="sub">Sua grade até aqui</p>${grade(h, d.grade)}` : ''}`;
  },
  escrever(v, h) {
    const d = v.d, falta = d.jogam.length - d.foi.length;
    if (mudo(h)) return `${onde(d)}${cat(d)}<p>Escrevam no celular três respostas que os outros também escreveriam.</p>${h.gente(d.jogam, d.foi)}`;
    if (d.fui) { const g = [...d.grade]; for (const [c, t] of d.rasc) g[c] = { t, ok: null }; return `${onde(d)}<h1>Respostas enviadas</h1><p>${falta === 1 ? 'Falta uma pessoa.' : `Faltam ${falta} pessoas.`} Não conte o que escreveu.</p>${h.gente(d.jogam, d.foi)}${grade(h, g)}`; }
    // Nada aqui depende dos outros: a tela não se refaz enquanto a pessoa digita, e o teclado não pisca.
    return `<div class="escreve">${cat(d)}<input id="resp-${d.id}" class="campo" maxlength="24" autocomplete="off" autocapitalize="sentences" enterkeyhint="next">
      ${grade(h, d.grade, true)}<p class="dica sub" role="status"></p><button type="button" class="go envia">Enviar as três</button></div>`;
  },
  mostrar(v, h) {
    const d = v.d, sos = d.gs[0].quem.length < 2, g = d.gs[0], n = g.quem.length, ganho = vale(d, n);
    const pe = mudo(h) ? '' : `<div class="pe">${h.botao('Próxima', 'adiante', { id: d.id, passo: d.passo }, '')}</div>`;
    const topo = `<p class="sub">${d.cat}</p>`;
    if (sos) return `${topo}<h1>Ninguém mais escreveu</h1><ul class="sos ${d.gs.length > 12 ? 'cheio' : ''}">${d.gs.map((x, i) => `<li style="--i:${i}"><b>${h.esc(x.textos[0])}</b><small>${h.nome(x.quem[0])}</small></li>`).join('')}</ul>${pe.replace('"pe"', '"pe fixo"')}`;
    const eu = !mudo(h) && g.quem.includes(v.eu);
    return `${topo}<div class="cartao junto ${n === 2 ? 'dupla' : ''}" style="--n:${n}"><strong>${h.esc(g.textos[0])}</strong><ul>${g.quem.map((id, i) => `<li style="--p:${h.cor(id)};--i:${i}">${h.nome(id)}</li>`).join('')}</ul>
      <p class="saldo">${n === 2 ? '<b>Pensaram igual!</b> Só duas pessoas.' : `${n} pessoas.`} <span class="cada">${pts(ganho)} para cada.</span></p></div>${eu ? `<p class="eu">Você ganhou ${pts(ganho)}.</p>` : ''}${pe}`;
  },
  conferir(v, h) {
    const d = v.d, juntos = d.gs.filter(g => g.quem.length > 1), sos = d.gs.filter(g => g.quem.length < 2), toca = !mudo(h);
    const item = g => { const n = g.quem.length, m = `<b>${textos(h, g)}</b><small>${nomes(h, g.quem)}</small>${n > 1 ? `<em>${n === 2 && toca ? 'Dupla, ' : ''}+${vale(d, n)}</em>` : ''}`, cls = `item ${n === 2 ? 'dupla' : n > 1 ? 'sim' : ''}`;
      return toca ? `<button type="button" class="${cls}" data-g="${g.g}" ${g.separa ? 'data-separa' : ''} aria-pressed="false">${m}</button>` : `<div class="${cls}">${m}</div>`; };
    return `${onde(d)}${cat(d)}${d.gs.length ? '' : '<p>Ninguém escreveu nada.</p>'}
      ${toca && d.gs.length > 1 ? '<p class="junta" role="status"></p>' : ''}
      ${juntos.length ? `<div class="itens ${d.gs.length > 12 ? 'cheio' : ''}">${juntos.map(item).join('')}</div>` : ''}
      ${sos.length ? `<p class="sub">Ninguém mais escreveu</p><div class="itens soltos ${d.gs.length > 12 ? 'cheio' : ''}">${sos.map(item).join('')}</div>` : ''}
      ${toca ? `<p class="sub">Sua grade</p>${grade(h, d.grade)}<div class="pe fixo"><button type="button" class="separa" hidden>Separar</button>${h.botao(d.n < 3 ? 'Tudo certo, próxima' : 'Tudo certo, ver o placar', 'proxima', { id: d.id }, 'go', `id="certo" data-libera="${d.libera}"`)}</div>` : ''}`;
  },
  placar(v, h) {
    const d = v.d, ponto = id => v.jog.find(j => j.id === id)?.pontos ?? 0, l = [...d.somas].sort((a, b) => ponto(b.id) - ponto(a.id));
    return `${d.rodadas > 1 ? `<p class="sub">Rodada ${d.rodada} de ${d.rodadas}</p>` : ''}<h1>Placar</h1><ul class="somas">${l.map(s => `<li><div class="mini" aria-hidden="true">${s.casas.map(c => `<i class="${c}"></i>`).join('')}</div>
      <div><b>${h.nome(s.id)}</b><small>${[h.plural(s.acertos, 'acerto', 'acertos'), s.duplas ? h.plural(s.duplas, 'dupla', 'duplas') : '', s.linhas ? h.plural(s.linhas, 'linha', 'linhas') : ''].filter(Boolean).join(', ')}</small></div><div class="tot"><b>${ponto(s.id)}</b><small>+${s.total}</small></div></li>`).join('')}</ul>
      ${mudo(h) ? '' : `<div class="pe">${h.botao(d.ultima ? 'Ver quem ganhou' : 'Próxima rodada', 'proxima', { id: d.id })}</div>`}`;
  },
  fim(v, h) {
    const top = Math.max(0, ...v.jog.filter(j => !j.fora).map(j => j.pontos)), g = v.jog.filter(j => !j.fora && j.pontos === top), n = Math.max(0, ...v.d.pares.map(p => p.n)), p = v.d.pares.filter(x => x.n === n);
    const quem = g.map(j => h.nome(j.id)), todos = quem.length > 1 ? quem.slice(0, -1).join(', ') + ' e ' + quem.at(-1) : quem[0];
    return `${!top ? '<h1>Ninguém pensou igual</h1>' : `<div class="venceu" style="--p:${h.cor(g[0].id)}"><h1>${todos} ${g.length > 1 ? 'empataram' : 'ganhou'}</h1><p>${pts(top)}</p></div>`}${h.ranking()}${n > 1 && p.length < 3 ? `<div class="cartao melhor"><small>Quem mais pensou igual</small>${p.map(x => `<b>${x.ids.map(h.nome).join(' e ')}</b>`).join('')}<span>${n} respostas que mais ninguém escreveu</span></div>` : ''}`;
  },
  liga(v, h, app) {
    clearTimeout(fim); const d = v.d;
    if (v.tela === 'mostrar' && d.gs[0].quem.length === 2 && d.gs[0].quem.includes(v.eu) && vibrou !== d.id + d.passo) { vibrou = d.id + d.passo; if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([60, 60, 120]); }
    // "Tudo certo" abre depois de uns segundos, para o toque em "Próxima" não pular a conferência.
    const certo = app.querySelector('#certo');
    if (certo) { const txt = certo.textContent, abre = () => { const falta = certo.dataset.libera - h.agora() + 150; certo.disabled = falta > 0; certo.textContent = falta > 0 ? 'Confiram antes de seguir' : txt; if (falta > 0) fim = setTimeout(abre, falta); }; abre(); }
    if (app.querySelector('.junta')) return ligaJunta(d, h, app);
    const campo = app.querySelector('.campo'); if (campo) ligaEscreve(v, h, app, campo);
  },
};

function ligaEscreve(v, h, app, campo) {
  const d = v.d, livres = [...app.querySelectorAll('.casa[data-c]')], dica = app.querySelector('.dica'), envia = app.querySelector('.envia');
  if (rasc.id !== d.id) rasc = { id: d.id, casas: Object.fromEntries(d.rasc), ativa: null };
  const C = rasc.casas, cheia = c => !!C[c]?.trim(), quantas = () => lista().length;
  const vaga = () => { const l = livres.map(b => +b.dataset.c), i = l.indexOf(rasc.ativa); return [...l.slice(i + 1), ...l.slice(0, i + 1)].find(c => !cheia(c)); };
  if (rasc.ativa == null) rasc.ativa = quantas() < 3 ? vaga() : lista()[0][0];
  const repetida = () => { const t = C[rasc.ativa]?.trim(); return t && [...d.grade.filter(Boolean).map(x => x.t), ...lista().filter(x => x[0] !== rasc.ativa).map(x => x[1])].some(o => iguais(o, t)); };
  const salva = () => { clearTimeout(manda); if (campo.isConnected) h.manda('rascunho', { id: d.id, casas: lista() }); };
  const pinta = () => {
    const n = quantas(), rep = repetida();
    for (const b of livres) { const c = +b.dataset.c, t = C[c] ?? ''; b.innerHTML = `<span>${h.esc(t)}</span>`; b.className = `casa ${cheia(c) ? 'minha' : ''} ${c === rasc.ativa ? 'ativa' : ''} ${longa(t)}`; b.setAttribute('aria-label', `Casa ${c + 1}${t ? ': ' + t : ', vazia'}`); b.setAttribute('aria-pressed', c === rasc.ativa); }
    const i = lista().findIndex(x => x[0] === rasc.ativa); campo.placeholder = `${n >= 3 || i >= 0 ? 'Resposta' : ['Primeira', 'Segunda', 'Terceira'][n] + ' resposta'}`; campo.setAttribute('aria-label', campo.placeholder); campo.enterKeyHint = n >= 3 ? 'done' : 'next';
    dica.textContent = rep ? 'Essa você já escreveu nesta grade.' : n >= 3 ? 'Para trocar de casa, toque numa vazia.' : 'Toque numa casa para escolher onde vai.'; dica.classList.toggle('ruim', !!rep);
    envia.disabled = n !== 3 || !!rep; envia.textContent = n === 3 ? 'Enviar as três' : n === 2 ? 'Falta uma' : `Faltam ${3 - n}`;
  };
  const vai = c => { rasc.ativa = c; campo.value = C[c] ?? ''; pinta(); };
  if (campo.value !== (C[rasc.ativa] ?? '')) campo.value = C[rasc.ativa] ?? ''; pinta();
  campo.oninput = () => { C[rasc.ativa] = campo.value; pinta(); clearTimeout(manda); manda = setTimeout(salva, 1200); };
  campo.onkeydown = e => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); if (!cheia(rasc.ativa) || repetida()) return; salva(); quantas() < 3 ? vai(vaga()) : campo.blur(); };
  for (const b of livres) {
    b.onmousedown = e => e.preventDefault(); // não tira o foco do campo: o teclado fica aberto
    b.onclick = () => {
      const c = +b.dataset.c; if (c === rasc.ativa) return campo.focus();
      // Com as três escritas, tocar numa casa vazia leva a resposta para lá.
      if (!cheia(c) && quantas() >= 3) { C[c] = C[rasc.ativa]; delete C[rasc.ativa]; vai(c); return salva(); }
      vai(c); if (!cheia(c)) campo.focus(); salva();
    };
  }
  envia.onclick = async () => { clearTimeout(manda); envia.disabled = true; await h.manda('enviar', { id: d.id, casas: lista() }); if (envia.isConnected) pinta(); };
  // Acabando o tempo, o que está escrito vai sozinho.
  if (v.fimEm) fim = setTimeout(salva, Math.max(0, v.fimEm - h.agora() - 1000));
}

function ligaJunta(d, h, app) {
  const itens = [...app.querySelectorAll('[data-g]')], diz = app.querySelector('.junta'), separa = app.querySelector('.separa');
  if (selDe !== d.id || !itens.some(b => +b.dataset.g === sel)) sel = null; selDe = d.id;
  const pinta = () => {
    for (const b of itens) b.setAttribute('aria-pressed', +b.dataset.g === sel);
    diz.textContent = sel == null ? 'Duas valem a mesma coisa? Toque nas duas para juntar.' : 'Agora toque na outra, para juntar.'; diz.classList.toggle('viva', sel != null);
    separa.hidden = !itens.some(b => +b.dataset.g === sel && 'separa' in b.dataset);
  };
  for (const b of itens) b.onclick = () => { const g = +b.dataset.g; if (sel == null) sel = g; else { if (sel !== g) h.manda('juntar', { id: d.id, x: sel, y: g }); sel = null; } pinta(); };
  separa.onclick = () => { h.manda('separar', { id: d.id, x: sel }); sel = null; pinta(); };
  pinta();
}
