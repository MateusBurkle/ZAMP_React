// REFERÊNCIA: trechos copiados do protótipo para a tela 00-compartilhado. Não roda sozinho.

// linha 10 do protótipo
'use strict';

// linha 11 do protótipo
const D=window.__D;

// linha 11 do protótipo
const {G,R,at,X,L,De,Oe,Pe,et,tt,I,F,Ne,je,Ge,Ke,qe,Je,Ze,Ae,V,Xe,ot,ke}=D;

// linha 12 do protótipo
const KT=[0,1224,2442,3666,4884,6108,7326];

// linha 13 do protótipo
const WE=['CONFIRMADO','INFERIDO','PENDENTE'];

// linha 14 do protótipo
const VT={CONFIRMADO:'bg-success-subtle text-success',INFERIDO:'bg-warning-subtle text-warning',PENDENTE:'bg-danger-subtle text-danger'};

// linha 15 do protótipo
const HT={observado:'border-success/40 text-success','documento-tela':'border-success/40 text-success',declarado:'border-warning/50 text-warning','inferencia-fonte':'border-warning/50 text-warning',parcial:'border-danger/40 text-danger',proposto:'border-border text-muted-foreground','a-validar':'border-danger/40 text-danger'};

// linha 16 do protótipo
const YT={alta:'bg-danger-subtle text-danger','média':'bg-warning-subtle text-warning',baixa:'bg-muted text-muted-foreground'};

// linha 17 do protótipo
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// linha 18 do protótipo
const J=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();

// linha 19 do protótipo
const Fe=d=>d.split('-').reverse().join('/');

// linha 20 do protótipo
const z=t=>{const m=/^(\d{2}):([0-5]\d):([0-5]\d)$/.exec(t||'');return m?(+m[1])*3600+(+m[2])*60+(+m[3]):0};

// linha 21 do protótipo
const Z=e=>{const t=Math.max(0,Math.floor(e)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=String(t%60).padStart(2,'0');return h>0?`${h}:${String(m).padStart(2,'0')}:${s}`:`${m}:${s}`};

// linha 22 do protótipo
const W=id=>at.find(x=>x.id===id)||{name:id==='outro'?'Outro sistema':id};

// linha 23 do protótipo
const K=p=>p.recording??'zamp-expansao-2026-10-30';

// linha 24 do protótipo
const lt=id=>id?(G.find(p=>p.id===id)||GX.find(p=>p.id===id)):undefined;

// linha 25 do protótipo
const bt=id=>lt(id)?.name??id;

// linha 26 do protótipo
const overall=p=>{const v=p.steps.map(s=>s.validation);return v.includes('PENDENTE')?'PENDENTE':v.includes('INFERIDO')?'INFERIDO':'CONFIRMADO'};

// linha 27 do protótipo
const nrec=id=>X.find(r=>r.id===id);

// linha 28 do protótipo
const chaptersOf=pid=>X.flatMap(r=>r.chapters.filter(c=>c.procedureId===pid).map(c=>({recording:r.id,chapter:c})));

// linha 29 do protótipo
const dn=o=>`data-nav="${esc(JSON.stringify(o))}"`;

// linha 30 do protótipo
const jlink=(rec,t)=>JSON.stringify({aba:'gravacoes',gravacao:rec,t:t==null?null:String(Math.floor(t)),p:null,passo:null});

// linha 33 do protótipo
const Dt=[...et.map(e=>{const t=tt[e.id],r=lt(e.procedureId);return{id:'F-06:marco:'+e.id,source:'F-06',type:'marco',title:e.title,detail:e.observed,time:e.globalTime,seconds:z(e.globalTime),system:e.system,systemLabel:W(e.system).name,procedureId:e.procedureId,stepLinks:[],flow:r?.flow??null,validation:e.validation,images:t&&t.image?[{id:String(e.id),alt:t.description??e.title,caption:t.controls??e.title}]:[]}}),
...I.map(e=>{const a0=z(e.start),b0=z(e.end),links=R.flatMap(p=>p.steps.flatMap((s,i)=>s.time&&z(s.time)>=a0&&z(s.time)<b0?[{procedureId:p.id,index:i+1,time:s.time}]:[])),imgs=F.filter(f=>f.absoluteSeconds>=a0&&f.absoluteSeconds<b0),a=e.procedureId??links[0]?.procedureId,o=lt(a),s=o?.system??imgs[0]?.system??null;return{id:'F-07:intervalo:'+e.start,source:'F-07',type:'intervalo',title:e.title,detail:e.detail,time:e.start,endTime:e.end,seconds:a0,system:s,systemLabel:e.system,procedureId:a,stepLinks:links,flow:o?.flow??null,validation:o?overall(o):null,images:imgs.filter(f=>f.status==='publicada').map(f=>({id:f.id,alt:f.alt,caption:f.caption}))}})];

// linha 37 do protótipo
const NAV=[['hoje','Hoje'],['inbox','Inbox'],['projetos','Projetos'],['casos','Casos'],['tarefas','Tarefas'],['implantacoes','Implantações'],['mapa','Mapa'],['exportar','Exportar'],['caderno','Caderno'],['contatos','Contatos'],['notas','Notas'],['documentos','Documentos'],['tempo','Tempo'],['integracoes','Integrações'],['cadastros','Cadastros'],['configuracoes','Configurações']];

// linha 38 do protótipo
const mv={q:'',sis:'',fonte:'',flow:'',val:''};

// linha 38 do protótipo
let modal=null;

// linha 39 do protótipo
function parse(){const h=location.hash.slice(1)||'/caderno';const[p,qs]=h.split('?');return{route:p.replace(/^\//,'')||'caderno',q:new URLSearchParams(qs||'')}}

// linha 40 do protótipo
function nav(params,opt={}){const{route,q}=parse();const n=new URLSearchParams(q);for(const[k,v]of Object.entries(params)){v?n.set(k,v):n.delete(k)}const url='#/'+route+(n.toString()?'?'+n:'');if(opt.replace){history.replaceState(null,'',url);render()}else{if(location.hash===url)render();else location.hash=url}}

// linha 43 do protótipo
const badge=v=>`<span title="${esc(Ke[v])}" class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${VT[v]}">${Ge[v]}</span>`;

// linha 44 do protótipo
const evid=v=>`<span title="${esc(Je[v])}" class="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${HT[v]}">${esc(qe[v])}</span>`;

// linha 45 do protótipo
const emptyS=(t,d)=>`<div class="empty-state"><p class="font-medium">${esc(t)}</p><p class="text-sm text-muted-foreground">${esc(d)}</p></div>`;

// linha 46 do protótipo
const search=(id,ph,val)=>`<div class="relative mt-1"><svg class="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input id="${id}" type="search" class="field" style="padding-left:2.25rem" placeholder="${esc(ph)}" value="${esc(val)}"></div>`;

// linha 47 do protótipo
const select=(id,label,opts,val)=>`<div><label class="label" for="${id}">${label}</label><select id="${id}" class="field mt-1"><option value="">${label==='Validação'||label==='Fonte (opcional)'&&false?'Todas':'Todos'}</option>${opts.map(([v,l])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`;

// linha 48 do protótipo
const selectT=(id,label,opts,val)=>select(id,label,opts,val).replace('>Todos</option>','>Todas</option>');

// linha 49 do protótipo
const sysOpts=(only)=>at.filter(e=>!only||G.some(t=>t.system===e.id)).map(e=>[e.id,e.name]);

// linha 50 do protótipo
const flowOpts=Xe.map(e=>[e,V[e]]);

// linha 51 do protótipo
const valOpts=WE.map(e=>[e,Ge[e]]);

// linha 52 do protótipo
const IC={back:'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 19-7-7 7-7M19 12H5"/></svg>',next:'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12h14M12 5l7 7-7 7"/></svg>',play:'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/></svg>',chev:'<svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>',alert:'<svg class="mt-0.5 size-4 shrink-0 text-warning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>'};

// linha 55 do protótipo
function Q(h,id,cls,inner){const on=h.target===id;return`<div data-wf-id="${esc(id)}" ${on?'data-highlighted="true"':''} class="relative rounded-md ${on?'ring-2 ring-primary ring-offset-1 ring-offset-background':''} ${cls||''}">${on?`<span aria-hidden="true" class="absolute -top-2 -left-2 z-10 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">${h.step}</span>`:''}${inner}</div>`}

// linha 56 do protótipo
function fieldBlk(e){if(e.control==='checkbox')return`<span class="flex items-center gap-2 text-sm text-muted-foreground"><span class="size-3.5 rounded-sm border border-input" aria-hidden="true"></span>${esc(e.label)}</span>`;
return`<span class="mb-1 block text-xs text-muted-foreground">${e.required?'<span class="text-danger">* </span>':''}${esc(e.label)}${e.required===false?' (opcional)':''}</span><span class="flex h-8 items-center justify-between rounded-md border border-input px-2 text-sm ${e.control==='readonly'?'bg-muted text-muted-foreground':'bg-background'}"><span class="${e.value?'text-foreground':'text-muted-foreground'}">${esc(e.value??(e.control==='readonly'?'preenchido pelo sistema':''))}</span>${e.control==='select'?'<span aria-hidden="true">▾</span>':''}</span>`}

// linha 58 do protótipo
function blk(e,h){const t=(c,i)=>Q(h,e.id,c,i);const ttl=x=>x?`<p class="mb-1 text-xs font-medium text-muted-foreground">${esc(x)}</p>`:'';
switch(e.kind){
case'heading':return t('',`<h4 class="text-base font-semibold">${esc(e.text)}</h4>`);
case'text':return t('p-1',`<p class="text-sm text-muted-foreground">${esc(e.text)}</p>`);
case'menubar':return t('flex flex-wrap gap-1 bg-muted p-1',e.items.map(i=>Q(h,i.id,'px-2 py-1 text-sm text-foreground',`${esc(i.label)} <span aria-hidden="true">▾</span>`)).join(''));
case'search':return t('flex h-8 items-center gap-2 border border-input bg-background px-3 text-sm text-muted-foreground',`<span aria-hidden="true">⌕</span>${esc(e.placeholder)}`);
case'field':return t('p-1',fieldBlk(e));
case'button':return t('inline-block',`<span class="inline-flex h-8 items-center rounded-md px-4 text-sm font-medium ${e.tone==='secondary'?'border border-input bg-background text-foreground':'bg-primary text-primary-foreground'}">${esc(e.label)}</span>`);
case'tabs':return t('flex gap-1 border-b border-border',e.items.map(i=>Q(h,i.id,'px-3 py-1.5 text-sm text-foreground',esc(i.label))).join(''));
case'stepper':return t('flex flex-wrap gap-1 p-1',e.items.map((i,n)=>`<span class="rounded-md border px-2 py-1 text-xs ${n===0?'border-primary text-foreground':'border-border text-muted-foreground'}">${esc(i)}</span>`).join(''));
case'table':return t('overflow-x-auto',`<table class="w-full min-w-max border-collapse text-xs"><thead><tr>${e.columns.map(c=>`<th scope="col" class="border-b border-border px-2 py-1 text-left font-medium text-muted-foreground">${esc(c)}</th>`).join('')}</tr></thead><tbody>${e.rows.map(r=>`<tr class="border-b border-border/60">${r.map(c=>`<td class="px-2 py-1">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
case'list':return t('p-1',`${ttl(e.title)}<ul class="space-y-0.5">${e.items.map(i=>`<li>${Q(h,i.id,'px-2 py-1 text-sm',esc(i.label))}</li>`).join('')}</ul>`);
case'chips':return t('p-1',`${ttl(e.title)}<div class="flex flex-wrap gap-1">${e.items.map(i=>`<span class="rounded-full border border-border px-2 py-0.5 text-xs">${esc(i)}</span>`).join('')}</div>`);
case'notice':return t('border border-border bg-info-subtle p-2 text-sm',esc(e.text));
case'dialog':return t('mx-auto max-w-sm border border-border bg-card p-3',`<p class="text-sm font-semibold">${esc(e.title)}</p><p class="mt-1 text-xs text-muted-foreground">${esc(e.text)}</p><span class="mt-2 inline-flex h-7 items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground">${esc(e.button)}</span>`);
case'cards':return t('grid gap-2 sm:grid-cols-2',e.items.map(i=>`<div class="rounded-md border border-border p-2 text-xs">${esc(i)}</div>`).join(''));
case'group':return t('border border-border/60 p-2',`${e.label?ttl(e.label):''}<div class="grid gap-1 ${e.columns===2?'sm:grid-cols-2':'grid-cols-1'}">${e.children.map(c=>blk(c,h)).join('')}</div>`);
default:return''}}

// linha 76 do protótipo
function wire(screen,target,n){const h={target,step:n};return`<figure aria-label="Wireframe esquemático: ${esc(screen.title)}" class="overflow-hidden rounded-md border border-border bg-card"><div class="flex items-center gap-2 border-b border-border bg-muted px-3 py-1.5 text-xs text-muted-foreground"><span class="font-mono">${esc(screen.host)}</span><span aria-hidden="true">·</span><span class="truncate">${esc(screen.title)}</span></div><div id="wf-scroll" class="max-h-[32rem] space-y-2 overflow-y-auto p-3">${screen.blocks.map(b=>blk(b,h)).join('')}</div><figcaption class="border-t border-border px-3 py-1.5 text-xs text-muted-foreground">Representação esquemática, sem dados reais.</figcaption></figure>`}

// linha 77 do protótipo
function captureFig(c,hl){const sub=`${esc(W(c.system).name)} · gravação ${c.globalTime} · parte ${String(c.part).padStart(2,'0')} em ${Z(c.localSeconds)}`;
return`<figure id="captura-${esc(c.id)}" class="overflow-hidden rounded-md border ${hl?'ring-2 ring-ring':''}"><div role="note" class="flex items-start gap-2 border-b bg-muted/40 p-3 text-sm">${IC.alert}<div class="space-y-1"><p class="font-medium">${c.status==='publicada'?'Captura publicada (imagem não incluída neste protótipo)':esc(D.pt[c.status])}</p>${c.reason?`<p class="text-muted-foreground">${esc(c.reason)}</p>`:''}<p class="text-muted-foreground">Mostra: <span class="text-foreground">${esc(c.alt)}</span></p></div></div><figcaption class="space-y-0.5 p-3 text-sm"><span class="block font-medium">${esc(c.caption)}</span><span class="block text-xs text-muted-foreground">${sub}</span></figcaption></figure>`}

// linha 164 do protótipo
const TABS=[['procedimentos','Procedimentos'],['gravacoes','Gravações'],['sistemas','Sistemas'],['linha-do-tempo','Mapa visual'],['dados','Dados e papéis']];

// linha 165 do protótipo
function caderno(q){const aba=TABS.some(t=>t[0]===q.get('aba'))?q.get('aba'):'procedimentos';
const body={procedimentos:()=>q.get('p')&&!lt(q.get('p'))?`${emptyS('Procedimento não encontrado','O identificador deste link não existe no catálogo atual. Volte à lista e pesquise pelo sistema ou operação.')}<button class="btn btn-outline" ${dn({p:null,passo:null})}>Voltar aos procedimentos</button>`:q.get('p')?procView(lt(q.get('p')),Math.max(0,Number(q.get('passo')||1)-1)||0):procList(q),gravacoes:()=>tabGravacoes(q),sistemas:tabSistemas,'linha-do-tempo':()=>tabMapa(q),dados:()=>tabDados(q),pendencias:tabPendencias,cobertura:tabCobertura}[aba]();
return`<div class="space-y-6"><header class="max-w-3xl space-y-2"><h1 class="text-2xl font-semibold tracking-tight">Caderno Técnico Operacional</h1><p class="text-sm text-muted-foreground">Conhecimento reunido por sistema, procedimento e processo, com evidências das fontes ${ot.source} (${Fe(ot.date)}), ${ke.source} (${Fe(ke.date)}) e F-08 (04/11/2026). A origem é referência, não a estrutura: as gravações têm aba própria. Telas observadas e falas não equivalem a um procedimento homologado.</p></header>
<div><div role="tablist" class="tablist">${TABS.map(([v,l])=>`<button role="tab" class="tab" aria-selected="${v===aba}" ${dn({aba:v,p:null,passo:null,gravacao:null,t:null})}>${l}</button>`).join('')}</div><div class="space-y-4 pt-4" role="tabpanel">${body}</div></div></div>`}

// linha 169 do protótipo
function stub(name){return`<div class="space-y-2"><h1 class="text-2xl font-semibold tracking-tight">${esc(name)}</h1><div class="empty-state"><p class="font-medium">Fora do escopo deste protótipo</p><p class="text-sm text-muted-foreground">Este protótipo reproduz apenas o Caderno. As demais telas estão no site real.</p></div></div>`}

// linha 171 do protótipo
const IC2={search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="width:1rem;height:1rem;flex:none"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>',
link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
print:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/></svg>',
check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true" style="width:1rem;height:1rem;flex:none"><path d="m5 12 5 5 9-10"/></svg>'};

// linha 178 do protótipo
const SKEY='po-caderno-v2';

// linha 179 do protótipo
const ST=(()=>{let d={fav:[],rec:[],done:{}};try{const raw=localStorage.getItem(SKEY);if(raw){const o=JSON.parse(raw);d={fav:Array.isArray(o.fav)?o.fav:[],rec:Array.isArray(o.rec)?o.rec:[],done:o.done&&typeof o.done==='object'?o.done:{}}}}catch(e){}return d})();

// linha 180 do protótipo
const save=()=>{try{localStorage.setItem(SKEY,JSON.stringify(ST))}catch(e){}};

// linha 181 do protótipo
const isFav=id=>ST.fav.includes(id);

// linha 182 do protótipo
const toggleFav=id=>{ST.fav=isFav(id)?ST.fav.filter(x=>x!==id):[id,...ST.fav];save();return isFav(id)};

// linha 183 do protótipo
const doneSet=id=>ST.done[id]||[];

// linha 184 do protótipo
const isDone=(id,i)=>doneSet(id).includes(i);

// linha 185 do protótipo
const doneCount=p=>doneSet(p.id).filter(i=>i<p.steps.length).length;

// linha 186 do protótipo
const setDone=(id,i,v)=>{const s=new Set(doneSet(id));v?s.add(i):s.delete(i);ST.done[id]=[...s].sort((a,b)=>a-b);if(!ST.done[id].length)delete ST.done[id];save()};

// linha 187 do protótipo
const resumeIdx=p=>{const i=p.steps.findIndex((_,k)=>!isDone(p.id,k));return i<0?0:i};

// linha 188 do protótipo
let lastRecKey='';

// linha 189 do protótipo
function trackRecent(q){const id=q.get('p');const p=id&&lt(id);if(!p)return;const passo=Math.min(Math.max(1,Number(q.get('passo')||1)||1),p.steps.length);const key=id+'#'+passo;if(key===lastRecKey)return;lastRecKey=key;ST.rec=[{id,passo,ts:Date.now()},...ST.rec.filter(r=>r.id!==id)].slice(0,12);save()}

// linha 190 do protótipo
let lastList=[];

// linha 193 do protótipo
let toastT;

// linha 193 do protótipo
function toast(msg){let t=document.getElementById('po-toast');if(!t){t=document.createElement('div');t.id='po-toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=msg;t.style.display='';t.style.animation='none';void t.offsetWidth;t.style.animation='';clearTimeout(toastT);toastT=setTimeout(()=>{t.style.display='none'},2400)}

// linha 196 do protótipo
const timeAgo=ts=>{const m=Math.round((Date.now()-ts)/60000);if(m<1)return'agora';if(m<60)return`há ${m} min`;const h=Math.round(m/60);if(h<24)return`há ${h} h`;const d=Math.round(h/24);return d===1?'ontem':`há ${d} dias`};

// linha 216 do protótipo
function go(o,after){const n=new URLSearchParams();for(const[k,v]of Object.entries(o))if(v!=null&&v!=='')n.set(k,v);const url='#/caderno'+(n.toString()?'?'+n:'');if(location.hash===url)render();else location.hash=url;window.scrollTo(0,0);if(after)setTimeout(after,60)}

// linha 217 do protótipo
const flashEl=id=>{const el=document.getElementById(id);if(el){el.scrollIntoView({block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}};

// linha 220 do protótipo
const today=()=>{const d=new Date();return[String(d.getDate()).padStart(2,'0'),String(d.getMonth()+1).padStart(2,'0'),d.getFullYear()].join('/')};

// linha 221 do protótipo
const stamp=()=>today().split('/').reverse().join('-');

// linha 222 do protótipo
function csv(name,head,rows){const q=v=>{const s=String(v??'');return/[;"\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};const txt='﻿'+[head,...rows].map(r=>r.map(q).join(';')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}));a.download=`${name}-${stamp()}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast(`${rows.length} linhas exportadas (${a.download})`)}

// linha 223 do protótipo
const EXP={
'csv-procs':()=>csv('caderno-procedimentos',['ID','Sistema','Procedimento','Objetivo','Validação','Fluxo','Fonte','Passos','Passos feitos (este navegador)','Favorito','Lacunas'],(lastList.length?lastList:G).map(p=>[p.id,W(p.system).name,p.name,p.objective,Ge[overall(p)],p.flow?V[p.flow]:'',p.recording?Ae[K(p)]:'',p.steps.length,doneCount(p),isFav(p.id)?'Sim':'Não',(p.gaps||[]).join(' | ')])),
'csv-pend':()=>csv('caderno-pendencias',['Tipo','ID','Severidade','Item','Motivo / procedimento','Próximo passo'],[...Oe.map(v=>['Validação',v.id,v.severity,v.issue,v.reason,v.next]),...G.flatMap(p=>(p.gaps||[]).map(g=>['Lacuna',p.id,'',g,p.name,''])),...G.flatMap(p=>p.steps.map((s,i)=>s.validation!=='CONFIRMADO'?['Passo a confirmar',`${p.id} · passo ${i+1}`,Ge[s.validation],s.title,p.name,s.note||'']:null).filter(Boolean))]),
'csv-dados':()=>csv('caderno-dados',['Dado','Origem','Destino','Finalidade','Evidência','Fluxo','Observação','Procedimento'],L.map(r=>[r.data,r.source,r.target,r.purpose,qe[r.evidence]||r.evidence,V[r.flow]||r.flow||'',r.note||'',bt(r.procedureId)]))};

// linha 229 do protótipo
function printProc(p){let root=document.getElementById('print-root');if(!root){root=document.createElement('div');root.id='print-root';document.body.appendChild(root)}
root.innerHTML=`<article class="pr"><p class="meta">Faiston Fidax · Caderno Técnico Operacional · ${esc(p.path.join(' › '))}</p><h1>${esc(p.name)}</h1><p class="meta">Sistema: ${esc(W(p.system).name)} · Validação: ${esc(Ge[overall(p)])}${p.flow?` · Fluxo: ${esc(V[p.flow])}`:''}${p.reviewedAt?` · Revisado em ${esc(Fe(p.reviewedAt))}`:''}</p><p>${esc(p.objective)}</p>
${p.prerequisites?.length?`<h2>Antes de começar</h2><ul>${p.prerequisites.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
<h2>Passo a passo</h2><table><thead><tr><th style="width:2rem">#</th><th>Passo</th><th style="width:6.5rem">Validação</th><th style="width:3rem">Feito</th></tr></thead><tbody>${p.steps.map((s,i)=>`<tr><td>${i+1}</td><td><strong>${esc(Ze[s.action]||'')}${Ze[s.action]?': ':''}${esc(s.title)}</strong>${s.body?`<br>${esc(s.body)}`:''}${s.value?`<br>Valor: <code>${esc(s.value)}</code>`:''}${s.origin||s.destination?`<br>De: ${esc(s.origin||'—')} · Para: ${esc(s.destination||'—')}`:''}${s.note?`<br><em>Obs.: ${esc(s.note)}</em>`:''}</td><td>${esc(Ge[s.validation])}</td><td>${isDone(p.id,i)?'☑':'☐'}</td></tr>`).join('')}</tbody></table>
${p.decisions?.length?`<h2>Decisões, exceções e avisos</h2><ul>${p.decisions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
${p.gaps?.length?`<h2>O que ainda falta confirmar</h2><ul>${p.gaps.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
<p class="foot">Documento interno gerado em ${today()} a partir do Caderno (${esc(p.id)}). Passos marcados como “Inferido” ou “Pendente” não são procedimento homologado.</p></article>`;
window.print()}

// linha 239 do protótipo
function copyText(t){const ok=()=>toast('Link copiado');const fb=()=>{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){toast('Não foi possível copiar')}a.remove()};if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,fb);else fb()}

// linha 242 do protótipo
let IDX=null;

// linha 243 do protótipo
function buildIdx(){const it=[];
G.forEach(p=>{it.push({g:'Procedimentos',ic:'P',t:p.name,s:`${W(p.system).name} · ${p.steps.length} passos · ${Ge[overall(p)]}`,h:J([p.name,p.objective,W(p.system).name,p.category,p.subcategory,...(p.keywords||[]),...(p.path||[])].join(' ')),w:4,go:()=>go({p:p.id,passo:String(resumeIdx(p)+1)})});
 p.steps.forEach((s,i)=>it.push({g:'Passos',ic:String(i+1),t:s.title,s:`${p.name} · passo ${i+1}`,h:J([s.title,s.body,s.value,s.note].join(' ')),w:1,go:()=>go({p:p.id,passo:String(i+1)})}))});
at.forEach(e=>{const n=G.filter(p=>p.system===e.id).length;it.push({g:'Sistemas',ic:'S',t:e.name,s:n?`${n} procedimento${n>1?'s':''}${e.host?' · '+e.host:''}`:(e.host||e.purpose||''),h:J([e.name,e.host,e.purpose].join(' ')),w:3,go:()=>n?go({sistema:e.id}):go({aba:'sistemas',sis:e.id})})});
X.forEach(r=>{it.push({g:'Gravações',ic:'▶',t:r.title,s:`${r.source} · ${Fe(r.date)} · ${r.chapters.length} capítulos`,h:J([r.title,r.source,r.description].join(' ')),w:2,go:()=>go({aba:'gravacoes',gravacao:r.id})});
 r.chapters.forEach(c=>it.push({g:'Gravações',ic:'▶',t:c.title,s:`${r.source} · ${Z(c.startSeconds)}${c.summary?' · '+c.summary:''}`,h:J([c.title,c.summary].join(' ')),w:1,go:()=>go({aba:'gravacoes',gravacao:r.id,t:String(c.startSeconds)})}))});
L.forEach(r=>it.push({g:'Dados',ic:'D',t:r.data,s:`${r.source} → ${r.target}`,h:J([r.data,r.source,r.target,r.purpose].join(' ')),w:1,go:()=>go({aba:'dados',dq:r.data})}));

[['procedimentos','Procedimentos'],['gravacoes','Gravações'],['sistemas','Sistemas'],['linha-do-tempo','Mapa visual'],['dados','Dados e papéis']].forEach(([a,l])=>it.push({g:'Ir para',ic:'→',t:l,s:'Aba do Caderno',h:J(l+' aba ir'),w:0,go:()=>go({aba:a})}));
it.push({g:'Ações',ic:'◐',t:'Alternar tema claro/escuro',s:'Preferência salva neste navegador',h:J('tema claro escuro dark light modo'),w:0,go:()=>toggleTheme()});
return it}

// linha 254 do protótipo
const ck={open:false,q:'',sel:0,res:[]};

// linha 255 do protótipo
const hl=(txt,terms)=>{let h=esc(txt);if(!terms.length)return h;const src=J(txt);const marks=[];terms.forEach(t=>{const i=src.indexOf(t);if(i>=0)marks.push([i,i+t.length])});if(!marks.length)return h;marks.sort((a,b)=>a[0]-b[0]);let out='',pos=0;for(const[a,b]of marks){if(a<pos)continue;out+=esc(txt.slice(pos,a))+'<mark>'+esc(txt.slice(a,b))+'</mark>';pos=b}return out+esc(txt.slice(pos))};

// linha 256 do protótipo
function ckSearch(){IDX=IDX||buildIdx();const terms=J(ck.q).split(/\s+/).filter(Boolean);
if(!terms.length){const rec=ST.rec.map(r=>lt(r.id)).filter(Boolean).slice(0,5).map(p=>({g:'Recentes',ic:'↺',t:p.name,s:`${W(p.system).name} · ${doneCount(p)}/${p.steps.length} feitos`,go:()=>go({p:p.id,passo:String(resumeIdx(p)+1)})}));const fav=ST.fav.map(lt).filter(Boolean).slice(0,5).map(p=>({g:'Favoritos',ic:'★',t:p.name,s:W(p.system).name,go:()=>go({p:p.id,passo:String(resumeIdx(p)+1)})}));ck.res=[...fav,...rec,...IDX.filter(x=>x.g==='Ir para'||x.g==='Ações')];ck.terms=[];return}
const qn=J(ck.q);const sc=IDX.map(x=>{if(!terms.every(t=>x.h.includes(t)||J(x.t).includes(t)))return null;const tn=J(x.t);let v=x.w;if(tn===qn)v+=10;else if(tn.startsWith(qn))v+=6;else if(terms.every(t=>tn.includes(t)))v+=4;return{x,v}}).filter(Boolean).sort((a,b)=>b.v-a.v);
const per={};ck.res=sc.filter(({x})=>(per[x.g]=(per[x.g]||0)+1)<=(x.g==='Passos'?8:6)).map(o=>o.x);
const order=['Ir para','Procedimentos','Sistemas','Passos','Gravações','Dados','Pendências','Ações'];ck.res.sort((a,b)=>order.indexOf(a.g)-order.indexOf(b.g));ck.terms=terms}

// linha 261 do protótipo
function ckRender(){let root=document.getElementById('cmdk-root');if(!root){root=document.createElement('div');root.id='cmdk-root';document.body.appendChild(root)}
if(!ck.open){root.innerHTML='';return}
const first=!root.firstChild;
if(first)root.innerHTML=`<div class="ck-back" id="ck-back"><div class="ck" role="dialog" aria-modal="true" aria-label="Buscar no Caderno"><div class="ck-in">${IC2.search}<input id="cmdk-q" type="text" autocomplete="off" spellcheck="false" placeholder="Buscar procedimento, passo, sistema, gravação, dado…" role="combobox" aria-expanded="true" aria-controls="ck-list" aria-autocomplete="list"><kbd>Esc</kbd></div><ul class="ck-list" id="ck-list" role="listbox"></ul><div class="ck-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> escolher</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Esc</kbd> fechar</span></div></div></div>`;
const ul=document.getElementById('ck-list');let g='',html='';
if(!ck.res.length)html=`<li class="ck-empty">Nada encontrado para “${esc(ck.q)}”. Tente outra palavra.</li>`;
ck.res.forEach((x,i)=>{if(x.g!==g){g=x.g;html+=`<li class="ck-grp" role="presentation">${esc(g)}</li>`}html+=`<li class="ck-item" role="option" id="ck-o${i}" data-ck="${i}" aria-selected="${i===ck.sel}"><span class="ck-ic" aria-hidden="true">${esc(x.ic)}</span><span class="ck-tx"><b>${hl(x.t,ck.terms||[])}</b><small>${esc(x.s||'')}</small></span></li>`});
ul.innerHTML=html;const inp=document.getElementById('cmdk-q');inp.setAttribute('aria-activedescendant',ck.res.length?'ck-o'+ck.sel:'');
const cur=document.getElementById('ck-o'+ck.sel);if(cur)cur.scrollIntoView({block:'nearest'});if(first){inp.value=ck.q;inp.focus()}}

// linha 270 do protótipo
let ckReturn=null;

// linha 271 do protótipo
function ckOpen(){if(ck.open)return;ckReturn=document.activeElement;ck.open=true;ck.q='';ck.sel=0;ckSearch();ckRender()}

// linha 272 do protótipo
function ckClose(){ck.open=false;ckRender();if(ckReturn&&document.contains(ckReturn))try{ckReturn.focus()}catch(e){}}

// linha 273 do protótipo
function ckPick(i){const x=ck.res[i];if(!x)return;ckClose();x.go()}

// linha 276 do protótipo
function toggleTheme(){const m=document.documentElement.dataset.mode==='dark'?'light':'dark';document.documentElement.dataset.mode="light";try{localStorage.setItem('po-mode',m)}catch(e){}render();toast(m==='dark'?'Tema escuro ativado':'Tema claro ativado')}

// linha 279 do protótipo
document.addEventListener('click',e=>{
 const o=e.target.closest('[data-ck]');if(o){ckPick(+o.dataset.ck);return}
 if(e.target.id==='ck-back'){ckClose();return}
 const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
 if(a==='cmdk')ckOpen();
 else if(a==='theme')toggleTheme();
 else if(a==='fav'){const on=toggleFav(id);render();toast(on?'Adicionado aos favoritos':'Removido dos favoritos')}
 else if(a==='fav-only'){const{q}=parse();nav({fav:q.get('fav')==='1'?null:'1'},{replace:true})}
 else if(a==='done'){const i=+b.dataset.i;setDone(id,i,!isDone(id,i));render()}
 else if(a==='done-next'){const i=+b.dataset.i,p=lt(id);setDone(id,i,true);if(i<p.steps.length-1){nav({passo:String(i+2)})}else{render();toast('Procedimento concluído')}}
 else if(a==='reset'){if(confirm('Apagar o progresso deste procedimento neste navegador?')){delete ST.done[id];save();render();toast('Progresso reiniciado')}}
 else if(a==='copy-link')copyText(location.href);
 else if(a==='print')printProc(lt(id));
 else if(EXP[a])EXP[a]()});

// linha 293 do protótipo
document.addEventListener('input',e=>{if(e.target.id==='cmdk-q'){ck.q=e.target.value;ck.sel=0;ckSearch();ckRender()}});

// linha 294 do protótipo
document.addEventListener('mousemove',e=>{const o=e.target.closest&&e.target.closest('[data-ck]');if(o&&+o.dataset.ck!==ck.sel){ck.sel=+o.dataset.ck;document.querySelectorAll('.ck-item').forEach(el=>el.setAttribute('aria-selected',el.dataset.ck==ck.sel));document.getElementById('cmdk-q')?.setAttribute('aria-activedescendant','ck-o'+ck.sel)}});

// linha 295 do protótipo
document.addEventListener('keydown',e=>{
 if(ck.open){if(e.key==='Escape'){e.preventDefault();ckClose()}else if(e.key==='ArrowDown'){e.preventDefault();ck.sel=Math.min(ck.res.length-1,ck.sel+1);ckRender()}else if(e.key==='ArrowUp'){e.preventDefault();ck.sel=Math.max(0,ck.sel-1);ckRender()}else if(e.key==='Enter'){e.preventDefault();ckPick(ck.sel)}else if(e.key==='Tab'){e.preventDefault()}return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();ckOpen();return}
 const tg=e.target,typing=tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable);if(typing||e.ctrlKey||e.metaKey||e.altKey||modal)return;
 if(e.key==='/'){e.preventDefault();ckOpen();return}
 const{route,q}=parse();const p=route==='caderno'&&lt(q.get('p'));if(!p)return;
 const c=Math.min(Math.max(0,Number(q.get('passo')||1)-1),p.steps.length-1);
 if(e.key==='ArrowRight'&&c<p.steps.length-1){e.preventDefault();nav({passo:String(c+2)})}
 else if(e.key==='ArrowLeft'&&c>0){e.preventDefault();nav({passo:String(c)})}
 else if(e.key==='m'||e.key==='M'){e.preventDefault();setDone(p.id,c,!isDone(p.id,c));render();toast(isDone(p.id,c)?`Passo ${c+1} marcado como feito`:`Passo ${c+1} desmarcado`)}});

// linha 307 do protótipo
const I3={home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>',list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',play:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',sys:'<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>',map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',data:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',flag:'<path d="M5 21V4h11l-2 4 2 4H5"/>',pie:'<path d="M12 3v9h9A9 9 0 1 1 12 3z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',star:'<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',print:'<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>',reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',back:'<path d="M19 12H5M11 18l-6-6 6-6"/>',check:'<path d="m5 12 5 5 9-10"/>',side:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'};

// linha 308 do protótipo
const ic=(k,c='')=>`<svg class="i3 ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I3[k]}</svg>`;

// linha 309 do protótipo
const SEC=[['inicio','Início','home'],['procedimentos','Biblioteca','book'],['demandas','Demandas','task'],['linha-do-tempo','Mapa','map'],['implantacoes','Implantações','rocket']];

// linha 310 do protótipo
const SECT={inicio:'Início',procedimentos:'Procedimentos',demandas:'Demandas',ajuda:'Guia de uso',gravacoes:'Gravações',sistemas:'Sistemas','linha-do-tempo':'Mapa visual',implantacoes:'Implantações',dados:'Dados e papéis',pendencias:'Pendências',cobertura:'Cobertura'};

// linha 311 do protótipo
let railOpen=true;

// linha 311 do protótipo
try{railOpen=localStorage.getItem('po-rail')!=='0'}catch(e){}

// linha 314 do protótipo
function shell3(route,content){const{q}=parse();const focus=!!lt(q.get('p'));const aba=SECT[q.get('aba')]?q.get('aba'):'inicio';const dark=document.documentElement.dataset.mode==='dark';
return`<div class="s3 ${focus?'is-focus':''}"><aside class="r3" aria-label="Seções do Caderno"><a class="r3-logo" href="#/caderno" aria-label="Fidax · Caderno"><img class="lg-l" alt="" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIwIiB5MT0iMSIgeDI9IjEiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMyMjI2QzAiLz48c3RvcCBvZmZzZXQ9Ii4zNSIgc3RvcC1jb2xvcj0iIzAwNTRFQyIvPjxzdG9wIG9mZnNldD0iLjg1IiBzdG9wLWNvbG9yPSIjMDBGQUZCIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9Im0iIHgxPSIwIiB5MT0iMSIgeDI9IjEiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiM5NjBBOUMiLz48c3RvcCBvZmZzZXQ9Ii40IiBzdG9wLWNvbG9yPSIjRkQxMUE0Ii8+PHN0b3Agb2Zmc2V0PSIuODUiIHN0b3AtY29sb3I9IiNGRDU2NjUiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cGF0aCBkPSJNMTYgNjBMNTAgMjhMODQgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0idXJsKCNhKSIgc3Ryb2tlLXdpZHRoPSIxNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTTE2IDg2TDUwIDU0TDg0IDg2IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjbSkiIHN0cm9rZS13aWR0aD0iMTUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjwvc3ZnPg=="><img class="lg-d" alt="" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIwIiB5MT0iMSIgeDI9IjEiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMyMjI2QzAiLz48c3RvcCBvZmZzZXQ9Ii4zNSIgc3RvcC1jb2xvcj0iIzAwNTRFQyIvPjxzdG9wIG9mZnNldD0iLjg1IiBzdG9wLWNvbG9yPSIjMDBGQUZCIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9Im0iIHgxPSIwIiB5MT0iMSIgeDI9IjEiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiM5NjBBOUMiLz48c3RvcCBvZmZzZXQ9Ii40IiBzdG9wLWNvbG9yPSIjRkQxMUE0Ii8+PHN0b3Agb2Zmc2V0PSIuODUiIHN0b3AtY29sb3I9IiNGRDU2NjUiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cGF0aCBkPSJNMTYgNjBMNTAgMjhMODQgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0idXJsKCNhKSIgc3Ryb2tlLXdpZHRoPSIxNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTTE2IDg2TDUwIDU0TDg0IDg2IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjbSkiIHN0cm9rZS13aWR0aD0iMTUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjwvc3ZnPg=="><span class="r3-wm"><b>Fidax</b><small>Caderno Técnico Operacional</small></span></a><nav class="r3-nav">${SEC.map(([k,l,i])=>`<a href="#/caderno?aba=${k}" ${!focus&&rdAtivo(k,aba)?'aria-current="page"':''} title="${l}">${ic(i)}<span>${l}</span></a>`).join('')}</nav><div class="r3-foot"><button type="button" data-act="cmdk" title="Buscar (Ctrl K)">${ic('search')}<span>Buscar</span></button><button type="button" data-tut="guia" title="Guia de uso">${ic("help")}<span>Ajuda</span></button><button type="button" data-act="theme" title="${dark?'Tema claro':'Tema escuro'}">${ic(dark?'sun':'moon')}<span>Tema</span></button>${sairLateral()}</div></aside>
<main class="m3">${focus?content:`<header class="t3"><div class="t3-crumb"><span>Fidax · Caderno Técnico Operacional</span>${aba!=='inicio'?`<b>/ ${rdGrupo.includes(aba)?'Biblioteca / ':''}${SECT[aba]}</b>`:''}</div><div class="t3-r">${contaTopo()}<button type="button" class="t3-search" data-act="cmdk">${ic('search')}<span>Buscar em tudo</span><kbd>Ctrl K</kbd></button></div></header><div class="pg3 pg-${aba}">${rdSub(aba)}${content}</div>`}</main></div>`}

// linha 319 do protótipo
function caderno3(q){const id=q.get('p');if(id){const p=lt(id);if(!p)return`<div class="pg3">${emptyS('Procedimento não encontrado','O identificador deste link não existe no catálogo atual.')}<p><a class="btn btn-outline" href="#/caderno">Voltar ao início</a></p></div>`;return focusView(p,Math.max(0,Number(q.get('passo')||1)-1)||0)}
const aba=SECT[q.get('aba')]?q.get('aba'):'inicio';
if(aba==='inicio')return homeView();
const head=(t,d)=>`<div class="ph3"><h1>${t}</h1>${d?`<p>${d}</p>`:''}</div>`;
return{procedimentos:()=>q.get('novo')?iaComposer():hd4('Catálogo','Procedimentos','Os criados pelo time e o catálogo vindo das gravações.')+rdKpisProc()+procNovo(q),demandas:()=>demandasView(q),ajuda:()=>ajudaView(q),gravacoes:()=>gravView(q),sistemas:()=>tabSistemas4(q),'linha-do-tempo':()=>mapaView(q),implantacoes:()=>implView(q),dados:()=>tabDados4(q),pendencias:tabPendencias4,cobertura:tabCobertura4}[aba]()}

// linha 403 do protótipo
function copyMsg(t,msg){const ok=()=>toast(msg);const fb=()=>{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){toast('Não foi possível copiar')}a.remove()};if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,fb);else fb()}

// linha 404 do protótipo
function setAsk(v){askQ=v;const r=document.getElementById('ask-res');if(r)r.innerHTML=askResults()}

// linha 405 do protótipo
document.addEventListener('click',e=>{const a=e.target.closest('[data-ask]');if(a){const inp=document.getElementById('ask-q');if(inp){inp.value=a.dataset.ask;inp.focus()}setAsk(a.dataset.ask);return}
const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='rail'){railOpen=!railOpen;try{localStorage.setItem('po-rail',railOpen?'1':'0')}catch(x){}render()}else if(b.dataset.act==='copy-val')copyMsg(b.dataset.v,'Valor copiado')});

// linha 407 do protótipo
document.addEventListener('input',e=>{if(e.target.id==='ask-q')setAsk(e.target.value)});

// linha 408 do protótipo
let viewKey=(()=>{const{q}=parse();return(q.get('aba')||'')+'|'+(q.get('p')||'')+'|'+(q.get('gravacao')||'')})();

// linha 409 do protótipo
addEventListener('hashchange',()=>{const{q}=parse();const k=(q.get('aba')||'')+'|'+(q.get('p')||'')+'|'+(q.get('gravacao')||'');if(k!==viewKey){viewKey=k;window.scrollTo(0,0)}});

// linha 410 do protótipo
document.addEventListener('keydown',e=>{if(ck.open||modal)return;
 if(e.target.id==='ask-q'){if(e.key==='Enter'){const f=document.querySelector('#ask-res .ax a');if(f){e.preventDefault();f.click()}}else if(e.key==='Escape'){e.target.value='';setAsk('')}return}
 const tg=e.target;if(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
 const{q}=parse();const p=lt(q.get('p'));if(!p)return;
 if(e.key===' '&&!/^(BUTTON|A)$/.test(tg.tagName)){e.preventDefault();const c=Math.min(Math.max(0,Number(q.get('passo')||1)-1),p.steps.length-1);setDone(p.id,c,!isDone(p.id,c));render()}
 else if(e.key==='Escape'){e.preventDefault();nav({p:null,passo:null})}});

// linha 418 do protótipo
const VC=v=>v==='CONFIRMADO'?'ok':v==='INFERIDO'?'warn':v==='PENDENTE'?'bad':'none';

// linha 419 do protótipo
const ini=s=>String(s).replace(/[^A-Za-zÀ-ú0-9 ]/g,' ').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();

// linha 420 do protótipo
const hd4=(eyebrow,title,desc,right='')=>`<header class="h4x"><div><div class="lbl3">${eyebrow}</div><h1>${title}</h1>${desc?`<p>${desc}</p>`:''}</div>${right?`<div class="h4x-r">${right}</div>`:''}</header>`;

// linha 421 do protótipo
const legend4=()=>`<div class="lg4" aria-label="Legenda"><span><i class="sw ok"></i>Confirmado</span><span><i class="sw warn"></i>Inferido</span><span><i class="sw bad"></i>Pendente</span></div>`;

// linha 422 do protótipo
const stackBar=(c,title='')=>{const t=c.CONFIRMADO+c.INFERIDO+c.PENDENTE||1;return`<div class="sb4" role="img" aria-label="${title}${c.CONFIRMADO} confirmados, ${c.INFERIDO} inferidos, ${c.PENDENTE} pendentes">${[['CONFIRMADO','ok','confirmados'],['INFERIDO','warn','inferidos'],['PENDENTE','bad','pendentes']].map(([k,cl,l])=>c[k]?`<span class="${cl}" style="flex:${c[k]}" title="${c[k]} ${l} (${Math.round(c[k]/t*100)}%)"></span>`:'').join('')}</div>`};

// linha 423 do protótipo
const stepCount=ps=>{const c={CONFIRMADO:0,INFERIDO:0,PENDENTE:0};ps.forEach(p=>p.steps.forEach(s=>c[s.validation]++));return c};

// linha 424 do protótipo
const pLink=(p,base)=>`#/caderno?${base}&p=${encodeURIComponent(p.id)}&passo=${resumeIdx(p)+1}`;

// linha 505 do protótipo
document.addEventListener('click',e=>{const pk=e.target.closest('[data-mv-pick]');if(pk){mv.pick=+pk.dataset.mvPick;render();const el=document.getElementById('mvc-'+mv.pick);if(el){el.scrollIntoView({block:'center',behavior:'smooth'})}return}
const sg=e.target.closest('[data-mv-src]');if(sg){mv.fonte=sg.dataset.mvSrc;render();return}
const j=e.target.closest('[data-jump]');if(j){document.getElementById(j.dataset.jump)?.scrollIntoView({behavior:'smooth',block:'start'})}});

// linha 663 do protótipo
const PAPEL_L={leitor:'Leitor',editor:'Editor',revisor:'Revisor',admin:'Administrador'};

// linha 664 do protótipo
function contaTopo(){return rdUser()}

// linha 665 do protótipo
I3.out='<path d="M9 21H5V3h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>';

// linha 666 do protótipo
function sairLateral(){if(DEMO||!AUTH.user)return'';return`<button type="button" data-ia="sair" title="Sair (${esc(AUTH.user.email)})">${ic('out')}<span>Sair</span></button>`}

// linha 989 do protótipo
I3.help='<circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1 1-1.1 1.7M12 17h.01"/>';

// linha 990 do protótipo
const TUT_KEY='po-tutorial-v1';

// linha 991 do protótipo
const TUT_PASSOS=[
{aba:'inicio',t:'Bem-vindo ao Fidax',x:['Aqui o time <b>consulta, cria e acompanha</b> processos, demandas e lojas.','Este passeio leva cerca de um minuto. Você pode pular agora e rever quando quiser pelo botão <b>Ajuda</b> do menu.']},
{aba:'inicio',t:'Comece pela pergunta',x:['Na página inicial, escreva <b>o que você precisa fazer</b> (por exemplo, “pedir acesso para loja nova”) e o sistema mostra os procedimentos que respondem.','Em qualquer tela, o botão <b>Buscar</b> (ou Ctrl K) procura em tudo.']},
{aba:'procedimentos',t:'Biblioteca: procedimentos',x:['A <b>Biblioteca</b> reúne Procedimentos, Sistemas, Gravações e Dados: use a barra de abas no topo para trocar entre elas.','Abra um procedimento para ver o <b>passo a passo</b>, com a linha do tempo dos passos.','Para criar o seu, use <b>Novo procedimento</b>: em branco, a partir de um modelo ou copiando um existente. Seu rascunho é salvo sozinho.']},
{aba:'demandas',t:'Demandas do time',x:['Funciona como um quadro de cartões: <b>quadros, listas e cartões</b>. Use <b>Novo cartão</b> para registrar uma tarefa e <b>arraste</b> entre as listas conforme ela avança.','Dentro do cartão há prazo, etiquetas, membros, checklist e comentários. Em <b>Minhas tarefas</b> você vê só o que é seu, e o <b>Calendário</b> mostra os prazos.']},
{aba:'gravacoes',t:'Consultar o que foi levantado',x:['<b>Gravações, Sistemas e Dados</b> (na Biblioteca), mais <b>Pendências e Cobertura</b>, mostram o que foi observado nas reuniões: as telas, por onde a informação passa, o que ainda falta confirmar e o quanto já está coberto.','São consultas: use para entender o contexto de um processo.']},
{aba:'linha-do-tempo',t:'Mapa de lojas',x:['O mapa do Brasil mostra <b>quantas lojas há em cada estado</b>. Clique num estado para ver as lojas dele.','Use <b>Cadastrar loja</b> para incluir uma nova. Coloque só dados da loja, nunca dados pessoais de clientes ou colaboradores.']},
{aba:'implantacoes',t:'Implantações',x:['Acompanhe as lojas em implantação: <b>etapa, inauguração, risco, montadora e pendências</b>. É o mesmo cadastro do Mapa: a loja aparece aqui quando tem uma etapa.','Clique no círculo de uma loja para ver o estado no mapa e cadastrar as <b>pendências</b> dela.']},
{aba:'inicio',t:'Tudo pronto',x:['Dicas finais: o botão <b>Tema</b> alterna entre fundo branco e escuro, e funciona bem no celular.','Se o seu acesso for de leitura, você consulta tudo, mas criar e editar depende de ter perfil de editor. Para aprender cada área em detalhe, abra o <b>Guia de uso</b> pelo botão <b>Ajuda</b> do menu.']}];

// linha 1000 do protótipo
const TUT={on:false,i:0};

// linha 1001 do protótipo
function tutVisto(){try{return localStorage.getItem(TUT_KEY)==='1'}catch(e){return false}}

// linha 1002 do protótipo
function tutMarcar(){try{localStorage.setItem(TUT_KEY,'1')}catch(e){}}

// linha 1003 do protótipo
function tutDestaque(){document.querySelectorAll('.tut-hl').forEach(n=>n.classList.remove('tut-hl'));if(!TUT.on)return;const a=TUT_PASSOS[TUT.i].aba;document.querySelectorAll('.r3-nav a').forEach(n=>{if((n.getAttribute('href')||'').endsWith('aba='+a))n.classList.add('tut-hl')})}

// linha 1004 do protótipo
function tutRender(){let el=document.getElementById('tut');
if(!TUT.on){if(el)el.remove();tutDestaque();return}
const p=TUT_PASSOS[TUT.i],ult=TUT.i===TUT_PASSOS.length-1;
if(!el){el=document.createElement('div');el.id='tut';document.body.appendChild(el)}
el.innerHTML=`<section class="tut-card" role="dialog" aria-labelledby="tut-t" aria-live="polite"><div class="tut-top"><span class="cap3">Passo ${TUT.i+1} de ${TUT_PASSOS.length}</span><button type="button" class="fx-tool" data-tut="pular" aria-label="Fechar o tutorial">${ic('x')}</button></div>
<h2 id="tut-t">${p.t}</h2>${p.x.map(t=>`<p>${t}</p>`).join('')}
<div class="tut-dots" aria-hidden="true">${TUT_PASSOS.map((_,k)=>`<i class="${k===TUT.i?'on':k<TUT.i?'ok':''}"></i>`).join('')}</div>
<div class="fx-acts"><button type="button" class="btn3 sm" data-tut="ant" ${TUT.i?'':'disabled'}>Voltar</button>${ult?'<button type="button" class="btn3 pri sm" data-tut="fim-guia" id="tut-ok">Abrir o guia completo</button><button type="button" class="btn3 sm" data-tut="fim">Concluir</button>':'<button type="button" class="btn3 pri sm" data-tut="prox" id="tut-ok">Próximo</button><button type="button" class="btn3 sm" data-tut="pular">Pular tutorial</button>'}</div></section>`;
setTimeout(tutDestaque,150)}

// linha 1013 do protótipo
function tutIr(i){TUT.i=Math.max(0,Math.min(TUT_PASSOS.length-1,i));const a=TUT_PASSOS[TUT.i].aba;go({aba:a});tutRender();setTimeout(()=>document.getElementById('tut-ok')?.focus(),60)}

// linha 1014 do protótipo
function tutAbrir(){TUT.on=true;tutIr(0)}

// linha 1015 do protótipo
function tutFechar(){TUT.on=false;tutMarcar();tutRender();go({aba:'inicio'})}

// linha 1016 do protótipo
document.addEventListener('click',e=>{const b=e.target.closest('[data-tut]');if(!b)return;const a=b.dataset.tut;
if(a==='abrir')tutAbrir();else if(a==='prox')tutIr(TUT.i+1);else if(a==='ant')tutIr(TUT.i-1);else if(a==='fim-guia'){TUT.on=false;tutMarcar();tutRender();go({aba:'ajuda'})}else if(a==='pular'||a==='fim'){TUT.on=false;tutMarcar();tutRender()}});

// linha 1018 do protótipo
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&TUT.on&&!document.querySelector('.dm-ov,.cmdk,[role=dialog]:not(.tut-card)')){TUT.on=false;tutMarcar();tutRender()}});

// linha 1019 do protótipo
addEventListener('hashchange',()=>setTimeout(tutDestaque,150));

// linha 1021 do protótipo
(function(){if(tutVisto())return;let n=0;const t=setInterval(()=>{n++;if(n>120){clearInterval(t);return}
if(!document.querySelector('.s3')||!(DEMO||AUTH.user))return;clearInterval(t);if(!tutVisto())tutAbrir()},1000)})();

// linha 1435 do protótipo
(function(){try{const cores={inicio:'v',procedimentos:'v',demandas:'v',gravacoes:'v',sistemas:'v','linha-do-tempo':'b',dados:'b',pendencias:'v',cobertura:'v',ajuda:'v'};
const extra={ajuda:'help'};let css='';
SEC.concat([['ajuda','Ajuda','help'],['sistemas','Sistemas','sys'],['gravacoes','Gravações','play'],['dados','Dados',"data"],['procedimentos','Procedimentos',"list"]]).forEach(([k,,i])=>{const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I3[i]||''}</svg>`;
css+=`.pg-${k} .h4x::before,.pg-${k}>.ph3:first-child::before{display:block;background-image:url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}"),var(--rd-g)}`});
const st=document.createElement('style');st.id='rd-icons';st.textContent=css;document.head.appendChild(st)}catch(e){}})();

// linha 1442 do protótipo
const rdKpis=it=>`<div class="rd-kpis">${it.map(x=>`<div class="rd-kpi"><span class="rd-ki ${x.c||'v'}">${ic(x.i)}</span><div class="rd-kt"><small>${esc(x.t)}</small><b>${esc(String(x.n))}</b>${x.s?`<em>${esc(x.s)}</em>`:''}</div></div>`).join('')}</div>`;

// linha 1444 do protótipo
function rdUser(){const L={leitor:'Leitor',editor:'Editor',revisor:'Revisor',admin:'Administrador'};
if(DEMO)return`<span class="rd-user" title="Modo demonstração"><span class="rd-av">D</span><span class="rd-un"><b>Demonstração</b><small>Dados só neste navegador</small></span></span>`;
if(!AUTH.user)return'';const nome=(AUTH.nome||'').trim();const ini=(nome?nome.split(/\s+/).map(x=>x[0]).slice(0,2).join(''):'U').toUpperCase();
return`<span class="rd-user"><span class="rd-av">${esc(ini)}</span><span class="rd-un"><b>${esc(nome||'Minha conta')}</b><small>${esc(L[AUTH.papel]||AUTH.papel||'')}</small></span></span>`}

// linha 1450 do protótipo
const rdProcsTodos=()=>[...G,...(typeof GX!=='undefined'?GX:[])];

// linha 1451 do protótipo
const rdPassos=ps=>{const c={CONFIRMADO:0,INFERIDO:0,PENDENTE:0};ps.forEach(p=>p.steps.forEach(s=>{if(c[s.validation]!=null)c[s.validation]++}));return c};

// linha 1452 do protótipo
function rdKpisProc(){const ps=rdProcsTodos(),conf=ps.filter(p=>p.steps.length&&p.steps.every(s=>s.validation==='CONFIRMADO')).length,pend=ps.filter(p=>p.steps.some(s=>s.validation==='PENDENTE')).length,rev=GX.filter(p=>p.status==='em_revisao').length;
return rdKpis([{i:'list',t:'Procedimentos',n:ps.length,s:`${G.length} do catálogo · ${GX.length} do time`,c:'v'},{i:'check',t:'Confirmados',n:conf,s:'100% dos passos',c:'g'},{i:'flag',t:'Com passos a confirmar',n:pend,s:'ainda há pendências',c:'o'},{i:'edit',t:'Em revisão',n:rev,s:'criados pelo time',c:'b'}])}

// linha 1454 do protótipo
function rdKpisGrav(){const n=X.length,leg=X.filter(e=>e.hasTranscript).length,caps=X.reduce((a,e)=>a+((e.chapters||[]).length),0),dur=X.reduce((a,e)=>a+(e.durationSeconds||0),0);
const h=Math.floor(dur/3600),m=Math.round(dur%3600/60);
return rdKpis([{i:'play',t:'Gravações',n:n,s:dur?`${h}h${String(m).padStart(2,'0')} de conteúdo`:'',c:'v'},{i:'check',t:'Com legenda',n:leg,s:n?`${Math.round(leg/n*100)}% do total`:'',c:'g'},{i:'list',t:'Capítulos mapeados',n:caps,s:'com horário e procedimento',c:'b'},{i:'tpl',t:'Procedimentos',n:G.length,s:'gerados pelas gravações',c:'m'}])}

// linha 1457 do protótipo
function rdKpisSis(rows){const ps=rows.reduce((a,x)=>a+x.ps.length,0),passos=rows.reduce((a,x)=>a+x.ps.reduce((b,p)=>b+p.steps.length,0),0);
return rdKpis([{i:'sys',t:'Sistemas',n:at.length,s:'aparecem nas gravações',c:'v'},{i:'list',t:'Procedimentos',n:ps,s:'no catálogo',c:'b'},{i:'play',t:'Gravações',n:X.length,s:'como fonte',c:'g'},{i:'check',t:'Passos mapeados',n:passos,s:'com validação',c:'m'}])}

// linha 1459 do protótipo
function rdKpisDem(todos){const conc=todos.filter(c=>c.concluida).length,ab=todos.length-conc,atr=todos.filter(atrasado).length;
return rdKpis([{i:'task',t:'Demandas',n:todos.length,s:'neste quadro',c:'v'},{i:'check',t:'Concluídas',n:conc,s:todos.length?`${Math.round(conc/todos.length*100)}% do total`:'',c:'g'},{i:'clock',t:'Em aberto',n:ab,s:'ainda sem conclusão',c:'b'},{i:'flag',t:'Atrasadas',n:atr,s:'prazo vencido',c:atr?'r':'o'}])}

// linha 1462 do protótipo
function rdBarras(it){const m=Math.max(1,...it.map(x=>x.n));return`<ul class="rd-bars">${it.map(x=>`<li><span class="rd-bn" title="${esc(x.t)}">${esc(x.t)}</span><span class="rd-bt"><i style="width:${Math.max(3,Math.round(x.n/m*100))}%"></i></span><b>${x.n}</b></li>`).join('')}</ul>`}

// linha 1463 do protótipo
function rdAgo(ts){const m=Math.max(0,Math.round((Date.now()-ts)/60000));return m<1?'agora':m<60?`há ${m} min`:m<1440?`há ${Math.round(m/60)} h`:`há ${Math.round(m/1440)} d`}

// linha 1493 do protótipo
const rdCor=id=>{let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))%6;return h};

// linha 1494 do protótipo
function rdQ(q,over){const p=new URLSearchParams(q.toString());Object.entries(over).forEach(([k,v])=>{if(v==null||v==='')p.delete(k);else p.set(k,String(v))});return'#/caderno?'+p.toString()}

// linha 1495 do protótipo
function rdPaginas(q,chave,pag,total,por){const n=Math.max(1,Math.ceil(total/por));if(n<=1)return'';
const link=(i,t,cl='',dis=false)=>dis?`<span class="pg2-b dis ${cl}">${t}</span>`:`<a class="pg2-b ${cl}" href="${rdQ(q,{[chave]:i===1?null:i})}">${t}</a>`;
const nums=[];for(let i=1;i<=n;i++){if(i===1||i===n||Math.abs(i-pag)<=1)nums.push(i);else if(nums[nums.length-1]!=='…')nums.push('…')}
return`<nav class="pg2" aria-label="Páginas">${link(pag-1,'← Anterior','ant',pag<=1)}${nums.map(i=>i==='…'?'<span class="pg2-e">…</span>':link(i,i,i===pag?'on':'')).join('')}${link(pag+1,'Próxima →','prox',pag>=n)}</nav>`}

// linha 1701 do protótipo
const rdGrupo=['procedimentos','sistemas','gravacoes','dados'];

// linha 1702 do protótipo
const rdAtivo=(k,aba)=>k==='procedimentos'?rdGrupo.includes(aba):aba===k;

// linha 1703 do protótipo
function rdSub(aba){if(!rdGrupo.includes(aba))return'';
const it=[['procedimentos','Procedimentos','list',G.length+(typeof GX!=='undefined'?GX.length:0)],['sistemas','Sistemas','sys',at.length],['gravacoes','Gravações','play',X.length],['dados','Dados','data',L.length]];
return`<nav class="rd-sub" aria-label="Seções da Biblioteca">${it.map(([k,l,i,n])=>`<a href="#/caderno?aba=${k}" class="rd-sub-i ${k===aba?'on':''}" ${k===aba?'aria-current="page"':''}>${ic(i)}<span>${l}</span><b>${n}</b></a>`).join('')}</nav>`}

// linha 2434 do protótipo
const _lgRender=render;

// linha 2434 do protótipo
render=function(){_lgRender.apply(this,arguments);if((DEMO||(AUTH.user&&AUTH.pronto))&&!GV.carregado&&!GV.carregando)carregarGV()};

// linha 2436 do protótipo
const app=document.getElementById('app');

// linha 2437 do protótipo
function render(){if(precisaLogin()){renderLogin();return}const{route,q}=parse();const a=document.activeElement,fid=a&&a.id,pos=a&&a.selectionStart;
if(route==='caderno')trackRecent(q);const content=true?caderno3(q):stub((NAV.find(n=>n[0]===route)||['',route])[1]);
app.innerHTML=`${shell3(route,content)}${modal?`<div class="modal-back" id="modal-back"><div class="modal" role="dialog" aria-modal="true"><div class="flex items-start justify-between gap-3"><div><h2 class="font-semibold">${esc(modal.caption)}</h2><p class="text-sm text-muted-foreground">Imagem do acervo existente, com origem rastreada.</p></div><button class="btn btn-ghost btn-sm" id="modal-x">Fechar</button></div><div class="mt-3 flex aspect-video items-center justify-center rounded-md border border-dashed bg-muted/40 p-6 text-center text-sm text-muted-foreground">${esc(modal.alt)}<br>(imagem não incluída neste protótipo)</div></div></div>`:''}<div class="proto-badge">Protótipo estático · dados reais do Caderno em 09/11/2026</div>`;
if(fid){const el=document.getElementById(fid);if(el){el.focus();if(pos!=null&&el.setSelectionRange)try{el.setSelectionRange(pos,pos)}catch(e){}}}
const sc=document.querySelector('#wf-scroll [data-highlighted="true"]');if(sc){const box=document.getElementById('wf-scroll'),br=box.getBoundingClientRect(),r=sc.getBoundingClientRect();box.scrollTop+=r.top-br.top-(box.clientHeight-r.height)/2}const co=document.querySelector('.ch4 li.on');if(co){const b=co.parentElement;if(b.scrollHeight>b.clientHeight)b.scrollTop=co.offsetTop-b.clientHeight/3}document.title=(parse().q.get('p')&&lt(parse().q.get('p'))?lt(parse().q.get('p')).name+' · ':'')+'Fidax · Caderno'}

// linha 2442 do protótipo
document.addEventListener('click',e=>{const n=e.target.closest('[data-nav]');if(n){e.preventDefault();nav(JSON.parse(n.dataset.nav));window.scrollTo(0,0);return}
const im=e.target.closest('[data-img]');if(im){modal=JSON.parse(im.dataset.img);render();return}
if(e.target.id==='modal-x'||e.target.id==='modal-back'){modal=null;render();return}
if(e.target.id==='mv-clear'){Object.assign(mv,{q:'',sis:'',fonte:'',flow:'',val:''});nav({sistema:null},{replace:true})}});

// linha 2446 do protótipo
const SEL={'caderno-sistema':'sistema','caderno-fluxo':'fluxo','caderno-origem':'origem','caderno-estado':'estado','dfluxo':'fluxo'};

// linha 2447 do protótipo
document.addEventListener('change',e=>{const id=e.target.id;if(SEL[id])nav({[SEL[id]]:e.target.value},{replace:true});const m={'mv-sis':'sis','mv-flow':'flow','mv-val':'val','mv-fonte':'fonte'}[id];if(m){mv[m]=e.target.value;render()}});

// linha 2448 do protótipo
document.addEventListener('input',e=>{const id=e.target.id;if(id==='caderno-busca')nav({q:e.target.value},{replace:true});else if(id==='dq')nav({dq:e.target.value},{replace:true});else if(id==='mv-q'){mv.q=e.target.value;render()}});

// linha 2449 do protótipo
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal){modal=null;render()}});

// linha 2450 do protótipo
addEventListener('hashchange',render);

// linha 2450 do protótipo
render();

