// Papel e caneta: papel de caderno, caneta, pote e vermelho, que é só do tempo. Versão leve, em CSS e SVG, das telas do Papelitos do Guilherme.
import{FASES,TIMES}from'./info.js';
const CIRCULO='<svg class="circulo" viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M34 11C78 -2 152 -3 183 20C208 40 187 70 128 76C68 82 9 77 3 45C-2 19 52 3 118 6"/></svg>';
const RISCO='<svg class="risco" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 13C60 7 140 9 200 4"/></svg>';
const CERTO='<svg class="certo" viewBox="0 0 30 26" role="img" aria-label="acertaram"><path d="M3 14Q8 18 10 23Q15 9 27 3"/></svg>';
const dado=s=>()=>{s=Math.imul(s^s>>>15,2246822519)+1013904223|0;return((s^s>>>13)>>>0)/4294967296};
// Um traço por ponto: quadrado com um risco vale 5. Passando de 30, vira número.
function risquinhos(n){if(n>30)return`<span class="risquinhos"><b>${n}</b></span>`;const r=dado(n*31+7),j=()=>(r()-.5)*4;let x=3,d='';
 for(let i=0;i<n;i+=5){const q=Math.min(5,n-i);for(const[a,b,c,e]of[[x,34,x,4],[x,4,x+30,4],[x+30,4,x+30,34],[x+30,34,x,34],[x-4,38,x+34,0]].slice(0,q))d+=`M${(a+j()).toFixed(1)} ${(b+j()).toFixed(1)}L${(c+j()).toFixed(1)} ${(e+j()).toFixed(1)}`;x+=q>1?44:14}
 return`<span class="risquinhos" role="img" aria-label="${n} ${n===1?'ponto':'pontos'}"><svg viewBox="-2 -2 ${Math.max(38,x-4)} 42" aria-hidden="true"><path d="${d}"/></svg></span>`}
// O pote, com um papel dobrado para cada um que falta. Para quem assiste, o tempo fica dentro dele.
function pote(n,dentro=''){let p='';for(let i=0;i<Math.min(n,40);i++){const l=Math.floor(i/5),x=48+(i%5)*20+(l%2)*7+(i*13%5),y=171-l*13-(i*7%5),r=(i*47)%50-25;p+=`<path d="M${x-15} ${y-6}h30v12h-30zM${x-15} ${y-1}h30" transform="rotate(${r} ${x} ${y})"/>`}
 return`<div class="pote"><svg viewBox="0 0 180 200" aria-hidden="true"><g>${p}</g><path d="M32 22c0 7 26 12 58 12s58-5 58-12-26-12-58-12-58 5-58 12zM32 22l3 20c-16 10-25 26-25 48v64c0 20 12 32 32 32h96c20 0 32-12 32-32V90c0-22-9-38-25-48l3-20"/></svg>${dentro}</div>`}
const noPote=(n,h)=>`<p class="conta">${h.plural(n,'papel no pote','papéis no pote')}</p>`;
const RELOGIO='<div class="seg-fim" role="timer"></div>';
const regra=f=>`<p><b>${FASES[f][0]}.</b> ${FASES[f][1]}</p>`;
const solo=d=>d.estilo==='solo',time=t=>TIMES[t],curto=t=>TIMES[t].slice(5);
const caneta=(d,id)=>'c'+(d.cores[id]??0);
const jogo=(v,h)=>v.eu!=null&&!h.telao&&!h.assiste;
const pontosDe=(d,id)=>(d.ace[id]??0)+(d.ori[id]??0);
const ordem=(v)=>v.jog.filter(j=>v.d.cores[j.id]!==undefined&&!j.fora).sort((a,b)=>pontosDe(v.d,b.id)-pontosDe(v.d,a.id));
const junta=l=>l.length>1?l.slice(0,-1).join(', ')+' e '+l.at(-1):l[0];

// A tela inteira usa uma caneta: a de quem joga ou, entre um turno e outro, a de quem está na frente.
function cor(v){const d=v.d;if(solo(d))return d.vez?caneta(d,d.vez):v.tela==='fimfase'||v.tela==='fim'?caneta(d,ordem(v)[0]?.id):caneta(d,v.eu);
 return'c'+(d.time??(d.tot&&v.tela!=='fase'?+(d.tot[1]>d.tot[0]):d.meu??0))}
// Faixa com o time de quem é dono do celular. No telão, a de quem joga.
function faixa(v,h){const d=v.d,ativo=['vez','joga'].includes(v.tela);let c,a,b='';
 if(!jogo(v,h)){if(!d.vez)return'';c=solo(d)?caneta(d,d.vez):'c'+d.time;a=solo(d)?`${h.nome(d.vez)} ${v.tela==='revisa'?'orientou':'orienta'}`:`${time(d.time)} ${v.tela==='revisa'?'jogou':'joga'}`;b=FASES[d.fase][0]}
 else if(solo(d)){c=caneta(d,v.eu);a='Você: '+h.nome(v.eu);b=d.ace?h.plural(pontosDe(d,v.eu),'ponto','pontos')+(ativo?d.vez===v.eu?', orienta':', adivinha':''):''}
 else{if(d.meu==null)return'';c='c'+d.meu;a='Seu time: '+curto(d.meu);b=ativo?d.vez===v.eu?'é a sua vez':d.time===d.meu?'joga agora':'fiscaliza agora':''}
 return`<div class="faixa-time ${c}"><b>${a}</b>${b?`<span>${b}</span>`:''}</div>`}
const monta=(v,h,cls,x)=>`<div class="pap ${cor(v)} ${cls}${v.jog.length>12?' muita':''}">${v.tela==='times'?'':faixa(v,h)}${v.d.mudou.length&&v.tela!=='times'?`<p class="nota">${v.d.mudou.map(id=>`<b>${h.nome(id)}</b> foi para o ${time(v.d.times[0].includes(id)?0:1)}`).join('. ')}, para ninguém jogar sem time.</p>`:''}${x}</div>`;
// Texto e figura: um embaixo do outro no celular, lado a lado no telão.
const duas=(a,b)=>`<div class="duas"><div class="lado">${a}</div><div class="lado">${b}</div></div>`;
const pe=x=>`<div class="pe">${x}</div>`;

const placar=(d,pequeno)=>`<div class="placar${pequeno?' curto':''}">${[0,1].map(t=>`<div class="c${t}"><h2>${time(t)}</h2><b class="num">${d.tot[t]}</b>${d.tot[t]&&Math.max(...d.tot)<=30?risquinhos(d.tot[t]):''}</div>`).join('')}</div>`;
const contas=d=>`<table><thead><tr><th>Fase</th>${[0,1].map(t=>`<th class="c${t}">${time(t)}</th>`).join('')}</tr></thead><tbody>${d.placar.map((x,i)=>`<tr><td>${FASES[i][0]}</td>${[0,1].map(t=>`<td class="c${t}"><b class="num">${x[t]}</b></td>`).join('')}</tr>`).join('')}</tbody></table>`;
const quadro=(v,h)=>`<table class="quadro"><thead><tr><th>Quem</th><th>Acertou</th><th>Orientou</th><th>Total</th></tr></thead><tbody>${ordem(v).map(j=>`<tr class="${caneta(v.d,j.id)}"><td class="mao">${h.esc(j.nome)}</td><td>${v.d.ace[j.id]??0}</td><td>${v.d.ori[j.id]??0}</td><td><b class="num">${pontosDe(v.d,j.id)}</b></td></tr>`).join('')}</tbody></table>`;
const somas=(v,h,de)=>`<ul class="somas">${ordem(v).map(j=>`<li class="${caneta(v.d,j.id)}">${h.esc(j.nome)} <b>${de(j.id)}</b></li>`).join('')}</ul>`;
const pontos=(v,h)=>solo(v.d)?somas(v,h,id=>pontosDe(v.d,id)):placar(v.d,true);
function lider(v,h,fim){const d=v.d;if(!solo(d)){const[a,b]=d.tot;return a===b?fim?'Empate!':'Tudo empatado':time(+(b>a))+(fim?' ganhou!':' na frente')}
 const l=ordem(v),m=l.filter(j=>pontosDe(d,j.id)===pontosDe(d,l[0].id)).map(j=>h.esc(j.nome));return m.length===l.length?fim?'Empate!':'Tudo empatado':junta(m)+(m.length>1?fim?' empataram!':' na frente':fim?' ganhou!':' na frente')}

function times(v,h){const d=v.d,eu=jogo(v,h),host=eu&&v.host,outro=1-d.meu;
 return monta(v,h,'gruda-pe',`<h1>${eu?`Você está no ${time(d.meu)}`:'Os times'}</h1><div class="times">${[0,1].map(t=>`<section class="c${t}"><h2>${time(t)}</h2><ul>${d.times[t].map(id=>`<li>${host?h.botao(h.nome(id),'trocar',{id},'nome',`aria-label="Mudar ${h.nome(id)} para o ${time(1-t)}"`):`<span>${h.nome(id)}</span>`}</li>`).join('')}</ul></section>`).join('')}</div>
 ${host?'<p class="sub">Toque num nome para mudar a pessoa de time.</p>':''}${pe(`${d.pronto?eu?'':'<p>Cada pessoa pode trocar de time no próprio celular.</p>':'<p>Cada time precisa de pelo menos 2 pessoas.</p>'}${eu?h.botao(`Ir para o ${time(outro)}`,'trocar',{},''):''}${host?h.botao('Sortear os times','sortear',{},''):''}${eu?h.botao(d.escreve?'Times prontos, escrever papéis':'Times prontos, começar','timesProntos',{},'go',d.pronto?'':'disabled'):''}`)}`)}

function escrita(v,h){const d=v.d,f=!h.telao&&d.folha,s=solo(d);
 if(f)return monta(v,h,'',`<h1>Seus papéis</h1><p>Eles vão para o pote, e ${s?'o grupo vai':'os times vão'} tentar adivinhar cada um nas três fases. Vale palavra, pessoa, lugar, filme ou frase curta que o grupo conheça.${s?' Na primeira fase, fique quieto quando sair um papel seu.':''}</p>
 <form class="pautada" data-f="papeis" novalidate>${f.l.map((x,i)=>`<div class="lin"><input id="pap-${f.k}-${i}-${x.c}" name="p${i}" value="${h.esc(x.v)}" maxlength="60" aria-label="Papel ${i+1}" placeholder="Papel ${i+1}" autocomplete="off" enterkeyhint="${i<f.l.length-1?'next':'done'}"><button type="button" class="link" data-a="sugerir" data-m='{"i":${i}}' aria-label="Sugerir o papel ${i+1}">${x.v?'Outra':'Sugerir'}</button></div>`).join('')}
 <div class="pe"><p>${d.ok.length} de ${d.quem.length} já terminaram.</p><button class="go">Dobrar e jogar no pote</button></div></form>`);
 return monta(v,h,'',`${duas(`<h1>Enchendo o pote</h1><ul class="lista">${[...d.quem].sort((a,b)=>d.ok.includes(a)-d.ok.includes(b)).map(id=>`<li class="${d.ok.includes(id)?'sim':''}"><span>${h.nome(id)}</span>${d.ok.includes(id)?CERTO.replace('acertaram','já terminou'):'<small>escrevendo</small>'}</li>`).join('')}</ul>`,pote(d.ok.length*v.cfg.n))}
 ${pe(`<p>O jogo começa quando todo mundo terminar.${jogo(v,h)&&v.host?' Para não esperar, toque em Menu e em Seguir: quem falta entra com papéis prontos.':''}</p>${jogo(v,h)?h.botao('Mudar meus papéis','refazer',{},'link'):''}`)}`)}

function fase(v,h){const d=v.d,s=d.sobra;
 return monta(v,h,'',`${duas(`<ol class="fases">${FASES.map(([n],i)=>i===d.fase?`<li class="agora"><h1>${CIRCULO}${n}</h1></li>`:`<li class="${i<d.fase?'foi':''}"><span>${i<d.fase?RISCO:''}${n}</span></li>`).join('')}</ol><p>${FASES[d.fase][1]}</p>${s?`<p><b>${h.nome(s.jog)} continua${solo(d)?' orientando':''} com os ${Math.ceil(s.resta/1000)} segundos que sobraram.</b></p>`:''}`,pote(d.pote)+noPote(d.pote,h))}
 ${pe(jogo(v,h)?h.botao('Começar a fase','abrirFase'):'<p>Esperando alguém começar a fase.</p>')}`)}

function vez(v,h){const d=v.d,eu=jogo(v,h)&&d.vez===v.eu,s=solo(d);
 return monta(v,h,'',`${duas(`<h1>${eu?s?'É a sua vez de orientar!':'É a sua vez!':'Vez de '+h.nome(d.vez)}</h1>${regra(d.fase)}${pontos(v,h)}`,pote(d.pote)+noPote(d.pote,h))}
 ${pe(eu?h.botao(`Começar ${Math.ceil(d.resta/1000)} segundos`,'jogar'):`<p>${!jogo(v,h)?`Esperando ${h.nome(d.vez)} começar.`:s||d.meu===d.time?'Prepare-se para adivinhar.':'Seu time fiscaliza.'}</p>`)}`)}

function joga(v,h){const d=v.d,s=solo(d),f=FASES[d.fase];
 if(!d.papel||h.telao)return monta(v,h,'assiste',`<div class="tempo-dados" data-fim="${v.fimEm}" data-total="${d.total}"></div>${duas(`<h1>${h.nome(d.vez)}</h1><p>${!jogo(v,h)?s?`Quem acertar primeiro ganha o ponto. ${f[1]}`:`${time(d.time)} adivinha, ${time(1-d.time)} fiscaliza. ${f[1]}`:s?'<b>Adivinhe em voz alta!</b> Quem acertar primeiro ganha o ponto.':d.meu===d.time?'<b>Adivinhe em voz alta!</b>':'<b>Fiscalize.</b> '+f[1]}</p>${d.acertos?`<div class="neste"><p>Neste turno</p>${risquinhos(d.acertos)}</div>`:''}${h.telao?pontos(v,h):''}`,pote(d.restam,RELOGIO)+noPote(d.restam,h))}`);
 const p=d.papel,marca=(t,r,cls='',x={},e='')=>h.botao(t,'marca',{papel:p.id,r,...x},cls,e),pular=d.fase?'':marca('Pular','pula','','',d.pode?'':'disabled'),falta=marca('Falta','falta');
 return monta(v,h,'minha-vez',`<div class="tempo-dados" data-fim="${v.fimEm}" data-total="${d.total}"></div><div class="placa">${RELOGIO}<div class="canto"><b>${f[0]}</b>${d.acertos?risquinhos(d.acertos):''}</div></div>
 <div class="tira" data-id="${d.k}-${p.id}"><div class="folha"><span>${h.esc(p.t)}</span></div></div>
 ${pe(`${s?`<p class="rotulo">Quem acertou?</p><div class="quem">${v.jog.filter(j=>d.cores[j.id]!==undefined&&!j.fora&&j.id!==v.eu).map(j=>marca(`${h.esc(j.nome)}${j.id===p.autor?'<small>escreveu este</small>':''}`,'ok',caneta(d,j.id),{quem:j.id},j.id===p.autor?'disabled':'')).join('')}</div><div class="jogo tres">${pular}${marca('Empate','nada')}${falta}</div>`:`<div class="jogo">${marca('Acertaram','ok','go ok')}${pular}${falta}</div>`}
 <div class="volta-uma">${h.botao('Desfazer','desfaz',{n:d.hist},'link',d.hist?'':'disabled')}<span>${h.plural(d.restam,'papel','papéis')}</span></div>`)}`)}

// Conferência: só quem jogou recebe a lista. Em times, o papel que não saiu volta ao pote, então fica escondido até quem jogou tocar nele.
let aberto='';
const FORA={falta:'falta',volta:'volta ao pote',nada:'empate'};
function revisa(v,h){const d=v.d,s=solo(d),quem=h.nome(d.vez),titulo=d.tempo?'Acabou o tempo':'Acabaram os papéis',valer=s?'Valer os pontos e seguir':`Valer ${h.plural(d.acertos,'ponto','pontos')} e seguir`,pts=s?somas(v,h,id=>(d.pts[id]?'+':'')+d.pts[id]):'';
 if(!d.lista||h.telao)return monta(v,h,'',`<h1>${titulo}</h1><p>${v.jog.some(j=>j.id===d.vez)?`Confiram juntos. Só ${quem} corrige, mas qualquer pessoa pode seguir.`:'Quem jogava saiu. O que já foi acertado vale.'}</p>${s?pts:`<div class="neste"><p>${d.acertos?h.plural(d.acertos,'papel acertado','papéis acertados'):'Nenhum papel acertado'}</p>${d.acertos?risquinhos(d.acertos):''}</div>`}${pe(jogo(v,h)?h.botao(valer,'valer'):'<p>Esperando alguém seguir.</p>')}`);
 const gente=v.jog.filter(j=>d.cores[j.id]!==undefined&&!j.fora&&j.id!==v.eu);
 return monta(v,h,'gruda-pe',`<h1>${titulo}</h1><p>Confiram juntos. Toque num papel para corrigir.</p><ul class="lista-papeis">${d.lista.map(p=>{const k=d.k+'-'+p.id,on=aberto===k,ops=s?[...gente.filter(j=>j.id!==p.autor).map(j=>[h.esc(j.nome),'ok',j.id]),['Empate','nada'],['Volta ao pote','volta'],['Falta','falta']]:[['Acertaram','ok'],['Volta ao pote','volta'],['Falta','falta']],q=v.jog.find(j=>j.id===p.quem);
  return`<li class="${on?'aberto':''}"><button type="button" class="reg" data-abre="${k}" aria-expanded="${on}">${s||p.r==='ok'?`<b>${h.esc(p.t)}</b>`:`<b class="ve">${h.esc(p.t)}</b><b class="oculto">Papel escondido</b>`}${p.r!=='ok'?`<small>${FORA[p.r]}</small>`:s?`<small class="${caneta(d,p.quem)}">${q?h.esc(q.nome):'quem saiu'}</small>`:CERTO}</button><div class="opcoes${s?' gente-op':''}">${ops.map(([t,r,id])=>h.botao(t,'corrige',{papel:p.id,r,...id&&{quem:id}},'',`aria-pressed="${p.r===r&&(!id||p.quem===id)}"`)).join('')}</div></li>`}).join('')}</ul>${!s&&d.lista.some(p=>p.r!=='ok')?'<p class="nota">O papel escondido volta ao pote. Toque nele só se precisar corrigir.</p>':''}${pts}
 ${pe(`${d.hist?h.botao('Desfazer a última e voltar','desfaz',{n:d.hist},''):''}${h.botao(valer,'valer')}`)}`)}

function fimfase(v,h){const d=v.d;
 return monta(v,h,'',`${duas(`<p class="sub">Fim da fase ${d.fase+1}</p><h1>${lider(v,h)}</h1>`,solo(d)?quadro(v,h):placar(d)+(d.placar.length>1?contas(d):''))}${pe(`<p>Os ${d.n} papéis voltam para o pote. A próxima é ${FASES[d.fase+1][0]}.</p>${jogo(v,h)?h.botao('Ir para a próxima fase','proximaFase'):''}`)}`)}

function fim(v,h){const d=v.d;
 return monta(v,h,'acabou',duas(`<h1 class="ganhou">${lider(v,h,true)}<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 7C60 2 140 3 197 5"/><path d="M12 16C70 11 130 12 178 14"/></svg></h1>${d.falta?'<p>Ficou pouca gente para dois times, e o jogo acabou aqui.</p>':''}${solo(d)?'':placar(d)}`,
 `${solo(d)?quadro(v,h):contas(d)}${!solo(d)&&d.fez?`<p>Quem mais fez o time acertar: <b>${h.nome(d.fez.id)}</b>, com ${h.plural(d.fez.n,'papel','papéis')}.</p>`:''}${!h.telao&&d.dificil?`<p>Papel mais difícil: <b>${h.esc(d.dificil.t)}</b>, que voltou ao pote ${h.plural(d.dificil.n,'vez','vezes')}.</p>`:''}`)+(!h.telao&&d.palavras?.length?`<details><summary>Ver os papéis da partida</summary><ul class="ditos">${d.palavras.map(t=>`<li>${h.esc(t)}</li>`).join('')}</ul></details>`:''))}

// Tamanho da palavra no papel: a maior letra que cabe, quebrando só entre palavras; palavra comprida demais quebra no meio.
function cabe(app){const f=app.querySelector('.folha'),s=f?.firstElementChild;if(!s)return;const ok=()=>s.scrollWidth<=f.clientWidth-24&&s.offsetHeight<=f.clientHeight-20;
 for(const q of['normal','anywhere']){s.style.overflowWrap=q;for(let z=Math.min(150,Math.round(f.clientWidth*.3));z>=(q==='normal'?32:20);z-=2){s.style.fontSize=z+'px';if(ok())return}}}
// O tempo é a margem vermelha, que encurta. Nos 5 segundos finais, o número fica vermelho e cresce.
let tique,papel='',solta;
function marca(app,h){clearTimeout(tique);const e=app.dataset.tela==='joga'&&app.querySelector('.tempo-dados'),t=app.querySelector('.seg-fim');if(!e||!t){if(app.dataset.tela!=='pausa'){app.style.removeProperty('--resta');app.removeAttribute('data-final')}return}
 const ms=Math.max(0,+e.dataset.fim-h.agora()),s=Math.ceil(ms/1000);app.style.setProperty('--resta',Math.min(1,ms/1000/e.dataset.total).toFixed(4));app.toggleAttribute('data-final',s<=5);if(t.textContent!==String(s))t.textContent=s;tique=setTimeout(()=>marca(app,h),100)}
// O toque duplo não cai no botão que acabou de aparecer no mesmo lugar: um instante sem toque quando a tela ou o papel muda.
function trava(app,ms){app.setAttribute('data-trava','');clearTimeout(solta);solta=setTimeout(()=>app.removeAttribute('data-trava'),ms)}
function liga(v,h,app,mudou){const tira=app.querySelector('.tira'),novo=tira?.dataset.id??'';if(mudou)trava(app,600);else if(novo&&novo!==papel)trava(app,350);
 if(novo!==papel)tira?.classList.add('nova');papel=novo;cabe(app);marca(app,h);
 for(const b of app.querySelectorAll('[data-abre]'))b.onclick=()=>{aberto=aberto===b.dataset.abre?'':b.dataset.abre;for(const x of app.querySelectorAll('[data-abre]')){const on=x.dataset.abre===aberto;x.setAttribute('aria-expanded',on);x.parentElement.classList.toggle('aberto',on)}};
 // Linha escrita à mão não precisa de sugestão.
 for(const i of app.querySelectorAll('.pautada input')){const ve=()=>{i.nextElementSibling.hidden=!!i.value&&i.value!==i.defaultValue};i.oninput=ve;ve();
  // "Próximo" do teclado vai para a linha de baixo em vez de mandar a folha pela metade.
  i.onkeydown=e=>{const n=i.closest('.lin').nextElementSibling?.querySelector('input');if(e.key==='Enter'&&!e.isComposing&&n){e.preventDefault();n.focus()}}}}
addEventListener('resize',()=>{const a=document.getElementById('app');if(a)cabe(a)});
document.fonts?.addEventListener('loadingdone',()=>{const a=document.getElementById('app');if(a&&document.body.dataset.jogo==='papelitos')cabe(a)});
export default{times,escrita,fase,vez,joga,revisa,fimfase,fim,liga};
