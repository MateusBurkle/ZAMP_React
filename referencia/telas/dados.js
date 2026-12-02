/*
 * Tela: Dados e papéis
 * Rota sugerida: /dados
 * Status: ok
 * Dados (dados/): dados_campos, papeis
 * Origem: js/app.js, funções de entrada: tabDados4
 *
 * Este arquivo é referência de comportamento e conteúdo.
 * Recrie a tela como componente React, seguindo docs/diretrizes_desenvolvimento.md.
 * Não copie a estrutura do protótipo.
 *
 * Dependências (ler em referencia/compartilhado.js):
//   - Xe (compartilhado.js, linha 8)
//   - J (compartilhado.js, linha 26)
//   - L (compartilhado.js, linha 8)
//   - V (compartilhado.js, linha 8)
//   - dn (compartilhado.js, linha 59)
//   - hd4 (compartilhado.js, linha 193)
//   - IC2 (compartilhado.js, linha 106)
//   - Pe (compartilhado.js, linha 8)
//   - De (compartilhado.js, linha 8)
//   - ic (compartilhado.js, linha 155)
//   - esc (compartilhado.js, linha 23)
//   - evid (compartilhado.js, linha 72)
//   - lt (compartilhado.js, linha 44)
//   - bt (compartilhado.js, linha 47)
//   - emptyS (compartilhado.js, linha 75)
//   - ini (compartilhado.js, linha 190)
//   - G (compartilhado.js, linha 8)
//   - R (compartilhado.js, linha 8)
//   - at (compartilhado.js, linha 8)
//   - X (compartilhado.js, linha 8)
//   - Oe (compartilhado.js, linha 8)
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
//   - ot (compartilhado.js, linha 8)
//   - ke (compartilhado.js, linha 8)
//   - D (compartilhado.js, linha 5)
//   - I3 (compartilhado.js, linha 152)
//   - HT (compartilhado.js, linha 20)
//   - GX (compartilhado.js, linha 231)
 * Não incluído: manipuladores de evento e roteamento (render, nav). Implemente as interações pelo comportamento descrito.
 */

// [tabDados4] linha original 462
function tabDados4(q){const dq=q.get('dq')??'',fl=Xe.includes(q.get('fluxo'))?q.get('fluxo'):'';const terms=J(dq).split(/\s+/).filter(Boolean);const list=L.filter(e=>{if(fl&&e.flow!==fl)return false;const r=J([e.data,e.source,e.target,e.purpose,e.note,V[e.flow]].join(' '));return terms.every(t=>r.includes(t))});
const fchip=(v,l)=>`<button type="button" class="sg4 ${fl===v?'on':''}" ${dn({fluxo:v||null})}>${l}</button>`;
return hd4('Dados e papéis','Por onde a informação passa',`De onde cada dado vem, para onde vai e quem mexe nele, como visto nas gravações. Nenhum dado real de loja foi guardado.`,`<button type="button" class="btn3 sm" data-act="csv-dados">${IC2.down}Exportar dados</button>`)+
`<nav class="jump4" aria-label="Seções"><button type="button" data-jump="dx-fluxo">Fluxo de dados <b>${L.length}</b></button><button type="button" data-jump="dx-comp">Projeto × Desmobilização <b>${Pe.length}</b></button><button type="button" data-jump="dx-pap">Papéis <b>${De.length}</b></button></nav>
<section id="dx-fluxo" class="sec4"><div class="tb4"><div class="se4">${ic('search')}<input id="dq" type="search" placeholder="Campo, sistema, finalidade… (ex.: loja, PEP, SOMA)" value="${esc(dq)}" aria-label="Pesquisar dados"></div><div class="sgw">${fchip('','Todos')}${Xe.map(f=>fchip(f,esc(V[f]))).join('')}</div></div>
<p class="cap3" role="status">${list.length} de ${L.length} dados</p>
${list.length?`<ul class="fl4">${list.map(e=>`<li><div class="fl-r"><span class="nd">${esc(e.source)}</span><span class="ar"><em>${esc(e.data)}</em></span><span class="nd">${esc(e.target)}</span></div><div class="fl-m"><span>${esc(e.purpose)}</span>${evid(e.evidence)}<span class="b3d mute">${esc(V[e.flow]||'')}</span>${e.note?`<span class="cap3">${esc(e.note)}</span>`:''}${e.procedureId&&lt(e.procedureId)?`<a class="lnk4" href="#/caderno?aba=dados&p=${encodeURIComponent(e.procedureId)}&passo=1">${ic('arrow')}${esc(bt(e.procedureId))}</a>`:''}</div></li>`).join('')}</ul>`:emptyS('Nenhum dado encontrado','Tente outra palavra ou limpe o filtro.')}</section>
<section id="dx-comp" class="sec4"><h2>Projeto × Desmobilização no SOMA</h2><p class="cap3">São formulários diferentes, com fontes e anexos diferentes. Onde a captura não alcançou um campo, a célula diz que não foi visto, em vez de afirmar que não existe.</p>
<div class="cmp4" role="table" aria-label="Comparação Projeto e Desmobilização"><div class="cmp-h" role="row"><span role="columnheader">Aspecto</span><span role="columnheader"><i class="sw4 a"></i>Projeto</span><span role="columnheader"><i class="sw4 b"></i>Desmobilização de Loja</span></div>${Pe.map(t=>`<div class="cmp-r" role="row"><b role="rowheader">${esc(t.aspect)}${evid(t.evidence)}</b><span role="cell" data-l="Projeto">${esc(t.projeto)}</span><span role="cell" data-l="Desmobilização">${esc(t.desmobilizacao)}</span></div>`).join('')}</div></section>
<section id="dx-pap" class="sec4"><h2>Papéis e responsabilidades</h2><div class="call4"><b>Papéis vistos na gravação, não designação formal (VAL-04).</b> Nenhum nome de pessoa foi cadastrado; aprovações e SLAs ainda dependem de um RACI por processo.</div>
<ul class="rl4">${De.map(e=>`<li><div class="rl-h"><span class="av4">${esc(ini(e.role))}</span><b>${esc(e.role)}</b>${evid(e.evidence)}</div><p>${esc(e.what)}</p><dl><div><dt>Indício</dt><dd>${esc(e.clue)}</dd></div><div><dt>Certeza</dt><dd>${esc(e.certainty)}</dd></div></dl></li>`).join('')}</ul></section>`}
