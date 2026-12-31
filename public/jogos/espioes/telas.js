const TIME=['Listras','Bolinhas'],TIPO=['l','b','n','x'],QUE=['das Listras','das Bolinhas','neutra','a armadilha'];
// A largura de cada palavra, em "em", para a letra encolher só o preciso (ver .p no estilo.css). A fonte tem de ser a mesma de lá.
const FONTE='"Roboto Condensed","sans-serif-condensed","Avenir Next Condensed","Arial Narrow",system-ui,"Segoe UI",sans-serif',larg={};
let c2;const mede=p=>{if(!larg[p]){c2??=document.createElement('canvas').getContext('2d');c2.font='700 100px '+FONTE;larg[p]=Math.max(.5,c2.measureText(p).width/100).toFixed(2)}return larg[p]};
const am=t=>`<i class="am ${TIPO[t]}" aria-hidden="true"></i>`;
const num=n=>n===null?'sem limite':n;
const dica=(x,h)=>`${x.p===null?'falada':h.esc(x.p)} <b>${num(x.n)}</b>`;

function placar(d,rot,falta=true){return`<div class="placar">${[0,1].map(t=>`<div class="${TIPO[t]}${d.de===t&&d.vence==null?' vez':''}">${am(t)}<span>${TIME[t]}<em>${[d.meu===t?'seu time':'',falta?rot[t]===1?'falta':'faltam':''].filter(Boolean).join(', ')}</em></span><b>${rot[t]}</b></div>`).join('')}</div>`}
function mesa(v,h,mapa){const d=v.d,toca=d.papel==='toca'&&!h.telao,por={};for(const[id,i]of Object.entries(d.marcas))(por[i]??=[]).push(+id);
 return`<div class="mesa m${d.pal.length}">${d.pal.map((p,i)=>{const a=d.aberta[i],m=mapa?.[i],q=por[i]??[],eu=q.includes(v.eu),x=`<span class="p" style="--w:${mede(p)}">${h.esc(p)}</span>${q.length?`<span class="quem">${q.slice(0,3).map(id=>`<i style="background:${h.cor(id)}">${h.nome(id).slice(0,2)}</i>`).join('')}${q.length>3?`<i>+${q.length-3}</i>`:''}</span>`:''}`,cls=`c ${a!=null?'ab '+TIPO[a]:m!=null?'mp '+TIPO[m]:''}${eu?' eu':''}`;
  return toca&&a==null?h.botao(x,'marca',{i},cls,`aria-pressed="${eu}"`):`<div class="${cls}" ${a!=null||m!=null?`aria-label="${h.esc(p)}, ${QUE[a??m]}${a!=null?', aberta':''}"`:''}>${x}</div>`}).join('')}</div>`}
const legenda=(extra='')=>`<p class="leg" ${extra}>${['Listras','Bolinhas','neutra','armadilha'].map((x,t)=>`<span>${am(t)}${x}</span>`).join('')}</p>`;
function ult(v,h,mais=''){const d=v.d,u=d.ult;let t='';if(u?.o==='abriu')t=`${h.nome(u.quem)} abriu <b>${h.esc(d.pal[u.i])}</b>: ${u.tipo===2?'neutra':'é '+QUE[u.tipo]}.`;else if(u?.o==='parou')t=`${h.nome(u.quem)} parou por ali.`;else if(u?.o==='pulou')t=`${TIME[u.t]}: a vez passou.`;
 for(const id of d.assumiu)if(id!==v.eu)t+=` ${h.nome(id)} agora dá as dicas e vê o mapa.`;return t?`<p class="ult">${t}${mais}</p>`:''}
const antes=(d,h)=>{const l=[0,1].map(t=>[t,d.hist.filter(x=>x.t===t)]).filter(x=>x[1].length);return l.length?`<div class="hist">${l.map(([t,x])=>`<p>${am(t)}${x.map(y=>dica(y,h)).join(', ')}</p>`).join('')}</div>`:''};
// Fora da hora de dar a dica, o mapa fica atrás de um botão: o time está ao lado, olhando. Quem abre é a função liga, sem falar com a sala.
const verMapa=()=>`<button type="button" id="vermapa" aria-expanded="false">Ver o mapa</button>${legenda('id="legmapa" hidden')}`;
const monta=(cls,cab,meio,acao)=>`<div class="esp ${cls}"><div class="cab">${cab}</div>${meio}<div class="acao">${acao}</div></div>`;
const assumir=h=>`<div class="cartao"><h2>Agora você dá as dicas</h2><p>Você vai ver de quem é cada palavra. Não mostre a tela a ninguém.</p>${h.botao('Ver o mapa','verMapa')}</div>`;

function times(v,h){const d=v.d,meu=d.meu,jog=meu!=null&&!h.telao&&!h.assiste,dou=jog&&d.dica[meu]===v.eu,
  falta=[0,1].map(t=>d.times[t].length<2?TIME[t]+': falta gente.':d.dica[t]==null?`${TIME[t]}: falta quem dê as dicas.`:'').filter(Boolean).join(' ');
 return`<div class="esp times"><h1>${jog?`Você está nas ${TIME[meu]}`:'Escolham os times'}</h1>
 <div class="lados">${[0,1].map(t=>`<section class="${TIPO[t]}"><h2>${am(t)}${TIME[t]}</h2>${d.vit[0]+d.vit[1]?`<p class="sub">${h.plural(d.vit[t],'vitória','vitórias')}</p>`:''}<p class="da">${d.dica[t]!=null?`<b>${h.nome(d.dica[t])}</b> dá as dicas`:'Quem dá as dicas?'}</p>${h.gente(d.times[t].filter(x=>x!==d.dica[t]))}</section>`).join('')}</div>
 ${jog?`${dou||d.dica[meu]==null?h.botao(dou?'Não quero mais dar as dicas':'Eu dou as dicas','oferecer',{},''):''}${h.botao(`Ir para as ${TIME[1-meu]}`,'trocar',{},'')}`:''}
 <div class="pe">${falta?`<p>${falta}</p>`:''}${jog?h.botao('Times prontos, começar','valendo',{},'go',d.pronto?'':'disabled'):falta?'':'<p>Times prontos. Qualquer pessoa pode começar.</p>'}</div></div>`}

function telaDica(v,h){const d=v.d,dou=d.papel==='dica'&&!h.telao,sei=!h.telao&&!!d.mapa,mapa=dou?d.mapa:null,quem=d.dica[d.de];
 const cab=placar(d,d.faltam)+ult(v,h)+(d.novo&&!h.telao?'':dou?'<h1>Dê uma dica</h1>':`<h1>${h.nome(quem)} está pensando na dica</h1><p class="sub">Vez das ${TIME[d.de]}.</p>`);
 const acao=d.novo&&!h.telao?assumir(h):dou?`${legenda()}${antes(d,h)}<form data-f="dica" novalidate>
  <div class="diz"><input class="pal" id="dica-${d.rod}" name="palavra" maxlength="24" placeholder="Uma palavra" aria-label="Uma palavra" autocomplete="off" autocapitalize="none" enterkeyhint="done">
  <label class="voz"><input type="checkbox" name="voz"><span>Falar em voz alta</span></label></div>
  <fieldset><legend>Quantas palavras da grade combinam</legend><div class="nums">${[0,1,2,3,4,5,6,7,8,9,'livre'].map(n=>`<label><input type="radio" name="n" value="${n}"><span>${n==='livre'?'sem limite':n}</span></label>`).join('')}</div></fieldset>
  <button class="go">Dar a dica</button></form>`:(sei?verMapa():'')+antes(d,h);
 return monta('dica'+(dou&&!d.novo?' dou':''),cab,mesa(v,h,mapa),acao)}

function palpites(v,h){const d=v.d,sei=!h.telao&&!!d.mapa,toca=d.papel==='toca'&&!h.telao,x=d.hist.at(-1),meu=d.marcas[v.eu],por={};
 for(const[id,i]of Object.entries(d.marcas))(por[i]??=[]).push(+id);
 const r=d.restam===null?'Sem limite.':d.toques?`${d.restam===1?'Pode':'Podem'} abrir mais ${d.restam}.`:`Até ${h.plural(d.restam,'palavra','palavras')}.`;
 const cab=`${placar(d,d.faltam)}<h1 class="adica">${x.p===null?`<span>Dica falada</span>`:`<span>${h.esc(x.p)}</span>`} <b>${num(x.n)}</b></h1>${toca?ult(v,h,' '+r)||`<p>Toque e confirme. ${r}</p>`:`<p>As ${TIME[d.de]} estão escolhendo.</p>${ult(v,h)}`}`;
 const sug=Object.entries(por).map(([i,q])=>`<li><b>${h.esc(d.pal[i])}</b> ${q.map(h.nome).join(', ')}</li>`).join('');
 const acao=d.novo&&!h.telao?assumir(h):`${toca?`<div class="pe${d.toques?'':' so'}">${meu!=null?h.botao(`Confirmar ${h.esc(d.pal[meu])}`,'confirma',{i:meu}):'<button class="go" disabled>Escolha uma palavra</button>'}${d.toques?h.botao('Parar por aqui','parar',{},''):''}</div>`:''}${sug?`<ul class="sug">${sug}</ul>`:''}${sei?verMapa():''}${antes({...d,hist:d.hist.slice(0,-1)},h)}`;
 return monta('palpites',cab,mesa(v,h,null),acao)}

function fim(v,h){const d=v.d,u=d.ult,t=d.vence;
 const pq=t===null?'Ninguém abriu palavra nas últimas vezes.':u?.o==='abriu'&&u.tipo===3?`${h.nome(u.quem)} abriu a armadilha: <b>${h.esc(d.pal[u.i])}</b>.`:u?.o==='abriu'?`${h.nome(u.quem)}${d.times[t].includes(u.quem)?'':`, das ${TIME[1-t]},`} abriu a última palavra das ${TIME[t]}: <b>${h.esc(d.pal[u.i])}</b>.`:'Todas as palavras do time foram abertas.';
 return monta('fim',`<h1>${t===null?'Ninguém ganhou':`${am(t)}${TIME[t]} ganharam`}</h1><p>${pq}</p><p class="sub">Partidas ganhas nesta sala</p>${placar(d,d.vit,false)}`,mesa(v,h,d.mapa),`${legenda()}<p class="sub">Cor cheia: foi aberta. Cor clara: ficou fechada.</p>${antes(d,h)}`)}

// A base guarda o texto digitado, mas não o que está marcado; aqui guarda-se o número e "em voz alta" da vez.
let esc={rod:null},mapaAberto='',momento=null;
function mapa(v,app){const b=app.querySelector('#vermapa');if(!b)return mapaAberto='';const k=v.cod+v.d.rod+v.tela;if(mapaAberto!==k)mapaAberto='';
 const pinta=()=>{const on=mapaAberto===k;b.textContent=on?'Esconder o mapa':'Ver o mapa';b.setAttribute('aria-expanded',on);app.querySelector('#legmapa').hidden=!on;
  app.querySelectorAll('.mesa>.c').forEach((c,i)=>{if(v.d.aberta[i]!=null)return;const t=v.d.mapa[i];c.classList.toggle('mp',on);c.classList.toggle(TIPO[t],on);on?c.setAttribute('aria-label',`${v.d.pal[i]}, ${QUE[t]}`):c.removeAttribute('aria-label')})};
 b.onclick=()=>{mapaAberto=mapaAberto?'':k;pinta()};pinta()}
// A palavra aberta cresce no telão por um instante, na cor revelada. A armadilha enche a tela de todo mundo. Só o que acabou de acontecer: abrir a página não repete.
function mostra(v,h,app){const d=v.d,n=d.aberta?.filter(a=>a!=null).length??0,k=v.cod+(d.pal?.[0]??''),novo=momento?.k===k&&n>momento.n;momento={k,n};const u=d.ult;
 if(!novo||u?.o!=='abriu'||!h.telao&&u.tipo!==3||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 document.querySelector('.momento')?.remove();const e=document.createElement('div');e.className=`momento ${TIPO[u.tipo]}${h.telao?' tv':''}`;e.setAttribute('aria-hidden','true');const b=document.createElement('b'),s=document.createElement('span');b.textContent=d.pal[u.i];s.textContent=u.tipo===3?'Armadilha':u.tipo===2?'Neutra':TIME[u.tipo];e.append(b,s);document.body.append(e);setTimeout(()=>e.remove(),u.tipo===3?2200:1500)}
function liga(v,h,app){mostra(v,h,app);mapa(v,app);const f=app.querySelector('form[data-f=dica]');if(!f)return;const k=v.cod+v.d.rod+v.d.pal[0];if(esc.k!==k)esc={k};
 if(esc.n!=null)f.elements.n.value=esc.n;f.elements.voz.checked=!!esc.voz;
 f.addEventListener('change',()=>{esc.n=f.elements.n.value||null;esc.voz=f.elements.voz.checked})}
export default{times,dica:telaDica,palpites,fim,liga};
