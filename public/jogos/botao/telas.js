import { editor, esquece, svg } from '../rabisco/desenho.js';
const mudo = h => h.telao || h.assiste;
const TIPO = { escrever: ['Escrever', 'escrevendo'], desenhar: ['Desenhar', 'desenhando'], escala: ['Dar nota', 'dando nota'], escolher: ['Escolher', 'escolhendo'] };
const ICONE = {
  escrever: '<path d="M5 27l2-8L21 5l6 6-14 14z"/><path d="M18 8l6 6"/>', desenhar: '<path d="M6 22c4-14 8-14 9-5s5 7 11-8"/><circle cx="6" cy="25" r="1.5"/>',
  escala: '<path d="M6 26V17M13 26v-6M20 26V10M27 26V5"/>', escolher: '<path d="M5 8h4M5 16h4M5 24h4M14 8h13M14 16h13M14 24h13"/>',
};
const icone = t => `<svg viewBox="0 0 32 32" width="34" height="34" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONE[t]}</svg>`;
const nome = (d, h, id) => h.esc(d.nomes[id] ?? 'Quem saiu');
const junta = l => l.join(', ').replace(/, ([^,]*)$/, ' e $1');
const nomes = (d, h, l) => junta(l.map(id => nome(d, h, id)));
const relogio = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// A tripulação: um boneco por pessoa, com o uniforme na cor dela. O disfarce só cai no fim.
const PELE = ['#f1c59b', '#8a5636', '#d79a68', '#5f3a27', '#f7dcc2', '#b97a4b'], PELO = ['#2a1a14', '#16110f', '#7a3b12', '#0f0d0d', '#d9a02b', '#3a2a20'];
const CABELO = ['<path d="M18 27c-3-21 31-23 28 0-5-7-9-9-14-9s-10 3-14 9z"/>', '<path d="M17 34c-6-31 36-31 30 0l-3-8c-8 1-16-1-20-6-2 5-4 8-7 14z"/>', '<circle cx="32" cy="9" r="6"/><path d="M18 26c-1-19 29-19 28 0-8-6-20-6-28 0z"/>', '<path d="M16 42c-5-42 37-42 32 0h-5V26c-8 0-14-2-17-6-1 4-3 6-5 7v15z"/>', '<path d="M18 26l1-9 5 3 3-7 5 5 6-5 2 7 6-2v8c-8-5-20-5-28 0z"/>'];
const boneco = (h, id, alien = false) => `<svg class="boneco" viewBox="0 0 64 64" aria-hidden="true"><path d="M6 64c0-13 11-18 26-18s26 5 26 18z" fill="${h.cor(id)}"/><path d="M22 47l10 10 10-10-3-3H25z" fill="#ffc21a"/><rect x="27" y="38" width="10" height="11" rx="4" fill="${alien ? '#5fae2e' : PELE[id % 6]}"/><ellipse cx="32" cy="29" rx="14" ry="16" fill="${alien ? '#8fdc4a' : PELE[id % 6]}"/>${alien
  ? '<path d="M24 14L18 4M40 14l6-10" stroke="#5fae2e" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="4" r="3" fill="#c3161c"/><circle cx="46" cy="4" r="3" fill="#c3161c"/><circle cx="32" cy="27" r="8.500" fill="#fff6c9"/><ellipse cx="32" cy="27" rx="2.200" ry="7" fill="#0c2b2e"/><path d="M25 39q7 4 14 0" stroke="#0c2b2e" stroke-width="2.500" fill="none" stroke-linecap="round"/>'
  : `<g fill="${PELO[id % 6]}">${CABELO[id % 5]}</g><g fill="#fff"><circle cx="26" cy="30" r="3.800"/><circle cx="38" cy="30" r="3.800"/></g><g fill="#0c2b2e"><circle cx="26.500" cy="30.500" r="2"/><circle cx="37.500" cy="30.500" r="2"/></g><path d="M28 38.500h8" stroke="#0c0505" stroke-width="2.200" stroke-linecap="round"/>`}</svg>`;
const turma = (d, h, l, alien = []) => `<ul class="turma">${l.map(id => `<li>${boneco(h, id, alien.includes(id))}<b>${nome(d, h, id)}</b></li>`).join('')}</ul>`;

const aviso = (d, h) => d.aviso ? `<p class="aviso-nave">${h.esc(d.aviso)}</p>` : '';
const parado = d => d.falta == null ? '' : `<p class="ar">Ar da nave: ${relogio(d.falta)}, parado agora</p>`;
// Duas linhas para todo mundo, atrás do mesmo toque.
const papel = (d, h, rotulo = 'Rever o meu papel') => { const e = d.eu; if (mudo(h) || !e) return ''; return h.segredo(e.papel === 'alien' ? `<b>Você é alienígena</b><small>${e.aliados.length ? 'Com você: ' + nomes(d, h, e.aliados) : 'Não há outro a bordo'}. ${e.hacks === 1 ? 'Resta 1 hack' : `Restam ${e.hacks} hacks`}.</small>` : `<b>Você é gente de verdade</b><small>${d.k === 1 ? 'Há 1 alienígena a bordo' : `Há ${d.k} alienígenas a bordo`}. Desconfie.</small>`, rotulo, 'papel'); };
const lembra = (v, h) => v.d.minha ? h.segredo(`<b>${h.esc(v.d.minha.tarefa)}</b>`, 'Rever a tarefa que eu recebi', 'tarefa') : '';

const valor = (t, r, h, d) => r.x === null ? '<i>Não respondeu</i>' : t.tipo === 'desenhar' ? svg(r.x, 'Desenho de ' + (d.nomes[r.id] ?? '')) : t.tipo === 'escala' ? `<span class="nota">${r.x}</span><span class="regua" style="--v:${r.x / 10}"><i></i></span>` : t.tipo === 'escolher' ? h.esc(t.ops[r.x]) : h.esc(r.x);
const respostas = (t, d, h, extra = () => '') => `<ul class="resp ${t.tipo} n${t.resp.length}">${t.resp.map(r => `<li style="--p:${h.cor(r.id)}">${boneco(h, r.id)}<div><small>${nome(d, h, r.id)}</small><div class="val">${valor(t, r, h, d)}</div>${extra(r)}</div></li>`).join('')}</ul>${t.tipo === 'escolher' ? `<p class="sub">As opções: ${t.ops.map(h.esc).join(', ')}.</p>` : ''}`;
const antes = (d, h) => mudo(h) || !d.antes?.length ? '' : `<details class="antes" ${aberto ? 'open' : ''}><summary>Ver ${d.antes.length === 1 ? 'o teste anterior' : `os ${d.antes.length} testes anteriores`}</summary>${[...d.antes].reverse().map(t => `<section><p><small>Teste ${t.n}</small><br><b>${h.esc(t.certa)}</b></p>${respostas(t, d, h)}</section>`).join('')}</details>`;

// A tarefa de quem está respondendo. Não usa h.segredo: ao fechar, a base refaz a tela no meio do toque, e o "Mandar" ou a opção tocada se perderia.
const dentro = (v, h) => vendo ? `<b>${h.esc(v.d.minha.tarefa)}</b>` : '<b>Toque para ver a sua tarefa</b><small>Sem ninguém olhando</small>';
// O botão. A base pergunta antes ("certeza"): só dá uma vez.
const botao = (v, h) => { const usou = v.d.usou.includes(v.eu); return `<button class="botao" data-loc="certeza" data-faz="apertar" data-m="{}" data-q="Apertar o botão? Só dá uma vez na partida. Depois você escolhe quem acusar." ${usou ? 'disabled' : ''}><span>${usou ? 'Já usado' : 'Apertar'}</span></button>`; };
const base = (v, h, txt) => mudo(h) ? '' : `<div class="pe comando"><div>${txt}</div>${v.d.r ? botao(v, h) : ''}</div>`;

let vendo = false, fecha, aberto = false, painel = '', esc = { k: '', tipo: null, quem: [] }, ed = null, olho, rel, tique, ultimo = {}, visto = '', mandando = '';
const chaveDe = v => `botao-${v.cod}-${v.d.passo}`;

export default {
  papeis(v, h) {
    const d = v.d, vi = d.viram.includes(v.eu), g = h.gente(v.jog.filter(j => !j.fora).map(j => j.id), d.viram);
    const quantos = d.k === 1 ? 'Há 1 alienígena disfarçado na nave' : `Há ${d.k} alienígenas disfarçados na nave`;
    if (mudo(h)) return `<h1>${quantos}</h1><p>Cada pessoa vê no celular, em segredo, se é gente ou alienígena.</p>${g}`;
    return `${aviso(d, h)}<h1>${quantos}</h1><p>Veja em segredo quem você é. Não mostre a tela a ninguém.</p>${papel(d, h, 'Toque para ver quem você é')}${g}<div class="pe">${vi ? '<p>Esperando os outros olharem.</p>' : h.botao('Já vi', 'vi')}</div>`;
  },
  escolha(v, h) {
    const d = v.d, meu = !mudo(h) && v.eu === d.cmd, l = v.jog.filter(j => !j.fora).map(j => j.id);
    if (meu) return `${aviso(d, h)}<h1>Você está no comando</h1><p class="sub">Escolha o teste e ${d.cabem} pessoas. Vale você também.</p>
      <div class="tipos">${Object.keys(TIPO).map(t => `<button data-tipo="${t}" ${d.tipos.includes(t) ? '' : 'disabled'}>${icone(t)}<span>${TIPO[t][0]}</span>${d.tipos.includes(t) ? '' : '<small>acabou de sair</small>'}</button>`).join('')}</div>
      <div class="quem" data-max="${d.cabem}">${l.map(id => `<button data-quem="${id}">${boneco(h, id)}<span>${nome(d, h, id)}<small>${h.plural(d.feitos[id], 'teste', 'testes')}</small></span></button>`).join('')}</div>
      ${papel(d, h)}${antes(d, h)}${base(v, h, '<button class="go" id="testar">Começar o teste</button>')}`;
    return `${aviso(d, h)}<h1>${nome(d, h, d.cmd)} está no comando</h1><p>Vai escolher um teste e ${d.cabem} pessoas. Deem palpite: quem precisa ser testado?</p>${boneco(h, d.cmd)}${papel(d, h)}${antes(d, h)}${base(v, h, `<div id="demora" data-em="${d.sorteia}" hidden><p class="sub">Está demorando?</p>${h.botao('Sortear o teste', 'sortear', { passo: d.passo }, '')}</div><p id="calma" class="sub">Esperando ${nome(d, h, d.cmd)}.</p>`)}`;
  },
  preparo(v, h) {
    const d = v.d, t = d.t;
    const cab = `<h1>${nomes(d, h, t.quem)}</h1><p>${t.quem.length === 1 ? 'Vai' : 'Vão'} fazer o teste de <b>${TIPO[t.tipo][0].toLowerCase()}</b>. ${mudo(h) ? 'Todos abrem o painel secreto no celular.' : 'Antes, abra o seu painel secreto.'}</p>`;
    if (mudo(h)) return `${parado(d)}${cab}${turma(d, h, t.quem)}`;
    const a = painel === 'p' + d.passo, al = d.eu.papel === 'alien', gastos = Object.values(d.trocas).filter(q => q === v.eu).length, resta = d.eu.hacks - gastos;
    // Mesmo desenho para os dois papéis: uma frase e os nomes. O toque de quem não tem hack só marca, sem recusa à vista.
    const frase = al ? resta > 0 ? `Trocar a tarefa de quem? ${resta === 1 ? 'Resta 1 hack' : `Restam ${resta} hacks`}.` : gastos ? 'Troca feita. Não resta hack.' : 'Sem hack. Toque só para disfarçar.' : 'Em quem você vai ficar de olho?';
    const nota = q => al && q in d.trocas ? d.trocas[q] === v.eu ? 'troca' : nome(d, h, d.trocas[q]) + ' trocou' : d.olhos.includes(q) ? 'de olho' : '&nbsp;';
    return `${parado(d)}${cab}<div class="painel"><button id="painel" aria-expanded="${a}">${a ? 'Fechar o painel' : 'Abrir o painel secreto'}</button>${a ? `<p>${frase}</p><div class="nomes">${t.quem.map(q => h.botao(`<span>${nome(d, h, q)}</span><small>${nota(q)}</small>`, 'olho', { quem: q }, '', `aria-pressed="${d.olhos.includes(q)}"`)).join('')}</div>` : '<p class="sub">Todo mundo tem um. Sem ninguém olhando.</p>'}</div>`;
  },
  testar(v, h) {
    const d = v.d, t = d.t, m = d.minha;
    if (mudo(h) || !m || m.fui) return `${parado(d)}<h1>${m?.fui ? 'Resposta enviada' : `${nomes(d, h, t.quem)} ${t.quem.length > 1 ? 'estão' : 'está'} ${TIPO[t.tipo][1]}`}</h1><p>${m?.fui ? 'Esperando os outros terminarem.' : 'As respostas aparecem para todos quando acabarem. Reparem na cara deles.'}</p>${h.gente(t.quem, t.foram)}${mudo(h) ? turma(d, h, t.quem) : ''}${m?.fui ? lembra(v, h) : ''}${papel(d, h)}${antes(d, h)}`;
    const tarefa = `<button class="segredo-base" id="carta" type="button" aria-expanded="${vendo}">${dentro(v, h)}</button>`, n = `<input type="hidden" name="n" value="${t.n}">`, k = d.passo;
    if (t.tipo === 'desenhar') return `<div class="mesa">${tarefa}<div id="ed"></div><button class="go" id="entregar">Entregar desenho</button></div>`;
    const miolo = t.tipo === 'escrever' ? `<label for="resp-${k}"><b>Sua resposta</b></label><textarea id="resp-${k}" name="x" rows="2" maxlength="60" autocomplete="off" enterkeyhint="send" required></textarea>`
      : t.tipo === 'escala' ? `<p><b>0 é o mínimo e 10 é o máximo</b></p><div class="escala">${Array.from({ length: 11 }, (_, i) => `<label><input type="radio" name="x" id="nota-${k}-${i}" value="${i}" required><span>${i}</span></label>`).join('')}</div>`
      : `<div class="ops">${m.ops.map((o, i) => `<label><input type="radio" name="x" id="op-${k}-${i}" value="${i}" required><span>${h.esc(o)}</span></label>`).join('')}</div>`;
    return `<h1>${{ escrever: 'Escreva a resposta', escala: 'Dê a sua nota', escolher: 'Escolha uma opção' }[t.tipo]}</h1>${tarefa}<form data-f="responder" class="cresce">${n}${miolo}<div class="pe"><button class="go">Mandar</button></div></form>`;
  },
  discussao(v, h) {
    const d = v.d, t = d.t, falta = d.basta - d.pronto.length, ja = d.pronto.includes(v.eu);
    return `${aviso(d, h)}<div class="certa"><small>A tarefa era</small><h1>${h.esc(t.certa)}</h1></div>${respostas(t, d, h)}<p class="diz">${mudo(h) ? 'Cada um explica a sua resposta. Quem está disfarçando?' : 'Explique a sua em voz alta. Quem está disfarçando?'}</p>${mudo(h) ? '' : lembra(v, h) + papel(d, h) + antes(d, h)}
      ${base(v, h, `${h.botao(ja ? 'Quero seguir' : 'Próximo teste', 'pronto', { n: t.n }, '', `aria-pressed="${ja}"`)}<p class="sub">${falta === 1 ? 'Falta 1 pessoa' : `Faltam ${falta} pessoas`} para seguir</p>`)}`;
  },
  acusar(v, h) {
    const d = v.d, meu = !mudo(h) && v.eu === d.quem;
    if (!meu) return `${parado(d)}<div class="alarme"><h1>${nome(d, h, d.quem)} apertou o botão</h1><p>Está escolhendo quem acusar. Precisa apontar ${d.k === 1 ? 'o alienígena' : `os ${d.k} alienígenas`}.</p>${boneco(h, d.quem)}</div>${papel(d, h)}${antes(d, h)}`;
    return `${aviso(d, h)}<h1>${d.k === 1 ? 'Quem é o alienígena?' : `Quem são os ${d.k} alienígenas?`}</h1><p>${d.k === 1 ? 'Escolha 1 pessoa.' : `Escolha ${d.k} pessoas.`} Todos os outros precisam concordar.</p>
      <div class="quem" data-max="${d.k}">${v.jog.filter(j => !j.fora && j.id !== v.eu).map(j => `<button data-quem="${j.id}">${boneco(h, j.id)}<span>${nome(d, h, j.id)}</span></button>`).join('')}</div>${antes(d, h)}<div class="pe gruda"><button class="go" id="acusar">Acusar</button></div>`;
  },
  votar(v, h) {
    const d = v.d, pode = !mudo(h) && d.votam.includes(v.eu) && d.meu === null, reu = !mudo(h) && d.suspeitos.includes(v.eu);
    const t = `${parado(d)}<h1>${nome(d, h, d.quem)} acusa ${nomes(d, h, d.suspeitos)}</h1>${turma(d, h, d.suspeitos)}`;
    if (pode) return `${t}<p>Você concorda? Se abrirmos a comporta e um deles for gente, os alienígenas ganham.</p><div class="pe dois">${h.botao('Não concordo', 'votar', { sim: false, passo: d.passo }, '')}${h.botao('Concordo', 'votar', { sim: true, passo: d.passo })}</div>${antes(d, h)}`;
    return `${t}<p>${reu ? 'A acusação é contra você. Defenda-se em voz alta.' : d.meu !== undefined && d.meu !== null ? 'Voto enviado. A comporta só abre se todos concordarem.' : 'A comporta só abre se todos os outros concordarem. Quem não votar conta como não.'}</p>${h.gente(d.votam, d.votaram)}${antes(d, h)}`;
  },
  veredito(v, h) {
    const d = v.d;
    if (d.passou) return `<div class="alarme"><h1>A comporta abriu</h1><p>${nomes(d, h, d.suspeitos)} ${d.suspeitos.length > 1 ? 'foram' : 'foi'} para o espaço. Vocês acertaram?</p>${turma(d, h, d.suspeitos)}</div>`;
    return `${parado(d)}<h1>A comporta não abriu</h1><p>${d.contra.length === 1 ? 'Não concordou' : 'Não concordaram'}: <b>${nomes(d, h, d.contra)}</b>.</p>${turma(d, h, d.contra)}<p>${nome(d, h, d.quem)} já usou o botão. O ar volta a gastar.</p>${mudo(h) ? '' : `<div class="pe">${h.botao('Continuar', 'continuar', { passo: d.passo })}</div>`}`;
  },
  fim(v, h) {
    const d = v.d, al = Object.keys(d.papeis).filter(id => d.papeis[id] === 'alien').map(Number), gente = d.vence === 'gente';
    const porque = { tempo: 'O ar da nave acabou antes da acusação certa.', botoes: 'Todo mundo já gastou o botão.', fugiu: 'Não sobrou alienígena a bordo.', comporta: gente ? 'A comporta levou as pessoas certas.' : 'Tinha gente de verdade na comporta.' }[d.porque];
    const f = Object.entries(d.faro).filter(([, n]) => n), max = Math.max(0, ...f.map(([, n]) => n)), faro = f.filter(([, n]) => n === max).map(([id]) => +id);
    const hacks = d.testes.flatMap(t => Object.entries(t.trocas).map(([q, por]) => ({ n: t.n, q: +q, por })));
    const nota = t => r => `<small class="veio">${t.recebe[r.id] ? 'Recebeu a outra tarefa' : 'Recebeu a verdadeira'}${r.id in t.trocas ? `, por hack de ${nome(d, h, t.trocas[r.id])}` : ''}</small>`;
    return `<div class="final ${gente ? 'gente-ganhou' : 'alien-ganhou'}"><h1>${gente ? 'A tripulação ganhou' : al.length > 1 ? 'Os alienígenas ganharam' : 'Ganhou quem era alienígena'}</h1><p>${porque}</p>${turma(d, h, al, al)}<p><b>${al.length > 1 ? 'Eram os alienígenas' : 'Era alienígena'}</b></p></div>
      ${hacks.length ? `<div class="hacks"><h2>Tarefas trocadas em segredo</h2><ul>${hacks.map(x => `<li>Teste ${x.n}: ${nome(d, h, x.por)} trocou a ${x.por === x.q ? 'própria tarefa' : `de ${nome(d, h, x.q)}`}</li>`).join('')}</ul></div>` : ''}
      ${max ? `<p class="faro"><b>Melhor faro:</b> ${nomes(d, h, faro)}, de olho em alienígena ${h.plural(max, 'vez', 'vezes')}.</p>` : ''}
      ${mudo(h) ? '' : d.testes.filter(t => t.resp.some(r => r.x !== null)).map(t => `<details class="rever"><summary><span><small>Teste ${t.n}, a verdadeira</small><b>${h.esc(t.certa)}</b></span></summary><p><small>A outra</small><br><b>${h.esc(t.outra)}</b></p>${respostas(t, d, h, nota(t))}</details>`).join('')}`;
  },
  liga(v, h, app) {
    clearTimeout(rel); clearInterval(tique); const d = v.d, q = s => app.querySelector(s), passo = v.tela + d.passo;
    if (passo !== visto) { if (visto) scrollTo(0, 0); visto = passo; painel = ''; if (vendo) { vendo = false; const c = q('#carta'); if (c) { c.innerHTML = dentro(v, h); c.setAttribute('aria-expanded', false); } } }
    const det = q('.antes'); if (det) det.ontoggle = () => { aberto = det.open; };
    // O relógio geral voltou de uma pausa: o servidor guarda a hora nova.
    if (v.host && !mudo(h) && ['escolha', 'discussao'].includes(v.tela)) { if (ultimo.p === passo && ultimo.fim !== v.fimEm) h.manda('acerta'); ultimo = { p: passo, fim: v.fimEm }; }
    const carta = q('#carta');
    if (carta) { const vira = s => { clearTimeout(fecha); vendo = s; if (carta.isConnected) { carta.innerHTML = dentro(v, h); carta.setAttribute('aria-expanded', s); } }; carta.onclick = () => { vira(!vendo); if (vendo) fecha = setTimeout(() => vira(false), 5000); }; if (vendo) { clearTimeout(fecha); fecha = setTimeout(() => vira(false), 5000); } }
    const p = q('#painel');
    if (p) p.onclick = () => { painel = painel ? '' : 'p' + d.passo; const n = app.querySelector('.painel'), x = document.createElement('div'); x.innerHTML = this.preparo(v, h); n.replaceWith(x.querySelector('.painel')); this.liga(v, h, app); };
    const dem = q('#demora');
    if (dem) { const f = () => { const ja = h.agora() >= +dem.dataset.em; dem.hidden = !ja; q('#calma').hidden = ja; if (ja) clearInterval(tique); }; tique = setInterval(f, 500); f(); }
    // Quem comanda e quem acusa marcam nomes aqui mesmo; só o botão final manda.
    const caixa = q('.quem');
    if (caixa) {
      if (esc.k !== passo) esc = { k: passo, tipo: null, quem: [] };
      const max = +caixa.dataset.max, vai = q('#testar,#acusar'), l = [...caixa.children]; esc.quem = esc.quem.filter(id => l.some(b => +b.dataset.quem === id));
      const mostra = () => {
        for (const b of l) b.setAttribute('aria-pressed', esc.quem.includes(+b.dataset.quem)); for (const b of app.querySelectorAll('[data-tipo]')) b.setAttribute('aria-pressed', b.dataset.tipo === esc.tipo);
        const falta = max - esc.quem.length, nomeia = vai.id === 'acusar'; vai.disabled = falta > 0 || !nomeia && !esc.tipo;
        vai.textContent = !nomeia && !esc.tipo ? 'Escolha o teste' : falta ? `${falta === 1 ? 'Falta' : 'Faltam'} ${h.plural(falta, 'pessoa', 'pessoas')}` : nomeia ? 'Acusar' : 'Começar o teste';
      };
      for (const b of l) b.onclick = () => { const id = +b.dataset.quem; esc.quem = esc.quem.includes(id) ? esc.quem.filter(x => x !== id) : [...esc.quem, id].slice(-max); mostra(); };
      for (const b of app.querySelectorAll('[data-tipo]')) b.onclick = () => { esc.tipo = b.dataset.tipo; mostra(); };
      vai.onclick = () => h.manda(vai.id, { quem: esc.quem, ...(vai.id === 'testar' ? { tipo: esc.tipo } : {}) }); mostra();
    }
    // Responder. O que estiver na tela vai sozinho um pouco antes de o tempo acabar.
    const vaga = q('#ed'), form = q('form[data-f=responder]'), fim = f => { if (v.fimEm) rel = setTimeout(f, Math.max(0, v.fimEm - h.agora() - 1000)); };
    if (vaga) {
      const k = chaveDe(v);
      if (ed?.k !== k) { if (ed) { ed.solta(); esquece(ed.k); } const no = document.createElement('div'), e = editor(no, { chave: k }); ed = { k, no, ler: e.ler, solta: e.fim, get vazio() { return e.vazio; } }; }
      vaga.append(ed.no); olho?.disconnect(); olho = new ResizeObserver(() => { if (vaga.clientHeight) ed?.no.firstChild.style.setProperty('width', Math.min(vaga.clientWidth, Math.max(220, vaga.clientHeight - 104)) + 'px'); }); olho.observe(vaga);
      const manda = async so => { if (mandando === k) return; if (ed.vazio) { if (!so) h.aviso('Desenhe alguma coisa primeiro.'); return; } mandando = k; await h.manda('responder', { n: d.t.n, x: ed.ler() }); mandando = ''; };
      q('#entregar').onclick = () => manda(false); fim(() => manda(true));
    } else if (ed) { ed.solta(); esquece(ed.k); ed = null; }
    if (form) {
      fim(() => { if (form.isConnected && form.checkValidity()) form.requestSubmit(); });
      const c = form.querySelector('textarea'); if (c) c.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } };
    }
  },
};
