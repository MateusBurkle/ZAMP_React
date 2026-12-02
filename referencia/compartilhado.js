// Dependências compartilhadas das telas de referência (protótipo).
// Gerado a partir de js/app.js. Cada bloco traz a linha original.
// Eventos de interface (render, nav, manipuladores) não foram incluídos.

// [D] linha original 2
const D=window.__D;

// [G, at, X, R, L, De, Oe, Pe, et, tt, I, F, Ne, je, Ge, Ke, qe, Je, Ze, Ae, V, Xe, ot, ke] linha original 2
const {G,R,at,X,L,De,Oe,Pe,et,tt,I,F,Ne,je,Ge,Ke,qe,Je,Ze,Ae,V,Xe,ot,ke}=D;

// [KT] linha original 3
const KT=[0,1224,2442,3666,4884,6108,7326];

// [WE] linha original 4
const WE=['CONFIRMADO','INFERIDO','PENDENTE'];

// [VT] linha original 5
const VT={CONFIRMADO:'bg-success-subtle text-success',INFERIDO:'bg-warning-subtle text-warning',PENDENTE:'bg-danger-subtle text-danger'};

// [HT] linha original 6
const HT={observado:'border-success/40 text-success','documento-tela':'border-success/40 text-success',declarado:'border-warning/50 text-warning','inferencia-fonte':'border-warning/50 text-warning',parcial:'border-danger/40 text-danger',proposto:'border-border text-muted-foreground','a-validar':'border-danger/40 text-danger'};

// [esc] linha original 8
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// [J] linha original 9
const J=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();

// [Fe] linha original 10
const Fe=d=>d.split('-').reverse().join('/');

// [z] linha original 11
const z=t=>{const m=/^(\d{2}):([0-5]\d):([0-5]\d)$/.exec(t||'');return m?(+m[1])*3600+(+m[2])*60+(+m[3]):0};

// [Z] linha original 12
const Z=e=>{const t=Math.max(0,Math.floor(e)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=String(t%60).padStart(2,'0');return h>0?`${h}:${String(m).padStart(2,'0')}:${s}`:`${m}:${s}`};

// [W] linha original 13
const W=id=>at.find(x=>x.id===id)||{name:id==='outro'?'Outro sistema':id};

// [K] linha original 14
const K=p=>p.recording??'zamp-expansao-2026-10-30';

// [lt] linha original 15
const lt=id=>id?(G.find(p=>p.id===id)||GX.find(p=>p.id===id)):undefined;

// [bt] linha original 16
const bt=id=>lt(id)?.name??id;

// [overall] linha original 17
const overall=p=>{const v=p.steps.map(s=>s.validation);return v.includes('PENDENTE')?'PENDENTE':v.includes('INFERIDO')?'INFERIDO':'CONFIRMADO'};

// [nrec] linha original 18
const nrec=id=>X.find(r=>r.id===id);

// [chaptersOf] linha original 19
const chaptersOf=pid=>X.flatMap(r=>r.chapters.filter(c=>c.procedureId===pid).map(c=>({recording:r.id,chapter:c})));

// [dn] linha original 20
const dn=o=>`data-nav="${esc(JSON.stringify(o))}"`;

// [jlink] linha original 21
const jlink=(rec,t)=>JSON.stringify({aba:'gravacoes',gravacao:rec,t:t==null?null:String(Math.floor(t)),p:null,passo:null});

// [Dt] linha original 24
const Dt=[...et.map(e=>{const t=tt[e.id],r=lt(e.procedureId);return{id:'F-06:marco:'+e.id,source:'F-06',type:'marco',title:e.title,detail:e.observed,time:e.globalTime,seconds:z(e.globalTime),system:e.system,systemLabel:W(e.system).name,procedureId:e.procedureId,stepLinks:[],flow:r?.flow??null,validation:e.validation,images:t&&t.image?[{id:String(e.id),alt:t.description??e.title,caption:t.controls??e.title}]:[]}}),
...I.map(e=>{const a0=z(e.start),b0=z(e.end),links=R.flatMap(p=>p.steps.flatMap((s,i)=>s.time&&z(s.time)>=a0&&z(s.time)<b0?[{procedureId:p.id,index:i+1,time:s.time}]:[])),imgs=F.filter(f=>f.absoluteSeconds>=a0&&f.absoluteSeconds<b0),a=e.procedureId??links[0]?.procedureId,o=lt(a),s=o?.system??imgs[0]?.system??null;return{id:'F-07:intervalo:'+e.start,source:'F-07',type:'intervalo',title:e.title,detail:e.detail,time:e.start,endTime:e.end,seconds:a0,system:s,systemLabel:e.system,procedureId:a,stepLinks:links,flow:o?.flow??null,validation:o?overall(o):null,images:imgs.filter(f=>f.status==='publicada').map(f=>({id:f.id,alt:f.alt,caption:f.caption}))}})];

// [badge] linha original 34
const badge=v=>`<span title="${esc(Ke[v])}" class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${VT[v]}">${Ge[v]}</span>`;

// [evid] linha original 35
const evid=v=>`<span title="${esc(Je[v])}" class="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${HT[v]}">${esc(qe[v])}</span>`;

// [emptyS] linha original 36
const emptyS=(t,d)=>`<div class="empty-state"><p class="font-medium">${esc(t)}</p><p class="text-sm text-muted-foreground">${esc(d)}</p></div>`;

// [search] linha original 37
const search=(id,ph,val)=>`<div class="relative mt-1"><svg class="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input id="${id}" type="search" class="field" style="padding-left:2.25rem" placeholder="${esc(ph)}" value="${esc(val)}"></div>`;

// [select] linha original 38
const select=(id,label,opts,val)=>`<div><label class="label" for="${id}">${label}</label><select id="${id}" class="field mt-1"><option value="">${label==='Validação'||label==='Fonte (opcional)'&&false?'Todas':'Todos'}</option>${opts.map(([v,l])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`;

// [selectT] linha original 39
const selectT=(id,label,opts,val)=>select(id,label,opts,val).replace('>Todos</option>','>Todas</option>');

// [sysOpts] linha original 40
const sysOpts=(only)=>at.filter(e=>!only||G.some(t=>t.system===e.id)).map(e=>[e.id,e.name]);

// [flowOpts] linha original 41
const flowOpts=Xe.map(e=>[e,V[e]]);

// [valOpts] linha original 42
const valOpts=WE.map(e=>[e,Ge[e]]);

// [IC] linha original 43
const IC={back:'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 19-7-7 7-7M19 12H5"/></svg>',next:'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12h14M12 5l7 7-7 7"/></svg>',play:'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/></svg>',chev:'<svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>',alert:'<svg class="mt-0.5 size-4 shrink-0 text-warning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>'};

// [captureFig] linha original 68
function captureFig(c,hl){const sub=`${esc(W(c.system).name)} · gravação ${c.globalTime} · parte ${String(c.part).padStart(2,'0')} em ${Z(c.localSeconds)}`;
return`<figure id="captura-${esc(c.id)}" class="overflow-hidden rounded-md border ${hl?'ring-2 ring-ring':''}"><div role="note" class="flex items-start gap-2 border-b bg-muted/40 p-3 text-sm">${IC.alert}<div class="space-y-1"><p class="font-medium">${c.status==='publicada'?'Captura publicada (imagem não incluída neste protótipo)':esc(D.pt[c.status])}</p>${c.reason?`<p class="text-muted-foreground">${esc(c.reason)}</p>`:''}<p class="text-muted-foreground">Mostra: <span class="text-foreground">${esc(c.alt)}</span></p></div></div><figcaption class="space-y-0.5 p-3 text-sm"><span class="block font-medium">${esc(c.caption)}</span><span class="block text-xs text-muted-foreground">${sub}</span></figcaption></figure>`}

// [demoLinks] linha original 80
function demoLinks(p){if(p.videos.length)return p.videos.flatMap(v=>{const t=KT[v.part];return t===undefined?[]:[{recording:K(p),seconds:t+(v.startSeconds??0)}]});const m=p.timeRange&&/^(\d{2}:\d{2}:\d{2})/.exec(p.timeRange);return m?[{recording:K(p),seconds:z(m[1])}]:[]}

// [IC2] linha original 162
const IC2={search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="width:1rem;height:1rem;flex:none"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>',
link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
print:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/></svg>',
check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true" style="width:1rem;height:1rem;flex:none"><path d="m5 12 5 5 9-10"/></svg>'};

// [SKEY] linha original 169
const SKEY='po-caderno-v2';

// [ST] linha original 170
const ST=(()=>{let d={fav:[],rec:[],done:{}};try{const raw=localStorage.getItem(SKEY);if(raw){const o=JSON.parse(raw);d={fav:Array.isArray(o.fav)?o.fav:[],rec:Array.isArray(o.rec)?o.rec:[],done:o.done&&typeof o.done==='object'?o.done:{}}}}catch(e){}return d})();

// [isFav] linha original 172
const isFav=id=>ST.fav.includes(id);

// [doneSet] linha original 174
const doneSet=id=>ST.done[id]||[];

// [isDone] linha original 175
const isDone=(id,i)=>doneSet(id).includes(i);

// [doneCount] linha original 176
const doneCount=p=>doneSet(p.id).filter(i=>i<p.steps.length).length;

// [resumeIdx] linha original 178
const resumeIdx=p=>{const i=p.steps.findIndex((_,k)=>!isDone(p.id,k));return i<0?0:i};

// [lastList] linha original 181
let lastList=[];

// [toastT] linha original 184
let toastT;

// [toast] linha original 184
function toast(msg){let t=document.getElementById('po-toast');if(!t){t=document.createElement('div');t.id='po-toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=msg;t.style.display='';t.style.animation='none';void t.offsetWidth;t.style.animation='';clearTimeout(toastT);toastT=setTimeout(()=>{t.style.display='none'},2400)}

// [today] linha original 211
const today=()=>{const d=new Date();return[String(d.getDate()).padStart(2,'0'),String(d.getMonth()+1).padStart(2,'0'),d.getFullYear()].join('/')};

// [ck] linha original 245
const ck={open:false,q:'',sel:0,res:[]};

// [hl] linha original 246
const hl=(txt,terms)=>{let h=esc(txt);if(!terms.length)return h;const src=J(txt);const marks=[];terms.forEach(t=>{const i=src.indexOf(t);if(i>=0)marks.push([i,i+t.length])});if(!marks.length)return h;marks.sort((a,b)=>a[0]-b[0]);let out='',pos=0;for(const[a,b]of marks){if(a<pos)continue;out+=esc(txt.slice(pos,a))+'<mark>'+esc(txt.slice(a,b))+'</mark>';pos=b}return out+esc(txt.slice(pos))};

// [I3] linha original 298
const I3={home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>',list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',play:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',sys:'<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>',map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',data:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',flag:'<path d="M5 21V4h11l-2 4 2 4H5"/>',pie:'<path d="M12 3v9h9A9 9 0 1 1 12 3z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',star:'<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',print:'<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>',reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',back:'<path d="M19 12H5M11 18l-6-6 6-6"/>',check:'<path d="m5 12 5 5 9-10"/>',side:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'};

// [ic] linha original 299
const ic=(k,c='')=>`<svg class="i3 ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I3[k]}</svg>`;

// [askQ] linha original 317
let askQ='';

// [STOP] linha original 318
const STOP=new Set('a o e de da do das dos para pra por em no na nos nas um uma uns umas com que como eu meu minha quero preciso fazer ao aos se sobre'.split(' '));

// [SYN] linha original 319
const SYN={acesso:['usuario','login'],login:['usuario','acesso'],usuario:['acesso'],senha:['usuario'],pedir:['solicitar','solicitacao'],solicitar:['pedir','solicitacao'],pedido:['solicitacao','pedir'],fechar:['desmobilizacao'],encerrar:['desmobilizacao'],desmobilizar:['desmobilizacao'],abrir:['abertura'],inaugurar:['inauguracao','abertura'],equipamento:['equipamentos'],saldo:['capex','pep'],chamado:['ritm','chamado'],cartao:['bandeiras','sitef']};

// [vars] linha original 320
const vars=t=>[t,...(SYN[t]||[])];

// [askSearch] linha original 321
function askSearch(text){const terms=J(text).split(/[^a-z0-9]+/).filter(t=>t.length>1&&!STOP.has(t));if(!terms.length)return[];
return G.map(p=>{const FL=[['no nome',J(p.name),5],['na categoria',J([p.category,p.subcategory,...(p.keywords||[]),...(p.path||[])].join(' ')),3],['no sistema',J(W(p.system).name),3],['no objetivo',J(p.objective),2]];let score=0;const hit=new Set(),why=[];
terms.forEach(t=>{const vs=vars(t);const has=h=>vs.some(v=>h.includes(v));let best=0,where='';for(const[w,h,k]of FL)if(has(h)&&k>best){best=k;where=w}if(!best){const i=p.steps.findIndex(s=>has(J([s.title,s.body,s.value].join(' '))));if(i>=0){best=1;where=`no passo ${i+1}`}}if(best){score+=best;hit.add(t);if(!why.includes(where))why.push(where)}});
const all=FL.map(f=>f[1]).join(' | ');for(let i=0;i<terms.length-1;i++){const a=terms[i],b=terms[i+1];if(all.includes(a+' '+b)||all.includes(b+' '+a))score+=8}
return{p,score:score+hit.size*4,hit:hit.size,why,terms:terms.flatMap(vars)}}).filter(r=>r.hit>=Math.max(1,Math.ceil(terms.length/2))).sort((a,b)=>b.hit-a.hit||b.score-a.score).slice(0,5)}

// [markT] linha original 326
const markT=(txt,terms)=>{let out=esc(txt);const src=J(txt);const seg=[];terms.forEach(t=>{let i=src.indexOf(t);if(i>=0)seg.push([i,i+t.length])});if(!seg.length)return out;seg.sort((a,b)=>a[0]-b[0]);out='';let pos=0;for(const[a,b]of seg){if(a<pos)continue;out+=esc(txt.slice(pos,a))+'<mark>'+esc(txt.slice(a,b))+'</mark>';pos=b}return out+esc(txt.slice(pos))};

// [joinPt] linha original 327
const joinPt=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];

// [askResults] linha original 328
function askResults(){if(!askQ.trim())return'';const rs=askSearch(askQ);if(!rs.length)return`<div class="ax-none">Nada encontrado para “${esc(askQ)}”. Tente o nome do sistema (SOMA, Outlook, Excel) ou uma ação (solicitar, consultar, conferir).</div>`;
return`<ol class="ax-list" aria-label="Procedimentos encontrados">${rs.map((r,k)=>{const p=r.p,d=doneCount(p),n=p.steps.length,ri=resumeIdx(p);return`<li class="ax ${k===0?'top':''}"><span class="ax-ic">${esc(W(p.system).name.slice(0,2))}</span><div class="ax-tx"><b>${markT(p.name,r.terms)}</b><small>${esc(W(p.system).name)} · ${n} passos · ${esc(Ge[overall(p)])}${d?` · ${d}/${n} feitos`:''}</small><span class="ax-why">Encontrado ${esc(joinPt(r.why.slice(0,3)))}</span></div><a class="btn3 ${k===0?'pri':''}" href="#/caderno?aba=inicio&p=${encodeURIComponent(p.id)}&passo=${d&&d<n?ri+1:1}">${d&&d<n?`Retomar no ${ri+1}`:'Abrir'}${ic('arrow')}</a></li>`}).join('')}</ol>`}

// [VC] linha original 409
const VC=v=>v==='CONFIRMADO'?'ok':v==='INFERIDO'?'warn':v==='PENDENTE'?'bad':'none';

// [ini] linha original 410
const ini=s=>String(s).replace(/[^A-Za-zÀ-ú0-9 ]/g,' ').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();

// [hd4] linha original 411
const hd4=(eyebrow,title,desc,right='')=>`<header class="h4x"><div><div class="lbl3">${eyebrow}</div><h1>${title}</h1>${desc?`<p>${desc}</p>`:''}</div>${right?`<div class="h4x-r">${right}</div>`:''}</header>`;

// [legend4] linha original 412
const legend4=()=>`<div class="lg4" aria-label="Legenda"><span><i class="sw ok"></i>Confirmado</span><span><i class="sw warn"></i>Inferido</span><span><i class="sw bad"></i>Pendente</span></div>`;

// [stackBar] linha original 413
const stackBar=(c,title='')=>{const t=c.CONFIRMADO+c.INFERIDO+c.PENDENTE||1;return`<div class="sb4" role="img" aria-label="${title}${c.CONFIRMADO} confirmados, ${c.INFERIDO} inferidos, ${c.PENDENTE} pendentes">${[['CONFIRMADO','ok','confirmados'],['INFERIDO','warn','inferidos'],['PENDENTE','bad','pendentes']].map(([k,cl,l])=>c[k]?`<span class="${cl}" style="flex:${c[k]}" title="${c[k]} ${l} (${Math.round(c[k]/t*100)}%)"></span>`:'').join('')}</div>`};

// [stepCount] linha original 414
const stepCount=ps=>{const c={CONFIRMADO:0,INFERIDO:0,PENDENTE:0};ps.forEach(p=>p.steps.forEach(s=>c[s.validation]++));return c};

// [pLink] linha original 415
const pLink=(p,base)=>`#/caderno?${base}&p=${encodeURIComponent(p.id)}&passo=${resumeIdx(p)+1}`;

// [chapterRuler] linha original 433
function chapterRuler(r,t0,link){const D=r.durationSeconds;const cs=r.chapters;return`<div class="ru4" role="list" aria-label="Capítulos ao longo da gravação">${cs.map((c,i)=>{const end=i<cs.length-1?cs[i+1].startSeconds:D;const on=t0>=c.startSeconds&&t0<end;return`<a role="listitem" href="${link(c)}" class="${on?'on':''}${c.procedureId?' has':''}" style="flex:${Math.max(1,end-c.startSeconds)}" title="${Z(c.startSeconds)} · ${esc(c.title)}"><span class="sr3">${Z(c.startSeconds)} ${esc(c.title)}</span></a>`}).join('')}</div>`}

// [tabGravacoes4] linha original 434
function tabGravacoes4(q){const r=nrec(q.get('gravacao')),t0=Math.max(0,Number(q.get('t')||0)||0);
if(!r)return hd4('Fontes','Gravações','As reuniões que originaram o Caderno. Cada capítulo leva ao minuto exato e ao procedimento correspondente.',gvAcoes())+rdKpisGrav()+`<ul class="gv4">${X.map(e=>{const np=G.filter(p=>K(p)===e.id||chaptersOf(p.id).some(c=>c.recording===e.id)).length;return`<li><a href="#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(e.id)}"><span class="gv-th">${ic('play')}<i>${Z(e.durationSeconds)}</i><b>${esc(e.source)}</b></span><span class="gv-b"><span class="lbl3">${Fe(e.date)} · ${e.hasTranscript?'com legenda':'sem legenda'}</span><b class="gv-t">${esc(e.title)}</b><span class="gv-d">${esc(e.description)}</span>${chapterRuler(e,-1,c=>`#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(e.id)}&t=${c.startSeconds}`).replace(/<a /g,'<span ').replace(/<\/a>/g,'</span>').replace(/href="[^"]*"/g,'')}<span class="gv-s"><span>${e.chapters.length} capítulos</span><span>${np} procedimentos</span><span>${e.systems.length} sistemas</span></span></span></a>${gvAssistir(e)}</li>`}).join('')}</ul>`;
const cs=r.chapters,cur=[...cs].filter(c=>c.startSeconds<=t0).pop(),base=`#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(r.id)}`;
return`<a class="bk4" href="#/caderno?aba=gravacoes">${ic('back')}Todas as gravações</a>`+hd4(`${esc(r.source)} · ${Fe(r.date)} · ${r.durationSeconds?Z(r.durationSeconds):'duração não informada'}`,esc(r.title),esc(r.description))+
`<div class="gd4"><div class="gd-main">${gvPlayer(r,t0,cur)}
<div class="ru4-wrap"><div class="ru4-h"><span class="lbl3">Capítulos ao longo da gravação</span><span class="cap3">em azul: capítulos ligados a um procedimento</span></div>${chapterRuler(r,t0,c=>`${base}&t=${c.startSeconds}`)}<div class="ru4-ax"><span>0:00</span><span>${Z(r.durationSeconds/2)}</span><span>${Z(r.durationSeconds)}</span></div></div>
<p class="cap3">${esc(r.provenance)}</p><div class="chips4">${r.systems.map(s=>`<a class="chip3" href="#/caderno?aba=sistemas&sis=${encodeURIComponent(s)}">${esc(W(s).name)}</a>`).join('')}</div></div>
<ol class="ch4" aria-label="Capítulos">${cs.map(c=>`<li class="${cur&&cur.id===c.id?'on':''}"><a class="ch-t mono3" href="${base}&t=${c.startSeconds}">${Z(c.startSeconds)}</a><div><b>${esc(c.title)}</b><p>${esc(c.summary)}</p>${gvCap(r,c)}${c.procedureId&&lt(c.procedureId)?`<a class="lnk4" href="${base}&t=${c.startSeconds}&p=${encodeURIComponent(c.procedureId)}&passo=1">${ic('arrow')}${esc(bt(c.procedureId))}</a>`:''}</div></li>`).join('')}</ol></div>`}

// [donut] linha original 482
function donut(c){const t=c.CONFIRMADO+c.INFERIDO+c.PENDENTE,R=60,C=2*Math.PI*R,gap=3;let off=0;const seg=[['CONFIRMADO','ok'],['INFERIDO','warn'],['PENDENTE','bad']].map(([k,cl])=>{const len=c[k]/t*C;const s=`<circle class="${cl}" r="${R}" cx="80" cy="80" stroke-dasharray="${Math.max(0,len-gap)} ${C}" stroke-dashoffset="${-off}"><title>${c[k]} ${Ge[k].toLowerCase()}s (${Math.round(c[k]/t*100)}%)</title></circle>`;off+=len;return s}).join('');
return`<svg class="dn4" viewBox="0 0 160 160" role="img" aria-label="${c.CONFIRMADO} passos confirmados, ${c.INFERIDO} inferidos e ${c.PENDENTE} pendentes de ${t}"><g transform="rotate(-90 80 80)">${seg}</g><text x="80" y="78" text-anchor="middle" class="dn-v">${Math.round(c.CONFIRMADO/t*100)}%</text><text x="80" y="98" text-anchor="middle" class="dn-l">confirmados</text></svg>`}

// [CFG] linha original 501
const CFG=Object.assign({supabaseUrl:'',supabaseAnonKey:''},window.PO_CONFIG||{});

// [DEMO] linha original 502
const DEMO=!(CFG.supabaseUrl&&CFG.supabaseAnonKey);

// [GX] linha original 503
let GX=[];

// [SB] linha original 503
let SB=null;

// [AUTH] linha original 504
const AUTH={pronto:DEMO,user:null,papel:DEMO?'editor':null,erro:''};

// [IA] linha original 505
const IA={estado:'idle',erro:'',rascunho:null,meta:{},editId:null,status:'rascunho',filtro:'',salvando:false};

// [ST_L] linha original 506
const ST_L={rascunho:'Rascunho',em_revisao:'Em revisão',publicado:'Publicado',arquivado:'Arquivado'};

// [ST_C] linha original 507
const ST_C={rascunho:'mute',em_revisao:'warn',publicado:'ok',arquivado:'mute'};

// [podeEditar] linha original 508
const podeEditar=()=>['editor','revisor','admin'].includes(AUTH.papel);

// [podeRevisar] linha original 509
const podeRevisar=()=>['revisor','admin'].includes(AUTH.papel);

// [AUTOSAVE] linha original 510
const AUTOSAVE='po-rascunho-v6';

// [P] linha original 531
const P=(t,d,a,v)=>({titulo:t,descricao:d||'',acao:a,valor:v||null,observacao:null,validacao:'PENDENTE'});

// [MODELOS] linha original 532
const MODELOS=[
{id:'acesso',nome:'Acessar um sistema',desc:'Entrar, achar o menu certo e conferir que abriu.',cat:'Acesso',pre:['Usuário e senha ativos no [sistema]','Acesso à rede ou VPN, se o sistema exigir'],passos:[P('Abrir o endereço do sistema','Use o endereço oficial do [sistema].','abrir'),P('Entrar com seu usuário e senha','','preencher'),P('Abrir o menu [nome do menu]','','clicar'),P('Escolher a opção [nome da opção]','','selecionar'),P('Conferir que a tela [nome da tela] abriu','Se não abrir, registre em "O que ainda falta confirmar".','observar')]},
{id:'relatorio',nome:'Emitir ou exportar um relatório',desc:'Filtrar, gerar e salvar o arquivo.',cat:'Relatórios',pre:['Permissão para consultar o relatório [nome]'],passos:[P('Abrir o relatório [nome do relatório]','','abrir'),P('Preencher o período: de [data] até [data]','','preencher'),P('Selecionar os filtros: [filtros usados]','','selecionar'),P('Clicar em Gerar','','clicar'),P('Conferir se os totais fazem sentido','Compare com [fonte de conferência].','observar'),P('Exportar como [PDF ou Excel] e salvar em [pasta]','','clicar')]},
{id:'solicitacao',nome:'Abrir uma solicitação ou chamado',desc:'Registrar um pedido com os campos obrigatórios.',cat:'Solicitações',pre:['Acesso ao [sistema de chamados]','Informações do pedido em mãos: [lista]'],passos:[P('Abrir o formulário de nova solicitação','','abrir'),P('Escolher a categoria [categoria]','','selecionar'),P('Preencher o título e a descrição','Diga o que precisa, onde e até quando.','preencher'),P('Anexar [documentos necessários]','','clicar'),P('Enviar e anotar o número do protocolo','','clicar'),P('Avisar [quem precisa saber] que a solicitação foi aberta','','observar')]},
{id:'conferencia',nome:'Conferir um documento',desc:'Checar dados de um documento antes de seguir.',cat:'Conferência',pre:['Documento recebido: [tipo]'],passos:[P('Abrir o documento [tipo]','','abrir'),P('Conferir [campo 1] com [fonte]','','observar'),P('Conferir [campo 2] com [fonte]','','observar'),P('Registrar o resultado em [onde]','','preencher'),P('Se houver divergência, avisar [responsável]','Anote em "O que ainda falta confirmar" o que fazer em cada caso.','observar')]},
{id:'comunicado',nome:'Enviar um comunicado padrão',desc:'E-mail ou mensagem com texto e destinatários definidos.',cat:'Comunicação',pre:['Lista de destinatários: [grupo]'],passos:[P('Abrir um novo e-mail ou conversa','','abrir'),P('Preencher os destinatários: [grupo]','','preencher'),P('Usar o assunto: [assunto padrão]','','preencher'),P('Colar o texto padrão e ajustar [campos variáveis]','','preencher'),P('Conferir anexos e destinatários antes de enviar','','observar'),P('Enviar','','clicar')]}];

// [lerGuardado] linha original 542
const lerGuardado=()=>{try{const x=JSON.parse(localStorage.getItem(AUTOSAVE)||'null');return x&&x.r&&(x.r.nome||x.r.passos.some(p=>p.titulo))?x:null}catch(e){return null}};

// [stChip] linha original 560
const stChip=s=>`<span class="b3d ${ST_C[s]||'mute'}">${ST_L[s]||s}</span>`;

// [contaBox] linha original 561
function contaBox(){if(DEMO)return`<div class="ia-conn demo"><b>Modo demonstração</b><span>Supabase ainda não configurado. Tudo fica só neste navegador.</span></div>`;
if(!AUTH.pronto)return`<div class="ia-conn"><span>Conectando ao Supabase…</span></div>`;
if(AUTH.erro)return`<div class="ia-conn err"><b>Sem conexão com o Supabase</b><span>${esc(AUTH.erro)}</span></div>`;
if(!AUTH.user)return loginBox();
return''}

// [loginBox] linha original 566
function loginBox(){return`<form class="ia-login" data-ia-form="login" autocomplete="on"><b>Entre para criar e ver procedimentos do time</b><label>E-mail<input type="email" name="email" required autocomplete="username"></label><label>Senha<input type="password" name="senha" autocomplete="current-password"></label><div class="ia-login-a"><button class="btn3 pri" type="submit">Entrar</button><button class="btn3" type="button" data-ia="magic">Receber link por e-mail</button></div><small class="cap3">Acesso só por convite. Peça ao administrador do Fidax.</small></form>`}

// [iaEditor] linha original 589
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

// [ACOES5] linha original 613
const ACOES5=['abrir','clicar','selecionar','preencher','observar'];

// [iaOrigemBox] linha original 616
function iaOrigemBox(p){return`<div class="fx-box"><h3>Origem</h3><p>${stChip(p.status)} <span class="mono3">${esc(p.codigo)}</span></p><p class="cap3">Criado pela equipe${p.criado_em?` em ${esc(Fe(p.criado_em.slice(0,10)))}`:''}. Versão ${p.versao||1}.${p.status!=='publicado'?' Ainda não revisado: não use como instrução oficial.':''}</p></div>`}

// [iaTools] linha original 617
function iaTools(p){const meu=DEMO||(AUTH.user&&p.criado_por===AUTH.user.id);const pode=(meu&&['rascunho','em_revisao'].includes(p.status))||podeRevisar();return`${stChip(p.status)}${pode?`<button type="button" class="fx-tool" data-ia="editar" data-id="${esc(p.id)}" title="Editar" aria-label="Editar procedimento">${ic('edit')}</button>`:''}${DEMO||podeEditar()?`<button type="button" class="fx-tool" data-ia="copiar-de" data-id="${esc(p.id)}" title="Criar uma cópia" aria-label="Criar uma cópia deste procedimento">${ic('copy')}</button>`:''}`}

// [CORES] linha original 665
const CORES={azul:'#0054EC',indigo:'#2226C0',ciano:'#00FAFB',magenta:'#FD11A4',coral:'#FD5665',roxo:'#960A9C',grafite:'#4A4E5E',cinza:'#C9CCD6'};

// [COR_ESC] linha original 666
const COR_ESC=new Set(['ciano','cinza']);

// [DM] linha original 668
const DM={q:[],l:[],c:[],quadro:null,vista:'quadro',f:{q:'',etq:'',resp:''},carregado:false,carregando:false,edit:null,add:null,addLista:'',edQ:null,mes:null,dia:null,drag:null,ck:{}};

// [uid] linha original 669
const uid=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);

// [pad2] linha original 670
const pad2=n=>String(n).padStart(2,'0');

// [isoDe] linha original 671
const isoDe=d=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;

// [hojeISO] linha original 672
const hojeISO=()=>isoDe(new Date());

// [meuNome] linha original 673
const meuNome=()=>DEMO?'Eu':(AUTH.user?.email||'');

// [dmPode] linha original 674
const dmPode=()=>DEMO||podeEditar();

// [souEu] linha original 675
const souEu=r=>(r||'').trim().toLowerCase()===meuNome().toLowerCase();

// [ehMeu] linha original 676
const ehMeu=c=>(c.responsaveis||[]).some(souEu);

// [atrasado] linha original 677
const atrasado=c=>!c.concluida&&c.prazo&&c.prazo<hojeISO();

// [quadroAtual] linha original 678
const quadroAtual=()=>DM.q.find(x=>x.id===DM.quadro)||DM.q[0]||null;

// [listasDe] linha original 679
const listasDe=qid=>DM.l.filter(l=>l.quadro_id===qid&&!l.arquivada).sort((a,b)=>a.posicao-b.posicao);

// [todosCartoes] linha original 680
const todosCartoes=()=>DM.c.filter(c=>!c.arquivada&&DM.q.some(q=>q.id===c.quadro_id));

// [cartaoPorId] linha original 681
const cartaoPorId=id=>DM.c.find(c=>c.id===id);

// [iniciais] linha original 682
const iniciais=n=>{const p=(n||'?').replace(/@.*/,'').split(/[\s._-]+/).filter(Boolean);return((p[0]?.[0]||'?')+(p[1]?.[0]||'')).toUpperCase()};

// [DEMO_KEY] linha original 687
const DEMO_KEY='po-quadros-demo';

// [carregarDM] linha original 689
async function carregarDM(){if(DM.carregando)return;DM.carregando=true;await new Promise(r=>setTimeout(r,0));
try{if(DEMO){const x=JSON.parse(localStorage.getItem(DEMO_KEY)||'null')||{q:[],l:[],c:[]};Object.assign(DM,{q:x.q,l:x.l,c:x.c})}
else{if(!SB||!AUTH.user){DM.carregando=false;return}
const[a,b,c]=await Promise.all([SB.from('quadros').select('*').eq('arquivado',false).order('criado_em'),SB.from('listas').select('*').eq('arquivada',false).order('posicao'),SB.from('demandas').select('*').eq('arquivada',false).order('posicao')]);
const er=a.error||b.error||c.error;if(er)throw er;Object.assign(DM,{q:a.data,l:b.data,c:c.data})}
if(!DM.quadro||!DM.q.some(x=>x.id===DM.quadro))DM.quadro=DM.q[0]?.id||null;DM.carregado=true}
catch(e){toast('Não foi possível carregar as demandas: '+(e.message||e));DM.carregado=true}
DM.carregando=false;dmRender()}

// [dmRender] linha original 700
function dmRender(){const el=document.querySelector('.dm-lists');const sx=el?el.scrollLeft:0;const sy=[...document.querySelectorAll('.dm-cards')].map(c=>c.scrollTop);const mb=document.querySelector('.dm-md .dm-body');const my=mb?mb.scrollTop:0;
render();requestAnimationFrame(()=>{const e2=document.querySelector('.dm-lists');if(e2)e2.scrollLeft=sx;document.querySelectorAll('.dm-cards').forEach((c,i)=>{if(sy[i])c.scrollTop=sy[i]});const m2=document.querySelector('.dm-md .dm-body');if(m2)m2.scrollTop=my})}

// [podeExcluirQ] linha original 711
const podeExcluirQ=q=>DEMO||AUTH.papel==='admin'||(AUTH.user&&q.criado_por===AUTH.user.id);

// [podeExcluir] linha original 726
const podeExcluir=c=>DEMO||(AUTH.papel==='admin')||(AUTH.user&&c.criado_por===AUTH.user.id);

// [etqDe] linha original 729
const etqDe=(qd,id)=>(qd?.etiquetas||[]).find(e=>e.id===id);

// [chipEtq] linha original 730
const chipEtq=e=>`<span class="dm-etq" style="--c:${CORES[e.cor]||CORES.azul};--t:${COR_ESC.has(e.cor)?'#151720':'#fff'}">${esc(e.nome)}</span>`;

// [chipPrazo] linha original 731
function chipPrazo(c){if(!c.prazo)return'';const cls=c.concluida?'ok':atrasado(c)?'late':c.prazo<=isoDe(new Date(Date.now()+864e5))?'soon':'';return`<span class="dm-prazo ${cls}">${ic('clock')}${atrasado(c)?'Atrasado · ':''}${esc(Fe(c.prazo))}</span>`}

// [passa] linha original 732
function passa(c){const f=DM.f,q=f.q.trim().toLowerCase();return(!q||(c.titulo+' '+(c.descricao||'')).toLowerCase().includes(q))&&(!f.etq||(c.etiquetas||[]).includes(f.etq))&&(!f.resp||(f.resp==='__sem'?!(c.responsaveis||[]).length:(c.responsaveis||[]).some(r=>r.toLowerCase()===f.resp.toLowerCase())))}

// [cartaoHtml] linha original 733
function cartaoHtml(c,qd,ls){const pode=dmPode(),ck=c.checklist||[],feitos=ck.filter(x=>x.feito).length,i=ls.findIndex(l=>l.id===c.lista_id);const ref=c.procedimento_ref&&lt(c.procedimento_ref);
return`<article class="dm-card ${c.concluida?'feito':''}" ${pode?'draggable="true"':''} data-dm-card="${esc(c.id)}">
${(c.etiquetas||[]).length?`<div class="dm-etqs">${c.etiquetas.map(id=>etqDe(qd,id)).filter(Boolean).map(chipEtq).join('')}</div>`:''}
<div class="dm-tr">${pode?`<button type="button" class="dm-ck ${c.concluida?'on':''}" data-dm="alternar" data-id="${esc(c.id)}" aria-pressed="${!!c.concluida}" aria-label="${c.concluida?'Reabrir':'Concluir'}: ${esc(c.titulo)}">${c.concluida?ic('check'):''}</button>`:''}<button type="button" class="dm-t" data-dm="abrir" data-id="${esc(c.id)}">${esc(c.titulo)}</button></div>
<div class="dm-bd">${chipPrazo(c)}${ck.length?`<span class="dm-b ${feitos===ck.length?'ok':''}">${ic('check')}${feitos}/${ck.length}</span>`:''}${(c.comentarios||[]).length?`<span class="dm-b">${ic('chat')}${c.comentarios.length}</span>`:''}${c.descricao?`<span class="dm-b" title="Tem descrição">${ic('edit')}</span>`:''}${ref?`<span class="dm-b" title="${esc(ref.name)}">${ic('list')}</span>`:''}
<span class="grow"></span>${(c.responsaveis||[]).slice(0,3).map(r=>`<span class="dm-av" title="${esc(r)}" aria-label="${esc(r)}">${esc(iniciais(r))}</span>`).join('')}${(c.responsaveis||[]).length>3?`<span class="dm-av">+${c.responsaveis.length-3}</span>`:''}</div>
${pode?`<div class="dm-mv"><button type="button" class="fx-tool" data-dm="mover" data-id="${esc(c.id)}" data-dir="-1" ${i<=0?'disabled':''} aria-label="Mover para a lista anterior">${ic('left')}</button><button type="button" class="fx-tool" data-dm="mover" data-id="${esc(c.id)}" data-dir="1" ${i>=ls.length-1?'disabled':''} aria-label="Mover para a próxima lista">${ic('right')}</button></div>`:''}</article>`}

// [listaHtml] linha original 740
function listaHtml(l,qd,ls){const pode=dmPode();const cs=DM.c.filter(c=>c.lista_id===l.id&&!c.arquivada).sort((a,b)=>a.posicao-b.posicao);const vis=cs.filter(passa);const add=DM.add&&DM.add.l===l.id;
return`<section class="dm-list" data-dm-list="${esc(l.id)}" aria-label="${esc(l.nome)}"><header class="dm-lh">${pode?`<span class="dm-grip" draggable="true" data-dm-lgrip="${esc(l.id)}" title="Arraste para reordenar" aria-hidden="true">${ic('grip')}</span>`:''}<input class="dm-ln" data-dm-ln="${esc(l.id)}" value="${esc(l.nome)}" aria-label="Nome da lista" ${pode?'':'readonly'}><b class="mono3">${vis.length}${vis.length!==cs.length?'/'+cs.length:''}</b>${pode?`<button type="button" class="fx-tool" data-dm="arq-lista" data-id="${esc(l.id)}" title="Arquivar lista" aria-label="Arquivar lista ${esc(l.nome)}">${ic('arch')}</button>`:''}</header>
<div class="dm-cards" data-dm-cards="${esc(l.id)}">${vis.map(c=>cartaoHtml(c,qd,ls)).join('')}</div>
${pode?(add?`<form class="dm-nc" data-dm-form="cartao" data-l="${esc(l.id)}"><textarea id="dm-nc" class="ia-ta" rows="2" placeholder="Título do cartão. Enter adiciona." aria-label="Título do novo cartão">${esc(DM.add.texto)}</textarea><div class="fx-acts"><button type="submit" class="btn3 pri sm">Adicionar</button><button type="button" class="btn3 sm" data-dm="cancelar-add">Cancelar</button></div></form>`:`<button type="button" class="dm-addc" data-dm="add-cartao" data-id="${esc(l.id)}">${ic('plus')}Adicionar cartão</button>`):''}</section>`}

// [quadroHtml] linha original 744
function quadroHtml(){const qd=quadroAtual(),ls=listasDe(qd.id),pode=dmPode();
return`<div class="dm-lists" data-dm-lists>${ls.map(l=>listaHtml(l,qd,ls)).join('')}${pode?(DM.addLista!==''&&DM.addLista!==false?`<form class="dm-list dm-nl" data-dm-form="lista"><input id="dm-nl" class="ia-in" value="${esc(DM.addLista===true?'':DM.addLista)}" placeholder="Nome da lista" aria-label="Nome da nova lista"><div class="fx-acts"><button type="submit" class="btn3 pri sm">Adicionar lista</button><button type="button" class="btn3 sm" data-dm="cancelar-lista">Cancelar</button></div></form>`:`<button type="button" class="dm-list dm-addl" data-dm="add-lista">${ic('plus')}Adicionar outra lista</button>`):''}</div>`}

// [linhaCartao] linha original 746
function linhaCartao(c){const qd=DM.q.find(q=>q.id===c.quadro_id),l=DM.l.find(x=>x.id===c.lista_id);return`<li class="dm-row ${atrasado(c)?'late':''}"><button type="button" class="dm-ck ${c.concluida?'on':''}" ${dmPode()?`data-dm="alternar" data-id="${esc(c.id)}"`:'disabled'} aria-pressed="${!!c.concluida}" aria-label="${c.concluida?'Reabrir':'Concluir'}: ${esc(c.titulo)}">${c.concluida?ic('check'):''}</button><div class="dm-row-b"><button type="button" class="dm-t" data-dm="abrir" data-id="${esc(c.id)}">${esc(c.titulo)}</button><div class="dm-bd">${chipPrazo(c)}<span class="cap3">${esc(qd?.nome||'')} › ${esc(l?.nome||'')}</span>${(c.etiquetas||[]).map(id=>etqDe(qd,id)).filter(Boolean).map(chipEtq).join('')}</div></div></li>`}

// [dmMinhas] linha original 747
function dmMinhas(){const hoje=hojeISO(),f7=isoDe(new Date(Date.now()+7*864e5));const todos=todosCartoes().filter(ehMeu).filter(passa),ab=todos.filter(c=>!c.concluida);
const gr=[['Atrasados',ab.filter(c=>c.prazo&&c.prazo<hoje)],['Hoje',ab.filter(c=>c.prazo===hoje)],['Próximos 7 dias',ab.filter(c=>c.prazo>hoje&&c.prazo<=f7)],['Depois',ab.filter(c=>c.prazo>f7)],['Sem prazo',ab.filter(c=>!c.prazo)],['Concluídos',todos.filter(c=>c.concluida)]].filter(g=>g[1].length);const ord=a=>a.slice().sort((x,y)=>(x.prazo||'9999').localeCompare(y.prazo||'9999'));
return`<div class="dm-mine"><p class="cap3 dm-aviso">Cartões de todos os quadros atribuídos a <b>${esc(meuNome()||'você')}</b>. ${DEMO?'No modo demonstração, use “Atribuir a mim” no cartão.':'O responsável precisa ser o seu e-mail de login.'}</p>${gr.map(([t,a])=>`<section class="dm-grp ${t==='Atrasados'?'late':''}"><h2>${t} <b class="mono3">${a.length}</b></h2><ul>${ord(a).map(linhaCartao).join('')}</ul></section>`).join('')||`<p class="empty4">Nada atribuído a você${DM.f.q||DM.f.etq?' neste filtro':''}.</p>`}</div>`}

// [dmCalendario] linha original 750
function dmCalendario(){const l=todosCartoes().filter(passa).filter(c=>c.prazo),hoje=hojeISO();if(!DM.mes){const n=new Date();DM.mes=new Date(n.getFullYear(),n.getMonth(),1)}
const y=DM.mes.getFullYear(),m=DM.mes.getMonth(),ini=DM.mes.getDay(),dias=new Date(y,m+1,0).getDate();const mesNome=(t=>t[0].toUpperCase()+t.slice(1))(DM.mes.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}));
if(!DM.dia||DM.dia.slice(0,7)!==`${y}-${pad2(m+1)}`)DM.dia=hoje.slice(0,7)===`${y}-${pad2(m+1)}`?hoje:`${y}-${pad2(m+1)}-01`;
const cel=[];for(let i=0;i<ini;i++)cel.push('<span class="dm-cel vazia"></span>');
for(let d=1;d<=dias;d++){const iso=`${y}-${pad2(m+1)}-${pad2(d)}`,it=l.filter(x=>x.prazo===iso),late=it.some(atrasado);cel.push(`<button type="button" class="dm-cel ${iso===hoje?'hoje':''} ${iso===DM.dia?'sel':''}" data-dm="dia" data-d="${iso}" aria-label="${d} de ${esc(mesNome)}: ${it.length} cartão(ões)" aria-pressed="${iso===DM.dia}"><span class="dm-dn">${d}</span>${it.length?`<span class="dm-ct ${late?'late':''}">${it.length}</span>`:''}</button>`)}
const doDia=l.filter(x=>x.prazo===DM.dia),sem=todosCartoes().filter(c=>!c.prazo&&!c.concluida).length;
return`<div class="dm-cal"><div class="dm-cal-h"><button type="button" class="fx-tool" data-dm="mes" data-n="-1" aria-label="Mês anterior">${ic('left')}</button><h2>${esc(mesNome)}</h2><button type="button" class="fx-tool" data-dm="mes" data-n="1" aria-label="Próximo mês">${ic('right')}</button><button type="button" class="btn3 sm" data-dm="hoje">Hoje</button></div>
<div class="dm-grid" role="group" aria-label="Calendário de prazos">${['D','S','T','Q','Q','S','S'].map(x=>`<span class="dm-sem" aria-hidden="true">${x}</span>`).join('')}${cel.join('')}</div>
<section class="dm-dia"><h2>${esc(Fe(DM.dia))} <b class="mono3">${doDia.length}</b></h2>${doDia.length?`<ul>${doDia.map(linhaCartao).join('')}</ul>`:'<p class="cap3">Nenhum prazo neste dia.</p>'}${sem?`<p class="cap3">${sem} cartão(ões) em aberto sem prazo não aparecem no calendário.</p>`:''}</section></div>`}

// [dmModal] linha original 761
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

// [BR] linha original 879
const BR={"w":580,"h":588,"ufs":{"AC":{"n":"Acre","d":"M8.7 189.0L22.6 195.4L56.2 203.1L80.3 216.0L111.1 230.0L104.9 235.1L99.7 236.6L95.3 241.6L90.2 241.0L87.5 245.3L83.0 247.6L80.5 248.1L79.8 246.0L70.1 244.9L62.6 244.8L57.1 247.0L53.8 245.0L52.5 246.0L52.5 228.3L53.7 227.5L52.8 224.4L54.4 222.4L43.8 230.5L29.6 231.0L30.1 228.0L28.3 227.2L27.0 223.4L14.5 222.2L17.5 219.2L18.5 215.8L13.3 210.2L13.5 208.1L9.7 206.2L8.4 201.3L6.3 199.6L7.6 197.6L3.1 194.3L3.5 191.2L7.3 190.6L5.8 187.7Z","x":54.9,"y":220.6},"AL":{"n":"Alagoas","d":"M568.3 213.4L572.6 214.3L572.5 215.7L554.7 238.5L552.2 237.2L551.3 234.9L547.1 233.1L545.9 230.7L534.3 225.6L527.7 220.9L534.7 213.9L535.6 215.9L538.6 215.5L546.5 221.7L547.7 220.0L551.6 221.1L557.2 218.6L556.6 217.5L559.5 214.7Z","x":551.2,"y":223.8},"AM":{"n":"Amazonas","d":"M100.9 50.5L104.2 55.0L104.4 63.5L107.7 62.5L115.6 69.7L119.0 69.6L122.1 67.0L126.4 65.9L127.7 67.8L126.3 70.2L127.1 71.3L130.2 67.0L132.3 67.1L133.5 63.6L134.7 64.3L137.8 61.3L138.7 62.6L143.8 58.1L144.7 60.5L148.3 56.7L149.7 51.3L154.5 50.7L158.9 47.8L162.3 48.4L164.0 50.8L168.6 51.9L167.2 57.1L169.7 59.5L172.5 66.3L171.2 73.4L176.2 86.0L174.7 90.7L171.5 92.4L178.4 97.8L180.5 101.9L184.4 102.5L186.7 104.7L184.6 101.9L185.1 95.1L186.9 91.0L190.5 88.5L194.8 89.3L198.6 94.4L203.8 91.9L202.5 88.6L207.8 77.0L224.6 77.0L224.9 86.1L227.0 87.5L227.4 91.2L231.3 94.2L233.0 98.1L235.3 99.4L237.4 97.6L238.3 102.0L246.6 106.8L250.0 106.8L251.8 109.7L256.3 111.3L255.8 113.5L257.1 114.2L265.6 111.4L260.2 117.3L261.1 117.8L233.8 178.0L230.7 181.5L235.7 191.3L234.7 195.3L232.1 198.6L233.5 202.9L231.6 208.4L231.3 211.5L232.9 211.8L231.9 212.7L185.1 213.0L183.2 211.3L179.2 214.2L177.2 213.0L176.2 209.9L174.1 210.1L173.6 206.8L171.3 206.7L166.6 200.8L155.2 200.5L153.0 205.8L150.5 206.0L150.8 209.6L147.7 211.8L147.5 215.4L137.3 215.9L133.6 222.5L132.3 222.4L131.4 219.9L128.4 220.7L128.6 223.0L126.2 222.2L123.4 224.8L120.8 222.2L114.3 222.1L113.0 225.5L108.5 228.2L80.3 216.0L56.2 203.1L22.6 195.4L5.8 187.7L8.1 182.4L15.6 178.5L14.1 171.5L18.2 165.8L20.3 157.6L34.0 148.7L47.8 146.8L49.8 143.7L52.0 142.9L52.5 143.9L56.8 143.2L58.7 146.5L60.0 145.0L61.0 146.3L62.2 145.5L70.5 98.0L67.1 92.2L67.3 88.6L60.8 83.8L61.0 72.6L67.4 71.6L69.2 70.0L71.0 71.8L74.6 71.2L72.4 65.0L63.9 64.7L63.9 55.2L68.2 54.1L70.5 55.1L88.7 55.0L87.1 53.6L87.9 51.6L91.8 53.5L99.7 47.3Z","x":139.4,"y":143.7},"AP":{"n":"Amapá","d":"M337.7 20.9L339.3 22.6L340.2 35.3L344.8 48.9L348.5 48.0L351.6 53.9L356.2 55.4L356.6 63.1L353.7 70.5L349.1 71.6L345.3 78.2L337.2 82.8L330.4 92.8L330.1 97.0L328.5 98.4L325.9 97.8L324.7 99.5L319.5 96.8L319.8 94.2L317.8 93.8L318.1 89.8L316.3 89.8L315.6 85.5L312.0 83.1L308.5 75.3L309.5 70.7L305.0 67.1L304.8 62.4L303.2 62.8L303.2 60.9L301.5 61.0L301.5 59.9L295.1 58.7L291.8 54.9L285.5 54.4L285.2 48.0L283.5 44.6L286.3 44.3L286.7 46.1L290.0 47.8L296.8 47.5L299.8 45.3L303.1 47.1L306.1 45.7L307.7 47.0L307.1 48.5L311.9 48.5L317.6 43.2L320.8 33.4L330.9 20.3L332.3 14.6L336.7 18.1Z","x":326.3,"y":59.4},"BA":{"n":"Bahia","d":"M512.2 209.4L513.0 211.6L519.4 212.9L521.3 215.6L523.0 213.3L524.0 216.0L526.8 216.3L528.2 222.3L531.2 223.5L531.2 229.7L533.6 231.0L535.0 236.0L533.2 237.4L533.9 241.4L531.1 242.5L528.0 241.6L527.8 244.7L531.5 248.9L531.5 251.9L533.9 253.7L538.2 254.2L540.8 252.7L530.4 270.5L526.0 275.3L524.0 276.2L522.1 275.0L517.0 280.2L518.1 285.6L516.5 287.2L517.5 290.1L515.5 301.6L518.6 318.9L513.3 338.5L514.5 346.3L508.1 352.3L506.6 356.2L498.5 350.7L498.5 347.0L492.6 342.1L494.6 334.3L497.7 334.5L498.0 333.1L496.7 332.8L497.8 329.6L499.5 329.7L503.9 322.7L498.4 318.0L493.5 318.0L489.8 315.7L485.0 317.6L482.3 317.2L481.9 313.5L475.4 307.5L471.1 308.8L455.2 300.8L450.0 303.2L444.8 300.8L446.3 296.1L440.0 294.5L434.8 296.1L427.2 302.2L412.6 310.0L412.0 308.9L414.3 305.5L413.0 303.5L413.5 297.3L415.1 296.3L409.9 292.5L409.9 286.3L411.4 284.9L410.2 282.4L413.2 280.2L409.1 280.5L409.0 277.5L412.1 274.8L409.3 275.2L409.7 269.8L411.5 268.2L410.0 268.4L408.6 266.1L407.9 261.6L411.2 259.5L408.3 259.0L409.1 255.5L412.5 255.5L406.7 253.7L404.7 250.3L409.6 244.6L410.7 240.7L416.3 237.5L418.2 234.9L417.8 233.3L419.6 232.6L422.6 237.7L422.0 240.3L424.8 243.3L429.4 244.9L434.6 240.4L438.2 239.2L441.1 240.5L448.1 231.1L448.2 228.6L446.3 227.4L445.3 224.2L450.7 220.0L453.7 222.4L458.2 222.1L461.2 225.2L468.9 220.3L474.8 219.6L476.5 216.2L479.1 215.4L481.5 211.6L485.5 211.6L492.0 218.4L490.4 222.8L492.7 223.2L496.9 221.3L498.1 216.9L502.4 216.7L503.3 213.5L506.6 212.8L506.3 210.9Z","x":476.5,"y":268.2},"CE":{"n":"Ceará","d":"M501.5 123.6L512.8 129.3L521.4 136.1L524.2 136.6L530.9 144.7L542.1 153.5L536.4 154.9L528.7 170.2L526.7 172.3L524.6 172.3L522.7 175.2L522.3 176.8L523.5 177.1L521.3 181.5L522.1 182.7L519.9 185.9L523.3 190.4L521.5 194.5L517.0 198.7L515.1 198.9L514.5 196.8L512.0 196.0L511.8 194.1L506.7 190.7L498.2 192.5L493.7 191.9L496.4 183.0L491.1 180.8L488.5 171.6L488.2 158.7L483.5 154.0L485.8 143.5L485.4 141.6L483.4 141.5L483.6 136.7L482.1 136.2L482.7 133.4L480.9 131.5L483.4 127.3L482.4 124.8L494.5 122.8Z","x":507.4,"y":157.4},"ES":{"n":"Espírito Santo","d":"M491.2 393.6L487.7 400.5L476.6 397.8L476.7 394.1L474.2 392.4L475.4 388.2L474.5 386.6L476.0 384.1L481.5 383.8L482.6 380.2L484.4 379.3L484.7 376.1L487.9 373.1L488.5 370.6L486.2 366.8L486.9 365.6L483.6 363.8L488.3 363.2L486.3 360.4L486.8 357.9L484.5 357.6L484.8 355.6L486.3 353.5L490.5 353.3L488.8 350.6L491.5 351.3L494.1 349.4L506.7 356.0L505.5 363.6L506.4 370.6L504.6 375.7L499.7 380.2L495.6 390.5Z","x":491.9,"y":374.8},"GO":{"n":"Goiás","d":"M352.8 267.2L350.8 273.6L364.3 280.1L364.8 277.0L368.0 272.8L370.1 275.4L372.0 273.1L375.6 276.9L375.8 280.8L377.0 277.9L377.9 280.4L381.9 278.2L382.0 280.6L383.5 279.5L387.0 280.7L389.1 283.0L389.8 277.6L392.8 280.3L402.7 275.5L407.1 275.6L407.6 273.3L408.4 275.9L412.1 274.8L409.0 277.5L409.7 281.2L413.2 280.2L410.2 282.4L411.4 284.9L409.9 286.3L409.9 292.5L415.1 296.3L413.5 297.3L412.5 305.0L409.6 304.9L406.4 301.6L405.5 302.8L406.4 306.8L400.2 306.9L400.0 309.4L401.5 310.8L399.8 314.3L401.2 315.3L401.8 319.3L394.4 321.5L394.5 314.9L393.0 313.5L381.5 313.5L380.3 321.8L394.6 321.9L392.4 328.5L395.4 331.0L397.2 335.7L391.2 342.8L395.2 345.1L393.6 348.4L394.9 351.9L385.1 358.5L380.6 356.0L372.4 356.7L370.7 355.6L366.7 357.2L364.2 360.6L361.9 358.4L358.2 360.6L354.8 360.0L350.5 361.5L347.2 367.5L343.1 370.3L342.7 373.5L339.1 370.6L320.8 363.4L319.1 361.4L312.3 360.6L311.6 359.1L314.6 356.2L309.6 355.6L309.0 352.2L310.0 350.8L307.4 344.0L310.9 333.9L316.5 329.0L315.7 325.6L320.9 322.0L322.0 319.4L327.5 318.4L332.5 307.0L335.4 305.6L336.8 306.5L339.1 304.8L340.8 295.4L342.8 292.3L342.3 287.0L346.2 280.7L348.1 271.6Z","x":360.6,"y":321.6},"MA":{"n":"Maranhão","d":"M398.6 215.8L401.9 207.0L405.8 205.8L406.9 202.0L404.9 199.4L398.5 201.8L391.7 192.5L390.4 192.6L391.8 190.4L389.6 190.5L388.1 189.0L391.3 185.6L393.5 175.1L391.8 163.9L386.7 161.6L386.1 159.9L379.1 158.5L373.3 161.2L387.5 149.8L390.1 149.3L394.4 141.7L397.8 138.8L398.5 134.4L403.8 127.4L403.8 124.2L405.3 123.6L404.0 121.4L407.7 118.9L407.4 114.6L409.6 113.3L410.7 108.5L409.0 107.5L411.5 106.1L411.5 99.4L414.3 96.7L414.5 99.6L416.0 96.7L415.8 100.3L416.5 98.5L416.8 100.2L418.5 98.1L417.9 102.1L419.9 99.9L420.8 102.2L422.4 100.3L421.9 104.1L423.8 100.8L423.3 107.0L423.9 105.0L426.2 103.0L426.5 103.9L426.9 101.4L427.3 103.8L431.1 102.3L429.9 105.2L431.1 104.6L431.4 105.9L432.9 104.3L433.7 105.4L431.6 106.1L431.5 107.2L432.9 107.1L431.2 108.2L434.4 107.2L433.7 108.9L435.3 108.6L434.3 109.5L435.9 110.2L435.8 113.1L437.3 114.2L437.1 117.2L438.3 118.5L442.8 117.0L441.6 118.0L443.7 118.2L443.4 119.6L448.8 114.3L450.6 116.6L455.1 116.6L465.4 121.7L475.0 121.8L475.4 125.5L473.3 128.8L470.8 129.9L469.5 132.5L465.1 132.7L457.9 144.5L460.0 148.2L458.5 152.9L460.7 158.7L460.3 161.2L456.3 165.5L456.7 171.8L460.3 176.1L459.0 181.0L451.6 183.7L447.3 181.5L442.6 182.4L438.6 187.8L434.8 189.4L433.0 191.9L431.1 191.4L421.7 196.1L417.2 210.1L413.8 214.9L416.9 223.2L414.5 234.9L413.3 233.6L408.4 233.5L406.5 228.4L404.3 226.9L405.5 223.3L402.6 222.1L400.2 217.0L398.1 217.0Z","x":424.3,"y":157.0},"MG":{"n":"Minas Gerais","d":"M440.0 294.7L446.3 296.1L444.8 300.8L450.0 303.2L455.2 300.8L471.1 308.8L475.4 307.5L481.9 313.5L482.3 317.2L491.4 316.0L493.5 318.0L498.4 318.0L503.0 321.0L503.0 325.3L499.5 329.7L497.8 329.6L496.7 332.8L498.0 333.1L497.7 334.5L494.6 334.3L492.6 342.1L499.2 348.8L498.5 350.7L494.1 349.4L491.5 351.3L488.8 350.6L490.5 353.3L486.3 353.5L484.8 355.6L484.5 357.6L486.8 357.9L486.3 360.4L488.3 363.2L483.6 363.8L486.9 365.6L487.9 372.9L484.7 376.1L484.4 379.3L482.6 380.2L481.5 383.8L476.0 384.1L474.7 385.9L475.3 390.7L472.8 395.0L470.2 395.6L471.3 396.5L467.0 405.3L468.5 406.7L456.7 412.4L454.2 411.1L446.5 411.9L422.6 420.8L417.9 419.7L418.3 420.8L416.4 421.8L418.0 423.2L416.8 423.9L408.7 424.6L408.8 422.4L406.8 421.5L408.0 420.9L407.8 419.1L403.2 415.6L405.0 413.0L403.2 412.1L404.8 411.1L403.6 408.5L406.3 403.0L404.0 401.4L398.9 402.3L395.6 394.3L397.7 390.7L394.8 387.7L395.3 383.5L392.2 380.5L389.8 381.7L386.5 380.9L386.0 382.9L384.8 381.5L382.8 383.2L380.9 381.4L380.8 383.1L372.3 383.4L371.2 387.6L369.9 383.5L366.6 385.5L365.2 382.5L366.1 380.6L361.7 379.6L356.7 380.1L348.2 377.7L340.4 382.3L339.9 376.3L350.5 361.5L354.8 360.0L358.2 360.6L361.9 358.4L364.2 360.6L366.7 357.2L370.7 355.6L372.4 356.7L380.6 356.0L385.1 358.5L394.9 351.9L393.6 348.4L395.2 345.1L391.8 343.9L391.2 341.8L397.2 335.7L395.4 331.0L392.4 328.0L394.7 321.2L401.8 319.3L401.2 315.3L399.8 314.3L401.5 310.8L400.0 309.4L400.2 306.9L406.4 306.8L405.5 302.8L406.4 301.6L409.6 304.9L413.7 304.5L412.6 310.0L427.2 302.2L434.8 296.1Z","x":433.2,"y":357.9},"MS":{"n":"Mato Grosso do Sul","d":"M298.2 349.8L300.9 351.2L310.0 351.6L309.0 352.2L310.0 356.1L314.6 356.2L311.6 359.1L312.3 360.6L317.9 360.9L325.5 365.7L339.6 370.9L341.5 374.4L339.7 376.9L340.4 382.4L339.4 384.7L335.4 386.3L331.8 390.5L331.3 395.0L327.6 398.0L327.7 401.3L324.6 403.7L324.6 406.7L319.7 413.1L302.1 425.3L300.3 430.8L296.6 432.9L294.5 440.7L292.2 442.0L286.5 438.2L282.6 440.5L276.6 440.9L273.8 435.4L274.0 428.9L272.0 423.8L272.7 420.8L269.3 415.3L264.0 415.1L261.3 412.1L254.7 415.5L246.9 414.5L243.4 412.4L237.8 412.4L240.3 395.1L238.8 394.5L239.8 393.4L238.3 392.8L239.7 392.1L237.9 391.5L237.7 387.5L235.2 383.6L239.8 380.5L235.8 377.4L240.9 366.5L242.2 366.2L241.1 364.5L244.2 354.6L245.7 354.5L243.9 353.0L240.7 344.4L241.9 344.2L242.3 346.7L245.7 349.5L251.7 346.9L256.3 340.6L260.5 341.0L265.4 338.5L279.8 345.8L287.9 343.0L291.9 345.9L295.3 345.2L300.7 339.4L300.7 345.9L298.0 347.2L297.0 349.2Z","x":284.0,"y":385.9},"MT":{"n":"Mato Grosso","d":"M203.1 280.5L207.1 274.5L207.3 270.2L211.7 266.1L209.9 264.7L208.6 259.7L206.8 258.6L206.7 254.9L209.5 252.0L208.7 247.8L203.2 247.6L201.6 245.8L185.6 245.8L186.9 237.3L184.9 233.3L186.2 228.9L185.3 226.8L186.7 225.4L184.4 220.0L186.0 219.7L186.8 214.8L185.1 213.0L231.6 212.9L232.9 211.8L231.3 211.5L233.5 202.9L232.1 198.6L234.7 195.3L235.7 191.2L242.9 204.2L242.3 207.2L243.7 212.3L249.5 214.9L251.5 218.8L255.0 219.7L255.9 222.1L351.8 228.6L346.2 240.9L346.1 247.0L344.2 252.5L345.4 255.0L344.5 257.1L346.0 267.4L344.7 270.1L347.7 274.3L346.1 276.9L346.2 280.7L342.3 287.0L342.8 292.3L340.8 295.4L339.1 304.8L336.8 306.5L335.4 305.6L332.5 307.0L327.5 318.4L322.0 319.4L320.9 322.0L315.7 325.6L316.4 329.3L310.9 333.9L307.9 340.5L307.4 346.4L310.0 351.6L297.1 349.8L298.5 346.5L300.7 345.9L300.7 339.4L295.1 345.3L291.5 345.9L287.9 343.0L279.8 345.8L265.4 338.5L260.5 341.0L256.3 340.6L251.7 346.9L245.7 349.5L242.3 346.7L241.7 343.9L239.4 342.7L237.1 343.4L231.9 338.8L230.8 331.5L233.0 325.0L205.8 325.0L204.9 313.1L200.1 307.6L204.8 307.4L204.4 300.3L201.2 293.8L202.7 290.8L201.5 287.9L197.8 286.2L202.7 282.8Z","x":268.4,"y":275.3},"PA":{"n":"Pará","d":"M399.8 92.0L399.7 93.9L401.4 92.0L401.3 94.0L402.2 94.5L402.5 93.3L402.8 94.8L404.4 92.8L403.9 95.6L405.7 94.6L405.9 95.7L407.5 93.9L406.4 95.6L407.5 97.0L408.0 95.8L409.3 97.3L411.0 94.4L409.8 98.6L411.2 95.9L411.2 98.3L412.7 96.3L411.5 106.1L409.0 107.5L410.7 108.5L409.6 113.3L407.4 114.6L407.7 118.9L404.0 121.4L405.3 123.6L403.8 124.2L403.8 127.4L398.5 134.4L397.8 138.8L394.4 141.7L390.6 148.8L387.5 149.8L373.3 161.2L378.8 161.9L382.4 165.0L380.1 167.3L381.0 170.2L378.1 173.7L378.8 176.7L377.1 176.3L375.4 177.8L374.7 180.9L366.7 184.9L367.0 189.5L364.1 194.1L367.5 198.0L366.6 203.9L361.1 213.6L358.8 214.6L354.5 220.3L351.8 228.6L256.0 222.1L255.0 219.7L251.5 218.8L249.5 214.9L243.7 212.3L242.3 207.2L242.9 204.2L234.6 188.0L231.3 184.6L230.7 181.5L233.8 178.0L261.1 117.8L260.2 117.3L265.6 111.4L257.1 114.2L255.8 113.5L256.3 111.3L251.8 109.7L250.0 106.8L246.6 106.8L238.3 102.0L237.4 97.6L235.3 99.4L231.4 96.4L231.3 94.2L227.4 91.2L227.1 87.6L224.9 86.1L224.6 62.6L225.6 63.4L227.3 61.6L230.4 62.0L230.2 59.1L232.0 58.9L233.0 57.0L237.6 58.4L237.8 56.1L244.5 55.5L247.9 51.0L249.0 51.9L251.1 50.6L255.4 53.2L260.4 51.7L267.7 53.3L268.5 50.4L265.0 47.0L267.4 43.1L271.2 45.0L276.1 44.7L277.0 43.3L282.4 42.2L285.2 48.0L285.5 54.4L291.8 54.9L295.1 58.7L301.5 59.9L301.5 61.0L303.2 60.9L303.2 62.8L304.8 62.4L305.0 67.1L309.5 70.7L308.5 75.3L312.0 83.1L315.6 85.5L316.3 89.8L318.1 89.8L317.8 93.8L319.8 94.2L319.5 96.8L324.0 98.2L324.3 99.4L330.1 97.0L330.4 92.8L337.2 82.8L345.3 78.2L348.7 72.0L352.8 70.4L354.5 72.4L354.2 75.9L359.8 75.5L363.9 80.8L370.8 84.4L378.4 84.9L377.5 88.5L384.6 91.6L385.9 89.3L386.8 91.2L387.1 89.4L387.8 90.6L388.8 89.0L389.9 91.5L391.1 90.1L391.9 92.5L392.6 89.8L396.7 91.0L396.6 92.6L397.8 90.9L398.2 93.1Z","x":310.0,"y":140.7},"PB":{"n":"Paraíba","d":"M542.5 171.5L543.5 173.3L540.3 176.2L538.7 181.6L541.6 181.4L542.4 183.4L548.2 182.0L549.9 185.7L553.0 183.2L552.8 180.0L554.1 180.4L552.7 177.7L554.7 175.4L556.4 175.6L556.8 177.6L559.3 177.1L560.8 178.3L565.5 177.7L572.7 179.4L575.6 178.3L578.2 188.3L577.7 194.2L575.7 194.1L574.0 191.9L568.1 192.7L567.3 195.8L560.5 198.2L554.3 198.2L553.9 199.7L551.5 200.2L551.3 202.7L545.9 205.5L543.4 203.5L543.0 200.4L540.6 200.6L543.6 197.7L543.3 194.7L546.0 193.2L542.4 190.1L538.5 191.5L535.0 195.9L530.0 198.5L526.9 198.4L525.9 196.2L522.4 197.3L520.6 195.1L523.3 190.4L519.9 185.9L522.1 182.7L521.3 181.5L523.5 177.1L522.3 176.8L524.4 175.9L524.0 177.0L529.4 178.8L534.7 175.4L534.8 173.9Z","x":548.4,"y":187.9},"PE":{"n":"Pernambuco","d":"M543.2 190.6L546.0 193.2L543.3 194.7L543.6 197.7L540.6 200.6L543.0 200.4L543.4 203.5L545.9 205.5L551.3 202.7L551.5 200.2L553.9 199.7L554.3 198.2L560.5 198.2L567.3 195.8L568.1 192.7L574.0 191.9L577.5 194.1L577.5 201.1L572.9 214.7L568.3 213.2L564.2 214.8L562.0 213.8L558.6 215.3L556.6 217.5L557.2 218.6L551.6 221.1L547.7 220.0L546.5 221.7L538.6 215.5L535.6 215.9L534.7 213.9L527.7 220.9L526.8 216.3L524.0 216.0L524.1 213.7L522.8 213.5L521.7 215.8L519.4 212.9L513.2 211.7L510.8 209.0L506.3 210.9L506.3 213.0L503.3 213.5L502.4 216.7L498.1 216.9L496.9 221.3L492.7 223.2L490.4 222.8L492.0 218.4L489.8 217.2L488.3 213.5L486.8 213.6L485.5 211.6L481.9 211.6L493.1 203.1L493.8 198.5L491.9 197.4L491.3 193.1L493.7 191.9L498.2 192.5L506.7 190.7L511.8 194.1L512.0 196.0L514.5 196.8L515.1 198.9L520.6 195.3L522.4 197.3L525.9 196.2L526.9 198.4L530.0 198.5L535.0 195.9L538.5 191.5Z","x":531.1,"y":205.9},"PI":{"n":"Piauí","d":"M476.3 123.1L483.4 126.1L480.9 131.5L482.7 133.4L482.1 136.2L483.6 136.7L483.4 141.5L485.4 141.6L485.8 143.5L483.5 154.0L488.2 158.7L488.5 171.6L491.1 180.8L496.4 183.0L493.7 191.9L491.3 193.1L491.9 197.4L493.8 198.5L493.1 203.1L481.5 211.6L479.1 215.4L476.5 216.2L474.8 219.6L468.9 220.3L461.2 225.2L458.2 222.1L453.7 222.4L450.7 220.0L445.3 224.2L446.3 227.4L448.2 228.6L448.1 231.1L441.2 240.5L438.2 239.2L434.6 240.4L429.4 244.9L424.8 243.3L422.0 240.3L422.6 237.7L419.9 232.8L416.8 235.0L414.4 234.3L416.9 223.2L413.8 214.9L417.2 210.1L421.2 197.2L423.4 194.7L431.1 191.4L433.0 191.9L434.8 189.4L438.6 187.8L442.3 182.5L447.3 181.5L451.6 183.7L459.0 181.0L460.3 176.1L456.7 171.8L456.3 165.5L460.3 161.2L460.7 158.7L458.5 152.9L460.0 148.2L457.9 144.5L465.1 132.7L469.5 132.5L475.0 126.4L474.7 122.6Z","x":458.2,"y":191.7},"PR":{"n":"Paraná","d":"M324.8 419.0L332.2 421.5L336.5 421.0L342.0 422.9L344.2 425.4L355.3 424.5L356.4 426.8L359.1 427.6L361.4 432.4L360.8 438.8L366.8 446.2L365.3 451.1L375.9 451.1L377.1 452.1L376.3 457.3L380.7 455.7L381.7 459.0L384.1 459.5L378.0 465.8L375.7 470.6L367.2 471.0L361.6 474.6L355.9 471.1L351.4 471.4L350.3 473.0L346.7 471.0L344.5 474.7L339.2 474.4L336.8 475.9L337.0 480.2L334.4 481.8L332.9 479.7L327.6 480.0L323.0 477.7L314.9 476.1L309.7 476.9L306.9 474.7L303.0 475.4L298.8 470.6L298.0 465.3L294.9 465.3L294.9 463.4L290.1 466.4L287.7 464.9L292.6 446.4L291.4 442.9L294.9 440.2L296.6 432.9L300.3 430.8L302.1 425.3L311.5 419.6L322.5 421.1Z","x":331.4,"y":450.5},"RJ":{"n":"Rio de Janeiro","d":"M435.6 430.4L432.5 431.5L430.3 429.7L431.3 426.0L439.1 423.4L440.7 421.2L437.5 419.6L433.8 420.1L431.5 416.8L446.5 411.9L454.2 411.1L456.7 412.4L468.5 406.7L467.0 405.3L471.3 396.5L470.2 395.6L472.8 395.0L474.3 392.5L476.7 394.1L476.6 397.8L487.7 400.5L486.0 403.7L487.3 411.0L477.0 415.5L473.0 419.0L472.7 421.8L474.4 422.3L472.0 424.6L472.3 426.0L457.0 425.7L455.8 425.1L457.4 422.1L456.5 421.2L453.5 423.0L455.1 425.8L449.7 427.1L447.3 426.8L449.3 426.6L445.5 424.5L440.3 426.8L437.1 425.1L436.8 426.3L433.0 427.2L432.7 429.5L433.7 428.8L433.5 430.4L434.9 429.4ZM439.7 427.3L441.7 428.6L438.0 429.4Z","x":462.6,"y":414.1},"RN":{"n":"Rio Grande do Norte","d":"M543.6 155.0L546.4 154.8L550.4 157.4L560.9 156.6L568.0 158.4L571.3 163.2L575.6 178.3L572.7 179.4L565.5 177.7L560.8 178.3L559.3 177.1L556.8 177.6L556.4 175.6L554.7 175.4L552.7 177.7L554.1 180.4L552.8 180.0L553.0 183.2L549.9 185.7L548.2 182.0L542.4 183.4L541.6 181.4L538.7 181.6L538.7 179.3L543.4 173.5L543.3 171.7L534.8 173.9L534.7 175.4L529.4 178.8L522.7 176.2L524.6 172.3L527.1 172.0L529.3 169.3L536.4 154.9L542.1 153.5Z","x":550.7,"y":168.6},"RO":{"n":"Rondônia","d":"M113.6 229.1L108.5 228.2L113.0 225.5L114.3 222.1L120.8 222.2L123.4 224.8L126.2 222.2L128.6 223.0L128.4 220.7L131.4 219.9L132.3 222.4L133.6 222.5L137.3 215.9L147.6 215.3L147.6 212.1L150.8 209.6L150.5 206.0L153.0 205.8L155.2 200.5L166.3 200.6L171.3 206.7L173.6 206.8L174.0 210.0L176.2 209.9L177.2 213.0L180.4 214.1L183.2 211.3L186.8 214.8L186.0 219.7L184.4 220.0L186.7 225.4L185.3 226.8L186.2 228.9L184.9 233.3L186.9 237.3L185.6 245.8L201.6 245.8L203.2 247.6L208.5 247.7L209.5 252.0L206.7 254.9L206.8 258.6L208.6 259.7L209.9 264.7L211.7 266.1L207.3 270.2L207.2 274.2L204.2 277.2L202.7 282.8L198.0 286.4L193.5 283.3L181.3 284.2L176.5 277.7L173.3 278.0L169.5 275.5L167.6 276.1L162.0 270.2L160.0 271.2L152.8 267.4L150.3 269.0L145.4 268.5L142.3 266.4L142.2 264.4L139.2 263.6L139.3 262.3L138.5 263.3L137.4 261.2L134.5 260.9L133.7 256.7L131.2 256.6L131.9 254.0L130.5 253.5L129.7 249.8L131.3 245.8L128.7 238.2L130.8 234.3L130.8 228.6L129.5 226.5L128.5 226.0L126.8 228.6L123.6 227.0Z","x":166.6,"y":244.7},"RR":{"n":"Roraima","d":"M209.6 33.8L208.5 40.7L209.9 45.5L212.4 46.8L212.0 53.1L213.3 52.9L212.9 54.6L215.1 55.2L219.3 60.2L224.7 62.1L224.6 77.0L207.8 77.0L202.5 88.6L203.9 91.7L200.6 94.1L197.3 93.9L194.8 89.3L192.4 88.5L187.4 90.5L185.8 92.3L184.5 100.5L186.6 104.7L184.4 102.5L180.5 101.9L178.4 97.8L171.5 92.4L174.7 90.7L176.2 86.0L171.2 73.4L172.1 64.7L167.2 57.1L168.6 51.9L159.1 48.0L158.4 44.5L153.9 45.3L148.8 43.5L149.8 39.4L146.2 34.3L146.9 27.6L142.5 24.1L137.6 17.1L141.4 19.5L147.3 19.1L150.2 23.0L151.7 21.8L154.3 22.4L154.3 20.7L157.0 23.4L158.0 21.3L161.3 21.7L161.0 23.5L164.9 26.9L166.8 24.9L168.2 25.7L168.0 20.5L170.8 20.7L172.6 18.2L176.9 19.9L179.2 18.3L180.0 19.4L182.3 17.3L185.5 17.2L186.1 14.9L189.4 14.1L189.0 13.0L193.7 13.2L195.1 10.3L199.7 7.1L197.7 2.7L202.0 3.3L205.3 1.9L208.5 6.2L206.0 13.4L213.1 15.4L212.4 18.3L215.4 21.8L210.3 27.3L211.2 30.7Z","x":187.9,"y":49.8},"RS":{"n":"Rio Grande do Sul","d":"M325.1 554.6L324.1 554.3L324.7 556.1L322.0 558.7L324.7 561.4L324.3 563.4L321.2 566.4L316.5 577.7L304.9 587.2L303.2 585.2L304.5 584.5L304.7 578.3L306.4 576.8L307.3 577.5L309.2 572.9L311.3 572.0L312.6 574.4L314.7 573.9L317.1 568.9L315.6 565.8L316.6 563.1L314.1 565.1L315.1 566.8L311.7 568.3L309.9 570.8L305.4 569.8L301.6 566.7L300.1 562.2L294.9 559.9L287.8 552.9L278.2 549.9L273.2 543.5L266.9 547.2L266.7 542.8L255.2 532.6L251.4 532.3L249.1 535.3L244.7 535.3L242.9 533.8L252.8 525.6L258.4 517.8L261.0 517.1L262.9 512.8L268.7 508.2L268.9 506.4L271.4 507.4L271.9 506.0L270.4 504.7L278.8 498.8L281.2 498.8L280.5 497.7L282.6 497.6L284.5 493.9L286.4 494.6L287.8 492.8L292.3 492.7L293.9 489.8L295.2 490.5L298.2 487.9L301.6 489.3L305.6 487.4L306.5 489.3L310.6 487.2L311.4 489.3L311.8 488.4L315.5 490.2L319.2 489.3L320.2 490.6L323.3 490.1L326.4 491.7L327.4 493.8L331.1 493.3L339.2 498.5L345.9 506.9L352.8 508.5L353.2 507.4L358.5 507.9L359.6 510.3L356.0 511.9L355.7 517.3L352.6 519.7L354.5 521.3L353.4 519.9L355.9 519.0L359.3 520.9L354.8 527.6L350.2 538.5L343.8 547.6L324.5 563.4L325.5 560.1L324.3 558.5L327.9 559.0L328.9 558.1L327.7 558.0L330.7 557.6L333.2 554.5L334.0 555.4L334.1 553.2L336.9 552.9L337.9 547.0L340.7 546.6L340.9 544.4L344.8 542.2L344.4 536.5L345.9 536.9L345.9 535.9L345.5 537.6L346.6 538.2L346.3 533.9L345.2 535.4L341.5 536.0L341.4 537.5L339.6 536.9L340.0 535.1L336.8 533.8L336.1 531.0L336.1 535.6L339.0 536.7L336.6 538.0L336.1 542.3L334.7 540.8L335.0 544.1L333.1 544.7L333.9 547.3L331.3 548.1L331.4 550.0L326.9 550.7L325.3 556.4Z","x":306.4,"y":526.5},"SC":{"n":"Santa Catarina","d":"M300.5 479.4L301.6 474.8L306.9 474.7L309.7 476.9L314.9 476.1L327.6 480.0L332.9 479.7L334.4 481.8L337.0 480.2L336.8 475.9L339.2 474.4L344.5 474.7L346.7 471.0L350.3 473.0L351.4 471.4L355.9 471.1L361.6 474.6L367.2 471.0L375.0 470.3L377.2 474.3L374.4 481.9L375.8 482.7L375.6 487.9L377.6 488.2L375.4 489.8L376.7 491.0L374.9 493.2L376.0 499.3L373.5 508.6L365.5 514.2L359.3 520.9L355.6 519.0L353.4 519.9L354.1 521.1L352.8 519.0L355.6 517.8L356.0 511.9L359.6 510.4L358.5 507.9L353.2 507.4L352.8 508.5L345.9 506.9L339.2 498.5L331.1 493.3L327.4 493.8L326.4 491.7L323.3 490.1L320.2 490.6L319.2 489.3L315.5 490.2L311.8 488.4L311.4 489.3L310.6 487.2L306.5 489.3L305.6 487.4L303.8 489.0L298.8 488.5L301.2 485.1ZM378.4 491.8L379.1 492.7L376.1 498.5L376.4 492.9Z","x":348.1,"y":489.6},"SE":{"n":"Sergipe","d":"M531.7 224.0L545.9 230.7L547.1 233.1L551.3 234.9L552.2 237.2L554.7 238.5L548.0 242.1L541.0 252.7L538.2 254.2L535.5 254.4L531.5 251.9L531.5 248.9L527.6 244.1L528.0 241.6L531.1 242.5L533.9 241.4L533.2 237.4L535.0 236.0L533.6 231.0L531.2 229.7L530.5 224.6Z","x":539.4,"y":239.8},"SP":{"n":"São Paulo","d":"M411.7 438.9L411.1 440.9L409.5 441.7L408.1 440.5L400.0 445.2L398.9 447.2L386.7 455.6L383.0 460.7L384.1 459.5L381.7 459.0L380.7 455.7L379.5 457.1L378.4 455.7L376.7 457.5L375.9 456.8L377.1 452.1L375.9 451.1L365.3 451.1L366.8 446.2L360.8 438.8L361.4 432.4L359.8 428.5L356.4 426.8L355.3 424.5L344.2 425.4L342.0 422.9L336.5 421.0L329.9 421.0L324.2 418.7L322.5 421.1L317.1 419.5L311.5 419.6L309.8 420.9L309.5 420.0L319.7 413.1L324.6 406.7L324.6 403.7L327.7 401.3L327.6 398.0L331.3 395.0L331.8 390.5L335.4 386.3L339.4 384.7L340.9 381.5L346.6 378.2L365.9 380.4L366.2 385.3L369.9 383.5L371.2 387.6L372.3 383.4L380.8 383.1L380.9 381.4L382.8 383.2L384.8 381.5L386.0 382.9L386.5 380.9L389.8 381.7L392.1 380.4L395.7 384.3L394.8 387.7L397.7 390.9L395.6 394.3L398.9 402.3L404.0 401.4L406.3 403.0L403.6 408.5L404.8 411.1L403.2 412.1L405.0 413.0L403.2 415.6L407.8 419.1L408.0 420.9L406.8 421.5L408.8 422.4L408.5 424.4L416.8 423.9L418.0 423.2L416.4 421.8L418.3 420.8L417.9 419.7L422.6 420.8L431.2 417.1L433.8 420.1L437.5 419.6L440.7 421.1L439.1 423.4L431.5 425.7L430.1 429.4L432.5 431.5L429.8 431.0L427.2 433.8L422.5 435.3L422.5 438.3L416.0 437.4ZM423.7 439.7L421.7 439.3L423.6 436.8L425.1 439.5Z","x":373.7,"y":414.9},"TO":{"n":"Tocantins","d":"M398.6 215.7L398.1 217.0L400.2 217.0L402.6 222.1L405.5 223.3L404.3 226.9L406.5 228.4L408.4 233.5L416.8 235.0L418.2 233.5L416.3 237.5L410.7 240.7L409.6 244.6L404.7 250.3L406.7 253.7L412.5 255.3L409.1 255.5L408.3 259.0L411.2 259.5L407.9 261.6L408.6 266.1L410.0 268.4L411.5 268.2L409.7 269.8L409.3 275.2L412.0 274.9L408.4 275.9L407.6 273.3L407.1 275.6L402.7 275.5L392.8 280.3L389.8 277.6L389.1 283.0L387.0 280.7L383.5 279.5L382.0 280.6L381.9 278.2L377.9 280.4L377.0 277.9L375.8 280.8L375.6 276.9L371.8 273.1L370.1 275.4L368.0 272.8L366.3 274.3L364.3 280.1L350.8 273.6L353.0 266.9L349.7 269.2L347.6 273.9L345.9 273.3L344.7 270.1L346.0 267.4L344.5 257.1L345.4 255.0L344.2 252.8L346.1 247.0L346.2 240.9L354.5 220.3L365.6 206.7L367.5 198.0L364.1 194.1L367.0 189.5L366.7 184.9L374.7 180.9L377.0 176.3L378.8 176.7L378.1 173.7L381.0 170.2L380.1 167.3L382.4 165.6L378.8 161.9L373.3 161.2L379.1 158.5L386.1 159.9L386.7 161.6L391.8 163.9L393.5 175.1L391.3 185.6L388.1 189.0L389.6 190.5L391.8 190.4L390.4 192.6L391.7 192.5L398.5 201.8L404.9 199.4L406.9 202.0L405.8 205.8L401.9 207.0L400.4 213.7Z","x":379.5,"y":233.3},"DF":{"n":"Distrito Federal","d":"M394.6 321.5L380.3 321.8L381.5 313.5L393.0 313.5L394.5 314.9L393.6 320.7Z","x":387.4,"y":317.6}}};

// [SITS] linha original 881
const SITS=[['ativa','Ativa'],['implantacao','Em implantação'],['pausada','Pausada'],['encerrada','Encerrada']];

// [sitNome] linha original 882
const sitNome=k=>(SITS.find(s=>s[0]===k)||[0,k])[1];

// [ETAPAS] linha original 883
const ETAPAS=[['planejamento','Planejamento'],['aprovacao','Aprovação'],['obras','Obras'],['equipamentos','Equipamentos'],['pre_inauguracao','Pré-inauguração'],['pos_inauguracao','Pós-inauguração']];

// [RISCOS] linha original 884
const RISCOS=[['baixo','Baixo'],['medio','Médio'],['alto','Alto']];

// [IMPSIT] linha original 885
const IMPSIT=[['aberto','Em aberto'],['analise','Em análise'],['ativa','Ativa'],['acompanhamento','Em acompanhamento'],['concluida','Concluída']];

// [impSitNome] linha original 886
const impSitNome=k=>(IMPSIT.find(s=>s[0]===k)||[0,k])[1];

// [etapaNome] linha original 887
const etapaNome=k=>(ETAPAS.find(s=>s[0]===k)||[0,''])[1];

// [riscoNome] linha original 888
const riscoNome=k=>(RISCOS.find(s=>s[0]===k)||[0,''])[1];

// [LJ] linha original 889
const LJ={l:[],carregado:false,carregando:false,uf:'',form:null,q:'',sit:''};

// [ljPode] linha original 891
const ljPode=()=>DEMO||podeEditar();

// [ufNome] linha original 892
const ufNome=s=>BR.ufs[s]?BR.ufs[s].n:s;

// [ufsOrdem] linha original 893
const ufsOrdem=()=>Object.keys(BR.ufs).sort((a,b)=>BR.ufs[a].n.localeCompare(BR.ufs[b].n,'pt-BR'));

// [bucket] linha original 894
const bucket=n=>n<=0?0:n===1?1:n<=3?2:n<=9?3:4;

// [plural] linha original 895
const plural=(n,u,p)=>n+' '+(n===1?u:p);

// [carregarLJ] linha original 898
async function carregarLJ(){if(LJ.carregando)return;LJ.carregando=true;await new Promise(r=>setTimeout(r,0));
try{if(DEMO){LJ.l=(JSON.parse(localStorage.getItem(LJ_KEY)||'null')||{l:[]}).l}
else{if(!SB||!AUTH.user){LJ.carregando=false;return}const r=await SB.from('lojas').select('*').order('nome');if(r.error)throw r.error;LJ.l=r.data}
LJ.carregado=true}catch(e){toast('Não foi possível carregar as lojas: '+(e.message||e));LJ.carregado=true}
LJ.carregando=false;render()}

// [ljVisiveis] linha original 916
const ljVisiveis=()=>{const t=LJ.q.trim().toLowerCase();return LJ.l.filter(l=>(!LJ.sit||l.situacao===LJ.sit)&&(!t||[l.nome,l.cidade,l.codigo,ufNome(l.uf),l.uf].join(' ').toLowerCase().includes(t)))};

// [mapaSvg] linha original 917
function mapaSvg(cont){const todos=Object.keys(BR.ufs),ordem=[...todos.filter(s=>s!==LJ.uf),...todos.filter(s=>s===LJ.uf)];
const camada1=ordem.map(s=>{const u=BR.ufs[s],n=cont[s]||0,sel=s===LJ.uf;return`<g class="mp-uf mq${bucket(n)}${sel?' sel':''}" data-lj="uf" data-uf="${s}" role="button" tabindex="0" aria-pressed="${sel}" aria-label="${esc(u.n)}: ${plural(n,'loja','lojas')}"><title>${esc(u.n)} · ${plural(n,'loja','lojas')}</title><path d="${u.d}"/></g>`}).join('');
const camada2=todos.map(s=>{const u=BR.ufs[s],n=cont[s]||0;return`<text class="mp-s${bucket(n)>=3?' hi':''}" x="${u.x}" y="${u.y}">${s}</text>${n?`<g class="mp-bd"><circle cx="${u.x+11}" cy="${u.y-10}" r="8.5"/><text x="${u.x+11}" y="${u.y-10}">${n>99?'99+':n}</text></g>`:''}`}).join('');
return`<svg class="mp-svg" viewBox="0 0 ${BR.w} ${BR.h}" role="group" aria-label="Mapa do Brasil por estado. Use Tab e Enter para escolher um estado.">${camada1}<g class="mp-lb" aria-hidden="true">${camada2}</g></svg>`}

// [linhaLoja] linha original 921
function linhaLoja(l,pode){return`<li class="mp-row"><div class="mp-rb"><b>${esc(l.nome)}</b><span class="cap3">${esc([l.cidade,l.uf].filter(Boolean).join(' · '))}${l.codigo?' · cód. '+esc(l.codigo):''}</span>${l.observacao?`<span class="cap3">${esc(l.observacao)}</span>`:''}</div><span class="mp-sit s-${esc(l.situacao)}">${esc(sitNome(l.situacao))}</span>${pode?`<span class="mp-ac"><button type="button" class="fx-tool" data-lj="editar" data-id="${esc(l.id)}" aria-label="Editar ${esc(l.nome)}">${ic('edit')}</button><button type="button" class="fx-tool" data-lj="excluir" data-id="${esc(l.id)}" aria-label="Excluir ${esc(l.nome)}">${ic('trash')}</button></span>`:''}</li>`}

// [formLoja] linha original 922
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

// [painelLojas] linha original 936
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

// [GUIA] linha original 1016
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

// [GD] linha original 1050
const GD={q:''};

// [gdTexto] linha original 1051
const gdTexto=g=>(g.t+' '+g.r+' '+g.p.join(' ')+' '+g.d.join(' ')).replace(/<[^>]+>/g,' ').toLowerCase();

// [flxQuebra] linha original 1067
function flxQuebra(t,max){const pal=String(t||'').replace(/\s+/g,' ').trim().split(' '),ls=[];let l='';
for(const w of pal){if((l+' '+w).trim().length>max&&l){ls.push(l);l=w}else l=(l+' '+w).trim()}
if(l)ls.push(l);return ls.length?ls:['']}

// [flxCorta] linha original 1070
function flxCorta(t,n){t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1).trimEnd()+'…':t}

// [GV] linha original 1128
const GV={tq:'',form:null,linkEd:null,linkTxt:'',carregado:false,carregando:false};

// [gvPode] linha original 1130
const gvPode=()=>DEMO||podeEditar();

// [gvTempo] linha original 1134
function gvTempo(t){t=String(t==null?'':t).trim();if(/^\d+$/.test(t))return +t;const m=/^(?:(\d+):)?([0-5]?\d):([0-5]\d)$/.exec(t);return m?(+(m[1]||0))*3600+(+m[2])*60+(+m[3]):null}

// [gvProc] linha original 1135
function gvProc(t){t=(t||'').trim();if(!t)return'';const l=lt(t);if(l)return l.id;const n=J(t),todos=[...GX,...G],ex=todos.filter(p=>J(p.name)===n);if(ex.length===1)return ex[0].id;const pa=todos.filter(p=>J(p.name).includes(n));return pa.length===1?pa[0].id:null}

// [gvCapsLer] linha original 1137
function gvCapsLer(txt,id){const out=[],erros=[];String(txt||'').split(/\r?\n/).forEach((lin,i)=>{if(!lin.trim())return;const p=lin.split('|').map(s=>s.trim()),s=gvTempo(p[0]);
if(s==null){erros.push(`linha ${i+1}: horário inválido (use 0:00 ou 1:02:03)`);return}
if(!p[1]){erros.push(`linha ${i+1}: falta o título`);return}
const pr=gvProc(p[3]);if(pr===null){erros.push(`linha ${i+1}: procedimento "${p[3]}" não encontrado ou ambíguo`);return}
out.push({id:`${id}-${out.length+1}`,startSeconds:s,title:p[1].slice(0,140),summary:(p[2]||'').slice(0,400),...(pr?{procedureId:pr}:{})})});
out.sort((a,b)=>a.startSeconds-b.startSeconds);out.forEach((c,i)=>c.id=`${id}-${i+1}`);return{out,erros}}

// [carregarGV] linha original 1153
async function carregarGV(){if(GV.carregando)return;GV.carregando=true;await new Promise(r=>setTimeout(r,0));
try{let linhas=[];if(DEMO){linhas=(JSON.parse(localStorage.getItem(GV_KEY)||'null')||{l:[]}).l}
else{if(!SB||!AUTH.user){GV.carregando=false;return}const r=await SB.from('gravacoes').select('*').order('criado_em');if(r.error)throw r.error;linhas=r.data}
gvAplicar(linhas);GV.carregado=true}catch(e){toast('Não foi possível carregar as gravações cadastradas: '+(e.message||e));GV.carregado=true}
GV.carregando=false;render()}

// [gvTrLinhas] linha original 1180
function gvTrLinhas(r){return String(r.transcript||'').split('\n').map(l=>{const m=/^\[([^\]]+)\]\s*(.*)$/.exec(l);return m?{t:gvTempo(m[1]),x:m[2]}:null}).filter(Boolean)}

// [gvTrPainel] linha original 1181
function gvTrPainel(r){if(!r.transcript)return'';const ls=gvTrLinhas(r),q=J(GV.tq||'').trim();const hits=q.length>=2?ls.filter(l=>J(l.x).includes(q)):[];
const hl=x=>{if(q.length<2)return esc(x);const i=J(x).indexOf(q);return i<0?esc(x):esc(x.slice(0,i))+'<mark>'+esc(x.slice(i,i+q.length))+'</mark>'+esc(x.slice(i+q.length))};
const lista=hits.slice(0,60).map(l=>`<li><span class="mono3">${Z(l.t)}</span><span>${hl(l.x)}</span>${r.url?`<a class="lnk4" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Abrir o vídeo (vá até ${Z(l.t)})</a>`:''}</li>`).join('');
return`<details class="gv-trp" ${GV.tq?'open':''}><summary>Transcrição · ${ls.length} falas</summary><div class="gv-trq"><input id="gv-tq" class="ia-in" type="search" placeholder="Pesquisar na transcrição (ex.: ID CTF)" value="${esc(GV.tq||'')}" aria-label="Pesquisar na transcrição"></div>${q.length>=2?`<p class="cap3" role="status">${hits.length} ${hits.length===1?'trecho':'trechos'}${hits.length>60?' (mostrando 60)':''}</p>${lista?`<ul class="gv-trl">${lista}</ul>`:''}`:`<div class="gv-trf">${ls.slice(0,400).map(l=>`<p><span class="mono3">${Z(l.t)}</span> ${esc(l.x)}</p>`).join('')}${ls.length>400?'<p class="cap3">Mostrando as primeiras 400 falas. Use a pesquisa para achar o resto.</p>':''}</div>`}</details>`}

// [gvPodeExcluir] linha original 1212
const gvPodeExcluir=r=>!r.team||DEMO||AUTH.papel==='admin'||(AUTH.user&&r.donoId===AUTH.user.id);

// [gvSisSel] linha original 1213
function gvSisSel(f){const livres=at.filter(s=>!f.sis.includes(s.id));
return`<div class="g6"><label class="ia-lbl" for="gv-sisadd">Sistemas que aparecem</label><select id="gv-sisadd" class="sel4 gv-sel"><option value="">${livres.length?'Escolher um sistema…':'Todos os sistemas já foram escolhidos'}</option>${livres.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select><div class="ms-chips gv-schips">${f.sis.length?f.sis.map(id=>{const s=at.find(x=>x.id===id),n=s?s.name:id;return`<span class="ms-chip"><span>${esc(n)}</span><button type="button" data-gv-sisrm="${esc(id)}" aria-label="Remover ${esc(n)}">×</button></span>`}).join(''):'<span class="cap3">Nenhum sistema escolhido</span>'}</div><span class="cap3">A lista traz todos os sistemas cadastrados, inclusive os que forem incluídos depois.</span></div>`}

// [GV_PH] linha original 1215
const GV_PH='Preenchido pela IA após a análise';

// [gvAutoIn] linha original 1216
const gvAutoIn=(id,rot,val)=>`<div class="g3"><label class="ia-lbl" for="${id}">${rot}</label><input id="${id}" class="ia-in gv-auto" disabled value="${esc(val)}" placeholder="Automático"></div>`;

// [gvCapsPrev] linha original 1217
function gvCapsPrev(f){const {out}=gvCapsLer(f.caps,'x');
return`<div><span class="ia-lbl">Capítulos</span>${out.length?`<ol class="gv-cpv">${out.map(c=>`<li><span class="mono3">${Z(c.startSeconds)}</span><span><b>${esc(c.title)}</b>${c.summary?`<small>${esc(c.summary)}</small>`:''}${c.procedureId?`<small class="gv-cpp">Procedimento: ${esc(bt(c.procedureId))}</small>`:''}</span></li>`).join('')}</ol>`:`<p class="cap3 gv-vazio">${GV_PH}.</p>`}</div>`}

// [gvFormHtml] linha original 1219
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

// [gvAcoes] linha original 1234
function gvAcoes(){return gvPode()?`<button type="button" class="btn3 pri sm" data-gv="nova">${ic('plus')}Adicionar gravação</button>`:''}

// [gvAssistir] linha original 1235
function gvAssistir(e){return e.url?`<a class="gv-ass" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer" aria-label="Assistir no SharePoint: ${esc(e.title)}">${ic('play')}<span>Assistir</span></a>`:''}

// [gvCap] linha original 1236
function gvCap(r,c){return r.url?`<a class="lnk4 gv-capa" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${ic('play')}Abrir o vídeo (vá até ${Z(c.startSeconds)})</a>`:''}

// [gvPlayer] linha original 1237
function gvPlayer(r,t0,cur){return gvPlayer0(r,t0,cur)+gvTrPainel(r)}

// [gvPlayer0] linha original 1238
function gvPlayer0(r,t0,cur){const pode=gvPode(),base=`<b>Posição ${Z(t0)}${cur?` · ${esc(cur.title)}`:''}</b>`;
const avisoPend=r.pendente?`<p class="gv-av">Esta gravação ainda não foi mapeada: não tem capítulos nem procedimentos ligados.</p>`:'';
const editar=pode?`<span class="gv-ed"><button type="button" class="btn3 sm" data-gv="editar" data-id="${esc(r.id)}">${ic('edit')}Editar</button>${gvPodeExcluir(r)?`<button type="button" class="btn3 sm" data-gv="excluir" data-id="${esc(r.id)}">${ic('trash')}Excluir</button>`:''}</span>`:'';
if(GV.linkEd===r.id)return`<form class="gv-pl gv-lk" data-gv-link="${esc(r.id)}"><label class="ia-lbl" for="gv-lk">Link do vídeo no SharePoint</label><input id="gv-lk" class="ia-in" type="url" value="${esc(GV.linkTxt)}" placeholder="https://istechbr-my.sharepoint.com/…" autocomplete="off"><span class="fx-acts"><button type="submit" class="btn3 pri sm">Salvar link</button><button type="button" class="btn3 sm" data-gv="cancel-link">Cancelar</button></span></form>`;
if(r.url)return`<div class="gv-pl"><a class="btn3 pri" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${ic('play')}Assistir no SharePoint</a><div class="gv-tx">${base}<p>Abre o vídeo em outra aba. Se ele abrir do início, vá até o minuto indicado. É preciso ter acesso à pasta no SharePoint.</p>${avisoPend}</div>${pode?`<span class="gv-ed"><button type="button" class="btn3 sm" data-gv="editlink" data-id="${esc(r.id)}">${ic('link')}Trocar link</button></span>`:''}${editar}</div>`;
return`<div class="gv-pl sem"><span class="pl-ic">${ic('play')}</span><div class="gv-tx">${base}<p>Esta gravação ainda não tem link do vídeo.${pode?'':' Peça a quem edita o Caderno para cadastrar.'}</p>${avisoPend}</div>${pode?`<button type="button" class="btn3 pri sm" data-gv="editlink" data-id="${esc(r.id)}">${ic('link')}Cadastrar link do vídeo</button>`:''}${editar}</div>`}

// [gqSalva] linha original 1305
let gqSalva='';

// [GQ] linha original 1306
const GQ={chave:gqSalva,lembrar:!!gqSalva,modelo:'openai/gpt-oss-120b',ciente:false,rodando:false,msg:'',abort:null};

// [GQ_MODELOS] linha original 1307
const GQ_MODELOS=[['openai/gpt-oss-120b','GPT-OSS 120B (melhor qualidade)'],['openai/gpt-oss-20b','GPT-OSS 20B (mais rápido, qualidade menor)']];

// [gvIaPainel] linha original 1309
function gvIaPainel(){return`<details class="gv-ia" ${GQ.rodando||GQ.msg||!(GV.form&&GV.form.caps.trim())?'open':''}><summary>Mapear com IA (teste com Groq)</summary><div class="gv-iab">
<p class="cap3">A transcrição, já com os falantes anonimizados e os dados ocultados, é enviada ao serviço externo Groq. A chave que você digitar fica só neste navegador: some ao recarregar a página, a menos que você marque "Lembrar a chave". Ela nunca vai para o site nem para o banco. Para o primeiro teste, use uma transcrição sem dados reais.</p>
<div class="mp-2"><div><label class="ia-lbl" for="gq-k">Chave da API do Groq</label><input id="gq-k" class="ia-in" type="password" autocomplete="off" spellcheck="false" value="${esc(GQ.chave)}" placeholder="gsk_…"></div><div><label class="ia-lbl" for="gq-m">Modelo</label><select id="gq-m" class="sel4">${GQ_MODELOS.map(([k,n])=>`<option value="${k}" ${GQ.modelo===k?'selected':''}>${esc(n)}</option>`).join('')}</select></div></div>
<label class="gv-ok"><input type="checkbox" id="gq-l" ${GQ.lembrar?'checked':''}> Lembrar a chave neste navegador (só use em computador seu)</label>
<label class="gv-ok"><input type="checkbox" id="gq-c" ${GQ.ciente?'checked':''}> Entendo que o texto da transcrição será enviado ao Groq.</label>
<div class="fx-acts"><button type="button" class="btn3 pri sm" data-gq="rodar" ${GQ.rodando?'disabled':''}>Mapear com IA</button>${GQ.rodando?'<button type="button" class="btn3 sm" data-gq="cancelar">Parar</button>':''}</div>
${GQ.msg?`<p class="cap3" role="status">${esc(GQ.msg)}</p>`:''}
<p class="cap3">Ao fim da análise, os capítulos, a duração, a descrição e a origem são preenchidos sozinhos. Confira o resultado antes de salvar: a IA pode errar o título ou o procedimento.</p></div></details>`}

// [LG] linha original 1376
const LG={carregando:false,erro:'',info:'',email:''};

// [lgSimbolo] linha original 1378
const lgSimbolo='<svg class="lg-sim" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="lgA" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2226C0"/><stop offset=".35" stop-color="#0054EC"/><stop offset=".85" stop-color="#00FAFB"/></linearGradient><linearGradient id="lgM" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#960A9C"/><stop offset=".4" stop-color="#FD11A4"/><stop offset=".85" stop-color="#FD5665"/></linearGradient></defs><path d="M16 60L50 28L84 60" fill="none" stroke="url(#lgA)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 86L50 54L84 86" fill="none" stroke="url(#lgM)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// [rdKpis] linha original 1433
const rdKpis=it=>`<div class="rd-kpis">${it.map(x=>`<div class="rd-kpi"><span class="rd-ki ${x.c||'v'}">${ic(x.i)}</span><div class="rd-kt"><small>${esc(x.t)}</small><b>${esc(String(x.n))}</b>${x.s?`<em>${esc(x.s)}</em>`:''}</div></div>`).join('')}</div>`;

// [rdProcsTodos] linha original 1441
const rdProcsTodos=()=>[...G,...(typeof GX!=='undefined'?GX:[])];

// [rdPassos] linha original 1442
const rdPassos=ps=>{const c={CONFIRMADO:0,INFERIDO:0,PENDENTE:0};ps.forEach(p=>p.steps.forEach(s=>{if(c[s.validation]!=null)c[s.validation]++}));return c};

// [rdKpisGrav] linha original 1445
function rdKpisGrav(){const n=X.length,leg=X.filter(e=>e.hasTranscript).length,caps=X.reduce((a,e)=>a+((e.chapters||[]).length),0),dur=X.reduce((a,e)=>a+(e.durationSeconds||0),0);
const h=Math.floor(dur/3600),m=Math.round(dur%3600/60);
return rdKpis([{i:'play',t:'Gravações',n:n,s:dur?`${h}h${String(m).padStart(2,'0')} de conteúdo`:'',c:'v'},{i:'check',t:'Com legenda',n:leg,s:n?`${Math.round(leg/n*100)}% do total`:'',c:'g'},{i:'list',t:'Capítulos mapeados',n:caps,s:'com horário e procedimento',c:'b'},{i:'tpl',t:'Procedimentos',n:G.length,s:'gerados pelas gravações',c:'m'}])}

// [rdKpisDem] linha original 1450
function rdKpisDem(todos){const conc=todos.filter(c=>c.concluida).length,ab=todos.length-conc,atr=todos.filter(atrasado).length;
return rdKpis([{i:'task',t:'Demandas',n:todos.length,s:'neste quadro',c:'v'},{i:'check',t:'Concluídas',n:conc,s:todos.length?`${Math.round(conc/todos.length*100)}% do total`:'',c:'g'},{i:'clock',t:'Em aberto',n:ab,s:'ainda sem conclusão',c:'b'},{i:'flag',t:'Atrasadas',n:atr,s:'prazo vencido',c:atr?'r':'o'}])}

// [rdBarras] linha original 1453
function rdBarras(it){const m=Math.max(1,...it.map(x=>x.n));return`<ul class="rd-bars">${it.map(x=>`<li><span class="rd-bn" title="${esc(x.t)}">${esc(x.t)}</span><span class="rd-bt"><i style="width:${Math.max(3,Math.round(x.n/m*100))}%"></i></span><b>${x.n}</b></li>`).join('')}</ul>`}

// [rdAgo] linha original 1454
function rdAgo(ts){const m=Math.max(0,Math.round((Date.now()-ts)/60000));return m<1?'agora':m<60?`há ${m} min`:m<1440?`há ${Math.round(m/60)} h`:`há ${Math.round(m/1440)} d`}

// [rdCor] linha original 1484
const rdCor=id=>{let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))%6;return h};

// [rdQ] linha original 1485
function rdQ(q,over){const p=new URLSearchParams(q.toString());Object.entries(over).forEach(([k,v])=>{if(v==null||v==='')p.delete(k);else p.set(k,String(v))});return'#/caderno?'+p.toString()}

// [rdPaginas] linha original 1486
function rdPaginas(q,chave,pag,total,por){const n=Math.max(1,Math.ceil(total/por));if(n<=1)return'';
const link=(i,t,cl='',dis=false)=>dis?`<span class="pg2-b dis ${cl}">${t}</span>`:`<a class="pg2-b ${cl}" href="${rdQ(q,{[chave]:i===1?null:i})}">${t}</a>`;
const nums=[];for(let i=1;i<=n;i++){if(i===1||i===n||Math.abs(i-pag)<=1)nums.push(i);else if(nums[nums.length-1]!=='…')nums.push('…')}
return`<nav class="pg2" aria-label="Páginas">${link(pag-1,'← Anterior','ant',pag<=1)}${nums.map(i=>i==='…'?'<span class="pg2-e">…</span>':link(i,i,i===pag?'on':'')).join('')}${link(pag+1,'Próxima →','prox',pag>=n)}</nav>`}

// [PC_POR] linha original 1497
const PC_POR=12;

// [procFiltra] linha original 1498
function procFiltra(lista,f,q,terms,ehTime){const recIds=ST.rec.map(r=>r.id);const vista=f.vista;
return lista.filter(p=>{if(vista==='favoritos'&&!isFav(p.id))return false;if(vista==='recentes'&&!recIds.includes(p.id))return false;if(vista==='time'&&!ehTime)return false;
if(f.system&&p.system!==f.system&&!(typeof svIds==='function'&&svIds(f.system,'procedimento').includes(p.id)))return false;if(f.categoria&&(p.category||p.categoria||'')!==f.categoria)return false;if(f.validation&&overall(p)!==f.validation)return false;
if(!ehTime){if(f.flow&&p.flow!==f.flow)return false;if(f.recording&&K(p)!==f.recording)return false}else if(f.flow||f.recording)return false;
if(!terms.length)return true;const h=J([W(p.system).name,p.name,p.objective,p.category??'',p.subcategory??'',...(p.keywords||[]),...(p.path||[]),...p.steps.flatMap(s=>[s.title,s.body??'',s.value??''])].join(' '));return terms.every(t=>h.includes(t))})}

// [procCard2] linha original 1503
function procCard2(p,ehTime){const n=p.steps.length,d=ehTime?0:doneCount(p),r=ehTime?0:resumeIdx(p),fav=isFav(p.id);
const v=overall(p),cl={CONFIRMADO:'ok',INFERIDO:'warn',PENDENTE:'bad'}[v]||'';
const chip=ehTime?stChip(p.status):badge(v);
const fonte=ehTime?(p.codigo||'do time'):(p.recording&&Ae[K(p)]?Ae[K(p)]:'');
return`<li class="pc2 ${ehTime?'time':cl}"><button type="button" class="pc2-m" ${dn({p:p.id,passo:String(d&&d<n?r+1:1)})}><span class="pc2-t"><span class="pc2-sys sc${rdCor(p.system)}">${esc(W(p.system).name)}</span><span class="pc2-st">${chip}</span></span><span class="pc2-n">${esc(p.name)}</span><span class="pc2-o">${esc(p.objective||'')}</span>${d?`<span class="mini-prog"><span class="track"><span class="fill" style="display:block;width:${d/n*100}%"></span></span>${d===n?'Concluído':`${d} de ${n} passos`}</span>`:''}<span class="pc2-f"><span>${ic('list')}${n} passo${n===1?'':'s'}</span>${fonte?`<span>${ic('play')}${esc(fonte)}</span>`:''}<span class="pc2-go" aria-hidden="true">${ic('arrow')}</span></span></button><button type="button" class="star-btn" data-act="fav" data-id="${esc(p.id)}" aria-pressed="${fav}" aria-label="${fav?'Remover dos favoritos':'Adicionar aos favoritos'}: ${esc(p.name)}" title="${fav?'Remover dos favoritos':'Favoritar'}">${fav?'★':'☆'}</button></li>`}

// [IMP] linha original 1559
const IMP={cli:'',mar:'',eta:'',ris:'',mon:'',sit:'abertas',q:'',agr:false,sel:null,ord:''};

// [IMP_COR] linha original 1560
const IMP_COR={planejamento:'#8B7DFF',aprovacao:'#5B8CFF',obras:'#B15CFF',equipamentos:'#2FB4FF',pre_inauguracao:'#16C5C0',pos_inauguracao:'#12B981'};

// [PEND_CAT] linha original 1561
const PEND_CAT=[['documentacao','Documentação'],['montadora','Montadora'],['obras','Obras'],['equipamentos','Equipamentos'],['licencas','Licenças'],['outros','Outros']];

// [pendCatNome] linha original 1562
const pendCatNome=k=>(PEND_CAT.find(x=>x[0]===k)||[0,'Outros'])[1];

// [PD] linha original 1565
const PD={l:[],carregado:false,carregando:false};

// [carregarPD] linha original 1568
async function carregarPD(){if(PD.carregando)return;PD.carregando=true;await new Promise(r=>setTimeout(r,0));
try{if(DEMO){PD.l=(JSON.parse(localStorage.getItem(PD_KEY)||'null')||{l:[]}).l}
else{if(!SB||!AUTH.user){PD.carregando=false;return}const r=await SB.from('implantacao_pendencias').select('*').order('prazo',{ascending:true,nullsFirst:false});if(r.error)throw r.error;PD.l=r.data}
PD.carregado=true}catch(e){const m=String(e.message||e);toast(/relation|does not exist|schema cache/i.test(m)?'O banco ainda não tem a tabela de pendências. Aplique a migração 20261114120000_implantacoes.sql no Supabase.':'Não foi possível carregar as pendências: '+m);PD.carregado=true}
PD.carregando=false;render()}

// [pdDe] linha original 1576
const pdDe=l=>PD.l.filter(p=>p.loja_id===l.id);

// [pdAbertas] linha original 1577
const pdAbertas=l=>pdDe(l).filter(p=>!p.concluida);

// [pdVencida] linha original 1578
const pdVencida=p=>!p.concluida&&p.prazo&&p.prazo<hojeISO();

// [impBase] linha original 1581
const impBase=()=>LJ.l.filter(l=>l.etapa);

// [impDias] linha original 1582
const impDias=l=>{if(!l.inauguracao)return null;const a=new Date(l.inauguracao+'T00:00:00'),b=new Date(hojeISO()+'T00:00:00');return Math.round((a-b)/864e5)};

// [impAberta] linha original 1583
const impAberta=l=>l.situacao_impl!=='concluida';

// [impAntes] linha original 1584
const impAntes=['planejamento','aprovacao','obras','equipamentos'];

// [impAtencao] linha original 1585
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

// [impVis] linha original 1595
function impVis(){const t=IMP.q.trim().toLowerCase();
return impBase().filter(l=>(!IMP.cli||l.cliente===IMP.cli)&&(!IMP.mar||l.marca===IMP.mar)&&(!IMP.eta||l.etapa===IMP.eta)&&(!IMP.ris||l.risco===IMP.ris)&&(!IMP.mon||l.montadora===IMP.mon)
&&(IMP.sit==='abertas'?impAberta(l):IMP.sit==='todas'?true:l.situacao_impl===IMP.sit)&&(!t||[l.nome,l.cidade,l.marca,l.cliente,l.montadora,l.uf,ufNome(l.uf)].join(' ').toLowerCase().includes(t)))}

// [impDonut] linha original 1598
function impDonut(it,total){const R=52,C=2*Math.PI*R;let off=0;
const seg=it.filter(x=>x.n).map(x=>{const len=x.n/total*C,s=`<circle cx="70" cy="70" r="${R}" fill="none" stroke="${x.c}" stroke-width="16" stroke-dasharray="${Math.max(0,len-2).toFixed(2)} ${(C-Math.max(0,len-2)).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"/>`;off+=len;return s}).join('');
return`<svg class="imp-don" viewBox="0 0 140 140" role="img" aria-label="${total} lojas no total"><circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--muted)" stroke-width="16"/>${seg}<text x="70" y="68" text-anchor="middle" class="imp-dn">${total}</text><text x="70" y="86" text-anchor="middle" class="imp-dl">lojas</text></svg>`}

// [impBrasao] linha original 1601
const impBrasao=(m)=>m?`<span class="imp-br sc${rdCor(m)}" title="${esc(m)}">${esc(ini(m))}</span>`:'<span class="imp-br sem" title="Sem marca">–</span>';

// [impEt] linha original 1602
const impEt=k=>k?`<span class="imp-et et-${k}">${esc(etapaNome(k))}</span>`:'';

// [impRk] linha original 1603
const impRk=k=>k?`<span class="imp-rk rk-${k}">${ic('flag')}${esc(riscoNome(k))}</span>`:'<span class="cap3">—</span>';

// [impSi] linha original 1604
const impSi=k=>`<span class="imp-si si-${esc(k||'aberto')}">${esc(impSitNome(k||'aberto'))}</span>`;

// [impLinha] linha original 1605
function impLinha(l,pode){const sel=IMP.sel===l.id,ab=pdAbertas(l),venc=ab.filter(pdVencida).length;
return`<tr class="imp-r ${sel?'on':''}" data-imp="sel" data-id="${esc(l.id)}"><td><button type="button" class="imp-rd" data-imp="sel" data-id="${esc(l.id)}" aria-pressed="${sel}" aria-label="Selecionar ${esc(l.nome)}: mostra o estado no mapa e as pendências"></button></td><td><b>${esc(l.nome)}</b>${l.escalada?' <span class="imp-tag bad">Escalada</span>':''}${l.codigo?`<small class="cap3"> cód. ${esc(l.codigo)}</small>`:''}</td><td>${esc(l.cliente||'—')}</td><td><span class="imp-m">${impBrasao(l.marca)}${esc(l.marca||'—')}</span></td><td>${esc([l.cidade,l.uf].filter(Boolean).join('/'))}</td><td>${impEt(l.etapa)}</td><td>${l.inauguracao?`<span class="imp-dt">${ic('cal')}${esc(Fe(l.inauguracao))}</span>`:'<span class="cap3">—</span>'}</td><td>${impRk(l.risco)}</td><td>${esc(l.montadora||'—')}</td><td>${impSi(l.situacao_impl)}</td><td class="imp-n ${venc?'late':''}" title="${venc?venc+' vencida(s)':''}">${ab.length}</td><td class="imp-ac">${pode?`<button type="button" class="fx-tool" data-lj="editar" data-id="${esc(l.id)}" aria-label="Editar ${esc(l.nome)}">${ic('edit')}</button>`:''}</td></tr>`}

// [impPendencias] linha original 1609
function impPendencias(l,pode){const todas=pdDe(l).sort((a,b)=>Number(a.concluida)-Number(b.concluida)||String(a.prazo||'9').localeCompare(String(b.prazo||'9')));
const itens=todas.map(p=>`<li class="pd-i ${p.concluida?'ok':''} ${pdVencida(p)?'late':''}"><label class="pd-ck"><input type="checkbox" data-pd="toggle" data-id="${esc(p.id)}" ${p.concluida?'checked':''} ${pode?'':'disabled'} aria-label="Marcar como concluída: ${esc(p.titulo)}"></label><span class="pd-t"><b>${esc(p.titulo)}</b><span class="pd-m"><span class="imp-et">${esc(pendCatNome(p.categoria))}</span>${p.critica?'<span class="imp-tag bad">Crítica</span>':''}${p.pos_inauguracao?'<span class="imp-tag info">Pós-inauguração</span>':''}${p.prazo?`<span class="imp-dt ${pdVencida(p)?'late':''}">${ic('cal')}${pdVencida(p)?'Vencida · ':''}${esc(Fe(p.prazo))}</span>`:'<span class="cap3">sem prazo</span>'}</span></span>${pode?`<button type="button" class="fx-tool" data-pd="del" data-id="${esc(p.id)}" aria-label="Excluir pendência ${esc(p.titulo)}">${ic('trash')}</button>`:''}</li>`).join('');
const form=pode?`<form class="pd-form" data-pd-form="nova" novalidate><div class="pd-f1"><label class="ia-lbl" for="pd-t">Nova pendência</label><input id="pd-t" class="ia-in" maxlength="160" placeholder="Ex.: Enviar alvará de funcionamento" autocomplete="off"></div><div><label class="ia-lbl" for="pd-c">Categoria</label><select id="pd-c" class="sel4">${PEND_CAT.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div><div><label class="ia-lbl" for="pd-p">Prazo</label><input id="pd-p" class="ia-in" type="date"></div><label class="gv-ok"><input type="checkbox" id="pd-k"> Crítica</label><label class="gv-ok"><input type="checkbox" id="pd-o"> Pós-inauguração</label><button type="submit" class="btn3 pri sm">${ic('plus')}Adicionar</button></form>`:'';
return`<section class="rd-box imp-pend" aria-label="Pendências da loja"><h2>${ic('flag')}Pendências · ${esc(l.nome)} <span class="cap3">(${todas.filter(p=>!p.concluida).length} em aberto)</span><a href="#" data-imp="sel" data-id="${esc(l.id)}" onclick="return false">Fechar</a></h2>${itens?`<ul class="pd-l">${itens}</ul>`:'<p class="cap3">Nenhuma pendência cadastrada para esta loja.</p>'}${form}</section>`}

// [sysDados] linha original 1700
function sysDados(){return at.map(e=>{const lp=svIds(e.id,'procedimento'),lg=svIds(e.id,'gravacao');
const ps=[...G,...GX].filter(p=>p.system===e.id||lp.includes(p.id)),regs=Dt.filter(d=>d.system===e.id),c=stepCount(ps),tt=c.CONFIRMADO+c.INFERIDO+c.PENDENTE;
const recs=[...new Set([...new Set(regs.map(r=>r.source))].map(src=>X.find(x=>x.source===src)).concat(lg.map(id=>X.find(x=>x.id===id))).filter(Boolean))];
let st,tx;if(!ps.length){st='none';tx=e.restricted?'Acesso restrito':'Sem tutorial'}else if(c.PENDENTE>0){st='bad';tx='A confirmar'}else if(c.INFERIDO>0){st='warn';tx='Em validação'}else{st='ok';tx='Validado'}
return{e,ps,regs,recs,c,tt,st,tx,rel:L.filter(r=>J(`${r.source} ${r.target}`).includes(J(e.name))),caps:F.filter(f=>f.system===e.id)}}).sort((a,b)=>b.ps.length-a.ps.length||a.e.name.localeCompare(b.e.name,'pt-BR'))}

// [sysValida] linha original 1705
function sysValida(x){if(!x.ps.length)return['none','—'];if(x.c.PENDENTE>0)return['bad',`${x.c.PENDENTE} a confirmar`];if(x.c.INFERIDO>0)return['warn','Em andamento'];return['ok','OK']}

// [sysCard] linha original 1706
function sysCard(x){const [vc,vt]=sysValida(x),n=x.ps.length,g=x.recs.length;
return`<a class="sy-card" href="${rdQ(new URLSearchParams('aba=sistemas'),{sis:x.e.id})}"><span class="sy-h"><span class="av4 sc${rdCor(x.e.id)}">${esc(ini(x.e.name))}</span><span class="sy-t"><b>${esc(x.e.name)}</b><small>${esc(flxCorta(x.e.purpose||'',74))}</small></span><span class="sy-st ${x.st}"><i></i>${esc(x.tx)}</span></span>
<ul class="sy-r"><li><span>${ic('list')}Procedimentos</span><b class="sy-pill">${n?`${n} procedimento${n>1?'s':''}`:'—'}</b></li><li><span>${ic('play')}Gravações</span><b class="sy-pill">${g?`${g} ${g===1?'gravação':'gravações'}`:'—'}</b></li><li><span>${ic('check')}Validação</span><b class="sy-v ${vc}">${esc(vt)}</b></li></ul><span class="sy-go">Abrir sistema ${ic('arrow')}</span></a>`}

// [sysGrade] linha original 1709
function sysGrade(q){const todos=sysDados(),sq=J(q.get('sq')||'').trim(),stut=['com','sem'].includes(q.get('tut'))?q.get('tut'):'';
const lista=todos.filter(x=>(!sq||J(x.e.name+' '+(x.e.purpose||'')+' '+(x.e.host||'')).includes(sq))&&(!stut||(stut==='com')===(x.ps.length>0)));
const comP=todos.filter(x=>x.ps.length).length,comG=todos.filter(x=>x.recs.length).length,ok=todos.filter(x=>x.st==='ok').length;
return hd4('Ecossistema','Sistemas','Visão geral dos sistemas e do quanto já se sabe de cada um. Clique em um sistema para ver os fluxogramas.',syPode()?`<button type="button" class="btn3 pri big" data-sy="novo">${ic('plus')}Novo sistema</button>`:'')+
rdKpis([{i:'sys',t:'Total de sistemas',n:todos.length,s:'aparecem nas gravações',c:'v'},{i:'list',t:'Com procedimentos',n:comP,s:`${todos.length-comP} sem tutorial`,c:'b'},{i:'play',t:'Com gravações',n:comG,s:'como fonte',c:'g'},{i:'check',t:'Validados',n:ok,s:'todos os passos confirmados',c:'m'}])+
`<div class="sx2-filt"><div class="sx2-q"><label class="label" for="sx-q">Buscar</label>${search('sx-q','Buscar sistema, sigla ou descrição…',q.get('sq')||'')}</div><div><label class="label" for="sx-tut">Procedimentos</label><select id="sx-tut" class="field mt-1"><option value="">Todos</option><option value="com" ${stut==='com'?'selected':''}>Com procedimentos</option><option value="sem" ${stut==='sem'?'selected':''}>Sem procedimentos</option></select></div></div>
${lista.length?`<div class="sy-grid">${lista.map(sysCard).join('')}</div>`:'<p class="empty4">Nenhum sistema encontrado.</p>'}
<p class="sy-dica">${ic('flag')}Clique em um sistema para ver os fluxogramas. O status vem da validação dos passos: validado, em validação ou a confirmar.</p>`}

// [sysFluxos] linha original 1719
function sysFluxos(x,base){const pode=syPode(),cf=svFluxosDe(x.e.id),subs=new Set(cf.map(f=>f.substitui).filter(Boolean)),autos=x.ps.filter(p=>!subs.has(p.id));
const novo=pode?`<button type="button" class="btn3 pri sm" data-cf="novo" data-id="${esc(x.e.id)}">${ic('plus')}Novo fluxograma</button>`:'';
if(!autos.length&&!cf.length)return`<section class="rd-box sy-fl"><h2>${ic('sys')}Fluxogramas do sistema<span class="fl-all">${novo}</span></h2><p class="empty4">${x.e.restricted?'Este sistema não tem tutorial por segurança. Mesmo assim, dá para desenhar um fluxograma.':'Ainda não há processo ligado nem fluxograma neste sistema. Ligue processos ao sistema (Editar) ou crie um fluxograma.'}</p></section>`;
return`<section class="rd-box sy-fl"><h2>${ic('sys')}Fluxogramas do sistema<span class="fl-all">${novo}<button type="button" class="btn3 sm" data-flx="abrir">Abrir todos</button><button type="button" class="btn3 sm" data-flx="fechar">Recolher</button></span></h2>
<div class="fl-lista">${cf.map(f=>svFluxoCard(f,pode)).join('')}${autos.map(p=>svFluxoAuto(p,x,base,pode)).join('')}</div></section>`}

// [sysResumo] linha original 1725
function sysResumo(desc,c){const tt=c.CONFIRMADO+c.INFERIDO+c.PENDENTE,pl=(n,u,p)=>`${n} ${n===1?u:p}`;
return`<h2>${ic('help')}Resumo do sistema</h2><p class="sy-p">${esc(desc||'Sem descrição cadastrada.')}</p><div class="sy-vb">${stackBar(c,'')}<p class="cap3">${pl(c.CONFIRMADO,'confirmado','confirmados')} · ${pl(c.INFERIDO,'inferido','inferidos')} · ${c.PENDENTE} a confirmar</p>${tt?'':'<p class="cap3">Ainda sem passos: ligue processos ao sistema para ver a validação.</p>'}</div>`}

// [sysDetalhe] linha original 1727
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

// [SY] linha original 1749
const SY={l:[],carregado:false,carregando:false,form:null};

// [SY_CAT] linha original 1750
const SY_CAT=at.map(x=>JSON.parse(JSON.stringify(x)));

// [syPode] linha original 1751
const syPode=()=>DEMO||podeEditar();

// [syDono] linha original 1752
const syDono=s=>DEMO||AUTH.papel==='admin'||(AUTH.user&&s.donoId===AUTH.user.id);

// [syNoCatalogo] linha original 1753
const syNoCatalogo=id=>SY_CAT.some(x=>x.id===id);

// [carregarSY] linha original 1760
async function carregarSY(){if(SY.carregando)return;SY.carregando=true;await new Promise(r=>setTimeout(r,0));
try{let linhas=[];if(DEMO){linhas=(JSON.parse(localStorage.getItem(SY_KEY)||'null')||{l:[]}).l}
else{if(!SB||!AUTH.user){SY.carregando=false;return}const r=await SB.from('sistemas').select('*').order('criado_em');if(r.error)throw r.error;linhas=r.data}
SY.l=linhas;syAplicar(linhas);SY.carregado=true;carregarSV()}
catch(e){const m=String(e.message||e);toast(/relation|does not exist|schema cache/i.test(m)?'O banco ainda não tem a tabela de sistemas. Aplique a migração 20261115120000 no Supabase.':'Não foi possível carregar os sistemas: '+m);SY.carregado=true}
SY.carregando=false;render()}

// [syPrevia] linha original 1774
function syPrevia(f){const nat=f.id?[...G,...GX].filter(p=>p.system===f.id):[],lig=[...G,...GX].filter(p=>(f.procs||[]).includes(p.id)),ps=[...new Set([...nat,...lig])];
return`<section class="rd-box sy-prev" id="sy-prev" aria-live="polite"><span class="sy-prev-t">Prévia: como fica o Resumo do sistema</span>${sysResumo(f.descricao,stepCount(ps))}</section>`}

// [syForm] linha original 1776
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

// [SV] linha original 1815
const SV={v:[],f:[],val:[],vVer:new Set(),carregado:false,carregando:false,ed:null,ms:{proc:{open:false,q:''},grav:{open:false,q:''}}};

// [SV_ROT] linha original 1817
const SV_ROT=[['hoje','Como funciona hoje'],['deveria','Como deveria funcionar'],['outro','Outro']];

// [svRotNome] linha original 1818
const svRotNome=k=>(SV_ROT.find(x=>x[0]===k)||[0,'Outro'])[1];

// [svIds] linha original 1819
const svIds=(sid,tipo)=>SV.v.filter(v=>v.sistema_id===sid&&v.tipo===tipo).map(v=>v.ref_id);

// [svFluxosDe] linha original 1820
const svFluxosDe=sid=>SV.f.filter(f=>f.sistema_id===sid);

// [svPodeApagarFluxo] linha original 1821
const svPodeApagarFluxo=f=>DEMO||AUTH.papel==='admin'||(AUTH.user&&f.criado_por===AUTH.user.id);

// [svMsel] linha original 1861
function svMsel(tipo,rotulo,itens,sel,dica){const st=SV.ms[tipo],q=J(st.q||'').trim();
const ativos=sel.map(id=>itens.find(i=>i.id===id)).filter(Boolean);
const lista=itens.filter(i=>!q||J(i.t+' '+i.s).includes(q));
return`<div class="ms" data-ms="${tipo}"><span class="ia-lbl">${rotulo}</span>${dica?`<p class="cap3">${dica}</p>`:''}
<div class="ms-chips">${ativos.length?ativos.map(i=>`<span class="ms-chip" title="${esc(i.s)}"><span>${esc(i.t)}</span><button type="button" data-ms-rm="${tipo}" data-id="${esc(i.id)}" aria-label="Remover ${esc(i.t)}">×</button></span>`).join(''):'<span class="cap3">Nenhum selecionado</span>'}</div>
<button type="button" class="btn3 sm ms-btn" data-ms-toggle="${tipo}" aria-expanded="${st.open}">${st.open?'Fechar a lista':'Escolher da lista'} · ${sel.length} selecionado${sel.length===1?'':'s'}</button>
${st.open?`<div class="ms-pn"><input id="ms-q-${tipo}" class="ia-in" type="search" placeholder="Buscar pelo nome…" value="${esc(st.q)}" aria-label="Buscar na lista" autocomplete="off"><ul class="ms-l" data-ms-l="${tipo}">${lista.length?lista.map(i=>`<li><label><input type="checkbox" data-ms-ck="${tipo}" data-id="${esc(i.id)}" ${sel.includes(i.id)?'checked':''}><span><b>${esc(i.t)}</b><small>${esc(i.s)}</small></span></label></li>`).join(''):'<li class="cap3">Nada encontrado.</li>'}</ul></div>`:''}</div>`}

// [svItensProc] linha original 1868
const svItensProc=()=>[...G,...GX].map(p=>({id:p.id,t:p.name,s:`${W(p.system).name} · ${p.steps.length} passo${p.steps.length===1?'':'s'}${p.ia?' · do time':''}`}));

// [svItensGrav] linha original 1869
const svItensGrav=()=>X.map(r=>({id:r.id,t:r.title,s:`${r.source} · ${Fe(r.date)}`}));

// [svPodeApagarVal] linha original 1878
const svPodeApagarVal=v=>DEMO||AUTH.papel==='admin'||(AUTH.user&&v.criado_por===AUTH.user.id);

// [svValidacoesHtml] linha original 1886
function svValidacoesHtml(x,gaps){const e=x.e,pode=syPode(),todas=SV.val.filter(v=>v.sistema_id===e.id),ab=todas.filter(v=>!v.resolvida),rs=todas.filter(v=>v.resolvida);
const total=ab.length+gaps.length,ver=SV.vVer.has(e.id),gp=ver?gaps:gaps.slice(0,4);
const li=v=>`<li class="sv-i ${v.resolvida?'ok':''}"><label class="pd-ck"><input type="checkbox" data-sv-val="toggle" data-id="${esc(v.id)}" ${v.resolvida?'checked':''} ${pode?'':'disabled'} aria-label="${v.resolvida?'Reabrir':'Marcar como resolvida'}: ${esc(v.texto)}"></label><span class="sv-t"><b>${esc(v.texto)}</b><small>${v.responsavel?`Responsável: ${esc(v.responsavel)} · `:''}validação do sistema</small></span>${pode&&svPodeApagarVal(v)?`<button type="button" class="fx-tool" data-sv-val="del" data-id="${esc(v.id)}" aria-label="Excluir a validação ${esc(v.texto)}">${ic('trash')}</button>`:''}</li>`;
const form=pode?`<form class="sv-form" data-sv-val-form="${esc(e.id)}" novalidate><input id="sv-vt" class="ia-in" maxlength="300" placeholder="Nova validação: o que falta confirmar neste sistema?" aria-label="Nova validação do sistema" autocomplete="off"><input id="sv-vr" class="ia-in" maxlength="80" placeholder="Responsável (opcional)" aria-label="Responsável" autocomplete="off"><button type="submit" class="btn3 pri sm">${ic('plus')}Adicionar</button></form>`:'';
return`<section class="rd-box sv-box"><h2>${ic('flag')}Validações em aberto<b class="sy-n">${total}</b></h2>
${ab.length||gp.length?`<ul class="sy-ab sv-l">${ab.map(li).join('')}${gp.map(({g,p})=>`<li><i></i><span>${esc(g)}<small>${esc(p.name)}</small></span></li>`).join('')}</ul>`:'<p class="cap3">Nenhuma validação em aberto cadastrada.</p>'}
${gaps.length>4?`<button type="button" class="btn3 sm" data-sv-val="ver" data-id="${esc(e.id)}">${ver?'Mostrar menos':`Ver todas as dos processos (${gaps.length})`}</button>`:''}
${rs.length?`<details class="sv-res"><summary>${rs.length} resolvida${rs.length===1?'':'s'}</summary><ul class="sy-ab sv-l">${rs.map(li).join('')}</ul></details>`:''}${form}</section>`}

// [CF_TIPOS] linha original 1908
const CF_TIPOS=[['etapa','Etapa'],['botao','Botão'],['decisao','Decisão'],['notificacao','Notificação']];

// [CF_TIPOS_SEL] linha original 1909
const CF_TIPOS_SEL=[...CF_TIPOS,['fim','Fim']];

// [CF_COR_TIPO] linha original 1910
const CF_COR_TIPO={etapa:'#2F6BFF',botao:'#0891B2',decisao:'#8B2FD6',notificacao:'#E8590C',inicio:'#2F6BFF',fim:'#E11D8A'};

// [CF_VAL_COR] linha original 1911
const CF_VAL_COR={CONFIRMADO:'#12B981',INFERIDO:'#F59E0B',PENDENTE:'#F43F5E'};

// [CF_DESTAQUES] linha original 1912
const CF_DESTAQUES=['#2F6BFF','#12B981','#0891B2','#8B5CF6','#D946EF','#F43F5E','#F59E0B','#475569'];

// [CF] linha original 1914
const CF={edit:null,sel:null,ligar:null,hist:[],amb:false,estado:'',orig:null,novo:false,sujo:false};

// [svNorm] linha original 1918
function svNorm(f){f.locais=Array.isArray(f.locais)?f.locais:[];f.nos=Array.isArray(f.nos)?f.nos:[];
const hex=c=>/^#[0-9a-fA-F]{6}$/.test(c||'');f.locais.forEach(l=>{if(!l.id)l.id='l'+uid().slice(0,5);if(!hex(l.cor))l.cor='#64748B';l.nome=String(l.nome||'')});
f.nos.forEach((n,i)=>{if(!n.id)n.id='n'+(i+1);if(!['etapa','botao','decisao','notificacao','inicio','fim'].includes(n.tipo))n.tipo='etapa';if(!CF_VAL_COR[n.val])delete n.val;if(n.onde==null)n.onde='';n.destaque=hex(n.destaque)?n.destaque:''});
if(!Array.isArray(f.arestas)||(!f.arestas.length&&f.nos.length>1)){f.arestas=f.nos.slice(1).map((n,i)=>({de:f.nos[i].id,para:n.id,rot:''}))}
f.direcao=f.direcao==='h'?'h':'v';return f}

// [cfTam] linha original 1926
function cfTam(n){return n.tipo==='decisao'?{w:210,h:96}:n.tipo==='inicio'?{w:130,h:44}:{w:190,h:56}}

// [cfLayout] linha original 1927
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

// [cfNoSvg] linha original 1946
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

// [cfArestaSvg] linha original 1958
function cfArestaSvg(e,i,L,f,ed,sel){const a=L.pos[e.de],b=L.pos[e.para];if(!a||!b)return'';const v=L.v,back=L.back.has(e.de+'>'+e.para);let d,lx,ly;
if(back){const xr=v?Math.max(a.x+a.w,b.x+b.w)+46:0,yb=v?0:Math.max(a.y+a.h,b.y+b.h)+46;
if(v){d=`M${a.x+a.w} ${a.y+a.h/2} H${xr} V${b.y+b.h/2} H${b.x+b.w}`;lx=xr;ly=(a.y+b.y+b.h)/2}else{d=`M${a.x+a.w/2} ${a.y+a.h} V${yb} H${b.x+b.w/2} V${b.y+b.h}`;lx=(a.x+b.x+b.w)/2;ly=yb}}
else if(v){const x1=a.x+a.w/2,y1=a.y+a.h,x2=b.x+b.w/2,y2=b.y,ym=y1+Math.max(14,(y2-y1)/2);d=x1===x2?`M${x1} ${y1} V${y2}`:`M${x1} ${y1} V${ym} H${x2} V${y2}`;lx=(x1+x2)/2;ly=x1===x2?(y1+y2)/2:ym}
else{const x1=a.x+a.w,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2,xm=x1+Math.max(14,(x2-x1)/2);d=y1===y2?`M${x1} ${y1} H${x2}`:`M${x1} ${y1} H${xm} V${y2} H${x2}`;lx=y1===y2?(x1+x2)/2:xm;ly=(y1+y2)/2}
const rot=e.rot?`<g class="cf-rot"><rect x="${lx-22}" y="${ly-10}" width="44" height="20" rx="10"/><text x="${lx}" y="${ly}" dy=".35em" text-anchor="middle">${esc(e.rot)}</text></g>`:'';
return`<g class="cf-ed ${sel?'sel':''}" ${ed?`data-cfe="${i}" role="button" tabindex="0" aria-label="Seta${e.rot?' '+esc(e.rot):''}"`:''}><path d="${d}" class="cf-hit"/><path d="${d}" class="cf-ln" marker-end="url(#cf-seta)"/>${rot}</g>`}

// [cfSvg] linha original 1965
function cfSvg(f,ed){const L=cfLayout(f),sel=CF.sel;
if(!f.nos.length)return'<p class="empty4">Fluxograma vazio. Use "Adicionar" para criar a primeira caixa.</p>';
const arestas=L.es.map(e=>({e,i:f.arestas.indexOf(e)})).map(({e,i})=>cfArestaSvg(e,i,L,f,ed,ed&&sel&&sel.k==='e'&&sel.id===i)).join('');
const nos=f.nos.map(n=>L.pos[n.id]?cfNoSvg(n,L.pos[n.id],f,ed,ed&&sel&&sel.k==='n'&&sel.id===n.id):'').join('');
return`<div class="cf-cv ${ed?'ed':''}" data-cfcv><svg viewBox="0 0 ${Math.max(L.W,260)} ${Math.max(L.H,120)}" width="${Math.max(L.W,260)}" height="${Math.max(L.H,120)}" role="img" aria-label="Fluxograma ${esc(f.titulo)}"><defs><marker id="cf-seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>${arestas}${nos}</svg></div>`}

// [cfLegenda] linha original 1970
function cfLegenda(f){const temVal=f.nos.some(n=>n.val),usados=new Set(f.nos.map(n=>n.onde).filter(Boolean)),l=f.locais.filter(x=>usados.has(x.id));
return`<div class="cf-leg"><span class="cf-lg"><i style="background:linear-gradient(90deg,#2F6BFF,#0B9BE8)"></i>Início</span>${temVal?`<span class="cf-lt">Validação</span><span class="cf-lg"><b class="cf-pt" style="background:#12B981"></b>Confirmado</span><span class="cf-lg"><b class="cf-pt" style="background:#F59E0B"></b>Inferido</span><span class="cf-lg"><b class="cf-pt" style="background:#F43F5E"></b>A confirmar</span>`:''}${l.length?`<span class="cf-lt">Onde acontece</span>${l.map(x=>`<span class="cf-lg"><i style="background:${esc(x.cor)}"></i>${esc(x.nome)}</span>`).join('')}`:''}</div>`}

// [cfBarra] linha original 1974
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

// [svFluxoCard] linha original 1989
function svFluxoCard(f,pode){const ed=CF.edit===f.id&&pode,aberto=SV.abertos.has(f.id);
return`<details class="fl-flow cf-flow ${ed?'editando':''}" data-cf-card="${esc(f.id)}" ${aberto?'open':''}><summary><span class="sy-fh"><span class="cf-tag ${esc(f.rotulo)}">${esc(svRotNome(f.rotulo))}</span>${ed?`<input id="cf-ti" class="ia-in cf-ti" value="${esc(f.titulo)}" data-cft="titulo" maxlength="140" aria-label="Título do fluxograma" autocomplete="off"><select class="sel4 cf-ro" data-cft="rotulo" aria-label="Etiqueta">${SV_ROT.map(([k,n])=>`<option value="${k}" ${f.rotulo===k?'selected':''}>${n}</option>`).join('')}</select>`:`<span class="t"><b>${esc(f.titulo)}</b><small>${f.nos.length} caixa${f.nos.length===1?'':'s'} · fluxo criado no Caderno${f.substitui?' (substitui o gerado)':''}</small></span>`}${pode?`<span class="cf-acts">${ed?`<span class="cf-edit-on">Editando${CF.sujo?' · não salvo':''}</span>`:`<button type="button" class="btn3 sm" data-cf="editar" data-id="${esc(f.id)}">${ic('edit')}Editar aqui</button>`}${svPodeApagarFluxo(f)?(f.substitui?`<button type="button" class="btn3 sm" data-cf="apagar" data-id="${esc(f.id)}" title="Descarta a sua versão e volta ao fluxo gerado do procedimento">${ic('reset')}Voltar ao original</button>`:`<button type="button" class="fx-tool" data-cf="apagar" data-id="${esc(f.id)}" title="Excluir" aria-label="Excluir ${esc(f.titulo)}">${ic('trash')}</button>`):''}</span>`:''}${ed?'':`<span class="sy-ver">Ver fluxo ${ic('right')}</span>`}</span></summary><div class="fl-corpo">${ed?cfBarra(f):''}${cfLegenda(f)}${cfSvg(f,ed)}</div></details>`}

// [CF_ACAO_TIPO] linha original 2000
const CF_ACAO_TIPO={abrir:'botao',clicar:'botao',preencher:'etapa',selecionar:'etapa',observar:'etapa'};

// [cfDoProc] linha original 2001
function cfDoProc(p){const nos=[{id:'i0',t:'Início',tipo:'inicio',onde:'',destaque:''},...p.steps.map((s,i)=>({id:'s'+(i+1),t:s.title,tipo:CF_ACAO_TIPO[s.action]||'etapa',onde:'',destaque:'',val:s.validation||''})),{id:'fim',t:'Fim',tipo:'fim',onde:'',destaque:''}];
return svNorm({id:'auto-'+String(p.id).replace(/\W/g,'').slice(-8),titulo:p.name,rotulo:'proc',locais:[],nos,arestas:nos.slice(1).map((n,i)=>({de:nos[i].id,para:n.id,rot:''})),direcao:'v'})}

// [cfCorpoAuto] linha original 2003
function cfCorpoAuto(p,base){const f=cfDoProc(p);return`${p.objective?`<p class="fl-obj">${esc(p.objective)}</p>`:''}${cfLegenda(f)}${cfSvg(f,false)}${(p.gaps||[]).length?`<div class="fl-gaps"><b>O que ainda falta confirmar</b><ul>${p.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></div>`:''}<a class="lnk4" href="${pLink(p,base)}">Abrir o passo a passo completo</a>`}

// [svFluxoAuto] linha original 2004
function svFluxoAuto(p,x,base,pode){const id='auto:'+p.id,aberto=SV.abertos.has(id),d=doneCount(p),n=p.steps.length;
return`<details class="fl-flow cf-flow cf-auto" data-cf-card="${esc(id)}" data-cf-proc="${esc(p.id)}" data-cf-base="${esc(base)}" ${aberto?'open':''}><summary><span class="sy-fh"><span class="cf-tag proc">Procedimento</span><span class="t"><b>${esc(p.name)}</b><small>${n} passos${d?` · ${d}/${n} feitos`:''}${p.system!==x.e.id?` · ligado de ${esc(W(p.system).name)}`:''}</small></span>${badge(overall(p))}${pode?`<span class="cf-acts"><button type="button" class="btn3 sm" data-cf="copia" data-id="${esc(p.id)}" data-sis="${esc(x.e.id)}">${ic('edit')}Editar aqui</button></span>`:''}<span class="sy-ver">Ver fluxo ${ic('right')}</span></span></summary><div class="fl-corpo" data-cf-corpo>${aberto?cfCorpoAuto(p,base):'<div class="cf-adiado"></div>'}</div></details>`}

// [PG] linha original 2091
const PG={aba:'upload',tr:'',arq:'',nfal:0,gid:'',cap:'',ini:'',fim:'',rodando:false,abort:null,res:null};

// [pgGravs] linha original 2093
const pgGravs=()=>X.filter(r=>r.transcript&&r.transcript.trim());

// [pgFonteNome] linha original 2094
function pgFonteNome(){if(PG.gid){const r=X.find(x=>x.id===PG.gid);return r?r.title:''}return PG.arq}

// [PG_SVG] linha original 2099
const PG_SVG=(d,n)=>`<svg viewBox="0 0 24 24" width="${n||22}" height="${n||22}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// [PG_UP] linha original 2100
const PG_UP='<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>';

// [PG_SPK] linha original 2101
const PG_SPK='<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>';

// [PG_PEN] linha original 2102
const PG_PEN='<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>';

// [PG_DOC] linha original 2103
const PG_DOC='<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>';

// [iaEntrada] linha original 2105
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

// [iaPrevia] linha original 2122
function iaPrevia(){const r=PG.res;if(!r)return iaEntrada();const sis=r.sistema==='outro'?'Outro sistema':(at.find(s=>s.id===r.sistema)||{}).name||r.sistema;
const pend=r.passos.filter(p=>p.validacao==='PENDENTE').length;
const lista=(a)=>a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="cap3">Nada informado.</p>';
return hd4('Novo procedimento','Revise o que a IA entendeu','Nada foi salvo ainda. Confira o nome, os passos e o que falta confirmar. Depois aprove para abrir o formulário preenchido.')+
`<div class="en-banner ok">${PG_SVG('<path d="M20 6L9 17l-5-5"/>',22)}<div><b>Análise concluída${pgFonteNome()?` · ${esc(pgFonteNome())}`:''}</b><span>${r.passos.length} passo${r.passos.length===1?'':'s'}${pend?`, ${pend} marcado${pend===1?'':'s'} como pendente${pend===1?'':'s'} por dúvida da IA`:''}. A IA pode errar: confira com quem executa o processo.</span></div></div>
<section class="en-card en-prev"><dl><div><dt>Nome do procedimento</dt><dd><b>${esc(r.nome)}</b></dd></div><div><dt>Sistema</dt><dd>${esc(sis)}${r.categoria?` · ${esc(r.categoria)}`:''}</dd></div><div class="w"><dt>Objetivo</dt><dd>${esc(r.objetivo)||'<span class="cap3">Nada informado.</span>'}</dd></div><div class="w"><dt>Antes de começar</dt><dd>${lista(r.pre_requisitos)}</dd></div></dl>
<h3>Passos</h3><ol class="en-passos">${r.passos.map((p,i)=>`<li class="en-st" data-i="${i}"><span class="ia-n">${i+1}</span><div><b>${esc(p.titulo)}</b> <span class="b3d mute">${esc(Ze[p.acao]||p.acao)}</span> <span class="b3d ${p.validacao==='PENDENTE'?'bad':'warn'}">${esc(Ge[p.validacao])}</span>${p.descricao?`<small>${esc(p.descricao)}</small>`:''}${p.valor?`<small>Valor: <code>${esc(p.valor)}</code></small>`:''}${p.observacao?`<small>Observação: ${esc(p.observacao)}</small>`:''}</div></li>`).join('')}</ol>
<h3>O que ainda falta confirmar</h3>${lista(r.lacunas)}
<div class="fx-acts en-acts"><button type="button" class="en-go" data-pg="aprovar">${PG_SVG('<path d="M20 6L9 17l-5-5"/>',18)}Aprovar e preencher o formulário</button><button type="button" class="btn3" data-pg="refazer">Refazer</button><button type="button" class="btn3" data-pg="descartar">Descartar</button></div></section>`}

// [AN] linha original 2197
const AN={max:20*1024*1024,bucket:'anexos-procedimentos',c:{},carregando:{},subindo:{},erro:{},ok:false,avisou:false};

// [AN_EXT] linha original 2198
const AN_EXT=['pdf','png','jpg','jpeg','webp','gif','doc','docx','xls','xlsx','ppt','pptx','txt','csv'];

// [anTam] linha original 2199
const anTam=n=>n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1).replace('.',',')+' MB';

// [anData] linha original 2200
const anData=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('pt-BR')};

// [anExt] linha original 2201
const anExt=n=>((String(n).match(/\.([A-Za-z0-9]+)$/)||[])[1]||'').toLowerCase();

// [anPode] linha original 2202
const anPode=()=>DEMO||podeEditar();

// [anPodeApagar] linha original 2203
const anPodeApagar=a=>DEMO||AUTH.papel==='admin'||!!(AUTH.user&&a.criado_por===AUTH.user.id);

// [anIcone] linha original 2211
const anIcone='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>';

// [anClip] linha original 2212
const anClip='<svg class="fz-i" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.4a1.7 1.7 0 0 1-2.4-2.4L15 7"/></svg>';

// [anInner] linha original 2214
function anInner(id){const l=AN.c[id],pode=anPode();
const lista=l===undefined?'<p class="cap3" role="status">Carregando anexos…</p>':l.length?`<ul class="an-list">${l.map(a=>`<li class="an-it"><span class="an-ext">${esc((anExt(a.nome)||'arq').slice(0,4))}</span><span class="an-nm"><b>${esc(a.nome)}</b><small>${anTam(a.tamanho||0)}${a.criado_em?' · '+anData(a.criado_em):''}</small></span><span class="an-ac"><button type="button" class="btn3 sm" data-an="abrir" data-id="${esc(a.id)}">Abrir</button><button type="button" class="btn3 sm" data-an="baixar" data-id="${esc(a.id)}">Baixar</button>${anPodeApagar(a)?`<button type="button" class="btn3 sm an-rm" data-an="apagar" data-id="${esc(a.id)}" aria-label="Excluir o anexo ${esc(a.nome)}">Excluir</button>`:''}</span></li>`).join('')}</ul>`:'<p class="cap3">Nenhum anexo neste procedimento.</p>';
const envio=!pode?'<p class="cap3">Seu perfil só consulta os anexos. Para enviar, peça acesso de editor.</p>':
`<label class="an-ck"><input type="checkbox" id="an-ok" ${AN.ok?'checked':''}><span>Confirmo que o arquivo <b>não tem dados pessoais</b> nem informações de clientes ou lojas que não possam ser vistas por todo o time.</span></label>
<label class="gv-drop an-drop ${AN.ok&&!AN.subindo[id]?'':'off'}" for="an-f" data-an-drop><span class="gv-dic">${anIcone}</span><span class="gv-dtx"><b>${AN.subindo[id]?'Enviando…':'Anexar arquivo'}</b><small>${AN.ok?'Clique aqui ou arraste (PDF, imagem, Word, Excel, PowerPoint ou texto, até 20 MB)':'Marque a confirmação acima para liberar o envio'}</small></span><input id="an-f" class="gv-fin" type="file" accept=".${AN_EXT.join(',.')}" ${AN.ok&&!AN.subindo[id]?'':'disabled'}></label>
${DEMO?'<p class="cap3">Modo demonstração: os anexos ficam só nesta sessão do navegador.</p>':''}`;
return`<h2>${anClip}Anexos e consultas</h2>${lista}${envio}`}

// [FZ] linha original 2264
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

// [fzS] linha original 2285
const fzS=(k,s=20,cl='')=>`<svg class="fz-i ${cl}" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FZ[k]}</svg>`;

// [fzV] linha original 2286
const fzV={CONFIRMADO:['ok','check'],INFERIDO:['warn','clock'],PENDENTE:['bad','bad']};

// [fzRot] linha original 2287
const fzRot={abrir:'Abrir',clicar:'Clicar em',selecionar:'Selecionar',preencher:'Preencher com',observar:'Observar'};

// [hmsTxt] linha original 2340
function hmsTxt(t){if(!Number.isFinite(t))return'';t=Math.max(0,Math.floor(t));const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return(h?h+':'+String(m).padStart(2,'0'):String(m))+':'+String(s).padStart(2,'0')}

// [vidCard] linha original 2343
function vidCard(r){const rec=X.find(x=>x.id===r.gravacao_id),caps=(rec&&rec.chapters)||[];
return`<div class="ia-vid"><h3>Vídeo de origem</h3>${X.length?`<div class="ia-row"><label class="ia-lbl">Gravação (o botão de demonstração abre o vídeo no minuto indicado)<select class="sel4" data-ia-f="gravacao_id"><option value="">Sem vídeo</option>${X.map(x=>`<option value="${esc(x.id)}" ${x.id===r.gravacao_id?'selected':''}>${esc(x.title)}${x.date?' · '+esc(Fe(x.date)):''}</option>`).join('')}</select></label>${r.gravacao_id?`<label class="ia-lbl">Procedimento começa no minuto<input class="ia-in mono" data-ia-vt="inicio" value="${esc(hmsTxt(r.video_inicio))}" placeholder="Ex.: 12:30"></label>`:''}</div>
${caps.length?`<label class="ia-lbl">Ou escolha um capítulo da gravação<select class="sel4" data-ia-vt="cap"><option value="">Escolher capítulo…</option>${caps.map(c=>`<option value="${c.startSeconds}">${esc(hmsTxt(c.startSeconds))} · ${esc(c.title)}</option>`).join('')}</select></label>`:''}`:'<p class="cap3">Nenhuma gravação cadastrada ainda. Cadastre em Gravações e volte aqui.</p>'}</div>`}

// [VL] linha original 2357
const VL={m:{},ok:false,carregando:false,busy:false,com:{},demo:'po-val-demo'};

// [vlPode] linha original 2358
const vlPode=()=>DEMO||podeRevisar();

// [vlChave] linha original 2359
const vlChave=(id,i)=>id+'|'+i;

// [vlData] linha original 2360
const vlData=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('pt-BR')};

// [vlCard] linha original 2392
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

// [app] linha original 2427
const app=document.getElementById('app');

