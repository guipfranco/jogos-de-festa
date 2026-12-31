const mudo = h => h.telao || h.assiste;
const vao = '<span class="vao" role="img" aria-label="lacuna"></span>';
const cheia = (h, f, t) => h.esc(f).replace('____', () => t == null ? vao : `<mark>${h.esc(t)}</mark>`);
const frase = (h, f, t) => `<h1 class="frase">${cheia(h, f, t)}</h1>`;
const nomes = (h, l) => { l = l.map(h.nome); return l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0] ?? ''; };
// Título partido ao meio: o estilo desenha as duas metades a partir de data-t.
const tit = (t, cls = '') => `<h1 class="parte ${cls}" data-t="${t}">${t}</h1>`;
const onde = d => `<p class="sub">Dilema ${d.n} de ${d.de}${d.voltas > 1 ? ` · rodada ${d.volta} de ${d.voltas}` : ''}</p>`;
const segue = (v, h, txt) => mudo(h) ? '' : `<div class="pe">${h.botao(txt, 'continuar', { passo: v.d.passo })}</div>`;
const espera = (h, d) => h.plural(d.jogam.length - d.prontos.length, 'pessoa ainda está escrevendo.', 'pessoas ainda estão escrevendo.');
const campo = (acao, id, q, rotulo, sug) => `<form data-f="${acao}">${q == null ? '' : `<input type="hidden" name="q" value="${q}">`}<label for="${id}"><b>${rotulo}</b></label>
  <textarea id="${id}" name="t" rows="2" maxlength="60" autocomplete="off" autocapitalize="none" enterkeyhint="send" required></textarea><p class="sub conta" aria-hidden="true">0 de 60</p>
  <button class="go">Enviar</button><button type="button" class="ideia" data-sug="${sug}">Travei, me dá uma ideia</button></form>`;

// A conta dos pontos, em uma frase.
function conta(sim, nao, pontos, peso) {
  const n = sim + nao, menor = Math.min(sim, nao), meio = Math.floor(n / 2);
  if (n < 2) return n ? 'Só um voto: não dá para rachar.' : 'Ninguém votou.';
  if (!menor) return 'Todos do mesmo lado: zero ponto.';
  if (menor === meio) return `Com ${n} votos, não dá para rachar melhor que ${n - meio} a ${meio}: ${pontos} pontos.`;
  return `Racha perfeito seria ${n - meio} a ${meio} e valeria ${100 * peso}. Deu ${n - menor} a ${menor}: ${pontos} pontos.`;
}
const lado = (h, nome, l, cls) => `<div class="lado ${cls}"><p class="nome">${nome}</p><p class="num">${l.length}</p>${h.gente(l)}</div>`;

let relogio; const rascunho = {}, ideia = {};

export default {
  escrever(v, h) {
    const d = v.d, quem = h.gente(d.jogam, d.prontos), m = d.minha;
    if (mudo(h)) return `${tit('Completem o dilema no celular')}<p>Quem dividir a sala ao meio ganha mais.</p>${quem}`;
    if (m.t != null) return `${tit('Enviado')}<p>${espera(h, d)}</p>${quem}<div class="minha"><p class="sub">O seu, que ninguém viu ainda:</p><p>${cheia(h, m.frase, m.t)}</p></div>`;
    return `<p class="sub">${d.voltas > 1 ? `Rodada ${d.volta} de ${d.voltas} · ` : ''}Metade tem que dizer sim, metade não</p>${frase(h, m.frase)}${campo('completar', `resp-${m.q}`, m.q, 'O que falta na frase?', h.esc(JSON.stringify(m.sug)))}`;
  },
  votar(v, h) {
    const d = v.d, livre = !mudo(h) && !d.meu && d.voto == null;
    const le = !mudo(h) && d.leitor === v.eu ? 'Leia em voz alta para todos.' : `${h.nome(d.leitor)} lê em voz alta.`;
    const diz = mudo(h) ? 'Votem no celular.' : d.meu ? 'Este é o seu. Disfarce enquanto os outros votam.' : d.voto == null ? '' : `Você votou ${d.voto ? 'sim' : 'não'}. Segure a língua até todos votarem.`;
    return `${onde(d)}<p class="le"><b>${le}</b></p>${frase(h, d.frase, d.t)}${diz ? `<p><b>${diz}</b></p>` : ''}
      ${livre ? `<div class="pe"><p class="sub">Depois todo mundo vê quem votou o quê.</p><div class="dois">${h.botao('Sim', 'votar', { passo: d.passo, v: true }, 'sim')}${h.botao('Não', 'votar', { passo: d.passo, v: false }, 'nao')}</div></div>` : `<p class="sub">${d.votaram} de ${h.plural(d.votam, 'voto', 'votos')}</p>`}`;
  },
  racha(v, h) {
    const d = v.d, { sim, nao, pontos } = d.res, a = sim.length, b = nao.length, n = a + b, um = l => h.nome(l[d.passo % l.length]);
    const titulo = n < 2 ? 'Não teve racha' : pontos === 100 ? 'Rachou no meio' : pontos ? 'Rachou torto' : 'Ninguém rachou';
    const briga = n < 2 ? '' : !a || !b ? `${h.nome(d.autor)}, quem você achou que ia discordar?` : a === b ? `${um(sim)} defende o sim. ${um(nao)} responde.` : `${nomes(h, a < b ? sim : nao)}: ${Math.min(a, b) > 1 ? 'defendam' : 'defenda'} o ${a < b ? 'sim' : 'não'}.`;
    return `${onde(d)}${tit(titulo, 'titulo')}
      <div class="racha" style="--a:${a || .35}fr;--b:${b || .35}fr">${lado(h, 'Sim', sim, 'sim')}${lado(h, 'Não', nao, 'nao')}</div>
      ${briga ? `<p class="briga"><b>${briga}</b></p>` : ''}
      <p class="placa"><span>${d.auto ? `${h.nome(d.autor)} não escreveu a tempo e o jogo completou` : `Escrito por <b>${h.nome(d.autor)}</b>`}</span><b>${pontos ? '+' : ''}${pontos}</b></p><p class="sub">${conta(a, b, pontos, 1)}</p>
      <p class="pergunta">${cheia(h, d.frase, d.t)}</p>
      ${segue(v, h, d.n < d.de ? 'Já brigamos, próximo' : 'Já brigamos, ver o placar')}`;
  },
  placar(v, h) {
    const d = v.d, fim = d.volta >= d.voltas;
    return `${tit('Placar')}${h.ranking()}<p>${fim ? 'Agora a última: a porta 1 é igual para todos, você inventa a porta 2. O racha vale o dobro.' : 'Vem aí um dilema novo para cada um.'}</p>${segue(v, h, fim ? 'Ir para as duas portas' : `Começar a rodada ${d.volta + 1}`)}`;
  },
  porta(v, h) {
    const d = v.d, quem = h.gente(d.jogam, d.prontos), um = `<div class="porta p1"><small>Porta 1</small><b>${h.esc(d.a)}</b></div>`;
    if (mudo(h)) return `${tit('O que tem na porta 2?')}${um}<p>Inventem no celular algo tão bom, ou tão ruim, quanto a porta 1.</p>${quem}`;
    if (d.minha != null) return `${tit('Enviado')}${um}<div class="porta p2"><small>A sua porta 2</small><b>${h.esc(d.minha)}</b></div><p>${espera(h, d)}</p>${quem}`;
    return `<p class="sub">Última rodada · vale o dobro</p>${um}<p>Se só desse para escolher uma, o que deixaria a turma dividida?</p>${campo('inventar', `porta-${d.passo}`, null, 'O que tem na porta 2?', h.esc(JSON.stringify(d.sug)))}`;
  },
  portas(v, h) {
    const d = v.d;
    if (mudo(h)) return `${tit('Porta 1 ou porta 2?')}<div class="porta p1"><small>Porta 1, sempre a mesma</small><b>${h.esc(d.a)}</b></div><ul class="lista">${d.portas.map(p => `<li>${h.esc(p.t)}</li>`).join('')}</ul>${h.gente(d.jogam, d.prontos)}`;
    const p = d.portas.find(x => d.falta.includes(x.k));
    if (!p) return `${tit('Escolhas feitas')}<p>${h.plural(d.jogam.length - d.prontos.length, 'pessoa ainda está escolhendo.', 'pessoas ainda estão escolhendo.')}</p>${h.gente(d.jogam, d.prontos)}`;
    return `<p class="sub">Escolha ${d.total - d.falta.length + 1} de ${d.total} · depois todos veem</p>${tit('Só dá para abrir uma. Qual?')}<div class="escolha">
      ${h.botao(`<small>Porta 1</small>${h.esc(d.a)}`, 'abrir', { k: p.k, v: false }, 'porta p1')}${h.botao(`<small>Porta 2</small>${h.esc(p.t)}`, 'abrir', { k: p.k, v: true }, 'porta p2')}</div>`;
  },
  abre(v, h) {
    const d = v.d, l = [...d.portas].sort((a, b) => b.res.pontos - a.res.pontos || b.res.sim.length + b.res.nao.length - a.res.sim.length - a.res.nao.length), top = l[0]?.res.pontos;
    const quem = (n, x) => x.length ? `<p><b class="q${n}">Porta ${n}</b> ${nomes(h, x)}</p>` : '';
    return `${tit(top ? 'As portas que racharam' : 'Nenhuma porta rachou')}<p class="sub">Porta 1: <b>${h.esc(d.a)}</b>. O racha mais igual vale 200.</p>${top ? '<p class="briga"><b>Comecem brigando pela primeira.</b></p>' : ''}<div class="abertas ${l.length > 6 ? 'muitas' : ''}">${l.map(p => `<div class="aberta ${top && p.res.pontos === top ? 'top' : ''}">
      <p class="t">${h.esc(p.t)}</p><p class="placa"><span>${nomes(h, p.ids)}${p.auto ? ' (o jogo completou)' : ''} · ${p.res.nao.length} a ${p.res.sim.length}</span><b>${p.res.pontos ? '+' : ''}${p.res.pontos}</b></p><div class="de">${quem(1, p.res.nao)}${quem(2, p.res.sim)}</div></div>`).join('')}</div>${segue(v, h, 'Ver quem ganhou')}`;
  },
  fim(v, h) {
    const d = v.d, j = v.jog.filter(x => !x.fora), top = Math.max(...j.map(x => x.pontos)), g = j.filter(x => x.pontos === top).map(x => x.id), m = d.melhor;
    return `${tit(!top ? 'Ninguém rachou a sala' : g.length > 1 ? `${nomes(h, g)} dividem a vitória` : `${nomes(h, g)} rachou a sala`)}${h.ranking()}
      ${m ? `<div class="minha"><p class="sub">O maior racha, ${m.sim} a ${m.nao}, de ${h.nome(m.autor)}</p><p>${cheia(h, m.frase, m.t)}</p></div>` : ''}
      ${d.contra ? `<p><b>${nomes(h, d.contra.ids)}</b> ${d.contra.ids.length > 1 ? 'foram os mais do contra: ficaram' : 'foi quem mais remou contra: ficou'} ${d.contra.vezes} vezes do lado menor.</p>` : ''}`;
  },
  liga(v, h, app) {
    clearTimeout(relogio);
    const c = app.querySelector('textarea[name=t]'); if (!c) return;
    if (!c.value && rascunho[c.id]) c.value = rascunho[c.id];
    // A frase se completa enquanto a pessoa digita.
    const lacuna = app.querySelector('.vao'), num = app.querySelector('.conta');
    const mostra = () => { rascunho[c.id] = c.value; num.textContent = `${c.value.length} de 60`; if (lacuna) { lacuna.textContent = c.value.trim(); lacuna.classList.toggle('tem', !!c.value.trim()); } };
    mostra(); c.oninput = mostra;
    c.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); c.form.requestSubmit(); } };
    const b = app.querySelector('.ideia'), sug = JSON.parse(b.dataset.sug);
    b.onclick = () => { const k = ideia[c.id] = (ideia[c.id] ?? -1) + 1; c.value = sug[k % sug.length]; mostra(); b.textContent = 'Outra ideia'; };
    if (ideia[c.id] != null) b.textContent = 'Outra ideia';
    // O que já estava escrito vai sozinho quando o tempo acaba.
    if (v.fimEm) relogio = setTimeout(() => { if (c.isConnected && c.value.trim()) h.manda(c.form.dataset.f, Object.fromEntries(new FormData(c.form))); }, Math.max(0, v.fimEm - h.agora() - 900));
  },
};
