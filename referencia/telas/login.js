/*
 * Tela: Login
 * Rota sugerida: /entrar
 * Status: confirmar
 * Dados (dados/): Autenticação (Supabase; modo demonstração sem configuração)
 * Origem: js/app.js, funções de entrada: loginPagina, renderLogin
 *
 * Este arquivo é referência de comportamento e conteúdo.
 * Recrie a tela como componente React, seguindo docs/diretrizes_desenvolvimento.md.
 * Não copie a estrutura do protótipo.
 *
 * Dependências (ler em referencia/compartilhado.js):
//   - AUTH (compartilhado.js, linha 237)
//   - esc (compartilhado.js, linha 23)
//   - LG (compartilhado.js, linha 716)
//   - lgSimbolo (compartilhado.js, linha 719)
//   - app (compartilhado.js, linha 1268)
//   - DEMO (compartilhado.js, linha 228)
//   - CFG (compartilhado.js, linha 225)
 * Não incluído: manipuladores de evento e roteamento (render, nav). Implemente as interações pelo comportamento descrito.
 */

// [loginPagina] linha original 1386
function loginPagina(){
const ocupado=!AUTH.pronto&&!AUTH.erro;
let corpo;
if(ocupado)corpo=`<p class="lg-st" role="status"><span class="lg-spin" aria-hidden="true"></span>Conectando…</p>`;
else if(AUTH.erro)corpo=`<div class="lg-err" role="alert"><b>Sem conexão com o servidor</b><span>${esc(AUTH.erro)}</span></div><div class="lg-acts"><button type="button" class="lg-btn" data-lg="recarregar">Tentar de novo</button></div>`;
else corpo=`<form class="lg-form" data-lg-form="entrar" autocomplete="on" novalidate>
<label class="lg-lbl" for="lg-email">E-mail</label>
<input id="lg-email" class="lg-in" type="email" name="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="nome@empresa.com" value="${esc(LG.email)}" required ${LG.carregando?'disabled':''}>
<label class="lg-lbl" for="lg-senha">Senha</label>
<div class="lg-pw"><input id="lg-senha" class="lg-in" type="password" name="senha" autocomplete="current-password" placeholder="Digite a sua senha" required ${LG.carregando?'disabled':''}><button type="button" class="lg-eye" data-lg="ver" aria-label="Mostrar a senha" aria-pressed="false">Mostrar</button></div>
<div class="lg-msg" role="alert" aria-live="assertive">${LG.erro?esc(LG.erro):''}</div>
${LG.info?`<div class="lg-ok" role="status">${esc(LG.info)}</div>`:''}
<button class="lg-btn" type="submit" ${LG.carregando?'disabled':''}>${LG.carregando?'<span class="lg-spin" aria-hidden="true"></span>Entrando…':'Entrar'}</button>
<button class="lg-lnk" type="button" data-lg="magic" ${LG.carregando?'disabled':''}>Esqueci a senha: entrar com um link enviado ao meu e-mail</button>
</form>`;
return`<div class="lgn" role="main"><section class="lg-brand" aria-label="Fidax"><div class="lg-bg" aria-hidden="true"><i class="lg-b lg-b1"></i><i class="lg-b lg-b2"></i><i class="lg-b lg-b3"></i></div><div class="lg-brand-in">${lgSimbolo}<h1 class="lg-nome">Fidax</h1><p class="lg-tag">Caderno Técnico Operacional</p><p class="lg-txt">Processos, gravações e demandas do time em um só lugar.</p></div><p class="lg-by">Faiston · uso interno</p></section>
<section class="lg-card"><div class="lg-box"><div class="lg-mini">${lgSimbolo}<b>Fidax</b></div><h2 class="lg-tt">Entrar</h2><p class="lg-sub">Use o e-mail e a senha que o administrador criou para você.</p>${corpo}<p class="lg-aj">Acesso restrito a colaboradores autorizados. Sem acesso? Peça ao administrador do Fidax.</p></div></section></div>`}

// [renderLogin] linha original 1403
function renderLogin(){document.title='Entrar · Fidax';app.innerHTML=loginPagina();
const e=document.getElementById('lg-email'),s=document.getElementById('lg-senha');if(e&&!e.disabled){(LG.email?s:e)?.focus()}}
