// Cada cor tem um desenho de fogo próprio: a cor nunca é a única diferença.
const COR=['Vermelho','Amarelo','Verde','Azul','Roxo','Prata'],K='rayxpg'.split(''),N=[1,2,3,4,5];
const raios=(n,a,b,l)=>Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n,x=Math.sin(t),y=-Math.cos(t);return`M${(12+a*x).toFixed(1)} ${(12+a*y).toFixed(1)}L${(12+b*x).toFixed(1)} ${(12+b*y).toFixed(1)}`}).join('');
const traco=(d,w=2.6)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const SIM=[
 traco(raios(8,4,10.5)), // estouro
 '<path d="M12 1c3.6 3 4.8 6.500 4.800 10.500L20 16v3.500l-4.500-2h-7l-4.500 2V16l3.200-4.500C7.200 7.500 8.400 4 12 1z" fill="currentColor"/>'+traco('M12 20v2.500'), // rojão
 '<circle cx="12" cy="12" r="8.800" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="12" cy="12" r="2.600" fill="currentColor"/>', // anel
 '<path d="M12 1.500l3.200 6.900 7.500.9-5.500 5.200 1.400 7.500L12 18.300 5.400 22l1.400-7.500L1.300 9.300l7.500-.9z" fill="currentColor"/>', // estrela
 '<path d="M12 21.500C4 15.500 1.500 11.800 1.500 8A5.500 5.500 0 0 1 12 5.800 5.500 5.500 0 0 1 22.500 8c0 3.800-2.500 7.500-10.500 13.500z" fill="currentColor"/>', // coração
 traco('M12 21V9M12 9C9 2.500 3.500 4 3 15M12 9c3-6.500 8.500-5 9 6M12 9C10.500 6 7.500 8 7.500 18M12 9c1.500-3 4.500-1 4.500 9',2.3)]; // cascata
const sim=c=>`<svg class="sim" viewBox="0 0 24 24" aria-hidden="true">${SIM[c]}</svg>`;
const fala=e=>e.tipo==='c'?`<span class="tom ${K[e.v]}">${sim(e.v)}${COR[e.v]}</span>`:`<span class="tom num">Número ${e.v}</span>`;
const quais=p=>p.length===1?'carta '+p[0]:'cartas '+p.slice(0,-1).join(', ')+' e '+p.at(-1);
const peca=(c,n)=>`<span class="tom ${K[c]}" aria-label="${n} ${COR[c]}">${sim(c)}${n}</span>`;
const QUANTAS=[,'Há três 1 de cada cor.','Há dois 2 de cada cor.','Há dois 3 de cada cor.','Há dois 4 de cada cor.','Só há um 5 de cada cor. Se ele sair, a cor não se completa.'];

// Na TV, cada cor é uma coluna que sobe até o 5.
const torre=n=>`<span class="torre" aria-hidden="true">${[5,4,3,2,1].map(k=>`<s class="${k<=n?'foi':''}">${k}</s>`).join('')}</span>`;
function ceu(d,tv){return`<div class="ceu" style="--q:${d.cores}">${d.soltos.map((n,c)=>{const l=d.descarte.filter(x=>x[0]===c).map(x=>x[1]).sort();
  return`<div class="col ${K[c]}${n?'':' nada'}"><b aria-label="${COR[c]}: ${n||'nada solto'}">${sim(c)}<i>${n}</i></b>${tv?torre(n):''}<small aria-label="Descarte: ${l.join(', ')||'nada'}">${l.join(' ')||'&nbsp;'}</small></div>`}).join('')}${tv?d.soltos.some(Boolean)||d.descarte.length?'':'<p>Cada cor tem 1 1 1 2 2 3 3 4 4 5. Embaixo dela aparece o descarte.</p>':'<p>Embaixo, o descarte. Cada cor tem 1 1 1 2 2 3 3 4 4 5.</p>'}</div>`}
const conta=d=>`<div class="conta"><span class="${d.dicas?'':'zero'}"><b>${d.dicas}</b> de ${d.max} dicas</span><span class="erros" aria-label="${d.erros} de ${d.tetoErros} erros">${Array.from({length:d.tetoErros},(_,i)=>`<i class="${i<d.erros?'foi':''}">${sim(1)}</i>`).join('')} erros</span><span><b>${d.baralho}</b> no baralho</span></div>`;

function lance(e,v,h){
 const eu=!h.telao&&v.eu,q=e.j===eu?'Você':h.nome(e.j);
 if(e.o==='saiu')return`${h.esc(e.nome)} saiu. As cartas ${e.volta?'voltaram ao baralho':'saíram do jogo'}.`;
 const t=e.o==='dica'?`${q} para ${e.p===eu?'você':h.nome(e.p)}: ${fala(e)} ${quais(e.pos)}`:e.o==='descarta'?`${q} descartou ${peca(e.c,e.n)}`:`${q} soltou ${peca(e.c,e.n)}${e.deu?e.ganhou?' e recuperou uma dica':'':': <b class="ruim">não encaixou</b>'}`;
 return t+(e.auto?' (automático)':'')+'.'}
const jogadas=(v,h,n)=>`<ol class="reg">${v.d.reg.slice(-n).reverse().map(e=>`<li>${lance(e,v,h)}</li>`).join('')}</ol>`;
const ultima=d=>d.finais?`<p class="volta">${d.finais.length===1?'Baralho no fim: última jogada.':`Baralho no fim: faltam ${d.finais.length} jogadas.`}</p>`:'';

// O que só este aparelho sabe: a carta ou a pessoa tocada, antes de confirmar.
let S={},ult=null;
const limpa=k=>S={k};
const aberta=(x,cls='',tag='span')=>`<${tag} class="carta ${K[x.c]} ${cls}" aria-label="${x.n} ${COR[x.c]}"><b class="${x.sn?'sabe':''}">${x.n}</b><i class="${x.sc?'sabe':''}">${sim(x.c)}</i></${tag}>`;

function pessoas(v,h,posso){const d=v.d;return`<div class="outros">${d.maos.map(m=>{
  const x=`<span class="nome${/\S{10}/.test(h.J(m.id)?.nome??'')?' longo':''}" style="--p:${h.cor(m.id)}">${h.nome(m.id)}${d.vez===m.id?'<em>joga agora</em>':''}</span><span class="mao">${m.l.map(c=>aberta(c)).join('')}</span>`;
  return posso?`<button class="pes" data-s="para" data-v="${m.id}" data-foco="p${m.id}" aria-label="Dar dica para ${h.nome(m.id)}">${x}</button>`:`<div class="pes${d.vez===m.id?' vez':''}">${x}</div>`}).join('')}
  <p class="sub leg">Sublinhado: a pessoa já sabe.</p></div>`}

function darDica(v,h){const d=v.d,m=d.maos.find(x=>x.id===S.para),tem=(t,val)=>m.l.some(x=>x[t]===val),bate=x=>S.tipo&&x[S.tipo]===S.v,l=m.l.map((x,i)=>bate(x)?i+1:0).filter(Boolean);
 const op=(t,val,txt,cls)=>`<button class="op ${cls}" data-s="dica" data-t="${t}" data-v="${val}" data-foco="${t}${val}" aria-pressed="${S.tipo===t&&S.v===val}" aria-label="${t==='c'?COR[val]:'Número '+val}" ${tem(t,val)?'':'disabled'}>${txt}</button>`;
 return`<div class="cartao dando"><h2>Dica para ${h.nome(m.id)}</h2><div class="mao grande">${m.l.map(x=>aberta(x,S.tipo?bate(x)?'acesa':'apagada':'')).join('')}</div>
  <div class="ops" style="--q:${d.cores}">${d.soltos.map((_,c)=>op('c',c,sim(c),K[c])).join('')}</div><div class="ops" style="--q:5">${N.map(n=>op('n',n,n,'num')).join('')}</div>
  ${S.tipo?h.botao(`Dizer ${S.tipo==='c'?COR[S.v].toLowerCase():'número '+S.v}: ${quais(l)}`,'dica',{para:m.id,tipo:S.tipo,v:S.v,k:d.k}):'<button class="go" disabled>Dar a dica</button>'}
  <button data-s="volta">Voltar</button></div>`}

function minha(v,h){const d=v.d,rec=d.recebidas.at(-1);
 return`<section class="minhas"><h2>Suas cartas <small>a nova entra na direita</small></h2>
 ${d.recebidas.length?`<div class="chegou" role="status">${d.recebidas.map(e=>`<p>${h.nome(e.j)} apontou: ${fala(e)} ${quais(e.pos)}</p>`).join('')}</div>`:''}
 <div class="mao grande">${d.minha.map((x,i)=>{
  const c=x.c!=null,n=x.n!=null,sabe=[c?COR[x.c]:'cor desconhecida',n?'número '+x.n:'número desconhecido'].join(', ');
  // O que as dicas já descartaram: sobra embaixo o que ainda pode ser.
  const pode=(!c&&x.nc.length?`<span class="pode">${d.soltos.map((_,k)=>x.nc.includes(k)?'':`<u class="${K[k]}">${sim(k)}</u>`).join('')}</span>`:'')+(!n&&x.nn.length?`<span class="pode">${N.filter(k=>!x.nn.includes(k)).map(k=>`<u>${k}</u>`).join('')}</span>`:'');
  return`<button class="carta costas ${c?K[x.c]:''} ${rec?.ids.includes(x.id)?'acesa':''}" data-s="carta" data-v="${x.id}" data-foco="m${x.id}" aria-pressed="${S.carta===x.id}" aria-label="Sua carta ${i+1}: ${sabe}"><b>${n?x.n:'?'}</b><i>${c?sim(x.c):''}</i>${pode}</button>`}).join('')}</div></section>`}

function detalhe(v,h){const d=v.d,i=d.minha.findIndex(x=>x.id===S.carta);if(i<0)return'';const x=d.minha[i],vez=d.vez===v.eu;
 const cs=d.soltos.map((_,c)=>c).filter(c=>x.c!=null?c===x.c:!x.nc.includes(c)),ns=x.n!=null?[x.n]:N.filter(n=>!x.nn.includes(n));
 return`<div class="cartao detalhe"><h2>Carta ${i+1}</h2>${cs.length===d.cores&&ns.length===5?'<p>Ninguém deu dica sobre ela ainda.</p>':`<p>${cs.length===d.cores?'Pode ser de qualquer cor':(cs.length>1?'Pode ser ':'É ')+cs.map(c=>`<span class="tom ${K[c]}">${sim(c)}${COR[c]}</span>`).join(' ')}</p><p>${ns.length===5?'Pode ser qualquer número':(ns.length>1?'Número ':'É o ')+(ns.length>1?ns.slice(0,-1).join(', ')+' ou ':'')+ns.at(-1)}</p>`}
 ${x.n!=null?`<p class="sub">${QUANTAS[x.n]}</p>`:''}
 ${vez?`<div class="dois">${h.botao(`Soltar a carta ${i+1}`,'soltar',{c:x.id,k:d.k})}${h.botao(`Descartar a carta ${i+1}`,'descartar',{c:x.id,k:d.k},'',d.dicas>=d.max?'disabled':'')}</div>${d.dicas>=d.max?'<p class="sub">As dicas estão completas: agora não dá para descartar.</p>':''}`:''}
 <button class="link" data-s="volta">Fechar</button></div>`}

function corpo(v,h){const d=v.d,vez=d.vez===v.eu;if(S.k!==d.k){const c=S.carta;limpa(d.k);if(d.minha.some(x=>x.id===c))S.carta=c}
 if(S.para&&!d.maos.some(m=>m.id===S.para))S.para=null;
 const cab=vez?`<h1>Sua vez</h1><p>${S.para?'Escolha uma cor ou um número. A dica aponta todas que combinam.':d.dicas?'Toque numa pessoa para dar uma dica, ou numa carta sua para soltar'+(d.dicas<d.max?' ou descartar':'')+'.':'Acabaram as dicas. Toque numa carta sua para descartar ou soltar.'}</p>`:`<h1>Vez de ${h.nome(d.vez)}</h1>`;
 const e=d.reg.at(-1),dando=vez&&S.para;
 return`${ceu(d)}${conta(d)}${ultima(d)}<div class="agora ${vez?'eu':''}">${cab}${e&&!(e.o==='dica'&&e.p===v.eu)?`<p class="lance${e.o==='solta'?' forte':''}">${lance(e,v,h)}</p>`:''}</div>
 ${dando?darDica(v,h):pessoas(v,h,vez&&d.dicas>0)+minha(v,h)+detalhe(v,h)+(d.reg.length>1?`<section><h2>Últimas jogadas</h2>${jogadas(v,h,8)}</section>`:'')}`}

const giro=(l,id)=>{const i=l.indexOf(id);return[...l.slice(i),...l.slice(0,i)]};
const publico=(v,h)=>{const d=v.d;return`<div class="fogos pub" data-k="${d.k}">${ceu(d,h.telao)}${conta(d)}${ultima(d)}<div class="duas"><div><h1>Vez de ${h.nome(d.vez)}</h1><p class="sub">${d.finais?'':`Depois: ${giro(d.ordem,d.vez).slice(1).map(h.nome).join(', ')}`}</p></div>${jogadas(v,h,h.telao?3:8)}</div></div>`};
// Na TV, a carta solta enche a tela por um instante. Sem animação, fica parada o mesmo tempo.
function estouro(e){const el=document.createElement('div');el.className=`estouro ${K[e.c]}${e.deu?'':' errou'}`;el.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${e.deu?traco(raios(16,5.5,11.5),.8)+traco(raios(16,4,4.8),.8):traco('M4 4L20 20M20 4L4 20',2)}</svg><b>${sim(e.c)}${e.n}</b><span>${e.deu?COR[e.c]+' subiu':'Não encaixou'}</span>`;return el}

const FUMACA='<svg class="fumaca" viewBox="0 0 100 40" aria-hidden="true"><path d="M14 40c-9-6-4-15 4-14-3-9 8-14 13-7 5-9 19-6 18 3 7-8 20-3 17 6 8-4 17 1 14 8 5 0 7 2 7 4z"/></svg>';
const FRASE=(p,perdeu)=>perdeu?'O terceiro erro acendeu a caixa inteira':p===1?'Perfeito. O céu inteiro é de vocês':p>=.84?'Vai ter gente filmando até o fim':p>=.64?'A praia inteira aplaudiu':p>=.44?'Bonito. Ninguém foi embora antes':p>=.24?'Uns estouros aqui, outros ali':'Choveu na virada';
// Queima do final: um estouro por ponto, com o desenho e a cor de cada um. Posições fixas, para não pular a cada desenho.
const queima=d=>{let i=0;return d.soltos.flatMap((n,c)=>Array.from({length:n},(_,q)=>{const a=i++;return`<svg class="${K[c]}" viewBox="0 0 24 24" style="--d:${(a*7%30)/5}s;left:${(6+(a*61.8)%88).toFixed(1)}%;top:${(12+(a*37.7)%72).toFixed(1)}%;--t:${3.4+q*.7}em">${traco(raios(14,5,11),1)}${traco(raios(14,2.4,3.6),.9)}</svg>`})).join('')};

export default{
 combinado:(v,h)=>`<div class="fogos comb"><h1>Antes de acender</h1><div class="cartao"><p><b>Aqui só se fala por dica.</b> Nada de comentar jogada, fazer careta ou apontar carta.</p><p><b>Não mostre a sua tela.</b> Ela tem as cartas dos outros, e eles não podem ver.</p></div>
  <p>${v.eu===v.d.vez&&!h.telao?'Você começa':h.nome(v.d.vez)+' começa'}. Depois: ${v.d.ordem.slice(1).map(h.nome).join(', ')}.</p>
  ${h.telao||h.assiste?'<p class="sub">Qualquer pessoa pode começar.</p><div class="flor" aria-hidden="true"></div>':`<div class="flor" aria-hidden="true"></div><div class="pe">${h.botao('Combinado, começar','valendo')}</div>`}</div>`,
 jogo:(v,h)=>v.d.minha&&!h.telao&&!h.assiste?`<div class="fogos" id="fogos" data-k="${v.d.k}">${corpo(v,h)}</div>`:publico(v,h),
 fim(v,h){const d=v.d,e=d.reg.at(-1);return`<div class="fogos fimdejogo"><div class="noite">${d.perdeu?FUMACA:`<div class="queima" aria-hidden="true">${queima(d)}</div>`}<div class="valeu"><strong>${d.pontos}</strong><span>de ${d.cores*5} pontos</span></div></div><h1>${FRASE(d.pontos/(d.cores*5),d.perdeu)}</h1>${e?`<p class="lance forte">${d.perdeu?'':'Última jogada: '}${lance(e,v,h)}</p>`:''}${d.perdeu?'<p>A queima acabou antes da hora. Isso é o que já tinha subido.</p>':d.finais&&d.pontos<d.cores*5?'<p>O baralho acabou e todos jogaram a última vez.</p>':''}
  <ul class="notas" style="--q:${d.cores}">${d.soltos.map((n,c)=>`<li class="${K[c]}" aria-label="${COR[c]}: ${n}">${sim(c)}<b>${n}</b></li>`).join('')}</ul></div>`},
 liga(v,h,app){
  const r=app.querySelector('#fogos'),d=v.d,chave=v.cod+d.k,nova=ult&&ult!==chave,e=d.reg.at(-1);ult=v.tela==='jogo'?chave:null;
  if(!r){const t=app.querySelector('.pub');if(t&&h.telao&&nova&&e?.o==='solta'&&e.k===d.k-1){const x=estouro(e);t.append(x);setTimeout(()=>x.remove(),1500)}return}
  // "Sua vez" quem avisa é a base; daqui sai só o aviso de que chegou dica.
  if(nova){if(d.vez===v.eu)scrollTo(0,0);else if(e?.o==='dica'&&e.p===v.eu)navigator.vibrate?.(80)}
  r.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const s=b.dataset.s,val=+b.dataset.v;
   if(s==='para')S={k:d.k,para:val};else if(s==='carta')S={k:d.k,carta:S.carta===val?null:val};else if(s==='dica'){S.tipo=b.dataset.t;S.v=val}else limpa(d.k);
   const foco=b.dataset.foco;r.innerHTML=corpo(v,h);r.querySelector(`[data-foco="${foco}"]`)?.focus({preventScroll:true});
   r.querySelector('.dando,.detalhe')?.scrollIntoView({block:'nearest'})})},
};
