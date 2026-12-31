const quem = (v, h) => h.gente(v.jog.filter(j => !j.fora).map(j => j.id), v.d.prontos);
const nomes = (ids, h) => ids.map(h.nome).join(' e ');
// A frase com a lacuna vazia ou preenchida.
const frase = (d, h, cheia) => `<p class="frase">${h.esc(d.frase).replace('____', () => cheia ? `<mark>${h.esc(cheia)}</mark>` : '<span class="lacuna" aria-label="lacuna"></span>')}</p>`;
let revelou = '', relogio;
const conta = d => `<p class="sub">Pergunta ${d.n + 1} de ${d.total}${d.vale > 1 ? ' <b class="dobro">Vale o triplo</b>' : ''}</p>`;
const passa = (v, h, txt) => h.assiste || h.telao ? '' : `<div class="pe">${h.botao(txt, 'seguinte', { n: v.d.n, p: v.d.p })}</div>`;

export default {
  escrever(v, h) {
    const d = v.d;
    if (h.telao || h.assiste) return `${conta(d)}${frase(d, h)}<h2>Invente uma mentira no celular</h2>${quem(v, h)}`;
    if (d.minha != null) return `${conta(d)}${frase(d, h)}<div class="cartao"><small>Sua mentira</small><h2>${h.esc(d.minha)}</h2></div><p>Esperando quem falta escrever.</p>${quem(v, h)}`;
    return `${conta(d)}${frase(d, h)}<form data-f="escrever"><label for="resp-${d.n}"><b>Invente uma mentira que pareça verdade</b></label><input id="resp-${d.n}" name="t" maxlength="40" autocomplete="off" enterkeyhint="send" required><button class="go">Mandar</button></form>
      ${d.ideia ? `<div class="cartao ideia"><small>Uma ideia</small><h2>${h.esc(d.ideia)}</h2>${h.botao('Mandar esta', 'escrever', { t: d.ideia }, '')}<p class="sub">Sem mudar nada, vale no máximo ${h.plural(d.vale, 'ponto', 'pontos')}.</p></div>` : h.botao('Travei, me dá uma ideia', 'ideia', {}, 'link')}`;
  },
  escolher(v, h) {
    const d = v.d, muitas = d.ops.length > 6 ? ' muitas' : '';
    if (h.telao || h.assiste) return `${conta(d)}${frase(d, h)}<h2>Qual é a verdade?${muitas ? ` <small>${d.prontos.length} de ${v.jog.filter(j => !j.fora).length} já escolheram</small>` : ''}</h2><p>Alguém leia as opções em voz alta.</p><ul class="ops${muitas}">${d.ops.map(t => `<li>${h.esc(t)}</li>`).join('')}</ul>${muitas ? '' : quem(v, h)}`;
    if (d.voto != null) return `${conta(d)}${frase(d, h)}<div class="cartao"><small>Você escolheu</small><h2>${h.esc(d.ops[d.voto])}</h2></div><p>Esperando quem falta escolher.</p>${quem(v, h)}`;
    // Tocar só marca; o botão do pé confirma. Com id, a base guarda o que está marcado quando a sala muda.
    return `${conta(d)}${frase(d, h)}<h2>Qual é a verdade?</h2><p class="sub">Alguém leia as opções em voz alta.</p><form data-f="votar"><div class="ops marca${muitas}">${d.ops.map((t, i) => `<label><input type="radio" name="i" id="op-${d.n}-${i}" value="${i}" required ${i === d.minha ? 'disabled' : ''}><span>${h.esc(t)}${i === d.minha ? ' <small>a sua</small>' : ''}</span></label>`).join('')}</div><div class="pe"><button class="go">É esta</button></div></form>`;
  },
  revelar(v, h) {
    const d = v.d, n = d.cairam.length, pts = [...new Set(Object.values(d.pts))];
    if (!d.certa) return `${conta(d)}${frase(d, h)}<div class="cartao peixe mentira" style="--n:${n}"><small>${h.plural(n, 'pessoa escolheu', 'pessoas escolheram')}</small><h1>${h.esc(d.t)}</h1>${h.gente(d.cairam)}</div>
      <div class="autoria depois"><h1 class="carimbo">É mentira${d.de.length ? ` de ${nomes(d.de, h)}` : ' do jogo'}</h1><p>${!d.de.length ? 'Ninguém ganha ponto.' : pts.length > 1 ? d.de.map(id => `${h.nome(id)}: ${h.plural(d.pts[id], 'ponto', 'pontos')}`).join('. ') + '.' : `${h.plural(pts[0], 'ponto', 'pontos')}${d.de.length > 1 ? ' para cada' : ''}`}</p></div>${passa(v, h, 'Continuar')}`;
    return `${conta(d)}<div class="cartao verdade"><h1>A verdade</h1>${frase(d, h, d.verdade)}</div><p>${h.esc(d.explica)}</p>
      <div class="pilha acertou"><b>${n ? `${n > 1 ? 'Acertaram' : 'Acertou'}, ${2 * d.vale} pontos${n > 1 ? ' para cada' : ''}` : 'Ninguém acertou'}</b>${n ? h.gente(d.cairam) : ''}${d.sabiam.length ? `<small>${nomes(d.sabiam, h)} já sabia: sem pontos.</small>` : ''}</div>
      ${d.resto.length ? `<div class="resto"><b>Não enganou ninguém</b><ul>${d.resto.map(r => `<li>${h.esc(r.t)} <small>${nomes(r.de, h)}</small></li>`).join('')}</ul></div>` : ''}${passa(v, h, d.vale > 1 ? 'Ver o resultado' : 'Ver o placar')}`;
  },
  placar(v, h) {
    const d = v.d, l = v.jog.filter(j => !j.fora).sort((a, b) => b.pontos - a.pontos);
    return `<h1>Placar</h1><ol class="rank">${l.map(j => `<li><span>${h.esc(j.nome)}${d.ganhos[j.id] ? ` <small>+${d.ganhos[j.id]}</small>` : ''}</span><b>${j.pontos}</b></li>`).join('')}</ol>${d.proximaUltima ? '<p class="dobro">A próxima é a última e vale o triplo.</p>' : ''}${passa(v, h, 'Próxima pergunta')}`;
  },
  fim(v, h) {
    // Quem ganhou (o mesmo bloco .venceu da base), a lorota que mais enganou e só então a lista inteira.
    const m = v.d.melhor, l = v.jog.filter(j => !j.fora), max = Math.max(...l.map(j => j.pontos)), g = l.filter(j => j.pontos === max), n = g.map(j => h.esc(j.nome));
    const topo = max <= 0 ? '<h1>Fim de jogo</h1>' : g.length === l.length ? '<h1>Todo mundo empatou</h1>' : `<div class="venceu" style="--p:${h.cor(g[0].id)}"><h1>${n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n.at(-1) : n[0]} ${n.length > 1 ? 'empataram' : 'ganhou'}</h1><p>${h.plural(max, 'ponto', 'pontos')}</p></div>`;
    return `${topo}${m ? `<div class="cartao peixe" style="--n:${m.n}"><small>A lorota que mais enganou${m.de.length ? `, de ${h.esc(m.de.join(' e '))}` : ''}</small>${frase(m, h, m.t)}<p>${h.plural(m.n, 'pessoa caiu', 'pessoas caíram')}</p></div>` : ''}${h.ranking()}`;
  },
  // A revelação passa uma vez só: se a sala muda no meio, a tela volta já revelada.
  liga(v, h, app) {
    // Acabando o tempo, manda o que já está escrito.
    clearTimeout(relogio); const c = v.tela === 'escrever' && app.querySelector('form[data-f=escrever] input');
    if (c && v.fimEm) relogio = setTimeout(() => { if (c.isConnected && c.value.trim()) h.manda('escrever', { t: c.value, auto: true }); }, Math.max(0, v.fimEm - h.agora() - 1000));
    if (v.tela !== 'revelar') return; const k = v.cod + v.d.n + '.' + v.d.p; if (revelou === k) for (const e of app.querySelectorAll('.depois')) e.style.animation = 'none'; revelou = k;
  },
};
