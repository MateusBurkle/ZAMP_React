// REFERÊNCIA: trechos copiados do protótipo para a tela 06-gravacoes. Não roda sozinho.

// linha 125 do protótipo
function tabGravacoes(q){const r=nrec(q.get('gravacao')),t0=Math.max(0,Number(q.get('t')||0)||0);
if(!r)return`<div class="space-y-4"><p class="max-w-3xl text-sm text-muted-foreground">Gravações das reuniões que originaram o Caderno. Cada uma abre no próprio ProjectOps, em acesso privado e temporário; capítulos e procedimentos levam ao minuto exato.</p><ul class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">${X.map(e=>`<li class="flex min-w-0 flex-col rounded-md border p-4"><div class="flex items-center gap-2 text-xs text-muted-foreground">${e.source} · ${Fe(e.date)} · ${Z(e.durationSeconds)}</div><h3 class="mt-1 text-base font-medium">${esc(e.title)}</h3><p class="mt-1 text-sm text-muted-foreground">${esc(e.description)}</p><p class="mt-2 text-xs text-muted-foreground">${e.chapters.length} capítulos · ${G.filter(p=>K(p)===e.id||chaptersOf(p.id).some(c=>c.recording===e.id)).length} procedimentos · ${e.hasTranscript?'com legenda':'sem legenda'}</p><p class="mt-1 mb-3 text-xs text-muted-foreground">${e.systems.map(s=>esc(W(s).name)).join(' · ')}</p><button class="btn btn-sm mt-auto self-start" ${dn({aba:'gravacoes',gravacao:e.id,t:null})}>Abrir gravação</button></li>`).join('')}</ul></div>`;
const cur=[...r.chapters].filter(c=>c.startSeconds<=t0).pop();
return`<div class="space-y-4"><div><button class="btn btn-ghost btn-sm -ml-2 mb-1" ${dn({gravacao:null,t:null})}>${IC.back}Todas as gravações</button><h2 class="text-lg font-semibold">${esc(r.title)}</h2><p class="text-sm text-muted-foreground">${r.source} · ${Fe(r.date)} · ${Z(r.durationSeconds)}</p></div>
<div class="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"><div class="space-y-2"><div role="note" class="flex aspect-video items-center justify-center rounded-md border border-dashed bg-muted/40 p-6 text-center text-sm text-muted-foreground"><div><p class="font-medium text-foreground">Player da gravação</p><p class="mt-1">As gravações ficam em armazenamento privado (ADR-0039) e não fazem parte deste protótipo. Posição pedida: <span class="font-mono">${Z(t0)}</span>.</p></div></div><p class="text-xs text-muted-foreground">${esc(r.provenance)}</p></div>
<div><h3 class="mb-2 text-base font-medium">Capítulos</h3><ol class="space-y-1">${r.chapters.map(c=>`<li class="rounded-md border p-2 text-sm ${cur&&cur.id===c.id?'border-primary':''}"><div class="flex items-start gap-2"><button class="btn btn-link font-mono text-xs" ${dn({t:String(c.startSeconds)})}>${Z(c.startSeconds)}</button><div class="min-w-0"><p class="font-medium">${esc(c.title)}</p><p class="text-xs text-muted-foreground">${esc(c.summary)}</p>${c.procedureId?`<button class="btn btn-link text-xs" ${dn({aba:'procedimentos',gravacao:null,t:null,p:c.procedureId,passo:'1'})}>Abrir procedimento: ${esc(bt(c.procedureId))}</button>`:''}</div></div></li>`).join('')}</ol></div></div></div>`}

// linha 442 do protótipo
function chapterRuler(r,t0,link){const D=r.durationSeconds;const cs=r.chapters;return`<div class="ru4" role="list" aria-label="Capítulos ao longo da gravação">${cs.map((c,i)=>{const end=i<cs.length-1?cs[i+1].startSeconds:D;const on=t0>=c.startSeconds&&t0<end;return`<a role="listitem" href="${link(c)}" class="${on?'on':''}${c.procedureId?' has':''}" style="flex:${Math.max(1,end-c.startSeconds)}" title="${Z(c.startSeconds)} · ${esc(c.title)}"><span class="sr3">${Z(c.startSeconds)} ${esc(c.title)}</span></a>`}).join('')}</div>`}

// linha 443 do protótipo
function tabGravacoes4(q){const r=nrec(q.get('gravacao')),t0=Math.max(0,Number(q.get('t')||0)||0);
if(!r)return hd4('Fontes','Gravações','As reuniões que originaram o Caderno. Cada capítulo leva ao minuto exato e ao procedimento correspondente.',gvAcoes())+rdKpisGrav()+`<ul class="gv4">${X.map(e=>{const np=G.filter(p=>K(p)===e.id||chaptersOf(p.id).some(c=>c.recording===e.id)).length;return`<li><a href="#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(e.id)}"><span class="gv-th">${ic('play')}<i>${Z(e.durationSeconds)}</i><b>${esc(e.source)}</b></span><span class="gv-b"><span class="lbl3">${Fe(e.date)} · ${e.hasTranscript?'com legenda':'sem legenda'}</span><b class="gv-t">${esc(e.title)}</b><span class="gv-d">${esc(e.description)}</span>${chapterRuler(e,-1,c=>`#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(e.id)}&t=${c.startSeconds}`).replace(/<a /g,'<span ').replace(/<\/a>/g,'</span>').replace(/href="[^"]*"/g,'')}<span class="gv-s"><span>${e.chapters.length} capítulos</span><span>${np} procedimentos</span><span>${e.systems.length} sistemas</span></span></span></a>${gvAssistir(e)}</li>`}).join('')}</ul>`;
const cs=r.chapters,cur=[...cs].filter(c=>c.startSeconds<=t0).pop(),base=`#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(r.id)}`;
return`<a class="bk4" href="#/caderno?aba=gravacoes">${ic('back')}Todas as gravações</a>`+hd4(`${esc(r.source)} · ${Fe(r.date)} · ${r.durationSeconds?Z(r.durationSeconds):'duração não informada'}`,esc(r.title),esc(r.description))+
`<div class="gd4"><div class="gd-main">${gvPlayer(r,t0,cur)}
<div class="ru4-wrap"><div class="ru4-h"><span class="lbl3">Capítulos ao longo da gravação</span><span class="cap3">em azul: capítulos ligados a um procedimento</span></div>${chapterRuler(r,t0,c=>`${base}&t=${c.startSeconds}`)}<div class="ru4-ax"><span>0:00</span><span>${Z(r.durationSeconds/2)}</span><span>${Z(r.durationSeconds)}</span></div></div>
<p class="cap3">${esc(r.provenance)}</p><div class="chips4">${r.systems.map(s=>`<a class="chip3" href="#/caderno?aba=sistemas&sis=${encodeURIComponent(s)}">${esc(W(s).name)}</a>`).join('')}</div></div>
<ol class="ch4" aria-label="Capítulos">${cs.map(c=>`<li class="${cur&&cur.id===c.id?'on':''}"><a class="ch-t mono3" href="${base}&t=${c.startSeconds}">${Z(c.startSeconds)}</a><div><b>${esc(c.title)}</b><p>${esc(c.summary)}</p>${gvCap(r,c)}${c.procedureId&&lt(c.procedureId)?`<a class="lnk4" href="${base}&t=${c.startSeconds}&p=${encodeURIComponent(c.procedureId)}&passo=1">${ic('arrow')}${esc(bt(c.procedureId))}</a>`:''}</div></li>`).join('')}</ol></div>`}

// linha 1125 do protótipo
const GV_BASE='https://istechbr-my.sharepoint.com/personal/thaize_lemos_faiston_com/Documents/C%C3%89LULA%20ZAMP/GRAVA%C3%87%C3%95ES%20TREINAMENTO/';

// linha 1126 do protótipo
const GV_ARQ=n=>GV_BASE+encodeURIComponent(n);

// linha 1128 do protótipo
const GV_FIXOS={
'celula-zamp-2026-11-03':GV_ARQ('ALINHAMENTO CÉLULA ZAMP-20261103_165602-Gravação de Reunião.mp4'),
'treinamento-zamp-2026-11-04':GV_ARQ('TREINAMENTO - CÉLULA ZAMP-20261104_140432-Gravação de Reunião.mp4')};

// linha 1131 do protótipo
X.forEach(r=>{if(GV_FIXOS[r.id])r.url=GV_FIXOS[r.id]});

// linha 1133 do protótipo
if(!X.some(r=>r.id==='bk-e-fogo-2026-11-05'))X.push({id:'bk-e-fogo-2026-11-05',source:'F-09',title:'Treinamento BK é Fogo',date:'2026-11-05',durationSeconds:0,description:'Treinamento do BK é Fogo. Ainda não foi mapeado: sem capítulos e sem procedimentos ligados.',systems:[],provenance:'Gravação de reunião de 05/11/2026 (arquivo de 167 MB no SharePoint). Ainda não foi assistida para o mapeamento: duração, capítulos e sistemas pendentes.',hasTranscript:false,chapters:[],pendente:true,url:GV_ARQ('TREINAMENTO BK É FOGO-20261105_174535-Gravação de Reunião.mp4')});

// linha 1135 do protótipo
const GV_CAT=X.map(r=>JSON.parse(JSON.stringify(r)));

// linha 1136 do protótipo
I3.link='<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>';

// linha 1137 do protótipo
const GV={tq:'',form:null,linkEd:null,linkTxt:'',carregado:false,carregando:false};

// linha 1138 do protótipo
const GV_KEY='po-gravacoes-demo';

// linha 1139 do protótipo
const gvPode=()=>DEMO||podeEditar();

// linha 1140 do protótipo
const gvUrlOk=u=>/^https:\/\/[^\s]+$/i.test(u||'');

// linha 1141 do protótipo
const gvEquipe=r=>!!r.team;

// linha 1143 do protótipo
function gvTempo(t){t=String(t==null?'':t).trim();if(/^\d+$/.test(t))return +t;const m=/^(?:(\d+):)?([0-5]?\d):([0-5]\d)$/.exec(t);return m?(+(m[1]||0))*3600+(+m[2])*60+(+m[3]):null}

// linha 1144 do protótipo
function gvProc(t){t=(t||'').trim();if(!t)return'';const l=lt(t);if(l)return l.id;const n=J(t),todos=[...GX,...G],ex=todos.filter(p=>J(p.name)===n);if(ex.length===1)return ex[0].id;const pa=todos.filter(p=>J(p.name).includes(n));return pa.length===1?pa[0].id:null}

// linha 1145 do protótipo
function gvCapsTexto(cs){return(cs||[]).map(c=>[Z(c.startSeconds),String(c.title).replace(/\|/g,'/'),String(c.summary||'').replace(/\|/g,'/'),c.procedureId?String(bt(c.procedureId)).replace(/\|/g,'/'):''].join(' | ')).join('\n')}

// linha 1146 do protótipo
function gvCapsLer(txt,id){const out=[],erros=[];String(txt||'').split(/\r?\n/).forEach((lin,i)=>{if(!lin.trim())return;const p=lin.split('|').map(s=>s.trim()),s=gvTempo(p[0]);
if(s==null){erros.push(`linha ${i+1}: horário inválido (use 0:00 ou 1:02:03)`);return}
if(!p[1]){erros.push(`linha ${i+1}: falta o título`);return}
const pr=gvProc(p[3]);if(pr===null){erros.push(`linha ${i+1}: procedimento "${p[3]}" não encontrado ou ambíguo`);return}
out.push({id:`${id}-${out.length+1}`,startSeconds:s,title:p[1].slice(0,140),summary:(p[2]||'').slice(0,400),...(pr?{procedureId:pr}:{})})});
out.sort((a,b)=>a.startSeconds-b.startSeconds);out.forEach((c,i)=>c.id=`${id}-${i+1}`);return{out,erros}}

// linha 1153 do protótipo
const gvDeLinha=l=>({id:l.id,source:l.fonte,title:l.titulo,date:l.data,durationSeconds:l.duracao_segundos||0,description:l.descricao||'',systems:l.sistemas||[],provenance:l.procedencia||'',hasTranscript:!!l.tem_legenda,chapters:l.capitulos||[],url:l.url||'',team:true,donoId:l.criado_por||null,transcript:l.transcricao||''});

// linha 1154 do protótipo
const gvParaLinha=r=>({id:r.id,so_link:false,fonte:r.source,titulo:r.title,data:r.date,duracao_segundos:Math.round(r.durationSeconds||0),descricao:r.description,sistemas:r.systems,procedencia:r.provenance,tem_legenda:!!r.hasTranscript,transcricao:r.transcript||'',url:r.url||'',capitulos:r.chapters});

// linha 1155 do protótipo
function gvAplicar(linhas){
/* reconstrói a lista: catálogo original (sem as ocultas, com as edições) + gravações do time */
const ocultas=new Set(linhas.filter(l=>l.oculta).map(l=>l.id));
X.splice(0,X.length);GV_CAT.forEach(o=>{if(!ocultas.has(o.id))X.push(JSON.parse(JSON.stringify(o)))});
linhas.forEach(l=>{if(l.oculta)return;const cat=X.find(x=>x.id===l.id&&!x.team);
if(cat){if(l.so_link){if(l.url)cat.url=l.url}else{Object.assign(cat,gvDeLinha(l),{team:false,editado:true});delete cat.pendente;delete cat.donoId}}
else if(!X.some(x=>x.id===l.id))X.push(gvDeLinha(l))})}

// linha 1162 do protótipo
async function carregarGV(){if(GV.carregando)return;GV.carregando=true;await new Promise(r=>setTimeout(r,0));
try{let linhas=[];if(DEMO){linhas=(JSON.parse(localStorage.getItem(GV_KEY)||'null')||{l:[]}).l}
else{if(!SB||!AUTH.user){GV.carregando=false;return}const r=await SB.from('gravacoes').select('*').order('criado_em');if(r.error)throw r.error;linhas=r.data}
gvAplicar(linhas);GV.carregado=true}catch(e){toast('Não foi possível carregar as gravações cadastradas: '+(e.message||e));GV.carregado=true}
GV.carregando=false;render()}

// linha 1167 do protótipo
function gvDemoLinhas(){try{return(JSON.parse(localStorage.getItem(GV_KEY)||'null')||{l:[]}).l}catch(e){return[]}}

// linha 1168 do protótipo
function gvDemoSalvar(l){try{localStorage.setItem(GV_KEY,JSON.stringify({l}))}catch(e){}}

// linha 1169 do protótipo
async function gvGravar(linha){if(DEMO){const l=gvDemoLinhas().filter(x=>x.id!==linha.id);l.push({...linha,criado_por:null});gvDemoSalvar(l);return true}
try{const r=await SB.from('gravacoes').upsert(linha,{onConflict:'id'});if(r.error)throw r.error;return true}catch(e){toast('Não foi possível salvar: '+(e.message||e));GV.carregado=false;carregarGV();return false}}

// linha 1171 do protótipo
async function gvApagar(id){if(DEMO){gvDemoSalvar(gvDemoLinhas().filter(x=>x.id!==id));return true}
try{const r=await SB.from('gravacoes').delete().eq('id',id);if(r.error)throw r.error;return true}catch(e){toast('Não foi possível excluir: '+(e.message||e));GV.carregado=false;carregarGV();return false}}

// linha 1174 do protótipo
const GV_TR_MAX=400000;

// linha 1175 do protótipo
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

// linha 1189 do protótipo
function gvTrLinhas(r){return String(r.transcript||'').split('\n').map(l=>{const m=/^\[([^\]]+)\]\s*(.*)$/.exec(l);return m?{t:gvTempo(m[1]),x:m[2]}:null}).filter(Boolean)}

// linha 1190 do protótipo
function gvTrPainel(r){if(!r.transcript)return'';const ls=gvTrLinhas(r),q=J(GV.tq||'').trim();const hits=q.length>=2?ls.filter(l=>J(l.x).includes(q)):[];
const hl=x=>{if(q.length<2)return esc(x);const i=J(x).indexOf(q);return i<0?esc(x):esc(x.slice(0,i))+'<mark>'+esc(x.slice(i,i+q.length))+'</mark>'+esc(x.slice(i+q.length))};
const lista=hits.slice(0,60).map(l=>`<li><span class="mono3">${Z(l.t)}</span><span>${hl(l.x)}</span>${r.url?`<a class="lnk4" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Abrir o vídeo (vá até ${Z(l.t)})</a>`:''}</li>`).join('');
return`<details class="gv-trp" ${GV.tq?'open':''}><summary>Transcrição · ${ls.length} falas</summary><div class="gv-trq"><input id="gv-tq" class="ia-in" type="search" placeholder="Pesquisar na transcrição (ex.: ID CTF)" value="${esc(GV.tq||'')}" aria-label="Pesquisar na transcrição"></div>${q.length>=2?`<p class="cap3" role="status">${hits.length} ${hits.length===1?'trecho':'trechos'}${hits.length>60?' (mostrando 60)':''}</p>${lista?`<ul class="gv-trl">${lista}</ul>`:''}`:`<div class="gv-trf">${ls.slice(0,400).map(l=>`<p><span class="mono3">${Z(l.t)}</span> ${esc(l.x)}</p>`).join('')}${ls.length>400?'<p class="cap3">Mostrando as primeiras 400 falas. Use a pesquisa para achar o resto.</p>':''}</div>`}</details>`}

// linha 1194 do protótipo
function gvBlocos(){const f=GV.form;if(!f)return;if(f.caps.trim()){toast('Os capítulos já têm texto. Apague-os para eu sugerir os horários.');return}
const ti=f.tr.trim()?gvTrNorm(f.tr):null;if(!ti||!ti.falas){toast('Cole ou escolha a transcrição antes.');return}
const ls=gvTrLinhas({transcript:ti.texto});const bloco=600,mx=ls[ls.length-1].t;const out=[];
for(let s=0,n=1;s<=mx;s+=bloco,n++){const ini=ls.find(l=>l.t>=s&&l.t<s+bloco);if(!ini)continue;out.push(`${Z(s)} | Trecho ${n} | ${ini.x.replace(/^Falante \d+:\s*/,'').split(' ').slice(0,14).join(' ')}…`)}
f.caps=out.join('\n');render();toast('Horários sugeridos a cada 10 minutos. Troque os títulos e resumos por texto seu.')}

// linha 1200 do protótipo
const gvProxFonte=()=>'F-'+String(Math.max(5,...X.map(r=>parseInt(String(r.source).replace(/\D/g,''),10)||0))+1).padStart(2,'0');

// linha 1201 do protótipo
function gvNovoForm(){return{id:null,titulo:'',data:new Date().toISOString().slice(0,10),fonte:gvProxFonte(),dur:'',url:'',desc:'',prov:'',leg:false,sis:[],caps:'',tr:'',arq:'',nfal:0}}

// linha 1202 do protótipo
function gvFormDe(r){return{id:r.id,titulo:r.title,data:r.date,fonte:r.source,dur:r.durationSeconds?Z(r.durationSeconds):'',url:r.url||'',desc:r.description||'',prov:r.provenance||'',leg:!!r.hasTranscript,sis:[...r.systems],caps:gvCapsTexto(r.chapters),tr:r.transcript||'',arq:'',nfal:gvTrLinhas(r).length}}

// linha 1203 do protótipo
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

// linha 1216 do protótipo
async function gvSalvarLink(id,url){url=(url||'').trim();if(url&&!gvUrlOk(url)){toast('O link do vídeo deve começar com https://');return false}
const r=X.find(x=>x.id===id);if(!r)return false;r.url=url;GV.linkEd=null;render();
const ok=r.team?await gvGravar(gvParaLinha(r)):await gvGravar({id,so_link:true,url});if(ok)toast(url?'Link do vídeo salvo':'Link removido');return ok}

// linha 1219 do protótipo
async function gvExcluir(id){const i=X.findIndex(x=>x.id===id);if(i<0)return;const r=X[i];X.splice(i,1);go({aba:'gravacoes'});render();
if(r.team)await gvApagar(id);else await gvGravar({...gvParaLinha(r),oculta:true});toast('Gravação excluída')}

// linha 1221 do protótipo
const gvPodeExcluir=r=>!r.team||DEMO||AUTH.papel==='admin'||(AUTH.user&&r.donoId===AUTH.user.id);

// linha 1222 do protótipo
function gvSisSel(f){const livres=at.filter(s=>!f.sis.includes(s.id));
return`<div class="g6"><label class="ia-lbl" for="gv-sisadd">Sistemas que aparecem</label><select id="gv-sisadd" class="sel4 gv-sel"><option value="">${livres.length?'Escolher um sistema…':'Todos os sistemas já foram escolhidos'}</option>${livres.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select><div class="ms-chips gv-schips">${f.sis.length?f.sis.map(id=>{const s=at.find(x=>x.id===id),n=s?s.name:id;return`<span class="ms-chip"><span>${esc(n)}</span><button type="button" data-gv-sisrm="${esc(id)}" aria-label="Remover ${esc(n)}">×</button></span>`}).join(''):'<span class="cap3">Nenhum sistema escolhido</span>'}</div><span class="cap3">A lista traz todos os sistemas cadastrados, inclusive os que forem incluídos depois.</span></div>`}

// linha 1224 do protótipo
const GV_PH='Preenchido pela IA após a análise';

// linha 1225 do protótipo
const gvAutoIn=(id,rot,val)=>`<div class="g3"><label class="ia-lbl" for="${id}">${rot}</label><input id="${id}" class="ia-in gv-auto" disabled value="${esc(val)}" placeholder="Automático"></div>`;

// linha 1226 do protótipo
function gvCapsPrev(f){const {out}=gvCapsLer(f.caps,'x');
return`<div><span class="ia-lbl">Capítulos</span>${out.length?`<ol class="gv-cpv">${out.map(c=>`<li><span class="mono3">${Z(c.startSeconds)}</span><span><b>${esc(c.title)}</b>${c.summary?`<small>${esc(c.summary)}</small>`:''}${c.procedureId?`<small class="gv-cpp">Procedimento: ${esc(bt(c.procedureId))}</small>`:''}</span></li>`).join('')}</ol>`:`<p class="cap3 gv-vazio">${GV_PH}.</p>`}</div>`}

// linha 1228 do protótipo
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

// linha 1243 do protótipo
function gvAcoes(){return gvPode()?`<button type="button" class="btn3 pri sm" data-gv="nova">${ic('plus')}Adicionar gravação</button>`:''}

// linha 1244 do protótipo
function gvAssistir(e){return e.url?`<a class="gv-ass" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer" aria-label="Assistir no SharePoint: ${esc(e.title)}">${ic('play')}<span>Assistir</span></a>`:''}

// linha 1245 do protótipo
function gvCap(r,c){return r.url?`<a class="lnk4 gv-capa" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${ic('play')}Abrir o vídeo (vá até ${Z(c.startSeconds)})</a>`:''}

// linha 1246 do protótipo
function gvPlayer(r,t0,cur){return gvPlayer0(r,t0,cur)+gvTrPainel(r)}

// linha 1247 do protótipo
function gvPlayer0(r,t0,cur){const pode=gvPode(),base=`<b>Posição ${Z(t0)}${cur?` · ${esc(cur.title)}`:''}</b>`;
const avisoPend=r.pendente?`<p class="gv-av">Esta gravação ainda não foi mapeada: não tem capítulos nem procedimentos ligados.</p>`:'';
const editar=pode?`<span class="gv-ed"><button type="button" class="btn3 sm" data-gv="editar" data-id="${esc(r.id)}">${ic('edit')}Editar</button>${gvPodeExcluir(r)?`<button type="button" class="btn3 sm" data-gv="excluir" data-id="${esc(r.id)}">${ic('trash')}Excluir</button>`:''}</span>`:'';
if(GV.linkEd===r.id)return`<form class="gv-pl gv-lk" data-gv-link="${esc(r.id)}"><label class="ia-lbl" for="gv-lk">Link do vídeo no SharePoint</label><input id="gv-lk" class="ia-in" type="url" value="${esc(GV.linkTxt)}" placeholder="https://istechbr-my.sharepoint.com/…" autocomplete="off"><span class="fx-acts"><button type="submit" class="btn3 pri sm">Salvar link</button><button type="button" class="btn3 sm" data-gv="cancel-link">Cancelar</button></span></form>`;
if(r.url)return`<div class="gv-pl"><a class="btn3 pri" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${ic('play')}Assistir no SharePoint</a><div class="gv-tx">${base}<p>Abre o vídeo em outra aba. Se ele abrir do início, vá até o minuto indicado. É preciso ter acesso à pasta no SharePoint.</p>${avisoPend}</div>${pode?`<span class="gv-ed"><button type="button" class="btn3 sm" data-gv="editlink" data-id="${esc(r.id)}">${ic('link')}Trocar link</button></span>`:''}${editar}</div>`;
return`<div class="gv-pl sem"><span class="pl-ic">${ic('play')}</span><div class="gv-tx">${base}<p>Esta gravação ainda não tem link do vídeo.${pode?'':' Peça a quem edita o Caderno para cadastrar.'}</p>${avisoPend}</div>${pode?`<button type="button" class="btn3 pri sm" data-gv="editlink" data-id="${esc(r.id)}">${ic('link')}Cadastrar link do vídeo</button>`:''}${editar}</div>`}

// linha 1254 do protótipo
function gravView(q){
if(DEMO||AUTH.user){if(!GV.carregado)carregarGV()}
if(GV.form)return hd4('Fontes',GV.form.id?'Editar gravação':'Adicionar gravação','')+`<div class="gv-wide">${gvFormHtml()}</div>`;
return tabGravacoes4(q)}

// linha 1259 do protótipo
document.addEventListener('click',e=>{const b=e.target.closest('[data-gv]');if(!b)return;const a=b.dataset.gv;
if(a==='nova'){GV.form=gvNovoForm();render();setTimeout(()=>document.getElementById('gv-t')?.focus(),60)}
else if(a==='editar'){const r=X.find(x=>x.id===b.dataset.id);if(!r)return;GV.form=gvFormDe(r);render();setTimeout(()=>document.getElementById('gv-t')?.focus(),60)}
else if(a==='cancelar'){GV.form=null;render()}
else if(a==='excluir'){if(conf2('Excluir esta gravação? Esta ação não pode ser desfeita.'))gvExcluir(b.dataset.id)}
else if(a==='editlink'){const r=X.find(x=>x.id===b.dataset.id);GV.linkEd=b.dataset.id;GV.linkTxt=r?.url||'';render();setTimeout(()=>document.getElementById('gv-lk')?.focus(),60)}
else if(a==='cancel-link'){GV.linkEd=null;render()}
else if(a==='blocos')gvBlocos()});

// linha 1267 do protótipo
document.addEventListener('submit',e=>{const f=e.target.closest('[data-gv-form]'),l=e.target.closest('[data-gv-link]');
if(f){e.preventDefault();gvSalvar()}else if(l){e.preventDefault();gvSalvarLink(l.dataset.gvLink,GV.linkTxt)}});

// linha 1269 do protótipo
document.addEventListener('input',e=>{const t=e.target;if(t.id==='gv-lk'){GV.linkTxt=t.value;return}if(t.id==='gv-tq'){GV.tq=t.value;render();return}if(t.dataset&&t.dataset.gvF&&GV.form)GV.form[t.dataset.gvF]=t.value});

// linha 1270 do protótipo
document.addEventListener('change',e=>{const t=e.target;if(t.id==='gv-trf'&&GV.form&&t.files&&t.files[0]){gvLerArquivo(t.files[0]);return}if(!GV.form)return;if(t.id==='gv-sisadd'){if(t.value&&!GV.form.sis.includes(t.value))GV.form.sis=[...GV.form.sis,t.value];render();setTimeout(()=>document.getElementById('gv-sisadd')?.focus(),40);return}});

// linha 1271 do protótipo
document.addEventListener('click',e=>{const b=e.target.closest('[data-gv-sisrm]');if(b&&GV.form){GV.form.sis=GV.form.sis.filter(x=>x!==b.dataset.gvSisrm);render()}});

// linha 1272 do protótipo
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(GV.form&&document.querySelector('.gv-form')){GV.form=null;render()}else if(GV.linkEd&&document.querySelector('.gv-lk')){GV.linkEd=null;render()}}});

// linha 1274 do protótipo
async function gvInflar(u8){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(ds.readable).arrayBuffer())}

// linha 1275 do protótipo
function gvXmlTexto(x){return x.replace(/<w:tab\/>/g,' ').replace(/<w:br[^>]*\/>/g,'\n').replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&')}

// linha 1276 do protótipo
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

// linha 1287 do protótipo
let gvPdfLib=null;

// linha 1288 do protótipo
async function gvPdfJs(){if(gvPdfLib)return gvPdfLib;const base='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
await new Promise((ok,er)=>{const s=document.createElement('script');s.src=base+'pdf.min.js';s.onload=ok;s.onerror=()=>er(new Error('lib'));document.head.appendChild(s)});
const w=await(await fetch(base+'pdf.worker.min.js')).text();
window.pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([w],{type:'text/javascript'}));gvPdfLib=window.pdfjsLib;return gvPdfLib}

// linha 1292 do protótipo
async function gvPdfTexto(buf){const lib=await gvPdfJs(),doc=await lib.getDocument({data:new Uint8Array(buf)}).promise,out=[];
for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i),c=await pg.getTextContent();let y=null,lin='';
for(const it of c.items){if(it.str===undefined)continue;const yy=it.transform[5];if(y!==null&&Math.abs(yy-y)>3){out.push(lin);lin=''}y=yy;lin+=it.str+(it.hasEOL?'\n':'')}
out.push(lin)}return out.join('\n')}

// linha 1296 do protótipo
async function gvExtrair(f0){const nome=f0.name,ext=(nome.split('.').pop()||'').toLowerCase();
if(!['docx','pdf','vtt','srt','txt'].includes(ext)){toast('Formato não aceito. Envie Word (.docx), PDF, .vtt, .srt ou .txt.');return null}
if(f0.size>10e6){toast('Arquivo grande demais (máximo 10 MB).');return null}
toast('Lendo o arquivo…');let texto='';
try{if(ext==='docx')texto=await gvDocxTexto(await f0.arrayBuffer());else if(ext==='pdf')texto=await gvPdfTexto(await f0.arrayBuffer());else texto=await f0.text()}
catch(e){toast(ext==='pdf'?'Não consegui ler o PDF (a leitura precisa de internet). Tente o Word ou o .vtt.':'Não consegui ler o arquivo. Se for um .doc antigo, salve como .docx.');return null}
const ti=gvTrNorm(texto);if(!ti.falas){toast('Não reconheci horários na transcrição. Use a transcrição do Teams, com os horários.');return null}
return{texto,ti}}

// linha 1304 do protótipo
async function gvLerArquivo(f0){if(!GV.form)return;const r=await gvExtrair(f0);if(!r)return;const f=GV.form;if(!f)return;f.tr=r.texto;f.arq=f0.name;f.nfal=r.ti.falas;render();toast(`Arquivo lido: ${r.ti.falas} falas reconhecidas. Agora use o Mapear com IA.`)}

// linha 1306 do protótipo
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('[data-gv-drop]');if(d){e.preventDefault();d.classList.add('arrasta')}});

// linha 1307 do protótipo
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('[data-gv-drop]');if(d)d.classList.remove('arrasta')});

// linha 1308 do protótipo
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('[data-gv-drop]');if(!d)return;e.preventDefault();d.classList.remove('arrasta');const f0=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f0)gvLerArquivo(f0)});

// linha 1313 do protótipo
const GQ_LS='po-groq-chave';

// linha 1314 do protótipo
let gqSalva='';

// linha 1314 do protótipo
try{gqSalva=localStorage.getItem(GQ_LS)||''}catch(e){}

// linha 1315 do protótipo
const GQ={chave:gqSalva,lembrar:!!gqSalva,modelo:'openai/gpt-oss-120b',ciente:false,rodando:false,msg:'',abort:null};

// linha 1316 do protótipo
const GQ_MODELOS=[['openai/gpt-oss-120b','GPT-OSS 120B (melhor qualidade)'],['openai/gpt-oss-20b','GPT-OSS 20B (mais rápido, qualidade menor)']];

// linha 1317 do protótipo
const GQ_URL='https://api.groq.com/openai/v1/chat/completions';

// linha 1318 do protótipo
function gvIaPainel(){return`<details class="gv-ia" ${GQ.rodando||GQ.msg||!(GV.form&&GV.form.caps.trim())?'open':''}><summary>Mapear com IA (teste com Groq)</summary><div class="gv-iab">
<p class="cap3">A transcrição, já com os falantes anonimizados e os dados ocultados, é enviada ao serviço externo Groq. A chave que você digitar fica só neste navegador: some ao recarregar a página, a menos que você marque "Lembrar a chave". Ela nunca vai para o site nem para o banco. Para o primeiro teste, use uma transcrição sem dados reais.</p>
<div class="mp-2"><div><label class="ia-lbl" for="gq-k">Chave da API do Groq</label><input id="gq-k" class="ia-in" type="password" autocomplete="off" spellcheck="false" value="${esc(GQ.chave)}" placeholder="gsk_…"></div><div><label class="ia-lbl" for="gq-m">Modelo</label><select id="gq-m" class="sel4">${GQ_MODELOS.map(([k,n])=>`<option value="${k}" ${GQ.modelo===k?'selected':''}>${esc(n)}</option>`).join('')}</select></div></div>
<label class="gv-ok"><input type="checkbox" id="gq-l" ${GQ.lembrar?'checked':''}> Lembrar a chave neste navegador (só use em computador seu)</label>
<label class="gv-ok"><input type="checkbox" id="gq-c" ${GQ.ciente?'checked':''}> Entendo que o texto da transcrição será enviado ao Groq.</label>
<div class="fx-acts"><button type="button" class="btn3 pri sm" data-gq="rodar" ${GQ.rodando?'disabled':''}>Mapear com IA</button>${GQ.rodando?'<button type="button" class="btn3 sm" data-gq="cancelar">Parar</button>':''}</div>
${GQ.msg?`<p class="cap3" role="status">${esc(GQ.msg)}</p>`:''}
<p class="cap3">Ao fim da análise, os capítulos, a duração, a descrição e a origem são preenchidos sozinhos. Confira o resultado antes de salvar: a IA pode errar o título ou o procedimento.</p></div></details>`}

// linha 1326 do protótipo
const gqEsp=ms=>new Promise(r=>setTimeout(r,ms));

// linha 1327 do protótipo
function gqChunks(texto,max){const ls=gvTrLinhas({transcript:texto}),out=[];let cur=[],len=0;
for(const l of ls){const s=`[${Z(l.t)}] ${l.x}`;if(len+s.length>max&&cur.length){out.push(cur);cur=[];len=0}cur.push({t:l.t,s});len+=s.length+1}
if(cur.length)out.push(cur);return out}

// linha 1330 do protótipo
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

// linha 1343 do protótipo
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

// linha 1353 do protótipo
function gqLer(json,chunk,nomes){let obj;try{obj=JSON.parse(json?.choices?.[0]?.message?.content||'')}catch(e){return[]}
const de=chunk[0].t,ate=chunk[chunk.length-1].t;const mapa=n=>{const k=J(n||'');return nomes.find(x=>J(x)===k)||''};
return(Array.isArray(obj?.capitulos)?obj.capitulos:[]).map(c=>({s:gvTempo(c?.inicio),titulo:String(c?.titulo||'').replace(/\s+/g,' ').trim().slice(0,140),resumo:String(c?.resumo||'').replace(/\s+/g,' ').trim().slice(0,400),proc:mapa(c?.procedimento)})).filter(c=>c.s!=null&&c.s>=de&&c.s<=ate&&c.titulo)}

// linha 1356 do protótipo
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

// linha 1376 do protótipo
document.addEventListener('click',e=>{const b=e.target.closest('[data-gq]');if(!b)return;if(b.dataset.gq==='rodar')gqRodar();else if(b.dataset.gq==='cancelar'&&GQ.abort)GQ.abort.abort()});

// linha 1377 do protótipo
const gqGuardar=()=>{try{if(GQ.lembrar&&GQ.chave.trim())localStorage.setItem(GQ_LS,GQ.chave.trim());else localStorage.removeItem(GQ_LS)}catch(e){}};

// linha 1378 do protótipo
document.addEventListener('input',e=>{if(e.target.id==='gq-k'){GQ.chave=e.target.value;gqGuardar()}});

// linha 1379 do protótipo
document.addEventListener('change',e=>{const t=e.target;if(t.id==='gq-m')GQ.modelo=t.value;else if(t.id==='gq-c')GQ.ciente=t.checked;else if(t.id==='gq-l'){GQ.lembrar=t.checked;gqGuardar();toast(t.checked?'Chave lembrada neste navegador.':'Chave esquecida.')}});

// linha 2428 do protótipo
{const _gv=gravView;gravView=function(q){const h=_gv(q),id=q.get('gravacao');if(!id||typeof h!=='string'||!nrec(id))return h;
const L=GX.filter(p=>p.vrec===id);if(!L.length)return h;
const base='#/caderno?aba=gravacoes&gravacao='+encodeURIComponent(id);
return h+`<section class="gx-lig" aria-label="Procedimentos do time ligados a esta gravação"><h2>Procedimentos do time ligados a esta gravação</h2><ul>${L.map(p=>`<li>${stChip(p.status)}<a class="gx-n" href="#/caderno?aba=procedimentos&p=${encodeURIComponent(p.id)}&passo=1"><b>${esc(p.name)}</b><small>${esc(W(p.system).name)} · ${p.steps.length} passos</small></a>${p.vstart?`<a class="btn3 sm" href="${base}&t=${p.vstart}">${ic('play')}Ir ao minuto ${Z(p.vstart)}</a>`:''}</li>`).join('')}</ul></section>`}}

