// O segredo só fica na tela enquanto a pessoa quer: aberto guarda o sorteio e a etapa em que ela abriu.
let aberto='',viu='',marcado='',revelou='';
const chave=(v,x='')=>v.d.n+x;
// Cartão da palavra. O do impostor e o dos outros têm as mesmas linhas, o mesmo tamanho e a mesma cor. Também usado em /impostor-um.html.
export function cartao({palavra,cat,parecida,quantos,aberta}){const imp=palavra===null;
 return`<button class="carta" id="carta" aria-expanded="${!!aberta}"><span class="tapada" ${aberta?'hidden':''}><b>Toque para ver</b><small>Sem ninguém olhando.</small></span><span class="segredo" ${aberta?'':'hidden'}><small>${cat?'Categoria: '+cat:'Sua carta'}</small><b class="${(palavra??'').length>13?'longa':''}">${imp?'Impostor':palavra}</b><small>${parecida?(quantos>1?'Dois de vocês têm outra palavra.':'Alguém tem outra palavra.'):imp?'Finja que sabe a palavra.':'Não entregue a palavra.'}</small><small>Toque para esconder</small></span></button>`}
export function viraCartao(app,muda){const c=app.querySelector('#carta');if(c)c.onclick=()=>{const abre=c.getAttribute('aria-expanded')!=='true';c.setAttribute('aria-expanded',abre);c.querySelector('.tapada').hidden=abre;c.querySelector('.segredo').hidden=!abre;muda(abre)}}
// Lista para escolher um e confirmar: um toque errado não vale.
export const escolhas=(nome,itens,atual)=>`<div class="escolhas ${itens.length>7?'duas':''}">${itens.map(([val,r])=>`<label><input type="radio" name="${nome}" value="${val}" ${String(val)===atual?'checked':''} required><span>${r}</span></label>`).join('')}</div>`;
export const ordem=nomes=>`<ol class="ordem ${nomes.length>6?'muitos':''}">${nomes.map(n=>`<li>${n}</li>`).join('')}</ol>`;
export const mais=n=>`<b class="mais">${n?'+'+n:'0'}</b>`;

const minha=(v,h)=>h.assiste||h.telao?'':cartao({palavra:v.d.carta===null?null:h.esc(v.d.carta),cat:v.d.cat&&h.esc(v.d.cat),parecida:v.cfg.ve==='parecida',quantos:v.d.quantos,aberta:aberto===chave(v,v.tela)});
const rodada=v=>`<p class="sub">Rodada ${v.d.r} de ${v.d.de}</p>`;
const falta=(ids,ok,h)=>`<p class="sub">Falta${ids.length-ok.length>1?'m':''}:</p>${h.gente(ids.filter(i=>!ok.includes(i)),[])}`;
const joga=h=>!h.assiste&&!h.telao;
// As 16 palavras à vista de todos, no modo do quadro.
const quadro=(d,h)=>d.quadro?`<ul class="quadro">${d.quadro.map(p=>`<li>${h.esc(p)}</li>`).join('')}</ul>`:'';
const cat=(d,h)=>d.cat?`<p>Categoria: ${h.esc(d.cat)}</p>`:'';
const lista=(ids,h)=>ids.map(h.nome).join(' e ');
function votos(d,h){const por={};for(const[q,em]of Object.entries(d.votos))(por[em]??=[]).push(+q);
 const l=Object.entries(por).sort((a,b)=>b[1].length-a[1].length);
 return l.length?`<ul class="votos">${l.map(([em,q])=>`<li style="--p:${h.cor(+em)}"><b>${h.nome(+em)}</b><b>${h.plural(q.length,'voto','votos')}</b><small>De ${q.map(h.nome).join(', ')}</small></li>`).join('')}</ul>`:'<p>Ninguém votou.</p>'}
const quem=(d,h)=>d.imp.length>1?`Os impostores eram ${lista(d.imp,h)}`:`O impostor era ${lista(d.imp,h)}`;
const palavras=(d,h)=>`<div class="par"><p><small>A palavra</small><b>${h.esc(d.palavra)}</b></p>${d.outra?`<p><small>A do impostor</small><b>${h.esc(d.outra)}</b></p>`:''}</div>`;

const rotuloJa=v=>aberto===chave(v,v.tela)?'Esconda a carta primeiro':viu===chave(v)?'Já vi e escondi':'Veja a carta primeiro';
export default{
 ver:(v,h)=>{const d=v.d,ja=d.vistos.includes(v.eu),eu=joga(h);
  return rodada(v)+(d.aviso?`<p class="nota">${h.esc(d.aviso)}</p>`:'')+`<h1>${eu&&!ja?'Veja sua carta':'Esperando todos verem a carta'}</h1>${minha(v,h)}${ja||!eu?falta(d.ordem,d.vistos,h):`<div class="pe">${h.botao(rotuloJa(v),'vi',{},'go',viu===chave(v)&&aberto!==chave(v,v.tela)?'id="ja"':'id="ja" disabled')}</div>`}${quadro(d,h)}`},
 dicas:(v,h)=>{const d=v.d;
  return rodada(v)+`<h1>${d.volta>1?`Volta ${d.volta}: ${h.nome(d.ordem[0])} começa`:`${h.nome(d.ordem[0])} começa`}</h1><p>${d.volta>1?'Mais uma palavra cada um':'Cada um diz uma palavra em voz alta'}, nesta ordem.</p>${cat(d,h)}${ordem(d.ordem.map(h.nome))}${quadro(d,h)}${minha(v,h)}${joga(h)?`<div class="pe">${h.botao('Todos falaram, votar','continuar')}${h.botao('Mais uma volta','volta',{volta:d.volta},'')}</div>`:''}`},
 votacao:(v,h)=>{const d=v.d,ja=d.votaram.includes(v.eu);
  const t=rodada(v)+`<h1>${d.quantos>1?'Quem é um dos impostores?':'Quem é o impostor?'}</h1>`;
  if(!joga(h)||ja)return t+`<p>${ja?'Seu voto foi enviado.':'Conversem e votem no celular.'}</p>${cat(d,h)}${falta(d.ordem,d.votaram,h)}${minha(v,h)}${quadro(d,h)}`;
  return t+`<p>Conversem antes. Os votos aparecem quando todos votarem.</p>${minha(v,h)}${quadro(d,h)}<form data-f="votar" class="cresce">${escolhas('em',v.jog.filter(j=>d.ordem.includes(j.id)&&j.id!==v.eu).map(j=>[j.id,h.esc(j.nome)]),marcado.startsWith(chave(v,'em'))?marcado.slice(chave(v,'em').length):'')}<div class="pe"><button class="go">Votar</button></div></form>`},
 revelacao:(v,h)=>{const d=v.d;
  // Dois tempos: primeiro quem a mesa acusou; depois (.depois, no estilo) se era mesmo.
  const t=d.pego?(d.quantos>1?'É um dos impostores':'É o impostor'):d.acusado?'Não é impostor':'Ninguém foi pego';
  return rodada(v)+`<div class="revela"><p>${d.acusado?'Vocês acusaram':'A votação deu'}</p><h1>${d.acusado?h.nome(d.acusado):d.topo.length?'Empate':'Nada'}</h1><b class="depois">${t}</b></div><div class="pilha depois">${d.pego?'<p>Não digam a palavra: falta o palpite do impostor.</p>':`<h2>${quem(d,h)}</h2>${palavras(d,h)}`}${votos(d,h)}</div>${joga(h)?`<div class="pe depois">${h.botao(d.pego?'Ir para o palpite':'Ver os pontos','continuar')}</div>`:''}`},
 chance:(v,h)=>{const d=v.d,eu=joga(h)&&v.eu===d.acusado;
  if(eu)return rodada(v)+`<h1>Qual é a palavra dos outros?</h1><form data-f="adivinhar" class="cresce">${escolhas('i',d.opcoes.map((o,i)=>[i,h.esc(o)]),marcado.startsWith(chave(v,'i'))?marcado.slice(chave(v,'i').length):'')}<div class="pe"><button class="go">É esta</button></div></form>`;
  return rodada(v)+`<h1>${h.nome(d.acusado)} tenta adivinhar a palavra</h1><p>Não entreguem a resposta.</p><ul class="opcoes">${d.opcoes.map(o=>`<li>${h.esc(o)}</li>`).join('')}</ul>`},
 placar:(v,h)=>{const d=v.d,fim=d.r>=d.de;
  const t=!d.pego?(d.imp.length>1?'Os impostores escaparam':'O impostor escapou'):d.acertou?'O impostor acertou a palavra':d.escolha?'O impostor errou a palavra':'O impostor não respondeu';
  return rodada(v)+`<h1>${t}</h1>${palavras(d,h)}<p>${quem(d,h)}.${d.pego&&!d.acertou&&d.escolha?` O palpite foi ${h.esc(d.escolha)}.`:''}</p><ol class="rank">${v.jog.filter(j=>!j.fora).sort((a,b)=>b.pontos-a.pontos).map(j=>`<li><span>${h.esc(j.nome)}</span>${mais(d.ganhos[j.id])}<b>${j.pontos}</b></li>`).join('')}</ol>${joga(h)?`<div class="pe">${h.botao(fim?'Ver o resultado final':'Próxima rodada','continuar')}</div>`:''}`},
 liga(v,h,app){
  viraCartao(app,abre=>{aberto=abre?chave(v,v.tela):'';if(abre)viu=chave(v);const b=app.querySelector('#ja');if(b){b.disabled=abre||viu!==chave(v);b.textContent=rotuloJa(v)}});
  // A revelação passa uma vez só: se a sala muda no meio, a tela volta já revelada.
  if(v.tela==='revelacao'){if(revelou===chave(v))for(const e of app.querySelectorAll('.depois'))e.style.animation='none';revelou=chave(v)}
  for(const i of app.querySelectorAll('.escolhas input'))i.onchange=()=>marcado=chave(v,i.name)+i.value},
};
