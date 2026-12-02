/*
 * Tela: Biblioteca
 * Rota sugerida: /biblioteca
 * Status: ok
 * Dados (dados/): procedimentos, procedimentos_complementares
 * Origem: js/app.js, funções de entrada: hd4, rdKpisProc, procNovo, iaComposer
 *
 * Este arquivo é referência de comportamento e conteúdo.
 * Recrie a tela como componente React, seguindo docs/diretrizes_desenvolvimento.md.
 * Não copie a estrutura do protótipo.
 *
 * Dependências (ler em referencia/compartilhado.js):
//   - rdProcsTodos (compartilhado.js, linha 725)
//   - GX (compartilhado.js, linha 231)
//   - rdKpis (compartilhado.js, linha 722)
//   - G (compartilhado.js, linha 8)
//   - at (compartilhado.js, linha 8)
//   - WE (compartilhado.js, linha 14)
//   - Xe (compartilhado.js, linha 8)
//   - X (compartilhado.js, linha 8)
//   - J (compartilhado.js, linha 26)
//   - procFiltra (compartilhado.js, linha 761)
//   - lastList (compartilhado.js, linha 134)
//   - PC_POR (compartilhado.js, linha 758)
//   - ST (compartilhado.js, linha 116)
//   - lt (compartilhado.js, linha 44)
//   - DEMO (compartilhado.js, linha 228)
//   - AUTH (compartilhado.js, linha 237)
//   - podeEditar (compartilhado.js, linha 249)
//   - ic (compartilhado.js, linha 155)
//   - contaBox (compartilhado.js, linha 275)
//   - rdQ (compartilhado.js, linha 749)
//   - search (compartilhado.js, linha 78)
//   - select (compartilhado.js, linha 81)
//   - sysOpts (compartilhado.js, linha 87)
//   - selectT (compartilhado.js, linha 84)
//   - valOpts (compartilhado.js, linha 93)
//   - flowOpts (compartilhado.js, linha 90)
//   - IC2 (compartilhado.js, linha 106)
//   - emptyS (compartilhado.js, linha 75)
//   - procCard2 (compartilhado.js, linha 768)
//   - rdPaginas (compartilhado.js, linha 752)
//   - IA (compartilhado.js, linha 240)
//   - iaEditor (compartilhado.js, linha 285)
//   - iaEntrada (compartilhado.js, linha 1139)
//   - iaPrevia (compartilhado.js, linha 1157)
//   - lerGuardado (compartilhado.js, linha 269)
//   - esc (compartilhado.js, linha 23)
//   - Fe (compartilhado.js, linha 29)
//   - MODELOS (compartilhado.js, linha 261)
//   - W (compartilhado.js, linha 38)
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
//   - ot (compartilhado.js, linha 8)
//   - ke (compartilhado.js, linha 8)
//   - D (compartilhado.js, linha 5)
//   - isFav (compartilhado.js, linha 119)
//   - svIds (compartilhado.js, linha 964)
//   - overall (compartilhado.js, linha 50)
//   - K (compartilhado.js, linha 41)
//   - SKEY (compartilhado.js, linha 113)
//   - CFG (compartilhado.js, linha 225)
//   - I3 (compartilhado.js, linha 152)
//   - loginBox (compartilhado.js, linha 282)
//   - doneCount (compartilhado.js, linha 128)
//   - resumeIdx (compartilhado.js, linha 131)
//   - stChip (compartilhado.js, linha 272)
//   - badge (compartilhado.js, linha 69)
//   - dn (compartilhado.js, linha 59)
//   - rdCor (compartilhado.js, linha 746)
//   - VC (compartilhado.js, linha 187)
//   - podeRevisar (compartilhado.js, linha 252)
//   - vidCard (compartilhado.js, linha 1239)
//   - legend4 (compartilhado.js, linha 196)
//   - ACOES5 (compartilhado.js, linha 310)
//   - hmsTxt (compartilhado.js, linha 1236)
//   - ST_L (compartilhado.js, linha 243)
//   - pgGravs (compartilhado.js, linha 1118)
//   - PG (compartilhado.js, linha 1115)
//   - PG_SVG (compartilhado.js, linha 1124)
//   - PG_UP (compartilhado.js, linha 1127)
//   - PG_PEN (compartilhado.js, linha 1133)
//   - PG_SPK (compartilhado.js, linha 1130)
//   - PG_DOC (compartilhado.js, linha 1136)
//   - Z (compartilhado.js, linha 35)
//   - GQ (compartilhado.js, linha 700)
//   - GQ_MODELOS (compartilhado.js, linha 703)
//   - pgFonteNome (compartilhado.js, linha 1121)
//   - AUTOSAVE (compartilhado.js, linha 255)
//   - P (compartilhado.js, linha 258)
//   - SV (compartilhado.js, linha 955)
//   - doneSet (compartilhado.js, linha 122)
//   - isDone (compartilhado.js, linha 125)
//   - ST_C (compartilhado.js, linha 246)
//   - VT (compartilhado.js, linha 17)
//   - gqSalva (compartilhado.js, linha 697)
 * Não incluído: manipuladores de evento e roteamento (render, nav). Implemente as interações pelo comportamento descrito.
 */

// [hd4] linha original 411
const hd4=(eyebrow,title,desc,right='')=>`<header class="h4x"><div><div class="lbl3">${eyebrow}</div><h1>${title}</h1>${desc?`<p>${desc}</p>`:''}</div>${right?`<div class="h4x-r">${right}</div>`:''}</header>`;

// [rdKpisProc] linha original 1443
function rdKpisProc(){const ps=rdProcsTodos(),conf=ps.filter(p=>p.steps.length&&p.steps.every(s=>s.validation==='CONFIRMADO')).length,pend=ps.filter(p=>p.steps.some(s=>s.validation==='PENDENTE')).length,rev=GX.filter(p=>p.status==='em_revisao').length;
return rdKpis([{i:'list',t:'Procedimentos',n:ps.length,s:`${G.length} do catálogo · ${GX.length} do time`,c:'v'},{i:'check',t:'Confirmados',n:conf,s:'100% dos passos',c:'g'},{i:'flag',t:'Com passos a confirmar',n:pend,s:'ainda há pendências',c:'o'},{i:'edit',t:'Em revisão',n:rev,s:'criados pelo time',c:'b'}])}

// [procNovo] linha original 1508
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

// [iaComposer] linha original 575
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
