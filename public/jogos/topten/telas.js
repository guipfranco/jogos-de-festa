import { CALOR, carinha } from './carinha.js';
// Quem está com o celular na mão e joga. O aparelho virado telão nunca mostra o que é de uma pessoa só.
const joga = (v, h) => !h.telao && !h.assiste, chefe = (v, h) => joga(v, h) && v.eu === v.d.chefe, meu = (v, h) => joga(v, h) ? v.d.meu : undefined;
const vidas = (d, caiu) => `<div class="vidas" role="img" aria-label="${d.vidas} de ${d.max} vidas"><span>Vidas</span>${Array.from({ length: d.max }, (_, i) => `<i class="${i < d.vidas ? 'tem' : caiu && i === d.vidas ? 'caiu' : ''}"></i>`).join('')}</div>`;
const conta = (d, caiu) => `<div class="conta"><p class="sub">Rodada ${d.n} de ${d.total}</p>${vidas(d, caiu)}</div>`;
// O tema com as duas pontas, da carinha 1 à carinha 10.
const tema = (t, h) => `<div class="tema"><h2>${h.esc(t[0])}</h2><div class="regua">${carinha(1)}<b>1</b><i></i><b>10</b>${carinha(10)}</div><div class="pontas"><p>${h.esc(t[1])}</p><p>${h.esc(t[2])}</p></div></div>`;
const nota = (d, id, h) => d.notas?.[id] ? `<small>${h.esc(d.notas[id])}</small>` : '';
const pessoa = (v, id, h) => `<span class="quem"><b>${h.nome(id)}</b>${chefe(v, h) ? nota(v.d, id, h) : ''}</span>`;

// O número de quem olha, atrás de um toque. Não aparece em mais nenhum lugar da tela.
const secreto = (n, h) => h.segredo(`<span class="meu">${carinha(n)}<b class="num">${n}</b></span>`, 'Ver meu número secreto', 'num');
// Sugere quem fala agora, a partir de quem ordena. É só sugestão: qualquer pessoa pode falar antes.
const roda = v => { const l = v.jog.map(j => j.id), i = l.indexOf(v.d.chefe); return [...l.slice(i), ...l.slice(0, i)].filter(id => v.d.quem.includes(id) && !v.d.falou.includes(id)); };
const agoraFala = (v, h) => { const l = roda(v), id = l[0]; return !l.length ? `<p>Todo mundo falou. ${h.nome(v.d.chefe)} vai pôr em ordem.</p>` : `<p class="fala"><b>${id === v.eu && joga(v, h) ? 'Agora é você' : `Agora fala ${h.nome(id)}`}</b> · ${l.length === 1 ? 'falta 1 pessoa' : `faltam ${l.length} pessoas`}</p>`; };
// O erro vira título por 2 s, depois do suspense da carta (1,4 s).
let erro = { k: '', ate: 0 }, relogio;
const ESPERA = 1400, DURA = 2000;

export default {
  tema(v, h) {
    const d = v.d, topo = `${conta(d)}${d.nota ? `<p><b>${h.esc(d.nota)}</b></p>` : ''}`;
    if (!chefe(v, h)) return `${topo}<h1>${h.nome(d.chefe)} está escolhendo o tema</h1><p>Depois, é ${h.nome(d.chefe)} quem põe as respostas em ordem.</p>`;
    return `${topo}<h1>Escolha o tema da rodada</h1><p>Você vai pôr as respostas em ordem.</p><div class="temas">${d.temas.map((t, i) => h.botao(`<b>${h.esc(t[0])}</b><span>${carinha(1)}<b>1</b> ${h.esc(t[1])}</span><span>${carinha(10)}<b>10</b> ${h.esc(t[2])}</span>`, 'tema', { k: d.k, i }, '')).join('')}</div>`;
  },
  falar(v, h) {
    const d = v.d, n = meu(v, h), falta = d.quem.filter(id => !d.falou.includes(id)), foi = d.falou.includes(v.eu);
    if (chefe(v, h)) return `${conta(d)}${tema(d.tema, h)}<h1 class="menor">${n ? (foi ? 'Agora escute as respostas' : 'Responda primeiro, em voz alta') : 'Leia o tema em voz alta e escute as respostas'}</h1>
      ${n ? secreto(n, h) : ''}${n && !foi ? h.botao('Já falei a minha', 'falei', {}, '') : ''}
      <form data-f="ordenar" class="notas"><p class="sub">Se quiser, anote para lembrar. Só você vê.</p>${d.quem.filter(id => id !== v.eu).map(id => `<label class="${d.falou.includes(id) ? 'foi' : ''}" style="--p:${h.cor(id)}"><span><b>${h.nome(id)}</b><small>${d.falou.includes(id) ? 'já falou' : 'falta falar'}</small></span><input id="n-${d.k}-${id}" name="n${id}" maxlength="40" autocomplete="off" enterkeyhint="next" placeholder="Disse o quê?"></label>`).join('')}
      <div class="pe"><button class="${falta.length ? '' : 'go'}">${falta.length ? 'Pôr em ordem mesmo assim' : 'Todo mundo falou, pôr em ordem'}</button></div></form>`;
    if (!n) return `${conta(d)}${tema(d.tema, h)}<p>Cada pessoa inventa, em voz alta, uma resposta do tamanho do seu número. ${h.nome(d.chefe)} vai pôr em ordem.</p>${agoraFala(v, h)}${h.gente(d.quem, d.falou)}`;
    return `${conta(d)}${tema(d.tema, h)}${secreto(n, h)}
      <p>${foi ? `Pode repetir a resposta, mas não mudar.` : 'Invente uma resposta <b>do tamanho do seu número</b> e diga em voz alta. Não entregue o número.'}</p>${agoraFala(v, h)}${foi ? '' : `<div class="pe">${h.botao('Já falei', 'falei')}</div>`}`;
  },
  ordenar(v, h) {
    const d = v.d, n = meu(v, h), fora = d.quem.filter(id => !d.ordem.includes(id));
    if (!chefe(v, h)) return `${conta(d)}<h1>${h.nome(d.chefe)} está pondo em ordem</h1>${tema(d.tema, h)}${n ? '<p>Não entregue nada, nem com a cara.</p>' : ''}
      <ol class="fila">${d.quem.map((_, i) => { const id = d.ordem[i]; return `<li class="${id === undefined ? 'vaga' : ''}" ${id === undefined ? '' : `style="--p:${h.cor(id)}"`}><span class="lugar">${i + 1}º</span>${id === undefined ? '' : pessoa(v, id, h)}</li>`; }).join('')}</ol>`;
    const eu = id => id === v.eu && n ? '<small>Você</small>' : '';
    return `${conta(d)}<h1 class="menor">${fora.length ? (d.ordem.length ? 'Quem vem depois?' : 'Toque em quem tem o menor número') : 'Confira a ordem, do menor ao maior'}</h1>${tema(d.tema, h)}${n ? secreto(n, h) : ''}
      <ol class="fila arruma">${d.ordem.map((id, i) => `<li style="--p:${h.cor(id)}"><span class="lugar">${i + 1}º</span>${h.botao(`<b>${h.nome(id)}</b>${nota(d, id, h) || eu(id)}`, 'voltar', { id }, 'quem', `aria-label="Tirar ${h.nome(id)} da ordem"`)}${h.botao('<i class="seta"></i>', 'mover', { id, i: i - 1 }, 'move', `aria-label="${h.nome(id)} antes" ${i ? '' : 'disabled'}`)}${h.botao('<i class="seta desce"></i>', 'mover', { id, i: i + 1 }, 'move', `aria-label="${h.nome(id)} depois" ${i < d.ordem.length - 1 ? '' : 'disabled'}`)}</li>`).join('')}
      ${fora.map(id => `<li class="solta" style="--p:${h.cor(id)}">${h.botao(`<b>${h.nome(id)}</b>${nota(d, id, h) || eu(id)}`, 'por', { id }, 'quem')}</li>`).join('')}</ol>
      <div class="pe">${d.ordem.length ? '<p class="sub">Toque num nome já posto para tirar.</p>' : ''}${h.botao(fora.length ? (fora.length === 1 ? 'Falta 1 pessoa' : `Faltam ${fora.length} pessoas`) : 'Travar a ordem', 'revelar', {}, 'go', fora.length ? 'disabled' : '')}</div>`;
  },
  revelar(v, h) {
    const d = v.d, ult = d.ordem[d.abertos - 1], errou = ult !== undefined && d.erros.includes(ult), vez = d.ordem[d.abertos], minha = joga(v, h) && !d.acabou && v.eu === vez;
    const erros = d.erros.length, morreu = d.vidas <= 0;
    // O desfecho do último número só aparece depois do suspense (classe "depois").
    const titulo = d.acabou ? (morreu ? 'Acabaram as vidas' : erros ? h.plural(erros, 'vida perdida', 'vidas perdidas') + ' na rodada' : 'Ordem perfeita') : minha ? 'Sua vez. Mostre o número' : `Agora, ${h.nome(vez)}`;
    const linha = (id, i) => {
      const aberto = i < d.abertos, ruim = d.erros.includes(id), agora = aberto && i === d.abertos - 1, n = d.nums[id];
      return `<li class="${aberto ? 'aberto' : ''}${ruim ? ' ruim' : ''}${agora ? ' agora' : ''}${!aberto && d.acabou ? ' resto' : ''}${!d.acabou && i === d.abertos ? ' vez' : ''}" style="--p:${h.cor(id)}">${pessoa(v, id, h)}${ruim ? '<em>menor que o anterior</em>' : ''}<span class="carta" ${n === undefined ? '' : `style="--g:${CALOR[n - 1]}"`}>${n === undefined ? '?' : `${carinha(n)}<b>${n}</b>`}</span></li>`;
    };
    const k = d.k + '/' + d.abertos; if (k !== erro.k) erro = { k, ate: errou ? performance.now() + ESPERA + DURA : 0 };
    const nota = errou ? `<div class="fora depois"><h1>Fora de ordem: ${d.nums[ult]} depois de ${d.nums[d.ordem[d.abertos - 2]]}</h1><p><i></i>Menos uma vida</p></div>` : '';
    let pe = '';
    if (joga(v, h)) pe = d.acabou ? h.botao(morreu || d.n >= d.total ? 'Ver o resultado' : 'Próxima rodada', 'proxima', { k: d.k }) : minha ? h.botao('Virar meu número', 'virar', { i: d.abertos }) : chefe(v, h) ? h.botao(`Virar o de ${h.nome(vez)}`, 'virar', { i: d.abertos }, '') : '';
    return `${conta(d, errou)}<div class="titulo${nota ? performance.now() < erro.ate ? ' erro' : ' errou' : ''}">${nota}<h1 class="${ult === undefined ? '' : 'depois'}">${titulo}</h1></div>${tema(d.tema, h)}<ol class="fila mostra">${d.ordem.map(linha).join('')}</ol>${pe ? `<div class="pe ${ult === undefined ? '' : 'depois'}">${pe}</div>` : ''}`;
  },
  fim(v, h) {
    const d = v.d, ganhou = d.vidas > 0, m = d.vidas / d.max;
    return `<div class="desfecho">${carinha(ganhou ? 10 : 1)}<h1>${ganhou ? 'Vocês venceram' : 'Acabaram as vidas'}</h1>${vidas(d)}</div><p>${!ganhou ? `Foram ${d.feitas.length} de ${h.plural(d.total, 'rodada', 'rodadas')}. A próxima vai melhor.` : m === 1 ? 'Nenhum erro. Isso já é telepatia.' : m > .5 ? 'Sobrou vida. Vocês se conhecem bem.' : 'Foi por pouco, mas valeu.'}</p>
      <ol class="feitas">${d.feitas.map(f => `<li><span>${h.esc(f.tema[0])}<small>${h.nome(f.chefe)} ordenou</small></span><b>${f.erros ? h.plural(f.erros, 'erro', 'erros') : 'Perfeita'}</b></li>`).join('')}</ol>`;
  },
  liga(v, h, app) {
    clearTimeout(relogio); const t = app.querySelector('.titulo.erro'); if (t) relogio = setTimeout(() => t.classList.replace('erro', 'errou'), Math.max(0, erro.ate - performance.now()));
    if (v.tela === 'revelar' && !h.telao) (app.querySelector('.vez') ?? app.querySelector('.agora'))?.scrollIntoView({ block: 'nearest' });
    if (v.tela !== 'falar') return;
    const f = app.querySelector('.notas'); if (!f) return;
    const campos = [...f.querySelectorAll('input')];
    for (const [i, c] of campos.entries()) {
      // A nota gravada volta se a página for recarregada; o que está no campo tem preferência.
      if (!c.value && document.activeElement !== c) c.value = v.d.notas?.[c.name.slice(1)] ?? '';
      c.addEventListener('change', () => h.manda('notas', { [c.name]: c.value }));
      // Enter passa para o próximo campo, em vez de encerrar a etapa.
      c.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); campos[i + 1] ? campos[i + 1].focus() : c.blur(); });
    }
  },
};
