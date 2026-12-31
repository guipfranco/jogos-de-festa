const mudo = h => h.telao || h.assiste;
const PONTO = /^[,.!?]$/;
// Cada palavra tem sempre o mesmo papel, tirado das letras dela.
const papel = t => 'c' + [...t].reduce((s, c) => (s * 31 + c.codePointAt(0)) % 997, 7) % 6;
const maiuscula = t => t && t[0].toLocaleUpperCase('pt-BR') + t.slice(1);
const texto = pal => maiuscula(pal.reduce((s, p) => s + (s && !PONTO.test(p.t) ? ' ' : '') + p.t, ''));
// A frase colada: recorte com papel; palavra de ligação, batida à máquina. Com `quem`, a cor de quem escreveu a palavra.
const colada = (h, pal, quem) => `<span class="colada ${pal.length > 12 ? 'longa' : pal.length < 6 ? 'curta' : ''}" role="img" aria-label="${h.esc(texto(pal))}">${pal.map((p, i) => `<span class="${p.l ? PONTO.test(p.t) ? 'pt' : 'lig' : papel(p.t)}"${quem && !p.l ? ` style="--q:${p.de ? h.cor(p.de) : '#6b6250'}" data-q` : ''}>${h.esc(i ? p.t : maiuscula(p.t))}</span>`).join('')}</span>`;
const onde = d => `<p class="sub">${[`Rodada ${d.r} de ${d.rodadas}`, d.n ? `entrevista ${d.n} de ${d.de}` : '', d.vale > 100 ? 'vale o dobro' : ''].filter(Boolean).join(' · ')}</p>`;
const falta = (v, h, oque) => { const n = v.d.jogam.length - v.d.prontos.length; return `<p>${n === 1 ? 'Falta 1 pessoa' : `Faltam ${n} pessoas`} ${oque}.</p>${h.gente(v.d.jogam, v.d.prontos)}`; };
const segue = (v, h, txt) => mudo(h) ? '' : `<div class="pe gruda">${h.botao(txt, 'continuar', { passo: v.d.passo })}</div>`;
const pergunta = (h, t) => `<h1 class="perg">${h.esc(t)}</h1>`;
const nomes = (d, h, l) => l.map(id => h.esc(d.nomes[id] ?? 'Quem saiu')).join(', ').replace(/, ([^,]*)$/, ' e $1');

// Rascunho do que está sendo escrito ou montado: sobrevive à pausa, a recarregar a página e vai sozinho quando o tempo acaba.
const K = 'jobjob-rascunho';
const le = p => { try { const r = JSON.parse(sessionStorage.getItem(K)); if (r?.p === p) return r; } catch {} return { p, t: {}, l: {} }; };
const grava = r => { try { sessionStorage.setItem(K, JSON.stringify(r)); } catch {} };
let rel, cena = {};

export default {
  gelo(v, h) {
    const d = v.d;
    if (mudo(h)) return `${onde(d)}<h1>Quebra-gelo</h1><p>Respondam no celular com frases inteiras. As suas palavras vão parar na boca dos outros.</p>${falta(v, h, 'responder')}`;
    const i = d.minhas.findIndex(m => m.t == null), m = d.minhas[i];
    if (!m) return `${onde(d)}<h1>Ficha preenchida</h1>${falta(v, h, 'responder')}<div class="fichas-feitas">${d.minhas.map(x => `<div><p class="sub">${h.esc(x.p)}</p><p><b>${h.esc(x.t)}</b></p></div>`).join('')}</div>`;
    return `<p class="sub">Quebra-gelo ${i + 1} de ${d.minhas.length}</p>${pergunta(h, m.p)}
      <form data-f="responder" id="gelo" data-q="${m.q}"><input type="hidden" name="q" value="${m.q}"><label for="gelo-${d.p}-${m.q}"><b>Responda com uma frase inteira</b></label><textarea id="gelo-${d.p}-${m.q}" name="t" rows="3" maxlength="90" autocomplete="off" enterkeyhint="send" required></textarea><button class="go">Enviar</button><p class="sub">Os outros vão recortar as suas palavras.</p></form>`;
  },
  montar(v, h) {
    const d = v.d;
    if (mudo(h)) return `${onde(d)}<h1>Entrevista de emprego</h1><p>Montem no celular uma resposta com as palavras recortadas dos outros.</p>${falta(v, h, 'entregar')}`;
    const i = d.minhas.findIndex(m => !m.pal), m = d.minhas[i];
    if (!m) return `${onde(d)}<h1>${d.minhas.length ? 'Resposta entregue' : 'Você entra na próxima rodada'}</h1>${falta(v, h, 'entregar')}${d.minhas.map(x => `<div class="folha"><p>${h.esc(x.p)}</p>${colada(h, x.pal)}</div>`).join('')}`;
    return `<div class="mesa" data-q="${m.q}"><h1 class="perg">${d.minhas.length > 1 ? `<small>${i + 1} de ${d.minhas.length}</small> ` : ''}${h.esc(m.p)}</h1>
      <div class="frase" aria-live="polite" aria-label="Sua resposta"></div>
      <div class="tiras" aria-label="Palavras dos outros">${d.tiras.map((t, a) => `<div class="tira">${t.map((p, b) => `<button type="button" data-w="${a}.${b}">${h.esc(p)}</button>`).join('')}</div>`).join('')}</div>
      <div class="ligacao" aria-label="Palavras de ligação">${d.ligacao.map((p, b) => `<button type="button" data-w="-1.${b}">${h.esc(p)}</button>`).join('')}</div>
      <div class="acoes"><button type="button" id="desfaz">Desfazer</button><button type="button" class="go" id="entrega">Entregar</button></div></div>`;
  },
  votar(v, h) {
    const d = v.d, ja = d.voto != null, livre = !mudo(h) && d.posso && !ja;
    const cartas = d.lados.map(l => {
      const minha = !mudo(h) && l.k === d.meu, c = colada(h, l.pal);
      return livre && !minha ? h.botao(c, 'votar', { k: l.k, passo: d.passo }, 'folha') : `<div class="folha ${!mudo(h) && ja && d.voto !== l.k ? 'apaga' : ''}">${c}${minha ? '<small>A sua</small>' : !mudo(h) && l.k === d.voto ? '<small class="carimbo">Seu voto</small>' : ''}</div>`;
    }).join('');
    const diz = mudo(h) ? 'Alguém leia em voz alta. Quem fica com a vaga?' : !d.posso ? 'Esta entrevista é sua. Os outros estão votando.' : ja ? 'Voto enviado' : 'Leiam em voz alta. Quem merece a vaga?';
    return `${onde(d)}${pergunta(h, d.perg)}<div class="disputa d${d.lados.length}">${cartas}</div><p><b>${diz}</b> <span class="sub">${d.votaram} de ${h.plural(d.podem, 'voto', 'votos')}</span></p>${d.jogam && !livre ? h.gente(d.jogam, d.prontos) : ''}`;
  },
  revelar(v, h) {
    const d = v.d, so = d.res.length < 2, top = Math.max(...d.res.map(r => r.votos.length));
    const carta = r => {
      const fontes = [...new Set(r.pal.filter(p => !p.l).map(p => p.de))], ganhou = so || top && r.votos.length === top;
      return `<div class="folha ${ganhou ? 'ganhou' : 'perdeu'}">${colada(h, r.pal, true)}
        <p class="autor"><b>${h.esc(d.nomes[r.de] ?? 'Quem saiu')}</b><b class="pts">${r.pontos ? '+' : ''}${r.pontos}</b>${ganhou && !so ? `<b class="carimbo">${d.res.filter(x => x.votos.length === top).length > 1 ? 'Empate' : 'Contratar'}</b>` : ''}</p>
        ${so ? '' : `<p class="votos">${r.votos.length ? `${h.plural(r.votos.length, 'voto', 'votos')}: ${nomes(d, h, r.votos)}` : 'Nenhum voto'}</p>`}
        <p class="fontes">Palavras de ${fontes.map(id => `<span style="--q:${id ? h.cor(id) : '#6b6250'}">${id ? h.esc(d.nomes[id] ?? 'Quem saiu') : 'arquivo do RH'}</span>`).join(' ')}</p></div>`;
    };
    const f = d.faltou.length ? `${nomes(d, h, d.faltou)} não ${d.faltou.length > 1 ? 'apareceram' : 'apareceu'} para a entrevista.` : '';
    const diz = f || (!so && !top ? 'Ninguém votou.' : '');
    return `${onde(d)}${pergunta(h, d.perg)}<div class="disputa d${d.res.length}">${d.res.map(carta).join('')}</div>${diz ? `<p><b>${diz}</b></p>` : ''}${segue(v, h, !d.ultima ? 'Próxima entrevista' : d.r < d.rodadas ? 'Ver o placar' : 'Ver quem ficou com a vaga')}`;
  },
  placar(v, h) { return `<h1>Placar</h1>${h.ranking()}<p>${v.d.r + 1 === v.d.rodadas ? 'Vem aí a última rodada. Cada entrevista vale o dobro.' : 'Vem aí mais um quebra-gelo.'}</p>${segue(v, h, 'Próxima rodada')}`; },
  fim(v, h) {
    const d = v.d, l = v.jog.filter(j => !j.fora), m = Math.max(0, ...l.map(j => j.pontos)), g = m ? l.filter(j => j.pontos === m) : [], b = d.melhor;
    return `<div class="fim"><div class="cracha" style="--p:${g.length ? h.cor(g[0].id) : '#6b6250'}"><i></i><small>${g.length > 1 ? 'Dividem a vaga' : g.length ? 'Ficou com a vaga' : 'Vaga cancelada'}</small><h1>${g.length ? g.map(j => h.esc(j.nome)).join(' e ') : 'Ninguém passou'}</h1>${m ? `<b>${m} pontos</b>` : ''}</div>
      <div class="lado">${h.ranking()}${d.cedeu ? `<p><b>${nomes(d, h, d.cedeu.de)}</b> ${d.cedeu.de.length > 1 ? 'cederam' : 'cedeu'} mais palavras: ${d.cedeu.n}${d.cedeu.de.length > 1 ? ' cada' : ''}.</p>` : ''}</div>
      ${b ? `<div class="folha melhor"><p class="sub">Resposta da noite, de ${nomes(d, h, [b.de])}</p><p><b>${h.esc(b.p)}</b></p>${colada(h, b.pal)}</div>` : ''}</div>`;
  },
  liga(v, h, app) {
    clearTimeout(rel); const d = v.d, antes = f => { if (v.fimEm) rel = setTimeout(f, Math.max(0, v.fimEm - h.agora() - 1000)); };
    // Resultado: a frase, depois o autor, depois o carimbo. Se a tela for refeita, não repete.
    if (v.tela === 'revelar') { if (cena.passo !== d.passo) cena = { passo: d.passo, em: performance.now() }; app.querySelector('.disputa').classList.toggle('chega', performance.now() - cena.em < 300); return; }
    const c = app.querySelector('#gelo textarea');
    if (c) {
      const r = le(d.p), q = c.form.q.value; if (!c.value && r.t[q]) c.value = r.t[q];
      c.oninput = () => { r.t = { [q]: c.value }; grava(r); };
      c.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); c.form.requestSubmit(); } };
      antes(() => { if (c.isConnected && c.value.trim()) h.manda('responder', { q, t: c.value, auto: true }); });
      return;
    }
    const mesa = app.querySelector('.mesa'); if (!mesa) return;
    const q = +mesa.dataset.q, r = le(d.p), frase = mesa.querySelector('.frase'), vai = mesa.querySelector('#entrega'), volta = mesa.querySelector('#desfaz'), tiras = mesa.querySelector('.tiras');
    const palavra = ([a, b]) => a < 0 ? d.ligacao[b] : d.tiras[a]?.[b]; let l = (r.l[q] ?? []).filter(palavra);
    // Desfazer volta o último gesto, seja pôr ou tirar.
    const passos = [];
    const pinta = () => {
      frase.innerHTML = l.length ? l.map((x, i) => { const t = palavra(x); return `<button type="button" data-i="${i}" class="${x[0] < 0 ? 'lig' : papel(t)}" aria-label="Tirar ${h.esc(t)}">${h.esc(i ? t : maiuscula(t))}</button>`; }).join('') : '<p>Toque nas palavras, na ordem. Para tirar uma, toque nela aqui.</p>';
      for (const b of tiras.querySelectorAll('button')) b.disabled = l.some(x => x.join('.') === b.dataset.w);
      vai.disabled = !l.some(x => x[0] >= 0); volta.disabled = !passos.length && !l.length;
    };
    const muda = (nova, some) => { if (!some) passos.push(l); l = nova; r.l[q] = l; grava(r); pinta(); };
    mesa.onclick = e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.i) return muda(l.filter((_, i) => i !== +b.dataset.i));
      if (b === volta) return muda(passos.pop() ?? l.slice(0, -1), true);
      if (b === vai) { b.disabled = true; h.manda('montar', { q, l }).then(ok => { if (!ok && b.isConnected) b.disabled = false; }); return; }
      if (!b.dataset.w) return;
      const nova = [...l, b.dataset.w.split('.').map(Number)];
      if (nova.length > 18) return h.aviso('A resposta vai até 18 palavras.');
      if (texto(nova.map(x => ({ t: palavra(x) }))).length > 130) return h.aviso('Não cabe mais nada. Tire uma palavra.');
      muda(nova); frase.scrollTop = 1e4;
    };
    pinta();
    // Tempo acabando: vai o que já foi montado, em todas as perguntas.
    antes(() => { if (mesa.isConnected) for (const m of d.minhas) if (!m.pal && (r.l[m.q] ?? []).some(x => x[0] >= 0)) h.manda('montar', { q: m.q, l: r.l[m.q] }); });
  },
};
