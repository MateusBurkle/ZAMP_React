/*
 * Tela: Implantações
 * Rota sugerida: /implantacoes
 * Status: ok
 * Dados (dados/): lojas em implantação (a definir)
 * Origem: js/app.js, funções de entrada: implView
 *
 * Este arquivo é referência de comportamento e conteúdo.
 * Recrie a tela como componente React, seguindo docs/diretrizes_desenvolvimento.md.
 * Não copie a estrutura do protótipo.
 *
 * Dependências (ler em referencia/compartilhado.js):
//   - ljPode (compartilhado.js, linha 496)
//   - hd4 (compartilhado.js, linha 193)
//   - LJ (compartilhado.js, linha 493)
//   - ic (compartilhado.js, linha 155)
//   - DEMO (compartilhado.js, linha 228)
//   - AUTH (compartilhado.js, linha 237)
//   - contaBox (compartilhado.js, linha 275)
//   - carregarLJ (compartilhado.js, linha 511)
//   - PD (compartilhado.js, linha 787)
//   - carregarPD (compartilhado.js, linha 790)
//   - formLoja (compartilhado.js, linha 530)
//   - impBase (compartilhado.js, linha 806)
//   - impAberta (compartilhado.js, linha 812)
//   - impDias (compartilhado.js, linha 809)
//   - impAtencao (compartilhado.js, linha 818)
//   - pdAbertas (compartilhado.js, linha 800)
//   - pdVencida (compartilhado.js, linha 803)
//   - esc (compartilhado.js, linha 23)
//   - impBrasao (compartilhado.js, linha 840)
//   - impVis (compartilhado.js, linha 830)
//   - ufNome (compartilhado.js, linha 499)
//   - ETAPAS (compartilhado.js, linha 475)
//   - IMP_COR (compartilhado.js, linha 778)
//   - IMP (compartilhado.js, linha 775)
//   - impLinha (compartilhado.js, linha 852)
//   - mapaSvg (compartilhado.js, linha 521)
//   - plural (compartilhado.js, linha 508)
//   - impDonut (compartilhado.js, linha 835)
//   - Fe (compartilhado.js, linha 29)
//   - impRk (compartilhado.js, linha 846)
//   - impPendencias (compartilhado.js, linha 856)
//   - RISCOS (compartilhado.js, linha 478)
//   - IMPSIT (compartilhado.js, linha 481)
//   - podeEditar (compartilhado.js, linha 249)
//   - I3 (compartilhado.js, linha 152)
//   - CFG (compartilhado.js, linha 225)
//   - loginBox (compartilhado.js, linha 282)
//   - ufsOrdem (compartilhado.js, linha 502)
//   - BR (compartilhado.js, linha 466)
//   - SITS (compartilhado.js, linha 469)
//   - hojeISO (compartilhado.js, linha 337)
//   - impAntes (compartilhado.js, linha 815)
//   - pdDe (compartilhado.js, linha 797)
//   - rdCor (compartilhado.js, linha 746)
//   - ini (compartilhado.js, linha 190)
//   - impEt (compartilhado.js, linha 843)
//   - impSi (compartilhado.js, linha 849)
//   - bucket (compartilhado.js, linha 505)
//   - R (compartilhado.js, linha 8)
//   - riscoNome (compartilhado.js, linha 490)
//   - pendCatNome (compartilhado.js, linha 784)
//   - PEND_CAT (compartilhado.js, linha 781)
//   - isoDe (compartilhado.js, linha 334)
//   - etapaNome (compartilhado.js, linha 487)
//   - impSitNome (compartilhado.js, linha 484)
//   - G (compartilhado.js, linha 8)
//   - at (compartilhado.js, linha 8)
//   - X (compartilhado.js, linha 8)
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
//   - pad2 (compartilhado.js, linha 331)
 * Não incluído: manipuladores de evento e roteamento (render, nav). Implemente as interações pelo comportamento descrito.
 */

// [implView] linha original 1630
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
