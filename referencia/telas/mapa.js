/*
 * Tela: Mapa de lojas
 * Rota sugerida: /mapa
 * Status: ok
 * Dados (dados/): lojas (a definir)
 * Origem: js/app.js, funções de entrada: mapaView, lojasView, mapaSvg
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
//   - formLoja (compartilhado.js, linha 530)
//   - ljVisiveis (compartilhado.js, linha 518)
//   - ufsOrdem (compartilhado.js, linha 502)
//   - esc (compartilhado.js, linha 23)
//   - BR (compartilhado.js, linha 466)
//   - painelLojas (compartilhado.js, linha 546)
//   - bucket (compartilhado.js, linha 505)
//   - plural (compartilhado.js, linha 508)
//   - podeEditar (compartilhado.js, linha 249)
//   - I3 (compartilhado.js, linha 152)
//   - CFG (compartilhado.js, linha 225)
//   - loginBox (compartilhado.js, linha 282)
//   - SITS (compartilhado.js, linha 469)
//   - ETAPAS (compartilhado.js, linha 475)
//   - RISCOS (compartilhado.js, linha 478)
//   - IMPSIT (compartilhado.js, linha 481)
//   - ufNome (compartilhado.js, linha 499)
//   - sitNome (compartilhado.js, linha 472)
//   - linhaLoja (compartilhado.js, linha 527)
 * Não incluído: manipuladores de evento e roteamento (render, nav). Implemente as interações pelo comportamento descrito.
 */

// [mapaView] linha original 961
function mapaView(q){return lojasView()}

// [lojasView] linha original 946
function lojasView(){const pode=ljPode();
const topo=hd4('Operação','Mapa de lojas','Onde estão as lojas atendidas, estado por estado. Clique em um estado para ver as lojas ou cadastrar uma nova.',pode&&LJ.carregado&&!LJ.form?`<button type="button" class="btn3 pri sm" data-lj="nova">${ic('plus')}Cadastrar loja</button>`:'');
if(!DEMO&&!AUTH.user)return topo+`<div class="ia-narrow">${contaBox()}</div>`;
if(!LJ.carregado){carregarLJ();return topo+'<p class="empty4" role="status">Carregando lojas…</p>'}
if(LJ.form)return topo+`<div class="mp-formw">${formLoja()}</div>`;
const vis=ljVisiveis(),cont={};LJ.l.filter(l=>!LJ.sit||l.situacao===LJ.sit).forEach(l=>{cont[l.uf]=(cont[l.uf]||0)+1});
const nUf=new Set(LJ.l.map(l=>l.uf)).size,por=k=>LJ.l.filter(l=>l.situacao===k).length;
const leg=[['Sem lojas',0],['1',1],['2 a 3',2],['4 a 9',3],['10 ou mais',4]];
return topo+`<div class="dm-bar"><div class="dm-stat"><span><b>${LJ.l.length}</b> ${LJ.l.length===1?'loja':'lojas'}</span><span><b>${nUf}</b> de 27 estados</span><span><b>${por('ativa')}</b> ativas</span><span><b>${por('implantacao')}</b> em implantação</span></div></div>
<div class="mp-wrap"><div><div class="mp-map">${mapaSvg(cont)}<div class="mp-leg" aria-label="Legenda do mapa"><span>Lojas por estado:</span>${leg.map(([t,b])=>`<span><i class="mp-sw mq${b}"></i>${t}</span>`).join('')}</div></div>
<details class="mp-det"><summary>Ver todos os estados em lista</summary><ul class="mp-ufs">${ufsOrdem().map(s=>`<li><button type="button" data-lj="uf" data-uf="${s}" aria-pressed="${s===LJ.uf}"><span>${esc(BR.ufs[s].n)} <small>${s}</small></span><b class="mono3">${cont[s]||0}</b></button></li>`).join('')}</ul></details></div>
<aside class="mp-side" aria-label="Lojas">${painelLojas(cont,vis,pode)}</aside></div>`}

// [mapaSvg] linha original 917
function mapaSvg(cont){const todos=Object.keys(BR.ufs),ordem=[...todos.filter(s=>s!==LJ.uf),...todos.filter(s=>s===LJ.uf)];
const camada1=ordem.map(s=>{const u=BR.ufs[s],n=cont[s]||0,sel=s===LJ.uf;return`<g class="mp-uf mq${bucket(n)}${sel?' sel':''}" data-lj="uf" data-uf="${s}" role="button" tabindex="0" aria-pressed="${sel}" aria-label="${esc(u.n)}: ${plural(n,'loja','lojas')}"><title>${esc(u.n)} · ${plural(n,'loja','lojas')}</title><path d="${u.d}"/></g>`}).join('');
const camada2=todos.map(s=>{const u=BR.ufs[s],n=cont[s]||0;return`<text class="mp-s${bucket(n)>=3?' hi':''}" x="${u.x}" y="${u.y}">${s}</text>${n?`<g class="mp-bd"><circle cx="${u.x+11}" cy="${u.y-10}" r="8.5"/><text x="${u.x+11}" y="${u.y-10}">${n>99?'99+':n}</text></g>`:''}`}).join('');
return`<svg class="mp-svg" viewBox="0 0 ${BR.w} ${BR.h}" role="group" aria-label="Mapa do Brasil por estado. Use Tab e Enter para escolher um estado.">${camada1}<g class="mp-lb" aria-hidden="true">${camada2}</g></svg>`}
