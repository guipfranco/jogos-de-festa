import { anima, editor, esquece, svg } from '../rabisco/desenho.js';
const mudo = h => h.telao || h.assiste;
const ACABOU = 'Acabou o tempo, mandando';
const nome = (d, h, id) => h.esc(d.nomes[id] ?? 'Quem saiu'), nomes = (d, h, l) => l.map(id => nome(d, h, id)).join(' e ');
const lista = (d, h, l) => l.map(id => nome(d, h, id)).join(', ').replace(/, ([^,]*)$/, ' e $1');
const quadro = (d, h) => `<div class="moldura">${svg(d.x, 'Desenho de ' + (d.nomes[d.de] ?? ''))}</div>`;
const onde = (d, h) => `<p class="sub onde">Desenho ${d.n + 1} de ${d.total}, de <b>${nome(d, h, d.de)}</b>${d.rodadas > 1 ? `. Rodada ${d.r + 1} de ${d.rodadas}` : ''}</p>`;
const falta = (v, h, oque) => { const d = v.d, n = d.jogam.filter(id => !d.prontos.includes(id)).length; return `<p>${d.fechando ? 'Recolhendo o que falta.' : `${n === 1 ? 'Falta' : 'Faltam'} ${h.plural(n, 'pessoa', 'pessoas')} ${oque}.`}</p>${h.gente(d.jogam, d.prontos)}`; };
// O segredo de quem desenhou fica fechado até a própria pessoa tocar.
const segredo = (d, h) => `<details class="segredo"><summary>Rever a minha frase</summary><p>${h.esc(d.frase)}</p></details>`;
const cena2 = (d, h, dentro, cls = '') => `<div class="cena ${cls}">${quadro(d, h)}<div class="lado">${dentro}</div></div>`;
const passa = (v, h, txt) => mudo(h) ? '' : `<div class="pe">${h.botao(txt, 'seguinte', { seq: v.d.seq, k: v.d.k })}</div>`;
const curtir = (v, h, i, txt = 'Curtir') => { const sim = v.d.curti.includes(i); return h.botao(sim ? 'Curtido' : txt, 'curtir', { seq: v.d.seq, i }, 'curtir', `aria-pressed="${sim}"`); };

let ed = null, rel, olho, V, H, mandando = '', cena = {}, visto = '', volta = 0;
const campo = () => document.querySelector('#titulo input');
const rasc = 'quadro-texto', le = () => { try { return JSON.parse(sessionStorage.getItem(rasc)) ?? {}; } catch { return {}; } };
const guarda = c => { try { sessionStorage.setItem(rasc, JSON.stringify({ id: c.id, t: c.value })); } catch {} };
const chaveDe = d => `quadro-${d.p}-${d.r}`;
// Manda o que está na tela. `so`: foi o relógio, não o dedo.
async function entrega(so, vez = 0) {
  clearTimeout(rel); const d = V?.d, c = campo(), b = document.querySelector('#entregar,#titulo .go'); if (!d || !b) return;
  const des = !c, k = des ? chaveDe(d) : c.id; if (mandando === k) return;
  if (des && ed?.k !== k) return;
  const x = des ? (ed.vazio ? null : ed.ler()) : c.value.trim() || null;
  if (x === null && !(des && d.fechando)) { if (!so) H.aviso(des ? 'Desenhe alguma coisa primeiro.' : 'Escreva um título primeiro.'); return; }
  mandando = k; b.disabled = true;
  const ok = await H.manda(des ? 'entregar' : 'escrever', { ...(des ? { r: d.r, ...(x === null ? { nada: true } : { x }) } : { seq: d.seq, t: x }), ...(vez ? { vez } : {}) }); mandando = '';
  if (ok) { if (des) esquece(k); return; }
  if (b.isConnected) b.disabled = false;
  // Pelo relógio, insiste enquanto a etapa ainda está aberta.
  if (so && vez < 8) rel = setTimeout(() => { if (document.querySelector('#entregar,#titulo') && (des ? chaveDe(V.d) === k : campo()?.id === k)) entrega(true, vez + 1); }, 450);
}
// A folha é o maior quadrado que cabe com as ferramentas (104 px) entre a frase e o botão.
function cabe(vaga) { olho?.disconnect(); olho = new ResizeObserver(() => { if (vaga.clientHeight) ed?.no.firstChild.style.setProperty('width', Math.min(vaga.clientWidth, Math.max(230, vaga.clientHeight - 104)) + 'px'); }); olho.observe(vaga); }

export default {
  desenhar(v, h) {
    const d = v.d, r = d.rodadas > 1 ? `<p class="sub">Rodada ${d.r + 1} de ${d.rodadas}</p>` : '';
    if (mudo(h)) return `${r}<h1>Desenhem a frase que está no celular</h1><p>Sem escrever nada no desenho. Escondam a tela dos vizinhos.</p>${falta(v, h, 'entregar')}`;
    if (d.entreguei || !d.frase) return `${r}<h1>${d.frase ? 'Desenho entregue' : 'Você entra no próximo desenho'}</h1>${d.frase ? '<p>Não conte para ninguém o que era.</p>' : ''}${falta(v, h, 'entregar')}${d.frase ? segredo(d, h) : ''}`;
    return `<div class="mesa"><div class="tema"><h1><small>Desenhe</small> ${h.esc(d.frase)}</h1>${d.podeTrocar && !d.fechando ? h.botao('Outra frase', 'trocarFrase', {}, 'link') : ''}</div><div id="ed"></div><button class="go" id="entregar">${d.fechando ? ACABOU : 'Entregar desenho'}</button></div>`;
  },
  titulo(v, h) {
    const d = v.d, meu = !mudo(h) && v.eu === d.de, faltou = d.faltou.length ? `<p class="sub">Sem desenho nesta rodada: ${lista(d, h, d.faltou)}.</p>` : '';
    if (mudo(h)) return `${onde(d, h)}${cena2(d, h, `<h1>Que título é este?</h1><p>Invente no celular um título que pareça o verdadeiro.</p>${falta(v, h, 'escrever')}${faltou}`)}`;
    if (meu) return `${onde(d, h)}${cena2(d, h, `<h2>É o seu desenho. Faça cara de paisagem</h2><p>Os outros estão inventando títulos para ele.</p>${falta(v, h, 'escrever')}${segredo(d, h)}${faltou}`)}`;
    if (d.meu != null) return `${onde(d, h)}${cena2(d, h, `<div class="placa"><small>Seu título</small><b>${h.esc(d.meu)}</b></div>${falta(v, h, 'escrever')}${faltou}`)}`;
    return `${onde(d, h)}<div class="escreve">${quadro(d, h)}<form id="titulo"><label for="tit-${d.p}-${d.seq}"><b>Invente um título que engane os outros</b></label><input id="tit-${d.p}-${d.seq}" maxlength="50" autocomplete="off" enterkeyhint="send" placeholder="Bicho ou coisa, fazendo o quê?"><button class="go">${d.fechando ? ACABOU : 'Mandar título'}</button></form>
      <div class="ajuda"><p class="sub">Sem ideia? Escreva o que está vendo e toque num final.</p><div class="finais">${d.finais.map((f, i) => `<button type="button" class="final" data-g="${Math.floor(i / 3)}">${h.esc(f)}</button>`).join('')}<button type="button" class="link" id="mais">Outros finais</button></div></div>${faltou}</div>`;
  },
  escolher(v, h) {
    const d = v.d, meu = !mudo(h) && v.eu === d.de, livre = !mudo(h) && !meu && d.voto == null, muitas = d.ops.length > 5 ? ' muitas' : '';
    if (mudo(h)) return `${onde(d, h)}${cena2(d, h, `<h2>Qual é o título verdadeiro?</h2><p class="sub">Alguém leia em voz alta. ${d.prontos.length} de ${d.jogam.length} já escolheram.</p><ul class="ops">${d.ops.map(t => `<li>${h.esc(t)}</li>`).join('')}</ul>`, 'cheia' + muitas)}`;
    if (livre) return `${onde(d, h)}${cena2(d, h, `<h2>Qual é o título verdadeiro?</h2><p class="sub">Alguém leia em voz alta.</p><div class="ops">${d.ops.map((t, i) => h.botao(h.esc(t) + (i === d.minha ? ' <small>o seu</small>' : ''), 'votar', { seq: d.seq, i }, '', i === d.minha ? 'disabled' : '')).join('')}</div>`, 'baixa' + muitas)}`;
    const n = d.jogam.filter(id => !d.prontos.includes(id)).length;
    return `${onde(d, h)}${cena2(d, h, `<h2>${meu ? 'Estão procurando o título verdadeiro' : 'Escolhido'}. Curta os engraçados</h2><p class="sub">${n === 1 ? 'Falta' : 'Faltam'} ${h.plural(n, 'pessoa', 'pessoas')} escolher. Curtida não vale ponto.</p><ul class="curte">${d.ops.map((t, i) => `<li class="${d.voto === i ? 'voto' : ''}"><span>${h.esc(t)}${d.voto === i ? ' <small>sua escolha</small>' : i === d.minha ? ' <small>o seu</small>' : ''}</span>${i === d.minha ? '' : curtir(v, h, i)}</li>`).join('')}</ul>${meu ? segredo(d, h) : ''}`, 'baixa' + muitas)}`;
  },
  revelar(v, h) {
    const d = v.d, n = d.cairam.length, eu = !mudo(h) && v.eu, gente = l => h.gente(l);
    const conta = x => x ? `<p class="sub">${h.plural(x, 'curtida', 'curtidas')}</p>` : '';
    if (!d.certa) return `${onde(d, h)}${cena2(d, h, `<div class="placa"><b>${h.esc(d.t)}</b></div><div class="caiu"><p>${n === 1 ? 'Quem escolheu este' : `${n} pessoas escolheram este`}</p>${gente(d.cairam)}</div>
      <div class="autoria"><h2>${d.autores.length ? `Título falso de ${nomes(d, h, d.autores)}` : 'Título falso, inventado pelo jogo'}</h2><p>${d.autores.length ? `${d.autores.length > 1 ? 'Cada um ganha' : 'Ganha'} ${h.plural(n, 'ponto', 'pontos')}, um por pessoa enganada` : 'Ninguém ganha ponto.'}</p>${conta(d.curtidas)}</div>
      ${eu && !d.casa && !d.autores.includes(v.eu) ? curtir(v, h, d.i, 'Curtir este título') : ''}`)}${passa(v, h, 'Continuar')}`;
    const a = d.autores.length, achou = n + a, ult = d.n === d.total - 1;
    return `${onde(d, h)}${cena2(d, h, `<div class="placa certa"><small>O título verdadeiro</small><b>${h.esc(d.frase)}</b></div>
      <div class="acertou"><p><b>${n ? `${n === 1 ? 'Achou' : 'Acharam'}, 2 pontos${n > 1 ? ' para cada' : ''}` : a ? 'Ninguém escolheu este' : 'Ninguém achou'}</b></p>${n ? gente(d.cairam) : ''}${a ? `<p><b>${a === 1 ? 'Escreveu o próprio verdadeiro' : 'Escreveram o próprio verdadeiro'}, 2 pontos${a > 1 ? ' para cada' : ''}</b></p>${gente(d.autores)}` : ''}
      <p>${achou ? `${nome(d, h, d.de)} ganha ${h.plural(achou, 'ponto', 'pontos')} pelo desenho` : `${nome(d, h, d.de)}, explique esse desenho.`}</p></div>
      ${d.resto.length ? `<div class="resto"><b>Não enganou ninguém</b><ul class="curte">${d.resto.map(r => `<li><span>${h.esc(r.t)} <small>${nomes(d, h, r.de)}${r.curtidas ? `, ${h.plural(r.curtidas, 'curtida', 'curtidas')}` : ''}</small></span>${eu && !r.de.includes(v.eu) ? curtir(v, h, r.i) : ''}</li>`).join('')}</ul></div>` : ''}`, 'fecha')}${passa(v, h, !ult ? 'Próximo desenho' : d.r < d.rodadas - 1 ? 'Ver o placar' : 'Ver o resultado')}`;
  },
  placar(v, h) { return `<h1>Placar</h1><p>Vem aí mais um desenho de cada pessoa.</p>${h.ranking()}${passa(v, h, 'Próxima rodada')}`; },
  fim(v, h) {
    const d = v.d, m = d.melhor, c = d.curtida, l = h.telao ? d.galeria.slice(-8) : d.galeria;
    return `<div class="fim"><section><h1>Fim da exposição</h1>${h.ranking()}<div class="premios">${m ? `<p><b>Título que mais enganou</b><br>${h.esc(m.t)}<br><small>${nomes(d, h, m.de)}, ${h.plural(m.n, 'pessoa caiu', 'pessoas caíram')}</small></p>` : ''}${c ? `<p><b>Títulos mais curtidos</b><br>${nomes(d, h, c.de)} <small>${h.plural(c.n, 'curtida', 'curtidas')}</small></p>` : ''}</div></section>
      ${l.length ? `<section class="galeria">${l.map(o => `<figure><div class="moldura">${svg(o.x, 'Desenho de ' + (d.nomes[o.de] ?? ''))}</div><figcaption><b>${h.esc(o.frase)}</b><small>${nome(d, h, o.de)}, ${o.n ? h.plural(o.n, 'pessoa achou', 'pessoas acharam') : 'ninguém achou'}</small></figcaption></figure>`).join('')}</section>` : '<p>Ninguém desenhou nada.</p>'}</div>`;
  },
  liga(v, h, app) {
    V = v; H = h; clearTimeout(rel); const d = v.d, agora = performance.now();
    // Mesma etapa com outro conteúdo: a base só volta ao topo quando muda o nome da tela.
    const k = [v.tela, d.p, d.r, d.seq, d.k].join(); if (k !== visto) { if (visto) scrollTo(0, 0); visto = k; cena = { em: agora }; volta = 0; }
    const des = v.tela === 'titulo' && app.querySelector('.moldura .desenho'); if (des) anima(des, { desde: agora - cena.em });
    if (v.tela === 'revelar') app.querySelector('.cena').classList.toggle('chega', agora - cena.em < 400);
    const vaga = app.querySelector('#ed');
    if (vaga) {
      const chave = chaveDe(d);
      if (ed?.k !== chave) { if (ed) { ed.solta(); esquece(ed.k); } const no = document.createElement('div'), e = editor(no, { chave }); ed = { k: chave, no, ler: e.ler, solta: e.fim, get vazio() { return e.vazio; } }; }
      vaga.append(ed.no); cabe(vaga); document.getElementById('entregar').onclick = () => entrega(false);
    } else if (ed) { ed.solta(); esquece(ed.k); ed = null; }
    const c = campo();
    if (c) {
      const g = le(); if (!c.value && g.id === c.id) c.value = g.t;
      c.oninput = () => guarda(c); c.form.onsubmit = e => { e.preventDefault(); e.stopPropagation(); c.blur(); entrega(false); };
      const fs = [...app.querySelectorAll('.final')], mostra = () => fs.forEach(b => { b.hidden = +b.dataset.g !== volta; }); mostra();
      document.getElementById('mais').onclick = () => { volta = (volta + 1) % 3; mostra(); };
      for (const b of fs) b.onclick = () => {
        // Outro final toma o lugar do anterior.
        let t = c.value.trim(); for (const f of d.finais) if (t.endsWith(' ' + f)) t = t.slice(0, -f.length).trim();
        if (!t) { h.aviso('Escreva primeiro o que você está vendo.'); c.focus(); return; }
        const n = t + ' ' + b.textContent; if (n.length > c.maxLength) return h.aviso('Não coube. Encurte o começo.'); c.value = n; guarda(c);
      };
    }
    if (c || vaga) { if (d.fechando) entrega(true); else if (v.fimEm) rel = setTimeout(() => entrega(true), Math.max(0, v.fimEm - h.agora()) + 150); }
  },
};
