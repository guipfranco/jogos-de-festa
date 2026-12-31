// Marcação pessoal (suspeitas e descartes): só neste celular, uma por partida.
let L={k:'',m:{},ab:[]},cx=null,revelou='',tampa;
function carrega(v){const k=`${v.cod}.${v.d.n}.${v.eu}`;if(L.k===k)return;L={k,m:{},ab:[]};
 try{const g=JSON.parse(localStorage.getItem('crime'));if(g?.k===k)L={...L,m:g.m,ab:g.ab}}catch{}
 Object.assign(L,{papel:false,viu:false,x:null,y:null,painel:null,op:null,sai:null,acusa:false,quem:null,ax:null,ay:null,aponta:null,na:null})}
const grava=()=>{try{localStorage.setItem('crime',JSON.stringify({k:L.k,m:L.m,ab:L.ab}))}catch{}};
const ls=(x,o,cls='',extra='')=>`<button type="button" class="${cls}" data-l='${JSON.stringify(o)}' ${extra}>${x}</button>`;
const nome=(v,h,id)=>v.jog.some(j=>j.id===id)?h.nome(id):h.esc(v.d.nomes?.[id]??'Quem saiu');
const joga=h=>!h.telao&&!h.assiste,ordem=v=>Object.keys(v.d.cartas).map(Number).sort((a,b)=>(a===v.eu)-(b===v.eu)||a-b);
const E=(o,h)=>`<b>${h.esc(o.arma)}</b> e <b>${h.esc(o.vest)}</b>`;

// Papel secreto: mesmas linhas e mesmo tamanho para todos.
const PAPEL={investiga:['Você investiga','Descubra a arma e o vestígio.'],culpa:['Foi você','Disfarce e desvie a conversa.'],cumplice:['Você é cúmplice','Proteja quem cometeu o crime.'],testemunha:['Você é testemunha','Ajude sem se entregar.'],perito:['Você é o perito','Não fale nem faça gestos.']};
function papel(v,h){const e=v.d.eu,s=e.sol;if(L.papel!==v.tela)return ls('<b>Seu papel</b><small>Toque para ver, sem ninguém olhando</small>',{f:'papel'},'papel','aria-expanded="false"');
 const quem=e.papel==='perito'&&s?`Foi ${nome(v,h,s.quem)}.`:e.culpa?`Foi ${nome(v,h,e.culpa)}.`:e.cumplice?`Cúmplice: ${nome(v,h,e.cumplice)}.`:e.dupla?`Suspeite de ${e.dupla.map(h.esc).join(' e ')}.`:e.papel==='culpa'?'Você age por conta própria.':'Desconfie de todo mundo.';
 const sol=s?`${h.esc(s.arma)} + ${h.esc(s.vest)}`:e.papel==='testemunha'?'Você não sabe a solução.':['culpa','cumplice','perito'].includes(e.papel)?e.papel==='culpa'?'A solução é a sua escolha.':'A solução aparece depois.':'Você não sabe a solução.';
 return ls(`<b>${PAPEL[e.papel][0]}</b><span>${PAPEL[e.papel][1]}</span><span>${quem}</span><strong>${sol}</strong><small>Toque para esconder</small>`,{f:'papel'},'papel aberto','aria-expanded="true"')}

// Pistas marcadas, sempre à mão: gruda no topo; o toque abre o painel inteiro.
function faixa(v,h){const d=v.d;return`<div class="faixa">${d.pis.map(p=>ls(`<small>${h.esc(p.t)}</small><b>${p.m==null?'…':h.esc(p.o[p.m])}</b>`,{f:'ver',k:p.k},(p.m==null?'vazia':'')+(p.k===d.ult?' nova':''),`aria-expanded="${L.ver===p.k}"`)).join('')}${(p=>p?`<div class="inteiro"><b>${h.esc(p.t)}</b><ul>${p.o.map((o,i)=>`<li class="${i===p.m?'sim':''}">${h.esc(o)}</li>`).join('')}</ul></div>`:'')(d.pis.find(p=>p.k===L.ver))}</div>${d.saiu.length?`<p class="sub">Retirada: ${d.saiu.map(p=>`<s>${h.esc(p.t)}${p.m==null?'':': '+h.esc(p.o[p.m])}</s>`).join(', ')}</p>`:''}`}

const EST=['','suspeita','descartada'];
function cartas(v,h,id,f){const c=v.d.cartas[id];return`<div class="duas">${[['a','Armas'],['v','Vestígios']].map(([t,r])=>`<div class="col ${t}"><small>${r}</small>${c[t].map((x,i)=>f(x,t,i,id)).join('')}</div>`).join('')}</div>`}
function pessoas(v,h){const d=v.d,l=ordem(v),todas=l.every(i=>L.ab.includes(i));
 return`<div class="tit"><h2>Cartas de cada um</h2>${ls(todas?'Fechar todas':'Abrir todas',{f:'todas'},'link')}</div><p class="sub">Toque numa carta: suspeita, descartada, normal. Só você vê.</p>
 <div class="gentes">${l.map(id=>{const ab=L.ab.includes(id),c=d.cartas[id],k=(t,i)=>L.m[id+t+i]??0,todasK=['a','v'].flatMap(t=>c[t].map((x,i)=>[x,k(t,i)])),sus=todasK.filter(x=>x[1]===1).map(x=>h.esc(x[0])),fora=todasK.every(x=>x[1]===2);
  return`<section class="${fora?'fora':''}" style="--p:${h.cor(id)}">${ls(`<span><b>${nome(v,h,id)}${id===v.eu?' (você)':''}</b>${sus.length&&!ab?`<small>${sus.join(', ')}</small>`:''}</span>${d.usou.includes(id)?'<small>sem tentativa</small>':''}<i></i>`,{f:'pessoa',id},'cab',`aria-expanded="${ab}"`)}
  ${ab?cartas(v,h,id,(x,t,i)=>ls(h.esc(x),{f:'carta',k:id+t+i},'k '+EST[k(t,i)],`aria-label="${h.esc(x)}${k(t,i)?', '+EST[k(t,i)]:''}"`))+ls(fora?'Limpar marcas':'Descartar tudo desta pessoa',{f:'risca',id,v:fora?0:2},'link'):''}</section>`}).join('')}</div>`}

function acusacoes(v,h,de=0,ate=99){const l=[...v.d.acus].reverse().slice(de,ate);return l.length?`<ul class="acus">${l.map(a=>`<li><span>${nome(v,h,a.de)} acusou ${nome(v,h,a.em)}: ${E(a,h)}</span><strong class="${a.certo?'certo':'errado'}">${a.certo?'Certo':'Errado'}</strong></li>`).join('')}</ul>`:''}
const aviso=(v,h)=>v.d.assumiu?`<p class="nota">O perito saiu. ${v.d.assumiu===v.eu?'Agora é você: não fale mais.':`Agora é ${nome(v,h,v.d.assumiu)}, que não pode mais falar.`}</p>`:'';

// Acusar: pessoa, depois uma arma e um vestígio dela, e só então confirma.
function acusar(v,h){const d=v.d,q=d.cartas[L.quem]&&L.quem!==v.eu?L.quem:null,ok=q&&L.ax!=null&&L.ay!=null;
 return`<h1>Quem foi?</h1><p>Você só tem uma tentativa no jogo inteiro.${v.tela==='final'?' É agora ou nunca.':''}</p>${faixa(v,h)}<div class="fichas">${ordem(v).filter(i=>i!==v.eu).map(id=>ls(nome(v,h,id),{f:'quem',id},'',`aria-pressed="${q===id}"`)).join('')}</div>
 ${q?cartas(v,h,q,(x,t,i)=>ls(h.esc(x),{f:'item',t,i},'k '+EST[L.m[q+t+i]??0],`aria-pressed="${(t==='a'?L.ax:L.ay)===i}"`)):''}
 <div class="pe fixo dois">${ok?h.botao(`Acusar ${nome(v,h,q)}`,'acusar',{quem:q,x:L.ax,y:L.ay}):`<button class="go" disabled>${q?'Falta escolher':'Escolha uma pessoa'}</button>`}${ls('Voltar',{f:'acusa'})}</div>`}

const opcoes=(p,h,sel)=>`<div class="ops">${p.o.map((o,i)=>ls(h.esc(o),{f:'op',i},'',`aria-pressed="${sel===i}"`)).join('')}</div>`;
function marcador(v,h){const l=v.d.pis.filter(p=>p.m==null);if(!l.length)return'';const at=l.find(p=>p.k===L.painel);
 return`<div class="paineis">${l.map(p=>`<section>${ls(`<b>${h.esc(p.t)}</b><i></i>`,{f:'painel',k:p.k},'cab',`aria-expanded="${p===at}"`)}${p===at?opcoes(p,h,L.op)+(L.op!=null?h.botao('Mostrar para a mesa','marcar',{k:p.k,o:L.op}):'<button class="go" disabled>Escolha a que mais ajuda</button>'):''}</section>`).join('')}</div>`}

const rod=v=>v.tela==='final'?'Fim da última rodada':v.d.rod>=v.d.de?'Última rodada':`Rodada ${v.d.rod} de ${v.d.de}`;
function telaoMesa(v,h,t){const d=v.d,l=ordem(v),u=d.acus.at(-1);
 return`<div class="quadro${l.length>8?' cheio':''}"><div class="linha"><h1>${t}</h1><p>${rod(v)}. Perito: ${nome(v,h,d.perito)}</p></div>
 <div class="tpis">${d.pis.map(p=>`<section class="${p.k===d.ult?'nova':''}"><b>${h.esc(p.t)}</b><ul>${(l.length>8?(p.m==null?['…']:[p.o[p.m]]):p.o).map((o,i)=>`<li class="${p.m!=null&&(l.length>8||p.m===i)?'sim':p.m!=null?'nao':''}">${h.esc(o)}</li>`).join('')}</ul></section>`).join('')}</div>
 ${v.tela==='final'?`<p class="ultima">Falta responder: ${faltaFinal(v).map(h.nome).join(', ')}.</p>`:''}${u?`<p class="ultima">${nome(v,h,u.de)} acusou ${nome(v,h,u.em)}: ${E(u,h)}. <strong class="${u.certo?'certo':'errado'}">${u.certo?'Certo':'Errado'}</strong></p>`:''}
 <div class="tgente ${l.length<=4?'pilhada':''}" style="--col:${l.length<=4?l.length:l.length<=6?3:4};--lin:${l.length<=4?1:l.length<=8?2:3};--n:${v.cfg.cartas}">${l.map(id=>`<section style="--p:${h.cor(id)}"><b class="q">${nome(v,h,id)}${d.usou.includes(id)?' <small>sem tentativa</small>':''}</b>${cartas(v,h,id,x=>`<span class="k${x.length>13?' longa':''}">${h.esc(x)}</span>`)}</section>`).join('')}</div></div>`}

const faltaFinal=v=>ordem(v).filter(i=>!v.d.usou.includes(i)&&!v.d.desistiu.includes(i));
function mesa(v,h){const d=v.d,ultima=v.tela==='final',per=d.perito===v.eu&&!h.assiste,q=nome(v,h,d.perito),falta=d.pis.filter(p=>p.m==null).length,troca=v.tela==='troca',conv=v.tela==='conversa';
 const t=ultima?'Última chance: acusem ou desistam':conv?'Conversem sobre as pistas':troca?`${q} vai trocar uma pista`:`${q} está marcando as pistas`;
 if(h.telao)return telaoMesa(v,h,t);
 const pode=joga(h)&&!per&&!d.usou.includes(v.eu)&&!d.desistiu.includes(v.eu)&&d.pis.some(p=>p.m!=null);
 if(L.acusa&&pode)return acusar(v,h);
 const eu=per?(troca?'Troque uma pista':conv||ultima?'Escute sem falar':'Marque as pistas'):ultima?(pode?'Última chance: acuse ou desista':'Última chance da mesa'):t;
 let x=`<p class="sub">${rod(v)}</p><h1>${eu}</h1>${per?`<p>${troca?'Marque o painel novo e escolha qual sai.':conv||ultima?'Nem gesto, nem careta.':'Uma de cada vez. Você não pode falar.'}</p>`:conv&&d.rod>=d.de?'<p>Depois desta conversa, cada um acusa ou desiste.</p>':ultima?'<p>Se ninguém acertar, o crime vence.</p>':''}${ultima?`<p class="sub">Falta responder:</p>${h.gente(faltaFinal(v),[])}`:''}${aviso(v,h)}${acusacoes(v,h,0,1)}`;
 if(joga(h))x+=papel(v,h);
 if(per&&troca)x+=`<div class="paineis"><section><h2>${h.esc(d.novo.t)}</h2>${opcoes(d.novo,h,L.op)}</section><section><h2>Qual sai?</h2><div class="ops">${d.pis.filter(p=>!p.fixo).map(p=>ls(`<span>${h.esc(p.t)}<small>${p.m==null?'sem marca':h.esc(p.o[p.m])}</small></span>`,{f:'sai',k:p.k},'',`aria-pressed="${L.sai===p.k}"`)).join('')}</div></section>${L.op!=null&&L.sai!=null?h.botao('Trocar e mostrar','trocar',{o:L.op,sai:L.sai}):'<button class="go" disabled>Trocar e mostrar</button>'}</div>`;
 else if(per&&falta)x+=marcador(v,h);
 x+=faixa(v,h)+acusacoes(v,h,1)+pessoas(v,h);
 if(!joga(h)||per)return x;
 const ja=d.pronto.includes(v.eu),ult=d.rod>=d.de;
 return x+`<div class="pe fixo ${conv||ultima&&pode?'dois':''}">${pode?ls('Acusar',{f:'acusa'},conv||ultima?'go':''):d.usou.includes(v.eu)?'<p>Você já usou sua tentativa.</p>':d.desistiu.includes(v.eu)?'<p>Você desistiu. Esperando os outros.</p>':'<p>Acusar abre com a primeira pista.</p>'}${ultima&&pode?h.botao('Desisto','desistir',{},''):''}${conv?h.botao(`${ja?'Esperando':ult?'Chega':'Seguir'} ${d.pronto.length}/${d.basta}`,'pronto',{},'',`${ja?'disabled':''} aria-label="${ult?'Acabar a conversa e ir para a última chance':'Ir para a próxima rodada'}: ${d.pronto.length} de ${d.basta}"`):''}</div>`}

const PORQUE={acertou:'A mesa acertou a pessoa, a arma e o vestígio.',errou:'A mesa acertou, e a testemunha não foi descoberta.',calou:'A mesa acertou, e ninguém apontou a testemunha.',testemunha:'A mesa acertou, mas a testemunha foi descoberta.',rodadas:'As rodadas acabaram sem solução.',tentativas:'Acabaram as tentativas de quem investigava.',fugiu:'A pessoa culpada saiu da sala.'};
const VEZ=['culpa','cumplice','testemunha','perito','investiga'];
const ROT={perito:'perito',culpa:'cometeu o crime',cumplice:'cúmplice',testemunha:'testemunha',investiga:'investigação'};
const T={
 perito:(v,h)=>`<h1>Quem vai ser o perito?</h1><p>O perito conhece a solução, mas não pode falar: só marca pistas.</p>${v.d.foram.length?`<p class="sub">Já foram: ${v.d.foram.filter(i=>h.J(i)).map(h.nome).join(', ')}.</p>`:''}${joga(h)?`<div class="pe">${h.botao('Eu quero ser o perito','souPerito')}${h.botao('Sortear','sortear',{},'')}</div>`:h.telao?h.gente(v.jog.filter(j=>!j.fora).map(j=>j.id)):''}`,
 papeis:(v,h)=>{const d=v.d,per=d.perito===v.eu,meu=d.eu?.esc,todos=ordem(v),falta=todos.filter(i=>!d.escolheu.includes(i));
  const f=`<p class="sub">Falta escolher:</p>${h.gente(falta,[])}`;
  if(!joga(h))return`<h1>Cada um olha o papel e escolhe em segredo</h1><p>Perito: ${nome(v,h,d.perito)}</p>${f}`;
  if(per)return`<h1>Você é o perito</h1><p>A partir de agora, não fale. Espere todos escolherem.</p>${papel(v,h)}${f}`;
  if(meu)return`<h1>Escolha guardada</h1><p>${nome(v,h,d.perito)} é o perito.</p>${papel(v,h)}${f}`;
  const ok=L.viu&&L.x!=null&&L.y!=null;
  return`<h1>Veja seu papel e escolha</h1><p>Uma arma e um vestígio seus. Todos escolhem, mas só vale a escolha de quem cometeu o crime.</p>${papel(v,h)}${cartas(v,h,v.eu,(x,t,i)=>ls(h.esc(x),{f:'meu',t,i},'k',`aria-pressed="${(t==='a'?L.x:L.y)===i}"`))}<div class="pe fixo">${ok?h.botao('Guardar escolha','guardar',{x:L.x,y:L.y}):`<button class="go" disabled>${L.viu?'Escolha uma de cada':'Veja seu papel primeiro'}</button>`}</div>`},
 pistas:mesa,troca:mesa,conversa:mesa,final:mesa,
 testemunha:(v,h)=>{const d=v.d,eu=joga(h)&&d.aponta===v.eu,a=d.acus.at(-1),q=nome(v,h,d.aponta),al=d.alvos.includes(L.aponta)?L.aponta:null;
  return`<h1>${eu?'Quem é a testemunha?':`${q} procura a testemunha`}</h1><p>A mesa acertou: ${E(d.sol,h)}${d.culpa?`, com ${nome(v,h,d.culpa)}`:''}.</p><p>${eu?'Acerte e o crime compensa.':`Se ${q} acertar, o crime compensa. Não entreguem nada.`}${d.cumplice&&d.culpa?` ${nome(v,h,d.cumplice)} é cúmplice e pode ajudar.`:''}</p>
  ${eu?`<div class="ops">${d.alvos.map(id=>ls(nome(v,h,id),{f:'aponta',id},'',`aria-pressed="${al===id}"`)).join('')}</div><div class="pe">${al?h.botao(`É ${nome(v,h,al)}`,'apontar',{quem:al}):'<button class="go" disabled>Escolha uma pessoa</button>'}</div>`:h.gente(d.alvos)}`},
 fim:(v,h)=>{const d=v.d;
  return`<h1>${d.vence===0?'A mesa desvendou o caso':d.vence===1?'O crime compensou':'Caso encerrado sem vencedor'}</h1><p>${PORQUE[d.porque]}</p>
  <div class="solucao" style="--p:${h.cor(d.culpa)}"><p>Quem foi?</p><b class="quem depois">Foi ${nome(v,h,d.culpa)}</b><div class="duas depois"><span class="a"><b class="k">${h.esc(d.sol.arma)}</b></span><span class="v"><b class="k">${h.esc(d.sol.vest)}</b></span></div></div>
  <ul class="papeis depois">${Object.entries(d.papeis).sort((a,b)=>VEZ.indexOf(a[1])-VEZ.indexOf(b[1])).map(([id,p])=>`<li style="--p:${h.cor(+id)}"><b>${nome(v,h,+id)}</b><span>${ROT[p]}${d.alvo===+id?', apontada no fim':''}</span></li>`).join('')}</ul>
  <p class="sub">Nesta sala: mesa ${d.vit[0]}, crime ${d.vit[1]}.</p>${h.telao?'':faixa(v,h)+acusacoes(v,h)}`},
};
const AGE={
 papel(v){L.papel=L.papel===v.tela?false:v.tela;L.viu=true},meu:o=>{L.papel=false;L[o.t==='a'?'x':'y']=o.i},ver:o=>{L.ver=L.ver===o.k?null:o.k},
 pessoa:o=>{L.ab=L.ab.includes(o.id)?L.ab.filter(x=>x!==o.id):[...L.ab,o.id]},todas(v){const l=ordem(v);L.ab=l.every(i=>L.ab.includes(i))?[]:l},
 carta:o=>{L.m[o.k]=((L.m[o.k]??0)+1)%3},risca(v,o){for(const t of['a','v'])v.d.cartas[o.id][t].forEach((x,i)=>L.m[o.id+t+i]=o.v)},
 acusa(){L.acusa=!L.acusa;scrollTo(0,0)},quem:o=>{if(L.quem!==o.id)L.ax=L.ay=null;L.quem=o.id},item:o=>{L[o.t==='a'?'ax':'ay']=o.i},
 painel:o=>{L.painel=L.painel===o.k?null:o.k;L.op=null},op:o=>{L.op=o.i},sai:o=>{L.sai=o.k},aponta:o=>{L.aponta=o.id},
};
// Toque que só muda este celular: redesenha o miolo, sem falar com a sala.
const COM_V=['todas','risca','papel'];
const envolve=f=>(v,h)=>{if(v.d.n!=null)carrega(v);return`<div class="crime" id="crime">${f(v,h)}</div>`};
const telas=Object.fromEntries(Object.entries(T).map(([k,f])=>[k,envolve(f)]));
function liga(v,h,app,mudou){cx=[v,h];
 if(mudou){L.op=L.painel=L.sai=L.ver=null;if(L.acusa&&!['pistas','troca','conversa','final'].includes(v.tela))L.acusa=false}
 // Acusação nova: aviso no alto, mesmo para quem está com a lista rolada. No fim não: entregaria o nome antes do segundo tempo.
 const a=v.d.acus??[],u=a.at(-1);if(L.na!=null&&a.length>L.na&&!h.telao&&v.tela!=='fim'){const q=i=>h.J(i)?.nome??'Quem saiu';h.aviso(`${q(u.de)} acusou ${q(u.em)}: ${u.certo?'certo':'errado'}.`);if(u.de===v.eu)scrollTo(0,0)}L.na=a.length;
 const c=app.querySelector('#crime');if(!c)return;
 // A revelação do fim passa uma vez só: redesenho ou toque não a repetem.
 if(v.tela==='fim'){const k=v.cod+v.d.n;if(revelou===k)c.classList.add('parado');revelou=k}
 c.onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const[v,h]=cx,o=JSON.parse(b.dataset.l),k=b.dataset.l;COM_V.includes(o.f)?AGE[o.f](v,o):AGE[o.f](o);grava();
  c.classList.add('parado');c.innerHTML=T[v.tela](v,h);
  // O papel aberto se fecha sozinho: quem esquece o celular na mesa não se entrega.
  if(o.f==='papel'){clearTimeout(tampa);if(L.papel)tampa=setTimeout(()=>{const[v,h]=cx,c=document.querySelector('#crime');if(!c||!L.papel||!T[v.tela])return;L.papel=false;c.innerHTML=T[v.tela](v,h)},8000)}[...c.querySelectorAll('[data-l]')].find(x=>x.dataset.l===k)?.focus({preventScroll:true})}}
export default{...telas,liga};
