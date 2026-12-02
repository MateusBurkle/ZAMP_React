/*
 * Tela: Procedimento (detalhe)
 * Rota sugerida: /biblioteca/:id
 * Status: ok
 * Dados (dados/): procedimentos, capturas, validacoes
 * Origem: js/app.js, funções de entrada: focusView
 *
 * Este arquivo é referência de comportamento e conteúdo.
 * Recrie a tela como componente React, seguindo docs/diretrizes_desenvolvimento.md.
 * Não copie a estrutura do protótipo.
 *
 * Dependências (ler em referencia/compartilhado.js):
//   - F (compartilhado.js, linha 8)
//   - isDone (compartilhado.js, linha 125)
//   - doneCount (compartilhado.js, linha 128)
//   - isFav (compartilhado.js, linha 119)
//   - demoLinks (compartilhado.js, linha 103)
//   - nrec (compartilhado.js, linha 53)
//   - K (compartilhado.js, linha 41)
//   - chaptersOf (compartilhado.js, linha 56)
//   - z (compartilhado.js, linha 32)
//   - Ge (compartilhado.js, linha 8)
//   - esc (compartilhado.js, linha 23)
//   - fzS (compartilhado.js, linha 1227)
//   - captureFig (compartilhado.js, linha 99)
//   - dn (compartilhado.js, linha 59)
//   - iaTools (compartilhado.js, linha 316)
//   - fzV (compartilhado.js, linha 1230)
//   - W (compartilhado.js, linha 38)
//   - fzRot (compartilhado.js, linha 1233)
//   - ic (compartilhado.js, linha 155)
//   - jlink (compartilhado.js, linha 62)
//   - Z (compartilhado.js, linha 35)
//   - iaOrigemBox (compartilhado.js, linha 313)
//   - Fe (compartilhado.js, linha 29)
//   - Ae (compartilhado.js, linha 8)
//   - anInner (compartilhado.js, linha 1195)
//   - vlCard (compartilhado.js, linha 1256)
//   - G (compartilhado.js, linha 8)
//   - R (compartilhado.js, linha 8)
//   - at (compartilhado.js, linha 8)
//   - X (compartilhado.js, linha 8)
//   - L (compartilhado.js, linha 8)
//   - De (compartilhado.js, linha 8)
//   - Oe (compartilhado.js, linha 8)
//   - Pe (compartilhado.js, linha 8)
//   - et (compartilhado.js, linha 8)
//   - tt (compartilhado.js, linha 8)
//   - I (compartilhado.js, linha 8)
//   - Ne (compartilhado.js, linha 8)
//   - je (compartilhado.js, linha 8)
//   - Ke (compartilhado.js, linha 8)
//   - qe (compartilhado.js, linha 8)
//   - Je (compartilhado.js, linha 8)
//   - Ze (compartilhado.js, linha 8)
//   - V (compartilhado.js, linha 8)
//   - Xe (compartilhado.js, linha 8)
//   - ot (compartilhado.js, linha 8)
//   - ke (compartilhado.js, linha 8)
//   - D (compartilhado.js, linha 5)
//   - doneSet (compartilhado.js, linha 122)
//   - ST (compartilhado.js, linha 116)
//   - KT (compartilhado.js, linha 11)
//   - FZ (compartilhado.js, linha 1204)
//   - hl (compartilhado.js, linha 149)
//   - IC (compartilhado.js, linha 96)
//   - DEMO (compartilhado.js, linha 228)
//   - AUTH (compartilhado.js, linha 237)
//   - podeRevisar (compartilhado.js, linha 252)
//   - stChip (compartilhado.js, linha 272)
//   - podeEditar (compartilhado.js, linha 249)
//   - I3 (compartilhado.js, linha 152)
//   - AN (compartilhado.js, linha 1168)
//   - anPode (compartilhado.js, linha 1183)
//   - anExt (compartilhado.js, linha 1180)
//   - anTam (compartilhado.js, linha 1174)
//   - anData (compartilhado.js, linha 1177)
//   - anPodeApagar (compartilhado.js, linha 1186)
//   - anIcone (compartilhado.js, linha 1189)
//   - AN_EXT (compartilhado.js, linha 1171)
//   - anClip (compartilhado.js, linha 1192)
//   - vlPode (compartilhado.js, linha 1247)
//   - vlData (compartilhado.js, linha 1253)
//   - VL (compartilhado.js, linha 1244)
//   - vlChave (compartilhado.js, linha 1250)
//   - SKEY (compartilhado.js, linha 113)
//   - J (compartilhado.js, linha 26)
//   - CFG (compartilhado.js, linha 225)
//   - ST_C (compartilhado.js, linha 246)
//   - ST_L (compartilhado.js, linha 243)
 * Não incluído: manipuladores de evento e roteamento (render, nav). Implemente as interações pelo comportamento descrito.
 */

// [focusView] linha original 2288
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
