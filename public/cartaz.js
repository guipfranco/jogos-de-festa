// O cartaz de um jogo: capa, nome com a letra dele e uma frase. É o mesmo na página inicial, na sala e na troca de jogo.
// O jogo com identidade tem `capa: { cor, tinta, tam? }` no info.js e, na pasta, capa.svg e fonte.woff2. Sem isso, o cartaz é liso, na cor do jogo.
import{INFO}from'/jogos/indice.js';
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const s=document.createElement('style');s.textContent=Object.entries(INFO).filter(([,i])=>i.capa).map(([k])=>`@font-face{font-family:"jogo-${k}";src:url(/jogos/${k}/fonte.woff2)format("woff2");font-weight:100 900;font-display:swap}`).join('');document.head.append(s);
export const letra=k=>INFO[k].capa?`"jogo-${k}",var(--texto)`:'var(--texto)';
export const serve=(i,n)=>n>=i.min&&n<=i.max;
export function cartaz(k,{tag='button',attr='',classe='',titulo='b',extra=''}={}){const i=INFO[k],c=i.capa;
 return`<${tag} class="cartaz ${classe}" ${attr} style="--c:${c?.cor??i.cor};--t:${c?.tinta??'#fff'};--l:${esc(letra(k))};--k:${c?.tam??1}">${c?`<img src="/jogos/${k}/capa.svg" alt="" loading="lazy">`:''}<span class="txt"><${titulo} class="nome">${esc(i.nome)}</${titulo}><span>${esc(i.resumo)}</span><small>${i.min===i.max?i.min:`${i.min} a ${i.max}`} pessoas, uns ${i.minutos} min</small>${extra}</span></${tag}>`}
