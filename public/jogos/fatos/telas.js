import { escreve, le } from './numero.js';
// Lugar escolhido neste celular e ainda não confirmado. Vive fora da tela, que a base refaz quando quer.
let L = {}, relogio;
const joga = (v, h) => !h.telao && !h.assiste;
const conta = d => `<p class="sub">Pergunta ${d.rodada} de ${d.total} · ${d.pts} ${d.pts === 1 ? 'ponto' : 'pontos'}</p>`;
const cena = (fala, fila = '', resto = '') => `<section class="cena"><div class="fala">${fala}</div>${fila}<div class="resto">${resto}</div></section>`;
const seta = (h, id, dir = '', classe = '') => `<div class="seta ${classe}" style="--p:${h.cor(id)}" data-de="${id}"><span>${h.nome(id)}</span><b>${dir}</b></div>`;
// Recebe do menor para o maior e desenha o maior em cima.
const fila = (itens, classe = '') => `<div class="fila ${classe}"><p class="ponta">Maior</p><ol>${itens.map(x => `<li>${x}</li>`).reverse().join('')}</ol><p class="ponta">Menor</p></div>`;
const suaResposta = (d, h) => `<p>Sua resposta: <b>${minha(d)(h)}</b></p>`;
const minha = d => h => d.minha === null ? '' : h.esc(escreve(d.minha, d.q));

// Fila com um vão tocável entre cada duas setas. A minha entra no vão escolhido.
const outras = v => v.tela === 'ajuste' ? v.d.fila.filter(id => id !== v.eu) : v.d.fila;
const marca = v => [v.tela, v.d.k, v.d.fila.join()].join('/');
function escolha(v, h) {
  const o = outras(v), onde = i => !o.length ? 'Único lugar' : i === 0 ? `Abaixo de ${h.nome(o[0])}` : i === o.length ? `Acima de ${h.nome(o.at(-1))}` : `Entre ${h.nome(o[i - 1])} e ${h.nome(o[i])}`;
  if (L.m !== marca(v)) L = { m: marca(v), p: v.tela === 'ajuste' ? v.d.fila.indexOf(v.eu) : null };
  // Enquanto nada mudou, cada espaço mostra um sinal de mais, para parecer lugar de toque.
  const parado = L.p === (v.tela === 'ajuste' ? v.d.fila.indexOf(v.eu) : null);
  let r = ''; const vao = i => `<button type="button" class="vao${L.p === i ? ' aqui' : ''}" data-vao="${i}" aria-pressed="${L.p === i}" aria-label="${onde(i)}">${L.p === i ? seta(h, v.eu, h.esc(curto(v.d.minha, v.d.q)), 'eu') : parado ? '<i class="mais"></i>' : '<i></i>'}</button>`;
  for (let i = o.length; i >= 0; i--) r += vao(i) + (i ? seta(h, o[i - 1], '?') : '');
  return `<div class="fila mexe"><p class="ponta">Maior</p><div class="vaos">${r}</div><p class="ponta">Menor</p></div>`;
}
const pergunta = d => `<h1>${d.q.t}</h1>${conta(d)}`;
// Dentro da seta, unidade comprida tomaria o lugar do nome: fica só o número.
const curto = (v, q) => escreve(v, q.varios.length > 9 ? { ...q, um: '', varios: '' } : q);
// Parte das setas que fica, em média, numa fila ao acaso, por número de pessoas: mesa pequena acerta muito sem saber nada.
const ACASO = { 2: .75, 3: .67, 4: .6, 5: .56, 6: .52, 7: .5, 8: .47 };
const pontos = (h, n) => h.plural(n, 'ponto', 'pontos');

export default {
  responder(v, h) {
    const d = v.d, foi = d.ok.includes(v.eu), falta = d.quem.length - d.ok.length, nota = d.nota ? `<p class="nota">${d.nota}</p>` : '';
    if (!joga(v, h)) return cena(nota + pergunta(d), '', `<p>Cada um responde em segredo no próprio celular.</p>${h.gente(d.quem, d.ok)}`);
    const troca = v.eu === d.comeca ? h.botao('Trocar a pergunta', 'trocar', { k: d.k }, 'link') : '';
    if (foi) return cena(nota + pergunta(d), '', `<p>${d.fora ? 'Você ficou de fora desta.' : `Sua resposta: <b>${minha(d)(h)}</b>`}</p><p>${falta === 1 ? 'Falta 1 pessoa.' : `Faltam ${falta} pessoas.`}</p>${h.gente(d.quem, d.ok)}<div class="pe">${h.botao('Mudar minha resposta', 'mudar', { k: d.k }, '')}${troca}</div>`);
    const p = d.q, un = p.um === 'R$' ? '' : p.varios;
    return cena(nota + pergunta(d), '', `<form data-f="responder" class="numero"><input type="hidden" name="k" value="${d.k}"><label for="num-${d.k}">Sua resposta, em segredo</label><div class="campo">${p.um === 'R$' ? '<span>R$</span>' : ''}<input id="num-${d.k}" name="v" inputmode="${p.dec ? 'decimal' : 'numeric'}" autocomplete="off" maxlength="12" enterkeyhint="send" value="${d.minha === null ? '' : String(d.minha).replace('.', ',')}" required>${un ? `<span>${h.esc(un)}</span>` : ''}</div><button class="go">Responder</button></form><div class="opcoes">${h.botao('Ficar de fora desta', 'pular', { k: d.k }, 'link')}${troca}</div>${h.gente(d.quem, d.ok)}`);
  },
  colocar(v, h) {
    const d = v.d, meu = joga(v, h) && d.vez === v.eu;
    if (meu) return cena(`<h1>Onde entra a sua seta?</h1><p>${d.q.t}</p>${suaResposta(d, h)}`, escolha(v, h), `<div class="pe fixo"><button class="go" id="poe" ${L.p === null ? 'disabled' : ''}>${L.p === null ? 'Toque num espaço da fila' : 'Colocar aqui'}</button></div>`);
    const eu = joga(v, h) && d.minha !== null ? `<p>Sua resposta: <b>${minha(d)(h)}</b>. Não conte.</p>` : '';
    return cena(`<h1>${h.nome(d.vez)} está escolhendo o lugar</h1><p>${d.q.t}</p>${eu}`, fila(d.fila.map(id => seta(h, id, '?', id === v.eu ? 'eu' : ''))),
      d.espera.length ? `<p class="sub">Depois: ${d.espera.map(id => id === v.eu && joga(v, h) ? '<b>você</b>' : h.nome(id)).join(', ')}</p>` : '');
  },
  ajuste(v, h) {
    const d = v.d, meu = joga(v, h) && d.vez === v.eu;
    if (meu) { const f = escolha(v, h), igual = L.p === d.fila.indexOf(v.eu); return cena(`<h1>Quer mudar a sua seta?</h1><p>${d.q.t}</p>${suaResposta(d, h)}`, f, `<div class="pe fixo"><button class="go" id="poe">${igual ? 'Deixar onde está' : 'Mudar para cá'}</button></div>`); }
    return cena(`<h1>${h.nome(d.vez)} pode mudar a própria seta</h1><p>${d.q.t}</p>`, fila(d.fila.map(id => seta(h, id, '?', id === d.vez ? 'foco' : ''))), '<p class="sub">Depois as setas abrem, do menor para o maior.</p>');
  },
  revelar(v, h) {
    const d = v.d, n = d.abertas.length, ult = d.abertas.at(-1), prox = d.fila[n], sou = joga(v, h) && prox === v.eu;
    const itens = d.fila.map((id, i) => i < n ? seta(h, id, h.esc(curto(d.abertas[i].v, d.q)), 'aberta' + (i === n - 1 ? ' nova' : '')) : seta(h, id, '?', i === n ? 'foco' : ''));
    const fala = ult ? `<h1 class="valor">${h.nome(ult.id)}: ${h.esc(escreve(ult.v, d.q))}</h1><p class="veredito ${d.cabe ? 'bom' : 'ruim'}">${n === 1 ? 'É a primeira. Agora só pode subir.' : d.cabe ? `Cabe na ordem. ${d.certas} de ${n} até aqui.` : `${ult.v < d.abertas[n - 2].v ? 'É menor que a anterior.' : 'Ainda não cabe com as de baixo.'} ${n - d.certas === 1 ? 'Uma das setas vai sair.' : `${n - d.certas} setas vão sair.`}`}</p>` : `<h1>${sou ? 'Você está no menor lugar' : `${h.nome(prox)} está no menor lugar`}</h1><p>As setas abrem de baixo para cima.</p>`;
    return cena(`<p>${d.q.t}</p><div class="aberto">${fala}</div>`, fila(itens),
      joga(v, h) ? `<div class="pe fixo">${sou ? h.botao('Abrir a minha seta', 'abrir', { k: d.k, n }) : h.botao(`Abrir a seta de ${h.nome(prox)}`, 'abrir', { k: d.k, n }, '')}</div>` : `<p>Agora: <b>${h.nome(prox)}</b></p>`);
  },
  resultado(v, h) {
    const d = v.d, r = d.res, fora = r.fila.filter(x => !x.fica).length;
    const itens = r.fila.map(x => seta(h, x.id, h.esc(curto(x.v, d.q)), 'aberta' + (x.fica ? '' : ' sai')));
    const sem = r.sem.length ? `<p class="sub">Não ${r.sem.length === 1 ? 'colocou' : 'colocaram'} a tempo: ${r.sem.map(x => `${h.nome(x.id)} (${h.esc(escreve(x.v, d.q))})`).join(', ')}</p>` : '';
    return cena(`<h1>${r.pts === r.de ? `Fila perfeita: ${pontos(h, r.pts)}` : `${pontos(h, r.pts)} de ${r.de}`}</h1><p>${d.q.t}</p>${fora ? `<p class="sub">${fora === 1 ? 'A seta riscada saiu' : 'As setas riscadas saíram'} para o resto ficar em ordem.</p>` : ''}`, fila(itens),
      `${sem}<p>Peçam a história do número mais estranho.</p>${d.de > r.de ? `<p>Total do grupo: <b>${d.pts}</b> de ${d.de}</p>` : ''}${joga(v, h) ? `<div class="pe fixo">${h.botao(d.prox === null ? 'Ver o resultado' : 'Próxima pergunta', 'proxima', { k: d.k })}</div>` : ''}`);
  },
  fim(v, h) {
    const d = v.d, m = d.de ? d.pts / d.de : 0, perfeitas = d.feitas.filter(f => f.pts === f.de).length;
    // Quanto a turma foi além do acaso: 0 é pôr as setas sem saber nada, 1 é acertar tudo.
    const a = ACASO[Math.min(8, Math.max(2, Math.round(d.de / (d.feitas.length || 1))))], s = (m - a) / (1 - a), lista = h.telao ? d.feitas.slice(-5) : d.feitas;
    return `<div class="final"><img src="/jogos/fatos/turma.svg" alt=""><div><h1>Fim de jogo</h1><div class="total"><b>${d.pts}</b><span>de ${pontos(h, d.de)}</span></div></div></div><div class="trena" aria-hidden="true"><i style="width:${Math.round(m * 100)}%"></i></div><p>${!d.de ? 'Nenhuma pergunta valeu.' : m === 1 ? 'Perfeito. Aqui ninguém tem segredo.' : s >= .75 ? 'Vocês se conhecem muito bem.' : s >= .5 ? 'Vocês se conhecem bem.' : s >= .25 ? 'Vocês ainda têm o que descobrir.' : 'Hora de conversar mais.'}</p>${d.de ? `<p>Filas perfeitas: <b>${perfeitas}</b> de ${d.feitas.length}</p>` : ''}
      <ul class="feitas">${lista.map(f => `<li><span>${f.t}</span><b>${f.pts} de ${f.de}</b></li>`).join('')}</ul>`;
  },
  liga(v, h, app) {
    clearTimeout(relogio); const d = v.d;
    if (v.tela === 'responder') {
      const f = app.querySelector('.numero'); if (!f) return; const c = f.v;
      // Troca o balão do navegador, que sai em outra língua, pelo aviso do jogo; e confere antes de mandar.
      f.noValidate = true; f.addEventListener('submit', e => { const r = le(c.value, d.q); if (r.erro) { e.preventDefault(); e.stopPropagation(); h.aviso(r.erro); c.focus(); } });
      // No fim do tempo, o que já está escrito vai sozinho.
      if (v.fimEm) relogio = setTimeout(() => { if (c.isConnected && le(c.value, d.q).v !== undefined) h.manda('responder', { k: d.k, v: c.value }); }, Math.max(0, v.fimEm - h.agora() - 1000));
      return;
    }
    if (v.tela === 'revelar') {
      const chave = d.k + '/' + d.abertas.length; if (chave !== L.abriu) { L = { abriu: chave }; if (d.abertas.length) app.querySelector('.cena').classList.add('anima'); }
      const nova = app.querySelector('.foco'); nova?.scrollIntoView?.({ block: 'nearest' }); return;
    }
    const alvo = app.querySelector('.fila.mexe'), poe = app.querySelector('#poe'); if (!alvo) return;
    const rotulo = () => { poe.disabled = L.p === null; poe.textContent = L.p === null ? 'Toque num espaço da fila' : v.tela === 'colocar' ? 'Colocar aqui' : L.p === d.fila.indexOf(v.eu) ? 'Deixar onde está' : 'Mudar para cá'; };
    alvo.addEventListener('click', e => {
      const b = e.target.closest('[data-vao]'); if (!b) return; L.p = +b.dataset.vao;
      const t = document.createElement('div'); t.innerHTML = escolha(v, h); alvo.replaceChildren(...t.firstElementChild.childNodes); rotulo();
      alvo.querySelector(`[data-vao="${L.p}"]`).focus({ preventScroll: true });
    });
    poe.addEventListener('click', async () => { if (L.p === null) return; poe.disabled = true; const l = L; await h.manda(v.tela === 'colocar' ? 'colocar' : 'ajustar', { k: d.k, n: outras(v).length, p: l.p }); if (poe.isConnected && l === L) rotulo(); });
  },
};
