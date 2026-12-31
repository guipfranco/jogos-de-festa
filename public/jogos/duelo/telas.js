const fala = (h, f) => h.esc(f).replace(/_{3,}/g, '<span class="vao" role="img" aria-label="lacuna"></span>');
const frase = (h, f) => `<h1 class="frase">${fala(h, f)}</h1>`;
const mudo = h => h.telao || h.assiste;
const vale = d => d.final ? `cada voto vale ${50 * d.peso}` : d.peso > 1 ? `vale ${d.peso === 2 ? 'o dobro' : 'o triplo'}` : '';
const onde = d => `<p class="sub">${[d.final ? 'Final' : `Rodada ${d.rodada} de ${d.rodadas}`, d.n && !d.final ? `${d.todos ? 'frase' : 'duelo'} ${d.n} de ${d.de}` : '', vale(d)].filter(Boolean).join(' · ')}</p>`;
// Quantas respostas dividem a tela decide as colunas do telão.
const lados = n => `lados ${n > 2 ? 'muitos' : ''} ${n > 6 ? 'n12' : n > 4 ? 'n6' : ''}`;
const segue = (v, h, txt) => mudo(h) ? '' : `<div class="pe">${h.botao(txt, 'continuar', { passo: v.d.passo })}</div>`;

// Rascunho: o que foi digitado sobrevive à pausa e vai sozinho quando o tempo acaba.
const rascunho = {}; let relogio;

export default {
  escrever(v, h) {
    const d = v.d, resta = d.jogam.length - d.prontos.length;
    const quem = h.gente(d.jogam, d.prontos);
    if (mudo(h)) return `${onde(d)}<h1>${d.final ? 'Todo mundo com a mesma frase' : 'Completem as frases no celular'}</h1><p>${d.final ? 'Uma resposta de cada um. Depois, a sala vota.' : 'A mais engraçada ganha. Ninguém vê de quem é até a votação acabar.'}</p>${quem}`;
    const i = d.minhas.findIndex(m => m.t == null), m = d.minhas[i];
    if (!m) return `${onde(d)}<h1>Respostas enviadas</h1><p>${h.plural(resta, 'pessoa ainda está escrevendo.', 'pessoas ainda estão escrevendo.')}</p>${quem}<div class="minhas">${d.minhas.map(x => `<div><p class="sub">${fala(h, x.frase)}</p><p><b>${h.esc(x.t)}</b></p></div>`).join('')}</div>`;
    return `<p class="sub">${d.final ? `Final · todos com a mesma frase · ${vale(d)}` : `Frase ${i + 1} de ${d.minhas.length}${vale(d) ? ' · ' + vale(d) : ''}`}</p>${frase(h, m.frase)}
      <form data-f="responder"><input type="hidden" name="q" value="${m.q}"><label for="resp-${m.q}"><b>Sua resposta</b></label><textarea id="resp-${m.q}" name="t" rows="2" maxlength="60" autocomplete="off" enterkeyhint="send" required></textarea><p class="sub conta" aria-hidden="true">0 de 60</p><button class="go">Enviar</button></form>`;
  },
  votar(v, h) {
    const d = v.d, ja = d.voto != null, livre = !mudo(h) && d.posso && !ja, muitos = d.lados.length > 2;
    const cartas = d.lados.map(l => {
      const t = h.esc(l.t), minha = !mudo(h) && l.k === d.meu;
      return livre && !minha ? h.botao(t, 'votar', { k: l.k, passo: d.passo }, 'resp')
        : `<div class="resp ${!mudo(h) && ja && l.k === d.voto ? 'escolhi' : ''} ${livre || !mudo(h) && (ja ? l.k !== d.voto : !minha && !d.posso) ? 'apaga' : ''}">${t}${minha ? '<small>A sua</small>' : !mudo(h) && l.k === d.voto ? '<small>Seu voto</small>' : ''}</div>`;
    }).join('');
    const diz = mudo(h) ? 'Votem na mais engraçada' : !d.posso ? 'Este duelo é seu. Os outros estão votando.' : ja ? 'Voto enviado' : 'Qual é a mais engraçada?';
    return `${onde(d)}${frase(h, d.frase)}<p class="diz"><b>${diz}</b></p><div class="${lados(d.lados.length)}">${cartas}</div>${livre ? '' : `<p class="sub">${d.votaram} de ${h.plural(d.podem, 'voto', 'votos')}</p>`}${d.jogam && !livre && !(mudo(h) && muitos) ? h.gente(d.jogam, d.prontos) : ''}`;
  },
  revelar(v, h) {
    const d = v.d, so = d.res.length === 1, igual = so && d.res[0].ids.length > 1, top = Math.max(...d.res.map(r => r.votos.length));
    const lista = d.todos ? [...d.res].sort((a, b) => b.votos.length - a.votos.length) : d.res;
    const falta = d.faltou.map(h.nome).join(' e ');
    const diz = igual ? 'Pensaram igual e dividem os pontos.' : so ? (falta && !d.todos ? `${falta} não respondeu.` : 'Foi a única resposta.') : !top ? 'Ninguém votou.' : '';
    return `${onde(d)}${frase(h, d.frase)}${diz ? `<p class="diz"><b>${diz}</b></p>` : ''}<div class="${lados(d.res.length)}">${lista.map(r => `<div class="resp ${so || top && r.votos.length === top ? 'ganhou' : ''}">
      <p class="t">${h.esc(r.t)}</p><p class="quem"><b>${r.ids.map(h.nome).join(' e ')}</b><b class="pts">${r.pontos ? '+' : ''}${r.pontos}${r.ids.length > 1 ? ' cada' : ''}</b></p>
      ${so ? '' : `<p class="de">${r.unanime ? '<b>Unanimidade.</b> ' : ''}${r.votos.length ? `${h.plural(r.votos.length, 'voto', 'votos')}: ${r.votos.map(h.nome).join(', ')}` : 'Nenhum voto'}</p>`}</div>`).join('')}</div>${segue(v, h, d.ultima ? d.final ? 'Ver quem ganhou' : 'Ver o placar' : d.todos ? 'Próxima frase' : 'Próximo duelo')}`;
  },
  placar(v, h) {
    const d = v.d, fim = d.rodada >= d.rodadas, prox = d.rodada + 1;
    return `<h1>Placar</h1>${h.ranking()}<p>${fim ? `Na final, todos completam a mesma frase e cada voto vale ${50 * prox} pontos.` : `A rodada ${prox} vale ${prox === 2 ? 'o dobro' : 'o triplo'}.`}</p>${segue(v, h, fim ? 'Ir para a final' : `Começar a rodada ${prox}`)}`;
  },
  liga(v, h, app) {
    clearTimeout(relogio);
    const c = app.querySelector('textarea[id^=resp-]'); if (!c) return;
    if (!c.value && rascunho[c.id]) c.value = rascunho[c.id];
    const conta = app.querySelector('.conta'), mostra = () => { rascunho[c.id] = c.value; conta.textContent = `${c.value.length} de 60`; };
    mostra(); c.oninput = mostra;
    c.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); c.form.requestSubmit(); } };
    const q = c.form.q.value;
    if (v.fimEm) relogio = setTimeout(() => { if (c.isConnected && c.value.trim()) h.manda('responder', { q, t: c.value }); }, Math.max(0, v.fimEm - h.agora() - 900));
  },
};
