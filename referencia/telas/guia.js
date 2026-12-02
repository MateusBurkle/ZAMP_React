/*
 * Tela: Guia de uso
 * Rota sugerida: /ajuda
 * Status: ok
 * Dados (dados/): a definir
 * Origem: js/app.js, funções de entrada: ajudaView
 *
 * Este arquivo é referência de comportamento e conteúdo.
 * Recrie a tela como componente React, seguindo docs/diretrizes_desenvolvimento.md.
 * Não copie a estrutura do protótipo.
 *
 * Dependências (ler em referencia/compartilhado.js):
//   - GD (compartilhado.js, linha 594)
//   - GUIA (compartilhado.js, linha 558)
//   - gdTexto (compartilhado.js, linha 597)
//   - hd4 (compartilhado.js, linha 193)
//   - ic (compartilhado.js, linha 155)
//   - esc (compartilhado.js, linha 23)
//   - I3 (compartilhado.js, linha 152)
 * Não incluído: manipuladores de evento e roteamento (render, nav). Implemente as interações pelo comportamento descrito.
 */

// [ajudaView] linha original 1052
function ajudaView(q){
const t=GD.q.trim().toLowerCase(),lista=GUIA.filter(g=>!t||gdTexto(g).includes(t));
const topo=hd4('Guia de uso','Como usar a ferramenta','Cada área explicada passo a passo. Escolha um assunto ou pesquise.',`<button type="button" class="btn3 pri sm" data-tut="abrir">${ic('play')}Fazer o passeio rápido</button>`);
return topo+`<div class="gd-wrap"><div class="tb4"><div class="se4">${ic('search')}<input id="gd-q" type="search" placeholder="Pesquisar no guia (ex.: cartão, loja, rascunho)" value="${esc(GD.q)}" aria-label="Pesquisar no guia"></div></div>
<nav class="gd-idx" aria-label="Assuntos do guia">${GUIA.map(g=>`<a class="chip3" href="#gd-${g.id}" data-gd="ir" data-id="${g.id}">${ic(g.ic)}${esc(g.t)}</a>`).join('')}</nav>
${lista.length?lista.map((g,i)=>`<section class="gd-sec" id="gd-${g.id}" aria-labelledby="gd-h-${g.id}"><header><span class="gd-n">${GUIA.indexOf(g)+1}</span><div><h2 id="gd-h-${g.id}">${esc(g.t)}</h2><p class="cap3">${esc(g.r)}</p></div></header>
<ol class="gd-ol">${g.p.map(x=>`<li>${x}</li>`).join('')}</ol>
${g.d.length?`<div class="gd-dica"><b>Dicas</b><ul>${g.d.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}
${g.ir?`<a class="btn3 sm gd-go" href="#/caderno?aba=${g.ir[0]}">${ic('arrow')}${esc(g.ir[1])}</a>`:''}</section>`).join(''):`<p class="empty4">Nada encontrado para “${esc(GD.q)}”. Tente outra palavra.</p>`}</div>`}
