// Quem joga grita e procura um nome: a ordem em cima, o painel embaixo, sempre no mesmo lugar.
import{nave,sobram,PECAS}from'./nave.js';
const joga=(v,h)=>!h.telao&&!h.assiste,sou=(v,h,id)=>joga(v,h)&&id===v.eu;
const E=l=>l.length>1?l.slice(0,-1).join(', ')+' e '+l.at(-1):l[0]??'';

// O que só o aparelho sabe: toques já dados que o servidor ainda não confirmou, poeira por limpar e bombadas.
let pend={},po={},bomba={},livre=0,antes=null;
const agora=()=>performance.now();
const valor=c=>{const p=pend[c.i];if(p&&(p.v===c.v||agora()>p.ate))delete pend[c.i];return pend[c.i]?.v??c.v};
const PANO=3,BOMBADAS=4;

const barras=d=>`<div class="medidas"><div class="med nav${d.saude<=30?' mal':''}"><span>Nave <b>${Math.ceil(d.saude)}%</b></span><i><b style="transform:scaleX(${d.saude/100})"></b></i></div><div class="med rota"><span>Caminho <b>${Math.floor(d.feito/d.meta*100)}%</b></span><i><b style="transform:scaleX(${d.feito/d.meta})"></b></i></div></div>`;
function recado(v,h){const n=v.d.nota;if(!n)return'';const meu=n.ids.some(id=>sou(v,h,id)),q=E(n.ids.map(h.nome));
 if(n.o==='poeira')return meu?'Poeira! Esfregue os seus controles':`Poeira no painel de ${q}`;
 if(n.o==='chiado')return meu?'O seu rádio chia: adivinhe o nome':`Rádio chiando: ${q}`;
 if(n.o==='troca')return meu?`Você trocou de painel com ${E(n.ids.filter(id=>!sou(v,h,id)).map(h.nome))}`:`${q} trocaram de painel`;
 if(n.o==='toa')return meu?'Você mexeu à toa. A nave sofreu':`${q} mexeu à toa`;
 if(n.o==='escapou')return'Escaparam! A nave ganhou um conserto';
 return n.de==='calado'?`${meu?'Você tocou':q?q+' tocou':'Alguém tocou'} na tela: multa!`:n.de==='fila'?'A balança travou: nave danificada':'Ninguém segurou junto: nave danificada'}

function controle(c,d){
 const v=valor(c),sujo=d.po?po[d.po+'-'+c.i]??PANO:0,tampa=sujo?`<span class="po" data-po="${d.po}-${c.i}" style="opacity:${[0,.8,.92,1][sujo]}">Esfregue 3 vezes</span>`:'',base=`data-i="${c.i}"`;
 if(c.q==='b')return`<div class="ctl meia"><button class="tecla" data-mexe ${base}><b>${c.nome}</b><small>${c.w}</small></button>${tampa}</div>`;
 if(c.q==='m')return`<div class="ctl meia"><button class="fole" data-mexe data-q="m" ${base}><b>${c.nome}</b><small>Bombeie <i class="pinos">${pinos(bomba[c.i]??0)}</i></small></button>${tampa}</div>`;
 if(c.q==='c')return`<div class="ctl meia"><button class="chave" role="switch" aria-checked="${!!v}" data-mexe data-q="c" ${base}><b>${c.nome}</b><span class="alav"><small>Apagado</small><small>Aceso</small><i></i></span></button>${tampa}</div>`;
 return`<div class="ctl cheia ${c.q}"><b>${c.nome}</b><div class="pos">${(c.op??[0,1,2,3,4,5]).map((t,k)=>`<button data-mexe data-q="s" ${base} data-v="${k}" aria-pressed="${k===v}">${t}</button>`).join('')}</div>${tampa}</div>`}
const pinos=n=>Array.from({length:BOMBADAS},(_,k)=>`<i class="${k<n?'on':''}"></i>`).join('');
function ordem(v){const o=v.d.ordem;return`<section class="ordem${o.nome.length>17?' longa':''}" data-k="${o.k}" data-ate="${Math.round(v.fimEm+o.r)}" data-t="${o.t}"><p><b>${o.faz}</b>${o.em?` <b class="em">${o.em}</b>`:''}<small>${v.d.res===1?'Feito! Grite:':v.d.res===0?'Passou! Grite:':'Grite:'}</small></p><strong>${o.a} ${o.nome}</strong><i class="barra"><b></b></i></section>`}

const rota=d=>`<ol class="mapa" aria-label="Trecho ${d.n} de ${d.total}">${Array.from({length:d.total},(_,i)=>`<li class="${i+1<d.n?'foi':i+1===d.n?'aqui':''}"></li>`).join('')}</ol>`;
const SUSTO={segura:['Buraco na pista!','Contem até três e segurem todos no mesmo instante.'],fila:['Balança do pedágio','Digam os números em voz alta e toquem do menor para o maior.'],calado:['Fiscal na escuta!','Ninguém toca na tela até ele ir embora.']};
const tv=(v,h,t,p='')=>`<div class="carreto painel-tv">${nave(v.d.saude)}<div class="letreiro"><h1>${t}</h1><p>${p}</p></div>${barras(v.d)}${rota(v.d)}</div>`;

export default{
 preparar(v,h){const d=v.d,foi=d.prontos.includes(v.eu),conserto=d.n>1&&d.sarou>0?`A nave ganhou ${d.sarou}% de conserto.`:'';
  if(!joga(v,h))return tv(v,h,d.nome,`Trecho ${d.n} de ${d.total}. ${conserto||'Leiam os nomes do painel no celular.'}`);
  return`<div class="carreto pre"><div class="cena">${nave(d.saude)}</div><div><p class="sub">Trecho ${d.n} de ${d.total}${conserto?` · nave com ${Math.ceil(d.saude)}%`:''}</p><h1>${d.nome}</h1></div>
  <p>${conserto} Estes controles são seus. Decore os nomes:</p><ul class="nomes">${d.painel.map(c=>`<li>${c.nome}</li>`).join('')}</ul>
  <div class="pe">${foi?`<p class="foi">Falta: ${E(v.jog.filter(j=>!j.fora&&!d.prontos.includes(j.id)).map(j=>h.nome(j.id)))}</p>`:h.botao('Já li, pode decolar','pronto')}</div></div>`},
 voo(v,h){const d=v.d,r=recado(v,h);
  if(!joga(v,h)||!d.ordem)return tv(v,h,r||d.nome,`Trecho ${d.n} de ${d.total}`);
  return`<div class="carreto voo${d.ruim?' ruim':''}">${barras(d)}${ordem(v)}<p class="faixa${r?' tem':''}" role="status">${r||`Trecho ${d.n} de ${d.total}: ${d.nome}`}</p><div class="controles">${d.painel.map(c=>controle(c,d)).join('')}</div></div>`},
 susto(v,h){const s=v.d.susto,[t,p]=SUSTO[s.o],n=v.jog.filter(j=>!j.fora).length,conta=s.o==='fila'?s.erro?`${sou(v,h,s.erro)?'Você saiu':h.nome(s.erro)+' saiu'} da ordem. Comecem de novo.`:`${s.feitos} de ${n} já tocaram.`:'';
  if(!joga(v,h))return tv(v,h,t,`${p} ${conta}`);
  return`<div class="carreto susto ${s.o}" data-susto="${s.o}" data-k="${s.k}"><h1>${t}</h1><p>${p}</p>
  ${s.o==='segura'?'<button class="bolao" data-agarra>Segura!</button>':s.o==='calado'?'<button class="bolao" data-agarra>Não aperte</button>':`<button class="bolao num" data-agarra ${s.foi?'disabled':''} aria-label="Meu número: ${s.num}">${s.num}</button>`}
  <p class="conta">${s.o==='fila'&&s.foi&&!s.erro?`O seu foi. ${conta}`:conta||(s.o==='segura'?'Se alguém atrasar, contem de novo.':'Mãos para cima!')}</p></div>`},
 fim(v,h){const d=v.d,n=sobram(d.saude),top=k=>{const m=Math.max(...d.conta.map(c=>c[k]));return m>0?[E(d.conta.filter(c=>c[k]===m&&v.jog.some(j=>j.id===c[0])).map(c=>h.nome(c[0])).slice(0,3)),m]:['',0]},[mexeu,a]=top(1),[gritou,b]=top(2);
  return`<div class="carreto acabou${d.venceu?' bom':''}"><div class="cena">${nave(d.saude)}</div><h1>${d.venceu?'Mudança entregue!':'O carreto quebrou'}</h1>
  <p>${d.venceu?`Vocês passaram os ${d.total} trechos com ${n===7?'a mudança inteira':`${h.plural(n,'peça','peças')} da mudança. ${n===6?'Ficou':'Ficaram'} no espaço ${E(PECAS.slice(0,7-n))}`}.`:`Vocês chegaram ao trecho ${d.n} de ${d.total}, ${d.nome}, com ${Math.floor(d.feito/d.meta*100)}% dele andado.`}</p>${rota(d)}
  ${mexeu?`<ul class="destaques"><li><span>Mãos mais úteis</span><b>${mexeu}, ${a}</b></li>${gritou?`<li><span>Ordens mais ouvidas</span><b>${gritou}, ${b}</b></li>`:''}</ul>`:''}</div>`},
 liga(v,h,app,mudou){
  const d=v.d,x={cod:v.cod,tela:v.tela,saude:d.saude,k:d.ordem?.k,res:d.res,p:d.painel?.map(c=>c.i).join()},a=antes?.cod===v.cod?antes:null;antes=x;
  // Tela nova ou painel que trocou de mão: o toque que já vinha a caminho não vale.
  if(a&&(a.tela!==x.tela||x.tela==='voo'&&a.p!==x.p))livre=agora()+(d.susto?.o==='calado'?1000:350);
  // Laços continuam de onde estavam, apesar do redesenho.
  for(const n of app.getAnimations({subtree:true}))if(n.effect.getComputedTiming().iterations===Infinity)n.currentTime=agora();
  const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!calmo&&a&&d.saude<a.saude&&a.tela!=='preparar'){app.querySelector('.nave .corpo')?.animate([{transform:'none'},{transform:'translate(-9px,6px) rotate(-2deg)'},{transform:'translate(7px,-4px) rotate(1.5deg)'},{transform:'none'}],{duration:420});
   for(let i=7-sobram(a.saude);i<7-sobram(d.saude);i++)app.querySelector(`[data-p="${i}"]`)?.animate([{opacity:1,transform:'none'},{opacity:1,offset:.7},{opacity:0,transform:`translate(-420px,${i%2?150:-160}px) rotate(-${200+i*30}deg)`}],{duration:1700,easing:'ease-in'})}
  const o=app.querySelector('.ordem');
  if(o){const t=+o.dataset.t,resta=Math.max(0,o.dataset.ate-h.agora());o.querySelector('.barra b').animate([{transform:`scaleX(${Math.min(1,resta/t)})`},{transform:'scaleX(0)'}],{duration:Math.max(1,resta),fill:'forwards'});
   if(a?.k&&a.k!==x.k){if(!calmo)o.animate([{transform:d.res?'translateY(-10px)':'translateX(-10px)'},{transform:'none'}],{duration:180});if(navigator.userActivation?.hasBeenActive)navigator.vibrate?.(d.res?25:[90,50,90])}}
  if(mudou&&v.tela==='susto'&&joga(v,h)&&navigator.userActivation?.hasBeenActive)navigator.vibrate?.(200);
  if(v.tela==='preparar'&&mudou){pend={};po={};bomba={}}
  M={h,v}}
};

// O toque vale ao encostar, não ao soltar: um redesenho no meio não engole nada.
let M=null;
function toca(e){
 if(!M||!e.target.closest)return;const{h}=M,s=e.target.closest('.carreto.susto');
 if(s){if(agora()<livre)return;const b=e.target.closest('[data-agarra]');if(s.dataset.susto!=='calado'&&(!b||b.disabled))return;
  if(b&&s.dataset.susto==='segura'){b.classList.add('preso');setTimeout(()=>b.classList.remove('preso'),1300)}
  return void h.manda('agarra',{k:+s.dataset.k})}
 const p=e.target.closest('.carreto .po');
 if(p){const k=p.dataset.po,n=(po[k]??PANO)-1;po[k]=n;if(n>0)p.style.opacity=[0,.8,.92,1][n];else p.remove();return}
 const b=e.target.closest('.carreto [data-mexe]');if(!b||agora()<livre)return;const i=+b.dataset.i,q=b.dataset.q;
 b.animate([{transform:'translateY(4px)'},{transform:'none'}],{duration:160});
 if(q==='m'){const n=(bomba[i]??0)+1;bomba[i]=n%BOMBADAS;b.querySelector('.pinos').innerHTML=pinos(bomba[i]);if(n===BOMBADAS)h.manda('mexer',{i});return}
 if(!q)return void h.manda('mexer',{i});
 const irmaos=[...b.parentElement.querySelectorAll('button')],velho=q==='c'?+(b.getAttribute('aria-checked')==='true'):irmaos.findIndex(x=>x.getAttribute('aria-pressed')==='true'),v=q==='c'?1-velho:+b.dataset.v;if(v===velho)return;
 const poe=w=>q==='c'?b.setAttribute('aria-checked',!!w):irmaos.forEach((x,k)=>x.setAttribute('aria-pressed',k===w));
 poe(v);pend[i]={v,ate:agora()+1500};h.manda('mexer',{i,v}).then(ok=>{if(!ok&&pend[i]?.v===v){delete pend[i];if(b.isConnected)poe(velho)}})}
document.addEventListener('pointerdown',e=>{if(e.isPrimary!==false||e.pointerType==='touch')toca(e)});
// Teclado e leitor de tela.
document.addEventListener('click',e=>{if(e.detail===0&&e.target.closest?.('.carreto :is([data-mexe],[data-agarra])'))toca(e)});
