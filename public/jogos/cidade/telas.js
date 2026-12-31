// Só deste celular: o que está aberto, o que está marcado e se a voz está ligada. Tudo que é segredo fecha sozinho quando a etapa muda.
const L={k:'',papel:null,todos:null,recado:null,viu:false,sel:null,ouviu:null,mudo:false};let cx=null;
try{L.mudo=localStorage.getItem('cidade-mudo')==='1'}catch{}
const ls=(x,o,cls='',extra='')=>`<button type="button" class="${cls}" data-l='${JSON.stringify(o)}' ${extra}>${x}</button>`;
const nome=(v,h,id)=>v.jog.some(j=>j.id===id)?h.nome(id):h.esc(v.d.nomes?.[id]??'Quem saiu');
const E=(v,h,l)=>l.map(i=>nome(v,h,i)).join(' e ');
const onde=v=>[v.d.n,v.d.noite,v.tela,v.d.passo??'',v.d.turno??''].join('.');
const joga=h=>!h.telao&&!h.assiste,narro=v=>v.d.narra!=null&&v.d.narra===v.eu,vivo=v=>!!v.d.eu?.vive,morto=v=>!!v.d.eu&&!v.d.eu.vive;
const SOU={assassino:'assassino',anjo:'anjo',detetive:'detetive',cidadao:'cidadão'},MUITOS={assassino:'assassinos',anjo:'anjos',detetive:'detetives',cidadao:'cidadãos'},ORDEM=Object.keys(SOU);
const roda=v=>ORDEM.map(p=>[v.d.roda[p],p]).filter(x=>x[0]).map(([n,p])=>`${n} ${n>1?MUITOS[p]:SOU[p]}`).join(', ');

// Papel e anotações: o mesmo cartão, com as mesmas linhas, para todos.
const PAPEL={assassino:['Assassino','De noite, escolha a vítima. De dia, disfarce.'],anjo:['Anjo','De noite, proteja uma pessoa. Pode ser você.'],detetive:['Detetive','De noite, descubra se alguém é assassino.'],cidadao:['Cidadão','De noite, diga de quem desconfia. De dia, convença.']};
function linha(v,h,c){const p=v.d.eu.papel,q=c?.q==null?null:nome(v,h,c.q),s=c?.s&&q?' (no sorteio)':'';
 if(!c||!q)return p==='assassino'||p==='anjo'?'Noite sem mortes.':'Você não tocou em ninguém.';
 return p==='assassino'?`${v.d.roda.assassino>1?'Vocês escolheram':'Você escolheu'} ${q}${s}.`:p==='anjo'?`Você protegeu ${q}${s}.`:p==='detetive'?`${q} ${c.r?'é':'não é'} assassino${s}.`:`Você desconfiou de ${q}.`}
function papel(v,h){const e=v.d.eu;if(!e)return'';if(L.papel!==onde(v))return ls('<b>Seu papel e suas noites</b><small>Toque para ver, sem ninguém olhando</small>',{f:'papel'},'segredo','aria-expanded="false"');
 const com=e.papel==='assassino'?e.pares.length?`Com você: ${E(v,h,e.pares)}.`:'Você age por conta própria.':'Você não sabe o papel de ninguém.';
 return ls(`<b>${PAPEL[e.papel][0]}</b><span>${PAPEL[e.papel][1]}</span><span>${com}</span>${e.cad.map(c=>`<span>Noite ${c.n}: ${linha(v,h,c)}</span>`).join('')}<small>Toque para esconder</small>`,{f:'papel'},'segredo aberto','aria-expanded="true"')}

// Quem saiu e quem narra sabem de tudo. Fica fechado, por causa de quem está no sofá ao lado.
function quem(v,h){const t=v.d.tudo;if(!t||!joga(h))return'';if(L.todos!==onde(v))return ls('<b>Quem é quem</b><small>Toque para ver, sem ninguém olhando</small>',{f:'todos'},'segredo','aria-expanded="false"');
 const l=Object.keys(t.papeis).map(Number).sort((a,b)=>ORDEM.indexOf(t.papeis[a])-ORDEM.indexOf(t.papeis[b])||a-b),fora=v.d.mortos.map(m=>m.id);
 return ls(`<ul class="papeis">${l.map(i=>`<li class="${fora.includes(i)?'saiu':''}" style="--p:${h.cor(i)}"><b>${nome(v,h,i)}</b><span>${SOU[t.papeis[i]]}${t.picks?.[i]!=null?`: ${nome(v,h,t.picks[i])}`:''}</span></li>`).join('')}</ul><small>Toque para esconder</small>`,{f:'todos'},'segredo aberto lista','aria-expanded="true"')}
function alem(v,h){const b=v.d.bolao;if(!b||!joga(h))return'';
 return`<p class="lembra"><b>Você saiu da roda.</b> Não fale nem dê sinal. Só assista.</p>${quem(v,h)}${b.aberto?`<h2>Bolão: quem a roda vai tirar?</h2><div class="nomes">${v.d.vivos.map(i=>h.botao(`<span>${nome(v,h,i)}</span>`,'bolao',{quem:i},'',`aria-pressed="${b.meu===i}"`)).join('')}</div>`:''}<p class="sub">Você acertou ${h.plural(b.acertos,'vez','vezes')} no bolão.</p>`}

// Quem narra: o que ler, um lembrete e o botão que segue.
function narrador(v,h,meio=''){const r=v.d.roteiro;
 return`<div class="roteiro"><small>Leia em voz alta</small>${r.ler.map(t=>`<p>${h.esc(t)}</p>`).join('')}</div>${r.nota?`<p class="sub">${h.esc(r.nota)}</p>`:''}${meio}${quem(v,h)}<div class="pe fixo">${v.tela==='conversa'&&v.fimEm?h.botao('Mais 1 minuto','mais',{},''):''}${h.botao(h.esc(r.botao),'adiante',{passo:v.d.passo??null})}</div>`}
const espera=(v,h)=>`<div class="pe"><p>${nome(v,h,v.d.narra)} conduz.</p></div>`;
const aviso=v=>v.d.assumiu?'<p class="lembra">Quem narrava saiu. Agora o celular narra.</p>':'';
// Passar de etapa de leitura: qualquer pessoa, ou só quem narra.
const segue=(v,h,t)=>!joga(h)?'':v.d.narra!=null?espera(v,h):`<div class="pe">${h.botao(t,'adiante')}</div>`;
const some=(v,h)=>v.d.mortos.length?`<p class="sub">Fora da roda: ${v.d.mortos.map(m=>nome(v,h,m.id)+(m.papel?` (${SOU[m.papel]})`:'')).join(', ')}.</p>`:'';

// Os nomes da noite: mesma grade e mesma segunda linha reservada para todos os papéis.
const so=v=>v.d.roda.assassino<2;
const PEDE={assassino:'Assassino: quem vocês vão tirar? Combinem por aqui.',anjo:'Anjo: quem você protege? Pode ser você.',detetive:'Detetive: de quem você quer saber?',cidadao:'Cidadão: de quem você desconfia agora?'};
const PEDE1={assassino:'Assassino: hoje ninguém morre. Quem é perigoso?',anjo:'Anjo: hoje ninguém morre. Quem merece cuidado?'};
function grade(v,h,confirma){const e=v.d.eu,meu=confirma?L.sel??e.pick:e.pick;
 return`<div class="nomes noite">${v.d.vivos.map(i=>{const par=e.pares.includes(i),de=Object.entries(e.deles).filter(x=>x[1]===i).map(x=>+x[0]),s=par?'está com você':de.length?`escolha de ${E(v,h,de)}`:i===e.evita?'foi na outra noite':i===v.eu?'você':'';
  const t=`<span>${nome(v,h,i)}</span><small>${s}</small>`,a=`aria-pressed="${meu===i}"`;return confirma?ls(t,{f:'sel',id:i},'',a):h.botao(t,'toca',{quem:i},'',a)}).join('')}</div>`}
const vozBt=v=>falo(v,cx?.[1])?ls(L.mudo?'Ligar a voz':'Desligar a voz',{f:'mudo'},'link'):'';

const CHAMA={dorme:['A cidade dorme','Todos de olhos fechados.'],assassino:['Assassinos, acordem','Combinem sem falar.'],anjo:['Anjo, acorde','Escolha quem proteger.'],detetive:['Detetive, acorde','Escolha quem investigar.'],acorda:['Cidade, acorde','Escutem a notícia.']};
function sono(v,h){const d=v.d,e=d.eu,p=d.passo,ch=p==='assassino'&&so(v)?['Assassino, acorde','Escolha em silêncio.']:CHAMA[p];
 if(h.telao||h.assiste)return`<h1>${ch[0]}</h1><p>${ch[1]}</p>`;
 if(narro(v)){const t=d.tudo,vez=['assassino','anjo','detetive'].includes(p),l=vez?d.vivos.filter(i=>t.papeis[i]===p):[];
  const meio=l.length?`<ul class="papeis">${l.map(i=>{const q=t.picks[i];return`<li style="--p:${h.cor(i)}"><b>${nome(v,h,i)}</b><span>${q==null?'ainda não tocou':`escolheu ${nome(v,h,q)}`}</span></li>`}).join('')}</ul>${p==='detetive'&&t.picks[l[0]]!=null?`<p class="lembra">${nome(v,h,t.picks[l[0]])} <b>${t.papeis[t.picks[l[0]]]==='assassino'?'é':'não é'} assassino</b>. A resposta já está no celular de quem perguntou.</p>`:`<details><summary>Apontaram com o dedo? Marque aqui</summary><div class="nomes">${d.vivos.filter(i=>p!=='assassino'||t.papeis[i]!==p).map(i=>h.botao(`<span>${nome(v,h,i)}</span>`,'marca',{quem:i},'')).join('')}</div></details>`}`:'';
  return narrador(v,h,meio)}
 if(morto(v))return`<h1>${ch[0]}</h1>${alem(v,h)}`;
 if(p==='acorda')return'<h1>Acorde</h1><p>Escute a notícia.</p>';
 if(!e.vez)return'<h1>Durma</h1><p>Olhos fechados até chamarem você.</p>';
 if(p==='detetive'){if(e.pick!=null)return`<h1>${linha(v,h,e.cad.at(-1))}</h1><p>Guarde a resposta e feche os olhos.</p>`;return`<h1>Quem você investiga?</h1>${grade(v,h,true)}<div class="pe fixo">${L.sel!=null&&d.vivos.includes(L.sel)?h.botao(`Investigar ${nome(v,h,L.sel)}`,'toca',{quem:L.sel}):'<button class="go" disabled>Escolha uma pessoa</button>'}</div>`}
 return`<h1>${p==='anjo'?'Quem você protege?':d.noite===1?(so(v)?'Só você sabe':'Vejam quem está com vocês'):'Quem é a vítima?'}</h1><p>${p==='anjo'?'Pode ser você.':d.noite===1?'Hoje ninguém morre.':so(v)?'Toque em um nome.':'Combinem tocando nos nomes. Se não combinarem, sorteio.'}</p>${grade(v,h)}`}

const boca=(v,h)=>v.d.boca?.length?`<p>Na boca do povo: <b>${E(v,h,v.d.boca)}</b>. Muita desconfiança nesta noite.</p>`:'';
const caiu=(v,h)=>{const q=v.d.noticia.morreu,m=v.d.mortos.find(m=>m.id===q);return q==null?'Ninguém saiu da roda':`${nome(v,h,q)} saiu da roda${m?.papel?`: era ${SOU[m.papel]}`:''}`};
const votos=(v,h,o)=>{const por={};for(const[a,q]of Object.entries(o))(por[q]??=[]).push(+a);return`<ul class="votos">${Object.entries(por).sort((a,b)=>b[1].length-a[1].length).map(([q,l])=>`<li><b>${nome(v,h,+q)}: ${l.length}</b><span>${l.map(i=>nome(v,h,i)).join(', ')}</span></li>`).join('')}</ul>`};

const T={
 narrador:(v,h)=>`<h1>Quem vai narrar?</h1><p>Quem narra não joga: vê os papéis, lê o roteiro em voz alta e manda no ritmo.</p>${v.d.narraram.filter(i=>h.J(i)).length?`<p class="sub">Já narraram: ${v.d.narraram.filter(i=>h.J(i)).map(h.nome).join(', ')}.</p>`:''}${joga(h)?`<div class="pe">${h.botao('Eu narro','souNarrador')}${h.botao('Sortear','sortearNarrador',{},'')}</div>`:h.gente(v.jog.filter(j=>!j.fora).map(j=>j.id))}`,
 papeis(v,h){const d=v.d,f=d.vivos.filter(i=>!d.viram.includes(i)),falta=f.length?`<p class="sub">Falta olhar:</p>${h.gente(f,[])}`:'<p class="sub">Todos olharam.</p>',r=`<p>Na roda: ${roda(v)}.</p>`;
  if(!joga(h))return`<h1>Cada um olha o seu papel</h1><p>Sem mostrar a ninguém.</p>${r}${falta}`;
  if(narro(v))return narrador(v,h,r+falta);
  const ja=d.viram.includes(v.eu);return`<h1>${ja?'Guarde segredo':'Olhe o seu papel'}</h1>${r}${papel(v,h)}${ja?falta:`<div class="pe">${L.viu?h.botao('Já vi, pode seguir','vi'):'<button class="go" disabled>Olhe o papel primeiro</button>'}</div>`}`},
 noite(v,h){const d=v.d,n=d.vivos.length,c=`<p class="cronica">${h.esc(d.abre)}</p>`,t=`<p class="sub">${d.tocaram} de ${n} já tocaram. A noite dura sempre o mesmo tempo.</p>`;
  if(!joga(h))return`<h1>Noite ${d.noite}</h1>${c}<p>Toquem em um nome, em silêncio.${d.noite===1?' Nesta noite ninguém morre.':''}</p>${t}`;
  if(!vivo(v))return`<h1>Noite ${d.noite}</h1>${alem(v,h)}${c}${vozBt(v)}`;
  return`<h1>Toque em um nome</h1><p class="pede">${(d.noite===1&&PEDE1[d.eu.papel])||(d.eu.papel==='assassino'&&so(v)?'Assassino: quem é a vítima desta noite?':PEDE[d.eu.papel])}</p>${n>8?'':c}${grade(v,h)}${t}${n>8?c:''}${vozBt(v)}`},
 recado(v,h){if(!joga(h))return'<h1>Cada um lê o seu recado</h1><p>Em silêncio. Já amanhece.</p>';if(!vivo(v))return`<h1>Já amanhece</h1>${alem(v,h)}`;
  return`<h1>Leia o seu recado</h1>${L.recado===onde(v)?ls(`<b>${linha(v,h,v.d.eu.recado)}</b><small>Toque para esconder</small>`,{f:'recado'},'segredo grande'):ls('<b>Seu recado</b><small>Toque para ver, sem ninguém olhando</small>',{f:'recado'},'segredo grande')}<p>Já amanhece.</p>`},
 sono,
 manha(v,h){const d=v.d;if(joga(h)&&narro(v))return narrador(v,h);
  const x=`<h1>${caiu(v,h)}</h1><p class="cronica dia">${h.esc(d.noticia.t)}</p>${boca(v,h)}`;
  if(!joga(h))return x+some(v,h);
  return aviso(v)+(d.narra==null&&(v.cfg.voz==='nao')?'<p class="sub">Alguém leia em voz alta:</p>':'')+x+(morto(v)?alem(v,h):papel(v,h))+vozBt(v)+segue(v,h,'Continuar')},
 conversa(v,h){const d=v.d;if(joga(h)&&narro(v))return narrador(v,h,`<p>${caiu(v,h)}.</p><p class="sub">Pediram a votação: ${d.pronto.length} de ${d.basta}.</p>`);
  const x=`<h1>${d.vivos.length<4?'É a hora da verdade':'Quem está mentindo?'}</h1><p>${caiu(v,h)}. Conversem em voz alta.</p>${boca(v,h)}<p class="sub">Na roda:</p>${h.gente(d.vivos)}${some(v,h)}`;
  if(!joga(h))return x;if(morto(v))return aviso(v)+x+alem(v,h);
  return`${aviso(v)}${x}${papel(v,h)}${vozBt(v)}<div class="pe fixo">${h.botao(`Pedir a votação: ${d.pronto.length} de ${d.basta}`,'pronto',{},'',`aria-pressed="${d.pronto.includes(v.eu)}"`)}</div>`},
 voto(v,h){const d=v.d,l=d.entre??d.vivos,falta=d.vivos.filter(i=>!d.votaram.includes(i)),f=`<p class="sub">Falta votar:</p>${h.gente(falta,[])}`,t=d.turno===2?`<p>Empate. Agora só vale votar em ${E(v,h,d.entre)}. Se empatar de novo, ninguém sai.</p>`:'<p>Os votos aparecem quando todos votarem.</p>';
  if(joga(h)&&narro(v))return narrador(v,h,f);
  if(!joga(h)||!vivo(v))return`<h1>Quem sai da cidade?</h1>${t}${d.antes?votos(v,h,d.antes):''}${f}${alem(v,h)}`;
  if(d.meu!=null)return`<h1>Você votou em ${nome(v,h,d.meu)}</h1>${t}${f}${papel(v,h)}`;
  const s=l.includes(L.sel)&&L.sel!==v.eu?L.sel:null;
  return`<h1>Quem sai da cidade?</h1>${t}<div class="nomes">${l.filter(i=>i!==v.eu).map(i=>ls(`<span>${nome(v,h,i)}</span>`,{f:'sel',id:i},'',`aria-pressed="${s===i}"`)).join('')}</div>${d.antes?`<p class="sub">Na primeira votação:</p>${votos(v,h,d.antes)}`:''}${papel(v,h)}<div class="pe fixo">${s!=null?h.botao(`Votar em ${nome(v,h,s)}`,'votar',{quem:s,turno:d.turno}):'<button class="go" disabled>Escolha uma pessoa</button>'}</div>`},
 veredito(v,h){const d=v.d,r=d.ver,m=d.mortos.find(m=>m.id===r.sai),eu=r.sai!=null&&r.sai===v.eu;
  const x=`<h1>${r.sai!=null?`${eu?'Você':nome(v,h,r.sai)} sai da cidade`:'Ninguém sai'}</h1>${r.sai!=null?`<p>${m?.papel?`Era <b>${SOU[m.papel]}</b>.`:'O papel só aparece no fim.'}</p><p class="cronica dia">${h.esc(r.t)}</p>`:`<p>${r.porque==='empate'?'Empatou outra vez.':'Ninguém votou.'}</p>`}${votos(v,h,r.votos)}${r.sai!=null&&!h.telao?`<p>${eu?'Diga uma frase de despedida':`${nome(v,h,r.sai)} diz uma frase de despedida`}. Depois, silêncio.</p>`:''}`;
  if(!joga(h))return x;if(narro(v))return narrador(v,h,votos(v,h,r.votos));
  return aviso(v)+x+(morto(v)&&!eu?alem(v,h):eu?'':papel(v,h))+vozBt(v)+segue(v,h,'Continuar')},
 fim(v,h){const d=v.d,p=d.tudo.papeis,l=Object.keys(p).map(Number).sort((a,b)=>ORDEM.indexOf(p[a])-ORDEM.indexOf(p[b])||a-b),q=i=>nome(v,h,i),b=Math.max(0,...Object.values(d.acertos)),fora=d.mortos.map(m=>m.id);
  const maus=l.filter(i=>p[i]==='assassino');
  return`<h1>${d.vence===0?'A cidade venceu':so(v)?'O crime venceu':'Os assassinos venceram'}</h1><p>${d.porque==='fugiu'?'O último assassino saiu da sala.':d.vence===0?`Não sobrou assassino: ${maus.length>1?'eram':'era'} ${maus.map(q).join(', ')}.`:`${maus.length>1?'Eram':'Era'} ${maus.map(q).join(', ')}. A cidade perdeu a maioria.`}</p>
  <ul class="papeis">${l.map(i=>`<li class="${fora.includes(i)?'saiu':''}" style="--p:${h.cor(i)}"><b>${q(i)}</b><span>${SOU[p[i]]}</span></li>`).join('')}</ul>${d.narra!=null?`<p class="sub">${q(d.narra)} narrou.</p>`:''}
  ${b?`<p>Bolão de quem saiu: ${Object.keys(d.acertos).filter(i=>d.acertos[i]===b).map(i=>q(+i)).join(', ')}, com ${h.plural(b,'acerto','acertos')}.</p>`:''}
  ${h.telao?'':`<h2>O que ninguém viu</h2><ol class="hist">${d.hist.map(x=>`<li><b>Noite ${x.n}.</b> ${x.alvo==null?'Ninguém morreu.':x.salvo?`${so(v)?'O assassino foi':'Os assassinos foram'} atrás de ${q(x.alvo)}, e o anjo salvou.`:`${so(v)?'O assassino tirou':'Os assassinos tiraram'} ${q(x.alvo)}.${x.prot!=null?` O anjo cuidava de ${q(x.prot)}.`:''}`}${x.inv!=null?` O detetive investigou ${q(x.inv)}.`:''}${x.sai!=null?` De dia, a roda tirou ${q(x.sai)}.`:x.sai===null?' De dia, ninguém saiu.':''}</li>`).join('')}</ol>`}
  <p class="sub">Nesta sala: cidade ${d.vit[0]}, assassinos ${d.vit[1]}.</p>${vozBt(v)}`},
};

// Voz. Fala só o texto público da etapa (d.fala), num aparelho só. Sem voz em português, fica no texto.
const S=()=>window.speechSynthesis;
const falo=(v,h)=>!!h&&v.d?.fala&&v.d.narra==null&&(v.cfg.voz==='dono'?v.host&&!h.telao:v.cfg.voz==='telao'&&h.telao);
const temVoz=()=>{const s=S();if(!s||!window.SpeechSynthesisUtterance)return false;const l=s.getVoices();return!l.length||l.some(x=>/^pt/i.test(x.lang))};
function diz(t){const s=S(),l=s.getVoices(),voz=l.find(x=>/^pt[-_]br/i.test(x.lang))??l.find(x=>/^pt/i.test(x.lang));s.cancel();
 // Frase por frase: alguns navegadores cortam falas longas.
 for(const f of t.match(/[^.!?]+[.!?]*/g)??[]){const u=new SpeechSynthesisUtterance(f.trim());u.lang='pt-BR';if(voz)u.voice=voz;s.speak(u)}}
function fala(v,h){const f=v.d?.fala;if(!f||!falo(v,h)||L.ouviu===f.k)return;L.ouviu=f.k;if(L.mudo||!f.t)return;
 if(!temVoz())return L.semVoz?0:(L.semVoz=true,h.aviso('Este aparelho não tem voz em português. Leiam na tela.'));
 if(h.telao&&navigator.userActivation&&!navigator.userActivation.hasBeenActive){L.ouviu=null;L.toque??=(h.aviso('Toque nesta tela uma vez para ligar a voz.'),true);return}
 try{diz(f.t)}catch{}}
// Alguns celulares só liberam a voz depois de um toque: o primeiro toque na sala fala um silêncio.
let solta=false;document.addEventListener('click',()=>{if(document.body.dataset.jogo!=='cidade')return;if(!solta&&S()&&window.SpeechSynthesisUtterance){solta=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;S().speak(u)}catch{}}
 if(cx&&cx[1].telao&&L.ouviu===null)setTimeout(()=>fala(...cx),50)});

const AGE={papel(v){L.papel=L.papel===onde(v)?null:onde(v);if(v.tela==='papeis')L.viu=true},todos(v){L.todos=L.todos===onde(v)?null:onde(v)},recado(v){L.recado=L.recado===onde(v)?null:onde(v)},sel(v,o){L.sel=o.id},
 mudo(){L.mudo=!L.mudo;try{localStorage.setItem('cidade-mudo',L.mudo?'1':'0')}catch{}if(L.mudo)S()?.cancel()}};
function prepara(v,h){cx=[v,h];const k=onde(v);if(L.k===k)return;if(v.tela==='papeis')L.viu=false;L.k=k;L.sel=null}
const envolve=f=>(v,h)=>{prepara(v,h);return`<div class="cidade ${v.d.passo??''}${v.tela==='fim'&&v.d.vence===0?' raiou':''}" id="cidade">${f(v,h)}</div>`};
function liga(v,h,app){cx=[v,h];fala(v,h);const c=app.querySelector('#cidade');if(!c)return;
 c.onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const[v,h]=cx,o=JSON.parse(b.dataset.l),k=b.dataset.l;AGE[o.f](v,o);
  c.innerHTML=T[v.tela](v,h);[...c.querySelectorAll('[data-l]')].find(x=>x.dataset.l===k)?.focus({preventScroll:true})}}
export default{...Object.fromEntries(Object.entries(T).map(([k,f])=>[k,envolve(f)])),liga};
