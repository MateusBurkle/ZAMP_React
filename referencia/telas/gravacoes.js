/*
 * Tela: Gravações
 * Rota sugerida: /gravacoes
 * Status: ok
 * Dados (dados/): gravacoes, gravacao_segmentos, gravacao_eventos
 * Origem: js/app.js, funções de entrada: gravView
 *
 * Este arquivo é referência de comportamento e conteúdo.
 * Recrie a tela como componente React, seguindo docs/diretrizes_desenvolvimento.md.
 * Não copie a estrutura do protótipo.
 *
 * Dependências (ler em referencia/compartilhado.js):
//   - DEMO (compartilhado.js, linha 228)
//   - AUTH (compartilhado.js, linha 237)
//   - GV (compartilhado.js, linha 608)
//   - carregarGV (compartilhado.js, linha 628)
//   - hd4 (compartilhado.js, linha 193)
//   - gvFormHtml (compartilhado.js, linha 661)
//   - tabGravacoes4 (compartilhado.js, linha 211)
//   - CFG (compartilhado.js, linha 225)
//   - esc (compartilhado.js, linha 23)
//   - gvSisSel (compartilhado.js, linha 647)
//   - gvIaPainel (compartilhado.js, linha 706)
//   - gvAutoIn (compartilhado.js, linha 654)
//   - GV_PH (compartilhado.js, linha 651)
//   - gvCapsPrev (compartilhado.js, linha 657)
//   - ic (compartilhado.js, linha 155)
//   - nrec (compartilhado.js, linha 53)
//   - gvAcoes (compartilhado.js, linha 677)
//   - rdKpisGrav (compartilhado.js, linha 731)
//   - X (compartilhado.js, linha 8)
//   - G (compartilhado.js, linha 8)
//   - K (compartilhado.js, linha 41)
//   - chaptersOf (compartilhado.js, linha 56)
//   - Z (compartilhado.js, linha 35)
//   - Fe (compartilhado.js, linha 29)
//   - chapterRuler (compartilhado.js, linha 208)
//   - gvAssistir (compartilhado.js, linha 680)
//   - gvPlayer (compartilhado.js, linha 686)
//   - W (compartilhado.js, linha 38)
//   - gvCap (compartilhado.js, linha 683)
//   - lt (compartilhado.js, linha 44)
//   - bt (compartilhado.js, linha 47)
//   - at (compartilhado.js, linha 8)
//   - GQ (compartilhado.js, linha 700)
//   - GQ_MODELOS (compartilhado.js, linha 703)
//   - gvCapsLer (compartilhado.js, linha 620)
//   - I3 (compartilhado.js, linha 152)
//   - gvPode (compartilhado.js, linha 611)
//   - rdKpis (compartilhado.js, linha 722)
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
//   - gvPlayer0 (compartilhado.js, linha 689)
//   - gvTrPainel (compartilhado.js, linha 638)
//   - GX (compartilhado.js, linha 231)
//   - gqSalva (compartilhado.js, linha 697)
//   - gvTempo (compartilhado.js, linha 614)
//   - gvProc (compartilhado.js, linha 617)
//   - podeEditar (compartilhado.js, linha 249)
//   - gvPodeExcluir (compartilhado.js, linha 644)
//   - gvTrLinhas (compartilhado.js, linha 635)
//   - J (compartilhado.js, linha 26)
//   - hl (compartilhado.js, linha 149)
 * Não incluído: manipuladores de evento e roteamento (render, nav). Implemente as interações pelo comportamento descrito.
 */

// [gravView] linha original 1245
function gravView(q){
if(DEMO||AUTH.user){if(!GV.carregado)carregarGV()}
if(GV.form)return hd4('Fontes',GV.form.id?'Editar gravação':'Adicionar gravação','')+`<div class="gv-wide">${gvFormHtml()}</div>`;
return tabGravacoes4(q)}
