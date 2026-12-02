/*
 * Tela: Demandas
 * Rota sugerida: /demandas
 * Status: ok
 * Dados (dados/): a definir
 * Origem: js/app.js, funções de entrada: demandasView
 *
 * Este arquivo é referência de comportamento e conteúdo.
 * Recrie a tela como componente React, seguindo docs/diretrizes_desenvolvimento.md.
 * Não copie a estrutura do protótipo.
 *
 * Dependências (ler em referencia/compartilhado.js):
//   - DM (compartilhado.js, linha 325)
//   - hd4 (compartilhado.js, linha 193)
//   - DEMO (compartilhado.js, linha 228)
//   - AUTH (compartilhado.js, linha 237)
//   - contaBox (compartilhado.js, linha 275)
//   - carregarDM (compartilhado.js, linha 373)
//   - dmPode (compartilhado.js, linha 343)
//   - quadroAtual (compartilhado.js, linha 355)
//   - todosCartoes (compartilhado.js, linha 361)
//   - atrasado (compartilhado.js, linha 352)
//   - esc (compartilhado.js, linha 23)
//   - rdKpisDem (compartilhado.js, linha 736)
//   - ic (compartilhado.js, linha 155)
//   - podeExcluirQ (compartilhado.js, linha 387)
//   - quadroHtml (compartilhado.js, linha 420)
//   - dmMinhas (compartilhado.js, linha 427)
//   - dmCalendario (compartilhado.js, linha 432)
//   - dmModal (compartilhado.js, linha 443)
//   - CFG (compartilhado.js, linha 225)
//   - loginBox (compartilhado.js, linha 282)
//   - DEMO_KEY (compartilhado.js, linha 370)
//   - SB (compartilhado.js, linha 234)
//   - toast (compartilhado.js, linha 140)
//   - dmRender (compartilhado.js, linha 383)
//   - podeEditar (compartilhado.js, linha 249)
//   - hojeISO (compartilhado.js, linha 337)
//   - rdKpis (compartilhado.js, linha 722)
//   - I3 (compartilhado.js, linha 152)
//   - listasDe (compartilhado.js, linha 358)
//   - listaHtml (compartilhado.js, linha 414)
//   - isoDe (compartilhado.js, linha 334)
//   - ehMeu (compartilhado.js, linha 349)
//   - passa (compartilhado.js, linha 402)
//   - meuNome (compartilhado.js, linha 340)
//   - linhaCartao (compartilhado.js, linha 424)
//   - ini (compartilhado.js, linha 190)
//   - pad2 (compartilhado.js, linha 331)
//   - Fe (compartilhado.js, linha 29)
//   - cartaoPorId (compartilhado.js, linha 364)
//   - ck (compartilhado.js, linha 146)
//   - GX (compartilhado.js, linha 231)
//   - G (compartilhado.js, linha 8)
//   - etqDe (compartilhado.js, linha 393)
//   - chipEtq (compartilhado.js, linha 396)
//   - iniciais (compartilhado.js, linha 367)
//   - chipPrazo (compartilhado.js, linha 399)
//   - CORES (compartilhado.js, linha 319)
//   - COR_ESC (compartilhado.js, linha 322)
//   - lt (compartilhado.js, linha 44)
//   - podeExcluir (compartilhado.js, linha 390)
//   - toastT (compartilhado.js, linha 137)
//   - cartaoHtml (compartilhado.js, linha 405)
//   - souEu (compartilhado.js, linha 346)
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
 * Não incluído: manipuladores de evento e roteamento (render, nav). Implemente as interações pelo comportamento descrito.
 */

// [demandasView] linha original 784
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
