// Cada bicho tem nome, cor e um símbolo na manta: a cor nunca é a única diferença. 5 e 6 são os bodes.
const NOME=['Trupico','Cuscuz','Bufunfa','Moleza','Fuxico','Carvão','Coalhada'],K='trupico cuscuz bufunfa moleza fuxico carvao coalhada'.split(' ');
const SIM=['<path d="M0-5.500L5.800 4.600H-5.800z"/>','<circle r="4.900"/>','<path d="M0-6L5 0 0 6-5 0z"/>','<path d="M1.500-5.500A5.500 5.500 0 1 0 5.300 2.800 4.700 4.700 0 0 1 1.500-5.500z"/>',
 '<circle cx="-2.700" cy="-2.700" r="2.900"/><circle cx="2.700" cy="-2.700" r="2.900"/><circle cx="-2.700" cy="2.700" r="2.900"/><circle cx="2.700" cy="2.700" r="2.900"/>','<path d="M-5-1.800H5V1.800H-5z"/>','<path d="M-5-1.800H5V1.800H-5z"/>'];
const sim=b=>`<svg class="sim" viewBox="-6.500 -6.500 13 13" aria-hidden="true">${SIM[b]}</svg>`;
// Costas em y=10 e cascos em y=31: quem sobe fica 21 acima, com as pernas abertas em volta da corcova. A cabeça sai para a frente e não encosta em quem está em cima.
const PATAS=[7,11.2,23.6,27.8].map(x=>`<path d="M${x} 19h3.700v9.600l.9 2.400h-4.600z"/>`).join('');
const CAMELO=`<path d="M5.500 13Q1.800 14.500 2.200 20.500" class="fio"/>${PATAS}<path d="M36.600-1.400l-2.600-2.400 4.600.4z"/><path d="M5.400 21.500C3.400 20 3.600 12.600 8.600 10.600 12 9.600 12.400 8.600 14 5.400 15.600 2.400 17 1.600 18.600 1.600S21.600 2.400 23.200 5.400C24.800 8.600 25.400 10 28 10.400 30.600 10.800 32.600 14.200 34 13.600 35.400 13 35.200 9 35.200 4.500 35.200 0 36.600-2.400 39.400-2.400 41.200-2.400 41.800-1 43 .4 44.600 1.600 45.200 2.600 45 4.200 44.800 6 43 6.400 41 6.200 39.800 6.200 39.600 7 39.600 9 39.600 16 38 20.400 33.400 21.200 31.600 21.600 30.400 23 27.600 23H8.600C7 23 6.200 22.400 5.400 21.500z"/><path d="M42.600.2C44.600 1.600 45.200 2.600 45 4.200 44.800 6 43 6.400 41.400 6.200z" class="focinho"/><circle cx="39.600" cy="1.400" r="1.300" class="olho"/><path d="M12.200 8.600Q18.600 5.400 25 8.600L26.200 22H11z" class="manta"/>`;
const BODE=`<g transform="matrix(-1 0 0 1 44 0)"><path d="M6 13L2.500 8.500" class="fio"/>${PATAS}<rect x="5" y="10" width="27" height="13" rx="4"/><path d="M34 6Q31-3 25.500-1 29.500 1 31 7z" class="chifre"/><path d="M26 11L31 5.500H36L43 12.500 40 15.500H36L31 21z"/><path d="M36 15.500L37.500 22.500 40 15.500z"/><circle cx="35" cy="9.500" r="1.200" class="olho"/></g><rect x="17.500" y="8.800" width="16" height="13.400" rx="2" class="manta"/>`;
const bicho=(b,extra='')=>`<svg class="bicho ${K[b]}" viewBox="0.500 -3.500 45 35" ${extra} role="img" aria-label="${NOME[b]}">${b<5?CAMELO:BODE}<g transform="translate(${b<5?18.6:25.5} 15.300)" class="marca">${SIM[b]}</g></svg>`;
const tom=(b,x='')=>`<span class="tom ${K[b]}">${sim(b)}${NOME[b]}${x}</span>`;
const sinal=n=>(n>0?'+':n<0?'−':'')+Math.abs(n),lista=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l.at(-1),moedas=n=>n===1?'1 moeda':n+' moedas';
const PREMIO=[8,5,3,2,1];

// O que a pessoa está montando antes de confirmar. Zera quando a corrida anda.
let E={},chave='',ult=null,antes=null;
// O resultado do dado vira título por 2 s; o título normal guarda o lugar por baixo, e nada pula na tela. Página recém-aberta não repete o que já passou.
let feito=null,ate=0,relogio;
const fato=(v,u,normal)=>{const k=u?.o==='rolou'?v.cod+'-'+v.d.k:'';if(k!==feito){ate=feito!==null&&k?performance.now()+2000:0;feito=k}
 return k&&ate?`<div class="fato${performance.now()<ate?' novo':''}"><h1 class="saiu"><span class="dado ${K[u.b]} foi" aria-hidden="true">${sim(u.b)}${u.n}</span>${NOME[u.b]} ${u.b>4?'voltou':'andou'} ${u.n}</h1>${normal}</div>`:normal};

const curto=(h,id)=>h.esc((h.J(id)?.nome??'').split(' ')[0]);
function pista(v,h,escolhe){const d=v.d,u=d.reg.at(-1),mexeu=u?.o==='rolou'?[u.b,...u.leva]:[];
 // A paisagem é uma só por fila: cada casa mostra o seu pedaço (--x). Da casa 9 em diante, já é tarde.
 const casa=(c,col=(c-1)%8,area='')=>{const p=d.placas.find(x=>x.casa===c),l=d.pista[c],pode=escolhe&&d.livres.includes(c),eu=escolhe&&E.casa===c,
  x=l.length?`<span class="monte">${l.map(b=>bicho(b,`data-b="${b}"${mexeu.includes(b)?' data-foi':''}`)).join('')}</span>`:p&&!(escolhe&&p.j===v.eu&&E.casa)?`<span class="placa ${p.lado>0?'mais':'menos'}" style="--p:${h.cor(p.j)}" aria-label="Placa de ${h.nome(p.j)}: ${p.lado>0?'avança':'volta'} uma casa"><b>${sinal(p.lado)}</b><small>${curto(h,p.j)}</small></span>`:eu?`<span class="placa ${E.lado>0?'mais':'menos'}" style="--p:${h.cor(v.eu)}"><b>${sinal(E.lado)}</b><small>sua</small></span>`:'';
  const onde=`style="${area}--x:${col}"`,tarde=c>8?' tarde':'';return pode?`<button type="button" ${onde} class="casa${tarde}" data-x="casa" data-v="${c}" aria-pressed="${eu}" aria-label="Casa ${c}">${x}<i>${c}</i></button>`:`<div ${onde} class="casa${tarde}${c===16?' meta':''}">${x}<i>${c===17?'Fim':c||'Fora'}</i></div>`};
 // No telão, quem cruzou a chegada ou saiu pela largada ganha uma coluna a mais; no celular, uma faixa.
 if(h.telao){const l=[...(d.pista[0].length?[0]:[]),...Array.from({length:16},(_,i)=>i+1),...(d.pista[17].length?[17]:[])];
  // Até 4 pessoas sobra altura na TV: duas filas de oito, com bichos maiores. Com mais gente, a lista ocupa o espaço e uma fila só rende mais.
  // A altura de cada fila segue a maior pilha dela, e o tamanho do bicho sai do que sobra.
  const tr=d.pista[0].length?1:0,fim=d.pista[17].length?1:0,alto=(a,b)=>Math.max(d.placas.some(p=>p.casa>=a&&p.casa<b)?1.2:.8,.8+.47*(Math.max(1,...d.pista.slice(a,b).map(x=>x.length))-1)),a1=alto(tr?0:1,9),a2=alto(9,fim?18:17);
  if(d.ordem.length>4)return`<div class="palco uma"><div class="pista" style="--q:${l.length};--a:${Math.max(a1,a2).toFixed(2)}">${l.map((c,i)=>casa(c,i)).join('')}</div></div>`;
  return`<div class="palco"><div class="pista" style="--q:${8+tr+fim};--a:${a1.toFixed(2)};--b:${a2.toFixed(2)}">${l.map(c=>{const col=c===0?0:c===17?8+tr:(c-1)%8+tr;return casa(c,col,`grid-area:${c>8?2:1}/${col+1};`)}).join('')}</div></div>`}
 const fora=(c,t)=>d.pista[c].length?`<div class="fora ${c?'':'tras'}"><b>${t}</b><span class="monte">${d.pista[c].map(b=>bicho(b,`data-b="${b}" data-foi`)).join('')}</span></div>`:'';
 return`${fora(17,'Cruzou a chegada')}<div class="pista${escolhe?' escolhe':''}">${Array.from({length:16},(_,i)=>casa(i+1)).join('')}</div>${fora(0,'Saiu pela largada, na contramão')}`}

function dados(d){const x=[0,1,2,3,4,...(d.bodes?[5]:[])],falta=d.porEtapa-d.dados.length;
 return`<div class="dados"><span class="ds">${x.map(b=>{const r=d.dados.find(y=>b===5?y.b>4:y.b===b),c=r?r.b:b;return`<span class="dado ${r?K[c]+' foi':b===5?'bodes':K[b]}" aria-label="${b===5?'Bodes':NOME[b]}: ${r?'saiu '+r.n:'falta'}">${r?sim(c)+r.n:b===5?'B':sim(b)}</span>`}).join('')}</span><span>${falta?`Etapa ${d.etapa}: ${falta===1?'falta 1 dado':`faltam ${falta} dados`}`:`Etapa ${d.etapa}`}</span></div>`}

function lance(u,v,h){const eu=!h.telao&&v.eu,q=u.o==='saiu'?h.esc(u.nome):u.j===eu?'Você':h.nome(u.j);
 if(u.o==='saiu')return`${q} saiu do jogo.`;
 if(u.o==='etapa')return`${q} apostou em ${tom(u.b)} nesta etapa, valendo ${u.v}.`;
 if(u.o==='corrida')return`${q} apostou em segredo em quem ${u.em==='vence'?'vence a corrida':'fica em último'}.`;
 if(u.o==='placa')return`${q} pôs a placa ${sinal(u.lado)} na casa ${u.casa}.`;
 const troca=u.dado!==u.b?` Era a vez de ${NOME[u.dado]}, mas o outro bode ${u.leva.some(b=>b<5)?'está carregando camelo':'está em cima dele'}.`:'';
 return`${q} rolou${u.auto?' (automático)':''}: ${tom(u.b)} ${u.b>4?'voltou':'andou'} ${u.n}${u.leva.length?` e levou ${lista(u.leva.map(b=>NOME[b]))}`:''}.${troca}${u.placa?` Placa de ${u.placa.j===eu?'você':h.nome(u.placa.j)}: ${u.placa.lado>0?'mais uma casa':'uma casa para trás, por baixo'}, e 1 moeda para ${u.placa.j===eu?'você':'quem pôs'}.`:''}`}

const bil=(b,x)=>`<span class="bil ${K[b]}" aria-label="${NOME[b]}, ${x}">${sim(b)}<b>${x}</b></span>`;
const naCorrida=(d,id)=>d.final.vence.filter(x=>x===id).length+d.final.perde.filter(x=>x===id).length;
function gente(v,h){const d=v.d,i=d.ordem.indexOf(d.vez),roda=[...d.ordem.slice(i),...d.ordem.slice(0,i)];
 return`<section class="povo"><h2>Na ordem de jogar</h2><ul>${roda.map(id=>{const c=naCorrida(d,id);return`<li style="--p:${h.cor(id)}"><span class="quem">${id===v.eu&&!h.telao?'Você':h.nome(id)}</span><span class="tem">${d.bil[id].map(([b,x])=>bil(b,x)).join('')}${c?`<small>${c} na corrida</small>`:''}</span><b class="din">${h.J(id)?.pontos??0}</b></li>`}).join('')}</ul></section>`}
function minhas(v,h){const d=v.d,m=d.minhas,b=d.bil[v.eu]??[],pl=d.placas.find(p=>p.j===v.eu),nada=!b.length&&!m.vence.length&&!m.perde.length&&!pl;
 return`<section class="suas"><h2>Você tem ${moedas(h.J(v.eu).pontos)}</h2>${nada?'<p class="sub">Nenhuma aposta ainda.</p>':`<dl>${b.length?`<dt>Nesta etapa</dt><dd>${b.map(([x,n])=>bil(x,n)).join('')}</dd>`:''}${m.vence.length?`<dt>Vence a corrida</dt><dd>${m.vence.map(x=>tom(x)).join('')}</dd>`:''}${m.perde.length?`<dt>Fica em último</dt><dd>${m.perde.map(x=>tom(x)).join('')}</dd>`:''}${pl?`<dt>Sua placa</dt><dd>${sinal(pl.lado)} na casa ${pl.casa}</dd>`:''}</dl>`}</section>`}

// Os cinco camelos, do primeiro ao último de agora, com o que cada um paga.
function mercado(v,toca,h){const d=v.d;if(h?.telao)return`<div class="precos">${d.lugar.map((b,i)=>{const n=d.fichas[b][0];return`<div class="${n?'':'sem'}"><small>${i+1}º</small>${tom(b)}<b>${n?'paga '+n:'acabou'}</b></div>`}).join('')}</div>`;return`<div class="cinco">${d.lugar.map((b,i)=>{const n=d.fichas[b][0],x=`<small>${i+1}º</small>${bicho(b)}<span>${NOME[b]}</span><b>${n?'paga '+n:'acabou'}</b>`;
 return toca?`<button type="button" class="${K[b]}" data-x="etapa" data-v="${b}" aria-pressed="${E.op==='etapa'&&E.b===b}" ${n?'':'disabled'}>${x}</button>`:`<div class="${K[b]}${n?'':' sem'}">${x}</div>`}).join('')}</div>`}
const volta='<button type="button" class="link" data-x="volta">Voltar</button>';
function painel(v,h){const d=v.d,k=d.k;
 if(E.op==='corrida'){const usou=[...d.minhas.vence,...d.minhas.perde],ja=E.em?d.final[E.em].length:0,min=PREMIO[Math.min(ja,4)];
  return`<div class="painel"><h2>Aposta na corrida toda</h2><div class="seg"><button type="button" data-x="em" data-v="vence" aria-pressed="${E.em==='vence'}">Vence a corrida</button><button type="button" data-x="em" data-v="perde" aria-pressed="${E.em==='perde'}">Fica em último</button></div>
   <div class="cinco">${d.lugar.map((b,i)=>`<button type="button" class="${K[b]}" data-x="b" data-v="${b}" aria-pressed="${E.b===b}" ${usou.includes(b)?'disabled':''}><small>${i+1}º</small>${bicho(b)}<span>${NOME[b]}</span>${usou.includes(b)?'<b>já foi</b>':''}</button>`).join('')}</div>
   <p>${min===8?'Se acertar: <b>+8</b>':`Se acertar: de <b>+${min}</b> a <b>+8</b>`}. Se errar: <b>−1</b>. Quem acerta antes ganha mais. Ninguém vê em qual camelo.</p>
   ${E.b!==undefined?h.botao(`Apostar que ${NOME[E.b]} ${E.em==='vence'?'vence':'fica em último'}`,'corrida',{k,b:E.b,em:E.em}):'<button class="go" disabled>Escolha um camelo</button>'}${volta}</div>`}
 if(E.op==='placa')return`<div class="painel"><h2>Toque numa casa livre da pista</h2><div class="seg"><button type="button" data-x="lado" data-v="1" aria-pressed="${E.lado===1}">+1: avança, por cima</button><button type="button" data-x="lado" data-v="-1" aria-pressed="${E.lado===-1}">−1: volta, por baixo</button></div>
  <p>Você ganha <b>+1</b> toda vez que alguém parar nela. Sai no fim da etapa.</p>${E.casa?h.botao(`Pôr a placa ${sinal(E.lado)} na casa ${E.casa}`,'placa',{k,casa:E.casa,lado:E.lado}):'<button class="go" disabled>Escolha uma casa</button>'}${volta}</div>`;
 const tem=d.placas.some(p=>p.j===v.eu),todos=d.minhas.vence.length+d.minhas.perde.length>4,n=E.op==='etapa'&&d.fichas[E.b][0],teto=Math.max(0,...d.fichas.map(f=>f[0]??0));
 return`${E.op==='etapa'?'':h.botao('<span>Rolar um dado</span><small>ganha +1 agora</small>','rolar',{k},'go rolar')}
 <section class="banca"><h2>${E.op==='etapa'?'Aposta nesta etapa':`Ou aposte nesta etapa${teto?`: até +${teto}`:''}`}</h2>${mercado(v,true)}</section>
 ${E.op==='etapa'?`<div class="painel"><p>Se ${tom(E.b)} acabar a etapa em 1º: <b>+${n}</b>. Em 2º: <b>+1</b>. Do 3º em diante: <b>−1</b>.</p>${h.botao('Apostar em '+NOME[E.b],'etapa',{k,b:E.b})}${volta}</div>`
  :`<div class="dois"><button type="button" data-x="abre" data-v="corrida" ${todos?'disabled':''}>Corrida toda<small>até +8, em segredo</small></button><button type="button" data-x="abre" data-v="placa" ${d.livres.length?'':'disabled'}>${tem?'Mudar a placa':'Pôr a placa'}<small>empurra ou devolve quem parar</small></button></div>`}`}

function corrida(v,h){const d=v.d,joga=v.eu!==null&&!h.telao&&!h.assiste,sou=joga&&d.vez===v.eu,c=v.cod+'-'+d.k;if(c!==chave){chave=c;E={}}
 const u=d.reg.at(-1),l=u?`<p class="lance" role="status">${lance(u,v,h)}</p>`:'<p class="lance">Quem está em cima está na frente. A chegada é depois da casa 16.</p>';
 if(!joga)return`<div class="cam pub">${pista(v,h)}${dados(d)}<div class="duas"><div class="esq">${fato(v,u,`<h1>Vez de ${h.nome(d.vez)}</h1>`)}${l}</div><section><h2>Apostas da etapa</h2>${mercado(v,false,h)}</section></div>${gente(v,h)}</div>`;
 return`<div class="cam ${sou?'sou':''}" data-k="${d.k}">${pista(v,h,sou&&E.op==='placa')}${dados(d)}<div class="agora">${E.op&&sou?'':`${fato(v,u,`<h1>${sou?'Sua vez':`Vez de ${h.nome(d.vez)}`}</h1>`)}${l}`}</div>
 ${sou?painel(v,h):''}${minhas(v,h)}${sou?'':`<section class="banca"><h2>Apostas da etapa</h2>${mercado(v)}</section>`}${gente(v,h)}</div>`}

const ganho=n=>`<b class="${n<0?'menos':n>0?'mais':''}">${sinal(n)}</b>`;
function etapa(v,h){const d=v.d,f=d.fecha,u=d.reg.findLast(x=>x.o==='rolou'),l=[...f.l].sort((a,b)=>h.telao||h.assiste?b.total-a.total:(b.j===v.eu)-(a.j===v.eu)||b.total-a.total);
 return`<div class="cam fecho">${pista(v,h)}<div class="titulo">${fato(v,u,`<h1>${d.acabou?'Acabou a corrida':`Fim da etapa ${d.etapa}`}</h1>`)} <p class="podio">1º ${tom(f.ordem[0])} 2º ${tom(f.ordem[1])}</p></div>${u?`<p class="lance">${lance(u,v,h)}${h.telao&&d.acabou?' Faltam as apostas secretas da corrida toda.':''}</p>`:''}
 <ul class="contas">${l.map(x=>`<li style="--p:${h.cor(x.j)}"><span class="quem">${x.j===v.eu&&!h.telao?'Você':h.nome(x.j)}</span><span class="soma">${ganho(x.soma)}</span><span class="din">${moedas(x.total)}</span>
  <span class="de">${[...x.bil.map(y=>`<span>${tom(y.b)} ${ganho(y.g)}</span>`),x.dados?`<span>dados ${ganho(x.dados)}</span>`:'',x.placa?`<span>placa ${ganho(x.placa)}</span>`:'',x.perdoado?`<span>sem moeda para pagar tudo</span>`:''].filter(Boolean).join('')||'<span>não ganhou nem perdeu</span>'}</span></li>`).join('')}</ul>
 ${h.telao?'':h.assiste?`<p class="sub">${d.acabou?'Faltam as apostas secretas da corrida toda.':'Qualquer pessoa pode continuar.'}</p>`:`<div class="pe fixo">${h.botao(d.acabou?'Abrir as apostas da corrida':'Próxima etapa','continuar')}</div>`}</div>`}

function fim(v,h){const d=v.d,r=d.res,bloco=(t,b,l)=>`<section class="aposta"><h2>${t} ${tom(b)}</h2>${l.length?`<ol>${[...new Set(l.map(x=>x.j))].map(j=>({j,m:l.filter(x=>x.j===j)})).map(x=>({...x,g:x.m.reduce((a,y)=>a+y.g,0)})).sort((a,c)=>c.g-a.g).map(x=>`<li><span class="quem" style="--p:${h.cor(x.j)}">${h.nome(x.j)}</span><span class="tem">${x.m.map(y=>y.g>0?tom(y.b):`<span class="bil ${K[y.b]}" role="img" aria-label="${NOME[y.b]}, errou">${sim(y.b)}</span>`).join('')}</span>${ganho(x.g)}</li>`).join('')}</ol>`:'<p class="sub">Ninguém apostou.</p>'}</section>`;
 const mais=Math.max(...d.ordem.map(id=>h.J(id)?.pontos??0)),g=d.ordem.filter(id=>h.J(id)?.pontos===mais);
 const topo=`<div class="venceu${g.length>1?' varios':''}" style="--p:${h.cor(g[0])}"><h1>${lista(g.map(h.nome))} ${g.length>1?'empataram':'ganhou'}</h1><p>${moedas(mais)}</p></div>`;
 // Na TV, de longe: quem ganhou, a chegada e três números por pessoa. O camelo de cada aposta fica no celular.
 if(h.telao){const g3=(l,id)=>{const m=l.filter(x=>x.j===id);return m.length?ganho(m.reduce((a,x)=>a+x.g,0)):'<b>–</b>'};
  return`<div class="cam final">${topo}<div class="chegada">${r.ordem.map((b,i)=>`<div>${bicho(b)}<b>${i+1}º</b><span>${NOME[b]}</span></div>`).join('')}</div>
  <table><thead><tr><th></th><th>Quem vence</th><th>Quem fica em último</th><th>Moedas</th></tr></thead><tbody>${[...d.ordem].sort((a,b)=>(h.J(b)?.pontos??0)-(h.J(a)?.pontos??0)).map(id=>`<tr><td><span class="quem" style="--p:${h.cor(id)}">${h.nome(id)}</span></td><td>${g3(r.vence,id)}</td><td>${g3(r.perde,id)}</td><td><b>${h.J(id)?.pontos??0}</b></td></tr>`).join('')}</tbody></table></div>`}
 return`<div class="cam final">${topo}
 <div class="chegada">${r.ordem.map((b,i)=>`<div>${bicho(b)}<b>${i+1}º</b><span>${NOME[b]}</span></div>`).join('')}</div>
 <div class="duas"><div class="blocos">${bloco('Venceu',r.ordem[0],r.vence)}${bloco('Último',r.ordem[4],r.perde)}</div><section><h2>Moedas</h2>${h.ranking()}${Object.entries(r.l).some(([id,m])=>m!==[...r.vence,...r.perde].reduce((a,x)=>a+(x.j===+id?x.g:0),0))?'<p class="sub">Ninguém fica abaixo de zero.</p>':''}</section></div></div>`}

const X={etapa(b){E=E.op==='etapa'&&E.b===+b?{}:{op:'etapa',b:+b}},abre(o){E=o==='placa'?{op:o,lado:1}:{op:o,em:'vence'}},em(x){E.em=x},b(x){E.b=+x},lado(x){E.lado=+x},casa(c){E.casa=+c},volta(){E={}}};
// Quem mudou de lugar desliza do ponto antigo até o novo, uma vez só.
function desliza(v,app){const p=app.querySelector('.cam'),o=p?.querySelector('.pista')?.getBoundingClientRect();if(!o){antes=null;return}
 const agora={},calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
 for(const e of p.querySelectorAll('[data-b]')){const r=e.getBoundingClientRect();agora[e.dataset.b]=[r.left-o.left,r.top-o.top]}
 if(antes?.cod===v.cod&&!calmo)for(const e of p.querySelectorAll('[data-foi]')){const a=antes.l[e.dataset.b],n=agora[e.dataset.b];if(!a)continue;const x=a[0]-n[0],y=a[1]-n[1];if(Math.abs(x)+Math.abs(y)<12)continue;
  e.animate([{transform:`translate(${x}px,${y}px)`},{transform:`translate(${x/2}px,${y/2-14}px)`},{transform:'none'}],{duration:650,easing:'ease-in-out'})}
 antes={cod:v.cod,l:agora}}
export default{corrida,etapa,fim,
 liga(v,h,app){desliza(v,app);
  clearTimeout(relogio);if(ate>performance.now())relogio=setTimeout(()=>app.querySelector('.fato')?.classList.remove('novo'),ate-performance.now());
  const c=v.cod+v.tela+v.d.vez+v.d.k;if(v.tela==='corrida'&&ult&&ult!==c&&v.d.vez===v.eu&&!h.telao)scrollTo(0,0);ult=c;
  const prende=()=>{const r=app.querySelector('.cam.sou');if(r)r.onclick=e=>{const b=e.target.closest('[data-x]');if(!b||b.disabled)return;const{x,v:val}=b.dataset,op=E.op;X[x](val);
   // Redesenha só o miolo, sem falar com a sala.
   r.outerHTML=corrida(v,h);prende();app.querySelector(`[data-x="${x}"][data-v="${val}"]`)?.focus({preventScroll:true});
   if(E.op==='placa'&&op!=='placa')scrollTo(0,0);else app.querySelector('.painel')?.scrollIntoView({block:'nearest'})}};prende()}};
