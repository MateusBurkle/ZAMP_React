// REFERÊNCIA: trechos copiados do protótipo para a tela 04-procedimento-etapas. Não roda sozinho.

// linha 89 do protótipo
function demoLinks(p){if(p.videos.length)return p.videos.flatMap(v=>{const t=KT[v.part];return t===undefined?[]:[{recording:K(p),seconds:t+(v.startSeconds??0)}]});const m=p.timeRange&&/^(\d{2}:\d{2}:\d{2})/.exec(p.timeRange);return m?[{recording:K(p),seconds:z(m[1])}]:[]}

// linha 90 do protótipo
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

// linha 211 do protótipo
function procActions(p,c){const fav=isFav(p.id);return`<div class="proc-actions"><button type="button" class="btn btn-outline btn-sm" data-act="fav" data-id="${esc(p.id)}" aria-pressed="${fav}">${fav?'★ Favorito':'☆ Favoritar'}</button><button type="button" class="btn btn-outline btn-sm" data-act="copy-link">${IC2.link}Copiar link deste passo</button><button type="button" class="btn btn-outline btn-sm" data-act="print" data-id="${esc(p.id)}">${IC2.print}Imprimir / PDF</button>${doneCount(p)?`<button type="button" class="btn btn-ghost btn-sm" data-act="reset" data-id="${esc(p.id)}">Reiniciar progresso</button>`:''}</div>`}

// linha 212 do protótipo
function execBar(p,c){const n=p.steps.length,d=isDone(p.id,c),last=c===n-1,all=doneCount(p)===n;
return`${all?`<div class="finish" role="status">${IC2.check}<p><span class="font-medium">Procedimento concluído.</span> Todos os ${n} passos foram marcados como feitos neste navegador.</p></div>`:''}<div class="exec"><button class="btn btn-outline" ${dn({passo:String(c)})} ${c===0?'disabled':''}>${IC.back}Anterior</button><button type="button" class="done-chip" data-act="done" data-id="${esc(p.id)}" data-i="${c}" aria-pressed="${d}">${d?IC2.check+'Feito':'Marcar como feito'}</button><span class="grow"></span>${last?(d?'':`<button class="btn btn-success" data-act="done-next" data-id="${esc(p.id)}" data-i="${c}">${IC2.check}Concluir procedimento</button>`):`<button class="btn" data-act="done-next" data-id="${esc(p.id)}" data-i="${c}">${d?'Próximo':'Feito e próximo'}${IC.next}</button>`}<p class="kbd-hint"><span><kbd>←</kbd> <kbd>→</kbd> navegar</span><span><kbd>M</kbd> marcar feito</span><span><kbd>Ctrl K</kbd> buscar</span></p></div>`}

// linha 363 do protótipo | VERSÃO SUBSTITUÍDA por outra mais abaixo no protótipo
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

// linha 2206 do protótipo
const AN={max:20*1024*1024,bucket:'anexos-procedimentos',c:{},carregando:{},subindo:{},erro:{},ok:false,avisou:false};

// linha 2207 do protótipo
const AN_EXT=['pdf','png','jpg','jpeg','webp','gif','doc','docx','xls','xlsx','ppt','pptx','txt','csv'];

// linha 2208 do protótipo
const anTam=n=>n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1).replace('.',',')+' MB';

// linha 2209 do protótipo
const anData=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('pt-BR')};

// linha 2210 do protótipo
const anExt=n=>((String(n).match(/\.([A-Za-z0-9]+)$/)||[])[1]||'').toLowerCase();

// linha 2211 do protótipo
const anPode=()=>DEMO||podeEditar();

// linha 2212 do protótipo
const anPodeApagar=a=>DEMO||AUTH.papel==='admin'||!!(AUTH.user&&a.criado_por===AUTH.user.id);

// linha 2213 do protótipo
const anLimpa=n=>String(n).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9._-]+/g,'_').slice(-90);

// linha 2214 do protótipo
const anMsg=e=>{const m=String((e&&e.message)||e||'');
if(/relation|does not exist|schema cache|bucket not found/i.test(m))return'O banco ainda não está preparado para anexos. Aplique a migração 20261118120000 no Supabase.';
if(/row-level security|policy|not allowed|unauthorized|permission/i.test(m))return'Seu perfil não tem permissão para esta ação com anexos.';
if(/mime|type/i.test(m))return'Este tipo de arquivo não é aceito.';
if(/size|too large|exceed/i.test(m))return'O arquivo passa do limite de 20 MB.';
return'Não foi possível concluir: '+m};

// linha 2220 do protótipo
const anIcone='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>';

// linha 2221 do protótipo
const anClip='<svg class="fz-i" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.4a1.7 1.7 0 0 1-2.4-2.4L15 7"/></svg>';

// linha 2222 do protótipo
function anBox(p){return`<div class="fx-box an-box" data-an-box="${esc(p.id)}">${anInner(p.id)}</div>`}

// linha 2223 do protótipo
function anInner(id){const l=AN.c[id],pode=anPode();
const lista=l===undefined?'<p class="cap3" role="status">Carregando anexos…</p>':l.length?`<ul class="an-list">${l.map(a=>`<li class="an-it"><span class="an-ext">${esc((anExt(a.nome)||'arq').slice(0,4))}</span><span class="an-nm"><b>${esc(a.nome)}</b><small>${anTam(a.tamanho||0)}${a.criado_em?' · '+anData(a.criado_em):''}</small></span><span class="an-ac"><button type="button" class="btn3 sm" data-an="abrir" data-id="${esc(a.id)}">Abrir</button><button type="button" class="btn3 sm" data-an="baixar" data-id="${esc(a.id)}">Baixar</button>${anPodeApagar(a)?`<button type="button" class="btn3 sm an-rm" data-an="apagar" data-id="${esc(a.id)}" aria-label="Excluir o anexo ${esc(a.nome)}">Excluir</button>`:''}</span></li>`).join('')}</ul>`:'<p class="cap3">Nenhum anexo neste procedimento.</p>';
const envio=!pode?'<p class="cap3">Seu perfil só consulta os anexos. Para enviar, peça acesso de editor.</p>':
`<label class="an-ck"><input type="checkbox" id="an-ok" ${AN.ok?'checked':''}><span>Confirmo que o arquivo <b>não tem dados pessoais</b> nem informações de clientes ou lojas que não possam ser vistas por todo o time.</span></label>
<label class="gv-drop an-drop ${AN.ok&&!AN.subindo[id]?'':'off'}" for="an-f" data-an-drop><span class="gv-dic">${anIcone}</span><span class="gv-dtx"><b>${AN.subindo[id]?'Enviando…':'Anexar arquivo'}</b><small>${AN.ok?'Clique aqui ou arraste (PDF, imagem, Word, Excel, PowerPoint ou texto, até 20 MB)':'Marque a confirmação acima para liberar o envio'}</small></span><input id="an-f" class="gv-fin" type="file" accept=".${AN_EXT.join(',.')}" ${AN.ok&&!AN.subindo[id]?'':'disabled'}></label>
${DEMO?'<p class="cap3">Modo demonstração: os anexos ficam só nesta sessão do navegador.</p>':''}`;
return`<h2>${anClip}Anexos e consultas</h2>${lista}${envio}`}

// linha 2230 do protótipo
function anPinta(id){document.querySelectorAll('[data-an-box]').forEach(b=>{if(b.dataset.anBox===id)b.innerHTML=anInner(id)})}

// linha 2231 do protótipo
async function anCarrega(id){if(AN.c[id]!==undefined||AN.carregando[id])return;AN.carregando[id]=1;
if(DEMO||!SB||!AUTH.user)AN.c[id]=[];
else{try{const r=await SB.from('procedimento_anexos').select('*').eq('proc_id',id).order('criado_em',{ascending:false});if(r.error)throw r.error;AN.c[id]=r.data}
catch(e){AN.c[id]=[];if(!AN.avisou){AN.avisou=true;toast(anMsg(e))}}}
delete AN.carregando[id];anPinta(id)}

// linha 2236 do protótipo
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

// linha 2249 do protótipo
async function anAbrir(id,aid,baixar){const a=(AN.c[id]||[]).find(x=>x.id===aid);if(!a)return;
if(a.demo){const l=document.createElement('a');l.href=a.url;l.target='_blank';l.rel='noopener';if(baixar)l.download=a.nome;document.body.appendChild(l);l.click();l.remove();return}
const w=baixar?null:window.open('about:blank','_blank');
try{const r=await SB.storage.from(AN.bucket).createSignedUrl(a.caminho,120,baixar?{download:a.nome}:undefined);if(r.error)throw r.error;
if(w)w.location.href=r.data.signedUrl;else{const l=document.createElement('a');l.href=r.data.signedUrl;l.target='_blank';l.rel='noopener';document.body.appendChild(l);l.click();l.remove()}}
catch(e){if(w)w.close();toast(anMsg(e))}}

// linha 2255 do protótipo
async function anApagar(id,aid){const a=(AN.c[id]||[]).find(x=>x.id===aid);if(!a)return;if(!conf2('Excluir este anexo? Não tem volta.'))return;
if(!a.demo&&!DEMO){try{const r=await SB.from('procedimento_anexos').delete().eq('id',aid);if(r.error)throw r.error;await SB.storage.from(AN.bucket).remove([a.caminho])}catch(e){toast(anMsg(e));return}}
else if(a.url)URL.revokeObjectURL(a.url);
AN.c[id]=AN.c[id].filter(x=>x.id!==aid);anPinta(id);toast('Anexo excluído.')}

// linha 2259 do protótipo
document.addEventListener('click',e=>{const b=e.target.closest('[data-an]');if(!b)return;const box=b.closest('[data-an-box]');if(!box)return;const id=box.dataset.anBox,a=b.dataset.an;
if(a==='abrir')anAbrir(id,b.dataset.id,false);else if(a==='baixar')anAbrir(id,b.dataset.id,true);else if(a==='apagar')anApagar(id,b.dataset.id)});

// linha 2261 do protótipo
document.addEventListener('change',e=>{const t=e.target;if(t.id==='an-ok'){AN.ok=t.checked;const box=t.closest('[data-an-box]');if(box)anPinta(box.dataset.anBox);return}
if(t.id==='an-f'){const box=t.closest('[data-an-box]'),f=t.files&&t.files[0];t.value='';if(box&&f)anEnviar(box.dataset.anBox,f)}});

// linha 2263 do protótipo
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('[data-an-drop]');if(d&&!d.classList.contains('off')){e.preventDefault();d.classList.add('arrasta')}});

// linha 2264 do protótipo
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('[data-an-drop]');if(d)d.classList.remove('arrasta')});

// linha 2265 do protótipo
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('[data-an-drop]');if(!d)return;e.preventDefault();d.classList.remove('arrasta');
const box=d.closest('[data-an-box]'),f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(!box||!f)return;
if(!AN.ok){toast('Marque a confirmação de que o arquivo não tem dados pessoais.');return}anEnviar(box.dataset.anBox,f)});

// linha 2268 do protótipo
const _anRender=render;

// linha 2268 do protótipo
render=function(){_anRender.apply(this,arguments);document.querySelectorAll('[data-an-box]').forEach(b=>anCarrega(b.dataset.anBox))};

// linha 2273 do protótipo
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

// linha 2294 do protótipo
const fzS=(k,s=20,cl='')=>`<svg class="fz-i ${cl}" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FZ[k]}</svg>`;

// linha 2295 do protótipo
const fzV={CONFIRMADO:['ok','check'],INFERIDO:['warn','clock'],PENDENTE:['bad','bad']};

// linha 2296 do protótipo
const fzRot={abrir:'Abrir',clicar:'Clicar em',selecionar:'Selecionar',preencher:'Preencher com',observar:'Observar'};

// linha 2297 do protótipo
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

// linha 2345 do protótipo
document.addEventListener('click',e=>{document.querySelectorAll('details.fz-menu[open]').forEach(m=>{if(!m.contains(e.target)||e.target.closest('.fz-mi'))m.open=false})});

// linha 2366 do protótipo
const VL={m:{},ok:false,carregando:false,busy:false,com:{},demo:'po-val-demo'};

// linha 2367 do protótipo
const vlPode=()=>DEMO||podeRevisar();

// linha 2368 do protótipo
const vlChave=(id,i)=>id+'|'+i;

// linha 2369 do protótipo
const vlData=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('pt-BR')};

// linha 2370 do protótipo
function vlAplica(){G.forEach(p=>p.steps.forEach((s,i)=>{if(s._v0===undefined)s._v0=s.validation;const r=VL.m[vlChave(p.id,i)];
if(r){s.validation=r.estado;s.valNome=r.validado_nome||'';s.valEm=r.validado_em;s.valCom=r.comentario||''}else{s.validation=s._v0;s.valNome='';s.valEm=null;s.valCom=''}}))}

// linha 2372 do protótipo
async function vlCarrega(){if(VL.ok||VL.carregando)return;VL.carregando=true;
try{if(DEMO){let l={};try{l=JSON.parse(localStorage.getItem(VL.demo)||'{}')}catch(e){}VL.m=l}
else if(SB&&AUTH.user){const r=await SB.from('passo_validacoes').select('*');if(r.error)throw r.error;VL.m={};r.data.forEach(x=>{VL.m[vlChave(x.proc_id,x.passo)]=x})}
else{VL.carregando=false;return}
VL.ok=true;vlAplica()}catch(e){VL.ok=true;VL.falha=1}
VL.carregando=false;render()}

// linha 2378 do protótipo
const vlMsg=e=>{const m=String((e&&e.message)||e||'');
if(/relation|does not exist|schema cache/i.test(m))return'O banco ainda não está preparado para validar passos. Aplique a migração 20261120120000 no Supabase.';
if(/row-level security|policy|not allowed|permission|Somente revisores/i.test(m))return'Somente revisor ou admin confirma passos.';
return'Não foi possível salvar: '+m};

// linha 2382 do protótipo
const _vlRender=render;

// linha 2382 do protótipo
render=function(){_vlRender.apply(this,arguments);if(!VL.ok&&!VL.carregando&&(DEMO||(AUTH.user&&AUTH.pronto)))vlCarrega()};

// linha 2384 do protótipo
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

// linha 2399 do protótipo
function vlProc(id){return id.startsWith('IA:')?GX.find(x=>x.id===id):G.find(x=>x.id===id)}

// linha 2401 do protótipo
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

// linha 2411 do protótipo
document.addEventListener('input',e=>{const t=e.target;if(t&&t.hasAttribute&&t.hasAttribute('data-vl-com')){const b=document.querySelector('[data-vl][data-id]');if(b)VL.com[vlChave(b.dataset.id,b.dataset.i)]=t.value}});

// linha 2412 do protótipo
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-vl]');if(!b||VL.busy)return;
const p=vlProc(b.dataset.id),i=+b.dataset.i,est=b.dataset.vl;if(!p||!vlPode())return;
const com=((document.getElementById('vl-com')||{}).value||'').trim();
if(est==='CONFIRMADO'&&!conf2('Confirmar este passo?'))return;
VL.busy=true;render();
try{await vlGrava(p,i,est,com);delete VL.com[vlChave(p.id,i)];toast(est==='CONFIRMADO'?'Passo confirmado.':'Passo atualizado.')}
catch(er){toast(vlMsg(er))}
VL.busy=false;render()});

// linha 2421 do protótipo
function vlHash(t,b,a,v){return[t,b,a,v].map(x=>String(x==null?'':x).trim()).join('\u0001')}

// linha 2422 do protótipo
function vlSalva(p){const mud=p._h!==undefined&&p.validacao==='CONFIRMADO'&&p._h!==vlHash(p.titulo,p.descricao,p.acao,p.valor);
const val=mud?'INFERIDO':p.validacao;
if(val!=='CONFIRMADO')return{validacao:val,validado_nome:null,validado_em:null,validado_com:null};
return{validacao:val,validado_nome:p.validado_nome||AUTH.nome||null,validado_em:p.validado_em||new Date().toISOString(),validado_com:p.validado_com||null}}

