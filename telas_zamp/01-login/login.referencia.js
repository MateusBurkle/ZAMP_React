// REFERÊNCIA: trechos copiados do protótipo para a tela 01-login. Não roda sozinho.

// linha 1385 do protótipo
const LG={carregando:false,erro:'',info:'',email:''};

// linha 1386 do protótipo
const precisaLogin=()=>!DEMO&&!AUTH.user;

// linha 1387 do protótipo
const lgSimbolo='<svg class="lg-sim" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="lgA" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2226C0"/><stop offset=".35" stop-color="#0054EC"/><stop offset=".85" stop-color="#00FAFB"/></linearGradient><linearGradient id="lgM" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#960A9C"/><stop offset=".4" stop-color="#FD11A4"/><stop offset=".85" stop-color="#FD5665"/></linearGradient></defs><path d="M16 60L50 28L84 60" fill="none" stroke="url(#lgA)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 86L50 54L84 86" fill="none" stroke="url(#lgM)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// linha 1388 do protótipo
function lgMensagem(m){m=String(m||'');
if(/invalid login credentials/i.test(m))return'E-mail ou senha incorretos. Confira e tente de novo.';
if(/email not confirmed/i.test(m))return'Este e-mail ainda não foi confirmado. Peça ao administrador do Fidax para confirmar o seu acesso.';
if(/rate limit|too many|over_email_send_rate_limit/i.test(m))return'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.';
if(/signups? not allowed|not found|user.*not.*found/i.test(m))return'Este e-mail não tem acesso. Peça ao administrador do Fidax.';
if(/failed to fetch|network|load failed/i.test(m))return'Não consegui falar com o servidor. Confira a internet e tente de novo.';
return'Não foi possível entrar. '+m}

// linha 1395 do protótipo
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

// linha 1412 do protótipo
function renderLogin(){document.title='Entrar · Fidax';app.innerHTML=loginPagina();
const e=document.getElementById('lg-email'),s=document.getElementById('lg-senha');if(e&&!e.disabled){(LG.email?s:e)?.focus()}}

// linha 1414 do protótipo
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-lg-form="entrar"]');if(!f)return;e.preventDefault();if(LG.carregando)return;
const email=f.email.value.trim(),senha=f.senha.value;LG.email=email;LG.info='';
if(!email||!senha){LG.erro=!email?'Informe o e-mail.':'Informe a senha.';renderLogin();return}
LG.carregando=true;LG.erro='';renderLogin();
try{const{error}=await SB.auth.signInWithPassword({email,password:senha});LG.carregando=false;
if(error){LG.erro=lgMensagem(error.message);renderLogin();const s=document.getElementById('lg-senha');if(s)s.focus()}
else{LG.erro='';LG.email=''}}
catch(err){LG.carregando=false;LG.erro=lgMensagem(err&&err.message);renderLogin()}});

// linha 1422 do protótipo
document.addEventListener('click',async e=>{const b=e.target.closest('[data-lg]');if(!b)return;const a=b.dataset.lg;
if(a==='ver'){const i=document.getElementById('lg-senha');if(!i)return;const mostrar=i.type==='password';i.type=mostrar?'text':'password';b.textContent=mostrar?'Ocultar':'Mostrar';b.setAttribute('aria-pressed',String(mostrar));b.setAttribute('aria-label',mostrar?'Ocultar a senha':'Mostrar a senha')}
else if(a==='recarregar'){location.reload()}
else if(a==='magic'){const f=b.closest('form'),email=f.email.value.trim();LG.email=email;if(!email){LG.erro='Informe o e-mail para receber o link.';LG.info='';renderLogin();return}
LG.carregando=true;LG.erro='';LG.info='';renderLogin();
try{const{error}=await SB.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:location.href.split('#')[0]}});LG.carregando=false;
if(error){LG.erro=lgMensagem(error.message)}else{LG.info='Se este e-mail tem acesso, o link chegou na caixa de entrada. Abra o link neste mesmo navegador.'}renderLogin()}
catch(err){LG.carregando=false;LG.erro=lgMensagem(err&&err.message);renderLogin()}}});

// linha 1431 do protótipo
I3.book='<path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6v13"/><path d="M12 6v13"/><path d="M21 6v13"/>';

// linha 1432 do protótipo
I3.rocket='<path d="M4 13a8 8 0 0 1 7 7a6 6 0 0 0 3-5a9 9 0 0 0 6-8a3 3 0 0 0-3-3a9 9 0 0 0-8 6a6 6 0 0 0-5 3"/><path d="M7 14a6 6 0 0 0-3 6a6 6 0 0 0 6-3"/><circle cx="15" cy="9" r="1"/>';

