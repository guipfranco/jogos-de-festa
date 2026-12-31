// Quem joga olha para as pessoas, não para a tela: um número enorme na pilha, a minha menor carta embaixo, e só.
const eu=(v,h,id)=>!h.telao&&!h.assiste&&id===v.eu;
const quem=(v,h,id)=>eu(v,h,id)?'Você':h.nome(id);
const estado=(v,h)=>`<p class="estado"><span>Fase <b>${v.d.fase}</b> de ${v.d.fases}</span><span class="${v.d.vidas===1?'pouco':''}"><b>${v.d.vidas}</b> ${v.d.vidas===1?'vida':'vidas'}</span><span><b>${v.d.estrelas}</b> ${v.d.estrelas===1?'estrela':'estrelas'}</span></p>`;
const juntas=l=>{const m=new Map();for(const[id,n]of l)m.set(id,[...(m.get(id)??[]),n]);return[...m]};
const cartas=(v,h,l)=>`<ul class="saidas${juntas(l).length>4?' muitas':''}">${juntas(l).map(([id,ns])=>`<li style="--p:${h.cor(id)}"><span>${quem(v,h,id)}</span><b>${ns.join(' ')}</b></li>`).join('')}</ul>`;

// O que acabou de acontecer, por extenso. No erro: quem baixou o quê, que carta era menor e de quem.
function houve(v,h){const e=v.d.ev;
 if(e.o==='erro')return`<div class="houve erro" role="status"><h1>${quem(v,h,e.j)} baixou o ${e.n}</h1><p><b>Menos uma vida.</b> ${e.menores.length>1?'Estas eram menores e saíram':'Esta era menor e saiu'}:</p>${cartas(v,h,e.menores)}</div>`;
 if(e.o==='estrela')return`<div class="houve" role="status"><h1>Estrela usada</h1><p>Cada pessoa perdeu a menor carta:</p>${cartas(v,h,e.cartas)}</div>`;
 if(e.o==='pausa')return`<div class="houve" role="status"><h1>${quem(v,h,e.j)} pediu pausa</h1><p>Respirem e olhem uns para os outros.</p></div>`;
 if(e.o==='saiu')return`<div class="houve" role="status"><h1>${h.esc(e.nome)} saiu</h1><p>As cartas dessa pessoa saíram do jogo.</p></div>`;
 return''}
const mao=v=>`<div class="mao" aria-label="Suas cartas: ${v.d.minha.join(', ')}">${v.d.minha.map((n,i)=>`<b class="${i?'':'menor'}">${n}</b>`).join('')}</div>`;
const quantas=(v,h)=>`<ul class="quantas" aria-label="Cartas na mão de cada pessoa">${v.d.quantas.filter(([id])=>!eu(v,h,id)).map(([id,n])=>`<li style="--p:${h.cor(id)}" class="${n?'':'zero'}"><span>${h.nome(id)}</span><b>${n}</b></li>`).join('')}</ul>`;
const pilha=(v,h,conta)=>`<div class="pilha-m" id="pilha"><span>${conta?v.d.ev.o==='nao'?`Sem estrela${v.d.ev.j?`: ${quem(v,h,v.d.ev.j)} não quis`:''}`:'Começa em':v.d.topo?'Na pilha':'Pilha vazia'}</span><strong${conta?' id="conta"':''}>${conta?3:v.d.topo||'0'}</strong><span>${conta?(v.d.topo?`Na pilha: ${v.d.topo}`:'Silêncio'):v.d.topo?`${quem(v,h,v.d.quem)} baixou`:'Baixe se achar que tem a menor'}</span></div>`;

function mesa(v,h,conta){const d=v.d,m=d.minha,joga=m&&!h.telao&&!h.assiste,[n,...resto]=m??[];
 return`<div class="mind mesa${d.quantas.length>5?' cheia':''}">${estado(v,h)}${pilha(v,h,conta)}${quantas(v,h)}
 ${!joga?'':`${n?`<button class="minha" id="baixar" data-n="${n}" data-k="${d.k}" ${conta?'disabled':''} aria-label="Baixar o ${n}"><strong>${n}</strong><span>${conta?'Espere a contagem':'Tocar para baixar'}</span></button><p class="resto">${resto.length?`Depois: <b>${resto.join(' ')}</b>`:'É a sua última carta.'}</p>`:'<div class="acabou"><h1>Suas cartas acabaram</h1><p>Continue em silêncio até os outros baixarem.</p></div>'}
 <div class="dois">${h.botao('Pedir pausa','parar',{},'')}${h.botao('Propor estrela','estrela',{k:d.k},'',conta||!d.estrelas?'disabled':'')}</div>`}</div>`}

const PREMIO={vida:'O grupo ganhou uma vida.',estrela:'O grupo ganhou uma estrela.'};
let livre=0,antes='',rel,solta,meu=0;
// Logo depois de a mesa mudar, um toque que já estava a caminho não vale: os botões do jogo travam por 250 ms e ficam apagados enquanto isso.
// Quem acabou de baixar espera até 500 ms do próprio toque, para o toque duplo não levar a carta seguinte.
const TRAVA=250,DUPLO=500;
document.addEventListener('click',e=>{if(performance.now()<livre&&e.target.closest?.('.mind button')){e.stopPropagation();e.preventDefault()}},true);

export default{
 concentra(v,h){const d=v.d,joga=d.minha&&!h.telao&&!h.assiste,foi=d.prontos.includes(v.eu),nova=d.ev.o==='fase';
  return`<div class="mind">${estado(v,h)}${nova?`<div class="houve"><h1>${d.fase===1?'Concentração':`Fase ${d.fase}`}</h1><p>${h.plural(d.fase,'carta','cartas')} para cada pessoa. A partir de agora, silêncio.</p></div>`:houve(v,h)}
  ${!nova&&d.ev.o!=='erro'&&d.topo?`<p class="napilha">Na pilha: <b>${d.topo}</b></p>`:''}
  ${joga?d.minha.length?`<section><h2>${d.minha.length>1?'Suas cartas':'Sua carta'}</h2>${mao(v)}</section>`:'<p>Suas cartas acabaram.</p>':['pausa','saiu'].includes(d.ev.o)?quantas(v,h):''}
  <div class="sopro" aria-hidden="true"><i></i></div><div class="pe">${h.gente(d.quantas.map(x=>x[0]),d.prontos)}</div><div class="fixo">${!joga?'<p>Começa quando todos se concentrarem.</p>':foi?'<p class="foi">Esperando os outros se concentrarem.</p>':h.botao('Já me concentrei','pronto',{k:d.k})}</div></div>`},
 contagem:(v,h)=>mesa(v,h,true),
 jogo:(v,h)=>mesa(v,h,false),
 votacao(v,h){const d=v.d,joga=d.minha&&!h.telao&&!h.assiste,foi=d.sim.includes(v.eu),n=d.minha?.[0];
  return`<div class="mind">${estado(v,h)}<div class="houve"><h1>${quem(v,h,d.sim[0])} ${eu(v,h,d.sim[0])?'propôs':'propõe'} usar uma estrela</h1><p>Se todos aceitarem, cada pessoa mostra e perde a sua menor carta.${joga&&n?` A sua é o <b>${n}</b>.`:''}</p></div>
  <p class="napilha">${d.topo?`Na pilha: <b>${d.topo}</b>`:'Pilha vazia'}</p>
  <div class="pe">${h.gente(d.quantas.map(x=>x[0]),d.sim)}${!joga?'<p>Esperando a resposta de todos.</p>':foi?`<p class="foi">Esperando os outros.</p>${h.botao('Desistir da estrela','votar',{sim:false,k:d.k},'')}`:h.botao('Aceitar','votar',{sim:true,k:d.k})+h.botao('Não usar agora','votar',{sim:false,k:d.k},'')}</div></div>`},
 passou(v,h){const d=v.d;return`<div class="mind${houve(v,h)?' com':''}"><div class="feito"><h1>Fase <strong>${d.fase}</strong> completa</h1>${d.premio?`<p>${PREMIO[d.premio]}</p>`:''}${estado(v,h)}</div>${houve(v,h)}
  <div class="pe">${h.telao||h.assiste?`<p>A próxima é a fase ${d.fase+1}.</p>`:h.botao(`Ir para a fase ${d.fase+1}`,'proxima',{k:d.k})}</div></div>`},
 fim(v,h){const d=v.d,e=d.ev,ultima=e.o==='carta'?`${quem(v,h,e.j)} baixou a última carta, o ${e.n}.`:e.o==='erro'?`${quem(v,h,e.j)} baixou o ${e.n} antes da hora e custou uma vida, mas deu.`:e.o==='estrela'?'Uma estrela levou as últimas cartas.':'';return`<div class="mind acabou-m ${d.venceu?'luz':'breu'}"><div class="pilha-m final"><span>${d.venceu?'Fases completas':'Vocês chegaram à fase'}</span><strong>${d.fase}</strong><span>de ${d.fases}</span></div>
  <div class="houve"><h1>${d.venceu?'Vocês conseguiram, sem combinar nada':'As vidas acabaram'}</h1>${d.venceu?ultima&&`<p>${ultima}</p>`:houve(v,h)}${d.venceu?`<p>Sobraram ${h.plural(d.vidas,'vida','vidas')} e ${h.plural(d.estrelas,'estrela','estrelas')}.</p>`:''}</div></div>`},
 liga(v,h,app){
  const chave=v.cod+v.d.k,[,tela,topo]=antes.split('|'),mudou=antes&&!antes.startsWith(chave+'|');
  if(mudou){
   // Do fim da contagem para o jogo não trava: todos estão esperando esse instante.
   if(!(tela==='contagem'&&v.tela==='jogo'))livre=Math.max(performance.now()+TRAVA,meu+DUPLO);
   if(v.eu!=null&&!h.telao&&navigator.userActivation?.hasBeenActive!==false){if(v.d.ev.o==='erro'&&v.tela!=='passou'&&tela==='jogo')navigator.vibrate?.([120,80,120]);else if(topo!==String(v.d.topo)&&v.d.topo)navigator.vibrate?.(40)}}
  antes=[chave,v.tela,v.d.topo].join('|');
  const falta=livre-performance.now(),m=app.querySelector('.mind');clearTimeout(solta);if(falta>0&&m){m.classList.add('trava');solta=setTimeout(()=>m.classList.remove('trava'),falta)}
  clearInterval(rel);const c=app.querySelector('#conta');if(c){const f=()=>{c.textContent=Math.min(3,Math.max(1,Math.ceil((v.fimEm-h.agora())/1000)))};f();rel=setInterval(f,100)}
  const b=app.querySelector('#baixar');if(b&&!b.disabled)b.onclick=async()=>{meu=performance.now();b.disabled=true;b.classList.add('indo');
   // tela vazia: a base não descarta calada o toque atrasado, e as regras explicam o que houve com a carta.
   await h.manda('baixar',{n:+b.dataset.n,k:+b.dataset.k,tela:''});if(b.isConnected){b.disabled=false;b.classList.remove('indo')}}}
};
