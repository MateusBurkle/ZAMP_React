/*
 * Tela: Pendências
 * Rota sugerida: /pendencias
 * Status: a confirmar: tela própria?
 * Dados (dados/): validacoes
 * Origem: js/app.js, funções de entrada: tabPendencias4
 *
 * Este arquivo é referência de comportamento e conteúdo.
 * Recrie a tela como componente React, seguindo docs/diretrizes_desenvolvimento.md.
 * Não copie a estrutura do protótipo.
 *
 * Dependências (ler em referencia/compartilhado.js):
//   - G (compartilhado.js, linha 8)
//   - hd4 (compartilhado.js, linha 193)
//   - IC2 (compartilhado.js, linha 106)
//   - Oe (compartilhado.js, linha 8)
//   - esc (compartilhado.js, linha 23)
//   - legend4 (compartilhado.js, linha 196)
//   - W (compartilhado.js, linha 38)
//   - VC (compartilhado.js, linha 187)
//   - Ge (compartilhado.js, linha 8)
//   - R (compartilhado.js, linha 8)
//   - at (compartilhado.js, linha 8)
//   - X (compartilhado.js, linha 8)
//   - L (compartilhado.js, linha 8)
//   - De (compartilhado.js, linha 8)
//   - Pe (compartilhado.js, linha 8)
//   - et (compartilhado.js, linha 8)
//   - tt (compartilhado.js, linha 8)
//   - I (compartilhado.js, linha 8)
//   - F (compartilhado.js, linha 8)
//   - Ne (compartilhado.js, linha 8)
//   - je (compartilhado.js, linha 8)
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

// [tabPendencias4] linha original 475
function tabPendencias4(){const sev=[['alta','Alta'],['média','Média'],['baixa','Baixa']];const withGaps=G.filter(p=>p.gaps&&p.gaps.length).sort((a,b)=>b.gaps.length-a.gaps.length);const gapN=withGaps.reduce((s,p)=>s+p.gaps.length,0);const toConf=G.reduce((s,p)=>s+p.steps.filter(x=>x.validation!=='CONFIRMADO').length,0);
return hd4('O que falta','Validações e lacunas em aberto','Nada muda de estado por aqui: fechar uma pendência exige fonte autorizada, evidência e atualização da documentação versionada.',`<button type="button" class="btn3 sm" data-act="csv-pend">${IC2.down}Exportar pendências</button>`)+
`<dl class="kp4 big"><div><dt>Validações abertas</dt><dd>${Oe.length}</dd><small>${Oe.filter(v=>v.severity==='alta').length} de prioridade alta</small></div><div><dt>Lacunas registradas</dt><dd>${gapN}</dd><small>em ${withGaps.length} procedimentos</small></div><div><dt>Passos a confirmar</dt><dd>${toConf}</dd><small>inferidos ou pendentes</small></div></dl>
<section class="sec4"><h2>Antes de chamar de oficial</h2><div class="kb4">${sev.map(([k,l])=>{const it=Oe.filter(v=>v.severity===k);return`<div class="kb-c kb-${k==='média'?'media':k}"><div class="kb-h"><span class="dot4 ${k==='alta'?'bad':k==='média'?'warn':'none'}"></span><b>Prioridade ${l}</b><span>${it.length}</span></div>${it.map(v=>`<article class="kb-i"><span class="mono3">${esc(v.id)}</span><b>${esc(v.issue)}</b><p>${esc(v.reason)}</p><div class="kb-n"><span class="lbl3">Próximo passo</span>${esc(v.next)}</div></article>`).join('')||'<p class="cap3">Nenhuma.</p>'}</div>`}).join('')}</div></section>
<section class="sec4"><h2>Perguntas por procedimento</h2><p class="cap3">Ordenado pelo número de lacunas. A barra mostra a situação de cada passo.</p>${legend4()}<ul class="gp4">${withGaps.map(p=>`<li><a href="#/caderno?aba=pendencias&p=${encodeURIComponent(p.id)}&passo=1" class="gp-h"><span class="t"><small>${esc(W(p.system).name)}</small><b>${esc(p.name)}</b></span><span class="n">${p.gaps.length}</span></a><span class="segm wide">${p.steps.map((s,i)=>`<i class="${VC(s.validation)}" title="Passo ${i+1}: ${esc(Ge[s.validation])}"></i>`).join('')}</span><ul>${p.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></li>`).join('')}</ul></section>`}
