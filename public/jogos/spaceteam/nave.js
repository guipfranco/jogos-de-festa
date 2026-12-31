// O caminhão-foguete da mudança. A carga cai peça por peça conforme a nave apanha.
export const PECAS=['o sofá','a samambaia','o abajur','a máquina de lavar','a televisão','a geladeira','o colchão'];
export const sobram=s=>s<=0?0:Math.max(1,Math.ceil(s/100*PECAS.length));
const B='stroke="#3b1d0c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
// Na ordem em que caem.
const D=[
 `<g ${B}><path d="M286 96q0-22 20-22h72q20 0 20 22v46H286z" fill="#d9531e"/><path d="M276 112q18-8 24 10v8h84v-8q6-18 24-10v36H276z" fill="#ef7436"/></g>`,
 `<g ${B}><path d="M150 72q-34-20-30 14M152 70q-14-38-38-18M156 70q2-40 26-30M158 72q26-28 36-2M156 74q34-8 28 20" fill="none" stroke="#7d8f2e" stroke-width="9"/><path d="M134 76h42l-7 34h-28z" fill="#c96a2b"/></g>`,
 `<g ${B}><path d="M236 104v42M220 146h32" fill="none"/><path d="m220 64-14 42h60l-14-42z" fill="#fff0cf"/></g>`,
 `<g ${B}><path d="M118 112h76v88h-76z" fill="#fff0cf"/><circle cx="156" cy="162" r="25" fill="#8cc4bd"/><path d="M128 124h14M176 124h8" fill="none"/></g>`,
 `<g ${B}><path d="m244 128 14-22M276 128l-12-22" fill="none"/><path d="M204 128h88v66h-88z" fill="#a4501f"/><path d="M213 137h54v47h-54z" fill="#bfe0c8" /><path d="M279 145v4M279 160v4" fill="none"/></g>`,
 `<g ${B}><path d="M306 134h62v68h-62z" fill="#7d8f2e"/><path d="M306 158h62M318 144v6M318 168v14" fill="none"/></g>`,
 `<g ${B}><path d="M112 196h304v22H112z" fill="#f3c9a5"/><path d="M150 196v22M200 196v22M250 196v22M300 196v22M350 196v22" fill="none" stroke-width="3"/></g>`];
export function caminhao(saude,todas){const n=todas?7:sobram(saude),fora=7-n;
 return`<g class="carga">${[...D.keys()].reverse().map(i=>`<g class="peca${i<fora?' caiu':''}" data-p="${i}">${D[i]}</g>`).join('')}</g>
 <g class="fogo"><path d="M96 232q-60-8-86 14 30 0 34 8-20 2-26 14 40 6 78-8z" fill="#d9531e"/><path d="M96 238q-34-4-50 10 26 6 50 4z" fill="#ffd36b"/></g>
 <g ${B}><path d="M118 262 78 300h64l24-36z" fill="#d9531e"/><path d="M92 220h20v44H92z" fill="#8d8577"/>
 <path d="M106 214h326v56H122q-16 0-16-16z" fill="#eaa21a"/><path d="M108 238h324v13H108z" fill="#d9531e" stroke="none"/><path d="M106 214h326v56H122q-16 0-16-16z" fill="none"/>
 <path d="M424 270V150q0-34 34-34h34q30 0 48 40l20 44q16 6 16 30v28q0 12-12 12z" fill="#eaa21a"/><path d="M424 236h150v14H424z" fill="#d9531e" stroke="none"/>
 <path d="M446 196v-38q0-20 20-20h20q18 0 28 22l16 36z" fill="#8cc4bd"/><path d="M424 270V150q0-34 34-34h34q30 0 48 40l20 44q16 6 16 30v28q0 12-12 12z" fill="none"/>
 <circle cx="482" cy="172" r="17" fill="#f3c9a5"/><path d="M465 168q2-20 18-20t18 18z" fill="#7d8f2e"/><path d="M478 180q8 6 14 0" fill="none" stroke-width="4"/>
 <circle cx="560" cy="220" r="10" fill="#fff0cf"/><path d="M440 116l-8-34" fill="none"/><circle cx="431" cy="78" r="8" fill="#d9531e"/>
 ${[172,372,506].map(x=>`<circle cx="${x}" cy="280" r="31" fill="#3b1d0c"/><circle cx="${x}" cy="280" r="14" fill="#fff0cf"/>`).join('')}</g>
 ${saude<75&&!todas?`<g ${B}><path d="m206 222 44 34M250 222l-44 34" stroke="#fff0cf" stroke-width="11"/></g>`:''}${saude<50&&!todas?`<g ${B}><path d="m540 160-18 14 8 8-14 14" fill="none" stroke="#fff0cf" stroke-width="4"/><path d="m300 222 40 34M340 222l-40 34" stroke="#fff0cf" stroke-width="11"/></g>`:''}
 ${saude<30&&!todas?`<g class="fumaca" fill="#cdbfa5"><circle cx="556" cy="172" r="13"/><circle cx="572" cy="148" r="18"/><circle cx="560" cy="112" r="25"/><circle cx="582" cy="76" r="17"/></g>`:''}`}
const pontos=(s,n)=>Array.from({length:n},(_,i)=>`<circle cx="${(i*197+s*53)%640}" cy="${(i*83+s*31)%340+8}" r="${1.6+(i*s)%3}"/>`).join('');
export const nave=(saude,ceu=true,todas=false)=>`<svg class="nave" viewBox="0 0 640 340" role="img" aria-label="${sobram(saude)} de 7 peças da mudança na carroceria">${ceu?`<g class="estrelas" fill="#fff0cf"><g>${pontos(3,18)}</g><g transform="translate(640 0)">${pontos(3,18)}</g></g>`:''}<g class="corpo"><g transform="translate(24 12)">${caminhao(saude,todas)}</g></g></svg>`;
