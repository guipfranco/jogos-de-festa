// Página da sala, comum a todos os jogos. Cada jogo entrega as telas em /jogos/<id>/telas.js; o contrato está no CLAUDE.md.
import{INFO,LISTA}from'/jogos/indice.js';import{inspirado}from'/jogos/originais.js';import{cartaz,letra,serve}from'/cartaz.js';
const $=id=>document.getElementById(id),app=$('app'),dlg=$('dlg'),cod=location.pathname.slice(3).toUpperCase(),chave='sala-'+cod;
const PES=['#c62828','#1565c0','#2e7d32','#8e24aa','#b85c00','#00838f','#ad1457','#4e6b00','#5d4037','#3949ab','#00695c','#a0405c','#546e7a','#7b5e00','#6a1b9a','#1b5e20','#0277bd','#bf360c','#455a64','#880e4f'];
let naPausa={},token=ler(chave),V=null,ws=null,dif=0,melhor=1e9,telao=sessionStorage.getItem('telao')===cod,html='',antes='',T=null,Tid='',avisoT,volta,acordado,vivo=0,duvida,regras=false,vezAntes=false,aberto='',fecha;
function ler(k){try{return localStorage.getItem(k)}catch{return null}}
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),agora=()=>performance.now()+dif;
export function aviso(t){$('aviso').textContent=t;clearTimeout(avisoT);avisoT=setTimeout(()=>$('aviso').textContent='',4000)}
// Rede muda não devolve erro: sem resposta em 8 s, conta como sem conexão.
async function api(cam,corpo){let r;const signal=AbortSignal.timeout?.(8000);try{r=await fetch('/api/salas/'+cod+cam,corpo?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo),signal}:{signal})}catch{throw Error('Sem conexão. Confira a internet.')}const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.erro||'Não deu certo. Tente de novo.'),{st:r.status,cod:j.cod});return j}
const indo=new Set();
async function manda(a,x={}){const k=a+JSON.stringify(x);if(indo.has(k))return false;indo.add(k);try{await api('/acao',{token,a,tela:V?.tela,...x});return true}catch(e){if(e.cod!=='passou')aviso(e.message);return false}finally{confirma();setTimeout(()=>indo.delete(k),250)}}
// O que as telas dos jogos usam.
const J=id=>V.jog.find(j=>j.id===id);
const h={esc,J,manda,aviso,agora,get telao(){return telao||V?.eu==null},get assiste(){return V?.eu==null||V.fora},
 plural:(n,um,varios)=>n+' '+(n===1?um:varios),
 cor:id=>PES[(J(id)?.cor??0)%PES.length],
 nome:id=>esc(J(id)?.nome??'Quem saiu'),
 // Botão que manda a ação `a` com os dados `m`.
 botao:(txt,a,m={},cls='go',extra='')=>`<button class="${cls}" data-a="${a}" data-m="${esc(JSON.stringify(m))}" ${extra}>${txt}</button>`,
 // Quem já fez (ids em `ok`) aparece cheio; quem falta, tracejado.
 gente:(ids,ok)=>`<ul class="gente">${ids.map(id=>`<li class="${!ok||ok.includes(id)?'':'falta'}" style="--p:${h.cor(id)}">${h.nome(id)}${J(id)?.on===false?' <small>sem sinal</small>':''}</li>`).join('')}</ul>`,
 // Segredo que só aparece com o toque e se fecha sozinho em 4 s, ao tocar em outra coisa ou ao mudar de etapa. `html` é só texto, sem botão; `k` separa um segredo do outro na mesma tela.
 segredo:(html,rotulo='Toque para ver',k='s')=>`<button class="segredo-base" data-loc="segredo" data-k="${esc(k)}" aria-expanded="${aberto===k}">${aberto===k?html:`<b>${esc(rotulo)}</b><small>Sem ninguém olhando</small>`}</button>`,
 ranking:()=>`<ol class="rank">${[...V.jog].filter(j=>!j.fora).sort((a,b)=>b.pontos-a.pontos).map(j=>`<li><span>${esc(j.nome)}</span><b>${j.pontos}</b></li>`).join('')}</ol>`};
function qr(){const q=qrcode(0,'M');q.addData(location.origin+'/s/'+cod);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true})}
// Fora da partida, o canto do topo leva para a lista de jogos; no meio dela, isso fica no menu, para ninguém sair sem querer.
const CASA='<a class="casa" href="/">Todos os jogos</a>';
const topo=(i,tela)=>`<div class="topo">${!telao&&['lobby','fim'].includes(tela)?CASA:`<span>${esc(i.nome)} · ${cod}</span>`}${V.fimEm||V.resta?'<span id="tempo" role="timer"></span>':''}${telao?'<button class="link" data-loc="telao">Sair do telão</button>':V.eu!=null?'<button class="link" data-loc="menu">Menu</button>':''}</div>`;
const pausa=()=>`<h1>Pausado</h1><div class="pe">${V.host?h.botao('Continuar','retomar'):'<p>Quem criou a sala pausou.</p>'}</div>`;
const ESPERA='<p>Esperando quem criou a sala.</p>';
function entrada(){return`<div class="topo">${CASA}</div><h1>Entrar na sala ${esc(cod)}</h1><form id="entra"><label for="nome"><b>Seu nome</b></label><input id="nome" maxlength="16" autocomplete="given-name" required><button class="go">Entrar</button></form><div class="pe"><button data-loc="telao">Usar este aparelho como telão</button></div>`}
// Na TV, o QR de um lado e as regras do outro, para a turma ler junto.
function lobbyTelao(i){return`<div class="entrada"><div class="codigo">${qr()}<div class="cod">${esc(cod)}</div><p class="sub">${esc(location.host)}/s/${esc(cod)}</p></div><div class="regras">${cartaz(V.jogo,{tag:'div',titulo:'h1'})}<ol>${i.como.map(c=>`<li>${esc(c)}</li>`).join('')}</ol></div></div><ul class="gente${V.jog.length>12?' muita':''}">${V.jog.map(j=>`<li style="--p:${h.cor(j.id)}">${esc(j.nome)}${j.on?'':' <small>sem sinal</small>'}</li>`).join('')}</ul>`}
function lobby(i){if(telao)return lobbyTelao(i);const n=V.jog.length,manda=V.host&&!telao;i={...i,...i.vagas?.(V.cfg)};return`${cartaz(V.jogo,{tag:'div',classe:'cheio',titulo:'h1'})}${manda?'<button data-loc="trocar">Trocar de jogo</button>':''}<div class="qr">${qr()}<div><div class="cod">${esc(cod)}</div><p class="sub">Aponte a câmera ou abra ${esc(location.host)}/s/${esc(cod)}</p></div></div>
 ${manda?'<p class="sub">Tem TV? Abra nela o mesmo endereço e toque em “Usar este aparelho como telão”.</p>':''}
 <ul class="gente${n>12?' muita':''}">${V.jog.map(j=>`<li style="--p:${h.cor(j.id)}">${esc(j.nome)}${j.on?'':' <small>sem sinal</small>'}${V.host&&!j.dono&&!telao?`<button data-a="tirar" data-m="${esc(JSON.stringify({id:j.id}))}" aria-label="Tirar ${esc(j.nome)}">×</button>`:''}</li>`).join('')}</ul>
 ${V.host&&!telao?Object.entries(i.cfg??{}).map(([k,c])=>`<div class="pilha"><b>${esc(c.rotulo)}</b><div class="${c.varios?'fichas':'seg'}">${c.opcoes.map(([val,r])=>`<button data-a="cfg" data-m="${esc(JSON.stringify({k,v:val}))}" aria-pressed="${c.varios?(V.cfg[k]??c.padrao).includes(val):V.cfg[k]===val}">${esc(r)}</button>`).join('')}</div></div>`).join(''):''}
 ${telao?'':manda?`<button class="link" data-loc="regras" aria-expanded="${regras}">Como se joga</button>`:''}${telao||manda&&!regras?'':`<ol>${i.como.map(c=>`<li>${esc(c)}</li>`).join('')}</ol><p class="sub">${esc(inspirado(V.jogo))}.</p>`}
 ${V.nota?.dei==null?avalia():''}
 <div class="pe${manda?' gruda':''}">${manda?`${n<i.min?`<p>${i.min-n===1?'Falta 1 pessoa':`Faltam ${i.min-n} pessoas`} para começar.</p>`:n>i.max?`<p>${esc(i.nome)} vai até ${i.max} pessoas, e vocês são ${n}. Troque de jogo ou tire alguém.</p>`:''}<button class="go" data-a="comecar" ${n<i.min||n>i.max?'disabled':''}>Todo mundo entrou, começar</button>`:ESPERA}</div>`}
// Quem ganhou em letra grande, na cor da pessoa; empate mostra todo mundo que empatou.
function fim(){const l=V.jog.filter(j=>!j.fora),m=Math.max(...l.map(j=>j.pontos)),g=l.filter(j=>j.pontos===m);if(!l.length||g.length===l.length&&(m<=0||l.length>1))return`<h1>${m>0?'Todo mundo empatou':'Fim de jogo'}</h1>${h.ranking()}`;
 const n=g.map(j=>esc(j.nome)),quem=n.length>1?n.slice(0,-1).join(', ')+' e '+n.at(-1):n[0];return`<div class="venceu" style="--p:${h.cor(g[0].id)}"><h1>${quem} ${n.length>1?'empataram':'ganhou'}</h1><p>${h.plural(m,'ponto','pontos')}</p></div>${h.ranking()}`}
// Nota da última partida e recado de problema: vão para o caderno sem o nome de quem mandou.
const avalia=()=>{const n=V.nota;if(!n||telao)return'';return`<section class="de-novo"><b>Jogaria ${esc(INFO[n.jogo]?.nome??'este jogo')} de novo?</b><div class="seg">${[[3,'Sim'],[2,'Talvez'],[1,'Não']].map(([k,t])=>`<button data-a="avaliar" data-m='{"nota":${k}}' aria-pressed="${n.dei===k}">${t}</button>`).join('')}</div>${n.contei?'<p class="sub">Anotado, obrigado.</p>':n.dei?`<form data-f="avaliar"><input type="hidden" name="nota" value="${n.dei}"><label for="porque">Quer contar por quê? Vai sem o seu nome.</label><input id="porque" name="texto" maxlength="400" autocomplete="off" required><button>Enviar</button></form>`:''}</section>`};
const peFim=()=>`<div class="pe">${V.host&&!telao?h.botao('Jogar de novo','comecar')+'<button data-loc="trocar">Trocar de jogo</button>'+h.botao('Voltar para a sala','lobby',{},'link'):telao?'':ESPERA}</div>`;
async function carrega(id){if(Tid===id)return;Tid=id;T=null;let l=$('css-jogo');if(!l){l=document.createElement('link');l.id='css-jogo';l.rel='stylesheet';document.head.append(l)}
 // Espera também o estilo, para a tela não aparecer torta por um instante.
 const css=new Promise(r=>{l.onload=l.onerror=r;setTimeout(r,3000)});l.href=`/jogos/${id}/estilo.css`;const[m]=await Promise.all([import(`/jogos/${id}/telas.js`),css]);if(Tid===id){T=m.default;desenha()}}
function desenha(){
 let tela='entrada',x;if(V&&(V.resta?'pausa':V.tela)!==antes)aberto='';
 if(!V||V.eu==null&&!telao)x=entrada();
 else{const i=INFO[V.jogo];carrega(V.jogo);document.body.style.setProperty('--j',i.cor);document.body.style.setProperty('--titulo',letra(V.jogo));document.body.dataset.jogo=V.jogo;tela=V.resta?'pausa':V.tela;
  x=topo(i,tela)+(V.hostOn||telao?'':`<div class="cartao"><p>Quem criou a sala caiu.</p>${h.botao('Assumir a sala','virarHost')}</div>`);
  if(tela==='lobby')x+=lobby(i);else if(tela==='pausa')x+=pausa();else if(!T)x+='<p>Abrindo…</p>';
  else{x+=V.fora?'<p class="sub">Você entra na próxima partida. Por enquanto, assista.</p>':'';try{x+=tela==='fim'?(T.fim??fim)(V,h)+avalia()+peFim():T[tela]?.(V,h)??`<p>Tela ${esc(tela)} não existe.</p>`}catch(e){console.error(e);x+='<p>Esta tela deu erro.</p>'}}}
 const vez=!telao&&V?.eu!=null&&!V.fora&&!V.resta&&!['lobby','fim'].includes(V.tela)&&V.d?.vez===V.eu;app.className=telao?'telao':vez?'minha':'';
 if(vez&&!vezAntes&&antes&&navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(80);vezAntes=vez;
 if(x!==html){
  // O que a pessoa está digitando não se perde quando a sala muda: todo campo com id guarda o valor na mesma tela.
  let guarda={};const foco=document.activeElement;if(tela===antes||tela==='pausa')for(const c of app.querySelectorAll('input[id],textarea[id]'))guarda[c.id]=c;
  // Pausar não apaga o que estava escrito.
  if(tela==='pausa'&&antes!=='pausa')naPausa=guarda;else if(antes==='pausa'&&tela!=='pausa'){guarda=naPausa;naPausa={}}
  const fid=foco?.id,sel=foco?.type!=='range'&&foco?.selectionStart;
  app.innerHTML=x;for(const[id,c]of Object.entries(guarda)){const n=$(id);if(n&&/checkbox|radio/.test(c.type))n.checked=c.checked;else if(n&&c.value!==c.defaultValue)n.value=c.value;if(n&&id===fid){n.focus();if(typeof sel==='number')try{n.setSelectionRange(sel,sel)}catch{}}}
  html=x;app.dataset.tela=tela;if(tela!==antes){if(antes&&V?.eu!=null)$('aviso').textContent='';if(antes)scrollTo(0,0)}
  if(V&&T&&V.tela!=='lobby'&&!V.resta)T.liga?.(V,h,app,tela!==antes)}
 antes=tela;tique()}
let rel;function tique(){clearTimeout(rel);const t=$('tempo');if(!t||!V)return;const s=Math.max(0,Math.ceil((V.resta??V.fimEm-agora())/1000));t.textContent=s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):s;if(!V.resta)rel=setTimeout(tique,200)}
function liga(){clearTimeout(volta);const velha=ws,w=ws=new WebSocket(`${location.origin.replace('http','ws')}/api/salas/${cod}/ws${token&&!telao?'?token='+token:''}`);vivo=Date.now();melhor=1e9;velha?.close();
 const p=setInterval(()=>{if(ws!==w)clearInterval(p);else if(Date.now()-vivo>35000)liga();else if(w.readyState===1)w.send('ping')},15000);
 w.onopen=()=>{for(let i=0;i<5;i++)setTimeout(()=>w.readyState===1&&w.send('h'+Math.round(performance.now())),i*150)};
 w.onmessage=e=>{vivo=Date.now();if(ws!==w||e.data==='pong')return;if(e.data[0]==='h'){const[a,b]=e.data.slice(1).split(',').map(Number),n=performance.now(),m=(n-a)/2;if(m<melhor){melhor=m;dif=b+m-n}return}
  V=JSON.parse(e.data);if(V.eu!=null)try{localStorage.setItem('ultima-sala',cod)}catch{}if(melhor===1e9)dif=V.agora-performance.now();if(token&&!telao&&V.eu==null){token=null;try{localStorage.removeItem(chave)}catch{}aviso('Você saiu da sala.')}desenha();acorda()};
 w.onclose=()=>{clearInterval(p);if(ws!==w)return;api('').then(()=>{if(ws===w)volta=setTimeout(liga,1000)},e=>{if(ws!==w)return;if(e.st===404)app.innerHTML=`<h1>${esc(e.message)}</h1><a class="bt" href="/">Início</a>`;else{aviso('Sem conexão. Tentando voltar.');volta=setTimeout(liga,2500)}})}}
// A conexão pode morrer calada e ainda se dizer aberta. Depois de um toque ou de acender a tela, pergunta; sem resposta em 3 s, abre outra.
function confirma(){if(!ws||ws.readyState===0)return;if(ws.readyState>1)return liga();if(duvida)return;const w=ws,t=Date.now();try{w.send('ping')}catch{}duvida=setTimeout(()=>{duvida=0;if(ws===w&&vivo<t)liga()},3000)}
async function acorda(){try{if(!acordado||acordado.released)acordado=await navigator.wakeLock?.request('screen')}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){acorda();confirma()}});
function abre(x,cheio){dlg.innerHTML=`<div class="pilha">${x}<button data-loc="fecha">Fechar</button></div>`;dlg.className=cheio?'cheio':'';dlg.showModal();dlg.scrollTop=0}
const emGrupo=()=>{const g=INFO[V.jogo].grupo;return typeof g==='function'?g(V.cfg):!!g};
const LOC={fecha:()=>dlg.close(),
 telao(){telao=!telao;telao?sessionStorage.setItem('telao',cod):(sessionStorage.removeItem('telao'),history.replaceState(null,'',location.pathname));const w=ws;ws=null;w?.close();V=null;desenha();liga()},
 regras(){regras=!regras;desenha()},
 segredo(b){const k=aberto===b.dataset.k?'':b.dataset.k;clearTimeout(fecha);aberto=k;if(k)fecha=setTimeout(()=>{aberto='';desenha()},4000);desenha()},
 // Ação sem volta: pergunta antes. O botão leva a ação em data-faz e a pergunta em data-q.
 certeza(b){const{q,faz,m}=b.dataset;dlg.close();abre(`<h2>${esc(q)}</h2>${h.botao(esc(b.textContent),faz,JSON.parse(m),'go','data-certo')}`)},
 menu(){const jogando=!['lobby','fim'].includes(V.tela),pergunta=(txt,faz,m,q,cls='')=>`<button class="${cls}" data-loc="certeza" data-faz="${faz}" data-m="${esc(JSON.stringify(m))}" data-q="${esc(q)}">${esc(txt)}</button>`;
  abre(`${V.host&&jogando?h.botao('Seguir sem esperar quem falta','seguir',{},'')+(V.fimEm?h.botao('Pausar','pausar',{},''):''):''}<h2>Como se joga</h2><ol>${INFO[V.jogo].como.map(c=>`<li>${esc(c)}</li>`).join('')}</ol>${emGrupo()?'':h.ranking()}${V.host&&jogando?V.jog.filter(j=>!j.dono).map(j=>pergunta('Tirar '+j.nome,'tirar',{id:j.id},`Tirar ${j.nome} da sala?`,'link')).join('')+pergunta('Encerrar e voltar para a sala','lobby',{},'Acabar a partida agora?'):''}<button data-loc="recado" class="link">Avisar um problema</button><a class="bt" href="/">Ir para a página inicial</a>`)},
 recado(){if(dlg.open)dlg.close();abre('<h2>O que aconteceu?</h2><p class="sub">Vai para quem fez os jogos, sem o seu nome.</p><form id="recado"><label for="oque" hidden>O que aconteceu</label><textarea id="oque" rows="4" maxlength="400" required></textarea><button class="go">Enviar</button></form>')},
 // Primeiro os que servem para quem está na sala; os outros ficam no fim, apagados, mas dá para escolher se ainda vai chegar gente.
 trocar(){const n=V.jog.length,um=([k],c)=>cartaz(k,{classe:c,attr:`data-a="escolher" data-m="${esc(JSON.stringify({jogo:k}))}"`,extra:k===V.jogo?'<small><b>É o jogo de agora</b></small>':''}),sim=LISTA.filter(([,i])=>serve(i,n)),nao=LISTA.filter(([,i])=>!serve(i,n));
  abre(`<div class="topo"><h2>Trocar de jogo</h2><button class="link" data-loc="fecha">Voltar</button></div><div class="mural">${sim.map(x=>um(x,'')).join('')}</div>${nao.length?`<p class="sub">Não servem para ${h.plural(n,'pessoa','pessoas')}:</p><div class="mural">${nao.map(x=>um(x,'apagado')).join('')}</div>`:''}`,true)}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-loc]');if(aberto&&b?.dataset.loc!=='segredo'){clearTimeout(fecha);aberto='';if(e.target.closest('form'))setTimeout(desenha);else desenha()/* no formulário, só depois do toque: redesenhar já o tiraria da página e o envio se perderia */}if(!b||b.disabled)return;if(b.dataset.loc)return LOC[b.dataset.loc](b);if(dlg.contains(b))dlg.close();manda(b.dataset.a,JSON.parse(b.dataset.m||'{}'))});
dlg.addEventListener('submit',async e=>{e.preventDefault();if(e.target.id!=='recado')return;if(await manda('recado',{texto:$('oque').value})){dlg.close();aviso('Recado enviado. Obrigado.')}});
// <form data-f="acao">: manda os campos pelo name.
app.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button:not([type=button])');if(b)b.disabled=true;
 if(f.id==='entra'){try{const r=await api('/entrar',{nome:$('nome').value});token=r.token;try{localStorage.setItem(chave,token)}catch{}telao=false;const w=ws;ws=null;w?.close();liga()}catch(x){aviso(x.message)}}
 else if(f.dataset.f)await manda(f.dataset.f,Object.fromEntries(new FormData(f)));
 if(b?.isConnected)b.disabled=false});
if(new URLSearchParams(location.search).has('telao')&&!telao){telao=true;sessionStorage.setItem('telao',cod)}
desenha();liga();
