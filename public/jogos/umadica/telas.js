import { iguais, problema } from './dica.js';
// O telão fica à vista de quem adivinha: ali ninguém tem papel, mesmo que o aparelho seja de alguém que joga.
const papel = (v, h) => h.telao || h.assiste ? null : v.d.sou;
const rodada = d => `<p class="sub">Rodada ${d.n} de ${d.total}</p>`;
const alvo = (d, cheia) => `<div class="cartao palavra ${cheia ? 'cheia' : ''}"><small>A palavra é</small><strong>${d.palavra}</strong></div>`;
// Quem adivinha está do lado: depois de usada, a palavra fica atrás de um toque.
const guardada = (d, h, resto = '') => h.segredo(`<b class="gr">${d.palavra}</b>${resto}`, 'Ver a palavra', 'p' + d.id);
// Um cartão virado por dica. `l`: { j, foi, fora }.
const cartas = (l, h) => `<ul class="cartas">${l.map((x, i) => `<li class="${x.foi ? 'foi' : 'falta'} ${x.fora ? 'caiu' : ''}" data-c="${i}"><i></i><span>${h.nome(x.j)}</span></li>`).join('')}</ul>`;
const naoOlhe = '<div class="cartao olhos"><h2>Não olhe para o celular dos outros</h2></div>';
const motivo = x => x.igual ? 'repetida' : 'anulada';
// `junta`: mais baixas, para caber com o resto quando são nove.
const dicas = (l, h, junta) => `<ul class="dicas ${junta ? 'junta' : ''}">${l.map(x => `<li class="${x.fora ? 'fora' : ''}"><b>${h.esc(x.t)}</b><small>${h.nome(x.j)}${x.fora ? ', ' + motivo(x) : ''}</small></li>`).join('')}</ul>`;
const FRASE = p => p === 1 ? 'Vocês leem pensamento.' : p >= .75 ? 'Que sintonia. Faltou um triz.' : p >= .5 ? 'Mais acertos que tropeços. Dá para chamar de equipe.' : p >= .25 ? 'As dicas eram boas. Só não eram para essas palavras.' : p > 0 ? 'Pelo menos uma saiu. Já é história para contar.' : 'Nenhuma. Isso também exige talento.';
let relogio, caidas = '';

export default {
  dicas(v, h) {
    const d = v.d, eu = papel(v, h), quem = h.nome(d.quem), falta = d.dao.filter(id => !d.foi.includes(id)).length;
    const nota = d.nota ? `<p class="sub">${h.esc(d.nota)}</p>` : '', lista = h.gente(d.dao, d.foi);
    if (eu === 'adivinha') return `${rodada(d)}${nota}<h1>Você adivinha</h1>${naoOlhe}<p>Eles estão escrevendo as dicas.</p>${lista}`;
    if (!eu) return `${rodada(d)}${nota}<h1>${quem} adivinha</h1><p>Os outros veem a palavra no celular e escrevem ${d.por === 2 ? 'duas dicas' : 'uma dica'} em segredo.</p>${cartas(d.dao.map(j => ({ j, foi: d.foi.includes(j) })), h)}`;
    if (d.minhas.length) return `${rodada(d)}<h1>${d.minhas.length > 1 ? 'Dicas enviadas' : 'Dica enviada'}</h1>${guardada(d, h, `<small>Você escreveu ${d.minhas.map(h.esc).join(' e ')}</small>`)}<p>${falta === 1 ? 'Falta uma pessoa.' : `Faltam ${falta} pessoas.`} Não conte para ninguém.</p>${lista}`;
    const campo = (n, rot) => `<label for="${n}-${d.id}"><b>${rot}</b></label><input id="${n}-${d.id}" name="${n}" class="dica" maxlength="40" required autocomplete="off" autocapitalize="none" enterkeyhint="${n === 't' && d.por === 2 ? 'next' : 'send'}">`;
    return `${rodada(d)}${nota}${alvo(d)}<p>${d.por === 2 ? `Dê duas dicas diferentes para ${quem}, de uma palavra cada.` : `Dê uma dica de uma palavra só para ${quem}.`} Se alguém escrever igual, a dica some.</p>
      <form data-f="dica" id="escreve"><input type="hidden" name="r" value="${d.id}">${d.por === 2 ? campo('t', 'Primeira dica') + campo('u', 'Segunda dica') : campo('t', 'Sua dica')}<p id="nao" role="status"></p><button class="go">${d.por === 2 ? 'Enviar as duas' : 'Enviar'}</button></form>`;
  },
  conferir(v, h) {
    const d = v.d, eu = papel(v, h);
    if (eu === 'adivinha') return `${rodada(d)}<h1>Você adivinha</h1>${naoOlhe}<p>As dicas chegaram. Eles estão tirando as repetidas.</p>${cartas(d.cartas.map(x => ({ ...x, foi: true })), h)}`;
    if (!eu) return `${rodada(d)}<h1>Conferindo as dicas</h1><p>Quem deu dica tira as repetidas no celular. ${h.nome(d.quem)}, não olhe.</p>${cartas(d.cartas.map(x => ({ ...x, foi: true })), h)}`;
    const vale = d.dicas.filter(x => !x.fora).length;
    return `${rodada(d)}<h1>Confiram as dicas</h1><p>A palavra é <b>${d.palavra}</b>. Anulem as que são quase iguais ou entregam a palavra.</p>
      <ul class="confere">${d.dicas.map((x, i) => `<li class="${x.fora ? 'fora' : ''}"><span><b class="${x.t.length > 14 ? 'longa' : ''}">${h.esc(x.t)}</b><small>${h.nome(x.j)}${x.fora ? ', ' + motivo(x) : ''}</small></span>${h.botao(x.fora ? 'Devolver' : 'Anular', 'anula', { r: d.id, i, fora: !x.fora }, '', `aria-label="${x.fora ? 'Devolver' : 'Anular'} ${h.esc(x.t)}"`)}</li>`).join('')}</ul>
      <div class="pe">${vale ? '' : '<p>Não sobrou nenhuma dica.</p>'}${h.botao(vale ? `Mostrar ${h.plural(vale, 'dica', 'dicas')} para ${h.nome(d.quem)}` : 'Revelar a palavra', 'mostrar', {}, 'go', `id="mostra" data-libera="${d.libera}"`)}</div>`;
  },
  adivinhar(v, h) {
    const d = v.d, eu = papel(v, h), some = d.sumiram ? `<p class="sub">${d.sumiram === 1 ? 'Uma dica sumiu.' : `${d.sumiram} dicas sumiram.`}</p>` : '';
    if (eu === 'dica') return `${rodada(d)}<h1>${h.nome(d.quem)} está pensando</h1>${dicas(d.dicas.filter(x => !x.fora), h, true)}${guardada(d, h, d.sumiram ? `<small>Sumiram: ${d.dicas.filter(x => x.fora).map(x => h.esc(x.t)).join(', ')}</small>` : '')}<p>Um palpite só. Segure a cara e não ajude.</p>`;
    const vale = d.dicas.filter(x => !x.fora), l = dicas(vale, h, vale.length > 4);
    if (!eu) return `${rodada(d)}<h1>Qual é a palavra, ${h.nome(d.quem)}?</h1>${l}${some}`;
    return `${rodada(d)}<h1>Qual é a palavra?</h1>${l}${some}<form data-f="palpite"><label for="palpite-${d.id}"><b>Diga em voz alta e escreva. É um palpite só.</b></label><input id="palpite-${d.id}" name="t" maxlength="40" required autocomplete="off" enterkeyhint="send"><button class="go">Arriscar</button></form>${h.botao('Passar', 'passar', {}, '')}`;
  },
  resultado(v, h) {
    const d = v.d, eu = papel(v, h), quem = h.nome(d.quem);
    const titulo = { certo: `${quem} acertou`, errado: 'Não foi dessa vez', passou: `${quem} passou`, sumiram: 'As dicas sumiram todas', nada: 'Ninguém deu dica' }[d.res];
    const frase = d.res === 'sumiram' ? '<p>Vocês pensaram igual demais. A palavra fica para a história.</p>' : d.res === 'nada' ? '<p>O tempo acabou antes.</p>'
      : d.corrigido ? `<p>O palpite foi <b>${h.esc(d.palpite)}</b>, e o grupo aceitou.</p>` : d.res === 'errado' ? `<p>${quem} disse <b>${h.esc(d.palpite)}</b>.</p>` : '';
    const corrige = eu !== 'dica' ? '' : d.corrigido ? h.botao('Desfazer: não valeu', 'valeu', { sim: false }, 'link') : d.res === 'errado' ? h.botao('Era só grafia ou sinônimo: valeu', 'valeu', { sim: true }, '') : '';
    return `<p class="sub">Rodada ${d.n} de ${d.total}, ${h.plural(d.certas, 'acerto', 'acertos')} até agora</p><h1>${titulo}</h1>${frase}${alvo(d, d.res === 'certo').replace('A palavra é', 'A palavra era')}${d.dicas.length ? dicas(d.dicas, h, true) : ''}
      ${eu === 'adivinha' && d.res === 'errado' ? '<div class="pe"><p>Se valeu, o grupo aceita. Quem deu dica segue o jogo.</p></div>' : eu ? `<div class="pe">${corrige}${h.botao(d.ultima ? 'Ver o placar do grupo' : 'Próxima rodada', 'proxima')}</div>` : ''}`;
  },
  fim(v, h) {
    const d = v.d, n = d.feitas.length;
    if (!n) return '<h1>Fim de jogo</h1>';
    const nota = { certo: 'acertaram', errado: 'erraram', passou: 'passaram', sumiram: 'as dicas sumiram', nada: 'ninguém deu dica' };
    return `<h1>${FRASE(d.certas / n)}</h1><div class="cartao placar"><strong>${d.certas} de ${n}</strong><span>palavras adivinhadas</span></div>
      <ul class="feitas">${d.feitas.map(f => `<li class="${f.res === 'certo' ? 'certo' : ''}"><b>${f.palavra}</b><span>${nota[f.res]}${f.res === 'errado' ? `: ${h.esc(f.palpite)}` : ''}</span></li>`).join('')}</ul>`;
  },
  liga(v, h, app) {
    clearTimeout(relogio);
    // O botão de mostrar abre depois de uns segundos: dá tempo de ler as dicas, e um toque atrasado não passa por cima da conferência.
    const m = app.querySelector('#mostra');
    if (m) { const txt = m.textContent, abre = () => { const falta = m.dataset.libera - h.agora() + 150; m.disabled = falta > 0; m.textContent = falta > 0 ? 'Confiram as dicas primeiro' : txt; if (falta > 0) relogio = setTimeout(abre, falta); }; abre(); return; }
    // Só cai o cartão que acabou de ser anulado.
    if (v.d.cartas) { const l = [...app.querySelectorAll('.caiu')], k = c => v.d.id + '-' + c.dataset.c + ' '; for (const c of l) if (!caidas.includes(k(c))) c.classList.add('cai'); caidas = l.map(k).join(''); return; }
    const f = app.querySelector('#escreve'); if (!f) return;
    const campos = [...f.querySelectorAll('.dica')], nao = f.querySelector('#nao'), ok = c => c.value.trim() && !problema(c.value.trim(), v.d.palavra);
    const olha = () => {
      const ruim = campos.map(c => c.value.trim() && problema(c.value.trim(), v.d.palavra)).find(Boolean), repete = campos.length > 1 && iguais(campos[0].value, campos[1].value);
      nao.textContent = ruim || (repete ? 'As duas dicas precisam ser diferentes.' : ''); f.querySelector('button').disabled = !!nao.textContent;
    };
    campos.forEach(c => c.addEventListener('input', olha)); olha();
    // Acabando o tempo, manda o que já está escrito.
    if (v.fimEm) relogio = setTimeout(() => {
      const bons = campos.filter(ok).map(c => c.value.trim()); if (!f.isConnected || !bons.length) return;
      if (bons.length > 1 && iguais(bons[0], bons[1])) bons.pop();
      h.manda('dica', { r: v.d.id, t: bons[0], u: bons[1] ?? '' });
    }, Math.max(0, v.fimEm - h.agora() - 1300));
  },
};
