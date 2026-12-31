const quem = (v, h) => h.gente(v.jog.filter(j => !j.fora).map(j => j.id), v.d.prontos);
const nomes = (ids, h) => ids.map(h.nome).join(' e ');
// A frase com a lacuna vazia ou preenchida.
const frase = (d, h, cheia) => `<p class="frase">${h.esc(d.frase).replace('____', () => cheia ? `<mark>${h.esc(cheia)}</mark>` : '<span class="lacuna" aria-label="lacuna"></span>')}</p>`;
const conta = d => `<p class="sub">Pergunta ${d.n + 1} de ${d.total}${d.dobro ? ' <b class="dobro">Vale o dobro</b>' : ''}</p>`;
const passa = (v, h, txt) => h.assiste || h.telao ? '' : `<div class="pe">${h.botao(txt, 'seguinte', { n: v.d.n, p: v.d.p })}</div>`;

export default {
  escrever(v, h) {
    const d = v.d;
    if (h.telao || h.assiste) return `${conta(d)}${frase(d, h)}<h2>Invente uma mentira no celular</h2>${quem(v, h)}`;
    if (d.minha != null) return `${conta(d)}${frase(d, h)}<div class="cartao"><small>Sua mentira</small><h2>${h.esc(d.minha)}</h2></div><p>Esperando quem falta escrever.</p>${quem(v, h)}`;
    return `${conta(d)}${frase(d, h)}<form data-f="escrever"><label for="resp-${d.n}"><b>Invente uma mentira que pareça verdade</b></label><input id="resp-${d.n}" name="t" maxlength="40" autocomplete="off" enterkeyhint="send" required><button class="go">Mandar</button></form>`;
  },
  escolher(v, h) {
    const d = v.d, muitas = d.ops.length > 6 ? ' muitas' : '';
    if (h.telao || h.assiste) return `${conta(d)}${frase(d, h)}<h2>Qual é a verdade?${muitas ? ` <small>${d.prontos.length} de ${v.jog.filter(j => !j.fora).length} já escolheram</small>` : ''}</h2><ul class="ops${muitas}">${d.ops.map(t => `<li>${h.esc(t)}</li>`).join('')}</ul>${muitas ? '' : quem(v, h)}`;
    if (d.voto != null) return `${conta(d)}${frase(d, h)}<div class="cartao"><small>Você escolheu</small><h2>${h.esc(d.ops[d.voto])}</h2></div><p>Esperando quem falta escolher.</p>${quem(v, h)}`;
    return `${conta(d)}${frase(d, h)}<h2>Qual é a verdade?</h2><div class="ops${muitas}">${d.ops.map((t, i) => h.botao(h.esc(t) + (i === d.minha ? ' <small>a sua</small>' : ''), 'votar', { i }, '', i === d.minha ? 'disabled' : '')).join('')}</div>`;
  },
  revelar(v, h) {
    const d = v.d, n = d.cairam.length, x = d.dobro ? 2 : 1;
    if (!d.certa) return `${conta(d)}${frase(d, h)}<div class="cartao mentira"><small>${h.plural(n, 'pessoa escolheu', 'pessoas escolheram')}</small><h1>${h.esc(d.t)}</h1>${h.gente(d.cairam)}</div>
      <div class="autoria"><h2>É mentira${d.de.length ? ` de ${nomes(d.de, h)}` : ' do jogo'}</h2>${d.de.length ? `<p>${h.plural(n * x, 'ponto', 'pontos')}${d.de.length > 1 ? ' para cada' : ''}</p>` : '<p>Ninguém ganha ponto.</p>'}</div>${passa(v, h, 'Continuar')}`;
    return `${conta(d)}<div class="cartao verdade"><small>A verdade</small>${frase(d, h, d.verdade)}</div><p>${h.esc(d.explica)}</p>
      <div class="pilha acertou"><b>${n ? `${n > 1 ? 'Acertaram' : 'Acertou'}, ${2 * x} pontos${n > 1 ? ' para cada' : ''}` : 'Ninguém acertou'}</b>${n ? h.gente(d.cairam) : ''}</div>
      ${d.resto.length ? `<div class="resto"><b>Não enganou ninguém</b><ul>${d.resto.map(r => `<li>${h.esc(r.t)} <small>${nomes(r.de, h)}</small></li>`).join('')}</ul></div>` : ''}${passa(v, h, d.dobro ? 'Ver o resultado' : 'Ver o placar')}`;
  },
  placar(v, h) {
    const d = v.d, l = v.jog.filter(j => !j.fora).sort((a, b) => b.pontos - a.pontos);
    return `<h1>Placar</h1><ol class="rank">${l.map(j => `<li><span>${h.esc(j.nome)}${d.ganhos[j.id] ? ` <small>+${d.ganhos[j.id]}</small>` : ''}</span><b>${j.pontos}</b></li>`).join('')}</ol>${d.proximaDobra ? '<p class="dobro">A próxima é a última e vale o dobro.</p>' : ''}${passa(v, h, 'Próxima pergunta')}`;
  },
  fim(v, h) {
    const m = v.d.melhor;
    return `<h1>Fim de jogo</h1>${h.ranking()}${m ? `<div class="cartao"><small>A lorota que mais enganou${m.de.length ? `, de ${h.esc(m.de.join(' e '))}` : ''}</small>${frase(m, h, m.t)}<p>${h.plural(m.n, 'pessoa caiu', 'pessoas caíram')}</p></div>` : ''}`;
  },
};
