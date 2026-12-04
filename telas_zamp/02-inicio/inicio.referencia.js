// REFERÊNCIA: trechos copiados do protótipo para a tela 02-inicio. Não roda sozinho.

// linha 200 do protótipo
function homeStrip(q,f){if(f.query||f.system||f.validation||f.flow||f.recording||q.get('fav')==='1')return'';
const prog=G.filter(p=>{const d=doneCount(p);return d>0&&d<p.steps.length}).map(p=>({p,ts:(ST.rec.find(r=>r.id===p.id)||{ts:0}).ts})).sort((a,b)=>b.ts-a.ts).slice(0,5);
const favs=ST.fav.map(lt).filter(Boolean).slice(0,6);
const recs=ST.rec.map(r=>({r,p:lt(r.id)})).filter(x=>x.p).slice(0,6);
if(!prog.length&&!favs.length&&!recs.length)return`<p class="home-tip">Dica: use <kbd>Ctrl K</kbd> para buscar em procedimentos, passos, sistemas, gravações e pendências. Marque ☆ para fixar procedimentos aqui, e marque os passos como feitos para retomar depois.</p>`;
const box=(t,items)=>items.length?`<section class="home-box" aria-label="${t}"><h3>${t}</h3><ul>${items.join('')}</ul></section>`:'';
return`<div class="home">${box('Continuar de onde parou',prog.map(({p})=>{const r=resumeIdx(p);return`<li><button type="button" class="home-link" ${dn({p:p.id,passo:String(r+1)})}><span class="t">${esc(p.name)}</span><span class="m">${doneCount(p)}/${p.steps.length} · passo ${r+1}</span></button></li>`}))}
${box('Favoritos',favs.map(p=>`<li><button type="button" class="home-link" ${dn({p:p.id,passo:String(resumeIdx(p)+1)})}><span aria-hidden="true" style="color:oklch(68% .15 75)">★</span><span class="t">${esc(p.name)}</span><span class="m">${esc(W(p.system).name)}</span></button></li>`))}
${box('Vistos recentemente',recs.map(({r,p})=>`<li><button type="button" class="home-link" ${dn({p:p.id,passo:String(r.passo)})}><span class="t">${esc(p.name)}</span><span class="m">${timeAgo(r.ts)}</span></button></li>`))}</div>`}

// linha 326 do protótipo
let askQ='';

// linha 327 do protótipo
const STOP=new Set('a o e de da do das dos para pra por em no na nos nas um uma uns umas com que como eu meu minha quero preciso fazer ao aos se sobre'.split(' '));

// linha 328 do protótipo
const SYN={acesso:['usuario','login'],login:['usuario','acesso'],usuario:['acesso'],senha:['usuario'],pedir:['solicitar','solicitacao'],solicitar:['pedir','solicitacao'],pedido:['solicitacao','pedir'],fechar:['desmobilizacao'],encerrar:['desmobilizacao'],desmobilizar:['desmobilizacao'],abrir:['abertura'],inaugurar:['inauguracao','abertura'],equipamento:['equipamentos'],saldo:['capex','pep'],chamado:['ritm','chamado'],cartao:['bandeiras','sitef']};

// linha 329 do protótipo
const vars=t=>[t,...(SYN[t]||[])];

// linha 330 do protótipo
function askSearch(text){const terms=J(text).split(/[^a-z0-9]+/).filter(t=>t.length>1&&!STOP.has(t));if(!terms.length)return[];
return G.map(p=>{const FL=[['no nome',J(p.name),5],['na categoria',J([p.category,p.subcategory,...(p.keywords||[]),...(p.path||[])].join(' ')),3],['no sistema',J(W(p.system).name),3],['no objetivo',J(p.objective),2]];let score=0;const hit=new Set(),why=[];
terms.forEach(t=>{const vs=vars(t);const has=h=>vs.some(v=>h.includes(v));let best=0,where='';for(const[w,h,k]of FL)if(has(h)&&k>best){best=k;where=w}if(!best){const i=p.steps.findIndex(s=>has(J([s.title,s.body,s.value].join(' '))));if(i>=0){best=1;where=`no passo ${i+1}`}}if(best){score+=best;hit.add(t);if(!why.includes(where))why.push(where)}});
const all=FL.map(f=>f[1]).join(' | ');for(let i=0;i<terms.length-1;i++){const a=terms[i],b=terms[i+1];if(all.includes(a+' '+b)||all.includes(b+' '+a))score+=8}
return{p,score:score+hit.size*4,hit:hit.size,why,terms:terms.flatMap(vars)}}).filter(r=>r.hit>=Math.max(1,Math.ceil(terms.length/2))).sort((a,b)=>b.hit-a.hit||b.score-a.score).slice(0,5)}

// linha 335 do protótipo
const markT=(txt,terms)=>{let out=esc(txt);const src=J(txt);const seg=[];terms.forEach(t=>{let i=src.indexOf(t);if(i>=0)seg.push([i,i+t.length])});if(!seg.length)return out;seg.sort((a,b)=>a[0]-b[0]);out='';let pos=0;for(const[a,b]of seg){if(a<pos)continue;out+=esc(txt.slice(pos,a))+'<mark>'+esc(txt.slice(a,b))+'</mark>';pos=b}return out+esc(txt.slice(pos))};

// linha 336 do protótipo
const joinPt=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];

// linha 337 do protótipo
function askResults(){if(!askQ.trim())return'';const rs=askSearch(askQ);if(!rs.length)return`<div class="ax-none">Nada encontrado para “${esc(askQ)}”. Tente o nome do sistema (SOMA, Outlook, Excel) ou uma ação (solicitar, consultar, conferir).</div>`;
return`<ol class="ax-list" aria-label="Procedimentos encontrados">${rs.map((r,k)=>{const p=r.p,d=doneCount(p),n=p.steps.length,ri=resumeIdx(p);return`<li class="ax ${k===0?'top':''}"><span class="ax-ic">${esc(W(p.system).name.slice(0,2))}</span><div class="ax-tx"><b>${markT(p.name,r.terms)}</b><small>${esc(W(p.system).name)} · ${n} passos · ${esc(Ge[overall(p)])}${d?` · ${d}/${n} feitos`:''}</small><span class="ax-why">Encontrado ${esc(joinPt(r.why.slice(0,3)))}</span></div><a class="btn3 ${k===0?'pri':''}" href="#/caderno?aba=inicio&p=${encodeURIComponent(p.id)}&passo=${d&&d<n?ri+1:1}">${d&&d<n?`Retomar no ${ri+1}`:'Abrir'}${ic('arrow')}</a></li>`}).join('')}</ol>`}

// linha 339 do protótipo
const ring=(v,n,size=104)=>`<span class="ring3" style="--p:${n?v/n*100:0};--s:${size}px"><b>${v}<small>/${n}</small></b></span>`;

// linha 340 do protótipo | VERSÃO SUBSTITUÍDA por outra mais abaixo no protótipo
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

// linha 1464 do protótipo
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

