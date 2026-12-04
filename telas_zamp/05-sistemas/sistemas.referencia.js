// REFERÊNCIA: trechos copiados do protótipo para a tela 05-sistemas. Não roda sozinho.

// linha 133 do protótipo
function tabSistemas(){return`<ul class="grid gap-3 md:grid-cols-2">${at.map(e=>{const ps=G.filter(p=>p.system===e.id),regs=Dt.filter(d=>d.system===e.id),rel=L.filter(r=>J(`${r.source} ${r.target}`).includes(J(e.name)));return`<li id="sis-${esc(e.id)}" class="min-w-0 break-words rounded-md border p-4"><div class="flex flex-wrap items-center gap-2"><h3 class="text-base font-medium">${esc(e.name)}</h3><span class="text-xs text-muted-foreground">${esc(e.seal)}</span></div>${e.host?`<p class="font-mono text-xs text-muted-foreground">${esc(e.host)}</p>`:''}<p class="mt-2 text-sm">${esc(e.purpose)}</p><ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">${e.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul><p class="mt-3 text-xs text-muted-foreground">${ps.length} procedimentos · ${regs.length} registros visuais · ${F.filter(f=>f.system===e.id).length} capturas F-07</p>${rel.length?`<details class="mt-2 text-sm"><summary class="cursor-pointer font-medium">Relações origem/destino (${rel.length})</summary><ul class="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">${rel.map(r=>`<li>${esc(r.data)}: ${esc(r.source)} → ${esc(r.target)}</li>`).join('')}</ul></details>`:''}${regs.length?`<button class="btn btn-outline btn-sm mt-3" ${dn({aba:'linha-do-tempo',sistema:e.id})}>Ver evidências no mapa</button>`:''}${ps.length?`<ul class="mt-3 space-y-1">${ps.map(p=>`<li><button class="btn btn-link" ${dn({aba:'procedimentos',p:p.id,passo:'1'})}>${esc(p.name)}</button></li>`).join('')}</ul>`:`<p class="mt-3 text-sm text-muted-foreground">${e.restricted?'Sem tutorial por segurança.':'Sem tutorial ainda.'}</p>`}</li>`}).join('')}</ul>`}

// linha 427 do protótipo | VERSÃO SUBSTITUÍDA por outra mais abaixo no protótipo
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

// linha 1075 do protótipo
const FLX={abertos:new Set(),ini:false};

// linha 1076 do protótipo
function flxQuebra(t,max){const pal=String(t||'').replace(/\s+/g,' ').trim().split(' '),ls=[];let l='';
for(const w of pal){if((l+' '+w).trim().length>max&&l){ls.push(l);l=w}else l=(l+' '+w).trim()}
if(l)ls.push(l);return ls.length?ls:['']}

// linha 1079 do protótipo
function flxCorta(t,n){t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1).trimEnd()+'…':t}

// linha 1080 do protótipo
const FLX_ACAO={abrir:'Abrir',clicar:'Clicar',preencher:'Preencher',selecionar:'Selecionar',observar:'Conferir'};

// linha 1081 do protótipo
const FLX_FORMA={abrir:'a',clicar:'a',preencher:'e',selecionar:'e',observar:'c'};

// linha 1082 do protótipo
const FLX_VAL={CONFIRMADO:'',INFERIDO:'inferido',PENDENTE:'a confirmar'};

// linha 1083 do protótipo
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

// linha 1111 do protótipo
function flxLegenda(){return`<div class="fl-leg" aria-label="Como ler o fluxograma"><span><i class="lg a"></i>Clicar ou abrir</span><span><i class="lg e"></i>Preencher ou selecionar</span><span><i class="lg c"></i>Conferir na tela</span><span><i class="lg ok"></i>Confirmado</span><span><i class="lg warn"></i>Inferido</span><span><i class="lg bad"></i>A confirmar</span></div>`}

// linha 1112 do protótipo
function fluxosSecao(ps,e,base){
if(!ps.length)return`<section class="sx-sec"><div class="sx-sh"><h3>Fluxogramas dos processos</h3></div><p class="empty4">${e.restricted?'Este sistema não tem tutorial por segurança.':'Ainda não há processo mapeado para este sistema.'}</p></section>`;
if(!FLX.ini){FLX.ini=true}
return`<section class="sx-sec"><div class="sx-sh"><h3>Fluxogramas dos processos</h3><span class="fl-all"><button type="button" class="btn3 sm" data-flx="abrir">Abrir todos</button><button type="button" class="btn3 sm" data-flx="fechar">Recolher</button></span></div>
<p class="cap3">Cada processo vira um fluxo, na ordem em que acontece. O desenho segue os passos já cadastrados, sem inventar caminhos alternativos.</p>${flxLegenda()}
<div class="fl-lista">${ps.map(p=>{const d=doneCount(p),n=p.steps.length;return`<details class="fl-flow" data-flx-id="${esc(p.id)}" ${FLX.abertos.has(p.id)?'open':''}><summary><span class="dot4 ${VC(overall(p))}" title="${esc(Ge[overall(p)])}"></span><span class="t"><b>${esc(p.name)}</b><small>${n} passos · ${esc(Ge[overall(p)])}${d?` · ${d}/${n} feitos`:''}</small></span>${ic('right')}${typeof flxMini==='function'?flxMini(p):''}</summary>
<div class="fl-corpo">${p.objective?`<p class="fl-obj">${esc(p.objective)}</p>`:''}${FLX.abertos.has(p.id)?flxSvg(p):`<div class="fl-adiado" data-flx-id="${esc(p.id)}"></div>`}${(p.gaps||[]).length?`<div class="fl-gaps"><b>O que ainda falta confirmar</b><ul>${p.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></div>`:''}<a class="lnk4" href="${pLink(p,base)}">Abrir o passo a passo completo</a></div></details>`}).join('')}</div></section>`}

// linha 1120 do protótipo
function flxPreenche(d){const c=d.querySelector('.fl-adiado');if(!c)return;const p=(typeof lt==='function'?lt(d.dataset.flxId):null);if(p)c.outerHTML=flxSvg(p)}

// linha 1121 do protótipo
document.addEventListener('toggle',e=>{const d=e.target;if(!d.classList||!d.classList.contains('fl-flow'))return;const id=d.dataset.flxId;if(d.open){FLX.abertos.add(id);flxPreenche(d)}else FLX.abertos.delete(id)},true);

// linha 1122 do protótipo
document.addEventListener('click',e=>{const b=e.target.closest('[data-flx]');if(!b)return;const a=b.dataset.flx;document.querySelectorAll('.fl-flow').forEach(d=>{d.open=(a==='abrir')})});

// linha 1501 do protótipo
function flxMini(p){const v={CONFIRMADO:'ok',INFERIDO:'warn',PENDENTE:'bad'};
const nos=p.steps.map((s,i)=>`<span class="fm-n ${FLX_FORMA[s.action]||'a'} ${v[s.validation]||''}" title="${esc(s.title)}"><i>${i+1}</i><span>${esc(flxCorta(s.title,38))}</span></span>`).join('<span class="fm-ar" aria-hidden="true"></span>');
return`<div class="fm" role="img" aria-label="Resumo do fluxo com ${p.steps.length} passos"><span class="fm-s" title="Início"></span><span class="fm-ar" aria-hidden="true"></span>${nos}<span class="fm-ar" aria-hidden="true"></span><span class="fm-e" title="Fim"></span></div>`}

// linha 1540 do protótipo
const SX_POR=8;

// linha 1541 do protótipo | VERSÃO SUBSTITUÍDA por outra mais abaixo no protótipo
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

// linha 1561 do protótipo
document.addEventListener('input',e=>{if(e.target.id==='sx-q')nav({sq:e.target.value||null,spag:null},{replace:true})});

// linha 1562 do protótipo
document.addEventListener('change',e=>{if(e.target.id==='sx-tut')nav({tut:e.target.value||null,spag:null},{replace:true})});

// linha 1709 do protótipo
function sysDados(){return at.map(e=>{const lp=svIds(e.id,'procedimento'),lg=svIds(e.id,'gravacao');
const ps=[...G,...GX].filter(p=>p.system===e.id||lp.includes(p.id)),regs=Dt.filter(d=>d.system===e.id),c=stepCount(ps),tt=c.CONFIRMADO+c.INFERIDO+c.PENDENTE;
const recs=[...new Set([...new Set(regs.map(r=>r.source))].map(src=>X.find(x=>x.source===src)).concat(lg.map(id=>X.find(x=>x.id===id))).filter(Boolean))];
let st,tx;if(!ps.length){st='none';tx=e.restricted?'Acesso restrito':'Sem tutorial'}else if(c.PENDENTE>0){st='bad';tx='A confirmar'}else if(c.INFERIDO>0){st='warn';tx='Em validação'}else{st='ok';tx='Validado'}
return{e,ps,regs,recs,c,tt,st,tx,rel:L.filter(r=>J(`${r.source} ${r.target}`).includes(J(e.name))),caps:F.filter(f=>f.system===e.id)}}).sort((a,b)=>b.ps.length-a.ps.length||a.e.name.localeCompare(b.e.name,'pt-BR'))}

// linha 1714 do protótipo
function sysValida(x){if(!x.ps.length)return['none','—'];if(x.c.PENDENTE>0)return['bad',`${x.c.PENDENTE} a confirmar`];if(x.c.INFERIDO>0)return['warn','Em andamento'];return['ok','OK']}

// linha 1715 do protótipo
function sysCard(x){const [vc,vt]=sysValida(x),n=x.ps.length,g=x.recs.length;
return`<a class="sy-card" href="${rdQ(new URLSearchParams('aba=sistemas'),{sis:x.e.id})}"><span class="sy-h"><span class="av4 sc${rdCor(x.e.id)}">${esc(ini(x.e.name))}</span><span class="sy-t"><b>${esc(x.e.name)}</b><small>${esc(flxCorta(x.e.purpose||'',74))}</small></span><span class="sy-st ${x.st}"><i></i>${esc(x.tx)}</span></span>
<ul class="sy-r"><li><span>${ic('list')}Procedimentos</span><b class="sy-pill">${n?`${n} procedimento${n>1?'s':''}`:'—'}</b></li><li><span>${ic('play')}Gravações</span><b class="sy-pill">${g?`${g} ${g===1?'gravação':'gravações'}`:'—'}</b></li><li><span>${ic('check')}Validação</span><b class="sy-v ${vc}">${esc(vt)}</b></li></ul><span class="sy-go">Abrir sistema ${ic('arrow')}</span></a>`}

// linha 1718 do protótipo
function sysGrade(q){const todos=sysDados(),sq=J(q.get('sq')||'').trim(),stut=['com','sem'].includes(q.get('tut'))?q.get('tut'):'';
const lista=todos.filter(x=>(!sq||J(x.e.name+' '+(x.e.purpose||'')+' '+(x.e.host||'')).includes(sq))&&(!stut||(stut==='com')===(x.ps.length>0)));
const comP=todos.filter(x=>x.ps.length).length,comG=todos.filter(x=>x.recs.length).length,ok=todos.filter(x=>x.st==='ok').length;
return hd4('Ecossistema','Sistemas','Visão geral dos sistemas e do quanto já se sabe de cada um. Clique em um sistema para ver os fluxogramas.',syPode()?`<button type="button" class="btn3 pri big" data-sy="novo">${ic('plus')}Novo sistema</button>`:'')+
rdKpis([{i:'sys',t:'Total de sistemas',n:todos.length,s:'aparecem nas gravações',c:'v'},{i:'list',t:'Com procedimentos',n:comP,s:`${todos.length-comP} sem tutorial`,c:'b'},{i:'play',t:'Com gravações',n:comG,s:'como fonte',c:'g'},{i:'check',t:'Validados',n:ok,s:'todos os passos confirmados',c:'m'}])+
`<div class="sx2-filt"><div class="sx2-q"><label class="label" for="sx-q">Buscar</label>${search('sx-q','Buscar sistema, sigla ou descrição…',q.get('sq')||'')}</div><div><label class="label" for="sx-tut">Procedimentos</label><select id="sx-tut" class="field mt-1"><option value="">Todos</option><option value="com" ${stut==='com'?'selected':''}>Com procedimentos</option><option value="sem" ${stut==='sem'?'selected':''}>Sem procedimentos</option></select></div></div>
${lista.length?`<div class="sy-grid">${lista.map(sysCard).join('')}</div>`:'<p class="empty4">Nenhum sistema encontrado.</p>'}
<p class="sy-dica">${ic('flag')}Clique em um sistema para ver os fluxogramas. O status vem da validação dos passos: validado, em validação ou a confirmar.</p>`}

// linha 1728 do protótipo
function sysFluxos(x,base){const pode=syPode(),cf=svFluxosDe(x.e.id),subs=new Set(cf.map(f=>f.substitui).filter(Boolean)),autos=x.ps.filter(p=>!subs.has(p.id));
const novo=pode?`<button type="button" class="btn3 pri sm" data-cf="novo" data-id="${esc(x.e.id)}">${ic('plus')}Novo fluxograma</button>`:'';
if(!autos.length&&!cf.length)return`<section class="rd-box sy-fl"><h2>${ic('sys')}Fluxogramas do sistema<span class="fl-all">${novo}</span></h2><p class="empty4">${x.e.restricted?'Este sistema não tem tutorial por segurança. Mesmo assim, dá para desenhar um fluxograma.':'Ainda não há processo ligado nem fluxograma neste sistema. Ligue processos ao sistema (Editar) ou crie um fluxograma.'}</p></section>`;
return`<section class="rd-box sy-fl"><h2>${ic('sys')}Fluxogramas do sistema<span class="fl-all">${novo}<button type="button" class="btn3 sm" data-flx="abrir">Abrir todos</button><button type="button" class="btn3 sm" data-flx="fechar">Recolher</button></span></h2>
<div class="fl-lista">${cf.map(f=>svFluxoCard(f,pode)).join('')}${autos.map(p=>svFluxoAuto(p,x,base,pode)).join('')}</div></section>`}

// linha 1734 do protótipo
function sysResumo(desc,c){const tt=c.CONFIRMADO+c.INFERIDO+c.PENDENTE,pl=(n,u,p)=>`${n} ${n===1?u:p}`;
return`<h2>${ic('help')}Resumo do sistema</h2><p class="sy-p">${esc(desc||'Sem descrição cadastrada.')}</p><div class="sy-vb">${stackBar(c,'')}<p class="cap3">${pl(c.CONFIRMADO,'confirmado','confirmados')} · ${pl(c.INFERIDO,'inferido','inferidos')} · ${c.PENDENTE} a confirmar</p>${tt?'':'<p class="cap3">Ainda sem passos: ligue processos ao sistema para ver a validação.</p>'}</div>`}

// linha 1736 do protótipo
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

// linha 1750 do protótipo
function tabSistemas4(q){if((DEMO||AUTH.user)&&!SY.carregado)carregarSY();
if(SY.form)return hd4('Ecossistema',SY.form.id?'Editar sistema':'Novo sistema','')+`<div class="sy-formw">${syForm()}</div>`;
const id=q.get('sis');const x=id?sysDados().find(s=>s.e.id===id):null;return x?sysDetalhe(x,q):sysGrade(q)}

// linha 1757 do protótipo
const SY_KEY='po-sistemas-demo';

// linha 1758 do protótipo
const SY={l:[],carregado:false,carregando:false,form:null};

// linha 1759 do protótipo
const SY_CAT=at.map(x=>JSON.parse(JSON.stringify(x)));

// linha 1760 do protótipo
const syPode=()=>DEMO||podeEditar();

// linha 1761 do protótipo
const syDono=s=>DEMO||AUTH.papel==='admin'||(AUTH.user&&s.donoId===AUTH.user.id);

// linha 1762 do protótipo
const syNoCatalogo=id=>SY_CAT.some(x=>x.id===id);

// linha 1763 do protótipo
function syAplicar(linhas){
for(let i=at.length-1;i>=0;i--)if(at[i].team)at.splice(i,1);                      /* tira os criados pelo time */
SY_CAT.forEach(o=>{const a=at.find(x=>x.id===o.id);if(a){Object.keys(a).forEach(k=>{if(!(k in o))delete a[k]});Object.assign(a,JSON.parse(JSON.stringify(o)))}}); /* volta o catálogo ao original */
linhas.forEach(l=>{const a=at.find(x=>x.id===l.id);
if(a&&syNoCatalogo(l.id)){a.name=l.nome;a.purpose=l.descricao||'';a.host=l.endereco||null;a.restricted=!!l.restrito;a.editado=true}
else if(!a)at.push({id:l.id,name:l.nome,host:l.endereco||null,purpose:l.descricao||'',seal:'CADASTRADO PELO TIME',notes:[],restricted:!!l.restrito,team:true,donoId:l.criado_por||null})})}

// linha 1769 do protótipo
async function carregarSY(){if(SY.carregando)return;SY.carregando=true;await new Promise(r=>setTimeout(r,0));
try{let linhas=[];if(DEMO){linhas=(JSON.parse(localStorage.getItem(SY_KEY)||'null')||{l:[]}).l}
else{if(!SB||!AUTH.user){SY.carregando=false;return}const r=await SB.from('sistemas').select('*').order('criado_em');if(r.error)throw r.error;linhas=r.data}
SY.l=linhas;syAplicar(linhas);SY.carregado=true;carregarSV()}
catch(e){const m=String(e.message||e);toast(/relation|does not exist|schema cache/i.test(m)?'O banco ainda não tem a tabela de sistemas. Aplique a migração 20261115120000 no Supabase.':'Não foi possível carregar os sistemas: '+m);SY.carregado=true}
SY.carregando=false;render()}

// linha 1775 do protótipo
async function syGravar(l){if(DEMO){const i=SY.l.findIndex(x=>x.id===l.id);if(i>=0)SY.l[i]={...SY.l[i],...l};else SY.l.push({criado_por:AUTH.user?.id||null,...l});try{localStorage.setItem(SY_KEY,JSON.stringify({l:SY.l}))}catch(e){}syAplicar(SY.l);return true}
try{const r=await SB.from('sistemas').upsert(l);if(r.error)throw r.error;const i=SY.l.findIndex(x=>x.id===l.id);if(i>=0)SY.l[i]={...SY.l[i],...l};else SY.l.push({criado_por:AUTH.user?.id||null,...l});syAplicar(SY.l);return true}
catch(e){toast('Não foi possível salvar: '+(e.message||e));return false}}

// linha 1778 do protótipo
async function syApagar(id){if(DEMO){SY.l=SY.l.filter(x=>x.id!==id);try{localStorage.setItem(SY_KEY,JSON.stringify({l:SY.l}))}catch(e){}syAplicar(SY.l);return true}
try{const r=await SB.from('sistemas').delete().eq('id',id);if(r.error)throw r.error;SY.l=SY.l.filter(x=>x.id!==id);syAplicar(SY.l);return true}
catch(e){toast('Não foi possível excluir: '+(e.message||e));return false}}

// linha 1781 do protótipo
function syNovoForm(){return{id:null,nome:'',descricao:'',endereco:'',restrito:false,procs:[],gravs:[]}}

// linha 1782 do protótipo
function syFormDe(e){return{id:e.id,nome:e.name||'',descricao:e.purpose||'',endereco:e.host||'',restrito:!!e.restricted,procs:svIds(e.id,'procedimento'),gravs:svIds(e.id,'gravacao')}}

// linha 1783 do protótipo
function syPrevia(f){const nat=f.id?[...G,...GX].filter(p=>p.system===f.id):[],lig=[...G,...GX].filter(p=>(f.procs||[]).includes(p.id)),ps=[...new Set([...nat,...lig])];
return`<section class="rd-box sy-prev" id="sy-prev" aria-live="polite"><span class="sy-prev-t">Prévia: como fica o Resumo do sistema</span>${sysResumo(f.descricao,stepCount(ps))}</section>`}

// linha 1785 do protótipo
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

// linha 1797 do protótipo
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

// linha 1808 do protótipo
async function syExcluir(id){const e=at.find(x=>x.id===id);if(!e||!e.team)return;
const n=[...G,...GX].filter(p=>p.system===id).length;if(n){toast(`Há ${n} procedimento${n>1?'s':''} usando este sistema. Mude ou exclua ${n>1?'esses procedimentos':'esse procedimento'} antes.`);return}
if(await syApagar(id)){await svLimparSistema(id);toast('Sistema excluído');go({aba:'sistemas'});render()}}

// linha 1811 do protótipo
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sy]');if(!b)return;const a=b.dataset.sy;
if(a==='novo'){SY.form=syNovoForm();render();setTimeout(()=>document.getElementById('sy-n')?.focus(),60)}
else if(a==='editar'){const s=at.find(x=>x.id===b.dataset.id);if(!s)return;SY.form=syFormDe(s);render();setTimeout(()=>document.getElementById('sy-n')?.focus(),60)}
else if(a==='cancelar'){SY.form=null;render()}
else if(a==='excluir'){if(conf2('Excluir este sistema? Esta ação não pode ser desfeita.'))syExcluir(b.dataset.id)}
else if(a==='original'){if(conf2('Voltar este sistema ao original das gravações? A sua edição será descartada.')){const id=b.dataset.id;if(await syApagar(id))toast('Voltou ao original');render()}}});

// linha 1817 do protótipo
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.syF&&SY.form&&t.type!=='checkbox'){SY.form[t.dataset.syF]=t.value;if(t.dataset.syF==='descricao'){const el=document.getElementById('sy-prev');if(el){const h=document.createElement('div');h.innerHTML=syPrevia(SY.form);el.replaceWith(h.firstElementChild)}}}});

// linha 1818 do protótipo
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.syF&&SY.form)SY.form[t.dataset.syF]=t.type==='checkbox'?t.checked:t.value});

// linha 1819 do protótipo
document.addEventListener('submit',e=>{if(e.target.closest('[data-sy-form]')){e.preventDefault();sySalvar()}});

// linha 1820 do protótipo
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SY.form&&document.querySelector('.sy-form')){SY.form=null;render()}});

// linha 1823 do protótipo
const SV_KEY='po-sistema-extra-demo';

// linha 1824 do protótipo
const SV={v:[],f:[],val:[],vVer:new Set(),carregado:false,carregando:false,ed:null,ms:{proc:{open:false,q:''},grav:{open:false,q:''}}};

// linha 1825 do protótipo
const SV_CORES=['#2F6BFF','#0E9F6E','#E8590C','#8B5CF6','#E11D48','#0891B2','#CA8A04','#64748B'];

// linha 1826 do protótipo
const SV_ROT=[['hoje','Como funciona hoje'],['deveria','Como deveria funcionar'],['outro','Outro']];

// linha 1827 do protótipo
const svRotNome=k=>(SV_ROT.find(x=>x[0]===k)||[0,'Outro'])[1];

// linha 1828 do protótipo
const svIds=(sid,tipo)=>SV.v.filter(v=>v.sistema_id===sid&&v.tipo===tipo).map(v=>v.ref_id);

// linha 1829 do protótipo
const svFluxosDe=sid=>SV.f.filter(f=>f.sistema_id===sid);

// linha 1830 do protótipo
const svPodeApagarFluxo=f=>DEMO||AUTH.papel==='admin'||(AUTH.user&&f.criado_por===AUTH.user.id);

// linha 1833 do protótipo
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

// linha 1843 do protótipo
const svSalvarDemo=()=>{try{localStorage.setItem(SV_KEY,JSON.stringify({v:SV.v,f:SV.f,val:SV.val}))}catch(e){}};

// linha 1844 do protótipo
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

// linha 1854 do protótipo
async function carregarSVSilencioso(){try{if(DEMO||!SB)return;const r=await SB.from('sistema_vinculos').select('*');if(!r.error)SV.v=r.data}catch(e){}}

// linha 1855 do protótipo
async function svGravarFluxo(f){const linha={id:f.id,sistema_id:f.sistema_id,titulo:f.titulo,rotulo:f.rotulo,locais:f.locais,nos:f.nos,arestas:f.arestas||[],direcao:f.direcao==='h'?'h':'v',substitui:f.substitui||''};
const i=SV.f.findIndex(x=>x.id===f.id);
if(DEMO){if(i>=0)SV.f[i]={...SV.f[i],...linha};else SV.f.push({...linha,criado_por:null});svSalvarDemo();return true}
try{const r=await SB.from('sistema_fluxos').upsert(linha);if(r.error)throw r.error;if(i>=0)SV.f[i]={...SV.f[i],...linha};else SV.f.push({...linha,criado_por:AUTH.user?.id||null});return true}
catch(e){toast('Não foi possível salvar o fluxograma: '+(e.message||e));return false}}

// linha 1860 do protótipo
async function svApagarFluxo(id){const i=SV.f.findIndex(x=>x.id===id);if(i<0)return false;
if(DEMO){SV.f.splice(i,1);svSalvarDemo();return true}
try{const r=await SB.from('sistema_fluxos').delete().eq('id',id);if(r.error)throw r.error;SV.f.splice(i,1);return true}
catch(e){toast('Não foi possível excluir: '+(e.message||e));return false}}

// linha 1864 do protótipo
async function svLimparSistema(sid){const fs=svFluxosDe(sid).map(f=>f.id);
if(DEMO){SV.v=SV.v.filter(v=>v.sistema_id!==sid);SV.f=SV.f.filter(f=>f.sistema_id!==sid);SV.val=SV.val.filter(v=>v.sistema_id!==sid);svSalvarDemo();return}
try{await SB.from('sistema_vinculos').delete().eq('sistema_id',sid);await SB.from('sistema_validacoes').delete().eq('sistema_id',sid);for(const id of fs)await SB.from('sistema_fluxos').delete().eq('id',id)}catch(e){}
SV.v=SV.v.filter(v=>v.sistema_id!==sid);SV.f=SV.f.filter(f=>f.sistema_id!==sid);SV.val=SV.val.filter(v=>v.sistema_id!==sid)}

// linha 1870 do protótipo
function svMsel(tipo,rotulo,itens,sel,dica){const st=SV.ms[tipo],q=J(st.q||'').trim();
const ativos=sel.map(id=>itens.find(i=>i.id===id)).filter(Boolean);
const lista=itens.filter(i=>!q||J(i.t+' '+i.s).includes(q));
return`<div class="ms" data-ms="${tipo}"><span class="ia-lbl">${rotulo}</span>${dica?`<p class="cap3">${dica}</p>`:''}
<div class="ms-chips">${ativos.length?ativos.map(i=>`<span class="ms-chip" title="${esc(i.s)}"><span>${esc(i.t)}</span><button type="button" data-ms-rm="${tipo}" data-id="${esc(i.id)}" aria-label="Remover ${esc(i.t)}">×</button></span>`).join(''):'<span class="cap3">Nenhum selecionado</span>'}</div>
<button type="button" class="btn3 sm ms-btn" data-ms-toggle="${tipo}" aria-expanded="${st.open}">${st.open?'Fechar a lista':'Escolher da lista'} · ${sel.length} selecionado${sel.length===1?'':'s'}</button>
${st.open?`<div class="ms-pn"><input id="ms-q-${tipo}" class="ia-in" type="search" placeholder="Buscar pelo nome…" value="${esc(st.q)}" aria-label="Buscar na lista" autocomplete="off"><ul class="ms-l" data-ms-l="${tipo}">${lista.length?lista.map(i=>`<li><label><input type="checkbox" data-ms-ck="${tipo}" data-id="${esc(i.id)}" ${sel.includes(i.id)?'checked':''}><span><b>${esc(i.t)}</b><small>${esc(i.s)}</small></span></label></li>`).join(''):'<li class="cap3">Nada encontrado.</li>'}</ul></div>`:''}</div>`}

// linha 1877 do protótipo
const svItensProc=()=>[...G,...GX].map(p=>({id:p.id,t:p.name,s:`${W(p.system).name} · ${p.steps.length} passo${p.steps.length===1?'':'s'}${p.ia?' · do time':''}`}));

// linha 1878 do protótipo
const svItensGrav=()=>X.map(r=>({id:r.id,t:r.title,s:`${r.source} · ${Fe(r.date)}`}));

// linha 1879 do protótipo
function svComScroll(fn){const l=document.querySelector('[data-ms-l]'),t=l?l.scrollTop:0,k=l?l.dataset.msL:null;fn();if(k){const n=document.querySelector(`[data-ms-l="${k}"]`);if(n)n.scrollTop=t}}

// linha 1880 do protótipo
document.addEventListener('click',e=>{
const tg=e.target.closest('[data-ms-toggle]');if(tg&&SY.form){const k=tg.dataset.msToggle;SV.ms[k].open=!SV.ms[k].open;svComScroll(render);if(SV.ms[k].open)setTimeout(()=>document.getElementById('ms-q-'+k)?.focus(),40);return}
const rm=e.target.closest('[data-ms-rm]');if(rm&&SY.form){const a=SY.form[rm.dataset.msRm==='proc'?'procs':'gravs'],i=a.indexOf(rm.dataset.id);if(i>=0)a.splice(i,1);svComScroll(render)}});

// linha 1883 do protótipo
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.msCk&&SY.form){const a=SY.form[t.dataset.msCk==='proc'?'procs':'gravs'],i=a.indexOf(t.dataset.id);if(t.checked&&i<0)a.push(t.dataset.id);if(!t.checked&&i>=0)a.splice(i,1);svComScroll(render)}});

// linha 1884 do protótipo
document.addEventListener('input',e=>{const t=e.target;if(t.id&&t.id.startsWith('ms-q-')&&SY.form){SV.ms[t.id.slice(5)].q=t.value;render()}});

// linha 1887 do protótipo
const svPodeApagarVal=v=>DEMO||AUTH.papel==='admin'||(AUTH.user&&v.criado_por===AUTH.user.id);

// linha 1888 do protótipo
async function svGravarVal(v){const linha={id:v.id,sistema_id:v.sistema_id,texto:v.texto,responsavel:v.responsavel||'',resolvida:!!v.resolvida};
if(DEMO){svSalvarDemo();return true}
try{const r=await SB.from('sistema_validacoes').upsert(linha);if(r.error)throw r.error;return true}
catch(e){const m=String(e.message||e);toast(/relation|does not exist|schema cache/i.test(m)?'O banco ainda não tem a tabela de validações do sistema. Aplique a migração 20261117120000 no Supabase.':'Não foi possível salvar a validação: '+m);SV.carregado=false;carregarSV();return false}}

// linha 1892 do protótipo
async function svApagarVal(id){if(DEMO){svSalvarDemo();return true}
try{const r=await SB.from('sistema_validacoes').delete().eq('id',id);if(r.error)throw r.error;return true}
catch(e){toast('Não foi possível excluir a validação: '+(e.message||e));SV.carregado=false;carregarSV();return false}}

// linha 1895 do protótipo
function svValidacoesHtml(x,gaps){const e=x.e,pode=syPode(),todas=SV.val.filter(v=>v.sistema_id===e.id),ab=todas.filter(v=>!v.resolvida),rs=todas.filter(v=>v.resolvida);
const total=ab.length+gaps.length,ver=SV.vVer.has(e.id),gp=ver?gaps:gaps.slice(0,4);
const li=v=>`<li class="sv-i ${v.resolvida?'ok':''}"><label class="pd-ck"><input type="checkbox" data-sv-val="toggle" data-id="${esc(v.id)}" ${v.resolvida?'checked':''} ${pode?'':'disabled'} aria-label="${v.resolvida?'Reabrir':'Marcar como resolvida'}: ${esc(v.texto)}"></label><span class="sv-t"><b>${esc(v.texto)}</b><small>${v.responsavel?`Responsável: ${esc(v.responsavel)} · `:''}validação do sistema</small></span>${pode&&svPodeApagarVal(v)?`<button type="button" class="fx-tool" data-sv-val="del" data-id="${esc(v.id)}" aria-label="Excluir a validação ${esc(v.texto)}">${ic('trash')}</button>`:''}</li>`;
const form=pode?`<form class="sv-form" data-sv-val-form="${esc(e.id)}" novalidate><input id="sv-vt" class="ia-in" maxlength="300" placeholder="Nova validação: o que falta confirmar neste sistema?" aria-label="Nova validação do sistema" autocomplete="off"><input id="sv-vr" class="ia-in" maxlength="80" placeholder="Responsável (opcional)" aria-label="Responsável" autocomplete="off"><button type="submit" class="btn3 pri sm">${ic('plus')}Adicionar</button></form>`:'';
return`<section class="rd-box sv-box"><h2>${ic('flag')}Validações em aberto<b class="sy-n">${total}</b></h2>
${ab.length||gp.length?`<ul class="sy-ab sv-l">${ab.map(li).join('')}${gp.map(({g,p})=>`<li><i></i><span>${esc(g)}<small>${esc(p.name)}</small></span></li>`).join('')}</ul>`:'<p class="cap3">Nenhuma validação em aberto cadastrada.</p>'}
${gaps.length>4?`<button type="button" class="btn3 sm" data-sv-val="ver" data-id="${esc(e.id)}">${ver?'Mostrar menos':`Ver todas as dos processos (${gaps.length})`}</button>`:''}
${rs.length?`<details class="sv-res"><summary>${rs.length} resolvida${rs.length===1?'':'s'}</summary><ul class="sy-ab sv-l">${rs.map(li).join('')}</ul></details>`:''}${form}</section>`}

// linha 1903 do protótipo
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sv-val]');if(!b)return;const a=b.dataset.svVal;
if(a==='ver'){if(SV.vVer.has(b.dataset.id))SV.vVer.delete(b.dataset.id);else SV.vVer.add(b.dataset.id);render();return}
if(a==='del'){if(!conf2('Excluir esta validação? Esta ação não pode ser desfeita.'))return;const id=b.dataset.id;SV.val=SV.val.filter(v=>v.id!==id);render();await svApagarVal(id)}});

// linha 1906 do protótipo
document.addEventListener('change',async e=>{const t=e.target;if(!t.dataset||t.dataset.svVal!=='toggle')return;const v=SV.val.find(x=>x.id===t.dataset.id);if(!v)return;
v.resolvida=t.checked;render();await svGravarVal(v)});

// linha 1908 do protótipo
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-sv-val-form]');if(!f)return;e.preventDefault();
const texto=(document.getElementById('sv-vt').value||'').trim();if(texto.length<2){toast('Descreva a validação');document.getElementById('sv-vt').focus();return}
const v={id:uid(),sistema_id:f.dataset.svValForm,texto:texto.slice(0,300),responsavel:(document.getElementById('sv-vr').value||'').trim().slice(0,80),resolvida:false,criado_por:AUTH.user?.id||null};
SV.val.push(v);render();toast('Validação adicionada');await svGravarVal(v)});

// linha 1917 do protótipo
const CF_TIPOS=[['etapa','Etapa'],['botao','Botão'],['decisao','Decisão'],['notificacao','Notificação']];

// linha 1918 do protótipo
const CF_TIPOS_SEL=[...CF_TIPOS,['fim','Fim']];

// linha 1919 do protótipo
const CF_COR_TIPO={etapa:'#2F6BFF',botao:'#0891B2',decisao:'#8B2FD6',notificacao:'#E8590C',inicio:'#2F6BFF',fim:'#E11D8A'};

// linha 1920 do protótipo
const CF_VAL_COR={CONFIRMADO:'#12B981',INFERIDO:'#F59E0B',PENDENTE:'#F43F5E'};

// linha 1921 do protótipo
const CF_DESTAQUES=['#2F6BFF','#12B981','#0891B2','#8B5CF6','#D946EF','#F43F5E','#F59E0B','#475569'];

// linha 1922 do protótipo
const CF_AMBIENTES=[['Faiston One','#2F6BFF'],['App do técnico','#0E9F6E'],['Tiflux','#E8590C'],['WhatsApp','#16A34A'],['SAP Business One','#7C3AED'],['Planilha (Excel)','#0F766E'],['E-mail','#64748B'],['Presencial (campo)','#CA8A04']];

// linha 1923 do protótipo
const CF={edit:null,sel:null,ligar:null,hist:[],amb:false,estado:'',orig:null,novo:false,sujo:false};

// linha 1924 do protótipo
const cfId=()=>'n'+uid().slice(0,6);

// linha 1927 do protótipo
function svNorm(f){f.locais=Array.isArray(f.locais)?f.locais:[];f.nos=Array.isArray(f.nos)?f.nos:[];
const hex=c=>/^#[0-9a-fA-F]{6}$/.test(c||'');f.locais.forEach(l=>{if(!l.id)l.id='l'+uid().slice(0,5);if(!hex(l.cor))l.cor='#64748B';l.nome=String(l.nome||'')});
f.nos.forEach((n,i)=>{if(!n.id)n.id='n'+(i+1);if(!['etapa','botao','decisao','notificacao','inicio','fim'].includes(n.tipo))n.tipo='etapa';if(!CF_VAL_COR[n.val])delete n.val;if(n.onde==null)n.onde='';n.destaque=hex(n.destaque)?n.destaque:''});
if(!Array.isArray(f.arestas)||(!f.arestas.length&&f.nos.length>1)){f.arestas=f.nos.slice(1).map((n,i)=>({de:f.nos[i].id,para:n.id,rot:''}))}
f.direcao=f.direcao==='h'?'h':'v';return f}

// linha 1932 do protótipo
const cfFluxo=()=>CF.edit?SV.f.find(f=>f.id===CF.edit):null;

// linha 1935 do protótipo
function cfTam(n){return n.tipo==='decisao'?{w:210,h:96}:n.tipo==='inicio'?{w:130,h:44}:{w:190,h:56}}

// linha 1936 do protótipo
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

// linha 1955 do protótipo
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

// linha 1967 do protótipo
function cfArestaSvg(e,i,L,f,ed,sel){const a=L.pos[e.de],b=L.pos[e.para];if(!a||!b)return'';const v=L.v,back=L.back.has(e.de+'>'+e.para);let d,lx,ly;
if(back){const xr=v?Math.max(a.x+a.w,b.x+b.w)+46:0,yb=v?0:Math.max(a.y+a.h,b.y+b.h)+46;
if(v){d=`M${a.x+a.w} ${a.y+a.h/2} H${xr} V${b.y+b.h/2} H${b.x+b.w}`;lx=xr;ly=(a.y+b.y+b.h)/2}else{d=`M${a.x+a.w/2} ${a.y+a.h} V${yb} H${b.x+b.w/2} V${b.y+b.h}`;lx=(a.x+b.x+b.w)/2;ly=yb}}
else if(v){const x1=a.x+a.w/2,y1=a.y+a.h,x2=b.x+b.w/2,y2=b.y,ym=y1+Math.max(14,(y2-y1)/2);d=x1===x2?`M${x1} ${y1} V${y2}`:`M${x1} ${y1} V${ym} H${x2} V${y2}`;lx=(x1+x2)/2;ly=x1===x2?(y1+y2)/2:ym}
else{const x1=a.x+a.w,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2,xm=x1+Math.max(14,(x2-x1)/2);d=y1===y2?`M${x1} ${y1} H${x2}`:`M${x1} ${y1} H${xm} V${y2} H${x2}`;lx=y1===y2?(x1+x2)/2:xm;ly=(y1+y2)/2}
const rot=e.rot?`<g class="cf-rot"><rect x="${lx-22}" y="${ly-10}" width="44" height="20" rx="10"/><text x="${lx}" y="${ly}" dy=".35em" text-anchor="middle">${esc(e.rot)}</text></g>`:'';
return`<g class="cf-ed ${sel?'sel':''}" ${ed?`data-cfe="${i}" role="button" tabindex="0" aria-label="Seta${e.rot?' '+esc(e.rot):''}"`:''}><path d="${d}" class="cf-hit"/><path d="${d}" class="cf-ln" marker-end="url(#cf-seta)"/>${rot}</g>`}

// linha 1974 do protótipo
function cfSvg(f,ed){const L=cfLayout(f),sel=CF.sel;
if(!f.nos.length)return'<p class="empty4">Fluxograma vazio. Use "Adicionar" para criar a primeira caixa.</p>';
const arestas=L.es.map(e=>({e,i:f.arestas.indexOf(e)})).map(({e,i})=>cfArestaSvg(e,i,L,f,ed,ed&&sel&&sel.k==='e'&&sel.id===i)).join('');
const nos=f.nos.map(n=>L.pos[n.id]?cfNoSvg(n,L.pos[n.id],f,ed,ed&&sel&&sel.k==='n'&&sel.id===n.id):'').join('');
return`<div class="cf-cv ${ed?'ed':''}" data-cfcv><svg viewBox="0 0 ${Math.max(L.W,260)} ${Math.max(L.H,120)}" width="${Math.max(L.W,260)}" height="${Math.max(L.H,120)}" role="img" aria-label="Fluxograma ${esc(f.titulo)}"><defs><marker id="cf-seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>${arestas}${nos}</svg></div>`}

// linha 1979 do protótipo
function cfLegenda(f){const temVal=f.nos.some(n=>n.val),usados=new Set(f.nos.map(n=>n.onde).filter(Boolean)),l=f.locais.filter(x=>usados.has(x.id));
return`<div class="cf-leg"><span class="cf-lg"><i style="background:linear-gradient(90deg,#2F6BFF,#0B9BE8)"></i>Início</span>${temVal?`<span class="cf-lt">Validação</span><span class="cf-lg"><b class="cf-pt" style="background:#12B981"></b>Confirmado</span><span class="cf-lg"><b class="cf-pt" style="background:#F59E0B"></b>Inferido</span><span class="cf-lg"><b class="cf-pt" style="background:#F43F5E"></b>A confirmar</span>`:''}${l.length?`<span class="cf-lt">Onde acontece</span>${l.map(x=>`<span class="cf-lg"><i style="background:${esc(x.cor)}"></i>${esc(x.nome)}</span>`).join('')}`:''}</div>`}

// linha 1983 do protótipo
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

// linha 1998 do protótipo
function svFluxoCard(f,pode){const ed=CF.edit===f.id&&pode,aberto=SV.abertos.has(f.id);
return`<details class="fl-flow cf-flow ${ed?'editando':''}" data-cf-card="${esc(f.id)}" ${aberto?'open':''}><summary><span class="sy-fh"><span class="cf-tag ${esc(f.rotulo)}">${esc(svRotNome(f.rotulo))}</span>${ed?`<input id="cf-ti" class="ia-in cf-ti" value="${esc(f.titulo)}" data-cft="titulo" maxlength="140" aria-label="Título do fluxograma" autocomplete="off"><select class="sel4 cf-ro" data-cft="rotulo" aria-label="Etiqueta">${SV_ROT.map(([k,n])=>`<option value="${k}" ${f.rotulo===k?'selected':''}>${n}</option>`).join('')}</select>`:`<span class="t"><b>${esc(f.titulo)}</b><small>${f.nos.length} caixa${f.nos.length===1?'':'s'} · fluxo criado no Caderno${f.substitui?' (substitui o gerado)':''}</small></span>`}${pode?`<span class="cf-acts">${ed?`<span class="cf-edit-on">Editando${CF.sujo?' · não salvo':''}</span>`:`<button type="button" class="btn3 sm" data-cf="editar" data-id="${esc(f.id)}">${ic('edit')}Editar aqui</button>`}${svPodeApagarFluxo(f)?(f.substitui?`<button type="button" class="btn3 sm" data-cf="apagar" data-id="${esc(f.id)}" title="Descarta a sua versão e volta ao fluxo gerado do procedimento">${ic('reset')}Voltar ao original</button>`:`<button type="button" class="fx-tool" data-cf="apagar" data-id="${esc(f.id)}" title="Excluir" aria-label="Excluir ${esc(f.titulo)}">${ic('trash')}</button>`):''}</span>`:''}${ed?'':`<span class="sy-ver">Ver fluxo ${ic('right')}</span>`}</span></summary><div class="fl-corpo">${ed?cfBarra(f):''}${cfLegenda(f)}${cfSvg(f,ed)}</div></details>`}

// linha 2000 do protótipo
SV.abertos=SV.abertos||new Set();

// linha 2001 do protótipo
document.addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('cf-auto')&&d.open){const c=d.querySelector('.cf-adiado');const p=lt(d.dataset.cfProc);if(c&&p){const h=document.createElement('div');h.innerHTML=cfCorpoAuto(p,d.dataset.cfBase);c.replaceWith(...h.childNodes)}}
if(d.classList&&d.classList.contains('cf-flow')){const id=d.dataset.cfCard;if(d.open)SV.abertos.add(id);else{SV.abertos.delete(id)}}},true);

// linha 2005 do protótipo
function cfSnap(f){return JSON.stringify({nos:f.nos,arestas:f.arestas,locais:f.locais,direcao:f.direcao})}

// linha 2006 do protótipo
function cfMut(fn,semHist){const f=cfFluxo();if(!f)return;if(!semHist){CF.hist.push(cfSnap(f));if(CF.hist.length>60)CF.hist.shift()}fn(f);cfSujo(f);render()}

// linha 2007 do protótipo
function cfSujo(f){CF.sujo=true;CF.estado='Alterações não salvas';const el=document.getElementById('cf-st');if(el){el.textContent=CF.estado;el.classList.add('sujo')}}

// linha 2008 do protótipo
const cfNovoLocalAmb=()=>CF_AMBIENTES.map(([nome,cor])=>({id:'l'+uid().slice(0,5),nome,cor}));

// linha 2009 do protótipo
const CF_ACAO_TIPO={abrir:'botao',clicar:'botao',preencher:'etapa',selecionar:'etapa',observar:'etapa'};

// linha 2010 do protótipo
function cfDoProc(p){const nos=[{id:'i0',t:'Início',tipo:'inicio',onde:'',destaque:''},...p.steps.map((s,i)=>({id:'s'+(i+1),t:s.title,tipo:CF_ACAO_TIPO[s.action]||'etapa',onde:'',destaque:'',val:s.validation||''})),{id:'fim',t:'Fim',tipo:'fim',onde:'',destaque:''}];
return svNorm({id:'auto-'+String(p.id).replace(/\W/g,'').slice(-8),titulo:p.name,rotulo:'proc',locais:[],nos,arestas:nos.slice(1).map((n,i)=>({de:nos[i].id,para:n.id,rot:''})),direcao:'v'})}

// linha 2012 do protótipo
function cfCorpoAuto(p,base){const f=cfDoProc(p);return`${p.objective?`<p class="fl-obj">${esc(p.objective)}</p>`:''}${cfLegenda(f)}${cfSvg(f,false)}${(p.gaps||[]).length?`<div class="fl-gaps"><b>O que ainda falta confirmar</b><ul>${p.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></div>`:''}<a class="lnk4" href="${pLink(p,base)}">Abrir o passo a passo completo</a>`}

// linha 2013 do protótipo
function svFluxoAuto(p,x,base,pode){const id='auto:'+p.id,aberto=SV.abertos.has(id),d=doneCount(p),n=p.steps.length;
return`<details class="fl-flow cf-flow cf-auto" data-cf-card="${esc(id)}" data-cf-proc="${esc(p.id)}" data-cf-base="${esc(base)}" ${aberto?'open':''}><summary><span class="sy-fh"><span class="cf-tag proc">Procedimento</span><span class="t"><b>${esc(p.name)}</b><small>${n} passos${d?` · ${d}/${n} feitos`:''}${p.system!==x.e.id?` · ligado de ${esc(W(p.system).name)}`:''}</small></span>${badge(overall(p))}${pode?`<span class="cf-acts"><button type="button" class="btn3 sm" data-cf="copia" data-id="${esc(p.id)}" data-sis="${esc(x.e.id)}">${ic('edit')}Editar aqui</button></span>`:''}<span class="sy-ver">Ver fluxo ${ic('right')}</span></span></summary><div class="fl-corpo" data-cf-corpo>${aberto?cfCorpoAuto(p,base):'<div class="cf-adiado"></div>'}</div></details>`}

// linha 2015 do protótipo
function cfCriar(sid,partir){if(CF.edit){toast('Salve ou cancele a edição que está aberta antes de criar outro fluxograma.');return}let f;
if(partir){const b=cfDoProc(partir);f=svNorm({id:uid(),sistema_id:sid,titulo:partir.name,rotulo:'hoje',locais:cfNovoLocalAmb(),nos:b.nos,arestas:b.arestas,direcao:'v',substitui:partir.id,criado_por:AUTH.user?.id||null})}
else{const ini={id:cfId(),t:'Início',tipo:'inicio',onde:'',destaque:''},e1={id:cfId(),t:'Primeiro passo',tipo:'etapa',onde:'',destaque:''};
f=svNorm({id:uid(),sistema_id:sid,titulo:'Novo fluxograma',rotulo:'hoje',locais:cfNovoLocalAmb(),nos:[ini,e1],arestas:[{de:ini.id,para:e1.id,rot:''}],direcao:'v',substitui:'',criado_por:AUTH.user?.id||null})}
const nos=f.nos;
SV.f.push(f);CF.edit=f.id;CF.novo=true;CF.orig=null;CF.sel={k:'n',id:nos[1].id};CF.ligar=null;CF.hist=[];SV.abertos.add(f.id);cfSujo(f);render();setTimeout(()=>document.getElementById('cf-tx')?.focus(),60)}

// linha 2021 do protótipo
function cfAdicionar(f,tipo,de){const n={id:cfId(),t:tipo==='decisao'?'Pergunta?':tipo==='botao'?'Botão':tipo==='notificacao'?'Notificação':'Novo passo',tipo,onde:'',destaque:''};
const base=de?f.nos.find(x=>x.id===de):null;f.nos.push(n);
if(base){const sai=f.arestas.filter(e=>e.de===base.id&&base.tipo!=='decisao');
if(sai.length&&base.tipo!=='decisao'){const alvo=sai[0].para;sai[0].para=n.id;f.arestas.push({de:n.id,para:alvo,rot:''})}
else{const ja=f.arestas.filter(e=>e.de===base.id).length;f.arestas.push({de:base.id,para:n.id,rot:base.tipo==='decisao'?(ja===0?'Sim':ja===1?'Não':''):''})}}
else if(f.nos.length>1){const ult=f.nos[f.nos.length-2];f.arestas.push({de:ult.id,para:n.id,rot:''})}
CF.sel={k:'n',id:n.id};return n}

// linha 2028 do protótipo
function cfExcluirNo(f,id){const ent=f.arestas.filter(e=>e.para===id),sai=f.arestas.filter(e=>e.de===id);
f.arestas=f.arestas.filter(e=>e.de!==id&&e.para!==id);
if(ent.length===1&&sai.length===1&&ent[0].de!==sai[0].para)f.arestas.push({de:ent[0].de,para:sai[0].para,rot:ent[0].rot||''});
f.nos=f.nos.filter(n=>n.id!==id);CF.sel=null;CF.ligar=null}

// linha 2032 do protótipo
const cfCopia=f=>JSON.stringify({titulo:f.titulo,rotulo:f.rotulo,locais:f.locais,nos:f.nos,arestas:f.arestas,direcao:f.direcao});

// linha 2033 do protótipo
function cfFechar(){CF.edit=null;CF.sel=null;CF.ligar=null;CF.hist=[];CF.amb=false;CF.sujo=false;CF.novo=false;CF.orig=null;CF.estado=''}

// linha 2034 do protótipo
async function cfSalvar(){const f=cfFluxo();if(!f)return;
if(String(f.titulo||'').trim().length<2){toast('Dê um título ao fluxograma');document.getElementById('cf-ti')?.focus();return}
if(!f.nos.some(n=>String(n.t||'').trim())){toast('Escreva o texto de pelo menos uma caixa');return}
f.titulo=f.titulo.trim();const ok=await svGravarFluxo(f);
if(ok){cfFechar();toast('Fluxograma salvo');render()}else{CF.estado='Não salvou';const el=document.getElementById('cf-st');if(el)el.textContent=CF.estado}}

// linha 2039 do protótipo
function cfCancelar(){const f=cfFluxo();if(!f){cfFechar();render();return}
if(CF.sujo&&!conf2('Descartar as alterações que ainda não foram salvas? Toque de novo para confirmar.'))return;
if(CF.novo){const i=SV.f.findIndex(x=>x.id===f.id);if(i>=0)SV.f.splice(i,1)}else if(CF.orig){Object.assign(f,JSON.parse(CF.orig))}
cfFechar();render();toast('Alterações descartadas')}

// linha 2043 do protótipo
window.addEventListener('beforeunload',e=>{if(CF.edit&&CF.sujo){e.preventDefault();e.returnValue=''}});

// linha 2044 do protótipo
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

// linha 2076 do protótipo
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset)return;const f=cfFluxo();if(!f)return;
if(t.dataset.cft==='no'&&CF.sel&&CF.sel.k==='n'){const n=f.nos.find(x=>x.id===CF.sel.id);if(n){n.t=t.value;cfSujo(f);cfRedesenhar(f)}}
else if(t.dataset.cft==='rot'&&CF.sel&&CF.sel.k==='e'){const a=f.arestas[CF.sel.id];if(a){a.rot=t.value;cfSujo(f);cfRedesenhar(f)}}
else if(t.dataset.cft==='titulo'){f.titulo=t.value;cfSujo(f)}
else if(t.dataset.cfl!==undefined){const l=f.locais[+t.dataset.cfl];if(l){l[t.dataset.k]=t.value;cfSujo(f);cfRedesenhar(f)}}});

// linha 2082 do protótipo
function cfRedesenhar(f){const cv=document.querySelector('.cf-flow.editando [data-cfcv]'),lg=document.querySelector('.cf-flow.editando .cf-leg');
if(cv){const h=document.createElement('div');h.innerHTML=cfSvg(f,true);cv.replaceWith(h.firstElementChild)}
if(lg){const h=document.createElement('div');h.innerHTML=cfLegenda(f);lg.replaceWith(h.firstElementChild)}}

// linha 2085 do protótipo
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset)return;const f=cfFluxo();if(!f)return;
if(t.dataset.cft==='tipo'&&CF.sel&&CF.sel.k==='n')cfMut(g=>{const n=g.nos.find(x=>x.id===CF.sel.id);if(n)n.tipo=t.value});
else if(t.dataset.cft==='rotulo'){f.rotulo=t.value;cfSujo(f);render()}
else if(t.dataset.cfl!==undefined&&t.dataset.k==='cor'){const l=f.locais[+t.dataset.cfl];if(l){l.cor=t.value;cfSujo(f);render()}}});

// linha 2089 do protótipo
document.addEventListener('keydown',e=>{if(!CF.edit)return;const f=cfFluxo();if(!f)return;const emCampo=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
if(e.key==='Escape'){if(CF.ligar){CF.ligar=null;render()}else if(CF.sel){CF.sel=null;render()}return}
if((e.key==='Delete'||e.key==='Backspace')&&!emCampo&&CF.sel){e.preventDefault();if(CF.sel.k==='n')cfMut(g=>cfExcluirNo(g,CF.sel.id));else cfMut(g=>{g.arestas.splice(CF.sel.id,1);CF.sel=null});return}
if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('[data-cfn],[data-cfe],[data-cf]')&&!emCampo){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
if(e.key==='Enter'&&e.target.id==='cf-tx'){e.preventDefault();const s=CF.sel;if(s&&s.k==='n'){cfMut(g=>cfAdicionar(g,'etapa',s.id));setTimeout(()=>{const x=document.getElementById('cf-tx');if(x){x.focus();x.select()}},50)}}});

