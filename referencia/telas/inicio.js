/*
 * Tela: Início
 * Rota sugerida: /
 * Status: ok
 * Dados (dados/): procedimentos, sistemas
 * Origem: js/app.js, funções de entrada: homeView
 *
 * Este arquivo é referência de comportamento e conteúdo.
 * Recrie a tela como componente React, seguindo docs/diretrizes_desenvolvimento.md.
 * Não copie a estrutura do protótipo.
 *
 * Dependências (ler em referencia/compartilhado.js):
//   - DEMO (compartilhado.js, linha 228)
//   - AUTH (compartilhado.js, linha 237)
//   - DM (compartilhado.js, linha 325)
//   - carregarDM (compartilhado.js, linha 373)
//   - rdProcsTodos (compartilhado.js, linha 725)
//   - rdPassos (compartilhado.js, linha 728)
//   - G (compartilhado.js, linha 8)
//   - at (compartilhado.js, linha 8)
//   - todosCartoes (compartilhado.js, linha 361)
//   - quadroAtual (compartilhado.js, linha 355)
//   - listasDe (compartilhado.js, linha 358)
//   - ST (compartilhado.js, linha 116)
//   - lt (compartilhado.js, linha 44)
//   - rdKpis (compartilhado.js, linha 722)
//   - GX (compartilhado.js, linha 231)
//   - X (compartilhado.js, linha 8)
//   - hd4 (compartilhado.js, linha 193)
//   - esc (compartilhado.js, linha 23)
//   - today (compartilhado.js, linha 143)
//   - ic (compartilhado.js, linha 155)
//   - askQ (compartilhado.js, linha 158)
//   - askResults (compartilhado.js, linha 183)
//   - rdBarras (compartilhado.js, linha 740)
//   - donut (compartilhado.js, linha 221)
//   - W (compartilhado.js, linha 38)
//   - rdAgo (compartilhado.js, linha 743)
//   - atrasado (compartilhado.js, linha 352)
//   - CFG (compartilhado.js, linha 225)
//   - DEMO_KEY (compartilhado.js, linha 370)
//   - SB (compartilhado.js, linha 234)
//   - toast (compartilhado.js, linha 140)
//   - dmRender (compartilhado.js, linha 383)
//   - R (compartilhado.js, linha 8)
//   - L (compartilhado.js, linha 8)
//   - De (compartilhado.js, linha 8)
//   - Oe (compartilhado.js, linha 8)
//   - Pe (compartilhado.js, linha 8)
//   - et (compartilhado.js, linha 8)
//   - tt (compartilhado.js, linha 8)
//   - I (compartilhado.js, linha 8)
//   - F (compartilhado.js, linha 8)
//   - Ne (compartilhado.js, linha 8)
//   - je (compartilhado.js, linha 8)
//   - Ge (compartilhado.js, linha 8)
//   - Ke (compartilhado.js, linha 8)
//   - qe (compartilhado.js, linha 8)
//   - Je (compartilhado.js, linha 8)
//   - Ze (compartilhado.js, linha 8)
//   - Ae (compartilhado.js, linha 8)
//   - V (compartilhado.js, linha 8)
//   - Xe (compartilhado.js, linha 8)
//   - ot (compartilhado.js, linha 8)
//   - ke (compartilhado.js, linha 8)
//   - D (compartilhado.js, linha 5)
//   - SKEY (compartilhado.js, linha 113)
//   - I3 (compartilhado.js, linha 152)
//   - askSearch (compartilhado.js, linha 170)
//   - doneCount (compartilhado.js, linha 128)
//   - resumeIdx (compartilhado.js, linha 131)
//   - markT (compartilhado.js, linha 177)
//   - overall (compartilhado.js, linha 50)
//   - joinPt (compartilhado.js, linha 180)
//   - hojeISO (compartilhado.js, linha 337)
//   - toastT (compartilhado.js, linha 137)
//   - J (compartilhado.js, linha 26)
//   - STOP (compartilhado.js, linha 161)
//   - vars (compartilhado.js, linha 167)
//   - doneSet (compartilhado.js, linha 122)
//   - isDone (compartilhado.js, linha 125)
//   - isoDe (compartilhado.js, linha 334)
//   - SYN (compartilhado.js, linha 164)
//   - pad2 (compartilhado.js, linha 331)
 * Não incluído: manipuladores de evento e roteamento (render, nav). Implemente as interações pelo comportamento descrito.
 */

// [homeView] linha original 1455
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
