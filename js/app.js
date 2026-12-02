(()=>{'use strict';
const D=window.__D;const {G,R,at,X,L,De,Oe,Pe,et,tt,I,F,Ne,je,Ge,Ke,qe,Je,Ze,Ae,V,Xe,ot,ke}=D;
const KT=[0,1224,2442,3666,4884,6108,7326];
const WE=['CONFIRMADO','INFERIDO','PENDENTE'];
const VT={CONFIRMADO:'bg-success-subtle text-success',INFERIDO:'bg-warning-subtle text-warning',PENDENTE:'bg-danger-subtle text-danger'};
const HT={observado:'border-success/40 text-success','documento-tela':'border-success/40 text-success',declarado:'border-warning/50 text-warning','inferencia-fonte':'border-warning/50 text-warning',parcial:'border-danger/40 text-danger',proposto:'border-border text-muted-foreground','a-validar':'border-danger/40 text-danger'};
const YT={alta:'bg-danger-subtle text-danger','média':'bg-warning-subtle text-warning',baixa:'bg-muted text-muted-foreground'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const J=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const Fe=d=>d.split('-').reverse().join('/');
const z=t=>{const m=/^(\d{2}):([0-5]\d):([0-5]\d)$/.exec(t||'');return m?(+m[1])*3600+(+m[2])*60+(+m[3]):0};
const Z=e=>{const t=Math.max(0,Math.floor(e)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=String(t%60).padStart(2,'0');return h>0?`${h}:${String(m).padStart(2,'0')}:${s}`:`${m}:${s}`};
const W=id=>at.find(x=>x.id===id)||{name:id==='outro'?'Outro sistema':id};
const K=p=>p.recording??'zamp-expansao-2026-10-30';
const lt=id=>id?(G.find(p=>p.id===id)||GX.find(p=>p.id===id)):undefined;
const bt=id=>lt(id)?.name??id;
const overall=p=>{const v=p.steps.map(s=>s.validation);return v.includes('PENDENTE')?'PENDENTE':v.includes('INFERIDO')?'INFERIDO':'CONFIRMADO'};
const nrec=id=>X.find(r=>r.id===id);
const chaptersOf=pid=>X.flatMap(r=>r.chapters.filter(c=>c.procedureId===pid).map(c=>({recording:r.id,chapter:c})));
const dn=o=>`data-nav="${esc(JSON.stringify(o))}"`;
const jlink=(rec,t)=>JSON.stringify({aba:'gravacoes',gravacao:rec,t:t==null?null:String(Math.floor(t)),p:null,passo:null});

/* ---------- dados derivados ---------- */
const Dt=[...et.map(e=>{const t=tt[e.id],r=lt(e.procedureId);return{id:'F-06:marco:'+e.id,source:'F-06',type:'marco',title:e.title,detail:e.observed,time:e.globalTime,seconds:z(e.globalTime),system:e.system,systemLabel:W(e.system).name,procedureId:e.procedureId,stepLinks:[],flow:r?.flow??null,validation:e.validation,images:t&&t.image?[{id:String(e.id),alt:t.description??e.title,caption:t.controls??e.title}]:[]}}),
...I.map(e=>{const a0=z(e.start),b0=z(e.end),links=R.flatMap(p=>p.steps.flatMap((s,i)=>s.time&&z(s.time)>=a0&&z(s.time)<b0?[{procedureId:p.id,index:i+1,time:s.time}]:[])),imgs=F.filter(f=>f.absoluteSeconds>=a0&&f.absoluteSeconds<b0),a=e.procedureId??links[0]?.procedureId,o=lt(a),s=o?.system??imgs[0]?.system??null;return{id:'F-07:intervalo:'+e.start,source:'F-07',type:'intervalo',title:e.title,detail:e.detail,time:e.start,endTime:e.end,seconds:a0,system:s,systemLabel:e.system,procedureId:a,stepLinks:links,flow:o?.flow??null,validation:o?overall(o):null,images:imgs.filter(f=>f.status==='publicada').map(f=>({id:f.id,alt:f.alt,caption:f.caption}))}})];

/* ---------- estado e roteamento ---------- */
const NAV=[['hoje','Hoje'],['inbox','Inbox'],['projetos','Projetos'],['casos','Casos'],['tarefas','Tarefas'],['implantacoes','Implantações'],['mapa','Mapa'],['exportar','Exportar'],['caderno','Caderno'],['contatos','Contatos'],['notas','Notas'],['documentos','Documentos'],['tempo','Tempo'],['integracoes','Integrações'],['cadastros','Cadastros'],['configuracoes','Configurações']];
const mv={q:'',sis:'',fonte:'',flow:'',val:''};let modal=null;
function parse(){const h=location.hash.slice(1)||'/caderno';const[p,qs]=h.split('?');return{route:p.replace(/^\//,'')||'caderno',q:new URLSearchParams(qs||'')}}
function nav(params,opt={}){const{route,q}=parse();const n=new URLSearchParams(q);for(const[k,v]of Object.entries(params)){v?n.set(k,v):n.delete(k)}const url='#/'+route+(n.toString()?'?'+n:'');if(opt.replace){history.replaceState(null,'',url);render()}else{if(location.hash===url)render();else location.hash=url}}

/* ---------- peças ---------- */
const badge=v=>`<span title="${esc(Ke[v])}" class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${VT[v]}">${Ge[v]}</span>`;
const evid=v=>`<span title="${esc(Je[v])}" class="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${HT[v]}">${esc(qe[v])}</span>`;
const emptyS=(t,d)=>`<div class="empty-state"><p class="font-medium">${esc(t)}</p><p class="text-sm text-muted-foreground">${esc(d)}</p></div>`;
const search=(id,ph,val)=>`<div class="relative mt-1"><svg class="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input id="${id}" type="search" class="field" style="padding-left:2.25rem" placeholder="${esc(ph)}" value="${esc(val)}"></div>`;
const select=(id,label,opts,val)=>`<div><label class="label" for="${id}">${label}</label><select id="${id}" class="field mt-1"><option value="">${label==='Validação'||label==='Fonte (opcional)'&&false?'Todas':'Todos'}</option>${opts.map(([v,l])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`;
const selectT=(id,label,opts,val)=>select(id,label,opts,val).replace('>Todos</option>','>Todas</option>');
const sysOpts=(only)=>at.filter(e=>!only||G.some(t=>t.system===e.id)).map(e=>[e.id,e.name]);
const flowOpts=Xe.map(e=>[e,V[e]]);
const valOpts=WE.map(e=>[e,Ge[e]]);
const IC={back:'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 19-7-7 7-7M19 12H5"/></svg>',next:'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12h14M12 5l7 7-7 7"/></svg>',play:'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/></svg>',chev:'<svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>',alert:'<svg class="mt-0.5 size-4 shrink-0 text-warning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>'};

/* ---------- wireframe ---------- */
function Q(h,id,cls,inner){const on=h.target===id;return`<div data-wf-id="${esc(id)}" ${on?'data-highlighted="true"':''} class="relative rounded-md ${on?'ring-2 ring-primary ring-offset-1 ring-offset-background':''} ${cls||''}">${on?`<span aria-hidden="true" class="absolute -top-2 -left-2 z-10 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">${h.step}</span>`:''}${inner}</div>`}
function fieldBlk(e){if(e.control==='checkbox')return`<span class="flex items-center gap-2 text-sm text-muted-foreground"><span class="size-3.5 rounded-sm border border-input" aria-hidden="true"></span>${esc(e.label)}</span>`;
return`<span class="mb-1 block text-xs text-muted-foreground">${e.required?'<span class="text-danger">* </span>':''}${esc(e.label)}${e.required===false?' (opcional)':''}</span><span class="flex h-8 items-center justify-between rounded-md border border-input px-2 text-sm ${e.control==='readonly'?'bg-muted text-muted-foreground':'bg-background'}"><span class="${e.value?'text-foreground':'text-muted-foreground'}">${esc(e.value??(e.control==='readonly'?'preenchido pelo sistema':''))}</span>${e.control==='select'?'<span aria-hidden="true">▾</span>':''}</span>`}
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
function wire(screen,target,n){const h={target,step:n};return`<figure aria-label="Wireframe esquemático: ${esc(screen.title)}" class="overflow-hidden rounded-md border border-border bg-card"><div class="flex items-center gap-2 border-b border-border bg-muted px-3 py-1.5 text-xs text-muted-foreground"><span class="font-mono">${esc(screen.host)}</span><span aria-hidden="true">·</span><span class="truncate">${esc(screen.title)}</span></div><div id="wf-scroll" class="max-h-[32rem] space-y-2 overflow-y-auto p-3">${screen.blocks.map(b=>blk(b,h)).join('')}</div><figcaption class="border-t border-border px-3 py-1.5 text-xs text-muted-foreground">Representação esquemática, sem dados reais.</figcaption></figure>`}
function captureFig(c,hl){const sub=`${esc(W(c.system).name)} · gravação ${c.globalTime} · parte ${String(c.part).padStart(2,'0')} em ${Z(c.localSeconds)}`;
return`<figure id="captura-${esc(c.id)}" class="overflow-hidden rounded-md border ${hl?'ring-2 ring-ring':''}"><div role="note" class="flex items-start gap-2 border-b bg-muted/40 p-3 text-sm">${IC.alert}<div class="space-y-1"><p class="font-medium">${c.status==='publicada'?'Captura publicada (imagem não incluída neste protótipo)':esc(D.pt[c.status])}</p>${c.reason?`<p class="text-muted-foreground">${esc(c.reason)}</p>`:''}<p class="text-muted-foreground">Mostra: <span class="text-foreground">${esc(c.alt)}</span></p></div></div><figcaption class="space-y-0.5 p-3 text-sm"><span class="block font-medium">${esc(c.caption)}</span><span class="block text-xs text-muted-foreground">${sub}</span></figcaption></figure>`}

/* ---------- procedimentos ---------- */
function procList(q){const f={query:q.get('q')??'',system:at.some(s=>s.id===q.get('sistema'))?q.get('sistema'):'',validation:WE.includes(q.get('estado'))?q.get('estado'):'',flow:Xe.includes(q.get('fluxo'))?q.get('fluxo'):'',recording:X.some(r=>r.id===q.get('origem'))?q.get('origem'):''};
const terms=J(f.query).split(/\s+/).filter(Boolean);
const hay=p=>J([W(p.system).name,p.name,p.objective,p.category??'',p.subcategory??'',p.role??'',p.flow?V[p.flow]:'',...(p.decisions??[]),...p.keywords,...p.path,...p.steps.flatMap(s=>[s.title,s.body??'',s.value??'',s.origin??'',s.destination??''])].join(' '));
const list=G.filter(p=>{if(q.get('fav')==='1'&&!isFav(p.id))return false;if((f.system&&p.system!==f.system)||(f.flow&&p.flow!==f.flow)||(f.recording&&K(p)!==f.recording)||(f.validation&&overall(p)!==f.validation))return false;if(!terms.length)return true;const h=hay(p);return terms.every(t=>h.includes(t))});
return`<form role="search" aria-label="Pesquisar procedimentos" onsubmit="return false" class="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_1fr]"><div><label class="label" for="caderno-busca">Pesquisar</label>${search('caderno-busca','Sistema, funcionalidade, categoria, campo…',f.query)}</div>${select('caderno-sistema','Sistema',sysOpts(true),f.system)}${select('caderno-fluxo','Fluxo do SOMA',flowOpts,f.flow)}${selectT('caderno-origem','Fonte (opcional)',[['zamp-expansao-2026-10-30','F-06 · 30/10'],['celula-zamp-2026-11-03','F-07 · 03/11'],['treinamento-zamp-2026-11-04','F-08 · 04/11']],f.recording)}${selectT('caderno-estado','Validação',valOpts,f.validation)}</form>
<div class="list-bar"><p class="text-sm text-muted-foreground" role="status">${(lastList=list,list.length)} de ${G.length} procedimentos</p><div class="list-bar-actions"><button type="button" class="btn btn-outline btn-sm" data-act="fav-only" aria-pressed="${q.get('fav')==='1'}">${q.get('fav')==='1'?'★ Só favoritos':'☆ Só favoritos'}</button><button type="button" class="btn btn-outline btn-sm" data-act="csv-procs">${IC2.down}Exportar lista</button></div></div>
${list.length===0?emptyS('Nenhum procedimento encontrado','Tente outra palavra ou limpe os filtros.'):`<ul class="grid gap-3 md:grid-cols-2">${list.map(procCard).join('')}</ul>`}`}

function demoLinks(p){if(p.videos.length)return p.videos.flatMap(v=>{const t=KT[v.part];return t===undefined?[]:[{recording:K(p),seconds:t+(v.startSeconds??0)}]});const m=p.timeRange&&/^(\d{2}:\d{2}:\d{2})/.exec(p.timeRange);return m?[{recording:K(p),seconds:z(m[1])}]:[]}
function procView(p,idx){const n=p.steps.length,c=Math.min(Math.max(idx,0),n-1),l=p.steps[c],scr=l.screenId?p.screens.find(s=>s.id===l.screenId):null;
const cap=l.captureId?F.find(f=>f.id===l.captureId):null;
const caps=[...new Set(p.steps.map(s=>s.captureId).filter(Boolean))].map(id=>F.find(f=>f.id===id)).filter(Boolean);
const dl=demoLinks(p),rec=nrec(K(p)),others=[...new Set([K(p),...chaptersOf(p.id).map(x=>x.recording)])].filter(r=>r!==K(p));
const needVal=l.validation!=='CONFIRMADO';
return`<article aria-labelledby="proc-titulo" class="space-y-6"><div>
<button type="button" class="btn btn-ghost btn-sm -ml-2 mb-2" ${dn({p:null,passo:null})}>${IC.back}Todos os procedimentos</button>
<nav aria-label="Caminho percorrido"><ol class="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">${p.path.map((t,i)=>`<li class="flex items-center gap-1">${i>0?IC.chev:''}<span ${i===p.path.length-1?'aria-current="page"':''}>${esc(t)}</span></li>`).join('')}</ol></nav>
<div class="mt-2 flex flex-wrap items-center gap-3"><h2 id="proc-titulo" class="text-lg font-semibold">${esc(p.name)}</h2>${badge(overall(p))}${p.flow?`<span class="rounded-md border px-2 py-0.5 text-xs font-medium">Fluxo: ${esc(V[p.flow])}</span>`:''}${p.recording?`<span class="rounded-md border px-2 py-0.5 text-xs font-medium">${esc(Ae[K(p)])}</span>`:''}</div>
<p class="mt-1 text-sm text-muted-foreground">${esc(p.objective)}</p>${procActions(p,c)}
${p.recording?`<p role="note" class="mt-2 text-sm text-muted-foreground">O que foi visto na gravação <strong class="font-medium text-foreground">não é procedimento homologado</strong>. Cada passo diz de onde veio a prova e o que ainda falta confirmar.</p>`:''}</div>
<div class="space-y-2"><div class="flex items-center justify-between text-sm"><span class="font-medium">Passo ${c+1} de ${n}</span><span class="text-muted-foreground">${doneCount(p)} de ${n} concluídos · ${esc(W(p.system).name)}</span></div>
<div role="progressbar" aria-label="Passos concluídos" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${doneCount(p)}" class="h-1.5 overflow-hidden rounded-full bg-muted"><div class="h-full bar-done" style="width:${doneCount(p)/n*100}%"></div></div>
<ol class="flex flex-wrap gap-1" aria-label="Passos">${p.steps.map((s,i)=>`<li><button type="button" ${dn({passo:String(i+1)})} aria-label="Passo ${i+1}: ${esc(s.title)}${isDone(p.id,i)?' (concluído)':''}" ${i===c?'aria-current="step"':''} class="flex size-7 items-center justify-center rounded-md border text-xs font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 ${i===c?'border-primary bg-primary text-primary-foreground':isDone(p.id,i)?'pill-done':'border-border text-muted-foreground hover:bg-accent'}">${isDone(p.id,i)&&i!==c?'✓':i+1}</button></li>`).join('')}</ol></div>
<div class="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"><section aria-labelledby="passo-titulo" class="space-y-3">
<div class="flex flex-wrap items-center gap-2"><span class="rounded-md bg-accent px-2 py-0.5 text-xs font-medium">${esc(Ze[l.action])}</span>${badge(l.validation)}${l.evidence?evid(l.evidence):''}${l.time?`<span class="font-mono text-xs text-muted-foreground">na gravação: ${esc(l.time)}</span>`:''}</div>
<h3 id="passo-titulo" class="text-base font-medium">${esc(l.title)}</h3>${l.body?`<p class="text-sm">${esc(l.body)}</p>`:''}
${l.origin||l.destination?`<dl class="grid gap-2 rounded-md border p-3 text-sm sm:grid-cols-2"><div><dt class="text-xs text-muted-foreground">De onde vem</dt><dd>${esc(l.origin??'—')}</dd></div><div><dt class="text-xs text-muted-foreground">Para onde vai</dt><dd>${esc(l.destination??'—')}</dd></div></dl>`:''}
${l.value?`<p class="text-sm"><span class="text-muted-foreground">Valor: </span><span class="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">${esc(l.value)}</span></p>`:''}
${needVal?`<div role="note" class="flex items-start gap-2 rounded-md border border-warning/40 bg-warning-subtle p-3 text-sm">${IC.alert}<p><span class="font-medium">Este passo ainda precisa de validação.</span> Não o trate como instrução definitiva.</p></div>`:''}
${l.note?`<p class="text-sm text-muted-foreground"><span class="font-medium text-foreground">Observação: </span>${esc(l.note)}</p>`:''}
${execBar(p,c)}</section>
${cap?captureFig(cap,false):''}</div>
<section aria-labelledby="demo-titulo" class="space-y-2"><h3 id="demo-titulo" class="text-base font-medium">Demonstração na gravação</h3>
<div class="flex flex-wrap items-center gap-3">${dl.map(d=>`<button class="btn btn-outline btn-sm" ${dn(JSON.parse(jlink(d.recording,d.seconds)))}>${IC.play}Ver demonstração — ${Z(d.seconds)}</button>`).join('')}${l.time?`<button class="btn btn-sm" ${dn(JSON.parse(jlink(K(p),z(l.time))))}>${IC.play}Ver este passo — ${Z(z(l.time))}</button>`:''}</div>
<p class="text-sm text-muted-foreground">Origem: “${esc(rec?.title)}” (${rec?Fe(rec.date):''}, ${esc(rec?.source)}). O player abre a gravação inteira já no instante indicado.${p.timeRange?` Trecho: <span class="font-mono">${esc(p.timeRange)}</span>.`:''}</p>
${others.length?`<p class="text-sm text-muted-foreground">Também citado em: ${others.map(r=>`<a class="underline" href="#" ${dn(JSON.parse(jlink(r,null)))}>${esc(Ae[r])}</a>`).join(', ')}.</p>`:''}
<button class="btn btn-outline btn-sm" ${dn({aba:'cobertura',p:null,passo:null})}>Ver a fonte ${esc(rec?.source)} e a linha do tempo</button></section>
${p.role||(p.decisions&&p.decisions.length)?`<section class="grid gap-4 text-sm sm:grid-cols-2">${p.role?`<div><h3 class="mb-1 text-base font-medium">Quem executa</h3><p>${esc(p.role)}</p><p class="mt-1 text-muted-foreground">Papel visto na gravação; não é designação formal (VAL-04).</p></div>`:''}${p.decisions&&p.decisions.length?`<div><h3 class="mb-1 text-base font-medium">Decisões, exceções e avisos</h3><ul class="list-disc space-y-1 pl-5">${p.decisions.map(d=>`<li>${esc(d)}</li>`).join('')}</ul></div>`:''}</section>`:''}
${caps.length?`<section class="space-y-2 text-sm"><h3 class="text-base font-medium">Capturas deste procedimento</h3><ul class="flex flex-wrap gap-2">${caps.map(k=>{const i=p.steps.findIndex(s=>s.captureId===k.id);return`<li><button class="btn btn-sm ${k.id===l.captureId?'':'btn-outline'}" ${dn({passo:String(i+1)})} aria-label="Ir ao passo ${i+1}, captura de ${k.globalTime}: ${esc(k.caption)}"><span class="font-mono">${k.globalTime}</span>${esc(k.caption)}</button></li>`}).join('')}</ul></section>`:''}
<section class="grid gap-4 text-sm sm:grid-cols-2"><div><h3 class="mb-1 text-base font-medium">Antes de começar</h3><ul class="list-disc space-y-1 pl-5">${p.prerequisites.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
<div><h3 class="mb-1 text-base font-medium">O que ainda falta confirmar</h3>${p.gaps.length?`<ul class="list-disc space-y-1 pl-5">${p.gaps.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="text-muted-foreground">Nenhuma lacuna registrada.</p>'}</div>
<p class="text-muted-foreground sm:col-span-2">${p.category?`Categoria: ${esc(p.category)}. `:''}${p.subcategory?`Subcategoria: ${esc(p.subcategory)}. `:''}Fonte: ${esc(p.sources.join(', '))} · Última revisão: ${esc(p.reviewedAt)} · ID <span class="font-mono">${esc(p.id)}</span></p></section></article>`}

/* ---------- gravações ---------- */
function tabGravacoes(q){const r=nrec(q.get('gravacao')),t0=Math.max(0,Number(q.get('t')||0)||0);
if(!r)return`<div class="space-y-4"><p class="max-w-3xl text-sm text-muted-foreground">Gravações das reuniões que originaram o Caderno. Cada uma abre no próprio ProjectOps, em acesso privado e temporário; capítulos e procedimentos levam ao minuto exato.</p><ul class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">${X.map(e=>`<li class="flex min-w-0 flex-col rounded-md border p-4"><div class="flex items-center gap-2 text-xs text-muted-foreground">${e.source} · ${Fe(e.date)} · ${Z(e.durationSeconds)}</div><h3 class="mt-1 text-base font-medium">${esc(e.title)}</h3><p class="mt-1 text-sm text-muted-foreground">${esc(e.description)}</p><p class="mt-2 text-xs text-muted-foreground">${e.chapters.length} capítulos · ${G.filter(p=>K(p)===e.id||chaptersOf(p.id).some(c=>c.recording===e.id)).length} procedimentos · ${e.hasTranscript?'com legenda':'sem legenda'}</p><p class="mt-1 mb-3 text-xs text-muted-foreground">${e.systems.map(s=>esc(W(s).name)).join(' · ')}</p><button class="btn btn-sm mt-auto self-start" ${dn({aba:'gravacoes',gravacao:e.id,t:null})}>Abrir gravação</button></li>`).join('')}</ul></div>`;
const cur=[...r.chapters].filter(c=>c.startSeconds<=t0).pop();
return`<div class="space-y-4"><div><button class="btn btn-ghost btn-sm -ml-2 mb-1" ${dn({gravacao:null,t:null})}>${IC.back}Todas as gravações</button><h2 class="text-lg font-semibold">${esc(r.title)}</h2><p class="text-sm text-muted-foreground">${r.source} · ${Fe(r.date)} · ${Z(r.durationSeconds)}</p></div>
<div class="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"><div class="space-y-2"><div role="note" class="flex aspect-video items-center justify-center rounded-md border border-dashed bg-muted/40 p-6 text-center text-sm text-muted-foreground"><div><p class="font-medium text-foreground">Player da gravação</p><p class="mt-1">As gravações ficam em armazenamento privado (ADR-0039) e não fazem parte deste protótipo. Posição pedida: <span class="font-mono">${Z(t0)}</span>.</p></div></div><p class="text-xs text-muted-foreground">${esc(r.provenance)}</p></div>
<div><h3 class="mb-2 text-base font-medium">Capítulos</h3><ol class="space-y-1">${r.chapters.map(c=>`<li class="rounded-md border p-2 text-sm ${cur&&cur.id===c.id?'border-primary':''}"><div class="flex items-start gap-2"><button class="btn btn-link font-mono text-xs" ${dn({t:String(c.startSeconds)})}>${Z(c.startSeconds)}</button><div class="min-w-0"><p class="font-medium">${esc(c.title)}</p><p class="text-xs text-muted-foreground">${esc(c.summary)}</p>${c.procedureId?`<button class="btn btn-link text-xs" ${dn({aba:'procedimentos',gravacao:null,t:null,p:c.procedureId,passo:'1'})}>Abrir procedimento: ${esc(bt(c.procedureId))}</button>`:''}</div></div></li>`).join('')}</ol></div></div></div>`}

/* ---------- sistemas ---------- */
function tabSistemas(){return`<ul class="grid gap-3 md:grid-cols-2">${at.map(e=>{const ps=G.filter(p=>p.system===e.id),regs=Dt.filter(d=>d.system===e.id),rel=L.filter(r=>J(`${r.source} ${r.target}`).includes(J(e.name)));return`<li id="sis-${esc(e.id)}" class="min-w-0 break-words rounded-md border p-4"><div class="flex flex-wrap items-center gap-2"><h3 class="text-base font-medium">${esc(e.name)}</h3><span class="text-xs text-muted-foreground">${esc(e.seal)}</span></div>${e.host?`<p class="font-mono text-xs text-muted-foreground">${esc(e.host)}</p>`:''}<p class="mt-2 text-sm">${esc(e.purpose)}</p><ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">${e.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul><p class="mt-3 text-xs text-muted-foreground">${ps.length} procedimentos · ${regs.length} registros visuais · ${F.filter(f=>f.system===e.id).length} capturas F-07</p>${rel.length?`<details class="mt-2 text-sm"><summary class="cursor-pointer font-medium">Relações origem/destino (${rel.length})</summary><ul class="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">${rel.map(r=>`<li>${esc(r.data)}: ${esc(r.source)} → ${esc(r.target)}</li>`).join('')}</ul></details>`:''}${regs.length?`<button class="btn btn-outline btn-sm mt-3" ${dn({aba:'linha-do-tempo',sistema:e.id})}>Ver evidências no mapa</button>`:''}${ps.length?`<ul class="mt-3 space-y-1">${ps.map(p=>`<li><button class="btn btn-link" ${dn({aba:'procedimentos',p:p.id,passo:'1'})}>${esc(p.name)}</button></li>`).join('')}</ul>`:`<p class="mt-3 text-sm text-muted-foreground">${e.restricted?'Sem tutorial por segurança.':'Sem tutorial ainda.'}</p>`}</li>`}).join('')}</ul>`}

/* ---------- mapa visual ---------- */
function tabMapa(q){if(q.get('sistema')&&mv._from!==q.get('sistema')){mv.sis=q.get('sistema');mv._from=q.get('sistema')}
const t=J(mv.q);const list=Dt.filter(d=>!((mv.sis&&d.system!==mv.sis)||(mv.fonte&&d.source!==mv.fonte)||(mv.flow&&d.flow!==mv.flow)||(mv.val&&d.validation!==mv.val))&&J([d.title,d.detail,d.systemLabel,d.images.map(i=>i.caption).join(' ')].join(' ')).includes(t)).sort((a,b)=>a.systemLabel.localeCompare(b.systemLabel,'pt-BR')||a.source.localeCompare(b.source)||a.seconds-b.seconds);
return`<section aria-label="Mapa visual unificado" class="space-y-5"><div class="space-y-1"><h2 class="text-xl font-semibold tracking-tight">Mapa visual da operação</h2><p class="max-w-3xl text-sm text-muted-foreground">Telas e intervalos documentados, organizados por sistema. A origem identifica a evidência; não cria uma nova seção por reunião. Os registros são observações, não homologação de processos.</p></div>
<form role="search" onsubmit="return false" class="grid gap-3 md:grid-cols-2 xl:grid-cols-5"><div class="xl:col-span-2"><label class="label" for="mv-q">Pesquisar telas e procedimentos</label>${search('mv-q','Sistema, processo, campo…',mv.q)}</div>${select('mv-sis','Sistema',sysOpts(false),mv.sis)}${select('mv-flow','Fluxo',flowOpts,mv.flow)}${selectT('mv-val','Validação',valOpts,mv.val)}${selectT('mv-fonte','Fonte (opcional)',[['F-06','F-06 · 30/10'],['F-07','F-07 · 03/11']],mv.fonte)}<div class="flex items-end"><button type="button" class="btn btn-outline" id="mv-clear">Limpar filtros</button></div></form>
<p role="status" class="text-sm text-muted-foreground">${list.length} de ${Dt.length} registros · ${et.length} marcos · ${I.length} intervalos</p>
${list.length===0?emptyS('Nenhum registro encontrado','Limpe os filtros ou use outra palavra.'):`<ol class="grid gap-3 lg:grid-cols-2">${list.map(n=>`<li class="min-w-0 space-y-3 rounded-md border p-4"><div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span class="font-medium text-foreground">${esc(n.systemLabel)}</span><span class="rounded border px-1.5 py-0.5">${n.source}</span><span class="rounded border px-1.5 py-0.5">${n.type==='marco'?'Tela observada':'Intervalo'}</span><time class="font-mono">${n.time}${n.endTime?'–'+n.endTime:''}</time>${n.validation?`<span>${Ge[n.validation]}</span>`:''}</div><div><h3 class="font-medium">${esc(n.title)}</h3><p class="mt-1 text-sm text-muted-foreground">${esc(n.detail)}</p></div>${n.images.length?`<div class="grid grid-cols-2 gap-2">${n.images.map(i=>`<button type="button" class="min-w-0 overflow-hidden rounded-md border p-1 text-left" data-img="${esc(JSON.stringify(i))}" aria-label="Ampliar captura: ${esc(i.caption)}"><span class="flex aspect-video w-full items-center justify-center bg-muted/40 p-2 text-center text-xs text-muted-foreground">${esc(i.alt)}</span><span class="block truncate p-1 text-xs text-muted-foreground">${esc(i.caption)}</span></button>`).join('')}</div>`:'<p class="text-xs text-muted-foreground">Sem captura publicada para este registro.</p>'}${n.procedureId||n.stepLinks.length?`<div class="flex flex-wrap gap-2">${n.procedureId?`<button class="btn btn-outline btn-sm" ${dn({aba:'procedimentos',p:n.procedureId,passo:'1'})}>Abrir procedimento</button>`:''}${n.stepLinks.map(s=>`<button class="btn btn-ghost btn-sm" ${dn({aba:'procedimentos',p:s.procedureId,passo:String(s.index)})}>Passo ${s.index} · ${s.time}</button>`).join('')}</div>`:''}</li>`).join('')}</ol>`}</section>`}

/* ---------- dados e papéis ---------- */
function tabDados(q){const dq=q.get('dq')??'',fl=Xe.includes(q.get('fluxo'))?q.get('fluxo'):'';const terms=J(dq).split(/\s+/).filter(Boolean);const list=L.filter(e=>{if(fl&&e.flow!==fl)return false;const r=J([e.data,e.source,e.target,e.purpose,e.note,V[e.flow]].join(' '));return terms.every(t=>r.includes(t))});
const th=c=>`<th scope="col" class="p-2 font-medium">${c}</th>`;
return`<section class="space-y-3"><div><div class="head-row"><h2 class="text-lg font-semibold">Origem e destino dos dados</h2><button type="button" class="btn btn-outline btn-sm" data-act="csv-dados">${IC2.down}Exportar dados</button></div><p class="text-sm text-muted-foreground">Relações documentadas entre sistemas e campos, com evidência explícita, sem dados reais de lojas.</p></div><p class="max-w-3xl text-sm text-muted-foreground">De onde cada dado vem e para onde vai, como visto na gravação. Procure por sistema, campo ou fluxo (por exemplo “loja”, “PEP”, “SOMA”). A busca usa só os rótulos dos campos; nenhum dado de loja foi guardado.</p>
<form role="search" onsubmit="return false" class="grid gap-3 sm:grid-cols-[minmax(0,2fr)_1fr]"><div><label class="label" for="dq">Pesquisar dados</label>${search('dq','Campo, sistema, finalidade…',dq)}</div>${select('dfluxo','Fluxo',flowOpts,fl)}</form><p class="text-sm text-muted-foreground" role="status">${list.length} de ${L.length} dados</p>
${list.length===0?emptyS('Nenhum dado encontrado','Tente outra palavra ou limpe o filtro.'):`<div class="overflow-x-auto rounded-md border"><table class="w-full min-w-[56rem] text-left text-sm"><thead class="bg-muted/50 text-xs text-muted-foreground"><tr>${['Dado','Origem','Destino','Finalidade','Evidência','Procedimento'].map(th).join('')}</tr></thead><tbody>${list.map(e=>`<tr class="border-t align-top"><th scope="row" class="p-2 font-medium">${esc(e.data)}</th><td class="p-2">${esc(e.source)}</td><td class="p-2">${esc(e.target)}</td><td class="p-2">${esc(e.purpose)}</td><td class="space-y-1 p-2">${evid(e.evidence)}<span class="block text-xs text-muted-foreground">${esc(e.note)}</span></td><td class="p-2"><button class="btn btn-link text-left" ${dn({aba:'procedimentos',p:e.procedureId,passo:'1'})}>${esc(bt(e.procedureId))}</button><span class="block text-xs text-muted-foreground">Fluxo: ${esc(V[e.flow])}</span></td></tr>`).join('')}</tbody></table></div>`}</section>
<section class="space-y-3"><h2 class="text-lg font-semibold">SOMA · Projeto e Desmobilização</h2><p class="max-w-3xl text-sm text-muted-foreground">Dentro do SOMA, “Projeto” e “Desmobilização de Loja” são formulários diferentes, com fontes e anexos diferentes. Onde a captura não alcançou um campo (rolagem), a célula diz que não foi visto em vez de afirmar que não existe.</p><div class="overflow-x-auto rounded-md border"><table class="w-full min-w-[48rem] text-left text-sm"><thead class="bg-muted/50 text-xs text-muted-foreground"><tr>${['Aspecto','Projeto','Desmobilização de Loja','Evidência'].map(th).join('')}</tr></thead><tbody>${Pe.map(t=>`<tr class="border-t align-top"><th scope="row" class="p-2 font-medium">${esc(t.aspect)}</th><td class="p-2">${esc(t.projeto)}</td><td class="p-2">${esc(t.desmobilizacao)}</td><td class="space-y-1 p-2">${evid(t.evidence)}<span class="flex flex-wrap gap-x-2">${t.procedureIds.map(i=>`<button class="btn btn-link text-xs" ${dn({aba:'procedimentos',p:i,passo:'1'})}>${esc(bt(i))}</button>`).join('')}</span></td></tr>`).join('')}</tbody></table></div></section>
<section class="space-y-3"><h2 class="text-lg font-semibold">Papéis e responsabilidades</h2><p role="note" class="max-w-3xl text-sm text-muted-foreground"><span class="font-medium text-foreground">São papéis vistos na gravação, não designação formal</span> (VAL-04). Nenhum nome de pessoa foi cadastrado, e aprovações e SLAs ainda dependem de um RACI por processo.</p><ul class="grid gap-3 md:grid-cols-2">${De.map(e=>`<li class="min-w-0 break-words rounded-md border p-4"><div class="flex flex-wrap items-center gap-2"><h4 class="text-base font-medium">${esc(e.role)}</h4>${evid(e.evidence)}</div><p class="mt-1 text-sm">${esc(e.what)}</p><p class="mt-2 text-sm text-muted-foreground"><span class="font-medium text-foreground">Indício: </span>${esc(e.clue)}</p><p class="text-sm text-muted-foreground"><span class="font-medium text-foreground">Certeza: </span>${esc(e.certainty)}</p></li>`).join('')}</ul></section>`}

/* ---------- pendências e cobertura ---------- */
function tabPendencias(){return`<div class="head-row"><h2 class="text-lg font-semibold">Validações e lacunas em aberto</h2><button type="button" class="btn btn-outline btn-sm" data-act="csv-pend">${IC2.down}Exportar pendências</button></div><p class="max-w-3xl text-sm text-muted-foreground">As pendências não mudam de estado nesta interface; revisão e fechamento exigem fonte autorizada, evidência e atualização da documentação versionada.</p>
<section class="space-y-3"><h4 class="text-base font-medium">Validações antes de chamar de oficial</h4><p class="max-w-3xl text-sm text-muted-foreground">Transcrição, fontes de centro de custo, DIV e PEP, e responsáveis e SLAs continuam abertos. Ninguém foi cadastrado como responsável formal sem evidência.</p><ul class="grid gap-3 md:grid-cols-2">${Oe.map(e=>`<li class="min-w-0 break-words rounded-md border p-4"><div class="flex flex-wrap items-center gap-2"><span class="font-mono text-xs">${esc(e.id)}</span><span class="rounded-full px-2 py-0.5 text-xs font-medium ${YT[e.severity]}">Prioridade ${esc(e.severity)}</span></div><p class="mt-1 text-sm font-medium">${esc(e.issue)}</p><p class="text-sm text-muted-foreground">${esc(e.reason)}</p><p class="mt-1 text-sm"><span class="font-medium">Próximo passo: </span>${esc(e.next)}</p></li>`).join('')}</ul></section>
<section class="space-y-3"><h4 class="text-base font-medium">Perguntas por procedimento</h4><ul class="grid gap-3 md:grid-cols-2">${R.map(p=>`<li class="min-w-0 break-words rounded-md border p-4"><button class="btn btn-link text-left text-sm font-medium" ${dn({aba:'procedimentos',p:p.id,passo:'1'})}>${esc(p.name)}</button><ul class="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">${p.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></li>`).join('')}</ul></section>`}
function tabCobertura(){const steps={CONFIRMADO:0,INFERIDO:0,PENDENTE:0};G.forEach(p=>p.steps.forEach(s=>steps[s.validation]++));const imgs=Object.values(tt).filter(e=>!!e.image).length+F.filter(f=>f.status==='publicada').length;
const card=(l,v)=>`<div class="rounded-md border p-3"><dt class="text-xs text-muted-foreground">${l}</dt><dd class="text-2xl font-semibold">${v}</dd></div>`;
return`<h2 class="text-lg font-semibold">Cobertura do conhecimento</h2><p class="max-w-3xl text-sm text-muted-foreground">Inventário calculado do catálogo completo, sem painéis separados por reunião. Trata-se de uma amostragem visual (F-06/F-07) e de fala e tela (F-08), não um registro completo de cliques. Só a F-08 tem legenda; F-06 e F-07 seguem sem transcrição.</p>
<dl class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">${card('Procedimentos',G.length)}${card('Passos confirmados',steps.CONFIRMADO)}${card('Passos inferidos',steps.INFERIDO)}${card('Passos pendentes',steps.PENDENTE)}${card('Marcos catalogados',et.length)}${card('Intervalos catalogados',I.length)}${card('Capturas publicadas',imgs)}${card('Relações de dados',L.length)}${card('Papéis documentados',De.length)}${card('Pendências abertas',Oe.length)}${card('Gravações catalogadas',X.length)}${card('Capítulos de gravação',X.reduce((a,r)=>a+r.chapters.length,0))}</dl>
<div role="note" class="max-w-3xl rounded-md border border-warning/40 bg-warning-subtle p-3 text-sm"><p><span class="font-medium">Transcrição falada: ${esc(Ne.status.toLowerCase())}.</span> ${esc(Ne.reason)}</p><details class="mt-2"><summary class="cursor-pointer font-medium">Partes a transcrever e regra</summary><ul class="mt-2 grid gap-1 font-mono text-xs sm:grid-cols-2">${je.map(e=>`<li>parte ${String(e.part).padStart(2,'0')} · ${e.start}–${e.end}</li>`).join('')}</ul><p class="mt-2 text-muted-foreground">${esc(Ne.rule)}</p></details></div>
<p class="text-sm text-muted-foreground">As gravações ficam em armazenamento privado e só abrem para usuários autorizados, depois de aprovadas em revisão de segurança (ADR-0039). A disponibilidade de cada uma aparece na aba Gravações. As capturas já publicadas mantêm as ressalvas das ADR-0036 e ADR-0037.</p>`}

/* ---------- página ---------- */
const TABS=[['procedimentos','Procedimentos'],['gravacoes','Gravações'],['sistemas','Sistemas'],['linha-do-tempo','Mapa visual'],['dados','Dados e papéis']];
function caderno(q){const aba=TABS.some(t=>t[0]===q.get('aba'))?q.get('aba'):'procedimentos';
const body={procedimentos:()=>q.get('p')&&!lt(q.get('p'))?`${emptyS('Procedimento não encontrado','O identificador deste link não existe no catálogo atual. Volte à lista e pesquise pelo sistema ou operação.')}<button class="btn btn-outline" ${dn({p:null,passo:null})}>Voltar aos procedimentos</button>`:q.get('p')?procView(lt(q.get('p')),Math.max(0,Number(q.get('passo')||1)-1)||0):procList(q),gravacoes:()=>tabGravacoes(q),sistemas:tabSistemas,'linha-do-tempo':()=>tabMapa(q),dados:()=>tabDados(q),pendencias:tabPendencias,cobertura:tabCobertura}[aba]();
return`<div class="space-y-6"><header class="max-w-3xl space-y-2"><h1 class="text-2xl font-semibold tracking-tight">Caderno Técnico Operacional</h1><p class="text-sm text-muted-foreground">Conhecimento reunido por sistema, procedimento e processo, com evidências das fontes ${ot.source} (${Fe(ot.date)}), ${ke.source} (${Fe(ke.date)}) e F-08 (04/11/2026). A origem é referência, não a estrutura: as gravações têm aba própria. Telas observadas e falas não equivalem a um procedimento homologado.</p></header>
<div><div role="tablist" class="tablist">${TABS.map(([v,l])=>`<button role="tab" class="tab" aria-selected="${v===aba}" ${dn({aba:v,p:null,passo:null,gravacao:null,t:null})}>${l}</button>`).join('')}</div><div class="space-y-4 pt-4" role="tabpanel">${body}</div></div></div>`}
function stub(name){return`<div class="space-y-2"><h1 class="text-2xl font-semibold tracking-tight">${esc(name)}</h1><div class="empty-state"><p class="font-medium">Fora do escopo deste protótipo</p><p class="text-sm text-muted-foreground">Este protótipo reproduz apenas o Caderno. As demais telas estão no site real.</p></div></div>`}
/* ================= v2: favoritos, recentes, modo execução, busca global, exportação ================= */
const IC2={search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="width:1rem;height:1rem;flex:none"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>',
link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
print:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/></svg>',
check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true" style="width:1rem;height:1rem;flex:none"><path d="m5 12 5 5 9-10"/></svg>'};

/* ---- armazenamento local (só neste navegador) ---- */
const SKEY='po-caderno-v2';
const ST=(()=>{let d={fav:[],rec:[],done:{}};try{const raw=localStorage.getItem(SKEY);if(raw){const o=JSON.parse(raw);d={fav:Array.isArray(o.fav)?o.fav:[],rec:Array.isArray(o.rec)?o.rec:[],done:o.done&&typeof o.done==='object'?o.done:{}}}}catch(e){}return d})();
const save=()=>{try{localStorage.setItem(SKEY,JSON.stringify(ST))}catch(e){}};
const isFav=id=>ST.fav.includes(id);
const toggleFav=id=>{ST.fav=isFav(id)?ST.fav.filter(x=>x!==id):[id,...ST.fav];save();return isFav(id)};
const doneSet=id=>ST.done[id]||[];
const isDone=(id,i)=>doneSet(id).includes(i);
const doneCount=p=>doneSet(p.id).filter(i=>i<p.steps.length).length;
const setDone=(id,i,v)=>{const s=new Set(doneSet(id));v?s.add(i):s.delete(i);ST.done[id]=[...s].sort((a,b)=>a-b);if(!ST.done[id].length)delete ST.done[id];save()};
const resumeIdx=p=>{const i=p.steps.findIndex((_,k)=>!isDone(p.id,k));return i<0?0:i};
let lastRecKey='';
function trackRecent(q){const id=q.get('p');const p=id&&lt(id);if(!p)return;const passo=Math.min(Math.max(1,Number(q.get('passo')||1)||1),p.steps.length);const key=id+'#'+passo;if(key===lastRecKey)return;lastRecKey=key;ST.rec=[{id,passo,ts:Date.now()},...ST.rec.filter(r=>r.id!==id)].slice(0,12);save()}
let lastList=[];

/* ---- aviso flutuante ---- */
let toastT;function toast(msg){let t=document.getElementById('po-toast');if(!t){t=document.createElement('div');t.id='po-toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=msg;t.style.display='';t.style.animation='none';void t.offsetWidth;t.style.animation='';clearTimeout(toastT);toastT=setTimeout(()=>{t.style.display='none'},2400)}

/* ---- peças da lista ---- */
const timeAgo=ts=>{const m=Math.round((Date.now()-ts)/60000);if(m<1)return'agora';if(m<60)return`há ${m} min`;const h=Math.round(m/60);if(h<24)return`há ${h} h`;const d=Math.round(h/24);return d===1?'ontem':`há ${d} dias`};
function procCard(p){const n=p.steps.length,d=doneCount(p),r=resumeIdx(p),fav=isFav(p.id);
return`<li class="pcard"><button type="button" class="pcard-main" ${dn({p:p.id,passo:String(d&&d<n?r+1:1)})}><span class="flex flex-wrap items-center gap-2"><span class="text-xs font-medium text-muted-foreground">${esc(W(p.system).name)}</span>${badge(overall(p))}${p.recording?`<span class="rounded-md border px-1.5 py-0.5 text-xs">${esc(Ae[K(p)])}</span>`:''}${p.flow?`<span class="rounded-md border px-1.5 py-0.5 text-xs">${esc(V[p.flow])}</span>`:''}</span><span class="mt-1 block text-base font-medium">${esc(p.name)}</span><span class="mt-1 block text-sm text-muted-foreground">${esc(p.objective)}</span>${d?`<span class="mini-prog"><span class="track"><span class="fill" style="display:block;width:${d/n*100}%"></span></span>${d===n?'Concluído':`${d} de ${n} passos · continuar no ${r+1}`}</span>`:`<span class="mt-2 block text-xs text-muted-foreground">${n} passos</span>`}</button><button type="button" class="star-btn" data-act="fav" data-id="${esc(p.id)}" aria-pressed="${fav}" aria-label="${fav?'Remover dos favoritos':'Adicionar aos favoritos'}: ${esc(p.name)}" title="${fav?'Remover dos favoritos':'Favoritar'}">${fav?'★':'☆'}</button></li>`}

function homeStrip(q,f){if(f.query||f.system||f.validation||f.flow||f.recording||q.get('fav')==='1')return'';
const prog=G.filter(p=>{const d=doneCount(p);return d>0&&d<p.steps.length}).map(p=>({p,ts:(ST.rec.find(r=>r.id===p.id)||{ts:0}).ts})).sort((a,b)=>b.ts-a.ts).slice(0,5);
const favs=ST.fav.map(lt).filter(Boolean).slice(0,6);
const recs=ST.rec.map(r=>({r,p:lt(r.id)})).filter(x=>x.p).slice(0,6);
if(!prog.length&&!favs.length&&!recs.length)return`<p class="home-tip">Dica: use <kbd>Ctrl K</kbd> para buscar em procedimentos, passos, sistemas, gravações e pendências. Marque ☆ para fixar procedimentos aqui, e marque os passos como feitos para retomar depois.</p>`;
const box=(t,items)=>items.length?`<section class="home-box" aria-label="${t}"><h3>${t}</h3><ul>${items.join('')}</ul></section>`:'';
return`<div class="home">${box('Continuar de onde parou',prog.map(({p})=>{const r=resumeIdx(p);return`<li><button type="button" class="home-link" ${dn({p:p.id,passo:String(r+1)})}><span class="t">${esc(p.name)}</span><span class="m">${doneCount(p)}/${p.steps.length} · passo ${r+1}</span></button></li>`}))}
${box('Favoritos',favs.map(p=>`<li><button type="button" class="home-link" ${dn({p:p.id,passo:String(resumeIdx(p)+1)})}><span aria-hidden="true" style="color:oklch(68% .15 75)">★</span><span class="t">${esc(p.name)}</span><span class="m">${esc(W(p.system).name)}</span></button></li>`))}
${box('Vistos recentemente',recs.map(({r,p})=>`<li><button type="button" class="home-link" ${dn({p:p.id,passo:String(r.passo)})}><span class="t">${esc(p.name)}</span><span class="m">${timeAgo(r.ts)}</span></button></li>`))}</div>`}

/* ---- procedimento: ações e barra de execução ---- */
function procActions(p,c){const fav=isFav(p.id);return`<div class="proc-actions"><button type="button" class="btn btn-outline btn-sm" data-act="fav" data-id="${esc(p.id)}" aria-pressed="${fav}">${fav?'★ Favorito':'☆ Favoritar'}</button><button type="button" class="btn btn-outline btn-sm" data-act="copy-link">${IC2.link}Copiar link deste passo</button><button type="button" class="btn btn-outline btn-sm" data-act="print" data-id="${esc(p.id)}">${IC2.print}Imprimir / PDF</button>${doneCount(p)?`<button type="button" class="btn btn-ghost btn-sm" data-act="reset" data-id="${esc(p.id)}">Reiniciar progresso</button>`:''}</div>`}
function execBar(p,c){const n=p.steps.length,d=isDone(p.id,c),last=c===n-1,all=doneCount(p)===n;
return`${all?`<div class="finish" role="status">${IC2.check}<p><span class="font-medium">Procedimento concluído.</span> Todos os ${n} passos foram marcados como feitos neste navegador.</p></div>`:''}<div class="exec"><button class="btn btn-outline" ${dn({passo:String(c)})} ${c===0?'disabled':''}>${IC.back}Anterior</button><button type="button" class="done-chip" data-act="done" data-id="${esc(p.id)}" data-i="${c}" aria-pressed="${d}">${d?IC2.check+'Feito':'Marcar como feito'}</button><span class="grow"></span>${last?(d?'':`<button class="btn btn-success" data-act="done-next" data-id="${esc(p.id)}" data-i="${c}">${IC2.check}Concluir procedimento</button>`):`<button class="btn" data-act="done-next" data-id="${esc(p.id)}" data-i="${c}">${d?'Próximo':'Feito e próximo'}${IC.next}</button>`}<p class="kbd-hint"><span><kbd>←</kbd> <kbd>→</kbd> navegar</span><span><kbd>M</kbd> marcar feito</span><span><kbd>Ctrl K</kbd> buscar</span></p></div>`}

/* ---- navegação absoluta ---- */
function go(o,after){const n=new URLSearchParams();for(const[k,v]of Object.entries(o))if(v!=null&&v!=='')n.set(k,v);const url='#/caderno'+(n.toString()?'?'+n:'');if(location.hash===url)render();else location.hash=url;window.scrollTo(0,0);if(after)setTimeout(after,60)}
const flashEl=id=>{const el=document.getElementById(id);if(el){el.scrollIntoView({block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}};

/* ---- exportação CSV (padrão Excel pt-BR: ponto e vírgula + BOM) ---- */
const today=()=>{const d=new Date();return[String(d.getDate()).padStart(2,'0'),String(d.getMonth()+1).padStart(2,'0'),d.getFullYear()].join('/')};
const stamp=()=>today().split('/').reverse().join('-');
function csv(name,head,rows){const q=v=>{const s=String(v??'');return/[;"\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};const txt='﻿'+[head,...rows].map(r=>r.map(q).join(';')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}));a.download=`${name}-${stamp()}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast(`${rows.length} linhas exportadas (${a.download})`)}
const EXP={
'csv-procs':()=>csv('caderno-procedimentos',['ID','Sistema','Procedimento','Objetivo','Validação','Fluxo','Fonte','Passos','Passos feitos (este navegador)','Favorito','Lacunas'],(lastList.length?lastList:G).map(p=>[p.id,W(p.system).name,p.name,p.objective,Ge[overall(p)],p.flow?V[p.flow]:'',p.recording?Ae[K(p)]:'',p.steps.length,doneCount(p),isFav(p.id)?'Sim':'Não',(p.gaps||[]).join(' | ')])),
'csv-pend':()=>csv('caderno-pendencias',['Tipo','ID','Severidade','Item','Motivo / procedimento','Próximo passo'],[...Oe.map(v=>['Validação',v.id,v.severity,v.issue,v.reason,v.next]),...G.flatMap(p=>(p.gaps||[]).map(g=>['Lacuna',p.id,'',g,p.name,''])),...G.flatMap(p=>p.steps.map((s,i)=>s.validation!=='CONFIRMADO'?['Passo a confirmar',`${p.id} · passo ${i+1}`,Ge[s.validation],s.title,p.name,s.note||'']:null).filter(Boolean))]),
'csv-dados':()=>csv('caderno-dados',['Dado','Origem','Destino','Finalidade','Evidência','Fluxo','Observação','Procedimento'],L.map(r=>[r.data,r.source,r.target,r.purpose,qe[r.evidence]||r.evidence,V[r.flow]||r.flow||'',r.note||'',bt(r.procedureId)]))};

/* ---- impressão / PDF ---- */
function printProc(p){let root=document.getElementById('print-root');if(!root){root=document.createElement('div');root.id='print-root';document.body.appendChild(root)}
root.innerHTML=`<article class="pr"><p class="meta">Faiston Fidax · Caderno Técnico Operacional · ${esc(p.path.join(' › '))}</p><h1>${esc(p.name)}</h1><p class="meta">Sistema: ${esc(W(p.system).name)} · Validação: ${esc(Ge[overall(p)])}${p.flow?` · Fluxo: ${esc(V[p.flow])}`:''}${p.reviewedAt?` · Revisado em ${esc(Fe(p.reviewedAt))}`:''}</p><p>${esc(p.objective)}</p>
${p.prerequisites?.length?`<h2>Antes de começar</h2><ul>${p.prerequisites.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
<h2>Passo a passo</h2><table><thead><tr><th style="width:2rem">#</th><th>Passo</th><th style="width:6.5rem">Validação</th><th style="width:3rem">Feito</th></tr></thead><tbody>${p.steps.map((s,i)=>`<tr><td>${i+1}</td><td><strong>${esc(Ze[s.action]||'')}${Ze[s.action]?': ':''}${esc(s.title)}</strong>${s.body?`<br>${esc(s.body)}`:''}${s.value?`<br>Valor: <code>${esc(s.value)}</code>`:''}${s.origin||s.destination?`<br>De: ${esc(s.origin||'—')} · Para: ${esc(s.destination||'—')}`:''}${s.note?`<br><em>Obs.: ${esc(s.note)}</em>`:''}</td><td>${esc(Ge[s.validation])}</td><td>${isDone(p.id,i)?'☑':'☐'}</td></tr>`).join('')}</tbody></table>
${p.decisions?.length?`<h2>Decisões, exceções e avisos</h2><ul>${p.decisions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
${p.gaps?.length?`<h2>O que ainda falta confirmar</h2><ul>${p.gaps.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
<p class="foot">Documento interno gerado em ${today()} a partir do Caderno (${esc(p.id)}). Passos marcados como “Inferido” ou “Pendente” não são procedimento homologado.</p></article>`;
window.print()}

/* ---- copiar link ---- */
function copyText(t){const ok=()=>toast('Link copiado');const fb=()=>{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){toast('Não foi possível copiar')}a.remove()};if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,fb);else fb()}

/* ---- busca global (Ctrl+K) ---- */
let IDX=null;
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
const ck={open:false,q:'',sel:0,res:[]};
const hl=(txt,terms)=>{let h=esc(txt);if(!terms.length)return h;const src=J(txt);const marks=[];terms.forEach(t=>{const i=src.indexOf(t);if(i>=0)marks.push([i,i+t.length])});if(!marks.length)return h;marks.sort((a,b)=>a[0]-b[0]);let out='',pos=0;for(const[a,b]of marks){if(a<pos)continue;out+=esc(txt.slice(pos,a))+'<mark>'+esc(txt.slice(a,b))+'</mark>';pos=b}return out+esc(txt.slice(pos))};
function ckSearch(){IDX=IDX||buildIdx();const terms=J(ck.q).split(/\s+/).filter(Boolean);
if(!terms.length){const rec=ST.rec.map(r=>lt(r.id)).filter(Boolean).slice(0,5).map(p=>({g:'Recentes',ic:'↺',t:p.name,s:`${W(p.system).name} · ${doneCount(p)}/${p.steps.length} feitos`,go:()=>go({p:p.id,passo:String(resumeIdx(p)+1)})}));const fav=ST.fav.map(lt).filter(Boolean).slice(0,5).map(p=>({g:'Favoritos',ic:'★',t:p.name,s:W(p.system).name,go:()=>go({p:p.id,passo:String(resumeIdx(p)+1)})}));ck.res=[...fav,...rec,...IDX.filter(x=>x.g==='Ir para'||x.g==='Ações')];ck.terms=[];return}
const qn=J(ck.q);const sc=IDX.map(x=>{if(!terms.every(t=>x.h.includes(t)||J(x.t).includes(t)))return null;const tn=J(x.t);let v=x.w;if(tn===qn)v+=10;else if(tn.startsWith(qn))v+=6;else if(terms.every(t=>tn.includes(t)))v+=4;return{x,v}}).filter(Boolean).sort((a,b)=>b.v-a.v);
const per={};ck.res=sc.filter(({x})=>(per[x.g]=(per[x.g]||0)+1)<=(x.g==='Passos'?8:6)).map(o=>o.x);
const order=['Ir para','Procedimentos','Sistemas','Passos','Gravações','Dados','Pendências','Ações'];ck.res.sort((a,b)=>order.indexOf(a.g)-order.indexOf(b.g));ck.terms=terms}
function ckRender(){let root=document.getElementById('cmdk-root');if(!root){root=document.createElement('div');root.id='cmdk-root';document.body.appendChild(root)}
if(!ck.open){root.innerHTML='';return}
const first=!root.firstChild;
if(first)root.innerHTML=`<div class="ck-back" id="ck-back"><div class="ck" role="dialog" aria-modal="true" aria-label="Buscar no Caderno"><div class="ck-in">${IC2.search}<input id="cmdk-q" type="text" autocomplete="off" spellcheck="false" placeholder="Buscar procedimento, passo, sistema, gravação, dado…" role="combobox" aria-expanded="true" aria-controls="ck-list" aria-autocomplete="list"><kbd>Esc</kbd></div><ul class="ck-list" id="ck-list" role="listbox"></ul><div class="ck-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> escolher</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Esc</kbd> fechar</span></div></div></div>`;
const ul=document.getElementById('ck-list');let g='',html='';
if(!ck.res.length)html=`<li class="ck-empty">Nada encontrado para “${esc(ck.q)}”. Tente outra palavra.</li>`;
ck.res.forEach((x,i)=>{if(x.g!==g){g=x.g;html+=`<li class="ck-grp" role="presentation">${esc(g)}</li>`}html+=`<li class="ck-item" role="option" id="ck-o${i}" data-ck="${i}" aria-selected="${i===ck.sel}"><span class="ck-ic" aria-hidden="true">${esc(x.ic)}</span><span class="ck-tx"><b>${hl(x.t,ck.terms||[])}</b><small>${esc(x.s||'')}</small></span></li>`});
ul.innerHTML=html;const inp=document.getElementById('cmdk-q');inp.setAttribute('aria-activedescendant',ck.res.length?'ck-o'+ck.sel:'');
const cur=document.getElementById('ck-o'+ck.sel);if(cur)cur.scrollIntoView({block:'nearest'});if(first){inp.value=ck.q;inp.focus()}}
let ckReturn=null;
function ckOpen(){if(ck.open)return;ckReturn=document.activeElement;ck.open=true;ck.q='';ck.sel=0;ckSearch();ckRender()}
function ckClose(){ck.open=false;ckRender();if(ckReturn&&document.contains(ckReturn))try{ckReturn.focus()}catch(e){}}
function ckPick(i){const x=ck.res[i];if(!x)return;ckClose();x.go()}

/* ---- tema ---- */
function toggleTheme(){const m=document.documentElement.dataset.mode==='dark'?'light':'dark';document.documentElement.dataset.mode="light";try{localStorage.setItem('po-mode',m)}catch(e){}render();toast(m==='dark'?'Tema escuro ativado':'Tema claro ativado')}

/* ---- eventos ---- */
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
document.addEventListener('input',e=>{if(e.target.id==='cmdk-q'){ck.q=e.target.value;ck.sel=0;ckSearch();ckRender()}});
document.addEventListener('mousemove',e=>{const o=e.target.closest&&e.target.closest('[data-ck]');if(o&&+o.dataset.ck!==ck.sel){ck.sel=+o.dataset.ck;document.querySelectorAll('.ck-item').forEach(el=>el.setAttribute('aria-selected',el.dataset.ck==ck.sel));document.getElementById('cmdk-q')?.setAttribute('aria-activedescendant','ck-o'+ck.sel)}});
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

/* ================= v3: início (pergunta + bento) e procedimento em modo foco ================= */
const I3={home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>',list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',play:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',sys:'<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>',map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',data:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',flag:'<path d="M5 21V4h11l-2 4 2 4H5"/>',pie:'<path d="M12 3v9h9A9 9 0 1 1 12 3z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',star:'<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',print:'<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>',reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',back:'<path d="M19 12H5M11 18l-6-6 6-6"/>',check:'<path d="m5 12 5 5 9-10"/>',side:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'};
const ic=(k,c='')=>`<svg class="i3 ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I3[k]}</svg>`;
const SEC=[['inicio','Início','home'],['procedimentos','Biblioteca','book'],['demandas','Demandas','task'],['linha-do-tempo','Mapa','map'],['implantacoes','Implantações','rocket']];
const SECT={inicio:'Início',procedimentos:'Procedimentos',demandas:'Demandas',ajuda:'Guia de uso',gravacoes:'Gravações',sistemas:'Sistemas','linha-do-tempo':'Mapa visual',implantacoes:'Implantações',dados:'Dados e papéis',pendencias:'Pendências',cobertura:'Cobertura'};
let railOpen=true;try{railOpen=localStorage.getItem('po-rail')!=='0'}catch(e){}

/* ---- shell ---- */
function shell3(route,content){const{q}=parse();const focus=!!lt(q.get('p'));const aba=SECT[q.get('aba')]?q.get('aba'):'inicio';const dark=document.documentElement.dataset.mode==='dark';
return`<div class="s3 ${focus?'is-focus':''}"><aside class="r3" aria-label="Seções do Caderno"><a class="r3-logo" href="#/caderno" aria-label="Fidax · Caderno"><img class="lg-l" alt="" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIwIiB5MT0iMSIgeDI9IjEiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMyMjI2QzAiLz48c3RvcCBvZmZzZXQ9Ii4zNSIgc3RvcC1jb2xvcj0iIzAwNTRFQyIvPjxzdG9wIG9mZnNldD0iLjg1IiBzdG9wLWNvbG9yPSIjMDBGQUZCIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9Im0iIHgxPSIwIiB5MT0iMSIgeDI9IjEiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiM5NjBBOUMiLz48c3RvcCBvZmZzZXQ9Ii40IiBzdG9wLWNvbG9yPSIjRkQxMUE0Ii8+PHN0b3Agb2Zmc2V0PSIuODUiIHN0b3AtY29sb3I9IiNGRDU2NjUiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cGF0aCBkPSJNMTYgNjBMNTAgMjhMODQgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0idXJsKCNhKSIgc3Ryb2tlLXdpZHRoPSIxNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTTE2IDg2TDUwIDU0TDg0IDg2IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjbSkiIHN0cm9rZS13aWR0aD0iMTUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjwvc3ZnPg=="><img class="lg-d" alt="" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIwIiB5MT0iMSIgeDI9IjEiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMyMjI2QzAiLz48c3RvcCBvZmZzZXQ9Ii4zNSIgc3RvcC1jb2xvcj0iIzAwNTRFQyIvPjxzdG9wIG9mZnNldD0iLjg1IiBzdG9wLWNvbG9yPSIjMDBGQUZCIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9Im0iIHgxPSIwIiB5MT0iMSIgeDI9IjEiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiM5NjBBOUMiLz48c3RvcCBvZmZzZXQ9Ii40IiBzdG9wLWNvbG9yPSIjRkQxMUE0Ii8+PHN0b3Agb2Zmc2V0PSIuODUiIHN0b3AtY29sb3I9IiNGRDU2NjUiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cGF0aCBkPSJNMTYgNjBMNTAgMjhMODQgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0idXJsKCNhKSIgc3Ryb2tlLXdpZHRoPSIxNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTTE2IDg2TDUwIDU0TDg0IDg2IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjbSkiIHN0cm9rZS13aWR0aD0iMTUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjwvc3ZnPg=="><span class="r3-wm"><b>Fidax</b><small>Caderno Técnico Operacional</small></span></a><nav class="r3-nav">${SEC.map(([k,l,i])=>`<a href="#/caderno?aba=${k}" ${!focus&&rdAtivo(k,aba)?'aria-current="page"':''} title="${l}">${ic(i)}<span>${l}</span></a>`).join('')}</nav><div class="r3-foot"><button type="button" data-act="cmdk" title="Buscar (Ctrl K)">${ic('search')}<span>Buscar</span></button><button type="button" data-tut="guia" title="Guia de uso">${ic("help")}<span>Ajuda</span></button><button type="button" data-act="theme" title="${dark?'Tema claro':'Tema escuro'}">${ic(dark?'sun':'moon')}<span>Tema</span></button>${sairLateral()}</div></aside>
<main class="m3">${focus?content:`<header class="t3"><div class="t3-crumb"><span>Fidax · Caderno Técnico Operacional</span>${aba!=='inicio'?`<b>/ ${rdGrupo.includes(aba)?'Biblioteca / ':''}${SECT[aba]}</b>`:''}</div><div class="t3-r">${contaTopo()}<button type="button" class="t3-search" data-act="cmdk">${ic('search')}<span>Buscar em tudo</span><kbd>Ctrl K</kbd></button></div></header><div class="pg3 pg-${aba}">${rdSub(aba)}${content}</div>`}</main></div>`}

/* ---- roteamento ---- */
function caderno3(q){const id=q.get('p');if(id){const p=lt(id);if(!p)return`<div class="pg3">${emptyS('Procedimento não encontrado','O identificador deste link não existe no catálogo atual.')}<p><a class="btn btn-outline" href="#/caderno">Voltar ao início</a></p></div>`;return focusView(p,Math.max(0,Number(q.get('passo')||1)-1)||0)}
const aba=SECT[q.get('aba')]?q.get('aba'):'inicio';
if(aba==='inicio')return homeView();
const head=(t,d)=>`<div class="ph3"><h1>${t}</h1>${d?`<p>${d}</p>`:''}</div>`;
return{procedimentos:()=>q.get('novo')?iaComposer():hd4('Catálogo','Procedimentos','Os criados pelo time e o catálogo vindo das gravações.')+rdKpisProc()+procNovo(q),demandas:()=>demandasView(q),ajuda:()=>ajudaView(q),gravacoes:()=>gravView(q),sistemas:()=>tabSistemas4(q),'linha-do-tempo':()=>mapaView(q),implantacoes:()=>implView(q),dados:()=>tabDados4(q),pendencias:tabPendencias4,cobertura:tabCobertura4}[aba]()}

/* ---- início: pergunta + bento ---- */
let askQ='';
const STOP=new Set('a o e de da do das dos para pra por em no na nos nas um uma uns umas com que como eu meu minha quero preciso fazer ao aos se sobre'.split(' '));
const SYN={acesso:['usuario','login'],login:['usuario','acesso'],usuario:['acesso'],senha:['usuario'],pedir:['solicitar','solicitacao'],solicitar:['pedir','solicitacao'],pedido:['solicitacao','pedir'],fechar:['desmobilizacao'],encerrar:['desmobilizacao'],desmobilizar:['desmobilizacao'],abrir:['abertura'],inaugurar:['inauguracao','abertura'],equipamento:['equipamentos'],saldo:['capex','pep'],chamado:['ritm','chamado'],cartao:['bandeiras','sitef']};
const vars=t=>[t,...(SYN[t]||[])];
function askSearch(text){const terms=J(text).split(/[^a-z0-9]+/).filter(t=>t.length>1&&!STOP.has(t));if(!terms.length)return[];
return G.map(p=>{const FL=[['no nome',J(p.name),5],['na categoria',J([p.category,p.subcategory,...(p.keywords||[]),...(p.path||[])].join(' ')),3],['no sistema',J(W(p.system).name),3],['no objetivo',J(p.objective),2]];let score=0;const hit=new Set(),why=[];
terms.forEach(t=>{const vs=vars(t);const has=h=>vs.some(v=>h.includes(v));let best=0,where='';for(const[w,h,k]of FL)if(has(h)&&k>best){best=k;where=w}if(!best){const i=p.steps.findIndex(s=>has(J([s.title,s.body,s.value].join(' '))));if(i>=0){best=1;where=`no passo ${i+1}`}}if(best){score+=best;hit.add(t);if(!why.includes(where))why.push(where)}});
const all=FL.map(f=>f[1]).join(' | ');for(let i=0;i<terms.length-1;i++){const a=terms[i],b=terms[i+1];if(all.includes(a+' '+b)||all.includes(b+' '+a))score+=8}
return{p,score:score+hit.size*4,hit:hit.size,why,terms:terms.flatMap(vars)}}).filter(r=>r.hit>=Math.max(1,Math.ceil(terms.length/2))).sort((a,b)=>b.hit-a.hit||b.score-a.score).slice(0,5)}
const markT=(txt,terms)=>{let out=esc(txt);const src=J(txt);const seg=[];terms.forEach(t=>{let i=src.indexOf(t);if(i>=0)seg.push([i,i+t.length])});if(!seg.length)return out;seg.sort((a,b)=>a[0]-b[0]);out='';let pos=0;for(const[a,b]of seg){if(a<pos)continue;out+=esc(txt.slice(pos,a))+'<mark>'+esc(txt.slice(a,b))+'</mark>';pos=b}return out+esc(txt.slice(pos))};
const joinPt=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
function askResults(){if(!askQ.trim())return'';const rs=askSearch(askQ);if(!rs.length)return`<div class="ax-none">Nada encontrado para “${esc(askQ)}”. Tente o nome do sistema (SOMA, Outlook, Excel) ou uma ação (solicitar, consultar, conferir).</div>`;
return`<ol class="ax-list" aria-label="Procedimentos encontrados">${rs.map((r,k)=>{const p=r.p,d=doneCount(p),n=p.steps.length,ri=resumeIdx(p);return`<li class="ax ${k===0?'top':''}"><span class="ax-ic">${esc(W(p.system).name.slice(0,2))}</span><div class="ax-tx"><b>${markT(p.name,r.terms)}</b><small>${esc(W(p.system).name)} · ${n} passos · ${esc(Ge[overall(p)])}${d?` · ${d}/${n} feitos`:''}</small><span class="ax-why">Encontrado ${esc(joinPt(r.why.slice(0,3)))}</span></div><a class="btn3 ${k===0?'pri':''}" href="#/caderno?aba=inicio&p=${encodeURIComponent(p.id)}&passo=${d&&d<n?ri+1:1}">${d&&d<n?`Retomar no ${ri+1}`:'Abrir'}${ic('arrow')}</a></li>`}).join('')}</ol>`}
const ring=(v,n,size=104)=>`<span class="ring3" style="--p:${n?v/n*100:0};--s:${size}px"><b>${v}<small>/${n}</small></b></span>`;
function homeView(){const h=new Date().getHours();const hi=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';const wd=new Date().toLocaleDateString('pt-BR',{weekday:'long'});
const prog=G.filter(p=>{const d=doneCount(p);return d>0&&d<p.steps.length}).map(p=>({p,ts:(ST.rec.find(r=>r.id===p.id)||{ts:0}).ts})).sort((a,b)=>b.ts-a.ts);
const steps={CONFIRMADO:0,INFERIDO:0,PENDENTE:0};G.forEach(p=>p.steps.forEach(s=>steps[s.validation]++));const tot=steps.CONFIRMADO+steps.INFERIDO+steps.PENDENTE;
const sysCount=at.map(e=>({e,n:G.filter(p=>p.system===e.id).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n);const big=sysCount.slice(0,6),rest=sysCount.slice(6);
const chips=[['Desmobilização','desmobilizacao'],['Projeto','projeto'],['Abertura de loja','abertura loja'],['Consultar saldo','saldo'],['Acompanhar chamado','acompanhar chamado'],...sysCount.slice(0,4).map(x=>[x.e.name,x.e.name])];
let cont;if(prog.length){const p=prog[0].p,d=doneCount(p),n=p.steps.length,ri=resumeIdx(p);
cont=`<a class="b3 b3-cont" href="#/caderno?aba=inicio&p=${encodeURIComponent(p.id)}&passo=${ri+1}"><div class="lbl3">Continuar de onde parou</div><h3>${esc(p.name)}</h3><p>${esc(W(p.system).name)} · próximo: <b>${esc(p.steps[ri].title)}</b></p>${ring(d,n)}<div class="segs">${p.steps.map((_,i)=>`<span class="${isDone(p.id,i)?'d':''}"></span>`).join('')}</div><span class="btn3 pri">Retomar no passo ${ri+1}${ic('arrow')}</span>${prog.length>1?`<span class="b3-more">+ ${prog.length-1} em andamento</span>`:''}</a>`}
else{const ok=G.filter(p=>overall(p)==='CONFIRMADO');cont=`<div class="b3 b3-cont"><div class="lbl3">Prontos para usar</div><h3>Procedimentos com todos os passos confirmados</h3><p>Comece por estes. Marque os passos como feitos e o Caderno guarda onde você parou.</p><ul class="b3-ul">${ok.map(p=>`<li><a href="#/caderno?aba=inicio&p=${encodeURIComponent(p.id)}&passo=1"><span class="dot3 ok"></span><span class="t">${esc(p.name)}</span><span class="m">${esc(W(p.system).name)} · ${p.steps.length}</span></a></li>`).join('')}</ul></div>`}
const favs=ST.fav.map(lt).filter(Boolean).slice(0,5),recs=ST.rec.map(r=>({r,p:lt(r.id)})).filter(x=>x.p).slice(0,5);
return`<section class="hx"><div class="hx-hero"><div class="lbl3">${esc(wd)}, ${today()}</div><h1>${hi}, Luis. <span>O que você precisa fazer?</span></h1>
<div class="ask3"><label for="ask-q" class="sr3">Descreva o que você precisa fazer</label>${ic('search')}<input id="ask-q" type="text" autocomplete="off" spellcheck="false" value="${esc(askQ)}" placeholder="Ex.: pedir usuário para loja nova, saldo de PEP, desmobilização…" aria-describedby="ask-hint" aria-controls="ask-res"><kbd id="ask-hint">Enter abre</kbd></div>
<div class="ask-chips" aria-label="Sugestões">${chips.map(([l,v])=>`<button type="button" class="chip3" data-ask="${esc(v)}">${esc(l)}</button>`).join('')}</div>
<div id="ask-res" aria-live="polite">${askResults()}</div></div>
<div class="bento3">${cont}
<div class="b3 b3-sys"><div class="b3-h"><h3>Sistemas</h3><span>${G.length} procedimentos</span></div><div class="tm3">${big.map((x,i)=>`<a href="#/caderno?aba=procedimentos&sistema=${encodeURIComponent(x.e.id)}" style="flex:${x.n} 1 ${70+x.n*14}px" class="${i===0?'lead':''}"><span>${esc(x.e.name)}</span><b>${x.n}</b></a>`).join('')}${rest.length?`<a href="#/caderno?aba=sistemas" style="flex:${rest.length} 1 120px" class="rest"><span>+${rest.length} sistemas</span><b>${rest.reduce((s,x)=>s+x.n,0)}</b></a>`:''}</div></div>
<div class="b3 b3-cov"><div class="b3-h"><h3>Cobertura dos passos</h3>${ic('arrow')}</div><div class="big3">${Math.round(steps.CONFIRMADO/tot*100)}%<small>confirmados</small></div><div class="stack3"><span class="ok" style="width:${steps.CONFIRMADO/tot*100}%"></span><span class="warn" style="width:${steps.INFERIDO/tot*100}%"></span><span class="bad" style="width:${steps.PENDENTE/tot*100}%"></span></div><p class="cap3">${steps.CONFIRMADO} confirmados · ${steps.INFERIDO} inferidos · ${steps.PENDENTE} pendentes</p></div>

<div class="b3 b3-fav"><div class="b3-h"><h3>Favoritos</h3><span>${ST.fav.length||''}</span></div>${favs.length?`<ul class="b3-ul">${favs.map(p=>`<li><a href="#/caderno?aba=inicio&p=${encodeURIComponent(p.id)}&passo=${resumeIdx(p)+1}"><span class="star3">★</span><span class="t">${esc(p.name)}</span></a></li>`).join('')}</ul>`:`<p class="cap3">Toque na ☆ de um procedimento para fixá-lo aqui.</p>`}</div>
<div class="b3 b3-rec"><div class="b3-h"><h3>Gravações de origem</h3><a href="#/caderno?aba=gravacoes">Ver todas</a></div><ul class="rec3">${X.map(r=>`<li><a href="#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(r.id)}"><span class="thumb3">${ic('play')}<i>${Z(r.durationSeconds)}</i></span><span class="t"><b>${esc(r.title)}</b><small>${esc(r.source)} · ${Fe(r.date)} · ${r.chapters.length} capítulos</small></span></a></li>`).join('')}</ul></div>
<div class="b3 b3-hist"><div class="b3-h"><h3>Vistos recentemente</h3></div>${recs.length?`<ul class="b3-ul">${recs.map(({r,p})=>`<li><a href="#/caderno?aba=inicio&p=${encodeURIComponent(p.id)}&passo=${r.passo}"><span class="t">${esc(p.name)}</span><span class="m">${timeAgo(r.ts)}</span></a></li>`).join('')}</ul>`:`<p class="cap3">Os procedimentos que você abrir aparecem aqui.</p>`}</div>
</div></section>`}

/* ---- procedimento em modo foco ---- */
function focusView(p,idx){const n=p.steps.length,c=Math.min(Math.max(idx,0),n-1),l=p.steps[c],scr=l.screenId?p.screens.find(s=>s.id===l.screenId):null,cap=l.captureId?F.find(f=>f.id===l.captureId):null;
const d=isDone(p.id,c),all=doneCount(p)===n,fav=isFav(p.id),last=c===n-1;
const dl=demoLinks(p),rec=nrec(K(p)),others=[...new Set([K(p),...chaptersOf(p.id).map(x=>x.recording)])].filter(r=>r!==K(p));
const caps=[...new Set(p.steps.map(s=>s.captureId).filter(Boolean))].map(id=>F.find(f=>f.id===id)).filter(Boolean);
const vcls=v=>v==='CONFIRMADO'?'ok':v==='INFERIDO'?'warn':'bad';
const tool=(act,icon,label,extra='')=>`<button type="button" class="fx-tool" data-act="${act}" data-id="${esc(p.id)}" title="${label}" aria-label="${label}" ${extra}>${ic(icon)}</button>`;
const screen=cap?captureFig(cap,false):'';
return`<article class="fx ${railOpen?'':'rail-off'} ${screen?'':'fx-nosc'}" aria-labelledby="fx-title">
<header class="fx-top"><a class="fx-x" href="#" ${dn({p:null,passo:null})} aria-label="Fechar procedimento">${ic('x')}</a>
<div class="fx-tt"><div class="lbl3">${esc(p.path.join(' › '))}</div><h1 id="fx-title">${esc(p.name)}</h1></div>
<ol class="fx-seg" aria-label="Passos">${p.steps.map((s,i)=>`<li><button type="button" ${dn({passo:String(i+1)})} class="${i===c?'c':isDone(p.id,i)?'d':''}" aria-label="Passo ${i+1}: ${esc(s.title)}${isDone(p.id,i)?' (feito)':''}" ${i===c?'aria-current="step"':''} title="${i+1}. ${esc(s.title)}"></button></li>`).join('')}</ol>
<span class="fx-count mono3">${c+1} / ${n}</span>
<div class="fx-tools">${p.ia?iaTools(p):''}${tool('rail','side',railOpen?'Ocultar linha do tempo':'Mostrar linha do tempo',`aria-pressed="${railOpen}"`)}${tool('fav','star',fav?'Remover dos favoritos':'Favoritar',`aria-pressed="${fav}"`)}${tool('copy-link','link','Copiar link deste passo')}${tool('print','print','Imprimir ou salvar em PDF')}${doneCount(p)?tool('reset','reset','Reiniciar progresso'):''}</div></header>
<div class="fx-body">
<aside class="fx-rail" aria-label="Linha do tempo dos passos"><div class="fx-meta"><span class="b3d ${vcls(overall(p))}">${esc(Ge[overall(p)])}</span><span>${esc(W(p.system).name)}</span>${p.flow?`<span>· ${esc(V[p.flow])}</span>`:''}</div>
<ol class="tl3">${p.steps.map((s,i)=>`<li class="${i===c?'c':isDone(p.id,i)?'d':''}"><button type="button" ${dn({passo:String(i+1)})}><span class="n">${isDone(p.id,i)&&i!==c?ic('check'):i+1}</span><span class="tx"><b>${esc(s.title)}</b><small class="${vcls(s.validation)}">${esc(Ge[s.validation])}${i===c?' · agora':''}</small></span></button></li>`).join('')}</ol>
<div class="fx-pre"><b>Antes de começar</b><ul>${p.prerequisites.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></aside>
<section class="fx-stage">${all?`<div class="fx-done" role="status">${ic('check')}<div><b>Procedimento concluído</b><p>Os ${n} passos estão marcados como feitos neste navegador.</p></div></div>`:''}
<div class="fx-card ${d?'is-done':''}"><div class="fx-num" aria-hidden="true">${String(c+1).padStart(2,'0')}</div>
<div class="fx-chips"><span class="b3d ${vcls(l.validation)}">● ${esc(Ge[l.validation])}</span><span class="b3d mute">${esc(Ze[l.action])}</span>${l.evidence?`<span class="b3d mute" title="${esc(Je[l.evidence])}">${esc(qe[l.evidence])}</span>`:''}${d?`<span class="b3d ok">${ic('check')}Feito</span>`:''}</div>
<h2>${esc(l.title)}</h2>${l.body?`<p class="fx-body-tx">${esc(l.body)}</p>`:''}
${l.value?`<div class="fx-val"><span class="lbl3">Valor</span><code>${esc(l.value)}</code><button type="button" class="btn3 sm" data-act="copy-val" data-v="${esc(l.value)}">${ic('copy')}Copiar</button></div>`:''}
${l.origin||l.destination?`<dl class="fx-od"><div><dt>De onde vem</dt><dd>${esc(l.origin??'—')}</dd></div><span aria-hidden="true">${ic('arrow')}</span><div><dt>Para onde vai</dt><dd>${esc(l.destination??'—')}</dd></div></dl>`:''}
${l.validation!=='CONFIRMADO'?`<div class="fx-warn" role="note"><b>Ainda precisa de validação.</b> Não trate este passo como instrução definitiva.</div>`:''}
${l.note?`<p class="fx-note"><b>Observação.</b> ${esc(l.note)}</p>`:''}
${l.time?`<a class="btn3 ghost" href="#" ${dn(JSON.parse(jlink(K(p),z(l.time))))}>${ic('play')}Ver este passo na gravação · ${Z(z(l.time))}</a>`:''}</div>
${!last?`<a class="fx-next" href="#" ${dn({passo:String(c+2)})}><span class="lbl3">Próximo · passo ${c+2}</span><b>${esc(p.steps[c+1].title)}</b>${ic('arrow')}</a>`:''}</section>
${screen?`<aside class="fx-screen" aria-label="Captura da gravação"><div class="lbl3">Captura da gravação</div>${screen}</aside>`:''}</div>
<footer class="fx-foot"><span class="fx-keys"><kbd>←</kbd><kbd>→</kbd> navegar <kbd>Espaço</kbd> feito <kbd>Esc</kbd> fechar</span><span class="fx-acts"><button class="btn3" ${dn({passo:String(c)})} ${c===0?'disabled':''}>${ic('back')}Voltar</button><button type="button" class="btn3 ${d?'okb':''}" data-act="done" data-id="${esc(p.id)}" data-i="${c}" aria-pressed="${d}">${ic('check')}${d?'Feito':'Marcar feito'}</button>${last?(all?'':`<button class="btn3 pri big" data-act="done-next" data-id="${esc(p.id)}" data-i="${c}">${ic('check')}Concluir procedimento</button>`):`<button class="btn3 pri big" data-act="done-next" data-id="${esc(p.id)}" data-i="${c}">${d?'Próximo passo':'Feito, próximo passo'}${ic('arrow')}</button>`}</span></footer>
<section class="fx-more" aria-label="Sobre este procedimento"><h2>Sobre este procedimento</h2><p class="fx-obj">${esc(p.objective)}${p.recording?' O que foi visto na gravação não é procedimento homologado.':''}</p>
<div class="fx-grid">
${p.ia?iaOrigemBox(p):`<div class="fx-box"><h3>Demonstração na gravação</h3><div class="fx-btns">${dl.map(x=>`<a class="btn3" href="#" ${dn(JSON.parse(jlink(x.recording,x.seconds)))}>${ic('play')}Ver demonstração · ${Z(x.seconds)}</a>`).join('')||'<span class="cap3">Sem trecho indicado.</span>'}</div><p class="cap3">Origem: “${esc(rec?.title)}” (${rec?Fe(rec.date):''}, ${esc(rec?.source)}).${p.timeRange?` Trecho ${esc(p.timeRange)}.`:''}${others.length?` Também citado em ${others.map(r=>esc(Ae[r])).join(', ')}.`:''}</p></div>`}
<div class="fx-box"><h3>O que ainda falta confirmar</h3>${p.gaps.length?`<ul>${p.gaps.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="cap3">Nenhuma lacuna registrada.</p>'}</div>
${p.decisions&&p.decisions.length?`<div class="fx-box"><h3>Decisões, exceções e avisos</h3><ul>${p.decisions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
${p.role?`<div class="fx-box"><h3>Quem executa</h3><p>${esc(p.role)}</p><p class="cap3">Papel visto na gravação; não é designação formal (VAL-04).</p></div>`:''}
${caps.length?`<div class="fx-box"><h3>Capturas</h3><div class="fx-btns">${caps.map(k=>{const i=p.steps.findIndex(s=>s.captureId===k.id);return`<a class="btn3 sm" href="#" ${dn({passo:String(i+1)})}><span class="mono3">${k.globalTime}</span>${esc(k.caption)}</a>`}).join('')}</div></div>`:''}
${anBox(p)}<div class="fx-box fx-pre2"><h3>Antes de começar</h3><ul>${p.prerequisites.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
</div><p class="cap3">${p.category?`Categoria: ${esc(p.category)}. `:''}${p.subcategory?`Subcategoria: ${esc(p.subcategory)}. `:''}Fonte: ${esc(p.sources.join(', '))} · Revisão: ${esc(p.reviewedAt)} · <span class="mono3">${esc(p.id)}</span></p></section></article>`}

/* ---- eventos v3 ---- */
function copyMsg(t,msg){const ok=()=>toast(msg);const fb=()=>{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){toast('Não foi possível copiar')}a.remove()};if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,fb);else fb()}
function setAsk(v){askQ=v;const r=document.getElementById('ask-res');if(r)r.innerHTML=askResults()}
document.addEventListener('click',e=>{const a=e.target.closest('[data-ask]');if(a){const inp=document.getElementById('ask-q');if(inp){inp.value=a.dataset.ask;inp.focus()}setAsk(a.dataset.ask);return}
const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='rail'){railOpen=!railOpen;try{localStorage.setItem('po-rail',railOpen?'1':'0')}catch(x){}render()}else if(b.dataset.act==='copy-val')copyMsg(b.dataset.v,'Valor copiado')});
document.addEventListener('input',e=>{if(e.target.id==='ask-q')setAsk(e.target.value)});
let viewKey=(()=>{const{q}=parse();return(q.get('aba')||'')+'|'+(q.get('p')||'')+'|'+(q.get('gravacao')||'')})();
addEventListener('hashchange',()=>{const{q}=parse();const k=(q.get('aba')||'')+'|'+(q.get('p')||'')+'|'+(q.get('gravacao')||'');if(k!==viewKey){viewKey=k;window.scrollTo(0,0)}});
document.addEventListener('keydown',e=>{if(ck.open||modal)return;
 if(e.target.id==='ask-q'){if(e.key==='Enter'){const f=document.querySelector('#ask-res .ax a');if(f){e.preventDefault();f.click()}}else if(e.key==='Escape'){e.target.value='';setAsk('')}return}
 const tg=e.target;if(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
 const{q}=parse();const p=lt(q.get('p'));if(!p)return;
 if(e.key===' '&&!/^(BUTTON|A)$/.test(tg.tagName)){e.preventDefault();const c=Math.min(Math.max(0,Number(q.get('passo')||1)-1),p.steps.length-1);setDone(p.id,c,!isDone(p.id,c));render()}
 else if(e.key==='Escape'){e.preventDefault();nav({p:null,passo:null})}});

/* ================= v4: abas secundárias redesenhadas ================= */
const VC=v=>v==='CONFIRMADO'?'ok':v==='INFERIDO'?'warn':v==='PENDENTE'?'bad':'none';
const ini=s=>String(s).replace(/[^A-Za-zÀ-ú0-9 ]/g,' ').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const hd4=(eyebrow,title,desc,right='')=>`<header class="h4x"><div><div class="lbl3">${eyebrow}</div><h1>${title}</h1>${desc?`<p>${desc}</p>`:''}</div>${right?`<div class="h4x-r">${right}</div>`:''}</header>`;
const legend4=()=>`<div class="lg4" aria-label="Legenda"><span><i class="sw ok"></i>Confirmado</span><span><i class="sw warn"></i>Inferido</span><span><i class="sw bad"></i>Pendente</span></div>`;
const stackBar=(c,title='')=>{const t=c.CONFIRMADO+c.INFERIDO+c.PENDENTE||1;return`<div class="sb4" role="img" aria-label="${title}${c.CONFIRMADO} confirmados, ${c.INFERIDO} inferidos, ${c.PENDENTE} pendentes">${[['CONFIRMADO','ok','confirmados'],['INFERIDO','warn','inferidos'],['PENDENTE','bad','pendentes']].map(([k,cl,l])=>c[k]?`<span class="${cl}" style="flex:${c[k]}" title="${c[k]} ${l} (${Math.round(c[k]/t*100)}%)"></span>`:'').join('')}</div>`};
const stepCount=ps=>{const c={CONFIRMADO:0,INFERIDO:0,PENDENTE:0};ps.forEach(p=>p.steps.forEach(s=>c[s.validation]++));return c};
const pLink=(p,base)=>`#/caderno?${base}&p=${encodeURIComponent(p.id)}&passo=${resumeIdx(p)+1}`;

/* ---------- Sistemas: lista + detalhe ---------- */
function tabSistemas4(q){const rows=at.map(e=>({e,ps:G.filter(p=>p.system===e.id),regs:Dt.filter(d=>d.system===e.id),caps:F.filter(f=>f.system===e.id),rel:L.filter(r=>J(`${r.source} ${r.target}`).includes(J(e.name)))})).sort((a,b)=>b.ps.length-a.ps.length||a.e.name.localeCompare(b.e.name,'pt-BR'));
const s=rows.find(x=>x.e.id===q.get('sis'))||rows[0],e=s.e,base=`aba=sistemas&sis=${encodeURIComponent(e.id)}`,c=stepCount(s.ps),nSteps=c.CONFIRMADO+c.INFERIDO+c.PENDENTE;
return hd4('Ecossistema','Sistemas',`${at.length} sistemas aparecem nas gravações. Escolha um para ver os procedimentos, os dados que passam por ele e as evidências.`)+rdKpisSis(rows)+
`<div class="sx"><nav class="sx-list" aria-label="Sistemas">${rows.map(x=>`<a href="#/caderno?aba=sistemas&sis=${encodeURIComponent(x.e.id)}" ${x===s?'aria-current="true"':''}><span class="av4">${esc(ini(x.e.name))}</span><span class="t"><b>${esc(x.e.name)}</b><small>${x.ps.length?`${x.ps.length} procedimento${x.ps.length>1?'s':''}`:(x.e.restricted?'Sem tutorial por segurança':'Sem tutorial')}</small></span>${x.ps.length?`<span class="n">${x.ps.length}</span>`:''}</a>`).join('')}</nav>
<article class="sx-d" aria-labelledby="sx-t"><header class="sx-hd"><span class="av4 xl">${esc(ini(e.name))}</span><div><h2 id="sx-t">${esc(e.name)}</h2><div class="sx-meta">${e.host?`<span class="mono3">${esc(e.host)}</span>`:''}${e.seal?`<span class="b3d mute">${esc(e.seal)}</span>`:''}${e.restricted?'<span class="b3d bad">Acesso restrito</span>':''}</div></div></header>
<p class="sx-purpose">${esc(e.purpose)}</p>
<dl class="kp4"><div><dt>Procedimentos</dt><dd>${s.ps.length}</dd></div><div><dt>Passos</dt><dd>${nSteps}</dd></div><div><dt>Registros no mapa</dt><dd>${s.regs.length}</dd></div><div><dt>Capturas</dt><dd>${s.caps.length}</dd></div></dl>
${nSteps?`<section class="sx-sec"><div class="sx-sh"><h3>Validação dos passos</h3>${legend4()}</div>${stackBar(c,e.name+': ')}<p class="cap3">${c.CONFIRMADO} confirmados · ${c.INFERIDO} inferidos · ${c.PENDENTE} pendentes</p></section>`:''}
${fluxosSecao(s.ps,e,base)}
${e.notes&&e.notes.length?`<section class="sx-sec"><h3>Como ele é usado</h3><ul class="nl4">${e.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></section>`:''}
${s.rel.length?`<section class="sx-sec"><h3>Dados que passam por aqui</h3><ul class="fl4 compact">${s.rel.map(r=>`<li><span class="nd">${esc(r.source)}</span><span class="ar"><em>${esc(r.data)}</em></span><span class="nd">${esc(r.target)}</span></li>`).join('')}</ul></section>`:''}
${s.regs.length?`<section class="sx-sec"><div class="sx-sh"><h3>Evidências nas gravações</h3></div><ol class="ev4">${s.regs.slice(0,5).map(d=>`<li><span class="mono3">${esc(d.source)} · ${esc(d.time)}</span><b>${esc(d.title)}</b></li>`).join('')}</ol>${s.regs.length>5?`<p class="cap3">+ ${s.regs.length-5} registros no mapa</p>`:''}</section>`:''}
</article></div>`}

/* ---------- Gravações: cartões + régua de capítulos ---------- */
function chapterRuler(r,t0,link){const D=r.durationSeconds;const cs=r.chapters;return`<div class="ru4" role="list" aria-label="Capítulos ao longo da gravação">${cs.map((c,i)=>{const end=i<cs.length-1?cs[i+1].startSeconds:D;const on=t0>=c.startSeconds&&t0<end;return`<a role="listitem" href="${link(c)}" class="${on?'on':''}${c.procedureId?' has':''}" style="flex:${Math.max(1,end-c.startSeconds)}" title="${Z(c.startSeconds)} · ${esc(c.title)}"><span class="sr3">${Z(c.startSeconds)} ${esc(c.title)}</span></a>`}).join('')}</div>`}
function tabGravacoes4(q){const r=nrec(q.get('gravacao')),t0=Math.max(0,Number(q.get('t')||0)||0);
if(!r)return hd4('Fontes','Gravações','As reuniões que originaram o Caderno. Cada capítulo leva ao minuto exato e ao procedimento correspondente.',gvAcoes())+rdKpisGrav()+`<ul class="gv4">${X.map(e=>{const np=G.filter(p=>K(p)===e.id||chaptersOf(p.id).some(c=>c.recording===e.id)).length;return`<li><a href="#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(e.id)}"><span class="gv-th">${ic('play')}<i>${Z(e.durationSeconds)}</i><b>${esc(e.source)}</b></span><span class="gv-b"><span class="lbl3">${Fe(e.date)} · ${e.hasTranscript?'com legenda':'sem legenda'}</span><b class="gv-t">${esc(e.title)}</b><span class="gv-d">${esc(e.description)}</span>${chapterRuler(e,-1,c=>`#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(e.id)}&t=${c.startSeconds}`).replace(/<a /g,'<span ').replace(/<\/a>/g,'</span>').replace(/href="[^"]*"/g,'')}<span class="gv-s"><span>${e.chapters.length} capítulos</span><span>${np} procedimentos</span><span>${e.systems.length} sistemas</span></span></span></a>${gvAssistir(e)}</li>`}).join('')}</ul>`;
const cs=r.chapters,cur=[...cs].filter(c=>c.startSeconds<=t0).pop(),base=`#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(r.id)}`;
return`<a class="bk4" href="#/caderno?aba=gravacoes">${ic('back')}Todas as gravações</a>`+hd4(`${esc(r.source)} · ${Fe(r.date)} · ${r.durationSeconds?Z(r.durationSeconds):'duração não informada'}`,esc(r.title),esc(r.description))+
`<div class="gd4"><div class="gd-main">${gvPlayer(r,t0,cur)}
<div class="ru4-wrap"><div class="ru4-h"><span class="lbl3">Capítulos ao longo da gravação</span><span class="cap3">em azul: capítulos ligados a um procedimento</span></div>${chapterRuler(r,t0,c=>`${base}&t=${c.startSeconds}`)}<div class="ru4-ax"><span>0:00</span><span>${Z(r.durationSeconds/2)}</span><span>${Z(r.durationSeconds)}</span></div></div>
<p class="cap3">${esc(r.provenance)}</p><div class="chips4">${r.systems.map(s=>`<a class="chip3" href="#/caderno?aba=sistemas&sis=${encodeURIComponent(s)}">${esc(W(s).name)}</a>`).join('')}</div></div>
<ol class="ch4" aria-label="Capítulos">${cs.map(c=>`<li class="${cur&&cur.id===c.id?'on':''}"><a class="ch-t mono3" href="${base}&t=${c.startSeconds}">${Z(c.startSeconds)}</a><div><b>${esc(c.title)}</b><p>${esc(c.summary)}</p>${gvCap(r,c)}${c.procedureId&&lt(c.procedureId)?`<a class="lnk4" href="${base}&t=${c.startSeconds}&p=${encodeURIComponent(c.procedureId)}&passo=1">${ic('arrow')}${esc(bt(c.procedureId))}</a>`:''}</div></li>`).join('')}</ol></div>`}

/* ---------- Mapa visual: faixas por sistema ao longo do tempo ---------- */
function lane(src,list){const rec=X.find(r=>r.source===src);if(!rec)return'';const D=rec.durationSeconds;const items=list.filter(d=>d.source===src);if(!items.length)return'';
const sys=[...new Set(items.map(d=>d.systemLabel))].sort((a,b)=>items.filter(d=>d.systemLabel===b).length-items.filter(d=>d.systemLabel===a).length);
const ticks=[];for(let s=0;s<=D;s+=1800)ticks.push(s);
return`<section class="ln4"><div class="ln-h"><b>${esc(src)} · ${esc(rec.title)}</b><span class="cap3">${Fe(rec.date)} · ${Z(D)} · ${items.length} registros</span></div><div class="ln-g"><div class="ln-ax"><span></span><div>${ticks.map(s=>`<i style="left:${s/D*100}%">${Z(s)}</i>`).join('')}</div></div>
${sys.map(name=>`<div class="ln-r"><span class="ln-n" title="${esc(name)}">${esc(name)}</span><div class="ln-t">${ticks.map(s=>`<u style="left:${s/D*100}%"></u>`).join('')}${items.filter(d=>d.systemLabel===name).map(d=>{const i=Dt.indexOf(d),x=Math.min(100,d.seconds/D*100),w=d.endTime?Math.max(.6,(z(d.endTime)-d.seconds)/D*100):0,on=mv.pick===i;return`<button type="button" class="mk ${VC(d.validation)} ${w?'bar':'dot'} ${on?'on':''}" data-mv-pick="${i}" style="left:${x}%;${w?`width:${Math.min(w,100-x)}%`:''}" aria-label="${esc(d.time)} · ${esc(d.title)} (${d.validation?esc(Ge[d.validation]):'sem validação'})" title="${esc(d.time)}${d.endTime?'–'+esc(d.endTime):''} · ${esc(d.title)}"></button>`}).join('')}</div></div>`).join('')}</div></section>`}
function tabMapa4(q){if(q.get('sistema')&&mv._from!==q.get('sistema')){mv.sis=q.get('sistema');mv._from=q.get('sistema')}
const t=J(mv.q);const list=Dt.filter(d=>!((mv.sis&&d.system!==mv.sis)||(mv.fonte&&d.source!==mv.fonte)||(mv.flow&&d.flow!==mv.flow)||(mv.val&&d.validation!==mv.val))&&J([d.title,d.detail,d.systemLabel,d.images.map(i=>i.caption).join(' ')].join(' ')).includes(t)).sort((a,b)=>a.source.localeCompare(b.source)||a.seconds-b.seconds);
const srcBtn=(v,l)=>`<button type="button" class="sg4 ${mv.fonte===v?'on':''}" data-mv-src="${v}">${l}</button>`;
const opt=(o,v,all)=>`<option value="">${all}</option>${o.map(([k,l])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(l)}</option>`).join('')}`;
return hd4('Evidências','Mapa visual da operação','Cada ponto é uma tela observada; cada barra, um intervalo da gravação. Posição = momento na reunião, cor = situação de validação. São observações, não homologação.')+
`<div class="tb4"><div class="se4">${ic('search')}<input id="mv-q" type="search" placeholder="Pesquisar telas, campos, processos…" value="${esc(mv.q)}" aria-label="Pesquisar no mapa"></div>
<div class="sgw">${srcBtn('','Todas')}${srcBtn('F-06','F-06 · 30/10')}${srcBtn('F-07','F-07 · 03/11')}</div>
<select id="mv-sis" class="sel4" aria-label="Sistema">${opt(sysOpts(false),mv.sis,'Todos os sistemas')}</select><select id="mv-flow" class="sel4" aria-label="Fluxo">${opt(flowOpts,mv.flow,'Todos os fluxos')}</select><select id="mv-val" class="sel4" aria-label="Validação">${opt(valOpts,mv.val,'Toda validação')}</select>${mv.q||mv.sis||mv.flow||mv.val||mv.fonte?`<button type="button" class="btn3 sm" id="mv-clear">Limpar</button>`:''}</div>
<div class="ln-top"><p role="status" class="cap3">${list.length} de ${Dt.length} registros · ${et.length} telas observadas · ${I.length} intervalos</p><div class="lg4"><span><i class="sw ok"></i>Confirmado</span><span><i class="sw warn"></i>Inferido</span><span><i class="sw bad"></i>Pendente</span><span><i class="sw none"></i>Sem procedimento</span><span><i class="sw dotk"></i>Tela</span><span><i class="sw bark"></i>Intervalo</span></div></div>
${list.length?['F-06','F-07'].map(s=>lane(s,list)).join(''):emptyS('Nenhum registro encontrado','Limpe os filtros ou use outra palavra.')}
${list.length?`<ol class="mc4">${list.map(n=>{const i=Dt.indexOf(n);return`<li id="mvc-${i}" class="${mv.pick===i?'on':''}"><div class="mc-h"><span class="dot4 ${VC(n.validation)}"></span><span class="mono3">${esc(n.source)} · ${esc(n.time)}${n.endTime?'–'+esc(n.endTime):''}</span><span class="b3d mute">${n.type==='marco'?'Tela observada':'Intervalo'}</span><span class="mc-s">${esc(n.systemLabel)}</span></div><b>${esc(n.title)}</b><p>${esc(n.detail)}</p>${n.images.length?`<div class="mc-img">${n.images.map(im=>`<button type="button" data-img="${esc(JSON.stringify(im))}" aria-label="Ampliar captura: ${esc(im.caption)}"><span>${esc(im.alt)}</span><small>${esc(im.caption)}</small></button>`).join('')}</div>`:''}${n.procedureId&&lt(n.procedureId)||n.stepLinks.length?`<div class="mc-a">${n.procedureId&&lt(n.procedureId)?`<a class="lnk4" href="#/caderno?aba=linha-do-tempo&p=${encodeURIComponent(n.procedureId)}&passo=1">${ic('arrow')}${esc(bt(n.procedureId))}</a>`:''}${n.stepLinks.map(s=>`<a class="chip3" href="#/caderno?aba=linha-do-tempo&p=${encodeURIComponent(s.procedureId)}&passo=${s.index}">Passo ${s.index} · ${esc(s.time)}</a>`).join('')}</div>`:''}</li>`}).join('')}</ol>`:''}`}

/* ---------- Dados e papéis ---------- */
function tabDados4(q){const dq=q.get('dq')??'',fl=Xe.includes(q.get('fluxo'))?q.get('fluxo'):'';const terms=J(dq).split(/\s+/).filter(Boolean);const list=L.filter(e=>{if(fl&&e.flow!==fl)return false;const r=J([e.data,e.source,e.target,e.purpose,e.note,V[e.flow]].join(' '));return terms.every(t=>r.includes(t))});
const fchip=(v,l)=>`<button type="button" class="sg4 ${fl===v?'on':''}" ${dn({fluxo:v||null})}>${l}</button>`;
return hd4('Dados e papéis','Por onde a informação passa',`De onde cada dado vem, para onde vai e quem mexe nele, como visto nas gravações. Nenhum dado real de loja foi guardado.`,`<button type="button" class="btn3 sm" data-act="csv-dados">${IC2.down}Exportar dados</button>`)+
`<nav class="jump4" aria-label="Seções"><button type="button" data-jump="dx-fluxo">Fluxo de dados <b>${L.length}</b></button><button type="button" data-jump="dx-comp">Projeto × Desmobilização <b>${Pe.length}</b></button><button type="button" data-jump="dx-pap">Papéis <b>${De.length}</b></button></nav>
<section id="dx-fluxo" class="sec4"><div class="tb4"><div class="se4">${ic('search')}<input id="dq" type="search" placeholder="Campo, sistema, finalidade… (ex.: loja, PEP, SOMA)" value="${esc(dq)}" aria-label="Pesquisar dados"></div><div class="sgw">${fchip('','Todos')}${Xe.map(f=>fchip(f,esc(V[f]))).join('')}</div></div>
<p class="cap3" role="status">${list.length} de ${L.length} dados</p>
${list.length?`<ul class="fl4">${list.map(e=>`<li><div class="fl-r"><span class="nd">${esc(e.source)}</span><span class="ar"><em>${esc(e.data)}</em></span><span class="nd">${esc(e.target)}</span></div><div class="fl-m"><span>${esc(e.purpose)}</span>${evid(e.evidence)}<span class="b3d mute">${esc(V[e.flow]||'')}</span>${e.note?`<span class="cap3">${esc(e.note)}</span>`:''}${e.procedureId&&lt(e.procedureId)?`<a class="lnk4" href="#/caderno?aba=dados&p=${encodeURIComponent(e.procedureId)}&passo=1">${ic('arrow')}${esc(bt(e.procedureId))}</a>`:''}</div></li>`).join('')}</ul>`:emptyS('Nenhum dado encontrado','Tente outra palavra ou limpe o filtro.')}</section>
<section id="dx-comp" class="sec4"><h2>Projeto × Desmobilização no SOMA</h2><p class="cap3">São formulários diferentes, com fontes e anexos diferentes. Onde a captura não alcançou um campo, a célula diz que não foi visto, em vez de afirmar que não existe.</p>
<div class="cmp4" role="table" aria-label="Comparação Projeto e Desmobilização"><div class="cmp-h" role="row"><span role="columnheader">Aspecto</span><span role="columnheader"><i class="sw4 a"></i>Projeto</span><span role="columnheader"><i class="sw4 b"></i>Desmobilização de Loja</span></div>${Pe.map(t=>`<div class="cmp-r" role="row"><b role="rowheader">${esc(t.aspect)}${evid(t.evidence)}</b><span role="cell" data-l="Projeto">${esc(t.projeto)}</span><span role="cell" data-l="Desmobilização">${esc(t.desmobilizacao)}</span></div>`).join('')}</div></section>
<section id="dx-pap" class="sec4"><h2>Papéis e responsabilidades</h2><div class="call4"><b>Papéis vistos na gravação, não designação formal (VAL-04).</b> Nenhum nome de pessoa foi cadastrado; aprovações e SLAs ainda dependem de um RACI por processo.</div>
<ul class="rl4">${De.map(e=>`<li><div class="rl-h"><span class="av4">${esc(ini(e.role))}</span><b>${esc(e.role)}</b>${evid(e.evidence)}</div><p>${esc(e.what)}</p><dl><div><dt>Indício</dt><dd>${esc(e.clue)}</dd></div><div><dt>Certeza</dt><dd>${esc(e.certainty)}</dd></div></dl></li>`).join('')}</ul></section>`}

/* ---------- Pendências: quadro por prioridade ---------- */
function tabPendencias4(){const sev=[['alta','Alta'],['média','Média'],['baixa','Baixa']];const withGaps=G.filter(p=>p.gaps&&p.gaps.length).sort((a,b)=>b.gaps.length-a.gaps.length);const gapN=withGaps.reduce((s,p)=>s+p.gaps.length,0);const toConf=G.reduce((s,p)=>s+p.steps.filter(x=>x.validation!=='CONFIRMADO').length,0);
return hd4('O que falta','Validações e lacunas em aberto','Nada muda de estado por aqui: fechar uma pendência exige fonte autorizada, evidência e atualização da documentação versionada.',`<button type="button" class="btn3 sm" data-act="csv-pend">${IC2.down}Exportar pendências</button>`)+
`<dl class="kp4 big"><div><dt>Validações abertas</dt><dd>${Oe.length}</dd><small>${Oe.filter(v=>v.severity==='alta').length} de prioridade alta</small></div><div><dt>Lacunas registradas</dt><dd>${gapN}</dd><small>em ${withGaps.length} procedimentos</small></div><div><dt>Passos a confirmar</dt><dd>${toConf}</dd><small>inferidos ou pendentes</small></div></dl>
<section class="sec4"><h2>Antes de chamar de oficial</h2><div class="kb4">${sev.map(([k,l])=>{const it=Oe.filter(v=>v.severity===k);return`<div class="kb-c kb-${k==='média'?'media':k}"><div class="kb-h"><span class="dot4 ${k==='alta'?'bad':k==='média'?'warn':'none'}"></span><b>Prioridade ${l}</b><span>${it.length}</span></div>${it.map(v=>`<article class="kb-i"><span class="mono3">${esc(v.id)}</span><b>${esc(v.issue)}</b><p>${esc(v.reason)}</p><div class="kb-n"><span class="lbl3">Próximo passo</span>${esc(v.next)}</div></article>`).join('')||'<p class="cap3">Nenhuma.</p>'}</div>`}).join('')}</div></section>
<section class="sec4"><h2>Perguntas por procedimento</h2><p class="cap3">Ordenado pelo número de lacunas. A barra mostra a situação de cada passo.</p>${legend4()}<ul class="gp4">${withGaps.map(p=>`<li><a href="#/caderno?aba=pendencias&p=${encodeURIComponent(p.id)}&passo=1" class="gp-h"><span class="t"><small>${esc(W(p.system).name)}</small><b>${esc(p.name)}</b></span><span class="n">${p.gaps.length}</span></a><span class="segm wide">${p.steps.map((s,i)=>`<i class="${VC(s.validation)}" title="Passo ${i+1}: ${esc(Ge[s.validation])}"></i>`).join('')}</span><ul>${p.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></li>`).join('')}</ul></section>`}

/* ---------- Cobertura: rosca + barras por sistema ---------- */
function donut(c){const t=c.CONFIRMADO+c.INFERIDO+c.PENDENTE,R=60,C=2*Math.PI*R,gap=3;let off=0;const seg=[['CONFIRMADO','ok'],['INFERIDO','warn'],['PENDENTE','bad']].map(([k,cl])=>{const len=c[k]/t*C;const s=`<circle class="${cl}" r="${R}" cx="80" cy="80" stroke-dasharray="${Math.max(0,len-gap)} ${C}" stroke-dashoffset="${-off}"><title>${c[k]} ${Ge[k].toLowerCase()}s (${Math.round(c[k]/t*100)}%)</title></circle>`;off+=len;return s}).join('');
return`<svg class="dn4" viewBox="0 0 160 160" role="img" aria-label="${c.CONFIRMADO} passos confirmados, ${c.INFERIDO} inferidos e ${c.PENDENTE} pendentes de ${t}"><g transform="rotate(-90 80 80)">${seg}</g><text x="80" y="78" text-anchor="middle" class="dn-v">${Math.round(c.CONFIRMADO/t*100)}%</text><text x="80" y="98" text-anchor="middle" class="dn-l">confirmados</text></svg>`}
function tabCobertura4(){const c=stepCount(G),t=c.CONFIRMADO+c.INFERIDO+c.PENDENTE;const imgs=Object.values(tt).filter(e=>!!e.image).length+F.filter(f=>f.status==='publicada').length;
const bySys=at.map(e=>({e,c:stepCount(G.filter(p=>p.system===e.id))})).map(x=>({...x,t:x.c.CONFIRMADO+x.c.INFERIDO+x.c.PENDENTE})).filter(x=>x.t).sort((a,b)=>b.t-a.t);const mx=Math.max(...bySys.map(x=>x.t));
const kp=[['Procedimentos',G.length],['Telas observadas',et.length],['Intervalos',I.length],['Capturas publicadas',imgs],['Relações de dados',L.length],['Papéis',De.length],['Gravações',X.length],['Capítulos',X.reduce((a,r)=>a+r.chapters.length,0)]];
return hd4('Inventário','Cobertura do conhecimento','Calculado sobre o catálogo completo. É uma amostragem visual (F-06/F-07) e de fala e tela (F-08), não um registro completo de cliques.')+
`<div class="cv4"><section class="cv-d"><h2>Passos por validação</h2>${donut(c)}<ul class="cv-lg">${[['CONFIRMADO','ok'],['INFERIDO','warn'],['PENDENTE','bad']].map(([k,cl])=>`<li><i class="sw ${cl}"></i><span>${Ge[k]}</span><b>${c[k]}</b><small>${Math.round(c[k]/t*100)}%</small></li>`).join('')}</ul><p class="cap3">${t} passos em ${G.length} procedimentos.</p></section>
<section class="cv-k"><h2>Acervo</h2><dl class="kp4 grid">${kp.map(([l,v])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl></section></div>
<section class="sec4"><div class="sx-sh"><h2>Validação por sistema</h2>${legend4()}</div><ul class="hb4">${bySys.map(x=>`<li><a href="#/caderno?aba=sistemas&sis=${encodeURIComponent(x.e.id)}"><span class="hb-n">${esc(x.e.name)}</span><span class="hb-t"><span class="hb-b" style="width:${x.t/mx*100}%">${[['CONFIRMADO','ok'],['INFERIDO','warn'],['PENDENTE','bad']].map(([k,cl])=>x.c[k]?`<span class="${cl}" style="flex:${x.c[k]}" title="${esc(x.e.name)}: ${x.c[k]} ${Ge[k].toLowerCase()}s"></span>`:'').join('')}</span></span><span class="hb-v">${x.t}</span></a></li>`).join('')}</ul>
<details class="tv4"><summary>Ver como tabela</summary><table><thead><tr><th>Sistema</th><th>Confirmados</th><th>Inferidos</th><th>Pendentes</th><th>Total</th></tr></thead><tbody>${bySys.map(x=>`<tr><th>${esc(x.e.name)}</th><td>${x.c.CONFIRMADO}</td><td>${x.c.INFERIDO}</td><td>${x.c.PENDENTE}</td><td>${x.t}</td></tr>`).join('')}</tbody></table></details></section>
<section class="sec4"><h2>Por gravação</h2><ul class="gr4">${X.map(r=>{const np=G.filter(p=>K(p)===r.id||chaptersOf(p.id).some(x=>x.recording===r.id)).length;return`<li><a href="#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(r.id)}"><span class="lbl3">${esc(r.source)} · ${Fe(r.date)}</span><b>${esc(r.title)}</b><span class="gr-s"><span><b>${np}</b> procedimentos</span><span><b>${r.chapters.length}</b> capítulos</span><span class="b3d ${r.hasTranscript?'ok':'warn'}">${r.hasTranscript?'Com legenda':'Sem legenda'}</span></span></a></li>`}).join('')}</ul></section>
<section class="sec4"><div class="call4 warn"><b>Transcrição falada: ${esc(Ne.status.toLowerCase())}.</b> ${esc(Ne.reason)}<div class="chips4">${je.map(e=>`<span class="chip3 mono3">parte ${String(e.part).padStart(2,'0')} · ${e.start}–${e.end}</span>`).join('')}</div>${Ne.rule?`<p class="cap3">${esc(Ne.rule)}</p>`:''}</div><p class="cap3">As gravações ficam em armazenamento privado e só abrem para usuários autorizados, depois de revisão de segurança (ADR-0039). As capturas publicadas mantêm as ressalvas das ADR-0036 e ADR-0037.</p></section>`}

/* ---- eventos v4 ---- */
document.addEventListener('click',e=>{const pk=e.target.closest('[data-mv-pick]');if(pk){mv.pick=+pk.dataset.mvPick;render();const el=document.getElementById('mvc-'+mv.pick);if(el){el.scrollIntoView({block:'center',behavior:'smooth'})}return}
const sg=e.target.closest('[data-mv-src]');if(sg){mv.fonte=sg.dataset.mvSrc;render();return}
const j=e.target.closest('[data-jump]');if(j){document.getElementById(j.dataset.jump)?.scrollIntoView({behavior:'smooth',block:'start'})}});

/* ================= v6: criar procedimentos dentro do sistema (editor, modelos e duplicar; sem IA) ================= */
const CFG=Object.assign({supabaseUrl:'',supabaseAnonKey:''},window.PO_CONFIG||{});
const DEMO=!(CFG.supabaseUrl&&CFG.supabaseAnonKey);
let GX=[];let SB=null;
const AUTH={pronto:DEMO,user:null,papel:DEMO?'editor':null,erro:''};
const IA={estado:'idle',erro:'',rascunho:null,meta:{},editId:null,status:'rascunho',filtro:'',salvando:false};
const ST_L={rascunho:'Rascunho',em_revisao:'Em revisão',publicado:'Publicado',arquivado:'Arquivado'};
const ST_C={rascunho:'mute',em_revisao:'warn',publicado:'ok',arquivado:'mute'};
const podeEditar=()=>['editor','revisor','admin'].includes(AUTH.papel);
const podeRevisar=()=>['revisor','admin'].includes(AUTH.papel);
const AUTOSAVE='po-rascunho-v6';
I3.up='<path d="m6 15 6-6 6 6"/>';I3.down='<path d="m6 9 6 6 6-6"/>';I3.trash='<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>';I3.plus='<path d="M12 5v14M5 12h14"/>';I3.file='<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>';I3.user='<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>';I3.edit='<path d="M4 20h4L19 9l-4-4L4 16z"/>';I3.copy='<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>';I3.tpl='<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 10v10"/>';

/* ---- conversão entre o banco e o formato do Caderno ---- */
function linhaParaProc(r){const sys=at.some(s=>s.id===r.sistema)?r.sistema:'outro';return{id:'IA:'+r.id,dbId:r.id,ia:true,status:r.status,codigo:r.codigo||'rascunho local',system:sys,name:r.nome,objective:r.objetivo||'',category:r.categoria||'',subcategory:'',prerequisites:r.pre_requisitos||[],gaps:r.lacunas||[],keywords:r.palavras_chave||[],decisions:[],path:[W(sys).name,r.categoria||'Criado pela equipe'],screens:[],videos:[],sources:['Criado pela equipe'],vrec:r.gravacao_id||'',vstart:r.video_inicio||0,reviewedAt:(r.revisado_em||r.atualizado_em||r.criado_em||'').slice(0,10),origem:r.origem,criado_por:r.criado_por,criado_em:r.criado_em,atualizado_em:r.atualizado_em,versao:r.versao,
steps:(r.passos||[]).map((s,i)=>({id:'s'+(i+1),title:s.titulo,body:s.descricao,action:s.acao,value:s.valor,note:s.observacao,validation:s.validacao||'PENDENTE',valNome:s.validado_nome||'',valEm:s.validado_em||null,valCom:s.validado_com||'',time:Number.isFinite(s.tempo)?hmsP(s.tempo):undefined}))}}
const procParaRascunho=p=>({nome:p.name,objetivo:p.objective,sistema:p.system,categoria:p.category,pre_requisitos:[...p.prerequisites],lacunas:[...p.gaps],palavras_chave:[...(p.keywords||[])],gravacao_id:p.ia?(p.vrec||''):(p.recording||(p.videos&&p.videos.length?K(p):'')),video_inicio:p.ia?(p.vstart||null):((demoLinks(p)[0]||{}).seconds??null),_vid:!!(p.ia&&p.vrec),passos:p.steps.map(s=>({titulo:s.title,descricao:s.body||'',acao:s.action,valor:s.value||null,observacao:s.note||null,validacao:s.validation,validado_nome:s.valNome||null,validado_em:s.valEm||null,validado_com:s.valCom||null,_h:vlHash(s.title,s.body,s.action,s.value),tempo:s.time&&Number.isFinite(z(s.time))?z(s.time):null}))});
const passoVazio=()=>({titulo:'',descricao:'',acao:'clicar',valor:null,observacao:null,validacao:'INFERIDO',tempo:null});

/* ---- Supabase ---- */
const loadScript=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Não foi possível carregar '+src));document.head.appendChild(s)});
async function iniciarSupabase(){if(DEMO){carregarDemo();return}
try{await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js');SB=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey);
const{data}=await SB.auth.getSession();await aoMudarSessao(data.session);SB.auth.onAuthStateChange((_e,s)=>{aoMudarSessao(s)})}
catch(e){AUTH.erro=e.message;AUTH.pronto=true;render()}}
async function aoMudarSessao(s){AUTH.user=s?.user||null;AUTH.papel=null;if(AUTH.user){const{data}=await SB.from('perfis').select('papel,nome_exibicao').eq('user_id',AUTH.user.id).maybeSingle();AUTH.papel=data?.papel||'leitor';AUTH.nome=data?.nome_exibicao||'';await carregarGX()}else GX=[];AUTH.pronto=true;render()}
async function carregarGX(){if(DEMO){carregarDemo();return}const{data,error}=await SB.from('procedimentos').select('*').neq('status','arquivado').order('atualizado_em',{ascending:false});if(error){toast('Não foi possível carregar os procedimentos do time');return}GX=data.map(linhaParaProc)}
function carregarDemo(){try{GX=(JSON.parse(localStorage.getItem('po-ia-demo')||'[]')).map(linhaParaProc)}catch(e){GX=[]}}
function salvarDemo(linha){let arr=[];try{arr=JSON.parse(localStorage.getItem('po-ia-demo')||'[]')}catch(e){}const i=arr.findIndex(x=>x.id===linha.id);if(i>=0)arr[i]=linha;else arr.unshift(linha);try{localStorage.setItem('po-ia-demo',JSON.stringify(arr))}catch(e){}}

/* ---- modelos de partida (estruturas genéricas: os detalhes quem escreve é a equipe) ---- */
const P=(t,d,a,v)=>({titulo:t,descricao:d||'',acao:a,valor:v||null,observacao:null,validacao:'PENDENTE'});
const MODELOS=[
{id:'acesso',nome:'Acessar um sistema',desc:'Entrar, achar o menu certo e conferir que abriu.',cat:'Acesso',pre:['Usuário e senha ativos no [sistema]','Acesso à rede ou VPN, se o sistema exigir'],passos:[P('Abrir o endereço do sistema','Use o endereço oficial do [sistema].','abrir'),P('Entrar com seu usuário e senha','','preencher'),P('Abrir o menu [nome do menu]','','clicar'),P('Escolher a opção [nome da opção]','','selecionar'),P('Conferir que a tela [nome da tela] abriu','Se não abrir, registre em "O que ainda falta confirmar".','observar')]},
{id:'relatorio',nome:'Emitir ou exportar um relatório',desc:'Filtrar, gerar e salvar o arquivo.',cat:'Relatórios',pre:['Permissão para consultar o relatório [nome]'],passos:[P('Abrir o relatório [nome do relatório]','','abrir'),P('Preencher o período: de [data] até [data]','','preencher'),P('Selecionar os filtros: [filtros usados]','','selecionar'),P('Clicar em Gerar','','clicar'),P('Conferir se os totais fazem sentido','Compare com [fonte de conferência].','observar'),P('Exportar como [PDF ou Excel] e salvar em [pasta]','','clicar')]},
{id:'solicitacao',nome:'Abrir uma solicitação ou chamado',desc:'Registrar um pedido com os campos obrigatórios.',cat:'Solicitações',pre:['Acesso ao [sistema de chamados]','Informações do pedido em mãos: [lista]'],passos:[P('Abrir o formulário de nova solicitação','','abrir'),P('Escolher a categoria [categoria]','','selecionar'),P('Preencher o título e a descrição','Diga o que precisa, onde e até quando.','preencher'),P('Anexar [documentos necessários]','','clicar'),P('Enviar e anotar o número do protocolo','','clicar'),P('Avisar [quem precisa saber] que a solicitação foi aberta','','observar')]},
{id:'conferencia',nome:'Conferir um documento',desc:'Checar dados de um documento antes de seguir.',cat:'Conferência',pre:['Documento recebido: [tipo]'],passos:[P('Abrir o documento [tipo]','','abrir'),P('Conferir [campo 1] com [fonte]','','observar'),P('Conferir [campo 2] com [fonte]','','observar'),P('Registrar o resultado em [onde]','','preencher'),P('Se houver divergência, avisar [responsável]','Anote em "O que ainda falta confirmar" o que fazer em cada caso.','observar')]},
{id:'comunicado',nome:'Enviar um comunicado padrão',desc:'E-mail ou mensagem com texto e destinatários definidos.',cat:'Comunicação',pre:['Lista de destinatários: [grupo]'],passos:[P('Abrir um novo e-mail ou conversa','','abrir'),P('Preencher os destinatários: [grupo]','','preencher'),P('Usar o assunto: [assunto padrão]','','preencher'),P('Colar o texto padrão e ajustar [campos variáveis]','','preencher'),P('Conferir anexos e destinatários antes de enviar','','observar'),P('Enviar','','clicar')]}];

/* ---- rascunho local (não perde o que foi digitado se a aba fechar) ---- */
let tAuto;
function guardar(){if(!(IA.estado==='revisar'&&IA.rascunho&&!IA.editId))return;try{localStorage.setItem(AUTOSAVE,JSON.stringify({r:IA.rascunho,meta:IA.meta,em:new Date().toISOString()}))}catch(e){}}
const lerGuardado=()=>{try{const x=JSON.parse(localStorage.getItem(AUTOSAVE)||'null');return x&&x.r&&(x.r.nome||x.r.passos.some(p=>p.titulo))?x:null}catch(e){return null}};
const limparGuardado=()=>{try{localStorage.removeItem(AUTOSAVE)}catch(e){}};
function abrirEditor(r,meta){IA.rascunho=r;IA.meta=meta||{};IA.editId=null;IA.status='rascunho';IA.erro='';IA.estado='revisar';render();window.scrollTo(0,0)}
const novoVazio=()=>({nome:'',objetivo:'',sistema:'',categoria:'',pre_requisitos:[],lacunas:[],palavras_chave:[],gravacao_id:'',video_inicio:null,passos:[passoVazio()]});

/* ---- salvar ---- */
async function salvar(status){const r=IA.rascunho;if(!r)return;const vazios=r.passos.filter(p=>!p.titulo.trim()).length;
if(!r.nome.trim()||!r.sistema||!r.passos.length||vazios){toast(!r.nome.trim()?'Dê um nome ao procedimento':!r.sistema?'Escolha o sistema':vazios?'Há passos sem título':'Inclua pelo menos um passo');return}
IA.salvando=true;render();const linha={nome:r.nome.trim(),objetivo:r.objetivo.trim(),sistema:r.sistema,categoria:r.categoria.trim()||null,pre_requisitos:r.pre_requisitos.filter(x=>x.trim()),lacunas:r.lacunas.filter(x=>x.trim()),palavras_chave:r.palavras_chave,passos:r.passos.map(p=>({titulo:p.titulo.trim(),descricao:(p.descricao||'').trim(),acao:p.acao,valor:p.valor?.trim()||null,observacao:p.observacao?.trim()||null,...vlSalva(p),tempo:Number.isFinite(p.tempo)?Math.round(p.tempo):null})),status};
if(r.gravacao_id||r._vid){linha.gravacao_id=r.gravacao_id||null;linha.video_inicio=r.gravacao_id&&Number.isFinite(r.video_inicio)?Math.round(r.video_inicio):null}
try{let id;if(DEMO){const agora=new Date().toISOString();const ant=IA.editId?GX.find(p=>p.dbId===IA.editId):null;id=IA.editId||('demo-'+Date.now().toString(36));salvarDemo({...linha,id,codigo:ant?.codigo||'DEMO-'+String(GX.length+1).padStart(3,'0'),origem:'manual',criado_em:ant?.criado_em||agora,atualizado_em:agora,revisado_em:status==='publicado'?agora:null,versao:(ant?.versao||0)+1});carregarDemo()}
else if(IA.editId){const{error}=await SB.from('procedimentos').update(linha).eq('id',IA.editId);if(error)throw error;id=IA.editId;await carregarGX()}
else{const{data,error}=await SB.from('procedimentos').insert({...linha,origem:'manual'}).select('id').single();if(error)throw error;id=data.id;await carregarGX()}
const msg={rascunho:'Rascunho salvo',em_revisao:'Enviado para revisão',publicado:'Procedimento publicado'}[status];limparGuardado();Object.assign(IA,{estado:'idle',rascunho:null,editId:null,salvando:false});toast(msg);go({aba:'procedimentos',p:'IA:'+id,passo:'1'})}
catch(e){IA.salvando=false;render();const m=String(e.message||e);toast(/gravacao_id|video_inicio/.test(m)?'O banco ainda não tem as colunas do vídeo. Aplique a migração 20261119120000 no Supabase.':'Não foi possível salvar: '+m)}}
async function excluir(dbId){if(!conf2('Excluir este rascunho? Esta ação não pode ser desfeita.'))return;if(DEMO){let arr=[];try{arr=JSON.parse(localStorage.getItem('po-ia-demo')||'[]')}catch(e){}try{localStorage.setItem('po-ia-demo',JSON.stringify(arr.filter(x=>x.id!==dbId)))}catch(e){}carregarDemo()}else{const{error}=await SB.from('procedimentos').delete().eq('id',dbId);if(error){toast('Não foi possível excluir: '+error.message);return}await carregarGX()}toast('Rascunho excluído');go({aba:'procedimentos'})}

/* ---- peças de tela ---- */
const stChip=s=>`<span class="b3d ${ST_C[s]||'mute'}">${ST_L[s]||s}</span>`;
function contaBox(){if(DEMO)return`<div class="ia-conn demo"><b>Modo demonstração</b><span>Supabase ainda não configurado. Tudo fica só neste navegador.</span></div>`;
if(!AUTH.pronto)return`<div class="ia-conn"><span>Conectando ao Supabase…</span></div>`;
if(AUTH.erro)return`<div class="ia-conn err"><b>Sem conexão com o Supabase</b><span>${esc(AUTH.erro)}</span></div>`;
if(!AUTH.user)return loginBox();
return''}
function loginBox(){return`<form class="ia-login" data-ia-form="login" autocomplete="on"><b>Entre para criar e ver procedimentos do time</b><label>E-mail<input type="email" name="email" required autocomplete="username"></label><label>Senha<input type="password" name="senha" autocomplete="current-password"></label><div class="ia-login-a"><button class="btn3 pri" type="submit">Entrar</button><button class="btn3" type="button" data-ia="magic">Receber link por e-mail</button></div><small class="cap3">Acesso só por convite. Peça ao administrador do Fidax.</small></form>`}
function iaBar(){const mine=GX;const f=IA.filtro;const list=mine.filter(p=>!f||(f==='meus'?p.status==='rascunho':p.status===f));
const cnt=s=>mine.filter(p=>p.status===s).length;const chip=(v,l,n)=>`<button type="button" class="sg4 ${f===v?'on':''}" data-ia-filtro="${v}">${l}${n!=null?` <b class="mono3">${n}</b>`:''}</button>`;
return`<section class="ia-hero"><div class="ia-hero-t"><span class="ia-spark">${ic('file')}</span><div><h2>Criar procedimento</h2><p>Comece de um modelo, copie um procedimento parecido ou escreva do zero. Nada é publicado sem revisão.</p></div></div><div class="ia-hero-a">${(DEMO||podeEditar())&&(DEMO||AUTH.user)?`<a class="btn3 pri big" href="#/caderno?aba=procedimentos&novo=1" data-ia="novo">${ic('plus')}Novo procedimento</a>`:''}${contaBox()}</div></section>
${(DEMO||AUTH.user)?`<section class="ia-time"><div class="sx-sh"><h2>Criados pelo time</h2>${mine.length?`<div class="sgw">${chip('','Todos',mine.length)}${chip('meus','Rascunhos',cnt('rascunho'))}${chip('em_revisao','Em revisão',cnt('em_revisao'))}${chip('publicado','Publicados',cnt('publicado'))}</div>`:''}</div>
${list.length?`<ul class="ia-list">${list.map(p=>`<li><a href="#/caderno?aba=procedimentos&p=${encodeURIComponent(p.id)}&passo=1"><div class="ia-l-h">${stChip(p.status)}<span class="mono3">${esc(p.codigo)}</span><span class="cap3">${esc(W(p.system).name)}</span></div><b>${esc(p.name)}</b><span class="cap3">${p.steps.length} passos · ${p.steps.filter(s=>s.validation==='PENDENTE').length} pendentes · ${p.atualizado_em?esc(Fe(p.atualizado_em.slice(0,10))):''}</span></a></li>`).join('')}</ul>`:`<p class="empty4">${mine.length?'Nada neste filtro.':'Nenhum procedimento criado pelo time ainda. Use "Novo procedimento" para começar.'}</p>`}</section>`:''}
<div class="ph3 ia-cat"><h2>Catálogo das gravações</h2><p>Os 33 procedimentos vistos nas reuniões de 30/10, 03/11 e 04/11/2026.</p></div>`}

/* ---- tela "novo": três pontos de partida ---- */
function iaComposer(){const voltar=`<a class="bk4" href="#/caderno?aba=procedimentos">${ic('back')}Procedimentos</a>`;
if(!DEMO&&!AUTH.user)return voltar+hd4('Novo procedimento','Entre para continuar','')+`<div class="ia-narrow">${contaBox()}</div>`;
if(!DEMO&&!podeEditar())return voltar+hd4('Novo procedimento','Seu acesso é de leitura','Peça a um administrador do Fidax o papel de editor para criar procedimentos.');
if(IA.estado==='revisar'&&IA.rascunho)return voltar+iaEditor();
if(IA.estado==='entrada')return voltar+iaEntrada();
if(IA.estado==='previa')return voltar+iaPrevia();
const g=lerGuardado();const base=[...GX,...G];
const retomar=g?`<section class="cr-resume"><div><b>Você tem um rascunho que não foi salvo</b><span class="cap3">${esc(g.r.nome||'Sem nome')} · ${g.r.passos.length} passo(s) · ${esc(Fe(g.em.slice(0,10)))}</span></div><div class="fx-acts"><button type="button" class="btn3 pri" data-ia="retomar">Continuar de onde parei</button><button type="button" class="btn3" data-ia="esquecer">Descartar</button></div></section>`:'';
return voltar+hd4('Novo procedimento','Como você quer começar?','Escolha o ponto de partida. Dá para mudar tudo depois, e nada vai ao ar sem passar pela revisão.')+retomar+
`<div class="cr-opts">
<section class="cr-opt"><span class="cr-ic">${ic('edit')}</span><h3>Começar novo</h3><p>Envie uma transcrição para a IA montar o rascunho, ou escreva do zero, passo a passo.</p><button type="button" class="btn3 pri" data-ia="novo-branco">${ic('plus')}Começar novo</button></section>
<section class="cr-opt"><span class="cr-ic">${ic('tpl')}</span><h3>A partir de um modelo</h3><p>Uma estrutura pronta. Troque o que estiver entre [colchetes].</p><ul class="cr-pick">${MODELOS.map(m=>`<li><button type="button" data-ia="novo-modelo" data-id="${m.id}"><b>${esc(m.nome)}</b><span class="cap3">${esc(m.desc)} ${m.passos.length} passos.</span></button></li>`).join('')}</ul></section>
<section class="cr-opt"><span class="cr-ic">${ic('copy')}</span><h3>Copiar um existente</h3><p>Parecido com algo que já existe? Copie e ajuste só o que muda.</p><input id="cr-busca" class="ia-in" type="search" placeholder="Buscar por nome ou sistema" aria-label="Buscar procedimento para copiar" autocomplete="off"><ul class="cr-pick" id="cr-lista">${base.map(p=>`<li data-t="${esc((p.name+' '+W(p.system).name).toLowerCase())}"><button type="button" data-ia="novo-dup" data-id="${esc(p.id)}"><b>${esc(p.name)}</b><span class="cap3">${esc(W(p.system).name)} · ${p.steps.length} passos</span></button></li>`).join('')}</ul><p class="cap3 cr-none" id="cr-nada" hidden>Nada encontrado.</p></section></div>`}

function iaEditor(){const r=IA.rascunho,m=IA.meta;const pend=r.passos.filter(p=>p.validacao==='PENDENTE').length;const semT=r.passos.filter(p=>!p.titulo.trim()).length;
const txtAll=[r.nome,r.objetivo,r.categoria,...r.pre_requisitos,...r.passos.flatMap(p=>[p.titulo,p.descricao,p.valor,p.observacao])].join(' ');const colch=(txtAll.match(/\[[^\]]+\]/g)||[]).length;
const vopts=v=>`<select class="ia-vsel ${VC(v)}" data-ia-step-k="validacao" aria-label="Validação">${['INFERIDO','PENDENTE',...(podeRevisar()?['CONFIRMADO']:[])].concat(v==='CONFIRMADO'&&!podeRevisar()?['CONFIRMADO']:[]).map(x=>`<option value="${x}" ${x===v?'selected':''}>${Ge[x]}</option>`).join('')}</select>`;
const listEd=(k,label,ph)=>`<div class="ia-lst"><div class="sx-sh"><h3>${label}</h3><button type="button" class="btn3 sm" data-ia="add-item" data-k="${k}">${ic('plus')}Adicionar</button></div>${r[k].map((x,i)=>`<div class="ia-li"><input class="ia-in" data-ia-list="${k}" data-i="${i}" value="${esc(x)}" placeholder="${ph}"><button type="button" class="fx-tool" data-ia="rm-item" data-k="${k}" data-i="${i}" aria-label="Remover">${ic('x')}</button></div>`).join('')||`<p class="cap3">Nenhum item.</p>`}</div>`;
const titulo=IA.editId?'Editando procedimento':m.ia?'Rascunho gerado por IA':m.modelo?`Modelo: ${m.modelo}`:m.copia?'Cópia de um procedimento':'Novo procedimento';
const sub=IA.editId?'Salve para criar uma nova versão.':m.ia?`A IA (Groq) montou este rascunho a partir de “${m.ia}”. Os passos entram como “Inferido” ou “Pendente”, nunca como “Confirmado”. Confira cada passo com quem executa, corrija o que for preciso e só então envie para revisão.`:m.modelo?'Troque tudo o que estiver entre [colchetes] pelo que vale na prática.':m.copia?`Copiado de “${m.copia}”. Os passos confirmados viraram “Inferido”, porque agora são um procedimento novo.`:'Escreva um passo por vez. Enter no título cria o próximo passo.';
return`<div class="ia-banner">${ic('file')}<div><b>${esc(titulo)}</b><span>${esc(sub)}${IA.editId?'':' O que você digita é guardado neste navegador enquanto escreve.'}</span></div></div>
<div class="ia-ed"><div class="ia-ed-main">
<section class="ia-card"><label class="ia-lbl" for="ia-f-nome">Nome do procedimento</label><input id="ia-f-nome" class="ia-in big" data-ia-f="nome" value="${esc(r.nome)}" placeholder="Ex.: Solicitar acesso ao SOMA para loja nova">
<label class="ia-lbl" for="ia-f-obj">Objetivo</label><textarea id="ia-f-obj" class="ia-ta" rows="2" data-ia-f="objetivo" placeholder="Para que serve e quando usar.">${esc(r.objetivo)}</textarea>
<div class="ia-row"><label class="ia-lbl">Sistema<select class="sel4" data-ia-f="sistema"><option value="" ${r.sistema?'':'selected'}>Escolha o sistema…</option>${at.map(s=>`<option value="${esc(s.id)}" ${r.sistema===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}<option value="outro" ${r.sistema==='outro'?'selected':''}>Outro sistema</option></select></label><label class="ia-lbl">Categoria<input class="ia-in" data-ia-f="categoria" value="${esc(r.categoria)}" placeholder="Ex.: Criação de Usuário"></label></div>
${vidCard(r)}</section>
<section class="ia-card">${listEd('pre_requisitos','Antes de começar','Ex.: Acesso ao SOMA')}</section>
<section class="ia-steps"><div class="sx-sh"><h2>Passos <span class="cap3">${r.passos.length}</span></h2>${legend4()}</div>
<ol>${r.passos.map((p,i)=>`<li class="ia-st ${VC(p.validacao)}" data-i="${i}"><div class="ia-st-h"><span class="ia-n">${i+1}</span><select class="sel4 sm" data-ia-step-k="acao" aria-label="Ação">${ACOES5.map(a=>`<option value="${a}" ${a===p.acao?'selected':''}>${esc(Ze[a]||a)}</option>`).join('')}</select>${vopts(p.validacao)}<span class="grow"></span><button type="button" class="fx-tool" data-ia="up" data-i="${i}" ${i===0?'disabled':''} aria-label="Subir passo">${ic('up')}</button><button type="button" class="fx-tool" data-ia="down" data-i="${i}" ${i===r.passos.length-1?'disabled':''} aria-label="Descer passo">${ic('down')}</button><button type="button" class="fx-tool" data-ia="dup-step" data-i="${i}" aria-label="Duplicar passo">${ic('copy')}</button><button type="button" class="fx-tool" data-ia="rm-step" data-i="${i}" aria-label="Remover passo">${ic('trash')}</button></div>
<input class="ia-in ia-st-t" data-ia-step-k="titulo" value="${esc(p.titulo)}" placeholder="O que fazer (verbo no imperativo)" aria-label="Título do passo ${i+1}">
<textarea class="ia-ta" rows="2" data-ia-step-k="descricao" placeholder="Detalhes (opcional)" aria-label="Descrição do passo ${i+1}">${esc(p.descricao||'')}</textarea>
<div class="ia-row"><input class="ia-in mono" data-ia-step-k="valor" value="${esc(p.valor||'')}" placeholder="Valor exato, ex.: nome do campo (opcional)" aria-label="Valor"><input class="ia-in" data-ia-step-k="observacao" value="${esc(p.observacao||'')}" placeholder="Observação (opcional)" aria-label="Observação"></div>${r.gravacao_id?`<label class="ia-lbl ia-tm">Minuto deste passo no vídeo (opcional)<input class="ia-in mono" data-ia-vt="passo" value="${esc(hmsTxt(p.tempo))}" placeholder="Ex.: 12:30"></label>`:''}</li>`).join('')}</ol>
<button type="button" class="btn3" data-ia="add-step">${ic('plus')}Adicionar passo</button></section>
<section class="ia-card">${listEd('lacunas','O que ainda falta confirmar','Ex.: Quem aprova o pedido?')}</section></div>
<aside class="ia-ed-side"><div class="ia-card"><h3>Checklist antes de enviar</h3><ul class="ia-chk"><li class="${r.nome.trim()?'ok':''}">Nome definido</li><li class="${r.sistema?'ok':''}">Sistema escolhido</li><li class="${r.objetivo.trim()?'ok':''}">Objetivo descrito</li><li class="${semT?'':'ok'}">${semT?`${semT} passo(s) sem título`:'Todos os passos têm título'}</li><li class="${colch?'':'ok'}">${colch?`${colch} trecho(s) em [colchetes] por preencher`:'Nada em [colchetes] por preencher'}</li><li class="${pend?'':'ok'}">${pend?`${pend} passo(s) pendente(s) de confirmação`:'Nenhum passo pendente'}</li></ul></div>
<div class="ia-legend"><h3>Validação dos passos</h3><p><span class="b3d warn">Inferido</span> você escreveu, mas ainda não foi validado com quem executa.</p><p><span class="b3d bad">Pendente</span> falta confirmar este passo.</p><p class="cap3">“Confirmado” só um revisor marca.</p></div></aside></div>
<footer class="fx-foot ia-foot"><span class="cap3">${IA.editId?`Status atual: ${ST_L[IA.status]}`:'Ainda não salvo'}</span><span class="fx-acts">${IA.editId?'':`<button type="button" class="btn3" data-ia="descartar">Descartar</button>`}${IA.editId&&IA.status==='rascunho'?`<button type="button" class="btn3" data-ia="excluir">${ic('trash')}Excluir</button>`:''}<button type="button" class="btn3" data-ia="salvar" data-st="rascunho" ${IA.salvando?'disabled':''}>Salvar rascunho</button><button type="button" class="btn3 pri big" data-ia="salvar" data-st="em_revisao" ${IA.salvando?'disabled':''}>Enviar para revisão</button>${podeRevisar()&&IA.editId&&IA.status==='em_revisao'?`<button type="button" class="btn3 okb big" data-ia="salvar" data-st="publicado">${ic('check')}Publicar</button>`:''}</span></footer>`}

const ACOES5=['abrir','clicar','selecionar','preencher','observar'];

/* ---- na tela do procedimento ---- */
function iaOrigemBox(p){return`<div class="fx-box"><h3>Origem</h3><p>${stChip(p.status)} <span class="mono3">${esc(p.codigo)}</span></p><p class="cap3">Criado pela equipe${p.criado_em?` em ${esc(Fe(p.criado_em.slice(0,10)))}`:''}. Versão ${p.versao||1}.${p.status!=='publicado'?' Ainda não revisado: não use como instrução oficial.':''}</p></div>`}
function iaTools(p){const meu=DEMO||(AUTH.user&&p.criado_por===AUTH.user.id);const pode=(meu&&['rascunho','em_revisao'].includes(p.status))||podeRevisar();return`${stChip(p.status)}${pode?`<button type="button" class="fx-tool" data-ia="editar" data-id="${esc(p.id)}" title="Editar" aria-label="Editar procedimento">${ic('edit')}</button>`:''}${DEMO||podeEditar()?`<button type="button" class="fx-tool" data-ia="copiar-de" data-id="${esc(p.id)}" title="Criar uma cópia" aria-label="Criar uma cópia deste procedimento">${ic('copy')}</button>`:''}`}

/* ---- eventos ---- */
document.addEventListener('click',async e=>{const fl=e.target.closest('[data-ia-filtro]');if(fl){IA.filtro=fl.dataset.iaFiltro;render();return}
const b=e.target.closest('[data-ia]');if(!b)return;const a=b.dataset.ia,r=IA.rascunho,i=+b.dataset.i;
if(a==='novo'){if(IA.editId)Object.assign(IA,{estado:'idle',rascunho:null,editId:null});return}
if(a==='novo-branco'){IA.estado='entrada';PG.aba='upload';GQ.msg='';render();window.scrollTo(0,0)}
else if(a==='novo-modelo'){const m=MODELOS.find(x=>x.id===b.dataset.id);abrirEditor({nome:m.nome,objetivo:'',sistema:'',categoria:m.cat,pre_requisitos:[...m.pre],lacunas:[],palavras_chave:[],passos:m.passos.map(s=>({...s}))},{modelo:m.nome})}
else if(a==='novo-dup'||a==='copiar-de'){const p=lt(b.dataset.id);if(!p)return;const rs=procParaRascunho(p);rs.nome=p.name+' (cópia)';rs.passos.forEach(s=>{if(s.validacao==='CONFIRMADO')s.validacao='INFERIDO'});abrirEditor(rs,{copia:p.name});if(a==='copiar-de')go({aba:'procedimentos',novo:'1'})}
else if(a==='retomar'){const g=lerGuardado();if(g)abrirEditor(g.r,g.meta)}
else if(a==='esquecer'){if(conf2('Descartar o rascunho não salvo?')){limparGuardado();render()}}
else if(a==='descartar'){if(conf2('Descartar este rascunho?')){limparGuardado();Object.assign(IA,{estado:'idle',rascunho:null});render()}}
else if(a==='add-step'){r.passos.push(passoVazio());render();setTimeout(()=>{const t=document.querySelectorAll('.ia-st-t');t[t.length-1]?.focus()},30)}
else if(a==='dup-step'){r.passos.splice(i+1,0,JSON.parse(JSON.stringify(r.passos[i])));render()}
else if(a==='rm-step'){if(r.passos[i].titulo&&!conf2(`Remover o passo ${i+1}?`))return;r.passos.splice(i,1);if(!r.passos.length)r.passos.push(passoVazio());render()}
else if(a==='up'&&i>0){[r.passos[i-1],r.passos[i]]=[r.passos[i],r.passos[i-1]];render()}
else if(a==='down'&&i<r.passos.length-1){[r.passos[i+1],r.passos[i]]=[r.passos[i],r.passos[i+1]];render()}
else if(a==='add-item'){r[b.dataset.k].push('');render();setTimeout(()=>{const t=document.querySelectorAll(`[data-ia-list="${b.dataset.k}"]`);t[t.length-1]?.focus()},30)}
else if(a==='rm-item'){r[b.dataset.k].splice(i,1);render()}
else if(a==='salvar')salvar(b.dataset.st);
else if(a==='excluir')excluir(IA.editId);
else if(a==='editar'){const p=lt(b.dataset.id);if(!p)return;IA.rascunho=procParaRascunho(p);IA.editId=p.dbId;IA.status=p.status;IA.meta={};IA.estado='revisar';go({aba:'procedimentos',novo:'1'})}
else if(a==='sair'){await SB.auth.signOut();toast('Você saiu')}
else if(a==='magic'){const f=b.closest('form');const email=f.email.value.trim();if(!email){toast('Informe o e-mail');return}const{error}=await SB.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:location.href.split('#')[0]}});toast(error?'Não foi possível enviar: '+error.message:'Link enviado para '+email)}});
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-ia-form="login"]');if(!f)return;e.preventDefault();const{error}=await SB.auth.signInWithPassword({email:f.email.value.trim(),password:f.senha.value});if(error)toast('Não foi possível entrar: '+error.message)});
document.addEventListener('input',e=>{const t=e.target;
if(t.id==='cr-busca'){const q=t.value.trim().toLowerCase();let n=0;document.querySelectorAll('#cr-lista li').forEach(li=>{const ok=!q||li.dataset.t.includes(q);li.hidden=!ok;if(ok)n++});const nd=document.getElementById('cr-nada');if(nd)nd.hidden=n>0;return}
const r=IA.rascunho;if(!r)return;
if(t.dataset.iaF){r[t.dataset.iaF]=t.value;return}
if(t.dataset.iaList){r[t.dataset.iaList][+t.dataset.i]=t.value;return}
const sk=t.dataset.iaStepK;if(sk){const li=t.closest('.ia-st');r.passos[+li.dataset.i][sk]=t.value;if(sk==='validacao'){li.className='ia-st '+VC(t.value);t.className='ia-vsel '+VC(t.value)}}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter'||e.isComposing||!t.matches||!t.matches('.ia-st-t'))return;e.preventDefault();const r=IA.rascunho,i=+t.closest('.ia-st').dataset.i;if(!r||!t.value.trim())return;r.passos.splice(i+1,0,passoVazio());render();setTimeout(()=>document.querySelectorAll('.ia-st-t')[i+1]?.focus(),30)});
document.addEventListener('change',e=>{const t=e.target;if(t.tagName==='SELECT'&&t.closest('.ia-ed'))render()});
['click','input','change'].forEach(ev=>document.addEventListener(ev,()=>{clearTimeout(tAuto);tAuto=setTimeout(guardar,300)}));
iniciarSupabase();

/* ---- conta no topo: botão Entrar ou e-mail + Sair (só quando o Supabase está ligado) ---- */
const PAPEL_L={leitor:'Leitor',editor:'Editor',revisor:'Revisor',admin:'Administrador'};
function contaTopo(){return rdUser()}
I3.out='<path d="M9 21H5V3h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>';
function sairLateral(){if(DEMO||!AUTH.user)return'';return`<button type="button" data-ia="sair" title="Sair (${esc(AUTH.user.email)})">${ic('out')}<span>Sair</span></button>`}

/* ================= v8: demandas em quadros (listas e cartões, no estilo Kanban) ================= */
I3.task='<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m9 12 2 2 4-4"/>';
I3.cal='<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>';
I3.left='<path d="m15 6-6 6 6 6"/>';I3.right='<path d="m9 6 6 6-6 6"/>';I3.clock='<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>';
I3.grip='<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>';
I3.chat='<path d="M5 5h14v10H10l-5 4z"/>';I3.tag='<path d="M4 12V4h8l8 8-8 8z"/><circle cx="8.5" cy="8.5" r="1.2"/>';I3.arch='<rect x="4" y="4" width="16" height="5" rx="1"/><path d="M6 9v10h12V9M10 13h4"/>';
const CORES={azul:'#0054EC',indigo:'#2226C0',ciano:'#00FAFB',magenta:'#FD11A4',coral:'#FD5665',roxo:'#960A9C',grafite:'#4A4E5E',cinza:'#C9CCD6'};
const COR_ESC=new Set(['ciano','cinza']);
const ETQ_PADRAO=()=>[{id:'e-urg',nome:'Urgente',cor:'magenta'},{id:'e-alta',nome:'Alta',cor:'coral'},{id:'e-media',nome:'Média',cor:'azul'},{id:'e-baixa',nome:'Baixa',cor:'cinza'},{id:'e-bloq',nome:'Bloqueado',cor:'roxo'}];
const DM={q:[],l:[],c:[],quadro:null,vista:'quadro',f:{q:'',etq:'',resp:''},carregado:false,carregando:false,edit:null,add:null,addLista:'',edQ:null,mes:null,dia:null,drag:null,ck:{}};
const uid=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const pad2=n=>String(n).padStart(2,'0');
const isoDe=d=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const hojeISO=()=>isoDe(new Date());
const meuNome=()=>DEMO?'Eu':(AUTH.user?.email||'');
const dmPode=()=>DEMO||podeEditar();
const souEu=r=>(r||'').trim().toLowerCase()===meuNome().toLowerCase();
const ehMeu=c=>(c.responsaveis||[]).some(souEu);
const atrasado=c=>!c.concluida&&c.prazo&&c.prazo<hojeISO();
const quadroAtual=()=>DM.q.find(x=>x.id===DM.quadro)||DM.q[0]||null;
const listasDe=qid=>DM.l.filter(l=>l.quadro_id===qid&&!l.arquivada).sort((a,b)=>a.posicao-b.posicao);
const todosCartoes=()=>DM.c.filter(c=>!c.arquivada&&DM.q.some(q=>q.id===c.quadro_id));
const cartaoPorId=id=>DM.c.find(c=>c.id===id);
const iniciais=n=>{const p=(n||'?').replace(/@.*/,'').split(/[\s._-]+/).filter(Boolean);return((p[0]?.[0]||'?')+(p[1]?.[0]||'')).toUpperCase()};
/* confirmação em duas etapas (o navegador do artefato pode bloquear confirm()) */
let c2k=null,c2t;function conf2(msg){if(c2k===msg){clearTimeout(c2t);c2k=null;return true}c2k=msg;toast(String(msg).replace(/\?.*$/,'?')+' Toque de novo para confirmar.');clearTimeout(c2t);c2t=setTimeout(()=>{c2k=null},4500);return false}

/* ---- persistência ---- */
const DEMO_KEY='po-quadros-demo';
function gravarDemoDM(){try{localStorage.setItem(DEMO_KEY,JSON.stringify({q:DM.q,l:DM.l,c:DM.c}))}catch(e){}}
async function carregarDM(){if(DM.carregando)return;DM.carregando=true;await new Promise(r=>setTimeout(r,0));
try{if(DEMO){const x=JSON.parse(localStorage.getItem(DEMO_KEY)||'null')||{q:[],l:[],c:[]};Object.assign(DM,{q:x.q,l:x.l,c:x.c})}
else{if(!SB||!AUTH.user){DM.carregando=false;return}
const[a,b,c]=await Promise.all([SB.from('quadros').select('*').eq('arquivado',false).order('criado_em'),SB.from('listas').select('*').eq('arquivada',false).order('posicao'),SB.from('demandas').select('*').eq('arquivada',false).order('posicao')]);
const er=a.error||b.error||c.error;if(er)throw er;Object.assign(DM,{q:a.data,l:b.data,c:c.data})}
if(!DM.quadro||!DM.q.some(x=>x.id===DM.quadro))DM.quadro=DM.q[0]?.id||null;DM.carregado=true}
catch(e){toast('Não foi possível carregar as demandas: '+(e.message||e));DM.carregado=true}
DM.carregando=false;dmRender()}
async function persistir(t,k,dado,id){if(DEMO){gravarDemoDM();return true}
try{let r;if(k==='ins')r=await SB.from(t).insert(dado);else if(k==='upd')r=await SB.from(t).update(dado).eq('id',id);else r=await SB.from(t).delete().eq('id',id);if(r.error)throw r.error;return true}
catch(e){toast('Não foi possível salvar: '+(e.message||e));DM.carregado=false;carregarDM();return false}}
function dmRender(){const el=document.querySelector('.dm-lists');const sx=el?el.scrollLeft:0;const sy=[...document.querySelectorAll('.dm-cards')].map(c=>c.scrollTop);const mb=document.querySelector('.dm-md .dm-body');const my=mb?mb.scrollTop:0;
render();requestAnimationFrame(()=>{const e2=document.querySelector('.dm-lists');if(e2)e2.scrollLeft=sx;document.querySelectorAll('.dm-cards').forEach((c,i)=>{if(sy[i])c.scrollTop=sy[i]});const m2=document.querySelector('.dm-md .dm-body');if(m2)m2.scrollTop=my})}

/* ---- operações ---- */
const posEntre=(arr,i)=>{const a=arr[i-1],b=arr[i];if(a&&b)return(a.posicao+b.posicao)/2;if(a)return a.posicao+1024;if(b)return b.posicao-1024;return 1024};
async function criarQuadro(nome){nome=nome.trim();if(nome.length<2){toast('Dê um nome ao quadro');return}
const q={id:uid(),nome,etiquetas:ETQ_PADRAO(),arquivado:false,criado_por:AUTH.user?.id||null,criado_em:new Date().toISOString()};const ls=['A fazer','Em andamento','Em revisão','Concluído'].map((n,i)=>({id:uid(),quadro_id:q.id,nome:n,posicao:(i+1)*1024,arquivada:false}));
DM.q.push(q);DM.l.push(...ls);DM.quadro=q.id;DM.edQ=null;dmRender();
if(DEMO)gravarDemoDM();else{const row={id:q.id,nome:q.nome,etiquetas:q.etiquetas,criado_por:q.criado_por};if(await persistir('quadros','ins',row))await persistir('listas','ins',ls.map(l=>({id:l.id,quadro_id:l.quadro_id,nome:l.nome,posicao:l.posicao})))}}
async function renomearQuadro(id,nome){const q=DM.q.find(x=>x.id===id);nome=nome.trim();if(!q||nome.length<2)return;q.nome=nome;DM.edQ=null;dmRender();await persistir('quadros','upd',{nome},id)}
async function arquivarQuadro(id){const q=DM.q.find(x=>x.id===id);if(!q)return;q.arquivado=true;DM.q=DM.q.filter(x=>x.id!==id);DM.quadro=DM.q[0]?.id||null;dmRender();if(DEMO)gravarDemoDM();else await persistir('quadros','upd',{arquivado:true},id);toast('Quadro arquivado')}
const podeExcluirQ=q=>DEMO||AUTH.papel==='admin'||(AUTH.user&&q.criado_por===AUTH.user.id);
async function excluirQuadro(id){const q=DM.q.find(x=>x.id===id);if(!q)return;DM.q=DM.q.filter(x=>x.id!==id);DM.l=DM.l.filter(l=>l.quadro_id!==id);DM.c=DM.c.filter(c=>c.quadro_id!==id);DM.quadro=DM.q[0]?.id||null;DM.edit=null;dmRender();if(DEMO)gravarDemoDM();else await persistir('quadros','del',null,id);toast('Quadro excluído')}
async function criarLista(nome){const qd=quadroAtual();nome=nome.trim();if(!qd||!nome)return;const ls=listasDe(qd.id);const l={id:uid(),quadro_id:qd.id,nome,posicao:(ls.at(-1)?.posicao||0)+1024,arquivada:false};DM.l.push(l);DM.addLista='';dmRender();
if(DEMO)gravarDemoDM();else await persistir('listas','ins',{id:l.id,quadro_id:l.quadro_id,nome:l.nome,posicao:l.posicao})}
async function renomearLista(id,nome){const l=DM.l.find(x=>x.id===id);nome=nome.trim();if(!l||!nome||l.nome===nome){dmRender();return}l.nome=nome;await persistir('listas','upd',{nome},id)}
async function arquivarLista(id){const l=DM.l.find(x=>x.id===id);if(!l)return;l.arquivada=true;dmRender();if(DEMO)gravarDemoDM();else await persistir('listas','upd',{arquivada:true},id);toast('Lista arquivada')}
async function moverLista(id,idx){const l=DM.l.find(x=>x.id===id);if(!l)return;const ls=listasDe(l.quadro_id).filter(x=>x.id!==id);l.posicao=posEntre(ls,idx);dmRender();if(DEMO)gravarDemoDM();else await persistir('listas','upd',{posicao:l.posicao},id)}
async function criarCartao(listaId,titulo){titulo=titulo.trim();const l=DM.l.find(x=>x.id===listaId);if(!l||!titulo)return;const cs=DM.c.filter(c=>c.lista_id===listaId&&!c.arquivada).sort((a,b)=>a.posicao-b.posicao);
const c={id:uid(),quadro_id:l.quadro_id,lista_id:listaId,posicao:(cs.at(-1)?.posicao||0)+1024,titulo,descricao:'',etiquetas:[],responsaveis:[],prazo:null,concluida:false,checklist:[],comentarios:[],procedimento_ref:null,arquivada:false,criado_por:AUTH.user?.id||null,criado_em:new Date().toISOString(),atualizado_em:new Date().toISOString()};
DM.c.push(c);DM.add={l:listaId,texto:''};dmRender();setTimeout(()=>document.getElementById('dm-nc')?.focus(),30);
if(DEMO)gravarDemoDM();else{const{id,quadro_id,lista_id,posicao,criado_por}=c;await persistir('demandas','ins',{id,quadro_id,lista_id,posicao,titulo,criado_por})}}
async function atualizarCartao(id,patch){const c=cartaoPorId(id);if(!c)return;Object.assign(c,patch,{atualizado_em:new Date().toISOString()});if(DEMO)gravarDemoDM();else await persistir('demandas','upd',patch,id)}
async function moverCartao(id,listaId,idx){const c=cartaoPorId(id),l=DM.l.find(x=>x.id===listaId);if(!c||!l)return;const cs=DM.c.filter(x=>x.lista_id===listaId&&!x.arquivada&&x.id!==id).sort((a,b)=>a.posicao-b.posicao);
const patch={lista_id:listaId,quadro_id:l.quadro_id,posicao:posEntre(cs,idx==null?cs.length:idx)};Object.assign(c,patch);dmRender();if(DEMO)gravarDemoDM();else await persistir('demandas','upd',patch,id)}
async function excluirCartao(id){const c=cartaoPorId(id);if(!c)return;DM.c=DM.c.filter(x=>x.id!==id);DM.edit=null;dmRender();if(DEMO)gravarDemoDM();else await persistir('demandas','del',null,id);toast('Cartão excluído')}
const podeExcluir=c=>DEMO||(AUTH.papel==='admin')||(AUTH.user&&c.criado_por===AUTH.user.id);

/* ---- peças ---- */
const etqDe=(qd,id)=>(qd?.etiquetas||[]).find(e=>e.id===id);
const chipEtq=e=>`<span class="dm-etq" style="--c:${CORES[e.cor]||CORES.azul};--t:${COR_ESC.has(e.cor)?'#151720':'#fff'}">${esc(e.nome)}</span>`;
function chipPrazo(c){if(!c.prazo)return'';const cls=c.concluida?'ok':atrasado(c)?'late':c.prazo<=isoDe(new Date(Date.now()+864e5))?'soon':'';return`<span class="dm-prazo ${cls}">${ic('clock')}${atrasado(c)?'Atrasado · ':''}${esc(Fe(c.prazo))}</span>`}
function passa(c){const f=DM.f,q=f.q.trim().toLowerCase();return(!q||(c.titulo+' '+(c.descricao||'')).toLowerCase().includes(q))&&(!f.etq||(c.etiquetas||[]).includes(f.etq))&&(!f.resp||(f.resp==='__sem'?!(c.responsaveis||[]).length:(c.responsaveis||[]).some(r=>r.toLowerCase()===f.resp.toLowerCase())))}
function cartaoHtml(c,qd,ls){const pode=dmPode(),ck=c.checklist||[],feitos=ck.filter(x=>x.feito).length,i=ls.findIndex(l=>l.id===c.lista_id);const ref=c.procedimento_ref&&lt(c.procedimento_ref);
return`<article class="dm-card ${c.concluida?'feito':''}" ${pode?'draggable="true"':''} data-dm-card="${esc(c.id)}">
${(c.etiquetas||[]).length?`<div class="dm-etqs">${c.etiquetas.map(id=>etqDe(qd,id)).filter(Boolean).map(chipEtq).join('')}</div>`:''}
<div class="dm-tr">${pode?`<button type="button" class="dm-ck ${c.concluida?'on':''}" data-dm="alternar" data-id="${esc(c.id)}" aria-pressed="${!!c.concluida}" aria-label="${c.concluida?'Reabrir':'Concluir'}: ${esc(c.titulo)}">${c.concluida?ic('check'):''}</button>`:''}<button type="button" class="dm-t" data-dm="abrir" data-id="${esc(c.id)}">${esc(c.titulo)}</button></div>
<div class="dm-bd">${chipPrazo(c)}${ck.length?`<span class="dm-b ${feitos===ck.length?'ok':''}">${ic('check')}${feitos}/${ck.length}</span>`:''}${(c.comentarios||[]).length?`<span class="dm-b">${ic('chat')}${c.comentarios.length}</span>`:''}${c.descricao?`<span class="dm-b" title="Tem descrição">${ic('edit')}</span>`:''}${ref?`<span class="dm-b" title="${esc(ref.name)}">${ic('list')}</span>`:''}
<span class="grow"></span>${(c.responsaveis||[]).slice(0,3).map(r=>`<span class="dm-av" title="${esc(r)}" aria-label="${esc(r)}">${esc(iniciais(r))}</span>`).join('')}${(c.responsaveis||[]).length>3?`<span class="dm-av">+${c.responsaveis.length-3}</span>`:''}</div>
${pode?`<div class="dm-mv"><button type="button" class="fx-tool" data-dm="mover" data-id="${esc(c.id)}" data-dir="-1" ${i<=0?'disabled':''} aria-label="Mover para a lista anterior">${ic('left')}</button><button type="button" class="fx-tool" data-dm="mover" data-id="${esc(c.id)}" data-dir="1" ${i>=ls.length-1?'disabled':''} aria-label="Mover para a próxima lista">${ic('right')}</button></div>`:''}</article>`}
function listaHtml(l,qd,ls){const pode=dmPode();const cs=DM.c.filter(c=>c.lista_id===l.id&&!c.arquivada).sort((a,b)=>a.posicao-b.posicao);const vis=cs.filter(passa);const add=DM.add&&DM.add.l===l.id;
return`<section class="dm-list" data-dm-list="${esc(l.id)}" aria-label="${esc(l.nome)}"><header class="dm-lh">${pode?`<span class="dm-grip" draggable="true" data-dm-lgrip="${esc(l.id)}" title="Arraste para reordenar" aria-hidden="true">${ic('grip')}</span>`:''}<input class="dm-ln" data-dm-ln="${esc(l.id)}" value="${esc(l.nome)}" aria-label="Nome da lista" ${pode?'':'readonly'}><b class="mono3">${vis.length}${vis.length!==cs.length?'/'+cs.length:''}</b>${pode?`<button type="button" class="fx-tool" data-dm="arq-lista" data-id="${esc(l.id)}" title="Arquivar lista" aria-label="Arquivar lista ${esc(l.nome)}">${ic('arch')}</button>`:''}</header>
<div class="dm-cards" data-dm-cards="${esc(l.id)}">${vis.map(c=>cartaoHtml(c,qd,ls)).join('')}</div>
${pode?(add?`<form class="dm-nc" data-dm-form="cartao" data-l="${esc(l.id)}"><textarea id="dm-nc" class="ia-ta" rows="2" placeholder="Título do cartão. Enter adiciona." aria-label="Título do novo cartão">${esc(DM.add.texto)}</textarea><div class="fx-acts"><button type="submit" class="btn3 pri sm">Adicionar</button><button type="button" class="btn3 sm" data-dm="cancelar-add">Cancelar</button></div></form>`:`<button type="button" class="dm-addc" data-dm="add-cartao" data-id="${esc(l.id)}">${ic('plus')}Adicionar cartão</button>`):''}</section>`}
function quadroHtml(){const qd=quadroAtual(),ls=listasDe(qd.id),pode=dmPode();
return`<div class="dm-lists" data-dm-lists>${ls.map(l=>listaHtml(l,qd,ls)).join('')}${pode?(DM.addLista!==''&&DM.addLista!==false?`<form class="dm-list dm-nl" data-dm-form="lista"><input id="dm-nl" class="ia-in" value="${esc(DM.addLista===true?'':DM.addLista)}" placeholder="Nome da lista" aria-label="Nome da nova lista"><div class="fx-acts"><button type="submit" class="btn3 pri sm">Adicionar lista</button><button type="button" class="btn3 sm" data-dm="cancelar-lista">Cancelar</button></div></form>`:`<button type="button" class="dm-list dm-addl" data-dm="add-lista">${ic('plus')}Adicionar outra lista</button>`):''}</div>`}
function linhaCartao(c){const qd=DM.q.find(q=>q.id===c.quadro_id),l=DM.l.find(x=>x.id===c.lista_id);return`<li class="dm-row ${atrasado(c)?'late':''}"><button type="button" class="dm-ck ${c.concluida?'on':''}" ${dmPode()?`data-dm="alternar" data-id="${esc(c.id)}"`:'disabled'} aria-pressed="${!!c.concluida}" aria-label="${c.concluida?'Reabrir':'Concluir'}: ${esc(c.titulo)}">${c.concluida?ic('check'):''}</button><div class="dm-row-b"><button type="button" class="dm-t" data-dm="abrir" data-id="${esc(c.id)}">${esc(c.titulo)}</button><div class="dm-bd">${chipPrazo(c)}<span class="cap3">${esc(qd?.nome||'')} › ${esc(l?.nome||'')}</span>${(c.etiquetas||[]).map(id=>etqDe(qd,id)).filter(Boolean).map(chipEtq).join('')}</div></div></li>`}
function dmMinhas(){const hoje=hojeISO(),f7=isoDe(new Date(Date.now()+7*864e5));const todos=todosCartoes().filter(ehMeu).filter(passa),ab=todos.filter(c=>!c.concluida);
const gr=[['Atrasados',ab.filter(c=>c.prazo&&c.prazo<hoje)],['Hoje',ab.filter(c=>c.prazo===hoje)],['Próximos 7 dias',ab.filter(c=>c.prazo>hoje&&c.prazo<=f7)],['Depois',ab.filter(c=>c.prazo>f7)],['Sem prazo',ab.filter(c=>!c.prazo)],['Concluídos',todos.filter(c=>c.concluida)]].filter(g=>g[1].length);const ord=a=>a.slice().sort((x,y)=>(x.prazo||'9999').localeCompare(y.prazo||'9999'));
return`<div class="dm-mine"><p class="cap3 dm-aviso">Cartões de todos os quadros atribuídos a <b>${esc(meuNome()||'você')}</b>. ${DEMO?'No modo demonstração, use “Atribuir a mim” no cartão.':'O responsável precisa ser o seu e-mail de login.'}</p>${gr.map(([t,a])=>`<section class="dm-grp ${t==='Atrasados'?'late':''}"><h2>${t} <b class="mono3">${a.length}</b></h2><ul>${ord(a).map(linhaCartao).join('')}</ul></section>`).join('')||`<p class="empty4">Nada atribuído a você${DM.f.q||DM.f.etq?' neste filtro':''}.</p>`}</div>`}
function dmCalendario(){const l=todosCartoes().filter(passa).filter(c=>c.prazo),hoje=hojeISO();if(!DM.mes){const n=new Date();DM.mes=new Date(n.getFullYear(),n.getMonth(),1)}
const y=DM.mes.getFullYear(),m=DM.mes.getMonth(),ini=DM.mes.getDay(),dias=new Date(y,m+1,0).getDate();const mesNome=(t=>t[0].toUpperCase()+t.slice(1))(DM.mes.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}));
if(!DM.dia||DM.dia.slice(0,7)!==`${y}-${pad2(m+1)}`)DM.dia=hoje.slice(0,7)===`${y}-${pad2(m+1)}`?hoje:`${y}-${pad2(m+1)}-01`;
const cel=[];for(let i=0;i<ini;i++)cel.push('<span class="dm-cel vazia"></span>');
for(let d=1;d<=dias;d++){const iso=`${y}-${pad2(m+1)}-${pad2(d)}`,it=l.filter(x=>x.prazo===iso),late=it.some(atrasado);cel.push(`<button type="button" class="dm-cel ${iso===hoje?'hoje':''} ${iso===DM.dia?'sel':''}" data-dm="dia" data-d="${iso}" aria-label="${d} de ${esc(mesNome)}: ${it.length} cartão(ões)" aria-pressed="${iso===DM.dia}"><span class="dm-dn">${d}</span>${it.length?`<span class="dm-ct ${late?'late':''}">${it.length}</span>`:''}</button>`)}
const doDia=l.filter(x=>x.prazo===DM.dia),sem=todosCartoes().filter(c=>!c.prazo&&!c.concluida).length;
return`<div class="dm-cal"><div class="dm-cal-h"><button type="button" class="fx-tool" data-dm="mes" data-n="-1" aria-label="Mês anterior">${ic('left')}</button><h2>${esc(mesNome)}</h2><button type="button" class="fx-tool" data-dm="mes" data-n="1" aria-label="Próximo mês">${ic('right')}</button><button type="button" class="btn3 sm" data-dm="hoje">Hoje</button></div>
<div class="dm-grid" role="group" aria-label="Calendário de prazos">${['D','S','T','Q','Q','S','S'].map(x=>`<span class="dm-sem" aria-hidden="true">${x}</span>`).join('')}${cel.join('')}</div>
<section class="dm-dia"><h2>${esc(Fe(DM.dia))} <b class="mono3">${doDia.length}</b></h2>${doDia.length?`<ul>${doDia.map(linhaCartao).join('')}</ul>`:'<p class="cap3">Nenhum prazo neste dia.</p>'}${sem?`<p class="cap3">${sem} cartão(ões) em aberto sem prazo não aparecem no calendário.</p>`:''}</section></div>`}

/* ---- cartão aberto ---- */
function dmModal(){const c=DM.edit&&cartaoPorId(DM.edit);if(!c)return'';const qd=DM.q.find(q=>q.id===c.quadro_id),ls=listasDe(c.quadro_id),pode=dmPode(),dis=pode?'':'disabled';const lista=DM.l.find(l=>l.id===c.lista_id);
const ck=c.checklist||[],feitos=ck.filter(x=>x.feito).length,pct=ck.length?Math.round(feitos/ck.length*100):0;
const opts=[['','Nenhum'],...GX.map(p=>[p.id,p.name]),...G.map(p=>[p.id,p.name])];
const resp=[...new Set(todosCartoes().flatMap(x=>x.responsaveis||[]))];
return`<div class="dm-ov" data-dm="fundo"><div class="dm-md" role="dialog" aria-modal="true" aria-labelledby="dm-mt"><header><div class="dm-mh"><input id="dm-mt" class="dm-mi" data-dm-f="titulo" value="${esc(c.titulo)}" aria-label="Título do cartão" ${dis}><span class="cap3">Quadro ${esc(qd?.nome||'')} · na lista <b>${esc(lista?.nome||'')}</b></span></div><button type="button" class="fx-tool" data-dm="fechar" aria-label="Fechar">${ic('x')}</button></header>
<div class="dm-body"><div class="dm-main">
${(c.etiquetas||[]).length||(c.responsaveis||[]).length||c.prazo?`<div class="dm-resumo">${(c.etiquetas||[]).length?`<div><span class="lbl3">Etiquetas</span><div class="dm-etqs">${c.etiquetas.map(id=>etqDe(qd,id)).filter(Boolean).map(chipEtq).join('')}</div></div>`:''}${(c.responsaveis||[]).length?`<div><span class="lbl3">Membros</span><div class="dm-membros">${c.responsaveis.map((r,i)=>`<span class="dm-mem"><span class="dm-av">${esc(iniciais(r))}</span>${esc(r)}${pode?`<button type="button" class="dm-x" data-dm="rm-resp" data-i="${i}" aria-label="Remover ${esc(r)}">×</button>`:''}</span>`).join('')}</div></div>`:''}${c.prazo?`<div><span class="lbl3">Prazo</span><div>${chipPrazo(c)}${c.concluida?' <span class="b3d ok">Concluído</span>':''}</div></div>`:''}</div>`:''}
<label class="ia-lbl" for="dm-f-desc">Descrição</label><textarea id="dm-f-desc" class="ia-ta" rows="4" data-dm-f="descricao" placeholder="Adicione detalhes, links ou o contexto do pedido." ${dis}>${esc(c.descricao||'')}</textarea>
<div class="ia-lst"><div class="sx-sh"><h3>Checklist ${ck.length?`<span class="cap3">${feitos}/${ck.length}</span>`:''}</h3></div>${ck.length?`<div class="dm-prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>`:''}
${ck.map((x,i)=>`<div class="ia-li dm-ckrow"><input type="checkbox" class="dm-chk" data-dm-ck="feito" data-i="${i}" ${x.feito?'checked':''} ${dis} aria-label="Item concluído"><input class="ia-in ${x.feito?'dm-feito':''}" data-dm-ck="t" data-i="${i}" value="${esc(x.t)}" placeholder="Item" ${dis}>${pode?`<button type="button" class="fx-tool" data-dm="rm-ck" data-i="${i}" aria-label="Remover item">${ic('x')}</button>`:''}</div>`).join('')}
${pode?`<form class="dm-inl" data-dm-form="ck"><input id="dm-nck" class="ia-in" placeholder="Adicionar um item" aria-label="Novo item da checklist"><button type="submit" class="btn3 sm">${ic('plus')}Adicionar</button></form>`:''}</div>
<div class="ia-lst"><div class="sx-sh"><h3>Comentários <span class="cap3">${(c.comentarios||[]).length||''}</span></h3></div>${pode?`<form class="dm-inl dm-cm" data-dm-form="comentario"><textarea id="dm-ncm" class="ia-ta" rows="2" placeholder="Escreva um comentário" aria-label="Novo comentário"></textarea><button type="submit" class="btn3 pri sm">Comentar</button></form>`:''}
<ul class="dm-cms">${(c.comentarios||[]).slice().reverse().map(x=>`<li><span class="dm-av" aria-hidden="true">${esc(iniciais(x.autor))}</span><div><b>${esc(x.autor||'Alguém')}</b> <span class="cap3">${esc(Fe((x.em||'').slice(0,10)))} ${esc((x.em||'').slice(11,16))}</span><p>${esc(x.texto)}</p></div></li>`).join('')||'<li class="cap3">Nenhum comentário ainda.</li>'}</ul></div></div>
<aside class="dm-side" aria-label="Ações do cartão">
<div class="dm-sb"><span class="lbl3">Etiquetas</span><div class="dm-etqs dm-tog">${(qd?.etiquetas||[]).map(e=>`<button type="button" class="dm-etq ${(c.etiquetas||[]).includes(e.id)?'on':''}" style="--c:${CORES[e.cor]||CORES.azul};--t:${COR_ESC.has(e.cor)?'#151720':'#fff'}" data-dm="tog-etq" data-id="${esc(e.id)}" aria-pressed="${(c.etiquetas||[]).includes(e.id)}" ${dis}>${(c.etiquetas||[]).includes(e.id)?'✓ ':''}${esc(e.nome)}</button>`).join('')||'<span class="cap3">Sem etiquetas.</span>'}</div>
${pode?`<details class="dm-nova"><summary class="cap3">Nova etiqueta</summary><form class="dm-inl" data-dm-form="etiqueta"><input id="dm-ne" class="ia-in" placeholder="Nome" aria-label="Nome da etiqueta"><select id="dm-nec" class="sel4" aria-label="Cor da etiqueta">${Object.keys(CORES).map(k=>`<option value="${k}">${k[0].toUpperCase()+k.slice(1)}</option>`).join('')}</select><button type="submit" class="btn3 sm">Criar</button></form></details>`:''}</div>
<div class="dm-sb"><span class="lbl3">Membros</span>${pode?`<form class="dm-inl" data-dm-form="resp"><input id="dm-nr" class="ia-in" list="dm-lr" placeholder="E-mail ou nome" aria-label="Adicionar membro"><datalist id="dm-lr">${resp.map(r=>`<option value="${esc(r)}">`).join('')}</datalist><button type="submit" class="btn3 sm">Adicionar</button></form><button type="button" class="btn3 sm" data-dm="eu">${ic('user')}Atribuir a mim</button>`:'<span class="cap3">—</span>'}</div>
<div class="dm-sb"><span class="lbl3">Prazo</span><input class="ia-in" type="date" data-dm-f="prazo" value="${esc(c.prazo||'')}" ${dis}><label class="dm-lblck"><input type="checkbox" class="dm-chk" data-dm-f="concluida" ${c.concluida?'checked':''} ${dis}> Marcar como concluído</label></div>
<div class="dm-sb"><span class="lbl3">Mover para a lista</span><select class="sel4" data-dm-f="lista_id" ${dis}>${ls.map(l=>`<option value="${esc(l.id)}" ${l.id===c.lista_id?'selected':''}>${esc(l.nome)}</option>`).join('')}</select></div>
<div class="dm-sb"><span class="lbl3">Procedimento relacionado</span><select class="sel4" data-dm-f="procedimento_ref" ${dis}>${opts.map(([v,n])=>`<option value="${esc(v)}" ${(c.procedimento_ref||'')===v?'selected':''}>${esc(n)}</option>`).join('')}</select>${c.procedimento_ref&&lt(c.procedimento_ref)?`<a class="cap3" href="#/caderno?aba=procedimentos&p=${encodeURIComponent(c.procedimento_ref)}&passo=1">Abrir o procedimento</a>`:''}</div>
${pode?`<div class="dm-sb"><button type="button" class="btn3 sm" data-dm="arq-cartao" data-id="${esc(c.id)}">${ic('arch')}Arquivar cartão</button>${podeExcluir(c)?`<button type="button" class="btn3 sm" data-dm="excluir" data-id="${esc(c.id)}">${ic('trash')}Excluir cartão</button>`:''}</div>`:'<p class="cap3">Seu acesso é de leitura.</p>'}</aside></div></div></div>`}

/* ---- tela ---- */
function demandasView(q){const v=['quadro','minhas','calendario'].includes(q.get('vista'))?q.get('vista'):'quadro';DM.vista=v;
const topo=(right='')=>hd4('Gestão do time','Demandas','Quadros com listas e cartões, no estilo Kanban: arraste, etiquete, comente e acompanhe prazos.',right);
if(!DEMO&&!AUTH.user)return topo()+`<div class="ia-narrow">${contaBox()}</div>`;
if(!DM.carregado){carregarDM();return topo()+'<p class="empty4" role="status">Carregando demandas…</p>'}
const pode=dmPode(),qd=quadroAtual();
if(!qd)return topo()+`<div class="dm-first"><b>Nenhum quadro ainda</b><span class="cap3">${pode?'Um quadro agrupa as demandas em listas (A fazer, Em andamento, Em revisão e Concluído). Você pode renomear, criar e reordenar as listas depois.':'Quando alguém do time criar um quadro, ele aparece aqui.'}${DEMO?' No modo demonstração, tudo fica só neste navegador.':''}</span>${pode?`<form class="dm-inl" data-dm-form="quadro"><input id="dm-qn" class="ia-in" placeholder="Nome do quadro (ex.: Demandas do time)" aria-label="Nome do novo quadro"><button type="submit" class="btn3 pri">Criar quadro</button></form>`:''}</div>`;
const todos=todosCartoes().filter(c=>c.quadro_id===qd.id),abertos=todos.filter(c=>!c.concluida).length,atras=todos.filter(atrasado).length;
const resp=[...new Set(todos.flatMap(c=>c.responsaveis||[]))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
const tabs=[['quadro','Quadro','task'],['minhas','Minhas tarefas','user'],['calendario','Calendário','cal']];
const edq=DM.edQ==='novo'?`<form class="dm-inl dm-edq" data-dm-form="quadro"><input id="dm-qn" class="ia-in" placeholder="Nome do novo quadro" aria-label="Nome do novo quadro"><button type="submit" class="btn3 pri sm">Criar</button><button type="button" class="btn3 sm" data-dm="cancelar-q">Cancelar</button></form>`:DM.edQ==='renomear'?`<form class="dm-inl dm-edq" data-dm-form="renomear-q"><input id="dm-qn" class="ia-in" value="${esc(qd.nome)}" aria-label="Novo nome do quadro"><button type="submit" class="btn3 pri sm">Salvar</button><button type="button" class="btn3 sm" data-dm="cancelar-q">Cancelar</button></form>`:'';
return topo()+rdKpisDem(todos)+`<div class="dm-qbar"><label class="dm-qsel"><span class="lbl3">Quadro</span><select id="dm-qd" class="sel4" aria-label="Escolher quadro">${DM.q.map(x=>`<option value="${esc(x.id)}" ${x.id===qd.id?'selected':''}>${esc(x.nome)}</option>`).join('')}</select></label>${pode?`<div class="dm-qact"><button type="button" class="btn3 pri sm" data-dm="novo-cartao">${ic('plus')}Novo cartão</button><button type="button" class="btn3 sm" data-dm="novo-q">${ic('plus')}Novo quadro</button><button type="button" class="btn3 sm" data-dm="renomear-q">${ic('edit')}Renomear</button><button type="button" class="btn3 sm" data-dm="arq-q" data-id="${esc(qd.id)}">${ic('arch')}Arquivar</button>${podeExcluirQ(qd)?`<button type="button" class="btn3 sm" data-dm="exc-q" data-id="${esc(qd.id)}">${ic('trash')}Excluir</button>`:''}</div>`:''}</div>${edq}
<div class="dm-bar"><div class="sgw" role="tablist" aria-label="Visões">${tabs.map(([k,l,i])=>`<a role="tab" aria-selected="${v===k}" class="sg4 ${v===k?'on':''}" href="#/caderno?aba=demandas&vista=${k}">${ic(i)}${l}</a>`).join('')}</div><div class="dm-stat"><span><b>${abertos}</b> em aberto</span><span class="${atras?'late':''}"><b>${atras}</b> atrasado(s)</span></div></div>
<div class="dm-filt"><input id="dm-q" class="ia-in" type="search" placeholder="Filtrar cartões por título ou descrição" value="${esc(DM.f.q)}" aria-label="Filtrar cartões"><select id="dm-etq-f" class="sel4" aria-label="Filtrar por etiqueta"><option value="">Todas as etiquetas</option>${(qd.etiquetas||[]).map(e=>`<option value="${esc(e.id)}" ${DM.f.etq===e.id?'selected':''}>${esc(e.nome)}</option>`).join('')}</select><select id="dm-resp-f" class="sel4" aria-label="Filtrar por membro"><option value="">Todos os membros</option><option value="__sem" ${DM.f.resp==='__sem'?'selected':''}>Sem membro</option>${resp.map(r=>`<option value="${esc(r)}" ${DM.f.resp===r?'selected':''}>${esc(r)}</option>`).join('')}</select></div>
${v==='quadro'?quadroHtml():v==='minhas'?dmMinhas():dmCalendario()}${dmModal()}`}

/* ---- eventos ---- */
document.addEventListener('click',async e=>{const b=e.target.closest('[data-dm]');if(!b)return;const a=b.dataset.dm;
if(a==='fundo'){if(e.target!==b)return;DM.edit=null;dmRender();return}
const id=b.dataset.id,c=(id&&['abrir','alternar','mover','arq-cartao','excluir'].includes(a))?cartaoPorId(id):(DM.edit?cartaoPorId(DM.edit):null);
if(a==='abrir'){DM.edit=id;dmRender()}
else if(a==='fechar'){DM.edit=null;dmRender()}
else if(a==='add-cartao'){DM.add={l:id,texto:''};dmRender();setTimeout(()=>document.getElementById('dm-nc')?.focus(),30)}
else if(a==='novo-cartao'){const ls=listasDe(DM.quadro||quadroAtual()?.id);if(!ls.length){toast('Crie uma lista primeiro');return}
if(DM.vista!=='quadro'){DM.add={l:ls[0].id,texto:''};go({aba:'demandas',vista:'quadro'})}else{DM.add={l:ls[0].id,texto:''};dmRender()}
setTimeout(()=>{const t=document.getElementById('dm-nc');if(t){t.scrollIntoView({block:'center',inline:'center'});t.focus()}},60)}
else if(a==='cancelar-add'){DM.add=null;dmRender()}
else if(a==='add-lista'){DM.addLista=true;dmRender();setTimeout(()=>document.getElementById('dm-nl')?.focus(),30)}
else if(a==='cancelar-lista'){DM.addLista='';dmRender()}
else if(a==='arq-lista'){if(conf2('Arquivar esta lista? Os cartões dela somem do quadro.'))arquivarLista(id)}
else if(a==='alternar'&&c)atualizarCartao(c.id,{concluida:!c.concluida}).then(dmRender);
else if(a==='mover'&&c){const ls=listasDe(c.quadro_id),i=ls.findIndex(l=>l.id===c.lista_id)+ +b.dataset.dir;if(ls[i])moverCartao(c.id,ls[i].id,null)}
else if(a==='tog-etq'&&c){const s=new Set(c.etiquetas||[]);s.has(id)?s.delete(id):s.add(id);await atualizarCartao(c.id,{etiquetas:[...s]});dmRender()}
else if(a==='rm-resp'&&c){const r=[...(c.responsaveis||[])];r.splice(+b.dataset.i,1);await atualizarCartao(c.id,{responsaveis:r});dmRender()}
else if(a==='eu'&&c){const r=[...(c.responsaveis||[])];if(!r.some(souEu))r.push(meuNome());await atualizarCartao(c.id,{responsaveis:r});dmRender()}
else if(a==='rm-ck'&&c){const k=[...(c.checklist||[])];k.splice(+b.dataset.i,1);await atualizarCartao(c.id,{checklist:k});dmRender()}
else if(a==='arq-cartao'&&c){await atualizarCartao(c.id,{arquivada:true});DM.edit=null;dmRender();toast('Cartão arquivado')}
else if(a==='excluir'&&c){if(conf2('Excluir este cartão? Esta ação não pode ser desfeita.'))excluirCartao(c.id)}
else if(a==='novo-q'){DM.edQ='novo';dmRender();setTimeout(()=>document.getElementById('dm-qn')?.focus(),30)}
else if(a==='renomear-q'){DM.edQ='renomear';dmRender();setTimeout(()=>document.getElementById('dm-qn')?.select(),30)}
else if(a==='cancelar-q'){DM.edQ=null;dmRender()}
else if(a==='exc-q'){if(conf2('Excluir este quadro e TODAS as listas e cartões dele? Esta ação não pode ser desfeita.'))excluirQuadro(id)}
else if(a==='arq-q'){if(conf2('Arquivar este quadro? Listas e cartões somem da tela.'))arquivarQuadro(id)}
else if(a==='dia'){DM.dia=b.dataset.d;dmRender()}
else if(a==='mes'){DM.mes=new Date(DM.mes.getFullYear(),DM.mes.getMonth()+ +b.dataset.n,1);dmRender()}
else if(a==='hoje'){const n=new Date();DM.mes=new Date(n.getFullYear(),n.getMonth(),1);DM.dia=hojeISO();dmRender()}});
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-dm-form]');if(!f)return;e.preventDefault();const k=f.dataset.dmForm;
if(k==='cartao'){const t=f.querySelector('textarea');await criarCartao(f.dataset.l,t.value)}
else if(k==='lista')criarLista(f.querySelector('input').value);
else if(k==='quadro')criarQuadro(f.querySelector('input').value);
else if(k==='renomear-q')renomearQuadro(DM.quadro,f.querySelector('input').value);
else{const c=DM.edit&&cartaoPorId(DM.edit);if(!c)return;const inp=f.querySelector('input,textarea'),v=inp.value.trim();if(!v)return;
if(k==='ck'){await atualizarCartao(c.id,{checklist:[...(c.checklist||[]),{t:v,feito:false}]});dmRender();setTimeout(()=>document.getElementById('dm-nck')?.focus(),30)}
else if(k==='comentario'){await atualizarCartao(c.id,{comentarios:[...(c.comentarios||[]),{autor:meuNome(),texto:v,em:new Date().toISOString()}]});dmRender()}
else if(k==='resp'){const r=[...(c.responsaveis||[])];if(!r.some(x=>x.toLowerCase()===v.toLowerCase()))r.push(v);await atualizarCartao(c.id,{responsaveis:r});dmRender()}
else if(k==='etiqueta'){const qd=DM.q.find(x=>x.id===c.quadro_id);const cor=document.getElementById('dm-nec').value;const et={id:uid().slice(0,8),nome:v,cor};qd.etiquetas=[...(qd.etiquetas||[]),et];if(DEMO)gravarDemoDM();else await persistir('quadros','upd',{etiquetas:qd.etiquetas},qd.id);await atualizarCartao(c.id,{etiquetas:[...(c.etiquetas||[]),et.id]});dmRender()}}});
document.addEventListener('input',e=>{const t=e.target;
if(t.id==='dm-q'){DM.f.q=t.value;dmRender();return}
if(t.id==='dm-nc'&&DM.add){DM.add.texto=t.value;return}
if(t.id==='dm-nl'){DM.addLista=t.value||true;return}
const c=DM.edit&&cartaoPorId(DM.edit);if(!c)return;
if(t.dataset.dmF&&t.type!=='checkbox'&&t.tagName!=='SELECT'&&t.type!=='date'){c[t.dataset.dmF]=t.value;return}
if(t.dataset.dmCk){const x=(c.checklist||[])[+t.dataset.i];if(!x)return;if(t.dataset.dmCk==='feito'){x.feito=t.checked;t.nextElementSibling?.classList.toggle('dm-feito',t.checked)}else x.t=t.value}});
document.addEventListener('change',async e=>{const t=e.target;
if(t.id==='dm-qd'){DM.quadro=t.value;DM.f={q:'',etq:'',resp:''};DM.add=null;dmRender();return}
if(t.id==='dm-etq-f'){DM.f.etq=t.value;dmRender();return}if(t.id==='dm-resp-f'){DM.f.resp=t.value;dmRender();return}
if(t.dataset.dmLn){renomearLista(t.dataset.dmLn,t.value);return}
const c=DM.edit&&cartaoPorId(DM.edit);if(!c)return;
if(t.dataset.dmCk){await atualizarCartao(c.id,{checklist:c.checklist.filter(x=>x.t.trim())});dmRender();return}
const k=t.dataset.dmF;if(!k)return;
if(k==='titulo'){const v=t.value.trim();if(v)await atualizarCartao(c.id,{titulo:v});else t.value=c.titulo}
else if(k==='descricao')await atualizarCartao(c.id,{descricao:t.value});
else if(k==='prazo'){await atualizarCartao(c.id,{prazo:t.value||null});dmRender()}
else if(k==='concluida'){await atualizarCartao(c.id,{concluida:t.checked});dmRender()}
else if(k==='procedimento_ref'){await atualizarCartao(c.id,{procedimento_ref:t.value||null});dmRender()}
else if(k==='lista_id'){await moverCartao(c.id,t.value,null)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(DM.edit){DM.edit=null;dmRender()}else if(DM.add){DM.add=null;dmRender()}return}
if(e.key==='Enter'&&!e.shiftKey&&e.target.id==='dm-nc'){e.preventDefault();e.target.closest('form').requestSubmit()}
if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.dmLn){e.target.blur()}});
/* arrastar e soltar: cartões entre listas e listas entre si */
const dmInd=document.createElement('div');dmInd.className='dm-ind';
function dmAcharIdx(cont,sel,ev,horizontal){const itens=[...cont.querySelectorAll(sel)].filter(x=>!x.classList.contains('arrastando'));let idx=itens.length;for(let i=0;i<itens.length;i++){const r=itens[i].getBoundingClientRect();const meio=horizontal?r.left+r.width/2:r.top+r.height/2;if((horizontal?ev.clientX:ev.clientY)<meio){idx=i;break}}return{idx,itens}}
document.addEventListener('dragstart',e=>{const g=e.target.closest&&e.target.closest('[data-dm-lgrip]');if(g){DM.drag={t:'lista',id:g.dataset.dmLgrip};const el=g.closest('.dm-list');el.classList.add('arrastando');try{e.dataTransfer.setDragImage(el,20,20);e.dataTransfer.setData('text/plain',DM.drag.id);e.dataTransfer.effectAllowed='move'}catch(x){}return}
const c=e.target.closest&&e.target.closest('[data-dm-card]');if(!c)return;DM.drag={t:'cartao',id:c.dataset.dmCard};e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',DM.drag.id)}catch(x){}setTimeout(()=>c.classList.add('arrastando'),0)});
document.addEventListener('dragend',()=>{DM.drag=null;dmInd.remove();document.querySelectorAll('.arrastando,.sobre').forEach(x=>x.classList.remove('arrastando','sobre'))});
document.addEventListener('dragover',e=>{if(!DM.drag||!e.target.closest)return;
if(DM.drag.t==='cartao'){const l=e.target.closest('[data-dm-list]');if(!l)return;const cont=l.querySelector('[data-dm-cards]');if(!cont)return;e.preventDefault();document.querySelectorAll('.dm-list.sobre').forEach(x=>{if(x!==l)x.classList.remove('sobre')});l.classList.add('sobre');const{idx,itens}=dmAcharIdx(cont,'[data-dm-card]',e,false);if(itens[idx])cont.insertBefore(dmInd,itens[idx]);else cont.appendChild(dmInd)}
else{const lists=e.target.closest('[data-dm-lists]');if(!lists)return;e.preventDefault();const{idx,itens}=dmAcharIdx(lists,'.dm-list[data-dm-list]',e,true);if(itens[idx])lists.insertBefore(dmInd,itens[idx]);else{const add=lists.querySelector('.dm-addl,.dm-nl');add?lists.insertBefore(dmInd,add):lists.appendChild(dmInd)}}});
document.addEventListener('drop',e=>{if(!DM.drag||!e.target.closest)return;const d=DM.drag;
if(d.t==='cartao'){const l=e.target.closest('[data-dm-list]');if(!l)return;e.preventDefault();const cont=l.querySelector('[data-dm-cards]');const{idx,itens}=dmAcharIdx(cont,'[data-dm-card]',e,false);
const antes=itens.slice(0,idx).map(x=>x.dataset.dmCard);const reais=DM.c.filter(c=>c.lista_id===l.dataset.dmList&&!c.arquivada&&c.id!==d.id).sort((a,b)=>a.posicao-b.posicao);
let i=0;if(antes.length){const ultimo=antes[antes.length-1];i=reais.findIndex(c=>c.id===ultimo)+1}
DM.drag=null;dmInd.remove();moverCartao(d.id,l.dataset.dmList,i)}
else{const lists=e.target.closest('[data-dm-lists]');if(!lists)return;e.preventDefault();const{idx,itens}=dmAcharIdx(lists,'.dm-list[data-dm-list]',e,true);const qd=quadroAtual();const reais=listasDe(qd.id).filter(x=>x.id!==d.id);const antes=itens.slice(0,idx).map(x=>x.dataset.dmList);let i=0;if(antes.length)i=reais.findIndex(x=>x.id===antes[antes.length-1])+1;DM.drag=null;dmInd.remove();moverLista(d.id,i)}});

/* ================= v9: Mapa de lojas (Brasil por estado) ================= */
const BR={"w":580,"h":588,"ufs":{"AC":{"n":"Acre","d":"M8.7 189.0L22.6 195.4L56.2 203.1L80.3 216.0L111.1 230.0L104.9 235.1L99.7 236.6L95.3 241.6L90.2 241.0L87.5 245.3L83.0 247.6L80.5 248.1L79.8 246.0L70.1 244.9L62.6 244.8L57.1 247.0L53.8 245.0L52.5 246.0L52.5 228.3L53.7 227.5L52.8 224.4L54.4 222.4L43.8 230.5L29.6 231.0L30.1 228.0L28.3 227.2L27.0 223.4L14.5 222.2L17.5 219.2L18.5 215.8L13.3 210.2L13.5 208.1L9.7 206.2L8.4 201.3L6.3 199.6L7.6 197.6L3.1 194.3L3.5 191.2L7.3 190.6L5.8 187.7Z","x":54.9,"y":220.6},"AL":{"n":"Alagoas","d":"M568.3 213.4L572.6 214.3L572.5 215.7L554.7 238.5L552.2 237.2L551.3 234.9L547.1 233.1L545.9 230.7L534.3 225.6L527.7 220.9L534.7 213.9L535.6 215.9L538.6 215.5L546.5 221.7L547.7 220.0L551.6 221.1L557.2 218.6L556.6 217.5L559.5 214.7Z","x":551.2,"y":223.8},"AM":{"n":"Amazonas","d":"M100.9 50.5L104.2 55.0L104.4 63.5L107.7 62.5L115.6 69.7L119.0 69.6L122.1 67.0L126.4 65.9L127.7 67.8L126.3 70.2L127.1 71.3L130.2 67.0L132.3 67.1L133.5 63.6L134.7 64.3L137.8 61.3L138.7 62.6L143.8 58.1L144.7 60.5L148.3 56.7L149.7 51.3L154.5 50.7L158.9 47.8L162.3 48.4L164.0 50.8L168.6 51.9L167.2 57.1L169.7 59.5L172.5 66.3L171.2 73.4L176.2 86.0L174.7 90.7L171.5 92.4L178.4 97.8L180.5 101.9L184.4 102.5L186.7 104.7L184.6 101.9L185.1 95.1L186.9 91.0L190.5 88.5L194.8 89.3L198.6 94.4L203.8 91.9L202.5 88.6L207.8 77.0L224.6 77.0L224.9 86.1L227.0 87.5L227.4 91.2L231.3 94.2L233.0 98.1L235.3 99.4L237.4 97.6L238.3 102.0L246.6 106.8L250.0 106.8L251.8 109.7L256.3 111.3L255.8 113.5L257.1 114.2L265.6 111.4L260.2 117.3L261.1 117.8L233.8 178.0L230.7 181.5L235.7 191.3L234.7 195.3L232.1 198.6L233.5 202.9L231.6 208.4L231.3 211.5L232.9 211.8L231.9 212.7L185.1 213.0L183.2 211.3L179.2 214.2L177.2 213.0L176.2 209.9L174.1 210.1L173.6 206.8L171.3 206.7L166.6 200.8L155.2 200.5L153.0 205.8L150.5 206.0L150.8 209.6L147.7 211.8L147.5 215.4L137.3 215.9L133.6 222.5L132.3 222.4L131.4 219.9L128.4 220.7L128.6 223.0L126.2 222.2L123.4 224.8L120.8 222.2L114.3 222.1L113.0 225.5L108.5 228.2L80.3 216.0L56.2 203.1L22.6 195.4L5.8 187.7L8.1 182.4L15.6 178.5L14.1 171.5L18.2 165.8L20.3 157.6L34.0 148.7L47.8 146.8L49.8 143.7L52.0 142.9L52.5 143.9L56.8 143.2L58.7 146.5L60.0 145.0L61.0 146.3L62.2 145.5L70.5 98.0L67.1 92.2L67.3 88.6L60.8 83.8L61.0 72.6L67.4 71.6L69.2 70.0L71.0 71.8L74.6 71.2L72.4 65.0L63.9 64.7L63.9 55.2L68.2 54.1L70.5 55.1L88.7 55.0L87.1 53.6L87.9 51.6L91.8 53.5L99.7 47.3Z","x":139.4,"y":143.7},"AP":{"n":"Amapá","d":"M337.7 20.9L339.3 22.6L340.2 35.3L344.8 48.9L348.5 48.0L351.6 53.9L356.2 55.4L356.6 63.1L353.7 70.5L349.1 71.6L345.3 78.2L337.2 82.8L330.4 92.8L330.1 97.0L328.5 98.4L325.9 97.8L324.7 99.5L319.5 96.8L319.8 94.2L317.8 93.8L318.1 89.8L316.3 89.8L315.6 85.5L312.0 83.1L308.5 75.3L309.5 70.7L305.0 67.1L304.8 62.4L303.2 62.8L303.2 60.9L301.5 61.0L301.5 59.9L295.1 58.7L291.8 54.9L285.5 54.4L285.2 48.0L283.5 44.6L286.3 44.3L286.7 46.1L290.0 47.8L296.8 47.5L299.8 45.3L303.1 47.1L306.1 45.7L307.7 47.0L307.1 48.5L311.9 48.5L317.6 43.2L320.8 33.4L330.9 20.3L332.3 14.6L336.7 18.1Z","x":326.3,"y":59.4},"BA":{"n":"Bahia","d":"M512.2 209.4L513.0 211.6L519.4 212.9L521.3 215.6L523.0 213.3L524.0 216.0L526.8 216.3L528.2 222.3L531.2 223.5L531.2 229.7L533.6 231.0L535.0 236.0L533.2 237.4L533.9 241.4L531.1 242.5L528.0 241.6L527.8 244.7L531.5 248.9L531.5 251.9L533.9 253.7L538.2 254.2L540.8 252.7L530.4 270.5L526.0 275.3L524.0 276.2L522.1 275.0L517.0 280.2L518.1 285.6L516.5 287.2L517.5 290.1L515.5 301.6L518.6 318.9L513.3 338.5L514.5 346.3L508.1 352.3L506.6 356.2L498.5 350.7L498.5 347.0L492.6 342.1L494.6 334.3L497.7 334.5L498.0 333.1L496.7 332.8L497.8 329.6L499.5 329.7L503.9 322.7L498.4 318.0L493.5 318.0L489.8 315.7L485.0 317.6L482.3 317.2L481.9 313.5L475.4 307.5L471.1 308.8L455.2 300.8L450.0 303.2L444.8 300.8L446.3 296.1L440.0 294.5L434.8 296.1L427.2 302.2L412.6 310.0L412.0 308.9L414.3 305.5L413.0 303.5L413.5 297.3L415.1 296.3L409.9 292.5L409.9 286.3L411.4 284.9L410.2 282.4L413.2 280.2L409.1 280.5L409.0 277.5L412.1 274.8L409.3 275.2L409.7 269.8L411.5 268.2L410.0 268.4L408.6 266.1L407.9 261.6L411.2 259.5L408.3 259.0L409.1 255.5L412.5 255.5L406.7 253.7L404.7 250.3L409.6 244.6L410.7 240.7L416.3 237.5L418.2 234.9L417.8 233.3L419.6 232.6L422.6 237.7L422.0 240.3L424.8 243.3L429.4 244.9L434.6 240.4L438.2 239.2L441.1 240.5L448.1 231.1L448.2 228.6L446.3 227.4L445.3 224.2L450.7 220.0L453.7 222.4L458.2 222.1L461.2 225.2L468.9 220.3L474.8 219.6L476.5 216.2L479.1 215.4L481.5 211.6L485.5 211.6L492.0 218.4L490.4 222.8L492.7 223.2L496.9 221.3L498.1 216.9L502.4 216.7L503.3 213.5L506.6 212.8L506.3 210.9Z","x":476.5,"y":268.2},"CE":{"n":"Ceará","d":"M501.5 123.6L512.8 129.3L521.4 136.1L524.2 136.6L530.9 144.7L542.1 153.5L536.4 154.9L528.7 170.2L526.7 172.3L524.6 172.3L522.7 175.2L522.3 176.8L523.5 177.1L521.3 181.5L522.1 182.7L519.9 185.9L523.3 190.4L521.5 194.5L517.0 198.7L515.1 198.9L514.5 196.8L512.0 196.0L511.8 194.1L506.7 190.7L498.2 192.5L493.7 191.9L496.4 183.0L491.1 180.8L488.5 171.6L488.2 158.7L483.5 154.0L485.8 143.5L485.4 141.6L483.4 141.5L483.6 136.7L482.1 136.2L482.7 133.4L480.9 131.5L483.4 127.3L482.4 124.8L494.5 122.8Z","x":507.4,"y":157.4},"ES":{"n":"Espírito Santo","d":"M491.2 393.6L487.7 400.5L476.6 397.8L476.7 394.1L474.2 392.4L475.4 388.2L474.5 386.6L476.0 384.1L481.5 383.8L482.6 380.2L484.4 379.3L484.7 376.1L487.9 373.1L488.5 370.6L486.2 366.8L486.9 365.6L483.6 363.8L488.3 363.2L486.3 360.4L486.8 357.9L484.5 357.6L484.8 355.6L486.3 353.5L490.5 353.3L488.8 350.6L491.5 351.3L494.1 349.4L506.7 356.0L505.5 363.6L506.4 370.6L504.6 375.7L499.7 380.2L495.6 390.5Z","x":491.9,"y":374.8},"GO":{"n":"Goiás","d":"M352.8 267.2L350.8 273.6L364.3 280.1L364.8 277.0L368.0 272.8L370.1 275.4L372.0 273.1L375.6 276.9L375.8 280.8L377.0 277.9L377.9 280.4L381.9 278.2L382.0 280.6L383.5 279.5L387.0 280.7L389.1 283.0L389.8 277.6L392.8 280.3L402.7 275.5L407.1 275.6L407.6 273.3L408.4 275.9L412.1 274.8L409.0 277.5L409.7 281.2L413.2 280.2L410.2 282.4L411.4 284.9L409.9 286.3L409.9 292.5L415.1 296.3L413.5 297.3L412.5 305.0L409.6 304.9L406.4 301.6L405.5 302.8L406.4 306.8L400.2 306.9L400.0 309.4L401.5 310.8L399.8 314.3L401.2 315.3L401.8 319.3L394.4 321.5L394.5 314.9L393.0 313.5L381.5 313.5L380.3 321.8L394.6 321.9L392.4 328.5L395.4 331.0L397.2 335.7L391.2 342.8L395.2 345.1L393.6 348.4L394.9 351.9L385.1 358.5L380.6 356.0L372.4 356.7L370.7 355.6L366.7 357.2L364.2 360.6L361.9 358.4L358.2 360.6L354.8 360.0L350.5 361.5L347.2 367.5L343.1 370.3L342.7 373.5L339.1 370.6L320.8 363.4L319.1 361.4L312.3 360.6L311.6 359.1L314.6 356.2L309.6 355.6L309.0 352.2L310.0 350.8L307.4 344.0L310.9 333.9L316.5 329.0L315.7 325.6L320.9 322.0L322.0 319.4L327.5 318.4L332.5 307.0L335.4 305.6L336.8 306.5L339.1 304.8L340.8 295.4L342.8 292.3L342.3 287.0L346.2 280.7L348.1 271.6Z","x":360.6,"y":321.6},"MA":{"n":"Maranhão","d":"M398.6 215.8L401.9 207.0L405.8 205.8L406.9 202.0L404.9 199.4L398.5 201.8L391.7 192.5L390.4 192.6L391.8 190.4L389.6 190.5L388.1 189.0L391.3 185.6L393.5 175.1L391.8 163.9L386.7 161.6L386.1 159.9L379.1 158.5L373.3 161.2L387.5 149.8L390.1 149.3L394.4 141.7L397.8 138.8L398.5 134.4L403.8 127.4L403.8 124.2L405.3 123.6L404.0 121.4L407.7 118.9L407.4 114.6L409.6 113.3L410.7 108.5L409.0 107.5L411.5 106.1L411.5 99.4L414.3 96.7L414.5 99.6L416.0 96.7L415.8 100.3L416.5 98.5L416.8 100.2L418.5 98.1L417.9 102.1L419.9 99.9L420.8 102.2L422.4 100.3L421.9 104.1L423.8 100.8L423.3 107.0L423.9 105.0L426.2 103.0L426.5 103.9L426.9 101.4L427.3 103.8L431.1 102.3L429.9 105.2L431.1 104.6L431.4 105.9L432.9 104.3L433.7 105.4L431.6 106.1L431.5 107.2L432.9 107.1L431.2 108.2L434.4 107.2L433.7 108.9L435.3 108.6L434.3 109.5L435.9 110.2L435.8 113.1L437.3 114.2L437.1 117.2L438.3 118.5L442.8 117.0L441.6 118.0L443.7 118.2L443.4 119.6L448.8 114.3L450.6 116.6L455.1 116.6L465.4 121.7L475.0 121.8L475.4 125.5L473.3 128.8L470.8 129.9L469.5 132.5L465.1 132.7L457.9 144.5L460.0 148.2L458.5 152.9L460.7 158.7L460.3 161.2L456.3 165.5L456.7 171.8L460.3 176.1L459.0 181.0L451.6 183.7L447.3 181.5L442.6 182.4L438.6 187.8L434.8 189.4L433.0 191.9L431.1 191.4L421.7 196.1L417.2 210.1L413.8 214.9L416.9 223.2L414.5 234.9L413.3 233.6L408.4 233.5L406.5 228.4L404.3 226.9L405.5 223.3L402.6 222.1L400.2 217.0L398.1 217.0Z","x":424.3,"y":157.0},"MG":{"n":"Minas Gerais","d":"M440.0 294.7L446.3 296.1L444.8 300.8L450.0 303.2L455.2 300.8L471.1 308.8L475.4 307.5L481.9 313.5L482.3 317.2L491.4 316.0L493.5 318.0L498.4 318.0L503.0 321.0L503.0 325.3L499.5 329.7L497.8 329.6L496.7 332.8L498.0 333.1L497.7 334.5L494.6 334.3L492.6 342.1L499.2 348.8L498.5 350.7L494.1 349.4L491.5 351.3L488.8 350.6L490.5 353.3L486.3 353.5L484.8 355.6L484.5 357.6L486.8 357.9L486.3 360.4L488.3 363.2L483.6 363.8L486.9 365.6L487.9 372.9L484.7 376.1L484.4 379.3L482.6 380.2L481.5 383.8L476.0 384.1L474.7 385.9L475.3 390.7L472.8 395.0L470.2 395.6L471.3 396.5L467.0 405.3L468.5 406.7L456.7 412.4L454.2 411.1L446.5 411.9L422.6 420.8L417.9 419.7L418.3 420.8L416.4 421.8L418.0 423.2L416.8 423.9L408.7 424.6L408.8 422.4L406.8 421.5L408.0 420.9L407.8 419.1L403.2 415.6L405.0 413.0L403.2 412.1L404.8 411.1L403.6 408.5L406.3 403.0L404.0 401.4L398.9 402.3L395.6 394.3L397.7 390.7L394.8 387.7L395.3 383.5L392.2 380.5L389.8 381.7L386.5 380.9L386.0 382.9L384.8 381.5L382.8 383.2L380.9 381.4L380.8 383.1L372.3 383.4L371.2 387.6L369.9 383.5L366.6 385.5L365.2 382.5L366.1 380.6L361.7 379.6L356.7 380.1L348.2 377.7L340.4 382.3L339.9 376.3L350.5 361.5L354.8 360.0L358.2 360.6L361.9 358.4L364.2 360.6L366.7 357.2L370.7 355.6L372.4 356.7L380.6 356.0L385.1 358.5L394.9 351.9L393.6 348.4L395.2 345.1L391.8 343.9L391.2 341.8L397.2 335.7L395.4 331.0L392.4 328.0L394.7 321.2L401.8 319.3L401.2 315.3L399.8 314.3L401.5 310.8L400.0 309.4L400.2 306.9L406.4 306.8L405.5 302.8L406.4 301.6L409.6 304.9L413.7 304.5L412.6 310.0L427.2 302.2L434.8 296.1Z","x":433.2,"y":357.9},"MS":{"n":"Mato Grosso do Sul","d":"M298.2 349.8L300.9 351.2L310.0 351.6L309.0 352.2L310.0 356.1L314.6 356.2L311.6 359.1L312.3 360.6L317.9 360.9L325.5 365.7L339.6 370.9L341.5 374.4L339.7 376.9L340.4 382.4L339.4 384.7L335.4 386.3L331.8 390.5L331.3 395.0L327.6 398.0L327.7 401.3L324.6 403.7L324.6 406.7L319.7 413.1L302.1 425.3L300.3 430.8L296.6 432.9L294.5 440.7L292.2 442.0L286.5 438.2L282.6 440.5L276.6 440.9L273.8 435.4L274.0 428.9L272.0 423.8L272.7 420.8L269.3 415.3L264.0 415.1L261.3 412.1L254.7 415.5L246.9 414.5L243.4 412.4L237.8 412.4L240.3 395.1L238.8 394.5L239.8 393.4L238.3 392.8L239.7 392.1L237.9 391.5L237.7 387.5L235.2 383.6L239.8 380.5L235.8 377.4L240.9 366.5L242.2 366.2L241.1 364.5L244.2 354.6L245.7 354.5L243.9 353.0L240.7 344.4L241.9 344.2L242.3 346.7L245.7 349.5L251.7 346.9L256.3 340.6L260.5 341.0L265.4 338.5L279.8 345.8L287.9 343.0L291.9 345.9L295.3 345.2L300.7 339.4L300.7 345.9L298.0 347.2L297.0 349.2Z","x":284.0,"y":385.9},"MT":{"n":"Mato Grosso","d":"M203.1 280.5L207.1 274.5L207.3 270.2L211.7 266.1L209.9 264.7L208.6 259.7L206.8 258.6L206.7 254.9L209.5 252.0L208.7 247.8L203.2 247.6L201.6 245.8L185.6 245.8L186.9 237.3L184.9 233.3L186.2 228.9L185.3 226.8L186.7 225.4L184.4 220.0L186.0 219.7L186.8 214.8L185.1 213.0L231.6 212.9L232.9 211.8L231.3 211.5L233.5 202.9L232.1 198.6L234.7 195.3L235.7 191.2L242.9 204.2L242.3 207.2L243.7 212.3L249.5 214.9L251.5 218.8L255.0 219.7L255.9 222.1L351.8 228.6L346.2 240.9L346.1 247.0L344.2 252.5L345.4 255.0L344.5 257.1L346.0 267.4L344.7 270.1L347.7 274.3L346.1 276.9L346.2 280.7L342.3 287.0L342.8 292.3L340.8 295.4L339.1 304.8L336.8 306.5L335.4 305.6L332.5 307.0L327.5 318.4L322.0 319.4L320.9 322.0L315.7 325.6L316.4 329.3L310.9 333.9L307.9 340.5L307.4 346.4L310.0 351.6L297.1 349.8L298.5 346.5L300.7 345.9L300.7 339.4L295.1 345.3L291.5 345.9L287.9 343.0L279.8 345.8L265.4 338.5L260.5 341.0L256.3 340.6L251.7 346.9L245.7 349.5L242.3 346.7L241.7 343.9L239.4 342.7L237.1 343.4L231.9 338.8L230.8 331.5L233.0 325.0L205.8 325.0L204.9 313.1L200.1 307.6L204.8 307.4L204.4 300.3L201.2 293.8L202.7 290.8L201.5 287.9L197.8 286.2L202.7 282.8Z","x":268.4,"y":275.3},"PA":{"n":"Pará","d":"M399.8 92.0L399.7 93.9L401.4 92.0L401.3 94.0L402.2 94.5L402.5 93.3L402.8 94.8L404.4 92.8L403.9 95.6L405.7 94.6L405.9 95.7L407.5 93.9L406.4 95.6L407.5 97.0L408.0 95.8L409.3 97.3L411.0 94.4L409.8 98.6L411.2 95.9L411.2 98.3L412.7 96.3L411.5 106.1L409.0 107.5L410.7 108.5L409.6 113.3L407.4 114.6L407.7 118.9L404.0 121.4L405.3 123.6L403.8 124.2L403.8 127.4L398.5 134.4L397.8 138.8L394.4 141.7L390.6 148.8L387.5 149.8L373.3 161.2L378.8 161.9L382.4 165.0L380.1 167.3L381.0 170.2L378.1 173.7L378.8 176.7L377.1 176.3L375.4 177.8L374.7 180.9L366.7 184.9L367.0 189.5L364.1 194.1L367.5 198.0L366.6 203.9L361.1 213.6L358.8 214.6L354.5 220.3L351.8 228.6L256.0 222.1L255.0 219.7L251.5 218.8L249.5 214.9L243.7 212.3L242.3 207.2L242.9 204.2L234.6 188.0L231.3 184.6L230.7 181.5L233.8 178.0L261.1 117.8L260.2 117.3L265.6 111.4L257.1 114.2L255.8 113.5L256.3 111.3L251.8 109.7L250.0 106.8L246.6 106.8L238.3 102.0L237.4 97.6L235.3 99.4L231.4 96.4L231.3 94.2L227.4 91.2L227.1 87.6L224.9 86.1L224.6 62.6L225.6 63.4L227.3 61.6L230.4 62.0L230.2 59.1L232.0 58.9L233.0 57.0L237.6 58.4L237.8 56.1L244.5 55.5L247.9 51.0L249.0 51.9L251.1 50.6L255.4 53.2L260.4 51.7L267.7 53.3L268.5 50.4L265.0 47.0L267.4 43.1L271.2 45.0L276.1 44.7L277.0 43.3L282.4 42.2L285.2 48.0L285.5 54.4L291.8 54.9L295.1 58.7L301.5 59.9L301.5 61.0L303.2 60.9L303.2 62.8L304.8 62.4L305.0 67.1L309.5 70.7L308.5 75.3L312.0 83.1L315.6 85.5L316.3 89.8L318.1 89.8L317.8 93.8L319.8 94.2L319.5 96.8L324.0 98.2L324.3 99.4L330.1 97.0L330.4 92.8L337.2 82.8L345.3 78.2L348.7 72.0L352.8 70.4L354.5 72.4L354.2 75.9L359.8 75.5L363.9 80.8L370.8 84.4L378.4 84.9L377.5 88.5L384.6 91.6L385.9 89.3L386.8 91.2L387.1 89.4L387.8 90.6L388.8 89.0L389.9 91.5L391.1 90.1L391.9 92.5L392.6 89.8L396.7 91.0L396.6 92.6L397.8 90.9L398.2 93.1Z","x":310.0,"y":140.7},"PB":{"n":"Paraíba","d":"M542.5 171.5L543.5 173.3L540.3 176.2L538.7 181.6L541.6 181.4L542.4 183.4L548.2 182.0L549.9 185.7L553.0 183.2L552.8 180.0L554.1 180.4L552.7 177.7L554.7 175.4L556.4 175.6L556.8 177.6L559.3 177.1L560.8 178.3L565.5 177.7L572.7 179.4L575.6 178.3L578.2 188.3L577.7 194.2L575.7 194.1L574.0 191.9L568.1 192.7L567.3 195.8L560.5 198.2L554.3 198.2L553.9 199.7L551.5 200.2L551.3 202.7L545.9 205.5L543.4 203.5L543.0 200.4L540.6 200.6L543.6 197.7L543.3 194.7L546.0 193.2L542.4 190.1L538.5 191.5L535.0 195.9L530.0 198.5L526.9 198.4L525.9 196.2L522.4 197.3L520.6 195.1L523.3 190.4L519.9 185.9L522.1 182.7L521.3 181.5L523.5 177.1L522.3 176.8L524.4 175.9L524.0 177.0L529.4 178.8L534.7 175.4L534.8 173.9Z","x":548.4,"y":187.9},"PE":{"n":"Pernambuco","d":"M543.2 190.6L546.0 193.2L543.3 194.7L543.6 197.7L540.6 200.6L543.0 200.4L543.4 203.5L545.9 205.5L551.3 202.7L551.5 200.2L553.9 199.7L554.3 198.2L560.5 198.2L567.3 195.8L568.1 192.7L574.0 191.9L577.5 194.1L577.5 201.1L572.9 214.7L568.3 213.2L564.2 214.8L562.0 213.8L558.6 215.3L556.6 217.5L557.2 218.6L551.6 221.1L547.7 220.0L546.5 221.7L538.6 215.5L535.6 215.9L534.7 213.9L527.7 220.9L526.8 216.3L524.0 216.0L524.1 213.7L522.8 213.5L521.7 215.8L519.4 212.9L513.2 211.7L510.8 209.0L506.3 210.9L506.3 213.0L503.3 213.5L502.4 216.7L498.1 216.9L496.9 221.3L492.7 223.2L490.4 222.8L492.0 218.4L489.8 217.2L488.3 213.5L486.8 213.6L485.5 211.6L481.9 211.6L493.1 203.1L493.8 198.5L491.9 197.4L491.3 193.1L493.7 191.9L498.2 192.5L506.7 190.7L511.8 194.1L512.0 196.0L514.5 196.8L515.1 198.9L520.6 195.3L522.4 197.3L525.9 196.2L526.9 198.4L530.0 198.5L535.0 195.9L538.5 191.5Z","x":531.1,"y":205.9},"PI":{"n":"Piauí","d":"M476.3 123.1L483.4 126.1L480.9 131.5L482.7 133.4L482.1 136.2L483.6 136.7L483.4 141.5L485.4 141.6L485.8 143.5L483.5 154.0L488.2 158.7L488.5 171.6L491.1 180.8L496.4 183.0L493.7 191.9L491.3 193.1L491.9 197.4L493.8 198.5L493.1 203.1L481.5 211.6L479.1 215.4L476.5 216.2L474.8 219.6L468.9 220.3L461.2 225.2L458.2 222.1L453.7 222.4L450.7 220.0L445.3 224.2L446.3 227.4L448.2 228.6L448.1 231.1L441.2 240.5L438.2 239.2L434.6 240.4L429.4 244.9L424.8 243.3L422.0 240.3L422.6 237.7L419.9 232.8L416.8 235.0L414.4 234.3L416.9 223.2L413.8 214.9L417.2 210.1L421.2 197.2L423.4 194.7L431.1 191.4L433.0 191.9L434.8 189.4L438.6 187.8L442.3 182.5L447.3 181.5L451.6 183.7L459.0 181.0L460.3 176.1L456.7 171.8L456.3 165.5L460.3 161.2L460.7 158.7L458.5 152.9L460.0 148.2L457.9 144.5L465.1 132.7L469.5 132.5L475.0 126.4L474.7 122.6Z","x":458.2,"y":191.7},"PR":{"n":"Paraná","d":"M324.8 419.0L332.2 421.5L336.5 421.0L342.0 422.9L344.2 425.4L355.3 424.5L356.4 426.8L359.1 427.6L361.4 432.4L360.8 438.8L366.8 446.2L365.3 451.1L375.9 451.1L377.1 452.1L376.3 457.3L380.7 455.7L381.7 459.0L384.1 459.5L378.0 465.8L375.7 470.6L367.2 471.0L361.6 474.6L355.9 471.1L351.4 471.4L350.3 473.0L346.7 471.0L344.5 474.7L339.2 474.4L336.8 475.9L337.0 480.2L334.4 481.8L332.9 479.7L327.6 480.0L323.0 477.7L314.9 476.1L309.7 476.9L306.9 474.7L303.0 475.4L298.8 470.6L298.0 465.3L294.9 465.3L294.9 463.4L290.1 466.4L287.7 464.9L292.6 446.4L291.4 442.9L294.9 440.2L296.6 432.9L300.3 430.8L302.1 425.3L311.5 419.6L322.5 421.1Z","x":331.4,"y":450.5},"RJ":{"n":"Rio de Janeiro","d":"M435.6 430.4L432.5 431.5L430.3 429.7L431.3 426.0L439.1 423.4L440.7 421.2L437.5 419.6L433.8 420.1L431.5 416.8L446.5 411.9L454.2 411.1L456.7 412.4L468.5 406.7L467.0 405.3L471.3 396.5L470.2 395.6L472.8 395.0L474.3 392.5L476.7 394.1L476.6 397.8L487.7 400.5L486.0 403.7L487.3 411.0L477.0 415.5L473.0 419.0L472.7 421.8L474.4 422.3L472.0 424.6L472.3 426.0L457.0 425.7L455.8 425.1L457.4 422.1L456.5 421.2L453.5 423.0L455.1 425.8L449.7 427.1L447.3 426.8L449.3 426.6L445.5 424.5L440.3 426.8L437.1 425.1L436.8 426.3L433.0 427.2L432.7 429.5L433.7 428.8L433.5 430.4L434.9 429.4ZM439.7 427.3L441.7 428.6L438.0 429.4Z","x":462.6,"y":414.1},"RN":{"n":"Rio Grande do Norte","d":"M543.6 155.0L546.4 154.8L550.4 157.4L560.9 156.6L568.0 158.4L571.3 163.2L575.6 178.3L572.7 179.4L565.5 177.7L560.8 178.3L559.3 177.1L556.8 177.6L556.4 175.6L554.7 175.4L552.7 177.7L554.1 180.4L552.8 180.0L553.0 183.2L549.9 185.7L548.2 182.0L542.4 183.4L541.6 181.4L538.7 181.6L538.7 179.3L543.4 173.5L543.3 171.7L534.8 173.9L534.7 175.4L529.4 178.8L522.7 176.2L524.6 172.3L527.1 172.0L529.3 169.3L536.4 154.9L542.1 153.5Z","x":550.7,"y":168.6},"RO":{"n":"Rondônia","d":"M113.6 229.1L108.5 228.2L113.0 225.5L114.3 222.1L120.8 222.2L123.4 224.8L126.2 222.2L128.6 223.0L128.4 220.7L131.4 219.9L132.3 222.4L133.6 222.5L137.3 215.9L147.6 215.3L147.6 212.1L150.8 209.6L150.5 206.0L153.0 205.8L155.2 200.5L166.3 200.6L171.3 206.7L173.6 206.8L174.0 210.0L176.2 209.9L177.2 213.0L180.4 214.1L183.2 211.3L186.8 214.8L186.0 219.7L184.4 220.0L186.7 225.4L185.3 226.8L186.2 228.9L184.9 233.3L186.9 237.3L185.6 245.8L201.6 245.8L203.2 247.6L208.5 247.7L209.5 252.0L206.7 254.9L206.8 258.6L208.6 259.7L209.9 264.7L211.7 266.1L207.3 270.2L207.2 274.2L204.2 277.2L202.7 282.8L198.0 286.4L193.5 283.3L181.3 284.2L176.5 277.7L173.3 278.0L169.5 275.5L167.6 276.1L162.0 270.2L160.0 271.2L152.8 267.4L150.3 269.0L145.4 268.5L142.3 266.4L142.2 264.4L139.2 263.6L139.3 262.3L138.5 263.3L137.4 261.2L134.5 260.9L133.7 256.7L131.2 256.6L131.9 254.0L130.5 253.5L129.7 249.8L131.3 245.8L128.7 238.2L130.8 234.3L130.8 228.6L129.5 226.5L128.5 226.0L126.8 228.6L123.6 227.0Z","x":166.6,"y":244.7},"RR":{"n":"Roraima","d":"M209.6 33.8L208.5 40.7L209.9 45.5L212.4 46.8L212.0 53.1L213.3 52.9L212.9 54.6L215.1 55.2L219.3 60.2L224.7 62.1L224.6 77.0L207.8 77.0L202.5 88.6L203.9 91.7L200.6 94.1L197.3 93.9L194.8 89.3L192.4 88.5L187.4 90.5L185.8 92.3L184.5 100.5L186.6 104.7L184.4 102.5L180.5 101.9L178.4 97.8L171.5 92.4L174.7 90.7L176.2 86.0L171.2 73.4L172.1 64.7L167.2 57.1L168.6 51.9L159.1 48.0L158.4 44.5L153.9 45.3L148.8 43.5L149.8 39.4L146.2 34.3L146.9 27.6L142.5 24.1L137.6 17.1L141.4 19.5L147.3 19.1L150.2 23.0L151.7 21.8L154.3 22.4L154.3 20.7L157.0 23.4L158.0 21.3L161.3 21.7L161.0 23.5L164.9 26.9L166.8 24.9L168.2 25.7L168.0 20.5L170.8 20.7L172.6 18.2L176.9 19.9L179.2 18.3L180.0 19.4L182.3 17.3L185.5 17.2L186.1 14.9L189.4 14.1L189.0 13.0L193.7 13.2L195.1 10.3L199.7 7.1L197.7 2.7L202.0 3.3L205.3 1.9L208.5 6.2L206.0 13.4L213.1 15.4L212.4 18.3L215.4 21.8L210.3 27.3L211.2 30.7Z","x":187.9,"y":49.8},"RS":{"n":"Rio Grande do Sul","d":"M325.1 554.6L324.1 554.3L324.7 556.1L322.0 558.7L324.7 561.4L324.3 563.4L321.2 566.4L316.5 577.7L304.9 587.2L303.2 585.2L304.5 584.5L304.7 578.3L306.4 576.8L307.3 577.5L309.2 572.9L311.3 572.0L312.6 574.4L314.7 573.9L317.1 568.9L315.6 565.8L316.6 563.1L314.1 565.1L315.1 566.8L311.7 568.3L309.9 570.8L305.4 569.8L301.6 566.7L300.1 562.2L294.9 559.9L287.8 552.9L278.2 549.9L273.2 543.5L266.9 547.2L266.7 542.8L255.2 532.6L251.4 532.3L249.1 535.3L244.7 535.3L242.9 533.8L252.8 525.6L258.4 517.8L261.0 517.1L262.9 512.8L268.7 508.2L268.9 506.4L271.4 507.4L271.9 506.0L270.4 504.7L278.8 498.8L281.2 498.8L280.5 497.7L282.6 497.6L284.5 493.9L286.4 494.6L287.8 492.8L292.3 492.7L293.9 489.8L295.2 490.5L298.2 487.9L301.6 489.3L305.6 487.4L306.5 489.3L310.6 487.2L311.4 489.3L311.8 488.4L315.5 490.2L319.2 489.3L320.2 490.6L323.3 490.1L326.4 491.7L327.4 493.8L331.1 493.3L339.2 498.5L345.9 506.9L352.8 508.5L353.2 507.4L358.5 507.9L359.6 510.3L356.0 511.9L355.7 517.3L352.6 519.7L354.5 521.3L353.4 519.9L355.9 519.0L359.3 520.9L354.8 527.6L350.2 538.5L343.8 547.6L324.5 563.4L325.5 560.1L324.3 558.5L327.9 559.0L328.9 558.1L327.7 558.0L330.7 557.6L333.2 554.5L334.0 555.4L334.1 553.2L336.9 552.9L337.9 547.0L340.7 546.6L340.9 544.4L344.8 542.2L344.4 536.5L345.9 536.9L345.9 535.9L345.5 537.6L346.6 538.2L346.3 533.9L345.2 535.4L341.5 536.0L341.4 537.5L339.6 536.9L340.0 535.1L336.8 533.8L336.1 531.0L336.1 535.6L339.0 536.7L336.6 538.0L336.1 542.3L334.7 540.8L335.0 544.1L333.1 544.7L333.9 547.3L331.3 548.1L331.4 550.0L326.9 550.7L325.3 556.4Z","x":306.4,"y":526.5},"SC":{"n":"Santa Catarina","d":"M300.5 479.4L301.6 474.8L306.9 474.7L309.7 476.9L314.9 476.1L327.6 480.0L332.9 479.7L334.4 481.8L337.0 480.2L336.8 475.9L339.2 474.4L344.5 474.7L346.7 471.0L350.3 473.0L351.4 471.4L355.9 471.1L361.6 474.6L367.2 471.0L375.0 470.3L377.2 474.3L374.4 481.9L375.8 482.7L375.6 487.9L377.6 488.2L375.4 489.8L376.7 491.0L374.9 493.2L376.0 499.3L373.5 508.6L365.5 514.2L359.3 520.9L355.6 519.0L353.4 519.9L354.1 521.1L352.8 519.0L355.6 517.8L356.0 511.9L359.6 510.4L358.5 507.9L353.2 507.4L352.8 508.5L345.9 506.9L339.2 498.5L331.1 493.3L327.4 493.8L326.4 491.7L323.3 490.1L320.2 490.6L319.2 489.3L315.5 490.2L311.8 488.4L311.4 489.3L310.6 487.2L306.5 489.3L305.6 487.4L303.8 489.0L298.8 488.5L301.2 485.1ZM378.4 491.8L379.1 492.7L376.1 498.5L376.4 492.9Z","x":348.1,"y":489.6},"SE":{"n":"Sergipe","d":"M531.7 224.0L545.9 230.7L547.1 233.1L551.3 234.9L552.2 237.2L554.7 238.5L548.0 242.1L541.0 252.7L538.2 254.2L535.5 254.4L531.5 251.9L531.5 248.9L527.6 244.1L528.0 241.6L531.1 242.5L533.9 241.4L533.2 237.4L535.0 236.0L533.6 231.0L531.2 229.7L530.5 224.6Z","x":539.4,"y":239.8},"SP":{"n":"São Paulo","d":"M411.7 438.9L411.1 440.9L409.5 441.7L408.1 440.5L400.0 445.2L398.9 447.2L386.7 455.6L383.0 460.7L384.1 459.5L381.7 459.0L380.7 455.7L379.5 457.1L378.4 455.7L376.7 457.5L375.9 456.8L377.1 452.1L375.9 451.1L365.3 451.1L366.8 446.2L360.8 438.8L361.4 432.4L359.8 428.5L356.4 426.8L355.3 424.5L344.2 425.4L342.0 422.9L336.5 421.0L329.9 421.0L324.2 418.7L322.5 421.1L317.1 419.5L311.5 419.6L309.8 420.9L309.5 420.0L319.7 413.1L324.6 406.7L324.6 403.7L327.7 401.3L327.6 398.0L331.3 395.0L331.8 390.5L335.4 386.3L339.4 384.7L340.9 381.5L346.6 378.2L365.9 380.4L366.2 385.3L369.9 383.5L371.2 387.6L372.3 383.4L380.8 383.1L380.9 381.4L382.8 383.2L384.8 381.5L386.0 382.9L386.5 380.9L389.8 381.7L392.1 380.4L395.7 384.3L394.8 387.7L397.7 390.9L395.6 394.3L398.9 402.3L404.0 401.4L406.3 403.0L403.6 408.5L404.8 411.1L403.2 412.1L405.0 413.0L403.2 415.6L407.8 419.1L408.0 420.9L406.8 421.5L408.8 422.4L408.5 424.4L416.8 423.9L418.0 423.2L416.4 421.8L418.3 420.8L417.9 419.7L422.6 420.8L431.2 417.1L433.8 420.1L437.5 419.6L440.7 421.1L439.1 423.4L431.5 425.7L430.1 429.4L432.5 431.5L429.8 431.0L427.2 433.8L422.5 435.3L422.5 438.3L416.0 437.4ZM423.7 439.7L421.7 439.3L423.6 436.8L425.1 439.5Z","x":373.7,"y":414.9},"TO":{"n":"Tocantins","d":"M398.6 215.7L398.1 217.0L400.2 217.0L402.6 222.1L405.5 223.3L404.3 226.9L406.5 228.4L408.4 233.5L416.8 235.0L418.2 233.5L416.3 237.5L410.7 240.7L409.6 244.6L404.7 250.3L406.7 253.7L412.5 255.3L409.1 255.5L408.3 259.0L411.2 259.5L407.9 261.6L408.6 266.1L410.0 268.4L411.5 268.2L409.7 269.8L409.3 275.2L412.0 274.9L408.4 275.9L407.6 273.3L407.1 275.6L402.7 275.5L392.8 280.3L389.8 277.6L389.1 283.0L387.0 280.7L383.5 279.5L382.0 280.6L381.9 278.2L377.9 280.4L377.0 277.9L375.8 280.8L375.6 276.9L371.8 273.1L370.1 275.4L368.0 272.8L366.3 274.3L364.3 280.1L350.8 273.6L353.0 266.9L349.7 269.2L347.6 273.9L345.9 273.3L344.7 270.1L346.0 267.4L344.5 257.1L345.4 255.0L344.2 252.8L346.1 247.0L346.2 240.9L354.5 220.3L365.6 206.7L367.5 198.0L364.1 194.1L367.0 189.5L366.7 184.9L374.7 180.9L377.0 176.3L378.8 176.7L378.1 173.7L381.0 170.2L380.1 167.3L382.4 165.6L378.8 161.9L373.3 161.2L379.1 158.5L386.1 159.9L386.7 161.6L391.8 163.9L393.5 175.1L391.3 185.6L388.1 189.0L389.6 190.5L391.8 190.4L390.4 192.6L391.7 192.5L398.5 201.8L404.9 199.4L406.9 202.0L405.8 205.8L401.9 207.0L400.4 213.7Z","x":379.5,"y":233.3},"DF":{"n":"Distrito Federal","d":"M394.6 321.5L380.3 321.8L381.5 313.5L393.0 313.5L394.5 314.9L393.6 320.7Z","x":387.4,"y":317.6}}};
I3.pin='<path d="M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>';
const SITS=[['ativa','Ativa'],['implantacao','Em implantação'],['pausada','Pausada'],['encerrada','Encerrada']];
const sitNome=k=>(SITS.find(s=>s[0]===k)||[0,k])[1];
const ETAPAS=[['planejamento','Planejamento'],['aprovacao','Aprovação'],['obras','Obras'],['equipamentos','Equipamentos'],['pre_inauguracao','Pré-inauguração'],['pos_inauguracao','Pós-inauguração']];
const RISCOS=[['baixo','Baixo'],['medio','Médio'],['alto','Alto']];
const IMPSIT=[['aberto','Em aberto'],['analise','Em análise'],['ativa','Ativa'],['acompanhamento','Em acompanhamento'],['concluida','Concluída']];
const impSitNome=k=>(IMPSIT.find(s=>s[0]===k)||[0,k])[1];
const etapaNome=k=>(ETAPAS.find(s=>s[0]===k)||[0,''])[1];
const riscoNome=k=>(RISCOS.find(s=>s[0]===k)||[0,''])[1];
const LJ={l:[],carregado:false,carregando:false,uf:'',form:null,q:'',sit:''};
const LJ_KEY='po-lojas-demo';
const ljPode=()=>DEMO||podeEditar();
const ufNome=s=>BR.ufs[s]?BR.ufs[s].n:s;
const ufsOrdem=()=>Object.keys(BR.ufs).sort((a,b)=>BR.ufs[a].n.localeCompare(BR.ufs[b].n,'pt-BR'));
const bucket=n=>n<=0?0:n===1?1:n<=3?2:n<=9?3:4;
const plural=(n,u,p)=>n+' '+(n===1?u:p);

/* ---- persistência ---- */
async function carregarLJ(){if(LJ.carregando)return;LJ.carregando=true;await new Promise(r=>setTimeout(r,0));
try{if(DEMO){LJ.l=(JSON.parse(localStorage.getItem(LJ_KEY)||'null')||{l:[]}).l}
else{if(!SB||!AUTH.user){LJ.carregando=false;return}const r=await SB.from('lojas').select('*').order('nome');if(r.error)throw r.error;LJ.l=r.data}
LJ.carregado=true}catch(e){toast('Não foi possível carregar as lojas: '+(e.message||e));LJ.carregado=true}
LJ.carregando=false;render()}
async function ljPersistir(k,dado,id){if(DEMO){try{localStorage.setItem(LJ_KEY,JSON.stringify({l:LJ.l}))}catch(e){}return true}
try{let r;if(k==='ins')r=await SB.from('lojas').insert(dado);else if(k==='upd')r=await SB.from('lojas').update(dado).eq('id',id);else r=await SB.from('lojas').delete().eq('id',id);if(r.error)throw r.error;return true}
catch(e){const m=String(e.message||e);toast(/column|schema cache/i.test(m)?'O banco ainda não tem os campos de implantação. Aplique a migração 20261114120000_implantacoes.sql no Supabase.':'Não foi possível salvar: '+m);LJ.carregado=false;carregarLJ();return false}}
async function salvarLoja(d){const campos={nome:d.nome.trim(),uf:d.uf,cidade:(d.cidade||'').trim(),codigo:(d.codigo||'').trim(),situacao:d.situacao,observacao:(d.observacao||'').trim(),cliente:(d.cliente||'').trim().slice(0,80),marca:(d.marca||'').trim().slice(0,60),etapa:ETAPAS.some(x=>x[0]===d.etapa)?d.etapa:'',inauguracao:/^\d{4}-\d{2}-\d{2}$/.test(d.inauguracao||'')?d.inauguracao:null,risco:RISCOS.some(x=>x[0]===d.risco)?d.risco:'',montadora:(d.montadora||'').trim().slice(0,80),situacao_impl:IMPSIT.some(x=>x[0]===d.situacao_impl)?d.situacao_impl:'aberto',escalada:!!d.escalada};
if(campos.nome.length<2){toast('Dê um nome à loja');return false}
if(!BR.ufs[campos.uf]){toast('Escolha o estado');return false}
if(d.id){const l=LJ.l.find(x=>x.id===d.id);if(!l)return false;Object.assign(l,campos);LJ.form=null;LJ.uf=campos.uf;render();await ljPersistir('upd',campos,d.id)}
else{const l={id:uid(),...campos,criado_por:AUTH.user?.id||null,criado_em:new Date().toISOString()};LJ.l.push(l);LJ.form=null;LJ.uf=campos.uf;render();
await ljPersistir('ins',{id:l.id,...campos,criado_por:l.criado_por})}
toast('Loja salva');return true}
async function excluirLoja(id){const l=LJ.l.find(x=>x.id===id);if(!l)return;LJ.l=LJ.l.filter(x=>x.id!==id);if(typeof PD!=='undefined'&&DEMO){PD.l=PD.l.filter(p=>p.loja_id!==id);pdSalvarDemo()}render();await ljPersistir('del',null,id);toast('Loja excluída')}

/* ---- peças ---- */
const ljVisiveis=()=>{const t=LJ.q.trim().toLowerCase();return LJ.l.filter(l=>(!LJ.sit||l.situacao===LJ.sit)&&(!t||[l.nome,l.cidade,l.codigo,ufNome(l.uf),l.uf].join(' ').toLowerCase().includes(t)))};
function mapaSvg(cont){const todos=Object.keys(BR.ufs),ordem=[...todos.filter(s=>s!==LJ.uf),...todos.filter(s=>s===LJ.uf)];
const camada1=ordem.map(s=>{const u=BR.ufs[s],n=cont[s]||0,sel=s===LJ.uf;return`<g class="mp-uf mq${bucket(n)}${sel?' sel':''}" data-lj="uf" data-uf="${s}" role="button" tabindex="0" aria-pressed="${sel}" aria-label="${esc(u.n)}: ${plural(n,'loja','lojas')}"><title>${esc(u.n)} · ${plural(n,'loja','lojas')}</title><path d="${u.d}"/></g>`}).join('');
const camada2=todos.map(s=>{const u=BR.ufs[s],n=cont[s]||0;return`<text class="mp-s${bucket(n)>=3?' hi':''}" x="${u.x}" y="${u.y}">${s}</text>${n?`<g class="mp-bd"><circle cx="${u.x+11}" cy="${u.y-10}" r="8.5"/><text x="${u.x+11}" y="${u.y-10}">${n>99?'99+':n}</text></g>`:''}`}).join('');
return`<svg class="mp-svg" viewBox="0 0 ${BR.w} ${BR.h}" role="group" aria-label="Mapa do Brasil por estado. Use Tab e Enter para escolher um estado.">${camada1}<g class="mp-lb" aria-hidden="true">${camada2}</g></svg>`}
function linhaLoja(l,pode){return`<li class="mp-row"><div class="mp-rb"><b>${esc(l.nome)}</b><span class="cap3">${esc([l.cidade,l.uf].filter(Boolean).join(' · '))}${l.codigo?' · cód. '+esc(l.codigo):''}</span>${l.observacao?`<span class="cap3">${esc(l.observacao)}</span>`:''}</div><span class="mp-sit s-${esc(l.situacao)}">${esc(sitNome(l.situacao))}</span>${pode?`<span class="mp-ac"><button type="button" class="fx-tool" data-lj="editar" data-id="${esc(l.id)}" aria-label="Editar ${esc(l.nome)}">${ic('edit')}</button><button type="button" class="fx-tool" data-lj="excluir" data-id="${esc(l.id)}" aria-label="Excluir ${esc(l.nome)}">${ic('trash')}</button></span>`:''}</li>`}
function formLoja(){const f=LJ.form;return`<form class="mp-form" data-lj-form="loja" novalidate><h2>${f.id?'Editar loja':'Cadastrar loja'}</h2>
<div><label class="ia-lbl" for="lj-n">Nome da loja</label><input id="lj-n" class="ia-in" data-lj-f="nome" value="${esc(f.nome)}" placeholder="Ex.: Loja Centro" maxlength="120" autocomplete="off"></div>
<div class="mp-2"><div><label class="ia-lbl" for="lj-uf">Estado</label><select id="lj-uf" class="sel4" data-lj-f="uf"><option value="">Escolha…</option>${ufsOrdem().map(s=>`<option value="${s}" ${f.uf===s?'selected':''}>${esc(BR.ufs[s].n)} (${s})</option>`).join('')}</select></div><div><label class="ia-lbl" for="lj-c">Cidade</label><input id="lj-c" class="ia-in" data-lj-f="cidade" value="${esc(f.cidade)}" maxlength="80" autocomplete="off"></div></div>
<div class="mp-2"><div><label class="ia-lbl" for="lj-cod">Código (opcional)</label><input id="lj-cod" class="ia-in" data-lj-f="codigo" value="${esc(f.codigo)}" maxlength="40" autocomplete="off"></div><div><label class="ia-lbl" for="lj-s">Situação</label><select id="lj-s" class="sel4" data-lj-f="situacao">${SITS.map(([k,n])=>`<option value="${k}" ${f.situacao===k?'selected':''}>${n}</option>`).join('')}</select></div></div>
<div><label class="ia-lbl" for="lj-o">Observação (opcional)</label><textarea id="lj-o" class="ia-ta" rows="2" data-lj-f="observacao" maxlength="500">${esc(f.observacao)}</textarea></div>
<fieldset class="mp-impl"><legend>Implantação (opcional)</legend><p class="cap3">Escolha uma etapa para a loja aparecer na aba Implantações. Sem etapa, ela só aparece no Mapa.</p>
<div class="mp-2"><div><label class="ia-lbl" for="lj-et">Etapa</label><select id="lj-et" class="sel4" data-lj-f="etapa"><option value="">Não acompanhada</option>${ETAPAS.map(([k,n])=>`<option value="${k}" ${f.etapa===k?'selected':''}>${n}</option>`).join('')}</select></div><div><label class="ia-lbl" for="lj-in">Inauguração</label><input id="lj-in" class="ia-in" type="date" data-lj-f="inauguracao" value="${esc(f.inauguracao||'')}"></div></div>
<div class="mp-2"><div><label class="ia-lbl" for="lj-cl">Cliente</label><input id="lj-cl" class="ia-in" data-lj-f="cliente" value="${esc(f.cliente||'')}" maxlength="80" autocomplete="off" list="lj-dl-cl"></div><div><label class="ia-lbl" for="lj-ma">Marca</label><input id="lj-ma" class="ia-in" data-lj-f="marca" value="${esc(f.marca||'')}" maxlength="60" autocomplete="off" list="lj-dl-ma"></div></div>
<div class="mp-2"><div><label class="ia-lbl" for="lj-mo">Montadora</label><input id="lj-mo" class="ia-in" data-lj-f="montadora" value="${esc(f.montadora||'')}" maxlength="80" autocomplete="off" list="lj-dl-mo"></div><div><label class="ia-lbl" for="lj-ri">Risco</label><select id="lj-ri" class="sel4" data-lj-f="risco"><option value="">Sem avaliação</option>${RISCOS.map(([k,n])=>`<option value="${k}" ${f.risco===k?'selected':''}>${n}</option>`).join('')}</select></div></div>
<div class="mp-2"><div><label class="ia-lbl" for="lj-si">Situação da implantação</label><select id="lj-si" class="sel4" data-lj-f="situacao_impl">${IMPSIT.map(([k,n])=>`<option value="${k}" ${(f.situacao_impl||'aberto')===k?'selected':''}>${n}</option>`).join('')}</select></div><div class="mp-chk"><label class="gv-ok"><input type="checkbox" id="lj-es" data-lj-f="escalada" ${f.escalada?'checked':''}> Escalada (precisa de decisão da liderança)</label></div></div>
<p class="cap3">As pendências da loja (documentação, montadora, obras…) são cadastradas na aba Implantações, ao selecionar a loja.</p>
<datalist id="lj-dl-cl">${[...new Set(LJ.l.map(x=>x.cliente).filter(Boolean))].map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="lj-dl-ma">${[...new Set(LJ.l.map(x=>x.marca).filter(Boolean))].map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="lj-dl-mo">${[...new Set(LJ.l.map(x=>x.montadora).filter(Boolean))].map(x=>`<option value="${esc(x)}">`).join('')}</datalist></fieldset>
<p class="cap3">${ic('flag')} Use só dados da loja. Não coloque dados pessoais de clientes ou colaboradores.</p>
<div class="fx-acts"><button type="submit" class="btn3 pri sm">Salvar loja</button><button type="button" class="btn3 sm" data-lj="cancelar">Cancelar</button></div></form>`}
function painelLojas(cont,vis,pode){
if(LJ.form)return formLoja();
if(!LJ.l.length)return`<div class="mp-vazio">${ic('pin')}<b>Nenhuma loja cadastrada ainda</b><p class="cap3">Quando as lojas forem cadastradas, cada estado do mapa ganha cor conforme a quantidade, e você pode clicar nele para ver a lista.${DEMO?' No modo demonstração, tudo fica só neste navegador.':''}</p>${pode?`<button type="button" class="btn3 pri sm" data-lj="nova">${ic('plus')}Cadastrar a primeira loja</button>`:'<p class="cap3">Seu acesso é de leitura.</p>'}</div>`;
const busca=`<div class="mp-filt"><input id="lj-q" class="ia-in" type="search" placeholder="Buscar por nome, cidade, código ou estado" value="${esc(LJ.q)}" aria-label="Buscar lojas"><select id="lj-sit" class="sel4" aria-label="Filtrar por situação"><option value="">Todas as situações</option>${SITS.map(([k,n])=>`<option value="${k}" ${LJ.sit===k?'selected':''}>${n}</option>`).join('')}</select></div>`;
const procurando=LJ.q.trim();
if(LJ.uf&&!procurando){const l=vis.filter(x=>x.uf===LJ.uf).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
return busca+`<div class="mp-uh"><div><h2>${esc(ufNome(LJ.uf))}</h2><span class="cap3">${plural(l.length,'loja','lojas')}${LJ.sit?' · '+esc(sitNome(LJ.sit)).toLowerCase():''}</span></div><button type="button" class="btn3 sm" data-lj="limpar">Ver o Brasil todo</button></div>${pode?`<button type="button" class="btn3 pri sm" data-lj="nova">${ic('plus')}Cadastrar loja em ${LJ.uf}</button>`:''}${l.length?`<ul class="mp-lst">${l.map(x=>linhaLoja(x,pode)).join('')}</ul>`:`<p class="empty4">Nenhuma loja em ${esc(ufNome(LJ.uf))}${LJ.sit?' com esta situação':' ainda'}.</p>`}`}
if(procurando){const l=vis.slice().sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));return busca+`<p class="cap3" role="status">${plural(l.length,'resultado','resultados')} no Brasil todo</p>${l.length?`<ul class="mp-lst">${l.map(x=>linhaLoja(x,pode)).join('')}</ul>`:'<p class="empty4">Nada encontrado. Tente outra palavra.</p>'}`}
const rank=Object.keys(cont).filter(s=>cont[s]).sort((a,b)=>cont[b]-cont[a]||ufNome(a).localeCompare(ufNome(b),'pt-BR'));
return busca+`<h2 class="mp-h2">Lojas por estado</h2>${rank.length?`<ul class="mp-rank">${rank.map(s=>`<li><button type="button" data-lj="uf" data-uf="${s}"><span>${esc(ufNome(s))}</span><b class="mono3">${cont[s]}</b></button></li>`).join('')}</ul>`:'<p class="empty4">Nenhuma loja neste filtro.</p>'}<p class="cap3">Clique em um estado no mapa para ver as lojas dele.</p>`}
function lojasView(){const pode=ljPode();
const topo=hd4('Operação','Mapa de lojas','Onde estão as lojas atendidas, estado por estado. Clique em um estado para ver as lojas ou cadastrar uma nova.',pode&&LJ.carregado&&!LJ.form?`<button type="button" class="btn3 pri sm" data-lj="nova">${ic('plus')}Cadastrar loja</button>`:'');
if(!DEMO&&!AUTH.user)return topo+`<div class="ia-narrow">${contaBox()}</div>`;
if(!LJ.carregado){carregarLJ();return topo+'<p class="empty4" role="status">Carregando lojas…</p>'}
if(LJ.form)return topo+`<div class="mp-formw">${formLoja()}</div>`;
const vis=ljVisiveis(),cont={};LJ.l.filter(l=>!LJ.sit||l.situacao===LJ.sit).forEach(l=>{cont[l.uf]=(cont[l.uf]||0)+1});
const nUf=new Set(LJ.l.map(l=>l.uf)).size,por=k=>LJ.l.filter(l=>l.situacao===k).length;
const leg=[['Sem lojas',0],['1',1],['2 a 3',2],['4 a 9',3],['10 ou mais',4]];
return topo+`<div class="dm-bar"><div class="dm-stat"><span><b>${LJ.l.length}</b> ${LJ.l.length===1?'loja':'lojas'}</span><span><b>${nUf}</b> de 27 estados</span><span><b>${por('ativa')}</b> ativas</span><span><b>${por('implantacao')}</b> em implantação</span></div></div>
<div class="mp-wrap"><div><div class="mp-map">${mapaSvg(cont)}<div class="mp-leg" aria-label="Legenda do mapa"><span>Lojas por estado:</span>${leg.map(([t,b])=>`<span><i class="mp-sw mq${b}"></i>${t}</span>`).join('')}</div></div>
<details class="mp-det"><summary>Ver todos os estados em lista</summary><ul class="mp-ufs">${ufsOrdem().map(s=>`<li><button type="button" data-lj="uf" data-uf="${s}" aria-pressed="${s===LJ.uf}"><span>${esc(BR.ufs[s].n)} <small>${s}</small></span><b class="mono3">${cont[s]||0}</b></button></li>`).join('')}</ul></details></div>
<aside class="mp-side" aria-label="Lojas">${painelLojas(cont,vis,pode)}</aside></div>`}

/* ---- Mapa: só lojas ---- */
const mapaSub='lojas';
function mapaView(q){return lojasView()}

/* ---- eventos ---- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-lj]');if(!b)return;const a=b.dataset.lj;
if(a==='uf'){LJ.uf=LJ.uf===b.dataset.uf?'':b.dataset.uf;LJ.q='';LJ.form=null;render()}
else if(a==='limpar'){LJ.uf='';render()}
else if(a==='nova'){const imp=!!b.dataset.impl;LJ.form={id:null,nome:'',uf:LJ.uf||'',cidade:'',codigo:'',situacao:imp?'implantacao':'ativa',observacao:'',cliente:'',marca:'',etapa:imp?'planejamento':'',inauguracao:'',risco:'',montadora:'',situacao_impl:'aberto',escalada:false};render();setTimeout(()=>{const t=document.getElementById('lj-n');if(t){t.scrollIntoView({block:'center'});t.focus()}},60)}
else if(a==='editar'){const l=LJ.l.find(x=>x.id===b.dataset.id);if(!l)return;LJ.form={id:l.id,nome:l.nome,uf:l.uf,cidade:l.cidade||'',codigo:l.codigo||'',situacao:l.situacao,observacao:l.observacao||'',cliente:l.cliente||'',marca:l.marca||'',etapa:l.etapa||'',inauguracao:l.inauguracao||'',risco:l.risco||'',montadora:l.montadora||'',situacao_impl:l.situacao_impl||'aberto',escalada:!!l.escalada};render();setTimeout(()=>document.getElementById('lj-n')?.focus(),60)}
else if(a==='cancelar'){LJ.form=null;render()}
else if(a==='excluir'){if(conf2('Excluir esta loja? Esta ação não pode ser desfeita.'))excluirLoja(b.dataset.id)}});
document.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('g[data-lj="uf"]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}));setTimeout(()=>{const n=document.querySelector(`g[data-uf="${g.dataset.uf}"]`);if(n)n.focus()},30);return}
if(e.key==='Escape'&&LJ.form&&mapaSub==='lojas'&&document.querySelector('.mp-form')){LJ.form=null;render()}});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-lj-form]');if(!f)return;e.preventDefault();if(LJ.form)salvarLoja(LJ.form)});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='lj-q'){LJ.q=t.value;render();return}
if(t.dataset&&t.dataset.ljF&&LJ.form)LJ.form[t.dataset.ljF]=t.value});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='lj-sit'){LJ.sit=t.value;render();return}
if(t.dataset&&t.dataset.ljF&&LJ.form)LJ.form[t.dataset.ljF]=t.value});

/* ================= v9: tutorial de primeiro acesso (passeio guiado) ================= */
I3.help='<circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1 1-1.1 1.7M12 17h.01"/>';
const TUT_KEY='po-tutorial-v1';
const TUT_PASSOS=[
{aba:'inicio',t:'Bem-vindo ao Fidax',x:['Aqui o time <b>consulta, cria e acompanha</b> processos, demandas e lojas.','Este passeio leva cerca de um minuto. Você pode pular agora e rever quando quiser pelo botão <b>Ajuda</b> do menu.']},
{aba:'inicio',t:'Comece pela pergunta',x:['Na página inicial, escreva <b>o que você precisa fazer</b> (por exemplo, “pedir acesso para loja nova”) e o sistema mostra os procedimentos que respondem.','Em qualquer tela, o botão <b>Buscar</b> (ou Ctrl K) procura em tudo.']},
{aba:'procedimentos',t:'Biblioteca: procedimentos',x:['A <b>Biblioteca</b> reúne Procedimentos, Sistemas, Gravações e Dados: use a barra de abas no topo para trocar entre elas.','Abra um procedimento para ver o <b>passo a passo</b>, com a linha do tempo dos passos.','Para criar o seu, use <b>Novo procedimento</b>: em branco, a partir de um modelo ou copiando um existente. Seu rascunho é salvo sozinho.']},
{aba:'demandas',t:'Demandas do time',x:['Funciona como um quadro de cartões: <b>quadros, listas e cartões</b>. Use <b>Novo cartão</b> para registrar uma tarefa e <b>arraste</b> entre as listas conforme ela avança.','Dentro do cartão há prazo, etiquetas, membros, checklist e comentários. Em <b>Minhas tarefas</b> você vê só o que é seu, e o <b>Calendário</b> mostra os prazos.']},
{aba:'gravacoes',t:'Consultar o que foi levantado',x:['<b>Gravações, Sistemas e Dados</b> (na Biblioteca), mais <b>Pendências e Cobertura</b>, mostram o que foi observado nas reuniões: as telas, por onde a informação passa, o que ainda falta confirmar e o quanto já está coberto.','São consultas: use para entender o contexto de um processo.']},
{aba:'linha-do-tempo',t:'Mapa de lojas',x:['O mapa do Brasil mostra <b>quantas lojas há em cada estado</b>. Clique num estado para ver as lojas dele.','Use <b>Cadastrar loja</b> para incluir uma nova. Coloque só dados da loja, nunca dados pessoais de clientes ou colaboradores.']},
{aba:'implantacoes',t:'Implantações',x:['Acompanhe as lojas em implantação: <b>etapa, inauguração, risco, montadora e pendências</b>. É o mesmo cadastro do Mapa: a loja aparece aqui quando tem uma etapa.','Clique no círculo de uma loja para ver o estado no mapa e cadastrar as <b>pendências</b> dela.']},
{aba:'inicio',t:'Tudo pronto',x:['Dicas finais: o botão <b>Tema</b> alterna entre fundo branco e escuro, e funciona bem no celular.','Se o seu acesso for de leitura, você consulta tudo, mas criar e editar depende de ter perfil de editor. Para aprender cada área em detalhe, abra o <b>Guia de uso</b> pelo botão <b>Ajuda</b> do menu.']}];
const TUT={on:false,i:0};
function tutVisto(){try{return localStorage.getItem(TUT_KEY)==='1'}catch(e){return false}}
function tutMarcar(){try{localStorage.setItem(TUT_KEY,'1')}catch(e){}}
function tutDestaque(){document.querySelectorAll('.tut-hl').forEach(n=>n.classList.remove('tut-hl'));if(!TUT.on)return;const a=TUT_PASSOS[TUT.i].aba;document.querySelectorAll('.r3-nav a').forEach(n=>{if((n.getAttribute('href')||'').endsWith('aba='+a))n.classList.add('tut-hl')})}
function tutRender(){let el=document.getElementById('tut');
if(!TUT.on){if(el)el.remove();tutDestaque();return}
const p=TUT_PASSOS[TUT.i],ult=TUT.i===TUT_PASSOS.length-1;
if(!el){el=document.createElement('div');el.id='tut';document.body.appendChild(el)}
el.innerHTML=`<section class="tut-card" role="dialog" aria-labelledby="tut-t" aria-live="polite"><div class="tut-top"><span class="cap3">Passo ${TUT.i+1} de ${TUT_PASSOS.length}</span><button type="button" class="fx-tool" data-tut="pular" aria-label="Fechar o tutorial">${ic('x')}</button></div>
<h2 id="tut-t">${p.t}</h2>${p.x.map(t=>`<p>${t}</p>`).join('')}
<div class="tut-dots" aria-hidden="true">${TUT_PASSOS.map((_,k)=>`<i class="${k===TUT.i?'on':k<TUT.i?'ok':''}"></i>`).join('')}</div>
<div class="fx-acts"><button type="button" class="btn3 sm" data-tut="ant" ${TUT.i?'':'disabled'}>Voltar</button>${ult?'<button type="button" class="btn3 pri sm" data-tut="fim-guia" id="tut-ok">Abrir o guia completo</button><button type="button" class="btn3 sm" data-tut="fim">Concluir</button>':'<button type="button" class="btn3 pri sm" data-tut="prox" id="tut-ok">Próximo</button><button type="button" class="btn3 sm" data-tut="pular">Pular tutorial</button>'}</div></section>`;
setTimeout(tutDestaque,150)}
function tutIr(i){TUT.i=Math.max(0,Math.min(TUT_PASSOS.length-1,i));const a=TUT_PASSOS[TUT.i].aba;go({aba:a});tutRender();setTimeout(()=>document.getElementById('tut-ok')?.focus(),60)}
function tutAbrir(){TUT.on=true;tutIr(0)}
function tutFechar(){TUT.on=false;tutMarcar();tutRender();go({aba:'inicio'})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tut]');if(!b)return;const a=b.dataset.tut;
if(a==='abrir')tutAbrir();else if(a==='prox')tutIr(TUT.i+1);else if(a==='ant')tutIr(TUT.i-1);else if(a==='fim-guia'){TUT.on=false;tutMarcar();tutRender();go({aba:'ajuda'})}else if(a==='pular'||a==='fim'){TUT.on=false;tutMarcar();tutRender()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&TUT.on&&!document.querySelector('.dm-ov,.cmdk,[role=dialog]:not(.tut-card)')){TUT.on=false;tutMarcar();tutRender()}});
addEventListener('hashchange',()=>setTimeout(tutDestaque,150));
/* primeiro acesso: abre sozinho quando a pessoa já está dentro do sistema */
(function(){if(tutVisto())return;let n=0;const t=setInterval(()=>{n++;if(n>120){clearInterval(t);return}
if(!document.querySelector('.s3')||!(DEMO||AUTH.user))return;clearInterval(t);if(!tutVisto())tutAbrir()},1000)})();

/* ================= v9: guia de uso completo (aba Ajuda) ================= */
const GUIA=[
{id:'comecar',t:'Primeiros passos',ic:'home',r:'Como se mover pelo sistema.',
 p:['Use o <b>menu</b> para trocar de área: fica na lateral no computador e no topo no celular (role de lado para ver todas as áreas).','Toque em <b>Buscar</b> (ou use <b>Ctrl K</b>) para procurar um procedimento, sistema, tela ou ação de qualquer lugar.','O botão <b>Tema</b> troca entre fundo branco e fundo escuro.','O botão <b>Ajuda</b> abre este guia. Nele, <b>Fazer o passeio rápido</b> repete a apresentação inicial.'],
 d:['Se aparecer o aviso de modo demonstração, o que você criar fica só neste navegador.','Quando o sistema está ligado ao banco, será pedido login e o seu perfil define o que você pode fazer (veja “Perfis e permissões”).'],ir:['inicio','Ir para o Início']},
{id:'achar',t:'Encontrar um procedimento',ic:'search',r:'Da pergunta direta até os filtros.',
 p:['Na página <b>Início</b>, escreva o que você precisa fazer (por exemplo, “saldo de PEP” ou “abertura de loja”). As respostas aparecem enquanto você digita; <b>Enter</b> abre a primeira.','Em <b>Procedimentos</b>, use a busca e os filtros de <b>sistema</b>, <b>situação</b>, <b>fluxo</b> e <b>gravação de origem</b>.','A lista junta os procedimentos <b>criados pelo time</b> e o catálogo vindo das gravações.','Cada procedimento mostra a situação: <b>Confirmado</b>, <b>Inferido</b> ou <b>Pendente</b>.'],
 d:['Use a estrela para <b>favoritar</b> e voltar rápido depois.','Se não achar, tente uma palavra mais curta, como o nome do sistema.'],ir:['procedimentos','Ir para Procedimentos']},
{id:'seguir',t:'Seguir um procedimento passo a passo',ic:'list',r:'O modo foco: passos, tela do sistema e linha do tempo.',
 p:['Toque em um procedimento para abrir o <b>modo foco</b>, com um passo de cada vez.','A <b>linha do tempo</b> lateral lista todos os passos: toque em um para pular até ele. O botão de lateral mostra ou oculta essa linha.','Marque os passos conforme avança; o progresso aparece no procedimento. <b>Reiniciar progresso</b> zera.','Para sair, use o link de voltar do topo.'],
 d:['<b>Copiar link</b> copia o endereço do passo atual, para mandar a um colega.','<b>Imprimir ou salvar em PDF</b> gera uma versão para levar.'],ir:['procedimentos','Abrir um procedimento']},
{id:'criar',t:'Criar o seu procedimento',ic:'plus',r:'Em branco, a partir de um modelo ou copiando outro.',
 p:['Em <b>Procedimentos</b>, toque em <b>Novo procedimento</b>.','Escolha o ponto de partida: <b>Em branco</b>, <b>Modelos</b> (acesso, relatório, solicitação, conferência e comunicado) ou <b>Copiar um existente</b> (com busca).','Dê um nome e escreva o primeiro passo. <b>Enter</b> cria o passo seguinte; o botão de duplicar copia um passo; cada passo aceita uma checklist.','Use <b>Salvar rascunho</b> sempre que quiser parar; o rascunho também é guardado sozinho neste navegador.','Quando estiver pronto, use <b>Enviar para revisão</b>. Quem tem perfil de revisor confirma e <b>Publica</b>.'],
 d:['Nada nasce <b>Confirmado</b>: cópias de passos confirmados viram <b>Inferido</b> até alguém revisar.','Quem criou o procedimento não publica o próprio (exceto administrador). Toda alteração gera uma versão.','Esta criação exige perfil de editor ou superior.'],ir:['procedimentos','Ir para Procedimentos']},
{id:'tela',t:'Montar a simulação de tela de um passo',ic:'sys',r:'Uma tela de exemplo com os botões do próprio sistema.',
 p:['No editor, dentro de um passo, toque em <b>Montar tela</b>.','Adicione elementos: <b>menu superior, título, campo de busca, campo de formulário, botão, abas, lista, tabela, aviso e texto</b>.','Escolha qual elemento é o <b>alvo</b> do passo; ele aparece destacado para quem estiver seguindo.','Confira a <b>pré-visualização</b> ao lado e ajuste os textos.','Para reaproveitar, copie a tela do passo anterior. <b>Remover a tela do passo</b> desfaz.'],
 d:['Use só <b>exemplos fictícios</b>. Não coloque dados reais de lojas, clientes ou colaboradores.'],ir:['procedimentos','Ir para Procedimentos']},
{id:'demandas',t:'Demandas: quadros, listas e cartões',ic:'task',r:'Como acompanhar o trabalho do time.',
 p:['Em <b>Demandas</b>, escolha o quadro ou crie um com <b>Novo quadro</b>. As listas iniciais são A fazer, Em andamento, Em revisão e Concluído.','Toque em <b>Novo cartão</b> (ou em “Adicionar cartão” no pé de uma lista). <b>Enter</b> cria e deixa o campo aberto para o próximo.','<b>Arraste</b> o cartão entre as listas conforme ele avança. No celular, use as setas do cartão ou o campo “Mover para a lista”.','Abra o cartão para ver e editar: descrição, <b>etiquetas</b>, <b>membros</b>, <b>prazo</b>, <b>checklist</b> com barra de progresso e <b>comentários</b>. Tudo salva sozinho.','Crie, renomeie, arquive e <b>reordene listas</b> arrastando pela alça.'],
 d:['Use a busca e os filtros por etiqueta e membro para achar cartões.','Em “Membros”, escreva o e-mail de quem vai fazer; <b>Atribuir a mim</b> usa o seu.','Arquivar tira da tela sem apagar. Excluir não tem volta e pede um segundo toque.'],ir:['demandas','Ir para Demandas']},
{id:'minhas',t:'Minhas tarefas e Calendário',ic:'cal',r:'Só o que é seu, e os prazos do mês.',
 p:['Em Demandas, abra <b>Minhas tarefas</b>: cartões de todos os quadros atribuídos a você, agrupados em Atrasados, Hoje, Próximos 7 dias, Depois e Sem prazo.','Marque o círculo do cartão para concluir.','Abra <b>Calendário</b>: cada dia com prazo mostra um número; toque no dia para ver os cartões. Use as setas para trocar de mês e <b>Hoje</b> para voltar.'],
 d:['Para o cartão aparecer em “Minhas tarefas”, o membro precisa ser o seu e-mail de login.','Cartões sem prazo não aparecem no calendário.'],ir:['demandas','Ir para Demandas']},
{id:'lojas',t:'Mapa de lojas',ic:'map',r:'Onde estão as lojas, estado por estado.',
 p:['Na aba <b>Mapa</b>, veja o Brasil por estado: quanto mais lojas, mais forte a cor, e o número aparece no estado.','Toque em <b>Cadastrar loja</b> e preencha nome, estado, cidade, código (opcional), situação e observação.','Toque em um estado (ou use “Ver todos os estados em lista”) para ver as lojas dele, <b>editar</b> ou <b>excluir</b>.','Use a busca para achar uma loja no Brasil todo e o filtro de <b>situação</b> para recolorir o mapa.'],
 d:['Situações: Ativa, Em implantação, Pausada e Encerrada.','Coloque só dados da loja, nunca dados pessoais de clientes ou colaboradores.','Cadastrar e editar exige perfil de editor ou superior.'],ir:['linha-do-tempo','Ir para o Mapa']},
{id:'consultas',t:'Biblioteca (Gravações, Sistemas, Dados) e consultas',ic:'play',r:'O que foi observado nas reuniões.',
 p:['<b>Gravações</b>: as reuniões gravadas, com capítulos. O botão <b>Assistir</b> (no cartão ou dentro da gravação) abre o vídeo no SharePoint em outra aba; é preciso ter acesso à pasta. Quem edita pode <b>Adicionar gravação</b>: preenche título, data, link do vídeo, sistemas e os capítulos (um por linha, no formato horário | título | resumo | procedimento). Em gravação sem link, use <b>Cadastrar link do vídeo</b>. No cadastro também dá para colar a <b>transcrição</b> (arquivo .vtt do Teams): os nomes viram Falante 1, 2… e a gravação ganha uma pesquisa com o minuto de cada trecho.','<b>Sistemas</b>: escolha um sistema e veja o <b>fluxograma</b> de cada processo dele, na ordem dos passos. Clique no processo para abrir ou recolher o desenho. Linha tracejada vermelha = passo a confirmar; amarela = inferido; verde = confirmado. Os botões Abrir todos e Recolher ajudam quando há vários.','<b>Dados</b>: de onde cada informação vem, para onde vai e quem mexe nela. Dá para pesquisar e <b>Exportar dados</b> em planilha (CSV).','<b>Pendências</b>: o que ainda falta confirmar, em quadro por prioridade.','<b>Cobertura</b>: o quanto dos procedimentos já está confirmado, por sistema.'],
 d:['Essas áreas são de consulta: servem para entender o contexto de um processo.','São observações das gravações, não homologação de processos.'],ir:['gravacoes','Ir para Gravações']},
{id:'perfis',t:'Perfis e permissões',ic:'user',r:'O que cada perfil pode fazer.',
 p:['<b>Leitor</b>: consulta tudo, mas não cria nem altera.','<b>Editor</b>: cria procedimentos, cartões e lojas, e movimenta cartões.','<b>Revisor</b>: tudo do editor e também confirma e publica procedimentos.','<b>Administrador</b>: tudo, inclusive apagar e publicar o próprio procedimento.'],
 d:['Se um botão de criar não aparece, o seu perfil provavelmente é de leitor. Peça ao administrador do sistema.'],ir:null},
{id:'faq',t:'Dúvidas frequentes',ic:'flag',r:'Respostas rápidas.',
 p:['<b>Perdi o que estava escrevendo.</b> O rascunho do procedimento é guardado sozinho neste navegador; abra Novo procedimento no mesmo aparelho.','<b>O que criei sumiu.</b> No modo demonstração, os dados ficam só neste navegador e somem se os dados do site forem limpos.','<b>O botão de excluir não funcionou.</b> Ele pede um segundo toque para confirmar; toque de novo logo depois.','<b>Posso colocar dados de cliente ou de colaborador?</b> Não. Use só exemplos fictícios, por causa da LGPD.','<b>Como voltar ao passeio inicial?</b> Abra este guia e use “Fazer o passeio rápido”.'],
 d:['Se o problema continuar, fale com o responsável pelo sistema na sua equipe.'],ir:null}];
const GD={q:''};
const gdTexto=g=>(g.t+' '+g.r+' '+g.p.join(' ')+' '+g.d.join(' ')).replace(/<[^>]+>/g,' ').toLowerCase();
function ajudaView(q){
const t=GD.q.trim().toLowerCase(),lista=GUIA.filter(g=>!t||gdTexto(g).includes(t));
const topo=hd4('Guia de uso','Como usar a ferramenta','Cada área explicada passo a passo. Escolha um assunto ou pesquise.',`<button type="button" class="btn3 pri sm" data-tut="abrir">${ic('play')}Fazer o passeio rápido</button>`);
return topo+`<div class="gd-wrap"><div class="tb4"><div class="se4">${ic('search')}<input id="gd-q" type="search" placeholder="Pesquisar no guia (ex.: cartão, loja, rascunho)" value="${esc(GD.q)}" aria-label="Pesquisar no guia"></div></div>
<nav class="gd-idx" aria-label="Assuntos do guia">${GUIA.map(g=>`<a class="chip3" href="#gd-${g.id}" data-gd="ir" data-id="${g.id}">${ic(g.ic)}${esc(g.t)}</a>`).join('')}</nav>
${lista.length?lista.map((g,i)=>`<section class="gd-sec" id="gd-${g.id}" aria-labelledby="gd-h-${g.id}"><header><span class="gd-n">${GUIA.indexOf(g)+1}</span><div><h2 id="gd-h-${g.id}">${esc(g.t)}</h2><p class="cap3">${esc(g.r)}</p></div></header>
<ol class="gd-ol">${g.p.map(x=>`<li>${x}</li>`).join('')}</ol>
${g.d.length?`<div class="gd-dica"><b>Dicas</b><ul>${g.d.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}
${g.ir?`<a class="btn3 sm gd-go" href="#/caderno?aba=${g.ir[0]}">${ic('arrow')}${esc(g.ir[1])}</a>`:''}</section>`).join(''):`<p class="empty4">Nada encontrado para “${esc(GD.q)}”. Tente outra palavra.</p>`}</div>`}
document.addEventListener('input',e=>{if(e.target.id==='gd-q'){GD.q=e.target.value;render()}});
document.addEventListener('click',e=>{const a=e.target.closest('[data-gd="ir"]');if(!a)return;e.preventDefault();document.getElementById('gd-'+a.dataset.id)?.scrollIntoView({behavior:'smooth',block:'start'})});
document.addEventListener('click',e=>{if(e.target.closest('[data-tut="guia"]'))go({aba:'ajuda'})});

/* ================= v10: fluxogramas por processo na aba Sistemas ================= */
const FLX={abertos:new Set(),ini:false};
function flxQuebra(t,max){const pal=String(t||'').replace(/\s+/g,' ').trim().split(' '),ls=[];let l='';
for(const w of pal){if((l+' '+w).trim().length>max&&l){ls.push(l);l=w}else l=(l+' '+w).trim()}
if(l)ls.push(l);return ls.length?ls:['']}
function flxCorta(t,n){t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1).trimEnd()+'…':t}
const FLX_ACAO={abrir:'Abrir',clicar:'Clicar',preencher:'Preencher',selecionar:'Selecionar',observar:'Conferir'};
const FLX_FORMA={abrir:'a',clicar:'a',preencher:'e',selecionar:'e',observar:'c'};
const FLX_VAL={CONFIRMADO:'',INFERIDO:'inferido',PENDENTE:'a confirmar'};
function flxSvg(p){
const W=380,X0=20,NW=340,GAP=30,LH=16;let y=14,out='',n=0;const cx=W/2;
const mid=`fxm${String(p.id).replace(/[^a-z0-9]/gi,'')}`;
const seta=ya=>`<line x1="${cx}" y1="${ya}" x2="${cx}" y2="${ya+GAP-3}" class="fl-ln" marker-end="url(#${mid})"/>`;
const pill=(txt,cls)=>{const h=34;const r=`<g class="fl-n ${cls}"><rect x="${cx-70}" y="${y}" width="140" height="${h}" rx="17"/><text x="${cx}" y="${y+22}" text-anchor="middle" class="fl-b">${esc(txt)}</text></g>`;y+=h;return r};
out+=pill('Início','fl-fim');
const pre=(p.prerequisites||[]).filter(Boolean);
if(pre.length){out+=seta(y);y+=GAP;
const ls=pre.flatMap(t=>flxQuebra('• '+t,44)).slice(0,10),h=42+ls.length*LH+4;
out+=`<g class="fl-n fl-pre"><rect x="${X0}" y="${y}" width="${NW}" height="${h}" rx="10"/><text x="${X0+16}" y="${y+22}" class="fl-b">Antes de começar</text>${ls.map((t,i)=>`<text x="${X0+16}" y="${y+42+i*LH}" class="fl-s">${esc(t)}</text>`).join('')}</g>`;y+=h}
for(const s of p.steps){n++;out+=seta(y);y+=GAP;
const forma=FLX_FORMA[s.action]||'a',tl=flxQuebra(s.title,33),sub=[];
if(s.value&&(s.action==='preencher'||s.action==='selecionar'))flxQuebra('Valor: '+flxCorta(s.value,80),44).slice(0,2).forEach(t=>sub.push(t));
const ac=FLX_ACAO[s.action]||'Passo',vl=FLX_VAL[s.validation]||'';
const h=Math.max(52,20+tl.length*LH+(sub.length?sub.length*LH+4:0)+22);
const cls=`fl-n fl-${forma} ${VC(s.validation)}`,tx=X0+58;
let shape;
if(forma==='e')shape=`<polygon points="${X0+16},${y} ${X0+NW},${y} ${X0+NW-16},${y+h} ${X0},${y+h}"/>`;
else if(forma==='c')shape=`<polygon points="${X0+16},${y} ${X0+NW-16},${y} ${X0+NW},${y+h/2} ${X0+NW-16},${y+h} ${X0+16},${y+h} ${X0},${y+h/2}"/>`;
else shape=`<rect x="${X0}" y="${y}" width="${NW}" height="${h}" rx="12"/>`;
out+=`<g class="${cls}">${shape}<circle cx="${X0+30}" cy="${y+h/2}" r="13" class="fl-c"/><text x="${X0+30}" y="${y+h/2+4}" text-anchor="middle" class="fl-num">${n}</text>`+
`<text x="${tx}" y="${y+17}" class="fl-k">${esc(ac.toUpperCase())}${vl?` · ${esc(vl.toUpperCase())}`:''}</text>`+
tl.map((t,i)=>`<text x="${tx}" y="${y+35+i*LH}" class="fl-b">${esc(t)}</text>`).join('')+
sub.map((t,i)=>`<text x="${tx}" y="${y+39+tl.length*LH+i*LH}" class="fl-s">${esc(t)}</text>`).join('')+`</g>`;
y+=h}
out+=seta(y);y+=GAP;out+=pill('Fim','fl-fim');
const H=y+16;
return`<div class="fl-rolar"><svg class="fl-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Fluxograma: ${esc(p.name)}, ${p.steps.length} passos"><defs><marker id="${mid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="fl-ar"/></marker></defs>${out}</svg></div>`}
function flxLegenda(){return`<div class="fl-leg" aria-label="Como ler o fluxograma"><span><i class="lg a"></i>Clicar ou abrir</span><span><i class="lg e"></i>Preencher ou selecionar</span><span><i class="lg c"></i>Conferir na tela</span><span><i class="lg ok"></i>Confirmado</span><span><i class="lg warn"></i>Inferido</span><span><i class="lg bad"></i>A confirmar</span></div>`}
function fluxosSecao(ps,e,base){
if(!ps.length)return`<section class="sx-sec"><div class="sx-sh"><h3>Fluxogramas dos processos</h3></div><p class="empty4">${e.restricted?'Este sistema não tem tutorial por segurança.':'Ainda não há processo mapeado para este sistema.'}</p></section>`;
if(!FLX.ini){FLX.ini=true}
return`<section class="sx-sec"><div class="sx-sh"><h3>Fluxogramas dos processos</h3><span class="fl-all"><button type="button" class="btn3 sm" data-flx="abrir">Abrir todos</button><button type="button" class="btn3 sm" data-flx="fechar">Recolher</button></span></div>
<p class="cap3">Cada processo vira um fluxo, na ordem em que acontece. O desenho segue os passos já cadastrados, sem inventar caminhos alternativos.</p>${flxLegenda()}
<div class="fl-lista">${ps.map(p=>{const d=doneCount(p),n=p.steps.length;return`<details class="fl-flow" data-flx-id="${esc(p.id)}" ${FLX.abertos.has(p.id)?'open':''}><summary><span class="dot4 ${VC(overall(p))}" title="${esc(Ge[overall(p)])}"></span><span class="t"><b>${esc(p.name)}</b><small>${n} passos · ${esc(Ge[overall(p)])}${d?` · ${d}/${n} feitos`:''}</small></span>${ic('right')}${typeof flxMini==='function'?flxMini(p):''}</summary>
<div class="fl-corpo">${p.objective?`<p class="fl-obj">${esc(p.objective)}</p>`:''}${FLX.abertos.has(p.id)?flxSvg(p):`<div class="fl-adiado" data-flx-id="${esc(p.id)}"></div>`}${(p.gaps||[]).length?`<div class="fl-gaps"><b>O que ainda falta confirmar</b><ul>${p.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></div>`:''}<a class="lnk4" href="${pLink(p,base)}">Abrir o passo a passo completo</a></div></details>`}).join('')}</div></section>`}
/* desenha o fluxo só quando o processo é aberto (33 processos: evita desenhar tudo de uma vez) */
function flxPreenche(d){const c=d.querySelector('.fl-adiado');if(!c)return;const p=(typeof lt==='function'?lt(d.dataset.flxId):null);if(p)c.outerHTML=flxSvg(p)}
document.addEventListener('toggle',e=>{const d=e.target;if(!d.classList||!d.classList.contains('fl-flow'))return;const id=d.dataset.flxId;if(d.open){FLX.abertos.add(id);flxPreenche(d)}else FLX.abertos.delete(id)},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-flx]');if(!b)return;const a=b.dataset.flx;document.querySelectorAll('.fl-flow').forEach(d=>{d.open=(a==='abrir')})});

/* ================= v10: gravações com link de vídeo e cadastro de novas ================= */
const GV_BASE='https://istechbr-my.sharepoint.com/personal/thaize_lemos_faiston_com/Documents/C%C3%89LULA%20ZAMP/GRAVA%C3%87%C3%95ES%20TREINAMENTO/';
const GV_ARQ=n=>GV_BASE+encodeURIComponent(n);
/* links dos vídeos do SharePoint que já estavam no catálogo */
const GV_FIXOS={
'celula-zamp-2026-11-03':GV_ARQ('ALINHAMENTO CÉLULA ZAMP-20261103_165602-Gravação de Reunião.mp4'),
'treinamento-zamp-2026-11-04':GV_ARQ('TREINAMENTO - CÉLULA ZAMP-20261104_140432-Gravação de Reunião.mp4')};
X.forEach(r=>{if(GV_FIXOS[r.id])r.url=GV_FIXOS[r.id]});
/* gravação nova do SharePoint, ainda sem mapeamento (não foi assistida: sem capítulos nem duração) */
if(!X.some(r=>r.id==='bk-e-fogo-2026-11-05'))X.push({id:'bk-e-fogo-2026-11-05',source:'F-09',title:'Treinamento BK é Fogo',date:'2026-11-05',durationSeconds:0,description:'Treinamento do BK é Fogo. Ainda não foi mapeado: sem capítulos e sem procedimentos ligados.',systems:[],provenance:'Gravação de reunião de 05/11/2026 (arquivo de 167 MB no SharePoint). Ainda não foi assistida para o mapeamento: duração, capítulos e sistemas pendentes.',hasTranscript:false,chapters:[],pendente:true,url:GV_ARQ('TREINAMENTO BK É FOGO-20261105_174535-Gravação de Reunião.mp4')});
/* cópia do catálogo original: permite editar e ocultar sem perder o original */
const GV_CAT=X.map(r=>JSON.parse(JSON.stringify(r)));
I3.link='<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>';
const GV={tq:'',form:null,linkEd:null,linkTxt:'',carregado:false,carregando:false};
const GV_KEY='po-gravacoes-demo';
const gvPode=()=>DEMO||podeEditar();
const gvUrlOk=u=>/^https:\/\/[^\s]+$/i.test(u||'');
const gvEquipe=r=>!!r.team;
/* ---- tempo e capítulos ---- */
function gvTempo(t){t=String(t==null?'':t).trim();if(/^\d+$/.test(t))return +t;const m=/^(?:(\d+):)?([0-5]?\d):([0-5]\d)$/.exec(t);return m?(+(m[1]||0))*3600+(+m[2])*60+(+m[3]):null}
function gvProc(t){t=(t||'').trim();if(!t)return'';const l=lt(t);if(l)return l.id;const n=J(t),todos=[...GX,...G],ex=todos.filter(p=>J(p.name)===n);if(ex.length===1)return ex[0].id;const pa=todos.filter(p=>J(p.name).includes(n));return pa.length===1?pa[0].id:null}
function gvCapsTexto(cs){return(cs||[]).map(c=>[Z(c.startSeconds),String(c.title).replace(/\|/g,'/'),String(c.summary||'').replace(/\|/g,'/'),c.procedureId?String(bt(c.procedureId)).replace(/\|/g,'/'):''].join(' | ')).join('\n')}
function gvCapsLer(txt,id){const out=[],erros=[];String(txt||'').split(/\r?\n/).forEach((lin,i)=>{if(!lin.trim())return;const p=lin.split('|').map(s=>s.trim()),s=gvTempo(p[0]);
if(s==null){erros.push(`linha ${i+1}: horário inválido (use 0:00 ou 1:02:03)`);return}
if(!p[1]){erros.push(`linha ${i+1}: falta o título`);return}
const pr=gvProc(p[3]);if(pr===null){erros.push(`linha ${i+1}: procedimento "${p[3]}" não encontrado ou ambíguo`);return}
out.push({id:`${id}-${out.length+1}`,startSeconds:s,title:p[1].slice(0,140),summary:(p[2]||'').slice(0,400),...(pr?{procedureId:pr}:{})})});
out.sort((a,b)=>a.startSeconds-b.startSeconds);out.forEach((c,i)=>c.id=`${id}-${i+1}`);return{out,erros}}
/* ---- linhas do banco <-> gravações em memória ---- */
const gvDeLinha=l=>({id:l.id,source:l.fonte,title:l.titulo,date:l.data,durationSeconds:l.duracao_segundos||0,description:l.descricao||'',systems:l.sistemas||[],provenance:l.procedencia||'',hasTranscript:!!l.tem_legenda,chapters:l.capitulos||[],url:l.url||'',team:true,donoId:l.criado_por||null,transcript:l.transcricao||''});
const gvParaLinha=r=>({id:r.id,so_link:false,fonte:r.source,titulo:r.title,data:r.date,duracao_segundos:Math.round(r.durationSeconds||0),descricao:r.description,sistemas:r.systems,procedencia:r.provenance,tem_legenda:!!r.hasTranscript,transcricao:r.transcript||'',url:r.url||'',capitulos:r.chapters});
function gvAplicar(linhas){
/* reconstrói a lista: catálogo original (sem as ocultas, com as edições) + gravações do time */
const ocultas=new Set(linhas.filter(l=>l.oculta).map(l=>l.id));
X.splice(0,X.length);GV_CAT.forEach(o=>{if(!ocultas.has(o.id))X.push(JSON.parse(JSON.stringify(o)))});
linhas.forEach(l=>{if(l.oculta)return;const cat=X.find(x=>x.id===l.id&&!x.team);
if(cat){if(l.so_link){if(l.url)cat.url=l.url}else{Object.assign(cat,gvDeLinha(l),{team:false,editado:true});delete cat.pendente;delete cat.donoId}}
else if(!X.some(x=>x.id===l.id))X.push(gvDeLinha(l))})}
async function carregarGV(){if(GV.carregando)return;GV.carregando=true;await new Promise(r=>setTimeout(r,0));
try{let linhas=[];if(DEMO){linhas=(JSON.parse(localStorage.getItem(GV_KEY)||'null')||{l:[]}).l}
else{if(!SB||!AUTH.user){GV.carregando=false;return}const r=await SB.from('gravacoes').select('*').order('criado_em');if(r.error)throw r.error;linhas=r.data}
gvAplicar(linhas);GV.carregado=true}catch(e){toast('Não foi possível carregar as gravações cadastradas: '+(e.message||e));GV.carregado=true}
GV.carregando=false;render()}
function gvDemoLinhas(){try{return(JSON.parse(localStorage.getItem(GV_KEY)||'null')||{l:[]}).l}catch(e){return[]}}
function gvDemoSalvar(l){try{localStorage.setItem(GV_KEY,JSON.stringify({l}))}catch(e){}}
async function gvGravar(linha){if(DEMO){const l=gvDemoLinhas().filter(x=>x.id!==linha.id);l.push({...linha,criado_por:null});gvDemoSalvar(l);return true}
try{const r=await SB.from('gravacoes').upsert(linha,{onConflict:'id'});if(r.error)throw r.error;return true}catch(e){toast('Não foi possível salvar: '+(e.message||e));GV.carregado=false;carregarGV();return false}}
async function gvApagar(id){if(DEMO){gvDemoSalvar(gvDemoLinhas().filter(x=>x.id!==id));return true}
try{const r=await SB.from('gravacoes').delete().eq('id',id);if(r.error)throw r.error;return true}catch(e){toast('Não foi possível excluir: '+(e.message||e));GV.carregado=false;carregarGV();return false}}
/* ---- transcrição: leitura, anonimização e pesquisa ---- */
const GV_TR_MAX=400000;
function gvTrNorm(raw){raw=String(raw||'').replace(/\r/g,'').replace(/﻿/g,'');const ent=[];const T='(?:\\d+:)?\\d{1,2}:\\d{2}(?:[.,]\\d+)?';
const tp=s=>{const m=new RegExp('^(?:(\\d+):)?(\\d{1,2}):(\\d{2})').exec(s.trim());return m?(+(m[1]||0))*3600+(+m[2])*60+(+m[3]):null};
const limpa=s=>s.replace(/<\/?[^>]+>/g,'').replace(/\s+/g,' ').trim();
if(/-->/.test(raw)){raw.split(/\n{2,}/).forEach(bl=>{const ls=bl.split('\n').filter(x=>x.trim());const i=ls.findIndex(x=>/-->/.test(x));if(i<0)return;const s=tp(ls[i].split('-->')[0]);if(s==null)return;const corpo=ls.slice(i+1).join(' ');const vm=/<v\s+([^>]+)>/.exec(corpo);const x=limpa(corpo);if(x)ent.push({t:s,s:vm?vm[1].trim():'',x})})}
else{const hA=new RegExp('^\\s*\\[?('+T+')\\]?\\s*(.*)$'),hB=new RegExp('^(.{2,60}?)\\s+('+T+')\\s*$');let cur=null;
raw.split('\n').forEach(l=>{if(!l.trim())return;let m;if((m=hB.exec(l))&&!/[.!?]$/.test(m[1])){cur={t:tp(m[2]),s:m[1].trim(),x:''};ent.push(cur)}
else if((m=hA.exec(l))&&tp(m[1])!=null){const resto=m[2].trim();const k=resto.indexOf(': ');cur={t:tp(m[1]),s:'',x:''};if(k>0&&k<=40){cur.s=resto.slice(0,k).trim();cur.x=resto.slice(k+2).trim()}else if(resto&&resto.length<=40&&!/[.!?,]$/.test(resto)){cur.s=resto}else cur.x=resto;ent.push(cur)}
else if(cur)cur.x=(cur.x+' '+l.trim()).trim()})}
const ok=ent.filter(e=>e.t!=null&&e.x);const mapa={};let nf=0,masc=0;
const mask=s=>{const reg=[[/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,'[e-mail]'],[/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g,'[CNPJ]'],[/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g,'[CPF]'],[/(?:\+?55\s?)?\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/g,'[telefone]'],[/\b(senha|password|token|chave|login)\b(\s*(?:é|e|foi|seria|:|=)?\s*)(\S+)/gi,(m0,a,b)=>a+b+'[oculto]']];
reg.forEach(([r,v])=>{s=s.replace(r,(...a)=>{masc++;return typeof v==='function'?v(...a):v})});return s};
const falante=n=>{if(!n)return'';if(/^Falante \d+$/.test(n)){return n}if(!mapa[n]){nf++;mapa[n]='Falante '+nf}return mapa[n]};
const linhas=ok.map(e=>{const f=falante(e.s);return `[${Z(e.t)}] ${f?f+': ':''}${mask(e.x)}`});let texto=linhas.join('\n');if(texto.length>GV_TR_MAX)texto=texto.slice(0,GV_TR_MAX);
return{texto,falas:ok.length,falantes:nf,mascaras:masc}}
function gvTrLinhas(r){return String(r.transcript||'').split('\n').map(l=>{const m=/^\[([^\]]+)\]\s*(.*)$/.exec(l);return m?{t:gvTempo(m[1]),x:m[2]}:null}).filter(Boolean)}
function gvTrPainel(r){if(!r.transcript)return'';const ls=gvTrLinhas(r),q=J(GV.tq||'').trim();const hits=q.length>=2?ls.filter(l=>J(l.x).includes(q)):[];
const hl=x=>{if(q.length<2)return esc(x);const i=J(x).indexOf(q);return i<0?esc(x):esc(x.slice(0,i))+'<mark>'+esc(x.slice(i,i+q.length))+'</mark>'+esc(x.slice(i+q.length))};
const lista=hits.slice(0,60).map(l=>`<li><span class="mono3">${Z(l.t)}</span><span>${hl(l.x)}</span>${r.url?`<a class="lnk4" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Abrir o vídeo (vá até ${Z(l.t)})</a>`:''}</li>`).join('');
return`<details class="gv-trp" ${GV.tq?'open':''}><summary>Transcrição · ${ls.length} falas</summary><div class="gv-trq"><input id="gv-tq" class="ia-in" type="search" placeholder="Pesquisar na transcrição (ex.: ID CTF)" value="${esc(GV.tq||'')}" aria-label="Pesquisar na transcrição"></div>${q.length>=2?`<p class="cap3" role="status">${hits.length} ${hits.length===1?'trecho':'trechos'}${hits.length>60?' (mostrando 60)':''}</p>${lista?`<ul class="gv-trl">${lista}</ul>`:''}`:`<div class="gv-trf">${ls.slice(0,400).map(l=>`<p><span class="mono3">${Z(l.t)}</span> ${esc(l.x)}</p>`).join('')}${ls.length>400?'<p class="cap3">Mostrando as primeiras 400 falas. Use a pesquisa para achar o resto.</p>':''}</div>`}</details>`}
function gvBlocos(){const f=GV.form;if(!f)return;if(f.caps.trim()){toast('Os capítulos já têm texto. Apague-os para eu sugerir os horários.');return}
const ti=f.tr.trim()?gvTrNorm(f.tr):null;if(!ti||!ti.falas){toast('Cole ou escolha a transcrição antes.');return}
const ls=gvTrLinhas({transcript:ti.texto});const bloco=600,mx=ls[ls.length-1].t;const out=[];
for(let s=0,n=1;s<=mx;s+=bloco,n++){const ini=ls.find(l=>l.t>=s&&l.t<s+bloco);if(!ini)continue;out.push(`${Z(s)} | Trecho ${n} | ${ini.x.replace(/^Falante \d+:\s*/,'').split(' ').slice(0,14).join(' ')}…`)}
f.caps=out.join('\n');render();toast('Horários sugeridos a cada 10 minutos. Troque os títulos e resumos por texto seu.')}
/* ---- formulário ---- */
const gvProxFonte=()=>'F-'+String(Math.max(5,...X.map(r=>parseInt(String(r.source).replace(/\D/g,''),10)||0))+1).padStart(2,'0');
function gvNovoForm(){return{id:null,titulo:'',data:new Date().toISOString().slice(0,10),fonte:gvProxFonte(),dur:'',url:'',desc:'',prov:'',leg:false,sis:[],caps:'',tr:'',arq:'',nfal:0}}
function gvFormDe(r){return{id:r.id,titulo:r.title,data:r.date,fonte:r.source,dur:r.durationSeconds?Z(r.durationSeconds):'',url:r.url||'',desc:r.description||'',prov:r.provenance||'',leg:!!r.hasTranscript,sis:[...r.systems],caps:gvCapsTexto(r.chapters),tr:r.transcript||'',arq:'',nfal:gvTrLinhas(r).length}}
async function gvSalvar(){const f=GV.form;if(!f)return false;
const titulo=f.titulo.trim(),url=f.url.trim();
if(titulo.length<2){toast('Dê um título à gravação');return false}
if(!/^\d{4}-\d{2}-\d{2}$/.test(f.data)){toast('Informe a data da gravação');return false}
if(url&&!gvUrlOk(url)){toast('O link do vídeo deve começar com https://');return false}
const dur=f.dur.trim()?gvTempo(f.dur):0;if(dur==null){toast('Duração inválida: use 1:02:03 ou 45:10');return false}
const id=f.id||('gv-'+uid().slice(0,8));const {out,erros}=gvCapsLer(f.caps,id);
if(erros.length){toast('Capítulos: '+erros.slice(0,3).join('; ')+(erros.length>3?` (+${erros.length-3})`:''));return false}
if(out.length&&dur&&out[out.length-1].startSeconds>=dur){toast('A duração é menor que o último capítulo');return false}
let trTxt='',trInfo=null;if(f.tr.trim()){trInfo=gvTrNorm(f.tr);if(!trInfo.falas){toast('Não reconheci o formato da transcrição. Use o arquivo .vtt do Teams ou linhas com horário (0:01:23).');return false}trTxt=trInfo.texto}
const r={id,source:(f.fonte||gvProxFonte()).trim().slice(0,20),title:titulo.slice(0,140),date:f.data,durationSeconds:dur||(out.length?out[out.length-1].startSeconds+60:0),description:f.desc.trim().slice(0,600),systems:f.sis,provenance:(f.prov.trim()||`Gravação cadastrada pelo time em ${Fe(new Date().toISOString().slice(0,10))}.`).slice(0,400),hasTranscript:!!f.leg||!!trTxt,chapters:out,url,team:true,donoId:AUTH.user?.id||null,transcript:trTxt};
const ant=X.findIndex(x=>x.id===id);if(ant>=0){r.team=X[ant].team;r.donoId=X[ant].donoId;if(!r.team)r.editado=true;X[ant]=r}else X.push(r);GV.form=null;render();
const ok=await gvGravar(gvParaLinha(r));if(ok)toast(trInfo?`Gravação salva. Transcrição: ${trInfo.falas} falas, ${trInfo.falantes} falantes anonimizados, ${trInfo.mascaras} dados ocultados.`:'Gravação salva');return ok}
async function gvSalvarLink(id,url){url=(url||'').trim();if(url&&!gvUrlOk(url)){toast('O link do vídeo deve começar com https://');return false}
const r=X.find(x=>x.id===id);if(!r)return false;r.url=url;GV.linkEd=null;render();
const ok=r.team?await gvGravar(gvParaLinha(r)):await gvGravar({id,so_link:true,url});if(ok)toast(url?'Link do vídeo salvo':'Link removido');return ok}
async function gvExcluir(id){const i=X.findIndex(x=>x.id===id);if(i<0)return;const r=X[i];X.splice(i,1);go({aba:'gravacoes'});render();
if(r.team)await gvApagar(id);else await gvGravar({...gvParaLinha(r),oculta:true});toast('Gravação excluída')}
const gvPodeExcluir=r=>!r.team||DEMO||AUTH.papel==='admin'||(AUTH.user&&r.donoId===AUTH.user.id);
function gvSisSel(f){const livres=at.filter(s=>!f.sis.includes(s.id));
return`<div class="g6"><label class="ia-lbl" for="gv-sisadd">Sistemas que aparecem</label><select id="gv-sisadd" class="sel4 gv-sel"><option value="">${livres.length?'Escolher um sistema…':'Todos os sistemas já foram escolhidos'}</option>${livres.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select><div class="ms-chips gv-schips">${f.sis.length?f.sis.map(id=>{const s=at.find(x=>x.id===id),n=s?s.name:id;return`<span class="ms-chip"><span>${esc(n)}</span><button type="button" data-gv-sisrm="${esc(id)}" aria-label="Remover ${esc(n)}">×</button></span>`}).join(''):'<span class="cap3">Nenhum sistema escolhido</span>'}</div><span class="cap3">A lista traz todos os sistemas cadastrados, inclusive os que forem incluídos depois.</span></div>`}
const GV_PH='Preenchido pela IA após a análise';
const gvAutoIn=(id,rot,val)=>`<div class="g3"><label class="ia-lbl" for="${id}">${rot}</label><input id="${id}" class="ia-in gv-auto" disabled value="${esc(val)}" placeholder="Automático"></div>`;
function gvCapsPrev(f){const {out}=gvCapsLer(f.caps,'x');
return`<div><span class="ia-lbl">Capítulos</span>${out.length?`<ol class="gv-cpv">${out.map(c=>`<li><span class="mono3">${Z(c.startSeconds)}</span><span><b>${esc(c.title)}</b>${c.summary?`<small>${esc(c.summary)}</small>`:''}${c.procedureId?`<small class="gv-cpp">Procedimento: ${esc(bt(c.procedureId))}</small>`:''}</span></li>`).join('')}</ol>`:`<p class="cap3 gv-vazio">${GV_PH}.</p>`}</div>`}
function gvFormHtml(){const f=GV.form;return`<form class="mp-form gv-form" data-gv-form novalidate>
<div class="gv-c1"><p class="cap3">O vídeo continua no SharePoint. Aqui você cadastra o título, a data e o link, escolhe os sistemas e envia a transcrição. O resto vem da análise da IA.</p>
<div class="g6"><label class="ia-lbl" for="gv-t">Título</label><input id="gv-t" class="ia-in" data-gv-f="titulo" value="${esc(f.titulo)}" maxlength="140" placeholder="Ex.: Treinamento BK é Fogo" autocomplete="off"></div>
<div class="mp-2"><div><label class="ia-lbl" for="gv-d">Data da gravação</label><input id="gv-d" class="ia-in" type="date" data-gv-f="data" value="${esc(f.data)}"></div><div><label class="ia-lbl" for="gv-f">Código da fonte</label><input id="gv-f" class="ia-in" data-gv-f="fonte" value="${esc(f.fonte)}" maxlength="20" autocomplete="off"></div></div>
<div><label class="ia-lbl" for="gv-u">Link do vídeo no SharePoint</label><input id="gv-u" class="ia-in" type="url" data-gv-f="url" value="${esc(f.url)}" placeholder="https://istechbr-my.sharepoint.com/…" autocomplete="off"><span class="cap3">No SharePoint: clique no arquivo, em Compartilhar e em Copiar link. Quem for assistir precisa ter acesso a ele.</span></div>
${gvSisSel(f)}
<div class="gv-up g6"><span class="ia-lbl">Transcrição (Word ou PDF)</span><label class="gv-drop ${f.tr.trim()?'ok':''}" for="gv-trf" data-gv-drop><span class="gv-dic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg></span><span class="gv-dtx"><b>${f.tr.trim()?'Trocar o arquivo da transcrição':'Enviar a transcrição'}</b><small>${f.tr.trim()?(f.arq?esc(f.arq)+' · ':'Transcrição já cadastrada · ')+(f.nfal||0)+' falas reconhecidas':'Clique aqui ou arraste o arquivo (Word, PDF, .vtt, .srt, .txt)'}</small></span><input id="gv-trf" class="gv-fin" type="file" accept=".docx,.pdf,.vtt,.srt,.txt" aria-label="Enviar a transcrição em Word ou PDF"></label><span class="cap3">Aceita Word (.docx), PDF, .vtt, .srt e .txt, até 10 MB. A análise anonimiza os falantes e oculta e-mails, CPF, CNPJ, telefones e trechos como "senha …". Confira: a ocultação automática não pega tudo.</span></div></div>
<div class="gv-c2">${gvIaPainel()}
${gvAutoIn('gv-dur','Duração',f.dur)}
<div class="g9"><label class="ia-lbl" for="gv-p">Origem</label><textarea id="gv-p" class="ia-ta gv-auto" rows="2" disabled placeholder="${GV_PH}">${esc(f.prov)}</textarea></div>
<div><label class="ia-lbl" for="gv-desc">Descrição</label><textarea id="gv-desc" class="ia-ta gv-auto" rows="2" disabled placeholder="${GV_PH}">${esc(f.desc)}</textarea></div>
${gvCapsPrev(f)}</div>
<p class="cap3">${ic('flag')} Não coloque dados pessoais nem credenciais. Mascare o que for dito ou mostrado na gravação.</p>
<div class="fx-acts"><button type="submit" class="btn3 pri sm">Salvar gravação</button><button type="button" class="btn3 sm" data-gv="cancelar">Cancelar</button></div></form>`}
/* ---- peças usadas dentro da aba Gravações ---- */
function gvAcoes(){return gvPode()?`<button type="button" class="btn3 pri sm" data-gv="nova">${ic('plus')}Adicionar gravação</button>`:''}
function gvAssistir(e){return e.url?`<a class="gv-ass" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer" aria-label="Assistir no SharePoint: ${esc(e.title)}">${ic('play')}<span>Assistir</span></a>`:''}
function gvCap(r,c){return r.url?`<a class="lnk4 gv-capa" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${ic('play')}Abrir o vídeo (vá até ${Z(c.startSeconds)})</a>`:''}
function gvPlayer(r,t0,cur){return gvPlayer0(r,t0,cur)+gvTrPainel(r)}
function gvPlayer0(r,t0,cur){const pode=gvPode(),base=`<b>Posição ${Z(t0)}${cur?` · ${esc(cur.title)}`:''}</b>`;
const avisoPend=r.pendente?`<p class="gv-av">Esta gravação ainda não foi mapeada: não tem capítulos nem procedimentos ligados.</p>`:'';
const editar=pode?`<span class="gv-ed"><button type="button" class="btn3 sm" data-gv="editar" data-id="${esc(r.id)}">${ic('edit')}Editar</button>${gvPodeExcluir(r)?`<button type="button" class="btn3 sm" data-gv="excluir" data-id="${esc(r.id)}">${ic('trash')}Excluir</button>`:''}</span>`:'';
if(GV.linkEd===r.id)return`<form class="gv-pl gv-lk" data-gv-link="${esc(r.id)}"><label class="ia-lbl" for="gv-lk">Link do vídeo no SharePoint</label><input id="gv-lk" class="ia-in" type="url" value="${esc(GV.linkTxt)}" placeholder="https://istechbr-my.sharepoint.com/…" autocomplete="off"><span class="fx-acts"><button type="submit" class="btn3 pri sm">Salvar link</button><button type="button" class="btn3 sm" data-gv="cancel-link">Cancelar</button></span></form>`;
if(r.url)return`<div class="gv-pl"><a class="btn3 pri" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${ic('play')}Assistir no SharePoint</a><div class="gv-tx">${base}<p>Abre o vídeo em outra aba. Se ele abrir do início, vá até o minuto indicado. É preciso ter acesso à pasta no SharePoint.</p>${avisoPend}</div>${pode?`<span class="gv-ed"><button type="button" class="btn3 sm" data-gv="editlink" data-id="${esc(r.id)}">${ic('link')}Trocar link</button></span>`:''}${editar}</div>`;
return`<div class="gv-pl sem"><span class="pl-ic">${ic('play')}</span><div class="gv-tx">${base}<p>Esta gravação ainda não tem link do vídeo.${pode?'':' Peça a quem edita o Caderno para cadastrar.'}</p>${avisoPend}</div>${pode?`<button type="button" class="btn3 pri sm" data-gv="editlink" data-id="${esc(r.id)}">${ic('link')}Cadastrar link do vídeo</button>`:''}${editar}</div>`}
/* ---- tela ---- */
function gravView(q){
if(DEMO||AUTH.user){if(!GV.carregado)carregarGV()}
if(GV.form)return hd4('Fontes',GV.form.id?'Editar gravação':'Adicionar gravação','')+`<div class="gv-wide">${gvFormHtml()}</div>`;
return tabGravacoes4(q)}
/* ---- eventos ---- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-gv]');if(!b)return;const a=b.dataset.gv;
if(a==='nova'){GV.form=gvNovoForm();render();setTimeout(()=>document.getElementById('gv-t')?.focus(),60)}
else if(a==='editar'){const r=X.find(x=>x.id===b.dataset.id);if(!r)return;GV.form=gvFormDe(r);render();setTimeout(()=>document.getElementById('gv-t')?.focus(),60)}
else if(a==='cancelar'){GV.form=null;render()}
else if(a==='excluir'){if(conf2('Excluir esta gravação? Esta ação não pode ser desfeita.'))gvExcluir(b.dataset.id)}
else if(a==='editlink'){const r=X.find(x=>x.id===b.dataset.id);GV.linkEd=b.dataset.id;GV.linkTxt=r?.url||'';render();setTimeout(()=>document.getElementById('gv-lk')?.focus(),60)}
else if(a==='cancel-link'){GV.linkEd=null;render()}
else if(a==='blocos')gvBlocos()});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-gv-form]'),l=e.target.closest('[data-gv-link]');
if(f){e.preventDefault();gvSalvar()}else if(l){e.preventDefault();gvSalvarLink(l.dataset.gvLink,GV.linkTxt)}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='gv-lk'){GV.linkTxt=t.value;return}if(t.id==='gv-tq'){GV.tq=t.value;render();return}if(t.dataset&&t.dataset.gvF&&GV.form)GV.form[t.dataset.gvF]=t.value});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='gv-trf'&&GV.form&&t.files&&t.files[0]){gvLerArquivo(t.files[0]);return}if(!GV.form)return;if(t.id==='gv-sisadd'){if(t.value&&!GV.form.sis.includes(t.value))GV.form.sis=[...GV.form.sis,t.value];render();setTimeout(()=>document.getElementById('gv-sisadd')?.focus(),40);return}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-gv-sisrm]');if(b&&GV.form){GV.form.sis=GV.form.sis.filter(x=>x!==b.dataset.gvSisrm);render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(GV.form&&document.querySelector('.gv-form')){GV.form=null;render()}else if(GV.linkEd&&document.querySelector('.gv-lk')){GV.linkEd=null;render()}}});
/* ---- leitura da transcrição em Word (.docx), PDF, .vtt, .srt e .txt ---- */
async function gvInflar(u8){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(ds.readable).arrayBuffer())}
function gvXmlTexto(x){return x.replace(/<w:tab\/>/g,' ').replace(/<w:br[^>]*\/>/g,'\n').replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&')}
async function gvDocxTexto(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let e=-1;
for(let i=u.length-22;i>=Math.max(0,u.length-65558);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}
if(e<0)throw new Error('zip');
const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);
for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)break;
const met=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
const nome=new TextDecoder().decode(u.subarray(p+46,p+46+nl));
if(nome==='word/document.xml'){const ini=off+30+dv.getUint16(off+26,true)+dv.getUint16(off+28,true),dados=u.subarray(ini,ini+csz);
return gvXmlTexto(new TextDecoder().decode(met===0?dados:await gvInflar(dados)))}
p+=46+nl+xl+cl}
throw new Error('sem document.xml')}
let gvPdfLib=null;
async function gvPdfJs(){if(gvPdfLib)return gvPdfLib;const base='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
await new Promise((ok,er)=>{const s=document.createElement('script');s.src=base+'pdf.min.js';s.onload=ok;s.onerror=()=>er(new Error('lib'));document.head.appendChild(s)});
const w=await(await fetch(base+'pdf.worker.min.js')).text();
window.pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([w],{type:'text/javascript'}));gvPdfLib=window.pdfjsLib;return gvPdfLib}
async function gvPdfTexto(buf){const lib=await gvPdfJs(),doc=await lib.getDocument({data:new Uint8Array(buf)}).promise,out=[];
for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i),c=await pg.getTextContent();let y=null,lin='';
for(const it of c.items){if(it.str===undefined)continue;const yy=it.transform[5];if(y!==null&&Math.abs(yy-y)>3){out.push(lin);lin=''}y=yy;lin+=it.str+(it.hasEOL?'\n':'')}
out.push(lin)}return out.join('\n')}
async function gvExtrair(f0){const nome=f0.name,ext=(nome.split('.').pop()||'').toLowerCase();
if(!['docx','pdf','vtt','srt','txt'].includes(ext)){toast('Formato não aceito. Envie Word (.docx), PDF, .vtt, .srt ou .txt.');return null}
if(f0.size>10e6){toast('Arquivo grande demais (máximo 10 MB).');return null}
toast('Lendo o arquivo…');let texto='';
try{if(ext==='docx')texto=await gvDocxTexto(await f0.arrayBuffer());else if(ext==='pdf')texto=await gvPdfTexto(await f0.arrayBuffer());else texto=await f0.text()}
catch(e){toast(ext==='pdf'?'Não consegui ler o PDF (a leitura precisa de internet). Tente o Word ou o .vtt.':'Não consegui ler o arquivo. Se for um .doc antigo, salve como .docx.');return null}
const ti=gvTrNorm(texto);if(!ti.falas){toast('Não reconheci horários na transcrição. Use a transcrição do Teams, com os horários.');return null}
return{texto,ti}}
async function gvLerArquivo(f0){if(!GV.form)return;const r=await gvExtrair(f0);if(!r)return;const f=GV.form;if(!f)return;f.tr=r.texto;f.arq=f0.name;f.nfal=r.ti.falas;render();toast(`Arquivo lido: ${r.ti.falas} falas reconhecidas. Agora use o Mapear com IA.`)}

document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('[data-gv-drop]');if(d){e.preventDefault();d.classList.add('arrasta')}});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('[data-gv-drop]');if(d)d.classList.remove('arrasta')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('[data-gv-drop]');if(!d)return;e.preventDefault();d.classList.remove('arrasta');const f0=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f0)gvLerArquivo(f0)});

/* ================= v10: teste de mapeamento por IA com o Groq, direto do navegador =================
   A chave é digitada pela pessoa, fica só na memória da aba e nunca é salva (nem no navegador, nem no banco).
   O texto enviado é a transcrição já anonimizada (falantes e dados sensíveis ocultados por gvTrNorm). */
const GQ_LS='po-groq-chave';
let gqSalva='';try{gqSalva=localStorage.getItem(GQ_LS)||''}catch(e){}
const GQ={chave:gqSalva,lembrar:!!gqSalva,modelo:'openai/gpt-oss-120b',ciente:false,rodando:false,msg:'',abort:null};
const GQ_MODELOS=[['openai/gpt-oss-120b','GPT-OSS 120B (melhor qualidade)'],['openai/gpt-oss-20b','GPT-OSS 20B (mais rápido, qualidade menor)']];
const GQ_URL='https://api.groq.com/openai/v1/chat/completions';
function gvIaPainel(){return`<details class="gv-ia" ${GQ.rodando||GQ.msg||!(GV.form&&GV.form.caps.trim())?'open':''}><summary>Mapear com IA (teste com Groq)</summary><div class="gv-iab">
<p class="cap3">A transcrição, já com os falantes anonimizados e os dados ocultados, é enviada ao serviço externo Groq. A chave que você digitar fica só neste navegador: some ao recarregar a página, a menos que você marque "Lembrar a chave". Ela nunca vai para o site nem para o banco. Para o primeiro teste, use uma transcrição sem dados reais.</p>
<div class="mp-2"><div><label class="ia-lbl" for="gq-k">Chave da API do Groq</label><input id="gq-k" class="ia-in" type="password" autocomplete="off" spellcheck="false" value="${esc(GQ.chave)}" placeholder="gsk_…"></div><div><label class="ia-lbl" for="gq-m">Modelo</label><select id="gq-m" class="sel4">${GQ_MODELOS.map(([k,n])=>`<option value="${k}" ${GQ.modelo===k?'selected':''}>${esc(n)}</option>`).join('')}</select></div></div>
<label class="gv-ok"><input type="checkbox" id="gq-l" ${GQ.lembrar?'checked':''}> Lembrar a chave neste navegador (só use em computador seu)</label>
<label class="gv-ok"><input type="checkbox" id="gq-c" ${GQ.ciente?'checked':''}> Entendo que o texto da transcrição será enviado ao Groq.</label>
<div class="fx-acts"><button type="button" class="btn3 pri sm" data-gq="rodar" ${GQ.rodando?'disabled':''}>Mapear com IA</button>${GQ.rodando?'<button type="button" class="btn3 sm" data-gq="cancelar">Parar</button>':''}</div>
${GQ.msg?`<p class="cap3" role="status">${esc(GQ.msg)}</p>`:''}
<p class="cap3">Ao fim da análise, os capítulos, a duração, a descrição e a origem são preenchidos sozinhos. Confira o resultado antes de salvar: a IA pode errar o título ou o procedimento.</p></div></details>`}
const gqEsp=ms=>new Promise(r=>setTimeout(r,ms));
function gqChunks(texto,max){const ls=gvTrLinhas({transcript:texto}),out=[];let cur=[],len=0;
for(const l of ls){const s=`[${Z(l.t)}] ${l.x}`;if(len+s.length>max&&cur.length){out.push(cur);cur=[];len=0}cur.push({t:l.t,s});len+=s.length+1}
if(cur.length)out.push(cur);return out}
function gqPrompt(chunk,nomes){return`Procedimentos conhecidos:
${nomes.map(n=>'- '+n).join('\n')}

Trecho da transcrição (cada linha começa com o horário):
${chunk.map(c=>c.s).join('\n')}

Crie de 1 a 4 capítulos que cubram este trecho, em ordem. Para cada capítulo informe:
- "inicio": um horário que aparece no trecho (formato h:mm:ss ou m:ss);
- "titulo": até 80 caracteres;
- "resumo": uma ou duas frases, só com o que está dito no texto;
- "procedimento": copie EXATAMENTE um nome da lista, apenas se o capítulo ensinar esse procedimento; senão deixe vazio.
Não invente informações. Não escreva nomes de pessoas, senhas nem outros dados pessoais.
Responda só com JSON neste formato: {"capitulos":[{"inicio":"","titulo":"","resumo":"","procedimento":""}]}`}
async function gqChamar(corpo,sinal){let tent=0,sem=false;
for(;;){if(/gpt-oss/.test(corpo.model)&&!sem)corpo.reasoning_effort='low';let r;try{r=await fetch(GQ_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+GQ.chave.trim()},body:JSON.stringify(corpo),signal:sinal})}
catch(e){if(e&&e.name==='AbortError')throw e;throw new Error('Não consegui falar com o Groq. O navegador pode ter bloqueado a chamada (isso pode ocorrer dentro do visualizador do Artifact). Tente abrir o Caderno localmente.')}
if(r.status===429&&tent<4){tent++;const ra=Math.min(60,Math.max(5,Math.ceil(parseFloat(r.headers.get('retry-after'))||20)));
for(let s=ra;s>0;s--){GQ.msg=`Limite do plano gratuito do Groq atingido. Aguardando ${s}s para tentar de novo (${tent} de 4)…`;render();await gqEsp(1000);if(sinal.aborted)throw Object.assign(new Error('parado'),{name:'AbortError'})}continue}
if(r.status===400&&!sem){sem=true;delete corpo.reasoning_effort;delete corpo.response_format;continue}
if(r.status===404)throw new Error('O Groq não encontrou o modelo escolhido (a lista de modelos do Groq muda com o tempo). Escolha o outro modelo na lista e tente de novo.');
if(r.status===401)throw new Error('O Groq recusou a chave (erro 401). Confira se copiou a chave inteira e se ela ainda está ativa.');
if(!r.ok){let m='';try{m=(await r.json()).error?.message||''}catch(e){}throw new Error(`O Groq respondeu com erro ${r.status}${m?': '+m:''}`)}
return r.json()}}
function gqLer(json,chunk,nomes){let obj;try{obj=JSON.parse(json?.choices?.[0]?.message?.content||'')}catch(e){return[]}
const de=chunk[0].t,ate=chunk[chunk.length-1].t;const mapa=n=>{const k=J(n||'');return nomes.find(x=>J(x)===k)||''};
return(Array.isArray(obj?.capitulos)?obj.capitulos:[]).map(c=>({s:gvTempo(c?.inicio),titulo:String(c?.titulo||'').replace(/\s+/g,' ').trim().slice(0,140),resumo:String(c?.resumo||'').replace(/\s+/g,' ').trim().slice(0,400),proc:mapa(c?.procedimento)})).filter(c=>c.s!=null&&c.s>=de&&c.s<=ate&&c.titulo)}
async function gqRodar(){const f=GV.form;if(!f||GQ.rodando)return;
if(!/^gsk_[A-Za-z0-9_-]{20,}$/.test(GQ.chave.trim())){toast('Cole a chave do Groq (ela começa com gsk_).');return}
if(!GQ.ciente){toast('Marque a confirmação de envio do texto ao Groq.');return}
const ti=f.tr.trim()?gvTrNorm(f.tr):null;if(!ti||!ti.falas){toast('Envie o arquivo da transcrição antes.');return}
if(f.caps.trim()&&!conf2('Os capítulos atuais serão substituídos. Toque de novo para continuar.'))return;
const nomes=[...new Set([...GX,...G].map(p=>p.name))];const chunks=gqChunks(ti.texto,GQ.modelo.includes('20b')?6500:8500);
GQ.rodando=true;GQ.abort=new AbortController();const todos=[];render();
try{for(let i=0;i<chunks.length;i++){GQ.msg=`Analisando a parte ${i+1} de ${chunks.length}…`;render();
const j=await gqChamar({model:GQ.modelo,temperature:0.2,response_format:{type:'json_object'},messages:[{role:'system',content:'Você organiza transcrições de reuniões de treinamento operacional em capítulos. Responda somente com JSON válido.'},{role:'user',content:gqPrompt(chunks[i],nomes)}]},GQ.abort.signal);
todos.push(...gqLer(j,chunks[i],nomes))}
todos.sort((a,b)=>a.s-b.s);const fin=[];todos.forEach(c=>{const u=fin[fin.length-1];if(u&&c.s-u.s<30)return;fin.push(c)});
if(!fin.length){GQ.msg='O Groq respondeu, mas sem capítulos aproveitáveis. Tente de novo ou use o outro modelo.'}
else{f.caps=fin.map(c=>[Z(c.s),c.titulo.replace(/\|/g,'/'),c.resumo.replace(/\|/g,'/'),c.proc].join(' | ')).join('\n');
const mx=gvTrLinhas({transcript:ti.texto}).reduce((m,l)=>Math.max(m,l.t),0);f.dur=Z(mx+30);
f.prov=(`Gravação de ${Fe(f.data)}. Capítulos e descrição sugeridos por IA (Groq)${f.arq?` a partir do arquivo "${f.arq}"`:''} e revisados por uma pessoa.`).slice(0,400);
try{GQ.msg='Gerando a descrição…';render();const jd=await gqChamar({model:GQ.modelo,temperature:0.2,response_format:{type:'json_object'},messages:[{role:'system',content:'Você resume gravações de treinamento operacional. Responda somente com JSON válido.'},{role:'user',content:`Capítulos de uma gravação de treinamento:\n${fin.map(c=>`- ${c.titulo}: ${c.resumo}`).join('\n')}\n\nEscreva uma descrição de uma ou duas frases (até 400 caracteres) sobre o que a gravação ensina, só com o que está nos capítulos. Não escreva nomes de pessoas nem dados pessoais. Responda só com JSON: {"descricao":""}`}]},GQ.abort.signal);
const dsc=String(JSON.parse(jd?.choices?.[0]?.message?.content||'{}').descricao||'').replace(/\s+/g,' ').trim().slice(0,600);if(dsc)f.desc=dsc}catch(e){if(e&&e.name==='AbortError')throw e}
GQ.msg=`Pronto: ${fin.length} capítulos sugeridos (${chunks.length} ${chunks.length===1?'parte analisada':'partes analisadas'}). Revise antes de salvar.`}}
catch(e){GQ.msg=e&&e.name==='AbortError'?'Mapeamento interrompido.':(e.message||'Falha ao falar com o Groq.')}
GQ.rodando=false;GQ.abort=null;render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-gq]');if(!b)return;if(b.dataset.gq==='rodar')gqRodar();else if(b.dataset.gq==='cancelar'&&GQ.abort)GQ.abort.abort()});
const gqGuardar=()=>{try{if(GQ.lembrar&&GQ.chave.trim())localStorage.setItem(GQ_LS,GQ.chave.trim());else localStorage.removeItem(GQ_LS)}catch(e){}};
document.addEventListener('input',e=>{if(e.target.id==='gq-k'){GQ.chave=e.target.value;gqGuardar()}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='gq-m')GQ.modelo=t.value;else if(t.id==='gq-c')GQ.ciente=t.checked;else if(t.id==='gq-l'){GQ.lembrar=t.checked;gqGuardar();toast(t.checked?'Chave lembrada neste navegador.':'Chave esquecida.')}});

/* ================= v11: tela de entrada (login em tela cheia) =================
   Só vale com o Supabase ligado. Sem sessão, o sistema não é mostrado: aparece só esta tela.
   Atenção: isto esconde a interface, mas não protege o conteúdo que ainda está dentro do HTML.
   A proteção real dos dados vem de carregar tudo do banco (com RLS) depois do login. */
const LG={carregando:false,erro:'',info:'',email:''};
const precisaLogin=()=>!DEMO&&!AUTH.user;
const lgSimbolo='<svg class="lg-sim" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="lgA" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2226C0"/><stop offset=".35" stop-color="#0054EC"/><stop offset=".85" stop-color="#00FAFB"/></linearGradient><linearGradient id="lgM" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#960A9C"/><stop offset=".4" stop-color="#FD11A4"/><stop offset=".85" stop-color="#FD5665"/></linearGradient></defs><path d="M16 60L50 28L84 60" fill="none" stroke="url(#lgA)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 86L50 54L84 86" fill="none" stroke="url(#lgM)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function lgMensagem(m){m=String(m||'');
if(/invalid login credentials/i.test(m))return'E-mail ou senha incorretos. Confira e tente de novo.';
if(/email not confirmed/i.test(m))return'Este e-mail ainda não foi confirmado. Peça ao administrador do Fidax para confirmar o seu acesso.';
if(/rate limit|too many|over_email_send_rate_limit/i.test(m))return'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.';
if(/signups? not allowed|not found|user.*not.*found/i.test(m))return'Este e-mail não tem acesso. Peça ao administrador do Fidax.';
if(/failed to fetch|network|load failed/i.test(m))return'Não consegui falar com o servidor. Confira a internet e tente de novo.';
return'Não foi possível entrar. '+m}
function loginPagina(){
const ocupado=!AUTH.pronto&&!AUTH.erro;
let corpo;
if(ocupado)corpo=`<p class="lg-st" role="status"><span class="lg-spin" aria-hidden="true"></span>Conectando…</p>`;
else if(AUTH.erro)corpo=`<div class="lg-err" role="alert"><b>Sem conexão com o servidor</b><span>${esc(AUTH.erro)}</span></div><div class="lg-acts"><button type="button" class="lg-btn" data-lg="recarregar">Tentar de novo</button></div>`;
else corpo=`<form class="lg-form" data-lg-form="entrar" autocomplete="on" novalidate>
<label class="lg-lbl" for="lg-email">E-mail</label>
<input id="lg-email" class="lg-in" type="email" name="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="nome@empresa.com" value="${esc(LG.email)}" required ${LG.carregando?'disabled':''}>
<label class="lg-lbl" for="lg-senha">Senha</label>
<div class="lg-pw"><input id="lg-senha" class="lg-in" type="password" name="senha" autocomplete="current-password" placeholder="Digite a sua senha" required ${LG.carregando?'disabled':''}><button type="button" class="lg-eye" data-lg="ver" aria-label="Mostrar a senha" aria-pressed="false">Mostrar</button></div>
<div class="lg-msg" role="alert" aria-live="assertive">${LG.erro?esc(LG.erro):''}</div>
${LG.info?`<div class="lg-ok" role="status">${esc(LG.info)}</div>`:''}
<button class="lg-btn" type="submit" ${LG.carregando?'disabled':''}>${LG.carregando?'<span class="lg-spin" aria-hidden="true"></span>Entrando…':'Entrar'}</button>
<button class="lg-lnk" type="button" data-lg="magic" ${LG.carregando?'disabled':''}>Esqueci a senha: entrar com um link enviado ao meu e-mail</button>
</form>`;
return`<div class="lgn" role="main"><section class="lg-brand" aria-label="Fidax"><div class="lg-bg" aria-hidden="true"><i class="lg-b lg-b1"></i><i class="lg-b lg-b2"></i><i class="lg-b lg-b3"></i></div><div class="lg-brand-in">${lgSimbolo}<h1 class="lg-nome">Fidax</h1><p class="lg-tag">Caderno Técnico Operacional</p><p class="lg-txt">Processos, gravações e demandas do time em um só lugar.</p></div><p class="lg-by">Faiston · uso interno</p></section>
<section class="lg-card"><div class="lg-box"><div class="lg-mini">${lgSimbolo}<b>Fidax</b></div><h2 class="lg-tt">Entrar</h2><p class="lg-sub">Use o e-mail e a senha que o administrador criou para você.</p>${corpo}<p class="lg-aj">Acesso restrito a colaboradores autorizados. Sem acesso? Peça ao administrador do Fidax.</p></div></section></div>`}
function renderLogin(){document.title='Entrar · Fidax';app.innerHTML=loginPagina();
const e=document.getElementById('lg-email'),s=document.getElementById('lg-senha');if(e&&!e.disabled){(LG.email?s:e)?.focus()}}
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-lg-form="entrar"]');if(!f)return;e.preventDefault();if(LG.carregando)return;
const email=f.email.value.trim(),senha=f.senha.value;LG.email=email;LG.info='';
if(!email||!senha){LG.erro=!email?'Informe o e-mail.':'Informe a senha.';renderLogin();return}
LG.carregando=true;LG.erro='';renderLogin();
try{const{error}=await SB.auth.signInWithPassword({email,password:senha});LG.carregando=false;
if(error){LG.erro=lgMensagem(error.message);renderLogin();const s=document.getElementById('lg-senha');if(s)s.focus()}
else{LG.erro='';LG.email=''}}
catch(err){LG.carregando=false;LG.erro=lgMensagem(err&&err.message);renderLogin()}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-lg]');if(!b)return;const a=b.dataset.lg;
if(a==='ver'){const i=document.getElementById('lg-senha');if(!i)return;const mostrar=i.type==='password';i.type=mostrar?'text':'password';b.textContent=mostrar?'Ocultar':'Mostrar';b.setAttribute('aria-pressed',String(mostrar));b.setAttribute('aria-label',mostrar?'Ocultar a senha':'Mostrar a senha')}
else if(a==='recarregar'){location.reload()}
else if(a==='magic'){const f=b.closest('form'),email=f.email.value.trim();LG.email=email;if(!email){LG.erro='Informe o e-mail para receber o link.';LG.info='';renderLogin();return}
LG.carregando=true;LG.erro='';LG.info='';renderLogin();
try{const{error}=await SB.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:location.href.split('#')[0]}});LG.carregando=false;
if(error){LG.erro=lgMensagem(error.message)}else{LG.info='Se este e-mail tem acesso, o link chegou na caixa de entrada. Abra o link neste mesmo navegador.'}renderLogin()}
catch(err){LG.carregando=false;LG.erro=lgMensagem(err&&err.message);renderLogin()}}});

I3.book='<path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6v13"/><path d="M12 6v13"/><path d="M21 6v13"/>';
I3.rocket='<path d="M4 13a8 8 0 0 1 7 7a6 6 0 0 0 3-5a9 9 0 0 0 6-8a3 3 0 0 0-3-3a9 9 0 0 0-8 6a6 6 0 0 0-5 3"/><path d="M7 14a6 6 0 0 0-3 6a6 6 0 0 0 6-3"/><circle cx="15" cy="9" r="1"/>';
/* ================= v12: peças do novo visual ================= */
/* ícones dos cabeçalhos de página (usa os mesmos ícones do menu) */
(function(){try{const cores={inicio:'v',procedimentos:'v',demandas:'v',gravacoes:'v',sistemas:'v','linha-do-tempo':'b',dados:'b',pendencias:'v',cobertura:'v',ajuda:'v'};
const extra={ajuda:'help'};let css='';
SEC.concat([['ajuda','Ajuda','help'],['sistemas','Sistemas','sys'],['gravacoes','Gravações','play'],['dados','Dados',"data"],['procedimentos','Procedimentos',"list"]]).forEach(([k,,i])=>{const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I3[i]||''}</svg>`;
css+=`.pg-${k} .h4x::before,.pg-${k}>.ph3:first-child::before{display:block;background-image:url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}"),var(--rd-g)}`});
const st=document.createElement('style');st.id='rd-icons';st.textContent=css;document.head.appendChild(st)}catch(e){}})();

/* cartão de número: itens {i:ícone, t:rótulo, n:valor, s:legenda, c:cor v|b|g|m|o|r} */
const rdKpis=it=>`<div class="rd-kpis">${it.map(x=>`<div class="rd-kpi"><span class="rd-ki ${x.c||'v'}">${ic(x.i)}</span><div class="rd-kt"><small>${esc(x.t)}</small><b>${esc(String(x.n))}</b>${x.s?`<em>${esc(x.s)}</em>`:''}</div></div>`).join('')}</div>`;
/* chip do usuário no topo: só iniciais, nome (se houver) e papel; nunca mostra o e-mail */
function rdUser(){const L={leitor:'Leitor',editor:'Editor',revisor:'Revisor',admin:'Administrador'};
if(DEMO)return`<span class="rd-user" title="Modo demonstração"><span class="rd-av">D</span><span class="rd-un"><b>Demonstração</b><small>Dados só neste navegador</small></span></span>`;
if(!AUTH.user)return'';const nome=(AUTH.nome||'').trim();const ini=(nome?nome.split(/\s+/).map(x=>x[0]).slice(0,2).join(''):'U').toUpperCase();
return`<span class="rd-user"><span class="rd-av">${esc(ini)}</span><span class="rd-un"><b>${esc(nome||'Minha conta')}</b><small>${esc(L[AUTH.papel]||AUTH.papel||'')}</small></span></span>`}

/* ================= v12 (parte 2): números reais e início como Visão Executiva ================= */
const rdProcsTodos=()=>[...G,...(typeof GX!=='undefined'?GX:[])];
const rdPassos=ps=>{const c={CONFIRMADO:0,INFERIDO:0,PENDENTE:0};ps.forEach(p=>p.steps.forEach(s=>{if(c[s.validation]!=null)c[s.validation]++}));return c};
function rdKpisProc(){const ps=rdProcsTodos(),conf=ps.filter(p=>p.steps.length&&p.steps.every(s=>s.validation==='CONFIRMADO')).length,pend=ps.filter(p=>p.steps.some(s=>s.validation==='PENDENTE')).length,rev=GX.filter(p=>p.status==='em_revisao').length;
return rdKpis([{i:'list',t:'Procedimentos',n:ps.length,s:`${G.length} do catálogo · ${GX.length} do time`,c:'v'},{i:'check',t:'Confirmados',n:conf,s:'100% dos passos',c:'g'},{i:'flag',t:'Com passos a confirmar',n:pend,s:'ainda há pendências',c:'o'},{i:'edit',t:'Em revisão',n:rev,s:'criados pelo time',c:'b'}])}
function rdKpisGrav(){const n=X.length,leg=X.filter(e=>e.hasTranscript).length,caps=X.reduce((a,e)=>a+((e.chapters||[]).length),0),dur=X.reduce((a,e)=>a+(e.durationSeconds||0),0);
const h=Math.floor(dur/3600),m=Math.round(dur%3600/60);
return rdKpis([{i:'play',t:'Gravações',n:n,s:dur?`${h}h${String(m).padStart(2,'0')} de conteúdo`:'',c:'v'},{i:'check',t:'Com legenda',n:leg,s:n?`${Math.round(leg/n*100)}% do total`:'',c:'g'},{i:'list',t:'Capítulos mapeados',n:caps,s:'com horário e procedimento',c:'b'},{i:'tpl',t:'Procedimentos',n:G.length,s:'gerados pelas gravações',c:'m'}])}
function rdKpisSis(rows){const ps=rows.reduce((a,x)=>a+x.ps.length,0),passos=rows.reduce((a,x)=>a+x.ps.reduce((b,p)=>b+p.steps.length,0),0);
return rdKpis([{i:'sys',t:'Sistemas',n:at.length,s:'aparecem nas gravações',c:'v'},{i:'list',t:'Procedimentos',n:ps,s:'no catálogo',c:'b'},{i:'play',t:'Gravações',n:X.length,s:'como fonte',c:'g'},{i:'check',t:'Passos mapeados',n:passos,s:'com validação',c:'m'}])}
function rdKpisDem(todos){const conc=todos.filter(c=>c.concluida).length,ab=todos.length-conc,atr=todos.filter(atrasado).length;
return rdKpis([{i:'task',t:'Demandas',n:todos.length,s:'neste quadro',c:'v'},{i:'check',t:'Concluídas',n:conc,s:todos.length?`${Math.round(conc/todos.length*100)}% do total`:'',c:'g'},{i:'clock',t:'Em aberto',n:ab,s:'ainda sem conclusão',c:'b'},{i:'flag',t:'Atrasadas',n:atr,s:'prazo vencido',c:atr?'r':'o'}])}

function rdBarras(it){const m=Math.max(1,...it.map(x=>x.n));return`<ul class="rd-bars">${it.map(x=>`<li><span class="rd-bn" title="${esc(x.t)}">${esc(x.t)}</span><span class="rd-bt"><i style="width:${Math.max(3,Math.round(x.n/m*100))}%"></i></span><b>${x.n}</b></li>`).join('')}</ul>`}
function rdAgo(ts){const m=Math.max(0,Math.round((Date.now()-ts)/60000));return m<1?'agora':m<60?`há ${m} min`:m<1440?`há ${Math.round(m/60)} h`:`há ${Math.round(m/1440)} d`}
function homeView(){if((DEMO||AUTH.user)&&!DM.carregado)carregarDM();
const ps=rdProcsTodos(),pass=rdPassos(G),tot=pass.CONFIRMADO+pass.INFERIDO+pass.PENDENTE||1,pct=Math.round(pass.CONFIRMADO/tot*100);
const sysRows=at.map(e=>({t:e.name,n:G.filter(p=>p.system===e.id).reduce((a,p)=>a+p.steps.length,0)})).filter(x=>x.n).sort((a,b)=>b.n-a.n);
const sysCount=at.map(e=>({e,n:G.filter(p=>p.system===e.id).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n);
const chips=[['Desmobilização','desmobilizacao'],['Projeto','projeto'],['Abertura de loja','abertura loja'],['Consultar saldo','saldo'],['Acompanhar chamado','acompanhar chamado'],...sysCount.slice(0,4).map(x=>[x.e.name,x.e.name])];
const dmOk=DM.carregado,todosD=dmOk?todosCartoes():[],qd=dmOk?quadroAtual():null,tq=qd?todosD.filter(c=>c.quadro_id===qd.id):[];
const demPorLista=qd?listasDe(qd.id).map(l=>({t:l.nome,n:tq.filter(c=>c.lista_id===l.id).length})):[];
const prox=todosD.filter(c=>!c.concluida&&c.prazo).sort((a,b)=>a.prazo.localeCompare(b.prazo)).slice(0,4);
const mes=['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];
const rec=ST.rec.map(r=>({r,p:lt(r.id)})).filter(x=>x.p).slice(0,5);
const quick=[['file','Novo procedimento','#/caderno?aba=procedimentos&novo=1'],['task','Demandas','#/caderno?aba=demandas'],['play','Gravações','#/caderno?aba=gravacoes'],['map','Mapa de lojas','#/caderno?aba=linha-do-tempo'],['sys','Sistemas','#/caderno?aba=sistemas']];
const kp=rdKpis([{i:'list',t:'Procedimentos',n:ps.length,s:`${G.length} do catálogo · ${GX.length} do time`,c:'v'},{i:'play',t:'Gravações',n:X.length,s:'como fonte dos processos',c:'b'},{i:'task',t:'Demandas',n:dmOk?todosD.length:'…',s:dmOk?`${todosD.filter(c=>!c.concluida).length} em aberto`:'carregando',c:'m'},{i:'pie',t:'Cobertura',n:pct+'%',s:'dos passos confirmados',c:'g'}]);
return`<section class="rd-home">${hd4('Panorama','Visão Executiva',`Panorama do Caderno: processos, gravações, demandas e atividades do time. ${esc(today())}.`)}
<div class="rd-box rd-ask"><div class="ask3"><label for="ask-q" class="sr3">Descreva o que você precisa fazer</label>${ic('search')}<input id="ask-q" type="text" autocomplete="off" spellcheck="false" value="${esc(askQ)}" placeholder="O que você precisa fazer? Ex.: pedir usuário para loja nova, saldo de PEP…" aria-describedby="ask-hint" aria-controls="ask-res"><kbd id="ask-hint">Enter abre</kbd></div>
<div class="ask-chips" aria-label="Sugestões">${chips.map(([l,v])=>`<button type="button" class="chip3" data-ask="${esc(v)}">${esc(l)}</button>`).join('')}</div><div id="ask-res" aria-live="polite">${askResults()}</div></div>
${kp}
<div class="rd-g3">
<section class="rd-box"><h2>${ic('sys')}Cobertura por sistema<a href="#/caderno?aba=sistemas">Ver sistemas</a></h2>${sysRows.length?rdBarras(sysRows.slice(0,6)):'<p class="cap3">Sem dados.</p>'}<p class="cap3">Passos mapeados em cada sistema.</p></section>
<section class="rd-box"><h2>${ic('pie')}Status dos passos</h2><div class="rd-don">${donut(pass)}<ul class="rd-lg"><li><i class="ok"></i>Confirmado <b>${pass.CONFIRMADO}</b></li><li><i class="warn"></i>Inferido <b>${pass.INFERIDO}</b></li><li><i class="bad"></i>Pendente <b>${pass.PENDENTE}</b></li></ul></div></section>
<section class="rd-box"><h2>${ic('task')}Demandas por lista<a href="#/caderno?aba=demandas">Abrir quadro</a></h2>${!dmOk?'<p class="cap3" role="status">Carregando…</p>':demPorLista.length?rdBarras(demPorLista):'<p class="cap3">Nenhum quadro ainda. Crie o primeiro em Demandas.</p>'}</section>
</div>
<div class="rd-g2">
<section class="rd-box"><h2>${ic('clock')}Vistos recentemente</h2>${rec.length?`<ul class="rd-lst">${rec.map(({r,p})=>`<li><a href="#/caderno?aba=inicio&p=${encodeURIComponent(p.id)}&passo=${r.passo||1}"><span class="rd-lt"><b>${esc(p.name)}</b><small>${esc(W(p.system).name)} · passo ${r.passo||1}</small></span><span class="rd-ts">${rdAgo(r.ts)}</span></a></li>`).join('')}</ul>`:'<p class="cap3">Os procedimentos que você abrir aparecem aqui. A lista fica só neste navegador.</p>'}</section>
<section class="rd-box"><h2>${ic('cal')}Próximos prazos<a href="#/caderno?aba=demandas&vista=calendario">Calendário</a></h2>${!dmOk?'<p class="cap3" role="status">Carregando…</p>':prox.length?`<ul class="rd-lst">${prox.map(c=>{const [y,m,d]=c.prazo.split('-');return`<li><a href="#/caderno?aba=demandas"><span class="rd-dt"><b>${d}</b><small>${mes[+m-1]}</small></span><span class="rd-lt"><b>${esc(c.titulo)}</b><small>${atrasado(c)?'Atrasado':'No prazo'}</small></span></a></li>`}).join('')}</ul>`:'<p class="cap3">Nenhum cartão em aberto com prazo.</p>'}</section>
</div>
<section class="rd-box"><h2>${ic('arrow')}Acesso rápido</h2><div class="rd-quick">${quick.map(([i,l,h])=>`<a href="${h}">${ic(i)}<span>${l}</span></a>`).join('')}</div></section>
</section>`}

/* ================= v13: Procedimentos e Sistemas mais próximos dos desenhos ================= */
const rdCor=id=>{let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))%6;return h};
function rdQ(q,over){const p=new URLSearchParams(q.toString());Object.entries(over).forEach(([k,v])=>{if(v==null||v==='')p.delete(k);else p.set(k,String(v))});return'#/caderno?'+p.toString()}
function rdPaginas(q,chave,pag,total,por){const n=Math.max(1,Math.ceil(total/por));if(n<=1)return'';
const link=(i,t,cl='',dis=false)=>dis?`<span class="pg2-b dis ${cl}">${t}</span>`:`<a class="pg2-b ${cl}" href="${rdQ(q,{[chave]:i===1?null:i})}">${t}</a>`;
const nums=[];for(let i=1;i<=n;i++){if(i===1||i===n||Math.abs(i-pag)<=1)nums.push(i);else if(nums[nums.length-1]!=='…')nums.push('…')}
return`<nav class="pg2" aria-label="Páginas">${link(pag-1,'← Anterior','ant',pag<=1)}${nums.map(i=>i==='…'?'<span class="pg2-e">…</span>':link(i,i,i===pag?'on':'')).join('')}${link(pag+1,'Próxima →','prox',pag>=n)}</nav>`}

/* ---- resumo horizontal do fluxo (aparece dentro de cada processo na aba Sistemas) ---- */
function flxMini(p){const v={CONFIRMADO:'ok',INFERIDO:'warn',PENDENTE:'bad'};
const nos=p.steps.map((s,i)=>`<span class="fm-n ${FLX_FORMA[s.action]||'a'} ${v[s.validation]||''}" title="${esc(s.title)}"><i>${i+1}</i><span>${esc(flxCorta(s.title,38))}</span></span>`).join('<span class="fm-ar" aria-hidden="true"></span>');
return`<div class="fm" role="img" aria-label="Resumo do fluxo com ${p.steps.length} passos"><span class="fm-s" title="Início"></span><span class="fm-ar" aria-hidden="true"></span>${nos}<span class="fm-ar" aria-hidden="true"></span><span class="fm-e" title="Fim"></span></div>`}

/* ---- Procedimentos: abas, filtros, cartões em grade e páginas ---- */
const PC_POR=12;
function procFiltra(lista,f,q,terms,ehTime){const recIds=ST.rec.map(r=>r.id);const vista=f.vista;
return lista.filter(p=>{if(vista==='favoritos'&&!isFav(p.id))return false;if(vista==='recentes'&&!recIds.includes(p.id))return false;if(vista==='time'&&!ehTime)return false;
if(f.system&&p.system!==f.system&&!(typeof svIds==='function'&&svIds(f.system,'procedimento').includes(p.id)))return false;if(f.categoria&&(p.category||p.categoria||'')!==f.categoria)return false;if(f.validation&&overall(p)!==f.validation)return false;
if(!ehTime){if(f.flow&&p.flow!==f.flow)return false;if(f.recording&&K(p)!==f.recording)return false}else if(f.flow||f.recording)return false;
if(!terms.length)return true;const h=J([W(p.system).name,p.name,p.objective,p.category??'',p.subcategory??'',...(p.keywords||[]),...(p.path||[]),...p.steps.flatMap(s=>[s.title,s.body??'',s.value??''])].join(' '));return terms.every(t=>h.includes(t))})}
function procCard2(p,ehTime){const n=p.steps.length,d=ehTime?0:doneCount(p),r=ehTime?0:resumeIdx(p),fav=isFav(p.id);
const v=overall(p),cl={CONFIRMADO:'ok',INFERIDO:'warn',PENDENTE:'bad'}[v]||'';
const chip=ehTime?stChip(p.status):badge(v);
const fonte=ehTime?(p.codigo||'do time'):(p.recording&&Ae[K(p)]?Ae[K(p)]:'');
return`<li class="pc2 ${ehTime?'time':cl}"><button type="button" class="pc2-m" ${dn({p:p.id,passo:String(d&&d<n?r+1:1)})}><span class="pc2-t"><span class="pc2-sys sc${rdCor(p.system)}">${esc(W(p.system).name)}</span><span class="pc2-st">${chip}</span></span><span class="pc2-n">${esc(p.name)}</span><span class="pc2-o">${esc(p.objective||'')}</span>${d?`<span class="mini-prog"><span class="track"><span class="fill" style="display:block;width:${d/n*100}%"></span></span>${d===n?'Concluído':`${d} de ${n} passos`}</span>`:''}<span class="pc2-f"><span>${ic('list')}${n} passo${n===1?'':'s'}</span>${fonte?`<span>${ic('play')}${esc(fonte)}</span>`:''}<span class="pc2-go" aria-hidden="true">${ic('arrow')}</span></span></button><button type="button" class="star-btn" data-act="fav" data-id="${esc(p.id)}" aria-pressed="${fav}" aria-label="${fav?'Remover dos favoritos':'Adicionar aos favoritos'}: ${esc(p.name)}" title="${fav?'Remover dos favoritos':'Favoritar'}">${fav?'★':'☆'}</button></li>`}
function procNovo(q){
const vistas=['todos','favoritos','recentes','time'];
const f={query:q.get('q')??'',vista:vistas.includes(q.get('vista'))?q.get('vista'):'todos',system:at.some(s=>s.id===q.get('sistema'))?q.get('sistema'):'',validation:WE.includes(q.get('estado'))?q.get('estado'):'',flow:Xe.includes(q.get('fluxo'))?q.get('fluxo'):'',recording:X.some(r=>r.id===q.get('origem'))?q.get('origem'):'',categoria:q.get('categoria')||''};
const terms=J(f.query).split(/\s+/).filter(Boolean);
const cat=procFiltra(G,f,q,terms,false),tim=procFiltra(GX,f,q,terms,true);lastList=cat;
const itens=[...tim.map(p=>({p,t:true})),...cat.map(p=>({p,t:false}))];
const total=itens.length,pag=Math.min(Math.max(1,Number(q.get('pag')||1)||1),Math.max(1,Math.ceil(total/PC_POR)));
const vis=itens.slice((pag-1)*PC_POR,pag*PC_POR);
const cats=[...new Set([...G,...GX].map(p=>p.category||'').filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
const nRec=new Set(ST.rec.map(r=>r.id).filter(id=>lt(id))).size;
const tabs=[['todos','Todos',G.length+GX.length,'list'],['favoritos','Favoritos',ST.fav.filter(id=>lt(id)).length,'star'],['recentes','Recentes',nRec,'clock']];
const pode=(DEMO||AUTH.user)&&(DEMO||podeEditar());
const novo=pode?`<a class="btn3 pri big" href="#/caderno?aba=procedimentos&novo=1" data-ia="novo">${ic('plus')}Novo procedimento</a>`:'';
const maisAtivos=!!(f.flow||f.recording);
return`${AUTH.erro?`<div class="rd-conn">${contaBox()}</div>`:''}
<div class="pc2-bar"><div class="pc2-tabs" role="tablist" aria-label="Visões">${tabs.map(([k,l,n,i])=>`<a role="tab" aria-selected="${f.vista===k}" class="pc2-tab ${f.vista===k?'on':''}" href="${rdQ(q,{vista:k==='todos'?null:k,pag:null})}">${ic(i)}${l} <b>${n}</b></a>`).join('')}</div>${novo}</div>
<form role="search" aria-label="Pesquisar procedimentos" onsubmit="return false" class="pc2-filt"><div class="pc2-q"><label class="label" for="caderno-busca">Pesquisar</label>${search('caderno-busca','Buscar procedimento, sistema, palavra-chave…',f.query)}</div>${select('caderno-sistema','Sistema',sysOpts(true),f.system)}${selectT('caderno-estado','Validação',valOpts,f.validation)}${select('caderno-categoria','Categoria',cats.map(c=>[c,c]),f.categoria)}<details class="pc2-mais" ${maisAtivos?'open':''}><summary>${ic('list')}Mais filtros</summary><div class="pc2-mais-b">${select('caderno-fluxo','Fluxo do SOMA',flowOpts,f.flow)}${selectT('caderno-origem','Fonte (opcional)',[['zamp-expansao-2026-10-30','F-06 · 30/10'],['celula-zamp-2026-11-03','F-07 · 03/11'],['treinamento-zamp-2026-11-04','F-08 · 04/11']],f.recording)}</div></details></form>
<div class="list-bar"><p class="text-sm text-muted-foreground" role="status">${total} procedimento${total===1?'':'s'}${total?` · mostrando ${(pag-1)*PC_POR+1} a ${(pag-1)*PC_POR+vis.length}`:''}</p><div class="list-bar-actions"><button type="button" class="btn btn-outline btn-sm" data-act="csv-procs">${IC2.down}Exportar lista</button></div></div>
${vis.length===0?emptyS(f.vista==='time'?'Nenhum procedimento do time ainda':f.vista==='favoritos'?'Nenhum favorito ainda':f.vista==='recentes'?'Nada visto recentemente':'Nenhum procedimento encontrado',f.vista==='favoritos'?'Toque na estrela de um procedimento para fixá-lo aqui.':f.vista==='recentes'?'Os procedimentos que você abrir aparecem aqui, só neste navegador.':f.vista==='time'?'Use "Novo procedimento" para criar o primeiro.':'Tente outra palavra ou limpe os filtros.'):`<ul class="pc2-grid">${vis.map(x=>procCard2(x.p,x.t)).join('')}</ul>`}
${rdPaginas(q,'pag',pag,total,PC_POR)}`}
document.addEventListener('change',e=>{if(e.target.id==='caderno-categoria')nav({categoria:e.target.value||null,pag:null},{replace:true})});

/* ---- Sistemas: tabela à esquerda, fluxos horizontais à direita ---- */
const SX_POR=8;
function tabSistemas4(q){
const rows=at.map(e=>({e,ps:G.filter(p=>p.system===e.id),regs:Dt.filter(d=>d.system===e.id),caps:F.filter(f=>f.system===e.id),rel:L.filter(r=>J(`${r.source} ${r.target}`).includes(J(e.name)))})).sort((a,b)=>b.ps.length-a.ps.length||a.e.name.localeCompare(b.e.name,'pt-BR'));
const sq=J(q.get('sq')||'').trim(),stut=['com','sem'].includes(q.get('tut'))?q.get('tut'):'';
const filt=rows.filter(x=>(!sq||J(x.e.name+' '+(x.e.purpose||'')+' '+(x.e.host||'')).includes(sq))&&(!stut||(stut==='com')===(x.ps.length>0)));
const s=rows.find(x=>x.e.id===q.get('sis'))||filt[0]||rows[0],e=s.e,base=`aba=sistemas&sis=${encodeURIComponent(e.id)}`,c=stepCount(s.ps),nSteps=c.CONFIRMADO+c.INFERIDO+c.PENDENTE;
const pag=Math.min(Math.max(1,Number(q.get('spag')||1)||1),Math.max(1,Math.ceil(filt.length/SX_POR))),vis=filt.slice((pag-1)*SX_POR,pag*SX_POR);
const gravs=x=>new Set(x.regs.map(r=>r.source)).size;
const tabela=`<div class="sxt" role="table" aria-label="Sistemas"><div class="sxt-h" role="row"><span role="columnheader">Sistema</span><span role="columnheader">Proced.</span><span role="columnheader">Grav.</span><span role="columnheader" class="sxt-hv">Validação</span></div>${vis.length?vis.map(x=>{const cc=stepCount(x.ps),tt=cc.CONFIRMADO+cc.INFERIDO+cc.PENDENTE;return`<a class="sxr ${x===s?'on':''}" role="row" href="${rdQ(q,{sis:x.e.id})}" ${x===s?'aria-current="true"':''}><span class="sxr-s"><span class="av4 sc${rdCor(x.e.id)}">${esc(ini(x.e.name))}</span><span class="t"><b>${esc(x.e.name)}</b><small>${esc(flxCorta(x.e.purpose||(x.e.restricted?'Sem tutorial por segurança':'Sem tutorial'),48))}</small></span></span><span class="sxr-n">${x.ps.length}</span><span class="sxr-n">${gravs(x)}</span><span class="sxr-v">${tt?stackBar(cc,x.e.name+': '):'<small class="cap3">—</small>'}</span></a>`}).join(''):'<p class="empty4">Nenhum sistema encontrado.</p>'}</div>`;
return hd4('Ecossistema','Sistemas',`${at.length} sistemas aparecem nas gravações. Escolha um para ver os fluxos dos processos, os dados que passam por ele e as evidências.`)+rdKpisSis(rows)+
`<div class="sx2-filt"><div class="sx2-q"><label class="label" for="sx-q">Buscar</label>${search('sx-q','Buscar sistema…',q.get('sq')||'')}</div><div><label class="label" for="sx-tut">Procedimentos</label><select id="sx-tut" class="field mt-1"><option value="">Todos</option><option value="com" ${stut==='com'?'selected':''}>Com procedimentos</option><option value="sem" ${stut==='sem'?'selected':''}>Sem procedimentos</option></select></div></div>
<div class="sx"><section class="sx-list sx2-list" aria-label="Lista de sistemas">${tabela}<p class="cap3 sx2-n">Mostrando ${filt.length?(pag-1)*SX_POR+1:0} a ${(pag-1)*SX_POR+vis.length} de ${filt.length} sistemas</p>${rdPaginas(q,'spag',pag,filt.length,SX_POR)}</section>
<article class="sx-d" aria-labelledby="sx-t"><header class="sx-hd"><span class="av4 xl sc${rdCor(e.id)}">${esc(ini(e.name))}</span><div class="sx-hd-t"><h2 id="sx-t">${esc(e.name)}</h2><div class="sx-meta">${e.host?`<span class="mono3">${esc(e.host)}</span>`:''}${e.seal?`<span class="b3d mute">${esc(e.seal)}</span>`:''}${e.restricted?'<span class="b3d bad">Acesso restrito</span>':''}</div></div><span class="sx-pill">${ic('sys')}${s.ps.length} fluxo${s.ps.length===1?'':'s'} mapeado${s.ps.length===1?'':'s'}</span></header>
<p class="sx-purpose">${esc(e.purpose)}</p>
<p class="sx-chips"><span><b>${s.ps.length}</b> procedimentos</span><span><b>${nSteps}</b> passos</span><span><b>${s.regs.length}</b> registros no mapa</span><span><b>${s.caps.length}</b> capturas</span></p>
${nSteps?`<section class="sx-sec"><div class="sx-sh"><h3>Validação dos passos</h3>${legend4()}</div>${stackBar(c,e.name+': ')}<p class="cap3">${c.CONFIRMADO} confirmados · ${c.INFERIDO} inferidos · ${c.PENDENTE} pendentes</p></section>`:''}
${fluxosSecao(s.ps,e,base)}
${e.notes&&e.notes.length?`<section class="sx-sec"><h3>Como ele é usado</h3><ul class="nl4">${e.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></section>`:''}
${s.rel.length?`<section class="sx-sec"><h3>Dados que passam por aqui</h3><ul class="fl4 compact">${s.rel.map(r=>`<li><span class="nd">${esc(r.source)}</span><span class="ar"><em>${esc(r.data)}</em></span><span class="nd">${esc(r.target)}</span></li>`).join('')}</ul></section>`:''}
${s.regs.length?`<section class="sx-sec"><div class="sx-sh"><h3>Evidências nas gravações</h3></div><ol class="ev4">${s.regs.slice(0,5).map(d=>`<li><span class="mono3">${esc(d.source)} · ${esc(d.time)}</span><b>${esc(d.title)}</b></li>`).join('')}</ol>${s.regs.length>5?`<p class="cap3">+ ${s.regs.length-5} registros no mapa</p>`:''}</section>`:''}
</article></div>`}
document.addEventListener('input',e=>{if(e.target.id==='sx-q')nav({sq:e.target.value||null,spag:null},{replace:true})});
document.addEventListener('change',e=>{if(e.target.id==='sx-tut')nav({tut:e.target.value||null,spag:null},{replace:true})});

/* ================= v14: aba Implantações (ligada ao cadastro do Mapa de lojas) =================
   Mesmos dados do Mapa (LJ.l): a loja aparece aqui quando tem uma etapa de implantação.
   Pendências são cadastradas por loja (tabela implantacao_pendencias). Nada é inventado:
   números, "exige atenção" e próximas inaugurações saem dos campos cadastrados. */
const IMP={cli:'',mar:'',eta:'',ris:'',mon:'',sit:'abertas',q:'',agr:false,sel:null,ord:''};
const IMP_COR={planejamento:'#8B7DFF',aprovacao:'#5B8CFF',obras:'#B15CFF',equipamentos:'#2FB4FF',pre_inauguracao:'#16C5C0',pos_inauguracao:'#12B981'};
const PEND_CAT=[['documentacao','Documentação'],['montadora','Montadora'],['obras','Obras'],['equipamentos','Equipamentos'],['licencas','Licenças'],['outros','Outros']];
const pendCatNome=k=>(PEND_CAT.find(x=>x[0]===k)||[0,'Outros'])[1];

/* ---- pendências por loja ---- */
const PD={l:[],carregado:false,carregando:false};
const PD_KEY='po-impl-pend-demo';
const pdSalvarDemo=()=>{try{localStorage.setItem(PD_KEY,JSON.stringify({l:PD.l}))}catch(e){}};
async function carregarPD(){if(PD.carregando)return;PD.carregando=true;await new Promise(r=>setTimeout(r,0));
try{if(DEMO){PD.l=(JSON.parse(localStorage.getItem(PD_KEY)||'null')||{l:[]}).l}
else{if(!SB||!AUTH.user){PD.carregando=false;return}const r=await SB.from('implantacao_pendencias').select('*').order('prazo',{ascending:true,nullsFirst:false});if(r.error)throw r.error;PD.l=r.data}
PD.carregado=true}catch(e){const m=String(e.message||e);toast(/relation|does not exist|schema cache/i.test(m)?'O banco ainda não tem a tabela de pendências. Aplique a migração 20261114120000_implantacoes.sql no Supabase.':'Não foi possível carregar as pendências: '+m);PD.carregado=true}
PD.carregando=false;render()}
async function pdPersistir(k,dado,id){if(DEMO){pdSalvarDemo();return true}
try{let r;if(k==='ins')r=await SB.from('implantacao_pendencias').insert(dado);else if(k==='upd')r=await SB.from('implantacao_pendencias').update(dado).eq('id',id);else r=await SB.from('implantacao_pendencias').delete().eq('id',id);if(r.error)throw r.error;return true}
catch(e){toast('Não foi possível salvar: '+(e.message||e));PD.carregado=false;carregarPD();return false}}
const pdDe=l=>PD.l.filter(p=>p.loja_id===l.id);
const pdAbertas=l=>pdDe(l).filter(p=>!p.concluida);
const pdVencida=p=>!p.concluida&&p.prazo&&p.prazo<hojeISO();

/* ---- regras (só a partir do que foi cadastrado) ---- */
const impBase=()=>LJ.l.filter(l=>l.etapa);
const impDias=l=>{if(!l.inauguracao)return null;const a=new Date(l.inauguracao+'T00:00:00'),b=new Date(hojeISO()+'T00:00:00');return Math.round((a-b)/864e5)};
const impAberta=l=>l.situacao_impl!=='concluida';
const impAntes=['planejamento','aprovacao','obras','equipamentos'];
function impAtencao(l){const m=[],d=impDias(l),ab=pdAbertas(l);let sc=0;
if(ab.some(p=>p.critica)){m.push(['bad','Pendência crítica']);sc+=3}
if(l.risco==='alto'){m.push(['bad','Risco alto']);sc+=3}
if(l.escalada){m.push(['bad','Escalada']);sc+=2}
if(d!=null&&d<0&&l.etapa!=='pos_inauguracao'){m.push(['bad',`Inauguração atrasada há ${-d} dia${d===-1?'':'s'}`]);sc+=3}
else if(d!=null&&d>=0&&d<=7&&impAntes.includes(l.etapa)){m.push(['warn',d===0?'Inaugura hoje':`Inaugura em ${d} dia${d===1?'':'s'}`]);sc+=2}
if(ab.some(p=>p.categoria==='montadora'&&pdVencida(p))){m.push(['warn','Montadora atrasada']);sc+=2}
if(ab.some(p=>p.categoria==='documentacao')){m.push(['info','Documentação pendente']);sc+=1}
const venc=ab.filter(pdVencida).length;if(venc){m.push(['warn',`${venc} pendência${venc===1?'':'s'} vencida${venc===1?'':'s'}`]);sc+=1}
return{m,sc}}
function impVis(){const t=IMP.q.trim().toLowerCase();
return impBase().filter(l=>(!IMP.cli||l.cliente===IMP.cli)&&(!IMP.mar||l.marca===IMP.mar)&&(!IMP.eta||l.etapa===IMP.eta)&&(!IMP.ris||l.risco===IMP.ris)&&(!IMP.mon||l.montadora===IMP.mon)
&&(IMP.sit==='abertas'?impAberta(l):IMP.sit==='todas'?true:l.situacao_impl===IMP.sit)&&(!t||[l.nome,l.cidade,l.marca,l.cliente,l.montadora,l.uf,ufNome(l.uf)].join(' ').toLowerCase().includes(t)))}
function impDonut(it,total){const R=52,C=2*Math.PI*R;let off=0;
const seg=it.filter(x=>x.n).map(x=>{const len=x.n/total*C,s=`<circle cx="70" cy="70" r="${R}" fill="none" stroke="${x.c}" stroke-width="16" stroke-dasharray="${Math.max(0,len-2).toFixed(2)} ${(C-Math.max(0,len-2)).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"/>`;off+=len;return s}).join('');
return`<svg class="imp-don" viewBox="0 0 140 140" role="img" aria-label="${total} lojas no total"><circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--muted)" stroke-width="16"/>${seg}<text x="70" y="68" text-anchor="middle" class="imp-dn">${total}</text><text x="70" y="86" text-anchor="middle" class="imp-dl">lojas</text></svg>`}
const impBrasao=(m)=>m?`<span class="imp-br sc${rdCor(m)}" title="${esc(m)}">${esc(ini(m))}</span>`:'<span class="imp-br sem" title="Sem marca">–</span>';
const impEt=k=>k?`<span class="imp-et et-${k}">${esc(etapaNome(k))}</span>`:'';
const impRk=k=>k?`<span class="imp-rk rk-${k}">${ic('flag')}${esc(riscoNome(k))}</span>`:'<span class="cap3">—</span>';
const impSi=k=>`<span class="imp-si si-${esc(k||'aberto')}">${esc(impSitNome(k||'aberto'))}</span>`;
function impLinha(l,pode){const sel=IMP.sel===l.id,ab=pdAbertas(l),venc=ab.filter(pdVencida).length;
return`<tr class="imp-r ${sel?'on':''}" data-imp="sel" data-id="${esc(l.id)}"><td><button type="button" class="imp-rd" data-imp="sel" data-id="${esc(l.id)}" aria-pressed="${sel}" aria-label="Selecionar ${esc(l.nome)}: mostra o estado no mapa e as pendências"></button></td><td><b>${esc(l.nome)}</b>${l.escalada?' <span class="imp-tag bad">Escalada</span>':''}${l.codigo?`<small class="cap3"> cód. ${esc(l.codigo)}</small>`:''}</td><td>${esc(l.cliente||'—')}</td><td><span class="imp-m">${impBrasao(l.marca)}${esc(l.marca||'—')}</span></td><td>${esc([l.cidade,l.uf].filter(Boolean).join('/'))}</td><td>${impEt(l.etapa)}</td><td>${l.inauguracao?`<span class="imp-dt">${ic('cal')}${esc(Fe(l.inauguracao))}</span>`:'<span class="cap3">—</span>'}</td><td>${impRk(l.risco)}</td><td>${esc(l.montadora||'—')}</td><td>${impSi(l.situacao_impl)}</td><td class="imp-n ${venc?'late':''}" title="${venc?venc+' vencida(s)':''}">${ab.length}</td><td class="imp-ac">${pode?`<button type="button" class="fx-tool" data-lj="editar" data-id="${esc(l.id)}" aria-label="Editar ${esc(l.nome)}">${ic('edit')}</button>`:''}</td></tr>`}

/* ---- painel de pendências da loja selecionada ---- */
function impPendencias(l,pode){const todas=pdDe(l).sort((a,b)=>Number(a.concluida)-Number(b.concluida)||String(a.prazo||'9').localeCompare(String(b.prazo||'9')));
const itens=todas.map(p=>`<li class="pd-i ${p.concluida?'ok':''} ${pdVencida(p)?'late':''}"><label class="pd-ck"><input type="checkbox" data-pd="toggle" data-id="${esc(p.id)}" ${p.concluida?'checked':''} ${pode?'':'disabled'} aria-label="Marcar como concluída: ${esc(p.titulo)}"></label><span class="pd-t"><b>${esc(p.titulo)}</b><span class="pd-m"><span class="imp-et">${esc(pendCatNome(p.categoria))}</span>${p.critica?'<span class="imp-tag bad">Crítica</span>':''}${p.pos_inauguracao?'<span class="imp-tag info">Pós-inauguração</span>':''}${p.prazo?`<span class="imp-dt ${pdVencida(p)?'late':''}">${ic('cal')}${pdVencida(p)?'Vencida · ':''}${esc(Fe(p.prazo))}</span>`:'<span class="cap3">sem prazo</span>'}</span></span>${pode?`<button type="button" class="fx-tool" data-pd="del" data-id="${esc(p.id)}" aria-label="Excluir pendência ${esc(p.titulo)}">${ic('trash')}</button>`:''}</li>`).join('');
const form=pode?`<form class="pd-form" data-pd-form="nova" novalidate><div class="pd-f1"><label class="ia-lbl" for="pd-t">Nova pendência</label><input id="pd-t" class="ia-in" maxlength="160" placeholder="Ex.: Enviar alvará de funcionamento" autocomplete="off"></div><div><label class="ia-lbl" for="pd-c">Categoria</label><select id="pd-c" class="sel4">${PEND_CAT.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div><div><label class="ia-lbl" for="pd-p">Prazo</label><input id="pd-p" class="ia-in" type="date"></div><label class="gv-ok"><input type="checkbox" id="pd-k"> Crítica</label><label class="gv-ok"><input type="checkbox" id="pd-o"> Pós-inauguração</label><button type="submit" class="btn3 pri sm">${ic('plus')}Adicionar</button></form>`:'';
return`<section class="rd-box imp-pend" aria-label="Pendências da loja"><h2>${ic('flag')}Pendências · ${esc(l.nome)} <span class="cap3">(${todas.filter(p=>!p.concluida).length} em aberto)</span><a href="#" data-imp="sel" data-id="${esc(l.id)}" onclick="return false">Fechar</a></h2>${itens?`<ul class="pd-l">${itens}</ul>`:'<p class="cap3">Nenhuma pendência cadastrada para esta loja.</p>'}${form}</section>`}

/* ---- exemplos fictícios (só no modo demonstração) ---- */
function impExemplos(){const h=new Date(),dia=n=>isoDe(new Date(h.getFullYear(),h.getMonth(),h.getDate()+n)),agora=new Date().toISOString();
const D=[['Exemplo 01 · Campinas Norte','SP','Campinas','Marca A','Cliente 1','pre_inauguracao',3,'alto','Montadora A','ativa',true],['Exemplo 02 · Recife Centro','PE','Recife','Marca B','Cliente 1','obras',6,'alto','Montadora B','acompanhamento',false],['Exemplo 03 · Barueri','SP','Barueri','Marca C','Cliente 2','pos_inauguracao',-8,'medio','Montadora C','acompanhamento',false],['Exemplo 04 · Salvador Shopping','BA','Salvador','Marca A','Cliente 1','equipamentos',11,'medio','Montadora A','aberto',false],['Exemplo 05 · Curitiba Batel','PR','Curitiba','Marca C','Cliente 2','aprovacao',16,'baixo','Montadora C','analise',false],['Exemplo 06 · Rio Barra','RJ','Rio de Janeiro','Marca A','Cliente 1','planejamento',24,'medio','Montadora B','aberto',false],['Exemplo 07 · Belo Horizonte','MG','Belo Horizonte','Marca B','Cliente 1','obras',28,'baixo','Montadora A','ativa',false],['Exemplo 08 · Fortaleza','CE','Fortaleza','Marca B','Cliente 1','planejamento',41,'baixo','Montadora B','aberto',false],['Exemplo 09 · Brasília','DF','Brasília','Marca C','Cliente 2','aprovacao',55,'baixo','Montadora C','analise',false],['Exemplo 10 · Santos','SP','Santos','Marca A','Cliente 1','obras',-2,'medio','Montadora A','ativa',false],['Exemplo 11 · Niterói','RJ','Niterói','Marca B','Cliente 1','pos_inauguracao',-9,'baixo','Montadora B','acompanhamento',false],['Exemplo 12 · Salvador Norte','BA','Salvador','Marca C','Cliente 2','equipamentos',19,'alto','Montadora C','aberto',false]];
const velhos=new Set(LJ.l.filter(l=>/^EX-/.test(l.codigo||'')).map(l=>l.id));LJ.l=LJ.l.filter(l=>!velhos.has(l.id));PD.l=PD.l.filter(p=>!velhos.has(p.loja_id));
const ids=D.map(()=>uid());
D.forEach((x,i)=>LJ.l.push({id:ids[i],nome:x[0],uf:x[1],cidade:x[2],codigo:'EX-'+String(i+1).padStart(2,'0'),situacao:x[5]==='pos_inauguracao'?'ativa':'implantacao',observacao:'Dado fictício de exemplo',cliente:x[4],marca:x[3],etapa:x[5],inauguracao:dia(x[6]),risco:x[7],montadora:x[8],situacao_impl:x[9],escalada:x[10],criado_por:AUTH.user?.id||null,criado_em:agora}));
const P=(i,t,c,d,k,o,ok)=>PD.l.push({id:uid(),loja_id:ids[i],titulo:t,categoria:c,prazo:d==null?null:dia(d),critica:!!k,pos_inauguracao:!!o,concluida:!!ok,concluida_em:ok?agora:null,criado_por:AUTH.user?.id||null,criado_em:agora});
P(0,'Liberar ponto de energia definitivo','obras',1,true);P(0,'Enviar alvará de funcionamento','documentacao',2);P(0,'Confirmar entrega do mobiliário','montadora',-2);
P(1,'Entregar projeto aprovado à montadora','montadora',-3);P(1,'Concluir instalação elétrica','obras',2);P(1,'Registrar vistoria dos bombeiros','licencas',4);P(1,'Receber layout final','documentacao',5);P(1,'Agendar treinamento da equipe','outros',6);
P(2,'Ajustar sinalização externa','obras',3,false,true);P(2,'Conferir relatório de pós-obra','documentacao',7,false,true);
P(3,'Instalar equipamentos de cozinha','equipamentos',8);P(3,'Testar sistema de pedidos','equipamentos',9);P(3,'Receber nota fiscal dos equipamentos','documentacao',7);P(3,'Validar rede e Wi-Fi','outros',10);
P(4,'Aprovar planta com a vigilância sanitária','licencas',12);P(5,'Fechar escopo com a montadora','montadora',10);P(5,'Definir cronograma de obras','obras',14);
P(9,'Corrigir acabamento da fachada','obras',-4);P(9,'Entregar manual de operação','documentacao',-1);P(9,'Concluir limpeza final de obra','obras',1);P(9,'Reposição de peças do balcão','equipamentos',2);P(9,'Atualizar planilha de ativos','documentacao',3);P(9,'Pendência antiga já resolvida','outros',-6,false,false,true);
P(10,'Fechar pendências do pós-inauguração','outros',5,false,true);P(11,'Entregar mobiliário do salão','montadora',-1,true);P(11,'Aprovar layout com o cliente','documentacao',2);P(11,'Reunião de alinhamento de obra','obras',3);
pdSalvarDemo();return ljPersistir('ins')}

function implView(q){const pode=ljPode();
const topo=hd4('Operação','Implantações','Acompanhe lojas em implantação, riscos, prazos e distribuição geográfica.',pode&&LJ.carregado&&!LJ.form?`<button type="button" class="btn3 pri big" data-lj="nova" data-impl="1">${ic('plus')}Nova implantação</button>`:'');
if(!DEMO&&!AUTH.user)return topo+`<div class="ia-narrow">${contaBox()}</div>`;
if(!LJ.carregado){carregarLJ();return topo+'<p class="empty4" role="status">Carregando lojas…</p>'}
if(!PD.carregado){carregarPD();return topo+'<p class="empty4" role="status">Carregando implantações…</p>'}
if(LJ.form)return topo+`<div class="mp-formw">${formLoja()}</div>`;
const base=impBase(),semEtapa=LJ.l.filter(l=>!l.etapa).length,temEx=LJ.l.some(l=>/^EX-/.test(l.codigo||''));
if(!base.length)return topo+`<div class="rd-box imp-vazio">${ic('rocket')}<b>Nenhuma implantação acompanhada ainda</b><p class="cap3">Cadastre uma loja com uma <b>etapa de implantação</b> (Planejamento, Aprovação, Obras…). Ela aparece aqui e no mesmo mapa da aba Mapa. Depois, selecione a loja na lista para cadastrar as pendências dela.${semEtapa?` Há ${semEtapa} loja${semEtapa===1?'':'s'} no Mapa sem etapa: edite-${semEtapa===1?'a':'as'} para acompanhar aqui.`:''}</p><div class="fx-acts">${pode?`<button type="button" class="btn3 pri sm" data-lj="nova" data-impl="1">${ic('plus')}Nova implantação</button>`:''}${DEMO?'<button type="button" class="btn3 sm" data-imp="exemplos">Carregar exemplos fictícios</button>':''}<a class="btn3 sm" href="#/caderno?aba=linha-do-tempo">Ir para o Mapa</a></div>${DEMO?'<p class="cap3">Os exemplos são fictícios e ficam só neste navegador. Dá para removê-los depois.</p>':''}</div>`;
const abertas=base.filter(impAberta);
const emN=n=>abertas.filter(l=>{const d=impDias(l);return d!=null&&d>=0&&d<=n}).length;
const aten=abertas.map(l=>({l,a:impAtencao(l)})).filter(x=>x.a.sc>0).sort((a,b)=>b.a.sc-a.a.sc||String(a.l.inauguracao||'9').localeCompare(String(b.l.inauguracao||'9')));
const pAb=abertas.flatMap(pdAbertas),pVenc=pAb.filter(pdVencida).length,pPos=pAb.filter(p=>p.pos_inauguracao).length;
const kp=[['tpl','Em aberto',abertas.length,'v'],['play','Ativas',abertas.filter(l=>l.situacao_impl==='ativa').length,'g'],['cal','Inauguram em 7 dias',emN(7),'b'],['cal','Inauguram em 15 dias',emN(15),'b'],['cal','Inauguram em 30 dias',emN(30),'b'],['flag','Em risco ou escaladas',abertas.filter(l=>l.risco==='alto'||l.escalada).length,'r'],['clock','Pendências vencidas',pVenc,pVenc?'r':'o'],['list','Pendências pós-inaug.',pPos,'m'],['flag','Itens de atenção',aten.length,aten.length?'r':'g']];
const cards=aten.slice(0,3).map(({l,a})=>`<button type="button" class="imp-at ${a.m.some(x=>x[0]==='bad')?'bad':'info'}" data-imp="sel" data-id="${esc(l.id)}">${impBrasao(l.marca)}<span class="imp-at-t"><b>${esc(l.nome)}</b><span class="imp-at-m">${a.m.slice(0,3).map(([c,t])=>`<span class="imp-tag ${c}">${esc(t)}</span>`).join('')}</span></span>${ic('right')}</button>`).join('');
const vis=impVis(),filtrado=LJ.uf?vis.filter(l=>l.uf===LJ.uf):vis;
const cont={};vis.forEach(l=>{cont[l.uf]=(cont[l.uf]||0)+1});
const rank=Object.keys(cont).sort((a,b)=>cont[b]-cont[a]||ufNome(a).localeCompare(ufNome(b),'pt-BR')).slice(0,8);
const leg=[['Sem lojas',0],['1',1],['2 a 3',2],['4 a 9',3],['10 ou mais',4]];
const pipe=ETAPAS.map(([k,n])=>({k,n:n,c:IMP_COR[k],q:abertas.filter(l=>l.etapa===k).length})),totP=abertas.length||1;
const prox=abertas.filter(l=>{const d=impDias(l);return d!=null&&d>=0&&l.etapa!=='pos_inauguracao'}).sort((a,b)=>a.inauguracao.localeCompare(b.inauguracao)).slice(0,5);
const opt=(chave,rot,campo)=>{const v=[...new Set(base.map(l=>l[campo]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));return`<div><label class="ia-lbl" for="imp-${chave}">${rot}</label><select id="imp-${chave}" class="sel4" data-imp-f="${chave}"><option value="">Todos</option>${v.map(x=>`<option value="${esc(x)}" ${IMP[chave]===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`};
const ordem=IMP.ord==='inaug'?(a,b)=>String(a.inauguracao||'9').localeCompare(String(b.inauguracao||'9')):(a,b)=>impAtencao(b).sc-impAtencao(a).sc||String(a.inauguracao||'9').localeCompare(String(b.inauguracao||'9'));
const lista=filtrado.slice().sort(ordem);
const corpo=IMP.agr?[...new Set(lista.map(l=>l.marca||'Sem marca'))].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(m=>{const g=lista.filter(l=>(l.marca||'Sem marca')===m);return`<tr class="imp-g"><th colspan="12">${esc(m)} <span class="cap3">· ${g.length} loja${g.length===1?'':'s'}</span></th></tr>${g.map(l=>impLinha(l,pode)).join('')}`}).join(''):lista.map(l=>impLinha(l,pode)).join('');
const pip=pipe.map(x=>`<li><span class="rd-bn">${esc(x.n)}</span><span class="rd-bt"><i style="width:${x.q?Math.max(3,Math.round(x.q/totP*100)):0}%;background:${x.c}"></i></span><b>${x.q} <small>(${Math.round(x.q/totP*100)}%)</small></b></li>`).join('');
const lojaSel=IMP.sel&&LJ.l.find(l=>l.id===IMP.sel&&l.etapa);
return topo+
(aten.length?`<section aria-label="Exige atenção agora"><h2 class="imp-h">Exige atenção agora</h2><div class="imp-ats">${cards}</div></section>`:'')+
`<div class="imp-kp">${kp.map(([i,t,n,c])=>`<div class="rd-kpi"><span class="rd-ki ${c}">${ic(i)}</span><div class="rd-kt"><small>${esc(t)}</small><b>${n}</b></div></div>`).join('')}</div>
<div class="imp-g2"><section class="rd-box imp-mapa"><h2>${ic('pin')}Mapa de implantações${LJ.uf?`<a href="#" data-lj="limpar" onclick="return false">Ver o Brasil todo</a>`:''}</h2><div class="imp-mp"><div class="mp-map">${mapaSvg(cont)}<div class="mp-leg" aria-label="Legenda do mapa"><span>Lojas por estado:</span>${leg.map(([t,b])=>`<span><i class="mp-sw mq${b}"></i>${t}</span>`).join('')}</div></div>
<aside class="imp-rank" aria-label="Principais estados"><b>Principais estados</b><ul>${rank.map(s=>`<li><button type="button" data-lj="uf" data-uf="${s}" aria-pressed="${s===LJ.uf}"><span>${s}</span><span>${plural(cont[s],'loja','lojas')}</span></button></li>`).join('')||'<li class="cap3">Nenhuma loja neste filtro.</li>'}</ul></aside></div></section>
<div class="imp-col"><section class="rd-box"><h2>${ic('sys')}Pipeline de implantação</h2><div class="imp-pipe"><ul class="rd-bars">${pip}</ul>${impDonut(pipe.map(x=>({n:x.q,c:x.c})),abertas.length)}</div></section>
<section class="rd-box"><h2>${ic('cal')}Próximas inaugurações<a href="#" data-imp="prox" onclick="return false">Ver todas</a></h2>${prox.length?`<ul class="rd-lst imp-prox">${prox.map(l=>`<li><button type="button" data-imp="sel" data-id="${esc(l.id)}">${impBrasao(l.marca)}<span class="rd-lt"><b>${esc(l.nome)}</b><small>${esc([l.cidade,l.uf].filter(Boolean).join('/'))}</small></span><span class="imp-dt">${ic('cal')}${esc(Fe(l.inauguracao))}</span>${impRk(l.risco)}</button></li>`).join('')}</ul>`:'<p class="cap3">Nenhuma inauguração futura com data cadastrada.</p>'}</section></div></div>
${lojaSel?impPendencias(lojaSel,pode):''}
<section class="rd-box imp-lista"><h2>${ic('list')}Lista de implantações <span class="cap3">(${filtrado.length}${filtrado.length!==vis.length||LJ.uf?` de ${base.length}`:''})</span>${LJ.uf?`<a href="#" data-lj="limpar" onclick="return false">Estado: ${esc(ufNome(LJ.uf))} · limpar</a>`:''}</h2>
<div class="imp-filt">${opt('cli','Cliente','cliente')}${opt('mar','Marca','marca')}<div><label class="ia-lbl" for="imp-eta">Etapa</label><select id="imp-eta" class="sel4" data-imp-f="eta"><option value="">Todas</option>${ETAPAS.map(([k,n])=>`<option value="${k}" ${IMP.eta===k?'selected':''}>${n}</option>`).join('')}</select></div><div><label class="ia-lbl" for="imp-ris">Risco</label><select id="imp-ris" class="sel4" data-imp-f="ris"><option value="">Todos</option>${RISCOS.map(([k,n])=>`<option value="${k}" ${IMP.ris===k?'selected':''}>${n}</option>`).join('')}</select></div>${opt('mon','Montadora','montadora')}<div><label class="ia-lbl" for="imp-sit">Situação</label><select id="imp-sit" class="sel4" data-imp-f="sit"><option value="abertas" ${IMP.sit==='abertas'?'selected':''}>Não concluídas</option><option value="todas" ${IMP.sit==='todas'?'selected':''}>Todas</option>${IMPSIT.map(([k,n])=>`<option value="${k}" ${IMP.sit===k?'selected':''}>${n}</option>`).join('')}</select></div><label class="gv-ok imp-agr"><input type="checkbox" id="imp-agr" ${IMP.agr?'checked':''}> Agrupar por marca</label><div class="imp-busca"><label class="ia-lbl" for="imp-q">Buscar</label><input id="imp-q" class="ia-in" type="search" placeholder="Buscar implantação…" value="${esc(IMP.q)}"></div></div>
${lista.length?`<div class="imp-tw"><table class="imp-t"><thead><tr><th><span class="sr3">Selecionar</span></th><th>Loja</th><th>Cliente</th><th>Marca</th><th>Cidade/UF</th><th>Etapa</th><th>Inauguração</th><th>Risco</th><th>Montadora</th><th>Situação</th><th>Pend.</th><th><span class="sr3">Ações</span></th></tr></thead><tbody>${corpo}</tbody></table></div>`:'<p class="empty4">Nenhuma implantação neste filtro.</p>'}
<p class="cap3 imp-rod">Selecione uma loja na lista (círculo à esquerda) para ver o estado no mapa e cadastrar as pendências dela.${semEtapa?` ${semEtapa} loja${semEtapa===1?'':'s'} do <a href="#/caderno?aba=linha-do-tempo">Mapa</a> sem etapa não aparece${semEtapa===1?'':'m'} aqui.`:''} ${DEMO&&temEx?'Há exemplos fictícios carregados. <button type="button" class="btn3 sm" data-imp="sem-exemplos">Remover exemplos</button>':''}</p></section>`}

/* ---- eventos ---- */
document.addEventListener('click',async e=>{const b=e.target.closest('[data-imp]');if(!b)return;if(e.target.closest('[data-lj]')&&b.tagName==='TR')return;if(e.target.closest('[data-pd]'))return;const a=b.dataset.imp;
if(a==='sel'){const l=LJ.l.find(x=>x.id===b.dataset.id);if(!l)return;const ja=IMP.sel===l.id;IMP.sel=ja?null:l.id;LJ.uf=ja?'':l.uf;render()}
else if(a==='prox'){IMP.ord=IMP.ord==='inaug'?'':'inaug';render();setTimeout(()=>document.querySelector('.imp-lista')?.scrollIntoView({behavior:'smooth',block:'start'}),50)}
else if(a==='exemplos'){await impExemplos();render();toast('Exemplos fictícios carregados')}
else if(a==='sem-exemplos'){const ids=new Set(LJ.l.filter(l=>/^EX-/.test(l.codigo||'')).map(l=>l.id));LJ.l=LJ.l.filter(l=>!ids.has(l.id));PD.l=PD.l.filter(p=>!ids.has(p.loja_id));pdSalvarDemo();IMP.sel=null;LJ.uf='';await ljPersistir('ins');render();toast('Exemplos removidos')}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-pd="del"]');if(!b)return;e.stopPropagation();if(!conf2('Excluir esta pendência? Esta ação não pode ser desfeita.'))return;
const id=b.dataset.id;PD.l=PD.l.filter(p=>p.id!==id);render();await pdPersistir('del',null,id)});
document.addEventListener('change',async e=>{const t=e.target;
if(t.dataset&&t.dataset.pd==='toggle'){const p=PD.l.find(x=>x.id===t.dataset.id);if(!p)return;p.concluida=t.checked;p.concluida_em=t.checked?new Date().toISOString():null;render();await pdPersistir('upd',{concluida:p.concluida},p.id);return}
if(t.dataset&&t.dataset.ljF==='escalada'&&LJ.form){LJ.form.escalada=t.checked;return}
if(t.dataset&&t.dataset.impF){IMP[t.dataset.impF]=t.value;render()}else if(t.id==='imp-agr'){IMP.agr=t.checked;render()}});
document.addEventListener('input',e=>{if(e.target.id==='imp-q'){IMP.q=e.target.value;render()}});
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-pd-form]');if(!f)return;e.preventDefault();
const l=LJ.l.find(x=>x.id===IMP.sel);if(!l)return;const titulo=(document.getElementById('pd-t').value||'').trim();
if(titulo.length<2){toast('Descreva a pendência');document.getElementById('pd-t').focus();return}
const p={id:uid(),loja_id:l.id,titulo:titulo.slice(0,160),categoria:document.getElementById('pd-c').value,prazo:document.getElementById('pd-p').value||null,critica:document.getElementById('pd-k').checked,pos_inauguracao:document.getElementById('pd-o').checked,concluida:false,concluida_em:null,criado_por:AUTH.user?.id||null,criado_em:new Date().toISOString()};
PD.l.push(p);render();toast('Pendência adicionada');
await pdPersistir('ins',{id:p.id,loja_id:p.loja_id,titulo:p.titulo,categoria:p.categoria,prazo:p.prazo,critica:p.critica,pos_inauguracao:p.pos_inauguracao,criado_por:p.criado_por})});

/* ================= v15: aba "Biblioteca" (Procedimentos + Sistemas + Gravações + Dados) =================
   O menu tem um item só. Dentro, uma barra de sub-abas leva a cada uma das quatro telas.
   Os links antigos (aba=procedimentos, sistemas, gravacoes, dados) continuam funcionando. */
const rdGrupo=['procedimentos','sistemas','gravacoes','dados'];
const rdAtivo=(k,aba)=>k==='procedimentos'?rdGrupo.includes(aba):aba===k;
function rdSub(aba){if(!rdGrupo.includes(aba))return'';
const it=[['procedimentos','Procedimentos','list',G.length+(typeof GX!=='undefined'?GX.length:0)],['sistemas','Sistemas','sys',at.length],['gravacoes','Gravações','play',X.length],['dados','Dados','data',L.length]];
return`<nav class="rd-sub" aria-label="Seções da Biblioteca">${it.map(([k,l,i,n])=>`<a href="#/caderno?aba=${k}" class="rd-sub-i ${k===aba?'on':''}" ${k===aba?'aria-current="page"':''}>${ic(i)}<span>${l}</span><b>${n}</b></a>`).join('')}</nav>`}

/* ================= v16: Sistemas = grade de cartões; clique abre a página do sistema ================= */
/* Tudo calculado dos dados (nada de "Saudável" inventado): o status vem da validação dos passos. */
function sysDados(){return at.map(e=>{const lp=svIds(e.id,'procedimento'),lg=svIds(e.id,'gravacao');
const ps=[...G,...GX].filter(p=>p.system===e.id||lp.includes(p.id)),regs=Dt.filter(d=>d.system===e.id),c=stepCount(ps),tt=c.CONFIRMADO+c.INFERIDO+c.PENDENTE;
const recs=[...new Set([...new Set(regs.map(r=>r.source))].map(src=>X.find(x=>x.source===src)).concat(lg.map(id=>X.find(x=>x.id===id))).filter(Boolean))];
let st,tx;if(!ps.length){st='none';tx=e.restricted?'Acesso restrito':'Sem tutorial'}else if(c.PENDENTE>0){st='bad';tx='A confirmar'}else if(c.INFERIDO>0){st='warn';tx='Em validação'}else{st='ok';tx='Validado'}
return{e,ps,regs,recs,c,tt,st,tx,rel:L.filter(r=>J(`${r.source} ${r.target}`).includes(J(e.name))),caps:F.filter(f=>f.system===e.id)}}).sort((a,b)=>b.ps.length-a.ps.length||a.e.name.localeCompare(b.e.name,'pt-BR'))}
function sysValida(x){if(!x.ps.length)return['none','—'];if(x.c.PENDENTE>0)return['bad',`${x.c.PENDENTE} a confirmar`];if(x.c.INFERIDO>0)return['warn','Em andamento'];return['ok','OK']}
function sysCard(x){const [vc,vt]=sysValida(x),n=x.ps.length,g=x.recs.length;
return`<a class="sy-card" href="${rdQ(new URLSearchParams('aba=sistemas'),{sis:x.e.id})}"><span class="sy-h"><span class="av4 sc${rdCor(x.e.id)}">${esc(ini(x.e.name))}</span><span class="sy-t"><b>${esc(x.e.name)}</b><small>${esc(flxCorta(x.e.purpose||'',74))}</small></span><span class="sy-st ${x.st}"><i></i>${esc(x.tx)}</span></span>
<ul class="sy-r"><li><span>${ic('list')}Procedimentos</span><b class="sy-pill">${n?`${n} procedimento${n>1?'s':''}`:'—'}</b></li><li><span>${ic('play')}Gravações</span><b class="sy-pill">${g?`${g} ${g===1?'gravação':'gravações'}`:'—'}</b></li><li><span>${ic('check')}Validação</span><b class="sy-v ${vc}">${esc(vt)}</b></li></ul><span class="sy-go">Abrir sistema ${ic('arrow')}</span></a>`}
function sysGrade(q){const todos=sysDados(),sq=J(q.get('sq')||'').trim(),stut=['com','sem'].includes(q.get('tut'))?q.get('tut'):'';
const lista=todos.filter(x=>(!sq||J(x.e.name+' '+(x.e.purpose||'')+' '+(x.e.host||'')).includes(sq))&&(!stut||(stut==='com')===(x.ps.length>0)));
const comP=todos.filter(x=>x.ps.length).length,comG=todos.filter(x=>x.recs.length).length,ok=todos.filter(x=>x.st==='ok').length;
return hd4('Ecossistema','Sistemas','Visão geral dos sistemas e do quanto já se sabe de cada um. Clique em um sistema para ver os fluxogramas.',syPode()?`<button type="button" class="btn3 pri big" data-sy="novo">${ic('plus')}Novo sistema</button>`:'')+
rdKpis([{i:'sys',t:'Total de sistemas',n:todos.length,s:'aparecem nas gravações',c:'v'},{i:'list',t:'Com procedimentos',n:comP,s:`${todos.length-comP} sem tutorial`,c:'b'},{i:'play',t:'Com gravações',n:comG,s:'como fonte',c:'g'},{i:'check',t:'Validados',n:ok,s:'todos os passos confirmados',c:'m'}])+
`<div class="sx2-filt"><div class="sx2-q"><label class="label" for="sx-q">Buscar</label>${search('sx-q','Buscar sistema, sigla ou descrição…',q.get('sq')||'')}</div><div><label class="label" for="sx-tut">Procedimentos</label><select id="sx-tut" class="field mt-1"><option value="">Todos</option><option value="com" ${stut==='com'?'selected':''}>Com procedimentos</option><option value="sem" ${stut==='sem'?'selected':''}>Sem procedimentos</option></select></div></div>
${lista.length?`<div class="sy-grid">${lista.map(sysCard).join('')}</div>`:'<p class="empty4">Nenhum sistema encontrado.</p>'}
<p class="sy-dica">${ic('flag')}Clique em um sistema para ver os fluxogramas. O status vem da validação dos passos: validado, em validação ou a confirmar.</p>`}

/* ---- página do sistema ---- */
function sysFluxos(x,base){const pode=syPode(),cf=svFluxosDe(x.e.id),subs=new Set(cf.map(f=>f.substitui).filter(Boolean)),autos=x.ps.filter(p=>!subs.has(p.id));
const novo=pode?`<button type="button" class="btn3 pri sm" data-cf="novo" data-id="${esc(x.e.id)}">${ic('plus')}Novo fluxograma</button>`:'';
if(!autos.length&&!cf.length)return`<section class="rd-box sy-fl"><h2>${ic('sys')}Fluxogramas do sistema<span class="fl-all">${novo}</span></h2><p class="empty4">${x.e.restricted?'Este sistema não tem tutorial por segurança. Mesmo assim, dá para desenhar um fluxograma.':'Ainda não há processo ligado nem fluxograma neste sistema. Ligue processos ao sistema (Editar) ou crie um fluxograma.'}</p></section>`;
return`<section class="rd-box sy-fl"><h2>${ic('sys')}Fluxogramas do sistema<span class="fl-all">${novo}<button type="button" class="btn3 sm" data-flx="abrir">Abrir todos</button><button type="button" class="btn3 sm" data-flx="fechar">Recolher</button></span></h2>
<div class="fl-lista">${cf.map(f=>svFluxoCard(f,pode)).join('')}${autos.map(p=>svFluxoAuto(p,x,base,pode)).join('')}</div></section>`}
/* molde único do "Resumo do sistema": descrição + barra de validação + contagem (usado na página e na prévia do formulário) */
function sysResumo(desc,c){const tt=c.CONFIRMADO+c.INFERIDO+c.PENDENTE,pl=(n,u,p)=>`${n} ${n===1?u:p}`;
return`<h2>${ic('help')}Resumo do sistema</h2><p class="sy-p">${esc(desc||'Sem descrição cadastrada.')}</p><div class="sy-vb">${stackBar(c,'')}<p class="cap3">${pl(c.CONFIRMADO,'confirmado','confirmados')} · ${pl(c.INFERIDO,'inferido','inferidos')} · ${c.PENDENTE} a confirmar</p>${tt?'':'<p class="cap3">Ainda sem passos: ligue processos ao sistema para ver a validação.</p>'}</div>`}
function sysDetalhe(x,q){const e=x.e,base=`aba=sistemas&sis=${encodeURIComponent(e.id)}`;
const gaps=x.ps.flatMap(p=>(p.gaps||[]).map(g=>({g,p}))),pend=x.c.PENDENTE+x.c.INFERIDO;
const aberto=gaps.slice(0,4).map(({g,p})=>`<li><i></i><span>${esc(g)}<small>${esc(p.name)}</small></span></li>`).join('');
return`<a class="bk4" href="#/caderno?aba=sistemas">${ic('back')}Todos os sistemas</a>
<header class="sy-head"><span class="av4 xl sc${rdCor(e.id)}">${esc(ini(e.name))}</span><div class="sy-ht"><h1>${esc(e.name)}</h1><p>${esc(e.purpose||'')}</p><div class="sx-meta">${e.host?`<span class="mono3">${esc(e.host)}</span>`:''}${e.seal?`<span class="b3d mute">${esc(e.seal)}</span>`:''}${e.restricted?'<span class="b3d bad">Acesso restrito</span>':''}<span class="sy-st ${x.st}"><i></i>${esc(x.tx)}</span>${e.editado?'<span class="b3d mute">Editado</span>':''}${e.team?'<span class="b3d mute">Criado pelo time</span>':''}</div></div>${syPode()?`<div class="sy-acts"><button type="button" class="btn3 sm" data-sy="editar" data-id="${esc(e.id)}">${ic('edit')}Editar</button>${e.editado?`<button type="button" class="btn3 sm" data-sy="original" data-id="${esc(e.id)}">${ic('reset')}Voltar ao original</button>`:''}${e.team&&syDono(e)?`<button type="button" class="btn3 sm" data-sy="excluir" data-id="${esc(e.id)}">${ic('trash')}Excluir</button>`:''}</div>`:''}</header>`+
rdKpis([{i:'list',t:'Procedimentos',n:x.ps.length,s:x.ps.length?`${x.c.CONFIRMADO+x.c.INFERIDO+x.c.PENDENTE} passos`:'sem tutorial',c:'v'},{i:'play',t:'Gravações',n:x.recs.length,s:'onde aparece',c:'b'},{i:'check',t:'Passos a confirmar',n:pend,s:`${x.c.CONFIRMADO} já confirmados`,c:pend?'o':'g'},{i:'sys',t:'Fluxos mapeados',n:(()=>{const cf=svFluxosDe(e.id),sb=new Set(cf.map(f=>f.substitui).filter(Boolean));return x.ps.filter(p=>!sb.has(p.id)).length+cf.length})(),s:'processos e fluxogramas próprios',c:'m'}])+
`<div class="sy-det"><div class="sy-main">${sysFluxos(x,base)}</div>
<aside class="sy-side">
<section class="rd-box">${sysResumo(e.purpose,x.c)}</section>
${svValidacoesHtml(x,gaps)}
<section class="rd-box"><h2>${ic('play')}Gravação relacionada<b class="sy-n">${x.recs.length}</b></h2>${x.recs.length?`<ul class="sy-gv">${x.recs.map(r=>`<li><span><b>${esc(r.title)}</b><small>${esc(r.source)} · ${esc(Fe(r.date))}</small></span><a class="btn3 sm" href="#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(r.id)}">${ic('play')}Abrir gravação</a></li>`).join('')}</ul>`:'<p class="cap3">Nenhuma gravação ligada a este sistema.</p>'}</section>
<section class="rd-box"><h2>${ic('list')}Procedimentos relacionados</h2>${x.ps.length?`<ul class="sy-pr">${x.ps.slice(0,5).map(p=>`<li><a href="${pLink(p,base)}">${ic('file')}<span>${esc(p.name)}</span></a></li>`).join('')}</ul><a class="lnk4" href="#/caderno?aba=procedimentos&sistema=${encodeURIComponent(e.id)}">Ver todos os procedimentos (${x.ps.length})</a>`:'<p class="cap3">Nenhum procedimento para este sistema.</p>'}</section>
</aside></div>
`}
function tabSistemas4(q){if((DEMO||AUTH.user)&&!SY.carregado)carregarSY();
if(SY.form)return hd4('Ecossistema',SY.form.id?'Editar sistema':'Novo sistema','')+`<div class="sy-formw">${syForm()}</div>`;
const id=q.get('sis');const x=id?sysDados().find(s=>s.e.id===id):null;return x?sysDetalhe(x,q):sysGrade(q)}

/* ================= v17: adicionar, editar e excluir sistemas =================
   Os sistemas do catálogo (vindos das gravações) podem ser EDITADOS (a edição fica guardada à parte e dá para voltar ao original).
   Os sistemas criados pelo time podem ser editados e excluídos (se nenhum procedimento usar o sistema). */
const SY_KEY='po-sistemas-demo';
const SY={l:[],carregado:false,carregando:false,form:null};
const SY_CAT=at.map(x=>JSON.parse(JSON.stringify(x)));           /* cópia do catálogo original */
const syPode=()=>DEMO||podeEditar();
const syDono=s=>DEMO||AUTH.papel==='admin'||(AUTH.user&&s.donoId===AUTH.user.id);
const syNoCatalogo=id=>SY_CAT.some(x=>x.id===id);
function syAplicar(linhas){
for(let i=at.length-1;i>=0;i--)if(at[i].team)at.splice(i,1);                      /* tira os criados pelo time */
SY_CAT.forEach(o=>{const a=at.find(x=>x.id===o.id);if(a){Object.keys(a).forEach(k=>{if(!(k in o))delete a[k]});Object.assign(a,JSON.parse(JSON.stringify(o)))}}); /* volta o catálogo ao original */
linhas.forEach(l=>{const a=at.find(x=>x.id===l.id);
if(a&&syNoCatalogo(l.id)){a.name=l.nome;a.purpose=l.descricao||'';a.host=l.endereco||null;a.restricted=!!l.restrito;a.editado=true}
else if(!a)at.push({id:l.id,name:l.nome,host:l.endereco||null,purpose:l.descricao||'',seal:'CADASTRADO PELO TIME',notes:[],restricted:!!l.restrito,team:true,donoId:l.criado_por||null})})}
async function carregarSY(){if(SY.carregando)return;SY.carregando=true;await new Promise(r=>setTimeout(r,0));
try{let linhas=[];if(DEMO){linhas=(JSON.parse(localStorage.getItem(SY_KEY)||'null')||{l:[]}).l}
else{if(!SB||!AUTH.user){SY.carregando=false;return}const r=await SB.from('sistemas').select('*').order('criado_em');if(r.error)throw r.error;linhas=r.data}
SY.l=linhas;syAplicar(linhas);SY.carregado=true;carregarSV()}
catch(e){const m=String(e.message||e);toast(/relation|does not exist|schema cache/i.test(m)?'O banco ainda não tem a tabela de sistemas. Aplique a migração 20261115120000 no Supabase.':'Não foi possível carregar os sistemas: '+m);SY.carregado=true}
SY.carregando=false;render()}
async function syGravar(l){if(DEMO){const i=SY.l.findIndex(x=>x.id===l.id);if(i>=0)SY.l[i]={...SY.l[i],...l};else SY.l.push({criado_por:AUTH.user?.id||null,...l});try{localStorage.setItem(SY_KEY,JSON.stringify({l:SY.l}))}catch(e){}syAplicar(SY.l);return true}
try{const r=await SB.from('sistemas').upsert(l);if(r.error)throw r.error;const i=SY.l.findIndex(x=>x.id===l.id);if(i>=0)SY.l[i]={...SY.l[i],...l};else SY.l.push({criado_por:AUTH.user?.id||null,...l});syAplicar(SY.l);return true}
catch(e){toast('Não foi possível salvar: '+(e.message||e));return false}}
async function syApagar(id){if(DEMO){SY.l=SY.l.filter(x=>x.id!==id);try{localStorage.setItem(SY_KEY,JSON.stringify({l:SY.l}))}catch(e){}syAplicar(SY.l);return true}
try{const r=await SB.from('sistemas').delete().eq('id',id);if(r.error)throw r.error;SY.l=SY.l.filter(x=>x.id!==id);syAplicar(SY.l);return true}
catch(e){toast('Não foi possível excluir: '+(e.message||e));return false}}
function syNovoForm(){return{id:null,nome:'',descricao:'',endereco:'',restrito:false,procs:[],gravs:[]}}
function syFormDe(e){return{id:e.id,nome:e.name||'',descricao:e.purpose||'',endereco:e.host||'',restrito:!!e.restricted,procs:svIds(e.id,'procedimento'),gravs:svIds(e.id,'gravacao')}}
function syPrevia(f){const nat=f.id?[...G,...GX].filter(p=>p.system===f.id):[],lig=[...G,...GX].filter(p=>(f.procs||[]).includes(p.id)),ps=[...new Set([...nat,...lig])];
return`<section class="rd-box sy-prev" id="sy-prev" aria-live="polite"><span class="sy-prev-t">Prévia: como fica o Resumo do sistema</span>${sysResumo(f.descricao,stepCount(ps))}</section>`}
function syForm(){const f=SY.form,cat=f.id&&syNoCatalogo(f.id);
return`<form class="mp-form sy-form" data-sy-form novalidate><h2>${f.id?'Editar sistema':'Novo sistema'}</h2>
${cat?`<p class="cap3">Este sistema veio das gravações. A edição vale só aqui no Caderno e dá para voltar ao original depois.</p>`:''}
<div class="sy-g2"><div class="sy-c"><div><label class="ia-lbl" for="sy-n">Nome do sistema</label><input id="sy-n" class="ia-in" data-sy-f="nome" value="${esc(f.nome)}" maxlength="80" placeholder="Ex.: SOMA" autocomplete="off"></div>
<div><label class="ia-lbl" for="sy-e">Endereço (opcional)</label><input id="sy-e" class="ia-in" data-sy-f="endereco" value="${esc(f.endereco)}" maxlength="200" placeholder="Ex.: soma.empresa.com.br" autocomplete="off"></div>
<div><label class="ia-lbl" for="sy-d">Descrição (para que serve): aparece no Resumo do sistema</label><textarea id="sy-d" class="ia-ta" rows="4" data-sy-f="descricao" maxlength="600" placeholder="Ex.: Portal de chamados e solicitações">${esc(f.descricao)}</textarea></div>
<label class="gv-ok"><input type="checkbox" id="sy-r" data-sy-f="restrito" ${f.restrito?'checked':''}> Acesso restrito (não criar tutorial passo a passo por segurança)</label></div>
<div class="sy-c">${syPrevia(f)}</div></div>
<div class="sy-g2"><div class="sy-c">${svMsel('proc','Processos ligados a este sistema',svItensProc(),f.procs,'Escolha quantos quiser. O sistema passa a mostrar os fluxogramas e o status deles. Um processo pode estar em mais de um sistema.')}</div>
<div class="sy-c">${svMsel('grav','Gravações ligadas a este sistema',svItensGrav(),f.gravs,'Gravações em que este sistema aparece.')}</div></div>
<p class="cap3">${ic('flag')} Não coloque senhas, chaves nem dados pessoais.</p>
<div class="fx-acts"><button type="submit" class="btn3 pri sm">Salvar sistema</button><button type="button" class="btn3 sm" data-sy="cancelar">Cancelar</button></div></form>`}
async function sySalvar(){const f=SY.form;if(!f)return;const nome=f.nome.trim();
if(nome.length<2){toast('Dê um nome ao sistema');return}
if(at.some(x=>x.id!==f.id&&J(x.name)===J(nome))){toast('Já existe um sistema com esse nome');return}
let id=f.id;if(!id){const base=J(nome).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'sistema';id=at.some(x=>x.id===base)?base+'-'+uid().slice(0,4):base}
const l={id,nome:nome.slice(0,80),descricao:f.descricao.trim().slice(0,600),endereco:f.endereco.trim().slice(0,200),restrito:!!f.restrito,do_catalogo:syNoCatalogo(id)};
const cat=syNoCatalogo(id)&&SY_CAT.find(x=>x.id===id);
const igual=cat&&cat.name===l.nome&&(cat.purpose||'')===l.descricao&&(cat.host||'')===l.endereco&&!!cat.restricted===l.restrito;
SY.form=null;let ok=true;
if(cat&&igual){if(SY.l.some(x=>x.id===id))ok=await syApagar(id)}else ok=await syGravar(l);
if(ok)ok=await svSalvarVinculos(id,f.procs||[],f.gravs||[]);
if(ok){toast('Sistema salvo');go({aba:'sistemas',sis:id})}else render()}
async function syExcluir(id){const e=at.find(x=>x.id===id);if(!e||!e.team)return;
const n=[...G,...GX].filter(p=>p.system===id).length;if(n){toast(`Há ${n} procedimento${n>1?'s':''} usando este sistema. Mude ou exclua ${n>1?'esses procedimentos':'esse procedimento'} antes.`);return}
if(await syApagar(id)){await svLimparSistema(id);toast('Sistema excluído');go({aba:'sistemas'});render()}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sy]');if(!b)return;const a=b.dataset.sy;
if(a==='novo'){SY.form=syNovoForm();render();setTimeout(()=>document.getElementById('sy-n')?.focus(),60)}
else if(a==='editar'){const s=at.find(x=>x.id===b.dataset.id);if(!s)return;SY.form=syFormDe(s);render();setTimeout(()=>document.getElementById('sy-n')?.focus(),60)}
else if(a==='cancelar'){SY.form=null;render()}
else if(a==='excluir'){if(conf2('Excluir este sistema? Esta ação não pode ser desfeita.'))syExcluir(b.dataset.id)}
else if(a==='original'){if(conf2('Voltar este sistema ao original das gravações? A sua edição será descartada.')){const id=b.dataset.id;if(await syApagar(id))toast('Voltou ao original');render()}}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.syF&&SY.form&&t.type!=='checkbox'){SY.form[t.dataset.syF]=t.value;if(t.dataset.syF==='descricao'){const el=document.getElementById('sy-prev');if(el){const h=document.createElement('div');h.innerHTML=syPrevia(SY.form);el.replaceWith(h.firstElementChild)}}}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.syF&&SY.form)SY.form[t.dataset.syF]=t.type==='checkbox'?t.checked:t.value});
document.addEventListener('submit',e=>{if(e.target.closest('[data-sy-form]')){e.preventDefault();sySalvar()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SY.form&&document.querySelector('.sy-form')){SY.form=null;render()}});

/* ================= v18: vínculos (procedimentos e gravações) e fluxogramas próprios por sistema ================= */
const SV_KEY='po-sistema-extra-demo';
const SV={v:[],f:[],val:[],vVer:new Set(),carregado:false,carregando:false,ed:null,ms:{proc:{open:false,q:''},grav:{open:false,q:''}}};
const SV_CORES=['#2F6BFF','#0E9F6E','#E8590C','#8B5CF6','#E11D48','#0891B2','#CA8A04','#64748B'];
const SV_ROT=[['hoje','Como funciona hoje'],['deveria','Como deveria funcionar'],['outro','Outro']];
const svRotNome=k=>(SV_ROT.find(x=>x[0]===k)||[0,'Outro'])[1];
const svIds=(sid,tipo)=>SV.v.filter(v=>v.sistema_id===sid&&v.tipo===tipo).map(v=>v.ref_id);
const svFluxosDe=sid=>SV.f.filter(f=>f.sistema_id===sid);
const svPodeApagarFluxo=f=>DEMO||AUTH.papel==='admin'||(AUTH.user&&f.criado_por===AUTH.user.id);

/* ---- carregar e gravar ---- */
async function carregarSV(){if(SV.carregando)return;SV.carregando=true;
try{if(DEMO){const o=JSON.parse(localStorage.getItem(SV_KEY)||'null')||{v:[],f:[]};SV.v=o.v||[];SV.f=(o.f||[]).map(svNorm);SV.val=o.val||[]}
else{if(!SB||!AUTH.user){SV.carregando=false;return}
const[a,b]=await Promise.all([SB.from('sistema_vinculos').select('*'),SB.from('sistema_fluxos').select('*').order('criado_em')]);
if(a.error)throw a.error;if(b.error)throw b.error;SV.v=a.data;SV.f=b.data.map(svNorm);
/* a tabela de validações é opcional: se a migração ainda não foi aplicada, o resto continua funcionando */
try{const c=await SB.from('sistema_validacoes').select('*').order('criado_em');SV.val=c.error?[]:c.data;if(c.error&&!SV.valAvisou){SV.valAvisou=true;toast('O banco ainda não tem a tabela de validações do sistema. Aplique a migração 20261117120000 no Supabase.')}}catch(e){SV.val=[]}}
SV.carregado=true}
catch(e){const m=String(e.message||e);toast(/relation|does not exist|schema cache/i.test(m)?'O banco ainda não tem as tabelas de vínculos e fluxogramas. Aplique a migração 20261116120000 no Supabase.':'Não foi possível carregar vínculos e fluxogramas: '+m);SV.carregado=true}
SV.carregando=false;render()}
const svSalvarDemo=()=>{try{localStorage.setItem(SV_KEY,JSON.stringify({v:SV.v,f:SV.f,val:SV.val}))}catch(e){}};
async function svSalvarVinculos(sid,procs,gravs){
const novo=[...procs.map(r=>({tipo:'procedimento',ref_id:r})),...gravs.map(r=>({tipo:'gravacao',ref_id:r}))];
const atual=SV.v.filter(v=>v.sistema_id===sid);
const tira=atual.filter(a=>!novo.some(n=>n.tipo===a.tipo&&n.ref_id===a.ref_id)),poe=novo.filter(n=>!atual.some(a=>a.tipo===n.tipo&&a.ref_id===n.ref_id));
if(!tira.length&&!poe.length)return true;
if(DEMO){SV.v=SV.v.filter(v=>!(v.sistema_id===sid&&tira.some(t=>t.id===v.id)));poe.forEach(n=>SV.v.push({id:uid(),sistema_id:sid,...n}));svSalvarDemo();return true}
try{for(const t of tira){const r=await SB.from('sistema_vinculos').delete().eq('id',t.id);if(r.error)throw r.error}
if(poe.length){const rows=poe.map(n=>({id:uid(),sistema_id:sid,...n,criado_por:AUTH.user?.id}));const r=await SB.from('sistema_vinculos').insert(rows);if(r.error)throw r.error}
SV.v=SV.v.filter(v=>!tira.some(t=>t.id===v.id));poe.forEach(n=>SV.v.push({id:uid(),sistema_id:sid,...n}));await carregarSVSilencioso();return true}
catch(e){toast('Não foi possível salvar os vínculos: '+(e.message||e));return false}}
async function carregarSVSilencioso(){try{if(DEMO||!SB)return;const r=await SB.from('sistema_vinculos').select('*');if(!r.error)SV.v=r.data}catch(e){}}
async function svGravarFluxo(f){const linha={id:f.id,sistema_id:f.sistema_id,titulo:f.titulo,rotulo:f.rotulo,locais:f.locais,nos:f.nos,arestas:f.arestas||[],direcao:f.direcao==='h'?'h':'v',substitui:f.substitui||''};
const i=SV.f.findIndex(x=>x.id===f.id);
if(DEMO){if(i>=0)SV.f[i]={...SV.f[i],...linha};else SV.f.push({...linha,criado_por:null});svSalvarDemo();return true}
try{const r=await SB.from('sistema_fluxos').upsert(linha);if(r.error)throw r.error;if(i>=0)SV.f[i]={...SV.f[i],...linha};else SV.f.push({...linha,criado_por:AUTH.user?.id||null});return true}
catch(e){toast('Não foi possível salvar o fluxograma: '+(e.message||e));return false}}
async function svApagarFluxo(id){const i=SV.f.findIndex(x=>x.id===id);if(i<0)return false;
if(DEMO){SV.f.splice(i,1);svSalvarDemo();return true}
try{const r=await SB.from('sistema_fluxos').delete().eq('id',id);if(r.error)throw r.error;SV.f.splice(i,1);return true}
catch(e){toast('Não foi possível excluir: '+(e.message||e));return false}}
async function svLimparSistema(sid){const fs=svFluxosDe(sid).map(f=>f.id);
if(DEMO){SV.v=SV.v.filter(v=>v.sistema_id!==sid);SV.f=SV.f.filter(f=>f.sistema_id!==sid);SV.val=SV.val.filter(v=>v.sistema_id!==sid);svSalvarDemo();return}
try{await SB.from('sistema_vinculos').delete().eq('sistema_id',sid);await SB.from('sistema_validacoes').delete().eq('sistema_id',sid);for(const id of fs)await SB.from('sistema_fluxos').delete().eq('id',id)}catch(e){}
SV.v=SV.v.filter(v=>v.sistema_id!==sid);SV.f=SV.f.filter(f=>f.sistema_id!==sid);SV.val=SV.val.filter(v=>v.sistema_id!==sid)}

/* ---- seleção múltipla com lista suspensa e busca ---- */
function svMsel(tipo,rotulo,itens,sel,dica){const st=SV.ms[tipo],q=J(st.q||'').trim();
const ativos=sel.map(id=>itens.find(i=>i.id===id)).filter(Boolean);
const lista=itens.filter(i=>!q||J(i.t+' '+i.s).includes(q));
return`<div class="ms" data-ms="${tipo}"><span class="ia-lbl">${rotulo}</span>${dica?`<p class="cap3">${dica}</p>`:''}
<div class="ms-chips">${ativos.length?ativos.map(i=>`<span class="ms-chip" title="${esc(i.s)}"><span>${esc(i.t)}</span><button type="button" data-ms-rm="${tipo}" data-id="${esc(i.id)}" aria-label="Remover ${esc(i.t)}">×</button></span>`).join(''):'<span class="cap3">Nenhum selecionado</span>'}</div>
<button type="button" class="btn3 sm ms-btn" data-ms-toggle="${tipo}" aria-expanded="${st.open}">${st.open?'Fechar a lista':'Escolher da lista'} · ${sel.length} selecionado${sel.length===1?'':'s'}</button>
${st.open?`<div class="ms-pn"><input id="ms-q-${tipo}" class="ia-in" type="search" placeholder="Buscar pelo nome…" value="${esc(st.q)}" aria-label="Buscar na lista" autocomplete="off"><ul class="ms-l" data-ms-l="${tipo}">${lista.length?lista.map(i=>`<li><label><input type="checkbox" data-ms-ck="${tipo}" data-id="${esc(i.id)}" ${sel.includes(i.id)?'checked':''}><span><b>${esc(i.t)}</b><small>${esc(i.s)}</small></span></label></li>`).join(''):'<li class="cap3">Nada encontrado.</li>'}</ul></div>`:''}</div>`}
const svItensProc=()=>[...G,...GX].map(p=>({id:p.id,t:p.name,s:`${W(p.system).name} · ${p.steps.length} passo${p.steps.length===1?'':'s'}${p.ia?' · do time':''}`}));
const svItensGrav=()=>X.map(r=>({id:r.id,t:r.title,s:`${r.source} · ${Fe(r.date)}`}));
function svComScroll(fn){const l=document.querySelector('[data-ms-l]'),t=l?l.scrollTop:0,k=l?l.dataset.msL:null;fn();if(k){const n=document.querySelector(`[data-ms-l="${k}"]`);if(n)n.scrollTop=t}}
document.addEventListener('click',e=>{
const tg=e.target.closest('[data-ms-toggle]');if(tg&&SY.form){const k=tg.dataset.msToggle;SV.ms[k].open=!SV.ms[k].open;svComScroll(render);if(SV.ms[k].open)setTimeout(()=>document.getElementById('ms-q-'+k)?.focus(),40);return}
const rm=e.target.closest('[data-ms-rm]');if(rm&&SY.form){const a=SY.form[rm.dataset.msRm==='proc'?'procs':'gravs'],i=a.indexOf(rm.dataset.id);if(i>=0)a.splice(i,1);svComScroll(render)}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.msCk&&SY.form){const a=SY.form[t.dataset.msCk==='proc'?'procs':'gravs'],i=a.indexOf(t.dataset.id);if(t.checked&&i<0)a.push(t.dataset.id);if(!t.checked&&i>=0)a.splice(i,1);svComScroll(render)}});
document.addEventListener('input',e=>{const t=e.target;if(t.id&&t.id.startsWith('ms-q-')&&SY.form){SV.ms[t.id.slice(5)].q=t.value;render()}});

/* ---- validações próprias do sistema ---- */
const svPodeApagarVal=v=>DEMO||AUTH.papel==='admin'||(AUTH.user&&v.criado_por===AUTH.user.id);
async function svGravarVal(v){const linha={id:v.id,sistema_id:v.sistema_id,texto:v.texto,responsavel:v.responsavel||'',resolvida:!!v.resolvida};
if(DEMO){svSalvarDemo();return true}
try{const r=await SB.from('sistema_validacoes').upsert(linha);if(r.error)throw r.error;return true}
catch(e){const m=String(e.message||e);toast(/relation|does not exist|schema cache/i.test(m)?'O banco ainda não tem a tabela de validações do sistema. Aplique a migração 20261117120000 no Supabase.':'Não foi possível salvar a validação: '+m);SV.carregado=false;carregarSV();return false}}
async function svApagarVal(id){if(DEMO){svSalvarDemo();return true}
try{const r=await SB.from('sistema_validacoes').delete().eq('id',id);if(r.error)throw r.error;return true}
catch(e){toast('Não foi possível excluir a validação: '+(e.message||e));SV.carregado=false;carregarSV();return false}}
function svValidacoesHtml(x,gaps){const e=x.e,pode=syPode(),todas=SV.val.filter(v=>v.sistema_id===e.id),ab=todas.filter(v=>!v.resolvida),rs=todas.filter(v=>v.resolvida);
const total=ab.length+gaps.length,ver=SV.vVer.has(e.id),gp=ver?gaps:gaps.slice(0,4);
const li=v=>`<li class="sv-i ${v.resolvida?'ok':''}"><label class="pd-ck"><input type="checkbox" data-sv-val="toggle" data-id="${esc(v.id)}" ${v.resolvida?'checked':''} ${pode?'':'disabled'} aria-label="${v.resolvida?'Reabrir':'Marcar como resolvida'}: ${esc(v.texto)}"></label><span class="sv-t"><b>${esc(v.texto)}</b><small>${v.responsavel?`Responsável: ${esc(v.responsavel)} · `:''}validação do sistema</small></span>${pode&&svPodeApagarVal(v)?`<button type="button" class="fx-tool" data-sv-val="del" data-id="${esc(v.id)}" aria-label="Excluir a validação ${esc(v.texto)}">${ic('trash')}</button>`:''}</li>`;
const form=pode?`<form class="sv-form" data-sv-val-form="${esc(e.id)}" novalidate><input id="sv-vt" class="ia-in" maxlength="300" placeholder="Nova validação: o que falta confirmar neste sistema?" aria-label="Nova validação do sistema" autocomplete="off"><input id="sv-vr" class="ia-in" maxlength="80" placeholder="Responsável (opcional)" aria-label="Responsável" autocomplete="off"><button type="submit" class="btn3 pri sm">${ic('plus')}Adicionar</button></form>`:'';
return`<section class="rd-box sv-box"><h2>${ic('flag')}Validações em aberto<b class="sy-n">${total}</b></h2>
${ab.length||gp.length?`<ul class="sy-ab sv-l">${ab.map(li).join('')}${gp.map(({g,p})=>`<li><i></i><span>${esc(g)}<small>${esc(p.name)}</small></span></li>`).join('')}</ul>`:'<p class="cap3">Nenhuma validação em aberto cadastrada.</p>'}
${gaps.length>4?`<button type="button" class="btn3 sm" data-sv-val="ver" data-id="${esc(e.id)}">${ver?'Mostrar menos':`Ver todas as dos processos (${gaps.length})`}</button>`:''}
${rs.length?`<details class="sv-res"><summary>${rs.length} resolvida${rs.length===1?'':'s'}</summary><ul class="sy-ab sv-l">${rs.map(li).join('')}</ul></details>`:''}${form}</section>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sv-val]');if(!b)return;const a=b.dataset.svVal;
if(a==='ver'){if(SV.vVer.has(b.dataset.id))SV.vVer.delete(b.dataset.id);else SV.vVer.add(b.dataset.id);render();return}
if(a==='del'){if(!conf2('Excluir esta validação? Esta ação não pode ser desfeita.'))return;const id=b.dataset.id;SV.val=SV.val.filter(v=>v.id!==id);render();await svApagarVal(id)}});
document.addEventListener('change',async e=>{const t=e.target;if(!t.dataset||t.dataset.svVal!=='toggle')return;const v=SV.val.find(x=>x.id===t.dataset.id);if(!v)return;
v.resolvida=t.checked;render();await svGravarVal(v)});
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-sv-val-form]');if(!f)return;e.preventDefault();
const texto=(document.getElementById('sv-vt').value||'').trim();if(texto.length<2){toast('Descreva a validação');document.getElementById('sv-vt').focus();return}
const v={id:uid(),sistema_id:f.dataset.svValForm,texto:texto.slice(0,300),responsavel:(document.getElementById('sv-vr').value||'').trim().slice(0,80),resolvida:false,criado_por:AUTH.user?.id||null};
SV.val.push(v);render();toast('Validação adicionada');await svGravarVal(v)});

/* ================= v19: editor de fluxogramas ao vivo =================
   O próprio desenho é o editor: clicar na caixa para renomear, adicionar Etapa/Botão/Decisão/Notificação,
   ligar caixas, rotular setas (Sim/Não), escolher "onde acontece" e a cor de destaque. Tudo aparece na hora
   e é salvo sozinho. O desenho se organiza automaticamente (vertical ou horizontal). */
const CF_TIPOS=[['etapa','Etapa'],['botao','Botão'],['decisao','Decisão'],['notificacao','Notificação']];
const CF_TIPOS_SEL=[...CF_TIPOS,['fim','Fim']];
const CF_COR_TIPO={etapa:'#2F6BFF',botao:'#0891B2',decisao:'#8B2FD6',notificacao:'#E8590C',inicio:'#2F6BFF',fim:'#E11D8A'};
const CF_VAL_COR={CONFIRMADO:'#12B981',INFERIDO:'#F59E0B',PENDENTE:'#F43F5E'};
const CF_DESTAQUES=['#2F6BFF','#12B981','#0891B2','#8B5CF6','#D946EF','#F43F5E','#F59E0B','#475569'];
const CF_AMBIENTES=[['Faiston One','#2F6BFF'],['App do técnico','#0E9F6E'],['Tiflux','#E8590C'],['WhatsApp','#16A34A'],['SAP Business One','#7C3AED'],['Planilha (Excel)','#0F766E'],['E-mail','#64748B'],['Presencial (campo)','#CA8A04']];
const CF={edit:null,sel:null,ligar:null,hist:[],amb:false,estado:'',orig:null,novo:false,sujo:false};
const cfId=()=>'n'+uid().slice(0,6);

/* ---- normalização (aceita fluxos antigos, só com a lista de passos) ---- */
function svNorm(f){f.locais=Array.isArray(f.locais)?f.locais:[];f.nos=Array.isArray(f.nos)?f.nos:[];
const hex=c=>/^#[0-9a-fA-F]{6}$/.test(c||'');f.locais.forEach(l=>{if(!l.id)l.id='l'+uid().slice(0,5);if(!hex(l.cor))l.cor='#64748B';l.nome=String(l.nome||'')});
f.nos.forEach((n,i)=>{if(!n.id)n.id='n'+(i+1);if(!['etapa','botao','decisao','notificacao','inicio','fim'].includes(n.tipo))n.tipo='etapa';if(!CF_VAL_COR[n.val])delete n.val;if(n.onde==null)n.onde='';n.destaque=hex(n.destaque)?n.destaque:''});
if(!Array.isArray(f.arestas)||(!f.arestas.length&&f.nos.length>1)){f.arestas=f.nos.slice(1).map((n,i)=>({de:f.nos[i].id,para:n.id,rot:''}))}
f.direcao=f.direcao==='h'?'h':'v';return f}
const cfFluxo=()=>CF.edit?SV.f.find(f=>f.id===CF.edit):null;

/* ---- layout automático em camadas ---- */
function cfTam(n){return n.tipo==='decisao'?{w:210,h:96}:n.tipo==='inicio'?{w:130,h:44}:{w:190,h:56}}
function cfLayout(f){const ns=f.nos,es=f.arestas.filter(e=>ns.some(n=>n.id===e.de)&&ns.some(n=>n.id===e.para)),v=f.direcao!=='h';
const idx=new Map(ns.map((n,i)=>[n.id,i])),out={},inc={};ns.forEach(n=>{out[n.id]=[];inc[n.id]=[]});es.forEach(e=>{out[e.de].push(e.para);inc[e.para].push(e.de)});
/* arestas que voltam (formam ciclo) não entram no cálculo dos níveis */
const back=new Set(),estado={};const dfs=id=>{estado[id]=1;out[id].forEach(p=>{if(estado[p]===1)back.add(id+'>'+p);else if(!estado[p])dfs(p)});estado[id]=2};
ns.filter(n=>!inc[n.id].length).forEach(n=>{if(!estado[n.id])dfs(n.id)});ns.forEach(n=>{if(!estado[n.id])dfs(n.id)});
const nivel={};ns.forEach(n=>nivel[n.id]=0);
for(let k=0;k<ns.length+1;k++){let mud=false;es.forEach(e=>{if(back.has(e.de+'>'+e.para))return;if(nivel[e.para]<nivel[e.de]+1){nivel[e.para]=nivel[e.de]+1;mud=true}});if(!mud)break}
const camadas=[];ns.forEach(n=>{(camadas[nivel[n.id]]=camadas[nivel[n.id]]||[]).push(n)});
const M=n=>v?cfTam(n).h:cfTam(n).w,C=n=>v?cfTam(n).w:cfTam(n).h,GM=60,GC=34,pos={};
let maxC=0;const largura=cam=>cam.reduce((a,n)=>a+C(n),0)+GC*(cam.length-1);camadas.forEach(c=>{if(c)maxC=Math.max(maxC,largura(c))});
let m=20;camadas.forEach(cam=>{if(!cam)return;
cam.sort((a,b)=>{const med=n=>{const ps=inc[n.id].filter(p=>pos[p]);return ps.length?ps.reduce((s,p)=>s+pos[p].c+pos[p].cs/2,0)/ps.length:(idx.get(n.id)||0)*1e3};return med(a)-med(b)||idx.get(a.id)-idx.get(b.id)});
let c=20+(maxC-largura(cam))/2;const alt=Math.max(...cam.map(M));
cam.forEach(n=>{pos[n.id]={m:m+(alt-M(n))/2,c,ms:M(n),cs:C(n)};c+=C(n)+GC});m+=alt+GM});
const total={m:m-GM+20,c:maxC+40};
ns.forEach(n=>{const p=pos[n.id];if(!p)return;const t=cfTam(n);p.x=v?p.c:p.m;p.y=v?p.m:p.c;p.w=t.w;p.h=t.h});
return{pos,back,W:v?total.c:total.m,H:v?total.m:total.c,v,es}}

/* ---- desenho (SVG) ---- */
function cfNoSvg(n,p,f,ed,sel){const loc=f.locais.find(l=>l.id===n.onde),cor=n.destaque||(loc&&loc.cor)||'';
const fixo=n.tipo==='inicio'||n.tipo==='fim',cheio=!!cor||fixo,base=cor||(n.tipo==='fim'?CF_COR_TIPO.fim:CF_COR_TIPO.inicio),gid='g'+String(f.id).replace(/\W/g,'').slice(-6)+n.id.replace(/\W/g,'');
const borda=(!cheio&&n.val&&CF_VAL_COR[n.val])||CF_COR_TIPO[n.tipo]||'#2F6BFF';
let lin=flxQuebra(n.t||(ed?'(sem texto)':''),n.tipo==='decisao'?15:22);if(lin.length>3){lin=lin.slice(0,3);lin[2]=lin[2].replace(/.?.?$/,'…')}const ty=p.y+p.h/2-(lin.length-1)*8;
const txt=lin.map((l,i)=>`<tspan x="${p.x+p.w/2}" y="${ty+i*16}">${esc(l)}</tspan>`).join('');
let forma;
if(n.tipo==='decisao')forma=`<polygon points="${p.x+p.w/2},${p.y} ${p.x+p.w},${p.y+p.h/2} ${p.x+p.w/2},${p.y+p.h} ${p.x},${p.y+p.h/2}" class="cf-sh" fill="${cheio?`url(#${gid})`:'var(--cf-bg)'}" stroke="${cheio?base:borda}" stroke-width="2"/>`;
else{const r=(n.tipo==='botao'||n.tipo==='notificacao'||n.tipo==='inicio'||n.tipo==='fim')?p.h/2:12;forma=`<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${r}" class="cf-sh" fill="${cheio?`url(#${gid})`:'var(--cf-bg)'}" stroke="${cheio?base:borda}" stroke-width="2" ${(n.tipo==='notificacao'||n.val==='PENDENTE')&&!cheio?'stroke-dasharray="6 4"':''}/>`}
const def=cheio?`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${esc(base)}"/><stop offset="1" stop-color="${esc(base)}" stop-opacity=".78"/></linearGradient>`:'';
const ctl=ed&&sel?`<g class="cf-ctl"><g data-cf="depois" role="button" tabindex="0" aria-label="Adicionar caixa depois desta"><circle cx="${p.x+p.w/2}" cy="${p.y+p.h+(f.direcao==='h'?-p.h/2:0)+(f.direcao==='h'?0:14)}" r="11"/><text x="${p.x+p.w/2}" y="${p.y+p.h+(f.direcao==='h'?-p.h/2:0)+(f.direcao==='h'?0:14)}" dy=".35em">+</text></g><g data-cf="excluir-no" role="button" tabindex="0" aria-label="Excluir esta caixa"><circle cx="${p.x+p.w}" cy="${p.y}" r="10"/><text x="${p.x+p.w}" y="${p.y}" dy=".35em">×</text></g></g>`:'';
const bol=n.val&&CF_VAL_COR[n.val]?`<circle class="cf-val" cx="${p.x+(n.tipo==='decisao'?p.w/2:12)}" cy="${p.y+(n.tipo==='decisao'?12:0)}" r="6" fill="${CF_VAL_COR[n.val]}" stroke="var(--cf-bg)" stroke-width="2"><title>${n.val==='CONFIRMADO'?'Confirmado':n.val==='INFERIDO'?'Inferido':'A confirmar'}</title></circle>`:'';
return`<g class="cf-nd ${cheio?'cheio':''} ${sel?'sel':''} ${CF.ligar===n.id?'lig':''}" data-cfn="${esc(n.id)}" ${ed?'role="button" tabindex="0"':''} aria-label="${esc(n.t)}">${def}${forma}<text class="cf-t" text-anchor="middle" fill="${cheio?'#fff':'var(--foreground)'}">${txt}</text>${bol}</g>${ctl}`}
function cfArestaSvg(e,i,L,f,ed,sel){const a=L.pos[e.de],b=L.pos[e.para];if(!a||!b)return'';const v=L.v,back=L.back.has(e.de+'>'+e.para);let d,lx,ly;
if(back){const xr=v?Math.max(a.x+a.w,b.x+b.w)+46:0,yb=v?0:Math.max(a.y+a.h,b.y+b.h)+46;
if(v){d=`M${a.x+a.w} ${a.y+a.h/2} H${xr} V${b.y+b.h/2} H${b.x+b.w}`;lx=xr;ly=(a.y+b.y+b.h)/2}else{d=`M${a.x+a.w/2} ${a.y+a.h} V${yb} H${b.x+b.w/2} V${b.y+b.h}`;lx=(a.x+b.x+b.w)/2;ly=yb}}
else if(v){const x1=a.x+a.w/2,y1=a.y+a.h,x2=b.x+b.w/2,y2=b.y,ym=y1+Math.max(14,(y2-y1)/2);d=x1===x2?`M${x1} ${y1} V${y2}`:`M${x1} ${y1} V${ym} H${x2} V${y2}`;lx=(x1+x2)/2;ly=x1===x2?(y1+y2)/2:ym}
else{const x1=a.x+a.w,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2,xm=x1+Math.max(14,(x2-x1)/2);d=y1===y2?`M${x1} ${y1} H${x2}`:`M${x1} ${y1} H${xm} V${y2} H${x2}`;lx=y1===y2?(x1+x2)/2:xm;ly=(y1+y2)/2}
const rot=e.rot?`<g class="cf-rot"><rect x="${lx-22}" y="${ly-10}" width="44" height="20" rx="10"/><text x="${lx}" y="${ly}" dy=".35em" text-anchor="middle">${esc(e.rot)}</text></g>`:'';
return`<g class="cf-ed ${sel?'sel':''}" ${ed?`data-cfe="${i}" role="button" tabindex="0" aria-label="Seta${e.rot?' '+esc(e.rot):''}"`:''}><path d="${d}" class="cf-hit"/><path d="${d}" class="cf-ln" marker-end="url(#cf-seta)"/>${rot}</g>`}
function cfSvg(f,ed){const L=cfLayout(f),sel=CF.sel;
if(!f.nos.length)return'<p class="empty4">Fluxograma vazio. Use "Adicionar" para criar a primeira caixa.</p>';
const arestas=L.es.map(e=>({e,i:f.arestas.indexOf(e)})).map(({e,i})=>cfArestaSvg(e,i,L,f,ed,ed&&sel&&sel.k==='e'&&sel.id===i)).join('');
const nos=f.nos.map(n=>L.pos[n.id]?cfNoSvg(n,L.pos[n.id],f,ed,ed&&sel&&sel.k==='n'&&sel.id===n.id):'').join('');
return`<div class="cf-cv ${ed?'ed':''}" data-cfcv><svg viewBox="0 0 ${Math.max(L.W,260)} ${Math.max(L.H,120)}" width="${Math.max(L.W,260)}" height="${Math.max(L.H,120)}" role="img" aria-label="Fluxograma ${esc(f.titulo)}"><defs><marker id="cf-seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>${arestas}${nos}</svg></div>`}
function cfLegenda(f){const temVal=f.nos.some(n=>n.val),usados=new Set(f.nos.map(n=>n.onde).filter(Boolean)),l=f.locais.filter(x=>usados.has(x.id));
return`<div class="cf-leg"><span class="cf-lg"><i style="background:linear-gradient(90deg,#2F6BFF,#0B9BE8)"></i>Início</span>${temVal?`<span class="cf-lt">Validação</span><span class="cf-lg"><b class="cf-pt" style="background:#12B981"></b>Confirmado</span><span class="cf-lg"><b class="cf-pt" style="background:#F59E0B"></b>Inferido</span><span class="cf-lg"><b class="cf-pt" style="background:#F43F5E"></b>A confirmar</span>`:''}${l.length?`<span class="cf-lt">Onde acontece</span>${l.map(x=>`<span class="cf-lg"><i style="background:${esc(x.cor)}"></i>${esc(x.nome)}</span>`).join('')}`:''}</div>`}

/* ---- barra de edição ---- */
function cfBarra(f){const s=CF.sel,no=s&&s.k==='n'?f.nos.find(n=>n.id===s.id):null,ar=s&&s.k==='e'?f.arestas[s.id]:null;
const loc=f.locais.map(l=>`<button type="button" class="cf-chip ${no&&no.onde===l.id?'on':''}" style="--c:${esc(l.cor)}" data-cf="onde" data-id="${esc(l.id)}" ${no?'':'disabled'} title="${no?'Aplicar à caixa selecionada':'Selecione uma caixa'}"><i></i>${esc(l.nome)}</button>`).join('');
const amb=CF.amb?`<div class="cf-amb"><p class="cap3">Ambientes: nome e cor de cada lugar onde os passos acontecem.</p>${f.locais.map((l,i)=>`<div class="cf-loc"><input type="color" value="${esc(l.cor)}" data-cfl="${i}" data-k="cor" aria-label="Cor do ambiente ${i+1}"><input class="ia-in" value="${esc(l.nome)}" data-cfl="${i}" data-k="nome" maxlength="40" aria-label="Nome do ambiente ${i+1}" autocomplete="off"><button type="button" class="fx-tool" data-cf="amb-rm" data-i="${i}" aria-label="Remover ambiente ${i+1}">${ic('trash')}</button></div>`).join('')}${f.locais.length<12?`<button type="button" class="btn3 sm" data-cf="amb-add">${ic('plus')}Novo ambiente</button>`:''}</div>`:'';
const insp=no?`<div class="cf-insp"><label class="ia-lbl" for="cf-tx">Texto da caixa</label><input id="cf-tx" class="ia-in" value="${esc(no.t)}" data-cft="no" maxlength="140" placeholder="Descreva o passo" autocomplete="off"><select class="sel4" data-cft="tipo" aria-label="Tipo da caixa">${CF_TIPOS_SEL.map(([k,n])=>`<option value="${k}" ${no.tipo===k?'selected':''}>${n}</option>`).join('')}</select><button type="button" class="btn3 sm" data-cf="depois">${ic('plus')}Caixa depois</button><button type="button" class="btn3 sm" data-cf="excluir-no">${ic('trash')}Excluir caixa</button></div>`
:ar?`<div class="cf-insp"><label class="ia-lbl" for="cf-el">Texto da seta</label><input id="cf-el" class="ia-in" value="${esc(ar.rot||'')}" data-cft="rot" maxlength="20" placeholder="Ex.: Sim" autocomplete="off"><button type="button" class="btn3 sm" data-cf="rot" data-r="Sim">Sim</button><button type="button" class="btn3 sm" data-cf="rot" data-r="Não">Não</button><button type="button" class="btn3 sm" data-cf="rot" data-r="">Sem texto</button><button type="button" class="btn3 sm" data-cf="inverter">⇄ Inverter</button><button type="button" class="btn3 sm" data-cf="excluir-ar">${ic('trash')}Excluir seta</button></div>`
:'<p class="cap3 cf-dica">Clique em uma caixa para renomear, mudar o tipo, escolher onde acontece ou ligar a outra. Clique numa seta para dar nome (Sim/Não), inverter ou excluir.</p>';
return`<div class="cf-bar"><p class="cap3 cf-ajuda"><b>Ao vivo:</b> o desenho muda na hora, mas só é guardado quando você clicar em <b>Salvar</b>. Clique na caixa para editar · Ligar: escolha a origem, toque em <b>Ligar</b> e clique no destino · <b>Delete</b> apaga a caixa ou seta selecionada · <b>Esc</b> tira a seleção.</p>
<div class="cf-row"><button type="button" class="btn3 sm ${CF.ligar?'pri':''}" data-cf="ligar" ${no||CF.ligar?'':'disabled'}>${ic('arrow')}${CF.ligar?'Clique no destino…':'Ligar'}</button><button type="button" class="btn3 sm" data-cf="desfazer" ${CF.hist.length?'':'disabled'}>${ic('reset')}Desfazer</button>
<span class="cf-seg" role="group" aria-label="Direção"><button type="button" class="${f.direcao!=='h'?'on':''}" data-cf="dir" data-d="v" aria-pressed="${f.direcao!=='h'}">↓ Vertical</button><button type="button" class="${f.direcao==='h'?'on':''}" data-cf="dir" data-d="h" aria-pressed="${f.direcao==='h'}">→ Horizontal</button></span>
<span class="cf-lb">Adicionar</span>${CF_TIPOS.map(([k,n])=>`<button type="button" class="cf-add t-${k}" data-cf="add" data-t="${k}">${n}</button>`).join('')}<span id="cf-st" class="cf-st" role="status">${esc(CF.estado)}</span><button type="button" class="btn3 sm" data-cf="cancelar">Cancelar</button><button type="button" class="btn3 pri sm" data-cf="salvar">Salvar</button></div>
<div class="cf-row"><span class="cf-lb">Onde acontece</span>${loc||'<span class="cap3">Nenhum ambiente ainda.</span>'}${no&&no.onde?`<button type="button" class="cf-chip" data-cf="onde" data-id="">Sem ambiente</button>`:''}<button type="button" class="cf-chip amb" data-cf="amb-toggle">${ic('edit')}Ambientes</button></div>${amb}
<div class="cf-row"><span class="cf-lb">Destaque</span>${CF_DESTAQUES.map(c=>`<button type="button" class="cf-sw ${no&&no.destaque===c?'on':''}" style="background:${c}" data-cf="cor" data-c="${c}" ${no?'':'disabled'} aria-label="Destacar com a cor ${c}"></button>`).join('')}${no&&no.destaque?'<button type="button" class="cf-chip" data-cf="cor" data-c="">Sem destaque</button>':''}</div>
${insp}</div>`}

/* ---- cartão do fluxograma no sistema ---- */
function svFluxoCard(f,pode){const ed=CF.edit===f.id&&pode,aberto=SV.abertos.has(f.id);
return`<details class="fl-flow cf-flow ${ed?'editando':''}" data-cf-card="${esc(f.id)}" ${aberto?'open':''}><summary><span class="sy-fh"><span class="cf-tag ${esc(f.rotulo)}">${esc(svRotNome(f.rotulo))}</span>${ed?`<input id="cf-ti" class="ia-in cf-ti" value="${esc(f.titulo)}" data-cft="titulo" maxlength="140" aria-label="Título do fluxograma" autocomplete="off"><select class="sel4 cf-ro" data-cft="rotulo" aria-label="Etiqueta">${SV_ROT.map(([k,n])=>`<option value="${k}" ${f.rotulo===k?'selected':''}>${n}</option>`).join('')}</select>`:`<span class="t"><b>${esc(f.titulo)}</b><small>${f.nos.length} caixa${f.nos.length===1?'':'s'} · fluxo criado no Caderno${f.substitui?' (substitui o gerado)':''}</small></span>`}${pode?`<span class="cf-acts">${ed?`<span class="cf-edit-on">Editando${CF.sujo?' · não salvo':''}</span>`:`<button type="button" class="btn3 sm" data-cf="editar" data-id="${esc(f.id)}">${ic('edit')}Editar aqui</button>`}${svPodeApagarFluxo(f)?(f.substitui?`<button type="button" class="btn3 sm" data-cf="apagar" data-id="${esc(f.id)}" title="Descarta a sua versão e volta ao fluxo gerado do procedimento">${ic('reset')}Voltar ao original</button>`:`<button type="button" class="fx-tool" data-cf="apagar" data-id="${esc(f.id)}" title="Excluir" aria-label="Excluir ${esc(f.titulo)}">${ic('trash')}</button>`):''}</span>`:''}${ed?'':`<span class="sy-ver">Ver fluxo ${ic('right')}</span>`}</span></summary><div class="fl-corpo">${ed?cfBarra(f):''}${cfLegenda(f)}${cfSvg(f,ed)}</div></details>`}
SV.abertos=SV.abertos||new Set();
document.addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('cf-auto')&&d.open){const c=d.querySelector('.cf-adiado');const p=lt(d.dataset.cfProc);if(c&&p){const h=document.createElement('div');h.innerHTML=cfCorpoAuto(p,d.dataset.cfBase);c.replaceWith(...h.childNodes)}}
if(d.classList&&d.classList.contains('cf-flow')){const id=d.dataset.cfCard;if(d.open)SV.abertos.add(id);else{SV.abertos.delete(id)}}},true);

/* ---- edição: tudo passa por aqui (histórico, salvar sozinho, redesenhar) ---- */
function cfSnap(f){return JSON.stringify({nos:f.nos,arestas:f.arestas,locais:f.locais,direcao:f.direcao})}
function cfMut(fn,semHist){const f=cfFluxo();if(!f)return;if(!semHist){CF.hist.push(cfSnap(f));if(CF.hist.length>60)CF.hist.shift()}fn(f);cfSujo(f);render()}
function cfSujo(f){CF.sujo=true;CF.estado='Alterações não salvas';const el=document.getElementById('cf-st');if(el){el.textContent=CF.estado;el.classList.add('sujo')}}
const cfNovoLocalAmb=()=>CF_AMBIENTES.map(([nome,cor])=>({id:'l'+uid().slice(0,5),nome,cor}));
const CF_ACAO_TIPO={abrir:'botao',clicar:'botao',preencher:'etapa',selecionar:'etapa',observar:'etapa'};
function cfDoProc(p){const nos=[{id:'i0',t:'Início',tipo:'inicio',onde:'',destaque:''},...p.steps.map((s,i)=>({id:'s'+(i+1),t:s.title,tipo:CF_ACAO_TIPO[s.action]||'etapa',onde:'',destaque:'',val:s.validation||''})),{id:'fim',t:'Fim',tipo:'fim',onde:'',destaque:''}];
return svNorm({id:'auto-'+String(p.id).replace(/\W/g,'').slice(-8),titulo:p.name,rotulo:'proc',locais:[],nos,arestas:nos.slice(1).map((n,i)=>({de:nos[i].id,para:n.id,rot:''})),direcao:'v'})}
function cfCorpoAuto(p,base){const f=cfDoProc(p);return`${p.objective?`<p class="fl-obj">${esc(p.objective)}</p>`:''}${cfLegenda(f)}${cfSvg(f,false)}${(p.gaps||[]).length?`<div class="fl-gaps"><b>O que ainda falta confirmar</b><ul>${p.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></div>`:''}<a class="lnk4" href="${pLink(p,base)}">Abrir o passo a passo completo</a>`}
function svFluxoAuto(p,x,base,pode){const id='auto:'+p.id,aberto=SV.abertos.has(id),d=doneCount(p),n=p.steps.length;
return`<details class="fl-flow cf-flow cf-auto" data-cf-card="${esc(id)}" data-cf-proc="${esc(p.id)}" data-cf-base="${esc(base)}" ${aberto?'open':''}><summary><span class="sy-fh"><span class="cf-tag proc">Procedimento</span><span class="t"><b>${esc(p.name)}</b><small>${n} passos${d?` · ${d}/${n} feitos`:''}${p.system!==x.e.id?` · ligado de ${esc(W(p.system).name)}`:''}</small></span>${badge(overall(p))}${pode?`<span class="cf-acts"><button type="button" class="btn3 sm" data-cf="copia" data-id="${esc(p.id)}" data-sis="${esc(x.e.id)}">${ic('edit')}Editar aqui</button></span>`:''}<span class="sy-ver">Ver fluxo ${ic('right')}</span></span></summary><div class="fl-corpo" data-cf-corpo>${aberto?cfCorpoAuto(p,base):'<div class="cf-adiado"></div>'}</div></details>`}
function cfCriar(sid,partir){if(CF.edit){toast('Salve ou cancele a edição que está aberta antes de criar outro fluxograma.');return}let f;
if(partir){const b=cfDoProc(partir);f=svNorm({id:uid(),sistema_id:sid,titulo:partir.name,rotulo:'hoje',locais:cfNovoLocalAmb(),nos:b.nos,arestas:b.arestas,direcao:'v',substitui:partir.id,criado_por:AUTH.user?.id||null})}
else{const ini={id:cfId(),t:'Início',tipo:'inicio',onde:'',destaque:''},e1={id:cfId(),t:'Primeiro passo',tipo:'etapa',onde:'',destaque:''};
f=svNorm({id:uid(),sistema_id:sid,titulo:'Novo fluxograma',rotulo:'hoje',locais:cfNovoLocalAmb(),nos:[ini,e1],arestas:[{de:ini.id,para:e1.id,rot:''}],direcao:'v',substitui:'',criado_por:AUTH.user?.id||null})}
const nos=f.nos;
SV.f.push(f);CF.edit=f.id;CF.novo=true;CF.orig=null;CF.sel={k:'n',id:nos[1].id};CF.ligar=null;CF.hist=[];SV.abertos.add(f.id);cfSujo(f);render();setTimeout(()=>document.getElementById('cf-tx')?.focus(),60)}
function cfAdicionar(f,tipo,de){const n={id:cfId(),t:tipo==='decisao'?'Pergunta?':tipo==='botao'?'Botão':tipo==='notificacao'?'Notificação':'Novo passo',tipo,onde:'',destaque:''};
const base=de?f.nos.find(x=>x.id===de):null;f.nos.push(n);
if(base){const sai=f.arestas.filter(e=>e.de===base.id&&base.tipo!=='decisao');
if(sai.length&&base.tipo!=='decisao'){const alvo=sai[0].para;sai[0].para=n.id;f.arestas.push({de:n.id,para:alvo,rot:''})}
else{const ja=f.arestas.filter(e=>e.de===base.id).length;f.arestas.push({de:base.id,para:n.id,rot:base.tipo==='decisao'?(ja===0?'Sim':ja===1?'Não':''):''})}}
else if(f.nos.length>1){const ult=f.nos[f.nos.length-2];f.arestas.push({de:ult.id,para:n.id,rot:''})}
CF.sel={k:'n',id:n.id};return n}
function cfExcluirNo(f,id){const ent=f.arestas.filter(e=>e.para===id),sai=f.arestas.filter(e=>e.de===id);
f.arestas=f.arestas.filter(e=>e.de!==id&&e.para!==id);
if(ent.length===1&&sai.length===1&&ent[0].de!==sai[0].para)f.arestas.push({de:ent[0].de,para:sai[0].para,rot:ent[0].rot||''});
f.nos=f.nos.filter(n=>n.id!==id);CF.sel=null;CF.ligar=null}
const cfCopia=f=>JSON.stringify({titulo:f.titulo,rotulo:f.rotulo,locais:f.locais,nos:f.nos,arestas:f.arestas,direcao:f.direcao});
function cfFechar(){CF.edit=null;CF.sel=null;CF.ligar=null;CF.hist=[];CF.amb=false;CF.sujo=false;CF.novo=false;CF.orig=null;CF.estado=''}
async function cfSalvar(){const f=cfFluxo();if(!f)return;
if(String(f.titulo||'').trim().length<2){toast('Dê um título ao fluxograma');document.getElementById('cf-ti')?.focus();return}
if(!f.nos.some(n=>String(n.t||'').trim())){toast('Escreva o texto de pelo menos uma caixa');return}
f.titulo=f.titulo.trim();const ok=await svGravarFluxo(f);
if(ok){cfFechar();toast('Fluxograma salvo');render()}else{CF.estado='Não salvou';const el=document.getElementById('cf-st');if(el)el.textContent=CF.estado}}
function cfCancelar(){const f=cfFluxo();if(!f){cfFechar();render();return}
if(CF.sujo&&!conf2('Descartar as alterações que ainda não foram salvas? Toque de novo para confirmar.'))return;
if(CF.novo){const i=SV.f.findIndex(x=>x.id===f.id);if(i>=0)SV.f.splice(i,1)}else if(CF.orig){Object.assign(f,JSON.parse(CF.orig))}
cfFechar();render();toast('Alterações descartadas')}
window.addEventListener('beforeunload',e=>{if(CF.edit&&CF.sujo){e.preventDefault();e.returnValue=''}});
document.addEventListener('click',async e=>{
const nd=e.target.closest('[data-cfn]'),ed=e.target.closest('[data-cfe]'),bt=e.target.closest('[data-cf]'),cv=e.target.closest('[data-cfcv]');
if(bt){const a=bt.dataset.cf;if(['editar','apagar'].includes(a)){e.preventDefault();e.stopPropagation()}
const f=cfFluxo();
if(a==='novo'){cfCriar(bt.dataset.id,null);return}
if(a==='copia'){const p=lt(bt.dataset.id);if(p)cfCriar(bt.dataset.sis,p);return}
if(a==='editar'){const g=SV.f.find(x=>x.id===bt.dataset.id);if(!g)return;svNorm(g);if(CF.edit&&CF.edit!==g.id){toast('Salve ou cancele a edição que está aberta antes de editar outro fluxograma.');return}CF.edit=g.id;CF.sel=null;CF.ligar=null;CF.hist=[];CF.novo=false;CF.sujo=false;CF.orig=cfCopia(g);CF.estado='';SV.abertos.add(g.id);render();return}
if(a==='apagar'){const g=SV.f.find(x=>x.id===bt.dataset.id);if(!g)return;if(conf2(g.substitui?'Voltar ao fluxo gerado do procedimento? A sua versão será descartada.':'Excluir este fluxograma? Esta ação não pode ser desfeita.')){if(CF.edit===g.id)CF.edit=null;if(await svApagarFluxo(g.id)){toast(g.substitui?'Voltou ao fluxo gerado':'Fluxograma excluído');render()}}return}
if(!f)return;
if(a==='salvar'){await cfSalvar();return}
if(a==='cancelar'){cfCancelar();return}
if(a==='desfazer'){const h=CF.hist.pop();if(h){const o=JSON.parse(h);Object.assign(f,o);CF.sel=null;CF.ligar=null;cfSujo(f);render()}return}
if(a==='dir'){cfMut(g=>{g.direcao=bt.dataset.d});return}
if(a==='add'){cfMut(g=>{cfAdicionar(g,bt.dataset.t,CF.sel&&CF.sel.k==='n'?CF.sel.id:null)});setTimeout(()=>document.getElementById('cf-tx')?.focus(),50);return}
if(a==='depois'){const s=CF.sel;if(s&&s.k==='n'){cfMut(g=>{const base=g.nos.find(n=>n.id===s.id);cfAdicionar(g,base&&base.tipo==='decisao'?'etapa':'etapa',s.id)});setTimeout(()=>document.getElementById('cf-tx')?.focus(),50)}return}
if(a==='excluir-no'){const s=CF.sel;if(s&&s.k==='n')cfMut(g=>cfExcluirNo(g,s.id));return}
if(a==='ligar'){if(CF.ligar){CF.ligar=null;render()}else if(CF.sel&&CF.sel.k==='n'){CF.ligar=CF.sel.id;render()}return}
if(a==='onde'){const s=CF.sel;if(s&&s.k==='n')cfMut(g=>{const n=g.nos.find(x=>x.id===s.id);if(n)n.onde=bt.dataset.id});return}
if(a==='cor'){const s=CF.sel;if(s&&s.k==='n')cfMut(g=>{const n=g.nos.find(x=>x.id===s.id);if(n)n.destaque=bt.dataset.c});return}
if(a==='rot'){const s=CF.sel;if(s&&s.k==='e')cfMut(g=>{if(g.arestas[s.id])g.arestas[s.id].rot=bt.dataset.r});return}
if(a==='inverter'){const s=CF.sel;if(s&&s.k==='e')cfMut(g=>{const x=g.arestas[s.id];if(x)[x.de,x.para]=[x.para,x.de]});return}
if(a==='excluir-ar'){const s=CF.sel;if(s&&s.k==='e')cfMut(g=>{g.arestas.splice(s.id,1);CF.sel=null});return}
if(a==='amb-toggle'){CF.amb=!CF.amb;render();return}
if(a==='amb-add'){cfMut(g=>{g.locais.push({id:'l'+uid().slice(0,5),nome:'Novo ambiente',cor:SV_CORES[g.locais.length%SV_CORES.length]})});return}
if(a==='amb-rm'){const i=+bt.dataset.i;cfMut(g=>{const l=g.locais[i];if(!l)return;g.locais.splice(i,1);g.nos.forEach(n=>{if(n.onde===l.id)n.onde=''})});return}
return}
if(!CF.edit)return;const f=cfFluxo();if(!f)return;
if(nd){const id=nd.dataset.cfn;
if(CF.ligar){if(CF.ligar!==id&&!f.arestas.some(x=>x.de===CF.ligar&&x.para===id)){const de=CF.ligar;cfMut(g=>{const o=g.nos.find(n=>n.id===de);const ja=g.arestas.filter(x=>x.de===de).length;g.arestas.push({de,para:id,rot:o&&o.tipo==='decisao'?(ja===0?'Sim':ja===1?'Não':''):''});CF.sel={k:'e',id:g.arestas.length-1}});CF.ligar=null;render()}else{CF.ligar=null;render()}return}
CF.sel={k:'n',id};render();return}
if(ed){CF.sel={k:'e',id:+ed.dataset.cfe};render();return}
if(cv&&CF.sel){CF.sel=null;CF.ligar=null;render()}});
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset)return;const f=cfFluxo();if(!f)return;
if(t.dataset.cft==='no'&&CF.sel&&CF.sel.k==='n'){const n=f.nos.find(x=>x.id===CF.sel.id);if(n){n.t=t.value;cfSujo(f);cfRedesenhar(f)}}
else if(t.dataset.cft==='rot'&&CF.sel&&CF.sel.k==='e'){const a=f.arestas[CF.sel.id];if(a){a.rot=t.value;cfSujo(f);cfRedesenhar(f)}}
else if(t.dataset.cft==='titulo'){f.titulo=t.value;cfSujo(f)}
else if(t.dataset.cfl!==undefined){const l=f.locais[+t.dataset.cfl];if(l){l[t.dataset.k]=t.value;cfSujo(f);cfRedesenhar(f)}}});
/* redesenha só o desenho (e a legenda) enquanto se digita, para não perder o foco do campo */
function cfRedesenhar(f){const cv=document.querySelector('.cf-flow.editando [data-cfcv]'),lg=document.querySelector('.cf-flow.editando .cf-leg');
if(cv){const h=document.createElement('div');h.innerHTML=cfSvg(f,true);cv.replaceWith(h.firstElementChild)}
if(lg){const h=document.createElement('div');h.innerHTML=cfLegenda(f);lg.replaceWith(h.firstElementChild)}}
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset)return;const f=cfFluxo();if(!f)return;
if(t.dataset.cft==='tipo'&&CF.sel&&CF.sel.k==='n')cfMut(g=>{const n=g.nos.find(x=>x.id===CF.sel.id);if(n)n.tipo=t.value});
else if(t.dataset.cft==='rotulo'){f.rotulo=t.value;cfSujo(f);render()}
else if(t.dataset.cfl!==undefined&&t.dataset.k==='cor'){const l=f.locais[+t.dataset.cfl];if(l){l.cor=t.value;cfSujo(f);render()}}});
document.addEventListener('keydown',e=>{if(!CF.edit)return;const f=cfFluxo();if(!f)return;const emCampo=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
if(e.key==='Escape'){if(CF.ligar){CF.ligar=null;render()}else if(CF.sel){CF.sel=null;render()}return}
if((e.key==='Delete'||e.key==='Backspace')&&!emCampo&&CF.sel){e.preventDefault();if(CF.sel.k==='n')cfMut(g=>cfExcluirNo(g,CF.sel.id));else cfMut(g=>{g.arestas.splice(CF.sel.id,1);CF.sel=null});return}
if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('[data-cfn],[data-cfe],[data-cf]')&&!emCampo){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
if(e.key==='Enter'&&e.target.id==='cf-tx'){e.preventDefault();const s=CF.sel;if(s&&s.k==='n'){cfMut(g=>cfAdicionar(g,'etapa',s.id));setTimeout(()=>{const x=document.getElementById('cf-tx');if(x){x.focus();x.select()}},50)}}});

/* ================= v48: criar um procedimento a partir de uma transcrição (Groq) =================
   Fluxo: "Começar em branco" abre a Entrada (abas Upload inteligente | Manual). Upload -> Processar -> PRÉVIA para o humano aprovar
   -> só então o editor abre preenchido (nome, objetivo, sistema, passos, telas, lacunas).
   Usa a mesma chave e o mesmo modelo do teste em Gravações (GQ). O texto é anonimizado por gvTrNorm antes de sair.
   Passos entram como "Inferido" (ou "Pendente" quando a IA ficou em dúvida), nunca como "Confirmado". */
const PG={aba:'upload',tr:'',arq:'',nfal:0,gid:'',cap:'',ini:'',fim:'',rodando:false,abort:null,res:null};
const PG_MAX=14000;
const pgGravs=()=>X.filter(r=>r.transcript&&r.transcript.trim());
function pgFonteNome(){if(PG.gid){const r=X.find(x=>x.id===PG.gid);return r?r.title:''}return PG.arq}
function pgLinhas(){let ls;if(PG.gid){const r=X.find(x=>x.id===PG.gid);ls=r?gvTrLinhas({transcript:r.transcript}):[]}
else{const ti=PG.tr.trim()?gvTrNorm(PG.tr):null;ls=ti?gvTrLinhas({transcript:ti.texto}):[]}
const a=PG.ini.trim()?gvTempo(PG.ini):0,b=PG.fim.trim()?gvTempo(PG.fim):Infinity;
return{ls:ls.filter(l=>l.t>=(a==null?0:a)&&l.t<(b==null?Infinity:b)),a,b,total:ls.length}}
const PG_SVG=(d,n)=>`<svg viewBox="0 0 24 24" width="${n||22}" height="${n||22}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PG_UP='<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>';
const PG_SPK='<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>';
const PG_PEN='<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>';
const PG_DOC='<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>';
/* ---- tela de entrada ---- */
function iaEntrada(){const gs=pgGravs(),r=PG.gid?X.find(x=>x.id===PG.gid):null,caps=r&&r.chapters?r.chapters:[];
const tem=PG.gid?!!r:!!PG.tr.trim(),up=PG.aba==='upload';
const abas=`<div class="en-tabs" role="tablist" aria-label="Como começar"><button type="button" role="tab" aria-selected="${up}" class="${up?'on':''}" data-pg="aba" data-v="upload">${PG_SVG(PG_UP,16)}Upload inteligente</button><button type="button" role="tab" aria-selected="${!up}" class="${up?'':'on'}" data-pg="aba" data-v="manual">${PG_SVG(PG_PEN,16)}Manual</button></div>`;
const topo=hd4('Novo procedimento','Entrada de material','Upload inteligente ou entrada manual')+abas;
if(!up)return topo+`<section class="en-card"><h2>${PG_SVG(PG_PEN,20)}Escrever do zero</h2><p class="cap3">Você já sabe o processo de cor? Abra o formulário vazio e escreva passo a passo.</p><div class="fx-acts"><button type="button" class="btn3 pri" data-pg="manual-go">${ic('plus')}Começar em branco</button><button type="button" class="btn3" data-pg="voltar">Voltar às opções</button></div></section>`;
return topo+`<div class="en-banner">${PG_SVG(PG_SPK,22)}<div><b>Importação inteligente com IA</b><span>A IA lê a transcrição e propõe o procedimento: nome, objetivo, sistema, passos e o que falta confirmar. Você aprova antes de o formulário ser preenchido.</span></div></div>
<section class="en-card"><h2>${PG_SVG(PG_SPK,20)}Upload inteligente <span class="en-badge">Detecção automática</span></h2>
<label class="en-drop ${tem&&!PG.gid?'ok':''}" for="pg-trf" data-pg-drop><span class="en-dic">${PG_SVG(PG_UP,30)}</span><b>${tem&&!PG.gid?'Trocar o arquivo':'Arraste seu arquivo aqui ou clique para selecionar'}</b><small>${tem&&!PG.gid?esc(PG.arq)+' · '+PG.nfal+' falas reconhecidas':'Formatos aceitos: Word (.docx), PDF, VTT, SRT e TXT, até 10 MB'}</small><span class="en-fmt">${PG_SVG(PG_DOC,18)}${PG_SVG(PG_DOC,18)}${PG_SVG(PG_DOC,18)}</span><input id="pg-trf" class="gv-fin" type="file" accept=".docx,.pdf,.vtt,.srt,.txt" aria-label="Enviar a transcrição em Word ou PDF"></label>
${gs.length?`<div class="en-ou"><div><label class="ia-lbl" for="pg-gid">Ou use uma gravação que já tem transcrição</label><select id="pg-gid" class="sel4"><option value="">Escolher uma gravação…</option>${gs.map(g=>`<option value="${esc(g.id)}" ${PG.gid===g.id?'selected':''}>${esc(g.title)}</option>`).join('')}</select></div>${caps.length?`<div><label class="ia-lbl" for="pg-cap">Capítulo da gravação</label><select id="pg-cap" class="sel4"><option value="">Gravação inteira</option>${caps.map((c,i)=>`<option value="${i}" ${PG.cap===String(i)?'selected':''}>${Z(c.startSeconds)} · ${esc(c.title)}</option>`).join('')}</select></div>`:''}</div>`:''}
<div class="en-info">${PG_SVG(PG_SPK,20)}<div><b>Processamento inteligente</b><span>O sistema lê o arquivo (Word, PDF ou legenda), anonimiza falantes e dados pessoais e envia o texto ao Groq. A IA monta um procedimento por vez; cabem cerca de 25 minutos de fala. Para gravações com vários processos, escolha o capítulo ou envie só o trecho.</span></div></div>
<details class="gv-ia" open><summary>Configuração do Groq</summary><div class="gv-iab"><div class="mp-2"><div><label class="ia-lbl" for="gq-k">Chave da API do Groq</label><input id="gq-k" class="ia-in" type="password" autocomplete="off" spellcheck="false" value="${esc(GQ.chave)}" placeholder="gsk_…"></div><div><label class="ia-lbl" for="gq-m">Modelo</label><select id="gq-m" class="sel4">${GQ_MODELOS.map(([k,n])=>`<option value="${k}" ${GQ.modelo===k?'selected':''}>${esc(n)}</option>`).join('')}</select></div></div>
<label class="gv-ok"><input type="checkbox" id="gq-l" ${GQ.lembrar?'checked':''}> Lembrar a chave neste navegador (só use em computador seu)</label>
<label class="gv-ok"><input type="checkbox" id="gq-c" ${GQ.ciente?'checked':''}> Entendo que o texto da transcrição, já anonimizado, será enviado ao Groq.</label></div></details>
<button type="button" class="en-go" data-pg="gerar" ${PG.rodando||!tem?'disabled':''}>${PG_SVG(PG_SPK,18)}${PG.rodando?'Processando…':'Processar arquivo'}</button>${PG.rodando?'<button type="button" class="btn3 sm en-stop" data-pg="parar">Parar</button>':''}
<p class="cap3 en-hint" role="status">${GQ.msg?esc(GQ.msg):(tem?'Pronto para processar.':'Selecione um arquivo para processar.')}</p>
<div class="fx-acts"><button type="button" class="btn3 sm" data-pg="voltar">Voltar às opções</button></div></section>`}
/* ---- prévia para o humano aprovar ---- */
function iaPrevia(){const r=PG.res;if(!r)return iaEntrada();const sis=r.sistema==='outro'?'Outro sistema':(at.find(s=>s.id===r.sistema)||{}).name||r.sistema;
const pend=r.passos.filter(p=>p.validacao==='PENDENTE').length;
const lista=(a)=>a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="cap3">Nada informado.</p>';
return hd4('Novo procedimento','Revise o que a IA entendeu','Nada foi salvo ainda. Confira o nome, os passos e o que falta confirmar. Depois aprove para abrir o formulário preenchido.')+
`<div class="en-banner ok">${PG_SVG('<path d="M20 6L9 17l-5-5"/>',22)}<div><b>Análise concluída${pgFonteNome()?` · ${esc(pgFonteNome())}`:''}</b><span>${r.passos.length} passo${r.passos.length===1?'':'s'}${pend?`, ${pend} marcado${pend===1?'':'s'} como pendente${pend===1?'':'s'} por dúvida da IA`:''}. A IA pode errar: confira com quem executa o processo.</span></div></div>
<section class="en-card en-prev"><dl><div><dt>Nome do procedimento</dt><dd><b>${esc(r.nome)}</b></dd></div><div><dt>Sistema</dt><dd>${esc(sis)}${r.categoria?` · ${esc(r.categoria)}`:''}</dd></div><div class="w"><dt>Objetivo</dt><dd>${esc(r.objetivo)||'<span class="cap3">Nada informado.</span>'}</dd></div><div class="w"><dt>Antes de começar</dt><dd>${lista(r.pre_requisitos)}</dd></div></dl>
<h3>Passos</h3><ol class="en-passos">${r.passos.map((p,i)=>`<li class="en-st" data-i="${i}"><span class="ia-n">${i+1}</span><div><b>${esc(p.titulo)}</b> <span class="b3d mute">${esc(Ze[p.acao]||p.acao)}</span> <span class="b3d ${p.validacao==='PENDENTE'?'bad':'warn'}">${esc(Ge[p.validacao])}</span>${p.descricao?`<small>${esc(p.descricao)}</small>`:''}${p.valor?`<small>Valor: <code>${esc(p.valor)}</code></small>`:''}${p.observacao?`<small>Observação: ${esc(p.observacao)}</small>`:''}</div></li>`).join('')}</ol>
<h3>O que ainda falta confirmar</h3>${lista(r.lacunas)}
<div class="fx-acts en-acts"><button type="button" class="en-go" data-pg="aprovar">${PG_SVG('<path d="M20 6L9 17l-5-5"/>',18)}Aprovar e preencher o formulário</button><button type="button" class="btn3" data-pg="refazer">Refazer</button><button type="button" class="btn3" data-pg="descartar">Descartar</button></div></section>`}
/* ---- pedido ao Groq ---- */
function pgExemplo(){const alvo=G.find(p=>/usuário de loja/i.test(p.name)&&p.steps.length>=4)||G.find(p=>p.steps.length>=4&&p.system==='soma')||G.find(p=>p.steps.length>=4);if(!alvo)return'';
const cut=(t,n)=>String(t||'').slice(0,n);
return JSON.stringify({nome:alvo.name,objetivo:cut(alvo.objective,200),sistema:alvo.system,categoria:cut((alvo.path||[])[1]||'',60),pre_requisitos:(alvo.prerequisites||[]).slice(0,3).map(x=>cut(x,120)),passos:alvo.steps.slice(0,4).map(s=>({titulo:cut(s.title,90),descricao:cut(s.body,180),acao:s.action,valor:'',observacao:cut(s.note,120),certeza:'alta'})),lacunas:(alvo.gaps||[]).slice(0,2).map(x=>cut(x,120))})}
function pgPrompt(ls){return`Sistemas disponíveis (use exatamente o id):
${at.map(s=>`- ${s.id} = ${s.name}`).join('\n')}
- outro = Outro sistema

Exemplo de procedimento já cadastrado (siga este estilo de escrita):
${pgExemplo()}

Transcrição do treinamento (cada linha começa com o horário):
${ls.map(l=>`[${Z(l.t)}] ${l.x}`).join('\n')}

Monte UM procedimento passo a passo com o que foi ensinado neste trecho. Regras:
- "nome": começa com verbo no infinitivo, até 90 caracteres (ex.: "Solicitar usuário de loja").
- "objetivo": uma ou duas frases dizendo para que serve e quando usar.
- "sistema": o id do sistema da lista onde o processo acontece; se nenhum servir, "outro".
- "categoria": curta (ex.: "Criação de Usuário"), ou vazio.
- "pre_requisitos": lista do que é preciso ter antes (acessos, dados); lista vazia se não foi dito.
- "passos": em ordem. Cada passo tem "titulo" (verbo no imperativo, ex.: "Abra o formulário"), "descricao" (detalhes só do que foi dito), "acao" (abrir, clicar, selecionar, preencher ou observar), "valor" (nome exato do campo, botão ou opção, só se foi dito; senão vazio), "observacao" (alerta ou exceção dita; senão vazio), e "certeza" ("alta" se o passo foi mostrado ou dito com clareza; "baixa" se você deduziu ou ficou ambíguo) e "minuto" (o horário [h:mm:ss] copiado da transcrição, da fala em que o passo começa; vazio se não souber).
- "lacunas": o que não ficou claro e precisa ser confirmado com quem executa.
Não invente campos, regras nem nomes de pessoas. Não escreva senhas, e-mails nem outros dados pessoais. Se o trecho não ensina um procedimento, devolva "passos": [].
Responda só com JSON neste formato: {"nome":"","objetivo":"","sistema":"","categoria":"","pre_requisitos":[],"passos":[{"titulo":"","descricao":"","acao":"","valor":"","observacao":"","certeza":"","minuto":""}],"lacunas":[]}`}
function pgLer(json){let o;try{o=JSON.parse(json?.choices?.[0]?.message?.content||'')}catch(e){return null}
const t=(v,n)=>String(v==null?'':v).replace(/\s+/g,' ').trim().slice(0,n),lista=(a,n,m)=>(Array.isArray(a)?a:[]).map(x=>t(x,m)).filter(Boolean).slice(0,n);
const sistema=at.some(s=>s.id===o?.sistema)?o.sistema:'outro';
const passos=(Array.isArray(o?.passos)?o.passos:[]).map(p=>({titulo:t(p?.titulo,200),descricao:t(p?.descricao,800),acao:ACOES5.includes(p?.acao)?p.acao:'clicar',valor:t(p?.valor,200)||null,observacao:t(p?.observacao,400)||null,validacao:p?.certeza==='baixa'?'PENDENTE':'INFERIDO',tempo:vtParse(p?.minuto)})).filter(p=>p.titulo).slice(0,40);
if(!passos.length)return null;
return{nome:t(o.nome,140),objetivo:t(o.objetivo,600),sistema,categoria:t(o.categoria,60),pre_requisitos:lista(o.pre_requisitos,12,200),lacunas:lista(o.lacunas,12,250),palavras_chave:[],passos}}
async function pgArquivo(f0){const r=await gvExtrair(f0);if(!r)return;Object.assign(PG,{tr:r.texto,arq:f0.name,nfal:r.ti.falas,gid:'',cap:'',ini:'',fim:''});GQ.msg='';render();toast(`Arquivo lido: ${r.ti.falas} falas reconhecidas.`)}
async function pgGerar(){if(PG.rodando)return;
if(!/^gsk_[A-Za-z0-9_-]{20,}$/.test(GQ.chave.trim())){toast('Cole a chave do Groq (ela começa com gsk_).');return}
if(!GQ.ciente){toast('Marque a confirmação de envio do texto ao Groq.');return}
const {ls,a,b,total}=pgLinhas();
if(!total){toast('Envie a transcrição ou escolha uma gravação antes.');return}
if(a==null||b==null){toast('Horário inválido.');return}
if(!ls.length){toast('Não há falas nesse trecho.');return}
const chars=ls.reduce((n,l)=>n+l.x.length+10,0);
if(chars>PG_MAX){GQ.msg=`O texto tem cerca de ${Math.round(chars/1000)} mil caracteres, mais do que cabe de uma vez (cerca de ${PG_MAX/1000} mil). Se for uma gravação cadastrada, escolha um capítulo; se for arquivo, envie só o trecho do procedimento que você quer montar.`;render();return}
GQ.msg='Lendo a transcrição e montando o procedimento…';PG.rodando=true;PG.abort=new AbortController();render();
try{const j=await gqChamar({model:GQ.modelo,temperature:0.2,response_format:{type:'json_object'},messages:[{role:'system',content:'Você documenta procedimentos operacionais de TI a partir de transcrições de treinamentos. Responda somente com JSON válido.'},{role:'user',content:pgPrompt(ls)}]},PG.abort.signal);
const r=pgLer(j);
if(!r){GQ.msg='A IA não encontrou um procedimento nesse texto (ou respondeu em formato inesperado). Ajuste o trecho ou tente de novo.'}
else{if(!r.nome)r.nome='Procedimento a partir de '+(pgFonteNome()||'transcrição');GQ.msg='';if(PG.gid){r.gravacao_id=PG.gid;r.video_inicio=Number.isFinite(ls[0]&&ls[0].t)?ls[0].t:null}PG.res=r;IA.rascunho=r;IA.editId=null;IA.estado='previa';PG.rodando=false;PG.abort=null;render();window.scrollTo(0,0);return}}
catch(e){GQ.msg=e&&e.name==='AbortError'?'Processamento interrompido.':(e.message||'Falha ao falar com o Groq.')}
PG.rodando=false;PG.abort=null;render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(!b)return;const a=b.dataset.pg;
if(a==='gerar')pgGerar();
else if(a==='parar'&&PG.abort)PG.abort.abort();
else if(a==='aba'){PG.aba=b.dataset.v;render()}
else if(a==='manual-go'){abrirEditor(novoVazio(),{})}
else if(a==='voltar'){IA.estado='idle';IA.rascunho=null;GQ.msg='';render()}
else if(a==='aprovar'&&PG.res){const r=PG.res;PG.res=null;IA.editId=null;abrirEditor(r,{ia:pgFonteNome()||'transcrição'})}
else if(a==='refazer'){PG.res=null;IA.rascunho=null;IA.estado='entrada';render()}
else if(a==='descartar'){PG.res=null;IA.rascunho=null;IA.estado='idle';GQ.msg='';render()}});
document.addEventListener('change',e=>{const t=e.target;
if(t.id==='pg-trf'&&t.files&&t.files[0]){pgArquivo(t.files[0]);return}
if(t.id==='pg-gid'){Object.assign(PG,{gid:t.value,cap:'',ini:'',fim:''});if(t.value)Object.assign(PG,{tr:'',arq:'',nfal:0});render();return}
if(t.id==='pg-cap'){PG.cap=t.value;const r=X.find(x=>x.id===PG.gid),cs=r&&r.chapters?r.chapters:[];if(t.value===''){PG.ini='';PG.fim=''}else{const i=+t.value;PG.ini=Z(cs[i].startSeconds);PG.fim=cs[i+1]?Z(cs[i+1].startSeconds):''}render()}});
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('[data-pg-drop]');if(d){e.preventDefault();d.classList.add('arrasta')}});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('[data-pg-drop]');if(d)d.classList.remove('arrasta')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('[data-pg-drop]');if(!d)return;e.preventDefault();d.classList.remove('arrasta');const f0=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f0)pgArquivo(f0)});

/* v51 — anexos de consulta em cada procedimento (bucket privado "anexos-procedimentos" + tabela procedimento_anexos).
   No modo demonstração (sem Supabase) os anexos ficam só na sessão do navegador. */
const AN={max:20*1024*1024,bucket:'anexos-procedimentos',c:{},carregando:{},subindo:{},erro:{},ok:false,avisou:false};
const AN_EXT=['pdf','png','jpg','jpeg','webp','gif','doc','docx','xls','xlsx','ppt','pptx','txt','csv'];
const anTam=n=>n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1).replace('.',',')+' MB';
const anData=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('pt-BR')};
const anExt=n=>((String(n).match(/\.([A-Za-z0-9]+)$/)||[])[1]||'').toLowerCase();
const anPode=()=>DEMO||podeEditar();
const anPodeApagar=a=>DEMO||AUTH.papel==='admin'||!!(AUTH.user&&a.criado_por===AUTH.user.id);
const anLimpa=n=>String(n).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9._-]+/g,'_').slice(-90);
const anMsg=e=>{const m=String((e&&e.message)||e||'');
if(/relation|does not exist|schema cache|bucket not found/i.test(m))return'O banco ainda não está preparado para anexos. Aplique a migração 20261118120000 no Supabase.';
if(/row-level security|policy|not allowed|unauthorized|permission/i.test(m))return'Seu perfil não tem permissão para esta ação com anexos.';
if(/mime|type/i.test(m))return'Este tipo de arquivo não é aceito.';
if(/size|too large|exceed/i.test(m))return'O arquivo passa do limite de 20 MB.';
return'Não foi possível concluir: '+m};
const anIcone='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>';
const anClip='<svg class="fz-i" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.4a1.7 1.7 0 0 1-2.4-2.4L15 7"/></svg>';
function anBox(p){return`<div class="fx-box an-box" data-an-box="${esc(p.id)}">${anInner(p.id)}</div>`}
function anInner(id){const l=AN.c[id],pode=anPode();
const lista=l===undefined?'<p class="cap3" role="status">Carregando anexos…</p>':l.length?`<ul class="an-list">${l.map(a=>`<li class="an-it"><span class="an-ext">${esc((anExt(a.nome)||'arq').slice(0,4))}</span><span class="an-nm"><b>${esc(a.nome)}</b><small>${anTam(a.tamanho||0)}${a.criado_em?' · '+anData(a.criado_em):''}</small></span><span class="an-ac"><button type="button" class="btn3 sm" data-an="abrir" data-id="${esc(a.id)}">Abrir</button><button type="button" class="btn3 sm" data-an="baixar" data-id="${esc(a.id)}">Baixar</button>${anPodeApagar(a)?`<button type="button" class="btn3 sm an-rm" data-an="apagar" data-id="${esc(a.id)}" aria-label="Excluir o anexo ${esc(a.nome)}">Excluir</button>`:''}</span></li>`).join('')}</ul>`:'<p class="cap3">Nenhum anexo neste procedimento.</p>';
const envio=!pode?'<p class="cap3">Seu perfil só consulta os anexos. Para enviar, peça acesso de editor.</p>':
`<label class="an-ck"><input type="checkbox" id="an-ok" ${AN.ok?'checked':''}><span>Confirmo que o arquivo <b>não tem dados pessoais</b> nem informações de clientes ou lojas que não possam ser vistas por todo o time.</span></label>
<label class="gv-drop an-drop ${AN.ok&&!AN.subindo[id]?'':'off'}" for="an-f" data-an-drop><span class="gv-dic">${anIcone}</span><span class="gv-dtx"><b>${AN.subindo[id]?'Enviando…':'Anexar arquivo'}</b><small>${AN.ok?'Clique aqui ou arraste (PDF, imagem, Word, Excel, PowerPoint ou texto, até 20 MB)':'Marque a confirmação acima para liberar o envio'}</small></span><input id="an-f" class="gv-fin" type="file" accept=".${AN_EXT.join(',.')}" ${AN.ok&&!AN.subindo[id]?'':'disabled'}></label>
${DEMO?'<p class="cap3">Modo demonstração: os anexos ficam só nesta sessão do navegador.</p>':''}`;
return`<h2>${anClip}Anexos e consultas</h2>${lista}${envio}`}
function anPinta(id){document.querySelectorAll('[data-an-box]').forEach(b=>{if(b.dataset.anBox===id)b.innerHTML=anInner(id)})}
async function anCarrega(id){if(AN.c[id]!==undefined||AN.carregando[id])return;AN.carregando[id]=1;
if(DEMO||!SB||!AUTH.user)AN.c[id]=[];
else{try{const r=await SB.from('procedimento_anexos').select('*').eq('proc_id',id).order('criado_em',{ascending:false});if(r.error)throw r.error;AN.c[id]=r.data}
catch(e){AN.c[id]=[];if(!AN.avisou){AN.avisou=true;toast(anMsg(e))}}}
delete AN.carregando[id];anPinta(id)}
async function anEnviar(id,f){const ext=anExt(f.name);
if(!AN_EXT.includes(ext)){toast('Tipo de arquivo não aceito. Use PDF, imagem, Word, Excel, PowerPoint ou texto.');return}
if(f.size>AN.max){toast('O arquivo passa do limite de 20 MB.');return}
if(!f.size){toast('O arquivo está vazio.');return}
if(!AN.ok){toast('Marque a confirmação de que o arquivo não tem dados pessoais.');return}
AN.subindo[id]=1;anPinta(id);
if(DEMO){(AN.c[id]=AN.c[id]||[]).unshift({id:'d'+Date.now(),nome:f.name,tamanho:f.size,criado_em:new Date().toISOString(),url:URL.createObjectURL(f),demo:true});toast('Anexo adicionado (só nesta sessão).')}
else{const caminho=`${anLimpa(id)}/${(window.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now()}-${anLimpa(f.name)}`;
try{const u=await SB.storage.from(AN.bucket).upload(caminho,f,{contentType:f.type||undefined,upsert:false});if(u.error)throw u.error;
const r=await SB.from('procedimento_anexos').insert({proc_id:id,nome:f.name.slice(0,150),tipo:f.type||'',tamanho:f.size,caminho}).select().single();
if(r.error){await SB.storage.from(AN.bucket).remove([caminho]);throw r.error}
AN.c[id]=[r.data,...(AN.c[id]||[])];toast('Anexo enviado.')}catch(e){toast(anMsg(e))}}
delete AN.subindo[id];AN.ok=false;anPinta(id)}
async function anAbrir(id,aid,baixar){const a=(AN.c[id]||[]).find(x=>x.id===aid);if(!a)return;
if(a.demo){const l=document.createElement('a');l.href=a.url;l.target='_blank';l.rel='noopener';if(baixar)l.download=a.nome;document.body.appendChild(l);l.click();l.remove();return}
const w=baixar?null:window.open('about:blank','_blank');
try{const r=await SB.storage.from(AN.bucket).createSignedUrl(a.caminho,120,baixar?{download:a.nome}:undefined);if(r.error)throw r.error;
if(w)w.location.href=r.data.signedUrl;else{const l=document.createElement('a');l.href=r.data.signedUrl;l.target='_blank';l.rel='noopener';document.body.appendChild(l);l.click();l.remove()}}
catch(e){if(w)w.close();toast(anMsg(e))}}
async function anApagar(id,aid){const a=(AN.c[id]||[]).find(x=>x.id===aid);if(!a)return;if(!conf2('Excluir este anexo? Não tem volta.'))return;
if(!a.demo&&!DEMO){try{const r=await SB.from('procedimento_anexos').delete().eq('id',aid);if(r.error)throw r.error;await SB.storage.from(AN.bucket).remove([a.caminho])}catch(e){toast(anMsg(e));return}}
else if(a.url)URL.revokeObjectURL(a.url);
AN.c[id]=AN.c[id].filter(x=>x.id!==aid);anPinta(id);toast('Anexo excluído.')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-an]');if(!b)return;const box=b.closest('[data-an-box]');if(!box)return;const id=box.dataset.anBox,a=b.dataset.an;
if(a==='abrir')anAbrir(id,b.dataset.id,false);else if(a==='baixar')anAbrir(id,b.dataset.id,true);else if(a==='apagar')anApagar(id,b.dataset.id)});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='an-ok'){AN.ok=t.checked;const box=t.closest('[data-an-box]');if(box)anPinta(box.dataset.anBox);return}
if(t.id==='an-f'){const box=t.closest('[data-an-box]'),f=t.files&&t.files[0];t.value='';if(box&&f)anEnviar(box.dataset.anBox,f)}});
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('[data-an-drop]');if(d&&!d.classList.contains('off')){e.preventDefault();d.classList.add('arrasta')}});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('[data-an-drop]');if(d)d.classList.remove('arrasta')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('[data-an-drop]');if(!d)return;e.preventDefault();d.classList.remove('arrasta');
const box=d.closest('[data-an-box]'),f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(!box||!f)return;
if(!AN.ok){toast('Marque a confirmação de que o arquivo não tem dados pessoais.');return}anEnviar(box.dataset.anBox,f)});
const _anRender=render;render=function(){_anRender.apply(this,arguments);document.querySelectorAll('[data-an-box]').forEach(b=>anCarrega(b.dataset.anBox))};

/* v53 — tela de etapas do procedimento (modo foco) no novo layout:
   topo com progresso, lista de etapas + "Antes de começar" à esquerda, etapa no centro,
   vídeo + anexos e consultas + status da validação à direita, rodapé com Anterior / Marcar como feito / Próximo. */
const FZ={more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
clip:'<path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.4a1.7 1.7 0 0 1-2.4-2.4L15 7"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
check:'<path d="M20 6 9 17l-5-5"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
list:'<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
alert:'<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4.5M12 17.5h.01"/>',
shield:'<path d="M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
video:'<rect x="3" y="4.5" width="18" height="13" rx="2.2"/><path d="M10 9.2 14.6 11 10 12.8z"/><path d="M8 21h8"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
bad:'<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>',
play:'<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
fav:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
print:'<path d="M7 9V3h10v6M7 17H5a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 8h6"/>'};
const fzS=(k,s=20,cl='')=>`<svg class="fz-i ${cl}" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FZ[k]}</svg>`;
const fzV={CONFIRMADO:['ok','check'],INFERIDO:['warn','clock'],PENDENTE:['bad','bad']};
const fzRot={abrir:'Abrir',clicar:'Clicar em',selecionar:'Selecionar',preencher:'Preencher com',observar:'Observar'};
function focusView(p,idx){
const n=p.steps.length,c=Math.min(Math.max(idx,0),n-1),l=p.steps[c],cap=l.captureId?F.find(f=>f.id===l.captureId):null;
const d=isDone(p.id,c),all=doneCount(p)===n,fav=isFav(p.id),last=c===n-1,pct=Math.round((c+1)/n*100);
const dl=p.ia?[]:demoLinks(p),rec=nrec(p.ia?p.vrec:K(p)),others=[...new Set([K(p),...chaptersOf(p.id).map(x=>x.recording)])].filter(r=>r!==K(p));
const caps=[...new Set(p.steps.map(s=>s.captureId).filter(Boolean))].map(id=>F.find(f=>f.id===id)).filter(Boolean);
const vrec=p.ia?p.vrec:K(p),demo=l.time&&vrec?{recording:vrec,seconds:z(l.time)}:(p.ia?(p.vrec?{recording:p.vrec,seconds:p.vstart||0}:null):dl[0]);
const vtxt=v=>v==='INFERIDO'?'Inferido – precisa de validação':Ge[v];
const stg=l.validation==='CONFIRMADO'?3:l.validation==='PENDENTE'?2:1;
const info=[];if(l.value)info.push(`Valor informado: <b>${esc(l.value)}</b>`);if(l.origin)info.push(`De onde vem: ${esc(l.origin)}`);if(l.destination)info.push(`Para onde vai: ${esc(l.destination)}`);
if(!info.length&&c===0)p.prerequisites.slice(0,2).forEach(x=>info.push(esc(x)));
const obs=[];if(l.note)obs.push(esc(l.note));if(l.validation!=='CONFIRMADO')obs.push('Ainda precisa de validação. Não trate este passo como instrução definitiva.');
const btn=(act,k,label,extra='')=>`<button type="button" class="fz-ib" data-act="${act}" data-id="${esc(p.id)}" title="${label}" aria-label="${label}" ${extra}>${fzS(k,20)}</button>`;
const mi=(act,k,label)=>`<button type="button" class="fz-mi" data-act="${act}" data-id="${esc(p.id)}">${fzS(k,18)}${label}</button>`;
const screen=cap?captureFig(cap,false):'';
return`<article class="fz" aria-labelledby="fx-title">
<header class="fz-top"><a class="fz-ib fz-x" href="#" ${dn({p:null,passo:null})} aria-label="Fechar procedimento" title="Fechar (Esc)">${fzS('x',18)}</a>
<div class="fz-tt"><div class="fz-bc">${esc(p.path.join(' › '))}</div><h1 id="fx-title">${esc(p.name)}</h1></div>
<div class="fz-prog" role="group" aria-label="Progresso do procedimento"><span class="fz-pl">Progresso do procedimento</span><div class="fz-pb"><div class="fz-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${c+1}"><i style="width:${pct}%"></i></div><b>${c+1} de ${n} (${pct}%)</b></div></div>
<div class="fz-tools">${btn('fav','fav',fav?'Remover dos favoritos':'Favoritar',`aria-pressed="${fav}"`)}${btn('copy-link','link','Copiar link deste passo')}
<details class="fz-menu"><summary class="fz-ib" aria-label="Mais ações" title="Mais ações">${fzS('more',20)}</summary><div class="fz-pop">${p.ia?`<div class="fz-ia">${iaTools(p)}</div>`:''}${mi('print','print','Imprimir ou salvar em PDF')}${doneCount(p)?mi('reset','reset','Reiniciar progresso'):''}</div></details></div></header>
<div class="fz-grid">
<aside class="fz-left" aria-label="Etapas do procedimento"><section class="fz-card fz-steps"><h2>Etapas do procedimento</h2>
<ol>${p.steps.map((s,i)=>{const[k,ic2]=fzV[s.validation]||fzV.PENDENTE,dn2=isDone(p.id,i);return`<li class="${i===c?'c':''} ${dn2?'d':''}"><button type="button" ${dn({passo:String(i+1)})} ${i===c?'aria-current="step"':''}><span class="n">${dn2&&i!==c?fzS('check',16):i+1}</span><span class="tx"><b>${esc(s.title)}</b><small class="${k}">${fzS(ic2,13)}${s.validation==='INFERIDO'&&i===c?'Inferido · Validar':esc(Ge[s.validation])}</small></span></button></li>`}).join('')}</ol></section>
<section class="fz-card fz-pre"><h2>${fzS('info',20)}Antes de começar</h2>${p.prerequisites.length?`<ul>${p.prerequisites.map(x=>`<li>${fzS('check',15)}<span>${esc(x)}</span></li>`).join('')}</ul>`:'<p class="cap3">Nada a preparar.</p>'}</section>
<section class="fz-card fz-sobre"><h2>${fzS('book',22)}Sobre este procedimento</h2><p>${esc(p.objective)}${(p.recording&&!p.ia)?' O que foi visto na gravação não é procedimento homologado.':''}</p>${p.role?`<p class="fz-role"><b>Quem executa:</b> ${esc(p.role)} <span class="cap3">(papel visto na gravação; não é designação formal)</span></p>`:''}<p class="cap3">${p.category?`Categoria: ${esc(p.category)}. `:''}${p.subcategory?`Subcategoria: ${esc(p.subcategory)}. `:''}Fonte: ${esc(p.sources.join(', '))} · Revisão: ${esc(p.reviewedAt)} · <span class="mono3">${esc(p.id)}</span></p></section></aside>
<section class="fz-stage">${all?`<div class="fz-done" role="status">${fzS('check',22)}<div><b>Procedimento concluído</b><p>Os ${n} passos estão marcados como feitos neste navegador.</p></div></div>`:''}
<div class="fz-card fz-main ${d?'is-done':''}">
<div class="fz-chips"><span class="fz-chip ${fzV[l.validation][0]}">${fzS(fzV[l.validation][1],16)}${esc(vtxt(l.validation))}</span><span class="fz-chip mute">${esc(W(p.system).name)}</span>${d?`<span class="fz-chip ok">${fzS('check',16)}Feito</span>`:''}<span class="fz-chip step">Etapa ${String(c+1).padStart(2,'0')} de ${String(n).padStart(2,'0')}</span></div>
<h2 class="fz-h">${esc(l.title)}</h2>${l.body?`<p class="fz-sub">${esc(l.body)}</p>`:''}
${l.value?`<div class="fz-val">${fzS('search',22)}<div><span class="fz-vl">${esc(fzRot[l.action]||'Valor')}</span><b>${esc(l.value)}</b></div><button type="button" class="fz-copy" data-act="copy-val" data-v="${esc(l.value)}">${ic('copy')}Copiar</button></div>`:''}
<div class="fz-info">
<section class="fz-ib1"><h3>${fzS('target',22)}O que fazer</h3><p>${esc(l.body||l.title)}</p></section>
<section class="fz-ib2"><h3>${fzS('list',22)}Informações necessárias</h3>${info.length?`<ul>${info.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p>Nada além do que está em “Antes de começar”.</p>'}</section>
<section class="fz-ib3"><h3>${fzS('alert',22)}Observações</h3>${obs.length?obs.map(x=>`<p>${x}</p>`).join(''):'<p>Sem observações.</p>'}</section></div>
${l.time&&vrec?`<a class="fz-demo" href="#" ${dn(JSON.parse(jlink(vrec,z(l.time))))}><span class="fz-pl2">${fzS('play',18)}</span>Ver demonstração desta etapa (${Z(z(l.time))})</a>`:''}
${!last?`<a class="fz-next" href="#" ${dn({passo:String(c+2)})}>${fzS('arrow',18)}<span>Próximo passo: <b>${esc(p.steps[c+1].title)}</b></span></a>`:''}</div>
<section class="fz-card fz-gaps"><h2>${fzS('alert',22)}O que ainda falta confirmar</h2>${p.gaps.length?`<ul>${p.gaps.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="cap3">Nenhuma lacuna registrada.</p>'}</section>
${p.decisions&&p.decisions.length?`<section class="fz-card fz-gaps"><h2>${fzS('list',22)}Decisões, exceções e avisos</h2><ul>${p.decisions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`:''}</section>
<aside class="fz-right" aria-label="Apoio ao passo">
${p.ia?`<section class="fz-card fz-origem">${iaOrigemBox(p)}</section>`:''}${(demo?`<section class="fz-card fz-vid"><h2>${fzS('video',22)}Demonstração em vídeo</h2><a class="fz-thumb" href="#" ${dn(JSON.parse(jlink(demo.recording,demo.seconds)))} aria-label="Ver demonstração — ${Z(demo.seconds)}"><span class="fz-sys">${esc(W(p.system).name)}</span><span class="fz-play">${fzS('play',30)}</span><span class="fz-dur">${Z(demo.seconds)}</span></a><p class="cap3">Origem: “${esc(rec?.title)}” (${rec?Fe(rec.date):''}, ${esc(rec?.source)}).${p.timeRange?` Trecho ${esc(p.timeRange)}.`:''}${others.length?` Também citado em ${others.map(r=>esc(Ae[r])).join(', ')}.`:''}</p></section>`:'')}
<section class="fz-card an-box" data-an-box="${esc(p.id)}">${anInner(p.id)}</section>
${screen?`<section class="fz-card fz-cap"><h2>Captura da gravação</h2>${screen}</section>`:''}
${caps.length?`<section class="fz-card fz-caps"><h2>${fzS('video',22)}Capturas da gravação</h2><div class="fx-btns">${caps.map(k=>{const i=p.steps.findIndex(s=>s.captureId===k.id);return`<a class="btn3 sm" href="#" ${dn({passo:String(i+1)})}><span class="mono3">${k.globalTime}</span>${esc(k.caption)}</a>`}).join('')}</div></section>`:''}
<section class="fz-card fz-val3">${vlCard(p,c)}</section></aside></div>
<footer class="fz-foot"><button type="button" class="fz-bt" ${dn({passo:String(c)})} ${c===0?'disabled':''}>${fzS('back',18)}Anterior</button><span class="fz-sp"></span>
<button type="button" class="fz-bt ${d?'okb':''}" data-act="done" data-id="${esc(p.id)}" data-i="${c}" aria-pressed="${d}">${fzS('check',18)}${d?'Feito':'Marcar como feito'}</button>
${last?(all?'':`<button type="button" class="fz-bt pri" data-act="done-next" data-id="${esc(p.id)}" data-i="${c}">${fzS('check',18)}Concluir procedimento</button>`):`<button type="button" class="fz-bt pri" data-act="done-next" data-id="${esc(p.id)}" data-i="${c}">${d?'Próximo passo':'Feito, próximo passo'}${fzS('arrow',18)}</button>`}</footer>
</article>`}
document.addEventListener('click',e=>{document.querySelectorAll('details.fz-menu[open]').forEach(m=>{if(!m.contains(e.target)||e.target.closest('.fz-mi'))m.open=false})});

/* v55 — vínculo do procedimento do time com uma gravação cadastrada (campo "Vídeo de origem" e minuto por passo).
   Colunas novas em procedimentos: gravacao_id, video_inicio. O minuto de cada passo vai dentro de "passos" (campo tempo). */
function hmsTxt(t){if(!Number.isFinite(t))return'';t=Math.max(0,Math.floor(t));const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return(h?h+':'+String(m).padStart(2,'0'):String(m))+':'+String(s).padStart(2,'0')}
function hmsP(t){t=Math.max(0,Math.floor(t));return String(Math.floor(t/3600)).padStart(2,'0')+':'+String(Math.floor(t%3600/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
function vtParse(txt){const m=/^\s*\[?(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)\]?\s*$/.exec(String(txt==null?'':txt));if(!m)return null;return(m[1]?+m[1]*3600:0)+(+m[2])*60+(+m[3])}
function vidCard(r){const rec=X.find(x=>x.id===r.gravacao_id),caps=(rec&&rec.chapters)||[];
return`<div class="ia-vid"><h3>Vídeo de origem</h3>${X.length?`<div class="ia-row"><label class="ia-lbl">Gravação (o botão de demonstração abre o vídeo no minuto indicado)<select class="sel4" data-ia-f="gravacao_id"><option value="">Sem vídeo</option>${X.map(x=>`<option value="${esc(x.id)}" ${x.id===r.gravacao_id?'selected':''}>${esc(x.title)}${x.date?' · '+esc(Fe(x.date)):''}</option>`).join('')}</select></label>${r.gravacao_id?`<label class="ia-lbl">Procedimento começa no minuto<input class="ia-in mono" data-ia-vt="inicio" value="${esc(hmsTxt(r.video_inicio))}" placeholder="Ex.: 12:30"></label>`:''}</div>
${caps.length?`<label class="ia-lbl">Ou escolha um capítulo da gravação<select class="sel4" data-ia-vt="cap"><option value="">Escolher capítulo…</option>${caps.map(c=>`<option value="${c.startSeconds}">${esc(hmsTxt(c.startSeconds))} · ${esc(c.title)}</option>`).join('')}</select></label>`:''}`:'<p class="cap3">Nenhuma gravação cadastrada ainda. Cadastre em Gravações e volte aqui.</p>'}</div>`}
document.addEventListener('change',e=>{const t=e.target,r=IA.rascunho;if(!r)return;
if(t.dataset&&t.dataset.iaF==='gravacao_id'){r.gravacao_id=t.value;if(!t.value)r.video_inicio=null;render();return}
const k=t.dataset&&t.dataset.iaVt;if(!k)return;
if(k==='cap'){if(t.value!==''){r.video_inicio=+t.value;render()}return}
const v=t.value.trim(),sec=v===''?null:vtParse(v);
if(v!==''&&sec==null){toast('Use o formato minutos:segundos, por exemplo 12:30 (ou 1:05:10).');t.value=hmsTxt(k==='inicio'?r.video_inicio:r.passos[+t.closest('.ia-st').dataset.i].tempo);return}
if(k==='inicio')r.video_inicio=sec;else r.passos[+t.closest('.ia-st').dataset.i].tempo=sec;t.value=hmsTxt(sec)});

/* v56 — confirmar passo a passo: botões "Confirmar este passo" / "Voltar para pendente" no cartão Status da validação.
   Catálogo: estado guardado em public.passo_validacoes (por cima do catálogo fixo).
   Procedimentos do time: estado dentro de procedimentos.passos (validacao, validado_por, validado_em). */
const VL={m:{},ok:false,carregando:false,busy:false,com:{},demo:'po-val-demo'};
const vlPode=()=>DEMO||podeRevisar();
const vlChave=(id,i)=>id+'|'+i;
const vlData=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('pt-BR')};
function vlAplica(){G.forEach(p=>p.steps.forEach((s,i)=>{if(s._v0===undefined)s._v0=s.validation;const r=VL.m[vlChave(p.id,i)];
if(r){s.validation=r.estado;s.valNome=r.validado_nome||'';s.valEm=r.validado_em;s.valCom=r.comentario||''}else{s.validation=s._v0;s.valNome='';s.valEm=null;s.valCom=''}}))}
async function vlCarrega(){if(VL.ok||VL.carregando)return;VL.carregando=true;
try{if(DEMO){let l={};try{l=JSON.parse(localStorage.getItem(VL.demo)||'{}')}catch(e){}VL.m=l}
else if(SB&&AUTH.user){const r=await SB.from('passo_validacoes').select('*');if(r.error)throw r.error;VL.m={};r.data.forEach(x=>{VL.m[vlChave(x.proc_id,x.passo)]=x})}
else{VL.carregando=false;return}
VL.ok=true;vlAplica()}catch(e){VL.ok=true;VL.falha=1}
VL.carregando=false;render()}
const vlMsg=e=>{const m=String((e&&e.message)||e||'');
if(/relation|does not exist|schema cache/i.test(m))return'O banco ainda não está preparado para validar passos. Aplique a migração 20261120120000 no Supabase.';
if(/row-level security|policy|not allowed|permission|Somente revisores/i.test(m))return'Somente revisor ou admin confirma passos.';
return'Não foi possível salvar: '+m};
const _vlRender=render;render=function(){_vlRender.apply(this,arguments);if(!VL.ok&&!VL.carregando&&(DEMO||(AUTH.user&&AUTH.pronto)))vlCarrega()};
/* estado de um passo para gravar */
async function vlGrava(p,i,estado,com){
if(p.ia){
 if(DEMO){const l=JSON.parse(localStorage.getItem('po-ia-demo')||'[]'),r=l.find(x=>x.id===p.dbId);if(!r)throw new Error('Procedimento não encontrado');
  const ps=r.passos;ps[i].validacao=estado;ps[i].validado_nome=estado==='CONFIRMADO'?(AUTH.nome||'Demonstração'):null;ps[i].validado_em=estado==='CONFIRMADO'?new Date().toISOString():null;ps[i].validado_com=com||null;
  localStorage.setItem('po-ia-demo',JSON.stringify(l));carregarDemo();return}
 const g=await SB.from('procedimentos').select('passos').eq('id',p.dbId).single();if(g.error)throw g.error;
 const ps=g.data.passos;if(!ps[i])throw new Error('Passo não encontrado');
 ps[i].validacao=estado;ps[i].validado_nome=estado==='CONFIRMADO'?(AUTH.nome||''):null;ps[i].validado_em=estado==='CONFIRMADO'?new Date().toISOString():null;ps[i].validado_com=com||null;
 const u=await SB.from('procedimentos').update({passos:ps}).eq('id',p.dbId);if(u.error)throw u.error;await carregarGX();return}
const k=vlChave(p.id,i);
if(DEMO){const nv={proc_id:p.id,passo:i,estado,comentario:com||'',validado_nome:AUTH.nome||'Demonstração',validado_em:new Date().toISOString()};
 if(estado==='INFERIDO'&&p.steps[i]._v0==='INFERIDO'||estado===p.steps[i]._v0&&!com)delete VL.m[k];else VL.m[k]=nv;
 localStorage.setItem(VL.demo,JSON.stringify(VL.m));vlAplica();return}
const u=await SB.from('passo_validacoes').upsert({proc_id:p.id,passo:i,estado,comentario:com||''},{onConflict:'proc_id,passo'}).select().single();if(u.error)throw u.error;
VL.m[k]=u.data;vlAplica()}
function vlProc(id){return id.startsWith('IA:')?GX.find(x=>x.id===id):G.find(x=>x.id===id)}
/* conteúdo do cartão */
function vlCard(p,c){const l=p.steps[c],v=l.validation,stg=v==='CONFIRMADO'?3:v==='PENDENTE'?2:1,pode=vlPode(),n=p.steps.length,
conf=p.steps.filter(s=>s.validation==='CONFIRMADO').length;
const quem=v==='CONFIRMADO'&&(l.valNome||l.valEm)?`<p class="vl-quem" role="status">${fzS('check',15)}<span>Confirmado${l.valNome?' por <b>'+esc(l.valNome)+'</b>':''}${l.valEm?' em '+vlData(l.valEm):''}.${l.valCom?' “'+esc(l.valCom)+'”':''}</span></p>`:'';
const acoes=!pode?`<p class="cap3">Só revisor ou admin confirma passos. Se este passo estiver certo, avise um revisor.</p>`:
`<label class="vl-lb" for="vl-com">Comentário (opcional)</label><input class="ia-in" id="vl-com" maxlength="300" placeholder="Ex.: validado com a Ana, do time de lojas" value="${esc(VL.com[vlChave(p.id,c)]||'')}" data-vl-com>
<div class="vl-bt">${v!=='CONFIRMADO'?`<button type="button" class="fz-bt pri" data-vl="CONFIRMADO" data-id="${esc(p.id)}" data-i="${c}" ${VL.busy?'disabled':''}>${fzS('check',18)}Confirmar este passo</button>`:''}
${v!=='PENDENTE'?`<button type="button" class="fz-bt" data-vl="PENDENTE" data-id="${esc(p.id)}" data-i="${c}" ${VL.busy?'disabled':''}>${fzS('clock',18)}Voltar para pendente</button>`:''}
${v==='PENDENTE'?`<button type="button" class="fz-bt" data-vl="INFERIDO" data-id="${esc(p.id)}" data-i="${c}" ${VL.busy?'disabled':''}>Voltar para inferido</button>`:''}</div>`;
return`<h2>${fzS('shield',22)}Status da validação</h2><ol class="fz-stg" style="--s:${stg}">${[['Em análise','Inferido'],['Em validação','RH/Operação'],['Validado','Definitivo']].map((t,i)=>`<li class="${i+1<stg?'p':i+1===stg?'a':''}"><i></i><b>${t[0]}</b><small>(${t[1]})</small></li>`).join('')}</ol>
${quem}<p class="vl-tot cap3">${conf} de ${n} passos confirmados neste procedimento.</p>${acoes}`}
document.addEventListener('input',e=>{const t=e.target;if(t&&t.hasAttribute&&t.hasAttribute('data-vl-com')){const b=document.querySelector('[data-vl][data-id]');if(b)VL.com[vlChave(b.dataset.id,b.dataset.i)]=t.value}});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-vl]');if(!b||VL.busy)return;
const p=vlProc(b.dataset.id),i=+b.dataset.i,est=b.dataset.vl;if(!p||!vlPode())return;
const com=((document.getElementById('vl-com')||{}).value||'').trim();
if(est==='CONFIRMADO'&&!conf2('Confirmar este passo?'))return;
VL.busy=true;render();
try{await vlGrava(p,i,est,com);delete VL.com[vlChave(p.id,i)];toast(est==='CONFIRMADO'?'Passo confirmado.':'Passo atualizado.')}
catch(er){toast(vlMsg(er))}
VL.busy=false;render()});

function vlHash(t,b,a,v){return[t,b,a,v].map(x=>String(x==null?'':x).trim()).join('\u0001')}
function vlSalva(p){const mud=p._h!==undefined&&p.validacao==='CONFIRMADO'&&p._h!==vlHash(p.titulo,p.descricao,p.acao,p.valor);
const val=mud?'INFERIDO':p.validacao;
if(val!=='CONFIRMADO')return{validacao:val,validado_nome:null,validado_em:null,validado_com:null};
return{validacao:val,validado_nome:p.validado_nome||AUTH.nome||null,validado_em:p.validado_em||new Date().toISOString(),validado_com:p.validado_com||null}}

/* v57 — a página da gravação lista também os procedimentos do time ligados a ela (antes só mostrava os do catálogo). */
{const _gv=gravView;gravView=function(q){const h=_gv(q),id=q.get('gravacao');if(!id||typeof h!=='string'||!nrec(id))return h;
const L=GX.filter(p=>p.vrec===id);if(!L.length)return h;
const base='#/caderno?aba=gravacoes&gravacao='+encodeURIComponent(id);
return h+`<section class="gx-lig" aria-label="Procedimentos do time ligados a esta gravação"><h2>Procedimentos do time ligados a esta gravação</h2><ul>${L.map(p=>`<li>${stChip(p.status)}<a class="gx-n" href="#/caderno?aba=procedimentos&p=${encodeURIComponent(p.id)}&passo=1"><b>${esc(p.name)}</b><small>${esc(W(p.system).name)} · ${p.steps.length} passos</small></a>${p.vstart?`<a class="btn3 sm" href="${base}&t=${p.vstart}">${ic('play')}Ir ao minuto ${Z(p.vstart)}</a>`:''}</li>`).join('')}</ul></section>`}}
/* v59 — as gravações cadastradas pelo time só eram carregadas ao abrir a aba Gravações; agora carregam em qualquer tela,
   para o seletor de vídeo do editor já mostrar todas (inclusive as inseridas depois). */
const _lgRender=render;render=function(){_lgRender.apply(this,arguments);if((DEMO||(AUTH.user&&AUTH.pronto))&&!GV.carregado&&!GV.carregando)carregarGV()};

const app=document.getElementById('app');
function render(){if(precisaLogin()){renderLogin();return}const{route,q}=parse();const a=document.activeElement,fid=a&&a.id,pos=a&&a.selectionStart;
if(route==='caderno')trackRecent(q);const content=true?caderno3(q):stub((NAV.find(n=>n[0]===route)||['',route])[1]);
app.innerHTML=`${shell3(route,content)}${modal?`<div class="modal-back" id="modal-back"><div class="modal" role="dialog" aria-modal="true"><div class="flex items-start justify-between gap-3"><div><h2 class="font-semibold">${esc(modal.caption)}</h2><p class="text-sm text-muted-foreground">Imagem do acervo existente, com origem rastreada.</p></div><button class="btn btn-ghost btn-sm" id="modal-x">Fechar</button></div><div class="mt-3 flex aspect-video items-center justify-center rounded-md border border-dashed bg-muted/40 p-6 text-center text-sm text-muted-foreground">${esc(modal.alt)}<br>(imagem não incluída neste protótipo)</div></div></div>`:''}<div class="proto-badge">Protótipo estático · dados reais do Caderno em 09/11/2026</div>`;
if(fid){const el=document.getElementById(fid);if(el){el.focus();if(pos!=null&&el.setSelectionRange)try{el.setSelectionRange(pos,pos)}catch(e){}}}
const sc=document.querySelector('#wf-scroll [data-highlighted="true"]');if(sc){const box=document.getElementById('wf-scroll'),br=box.getBoundingClientRect(),r=sc.getBoundingClientRect();box.scrollTop+=r.top-br.top-(box.clientHeight-r.height)/2}const co=document.querySelector('.ch4 li.on');if(co){const b=co.parentElement;if(b.scrollHeight>b.clientHeight)b.scrollTop=co.offsetTop-b.clientHeight/3}document.title=(parse().q.get('p')&&lt(parse().q.get('p'))?lt(parse().q.get('p')).name+' · ':'')+'Fidax · Caderno'}
document.addEventListener('click',e=>{const n=e.target.closest('[data-nav]');if(n){e.preventDefault();nav(JSON.parse(n.dataset.nav));window.scrollTo(0,0);return}
const im=e.target.closest('[data-img]');if(im){modal=JSON.parse(im.dataset.img);render();return}
if(e.target.id==='modal-x'||e.target.id==='modal-back'){modal=null;render();return}
if(e.target.id==='mv-clear'){Object.assign(mv,{q:'',sis:'',fonte:'',flow:'',val:''});nav({sistema:null},{replace:true})}});
const SEL={'caderno-sistema':'sistema','caderno-fluxo':'fluxo','caderno-origem':'origem','caderno-estado':'estado','dfluxo':'fluxo'};
document.addEventListener('change',e=>{const id=e.target.id;if(SEL[id])nav({[SEL[id]]:e.target.value},{replace:true});const m={'mv-sis':'sis','mv-flow':'flow','mv-val':'val','mv-fonte':'fonte'}[id];if(m){mv[m]=e.target.value;render()}});
document.addEventListener('input',e=>{const id=e.target.id;if(id==='caderno-busca')nav({q:e.target.value},{replace:true});else if(id==='dq')nav({dq:e.target.value},{replace:true});else if(id==='mv-q'){mv.q=e.target.value;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal){modal=null;render()}});
addEventListener('hashchange',render);render();
})();
