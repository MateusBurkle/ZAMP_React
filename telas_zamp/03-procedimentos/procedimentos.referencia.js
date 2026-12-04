// REFERÊNCIA: trechos copiados do protótipo para a tela 03-procedimentos. Não roda sozinho.

// linha 81 do protótipo
function procList(q){const f={query:q.get('q')??'',system:at.some(s=>s.id===q.get('sistema'))?q.get('sistema'):'',validation:WE.includes(q.get('estado'))?q.get('estado'):'',flow:Xe.includes(q.get('fluxo'))?q.get('fluxo'):'',recording:X.some(r=>r.id===q.get('origem'))?q.get('origem'):''};
const terms=J(f.query).split(/\s+/).filter(Boolean);
const hay=p=>J([W(p.system).name,p.name,p.objective,p.category??'',p.subcategory??'',p.role??'',p.flow?V[p.flow]:'',...(p.decisions??[]),...p.keywords,...p.path,...p.steps.flatMap(s=>[s.title,s.body??'',s.value??'',s.origin??'',s.destination??''])].join(' '));
const list=G.filter(p=>{if(q.get('fav')==='1'&&!isFav(p.id))return false;if((f.system&&p.system!==f.system)||(f.flow&&p.flow!==f.flow)||(f.recording&&K(p)!==f.recording)||(f.validation&&overall(p)!==f.validation))return false;if(!terms.length)return true;const h=hay(p);return terms.every(t=>h.includes(t))});
return`<form role="search" aria-label="Pesquisar procedimentos" onsubmit="return false" class="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_1fr]"><div><label class="label" for="caderno-busca">Pesquisar</label>${search('caderno-busca','Sistema, funcionalidade, categoria, campo…',f.query)}</div>${select('caderno-sistema','Sistema',sysOpts(true),f.system)}${select('caderno-fluxo','Fluxo do SOMA',flowOpts,f.flow)}${selectT('caderno-origem','Fonte (opcional)',[['zamp-expansao-2026-10-30','F-06 · 30/10'],['celula-zamp-2026-11-03','F-07 · 03/11'],['treinamento-zamp-2026-11-04','F-08 · 04/11']],f.recording)}${selectT('caderno-estado','Validação',valOpts,f.validation)}</form>
<div class="list-bar"><p class="text-sm text-muted-foreground" role="status">${(lastList=list,list.length)} de ${G.length} procedimentos</p><div class="list-bar-actions"><button type="button" class="btn btn-outline btn-sm" data-act="fav-only" aria-pressed="${q.get('fav')==='1'}">${q.get('fav')==='1'?'★ Só favoritos':'☆ Só favoritos'}</button><button type="button" class="btn btn-outline btn-sm" data-act="csv-procs">${IC2.down}Exportar lista</button></div></div>
${list.length===0?emptyS('Nenhum procedimento encontrado','Tente outra palavra ou limpe os filtros.'):`<ul class="grid gap-3 md:grid-cols-2">${list.map(procCard).join('')}</ul>`}`}

// linha 197 do protótipo
function procCard(p){const n=p.steps.length,d=doneCount(p),r=resumeIdx(p),fav=isFav(p.id);
return`<li class="pcard"><button type="button" class="pcard-main" ${dn({p:p.id,passo:String(d&&d<n?r+1:1)})}><span class="flex flex-wrap items-center gap-2"><span class="text-xs font-medium text-muted-foreground">${esc(W(p.system).name)}</span>${badge(overall(p))}${p.recording?`<span class="rounded-md border px-1.5 py-0.5 text-xs">${esc(Ae[K(p)])}</span>`:''}${p.flow?`<span class="rounded-md border px-1.5 py-0.5 text-xs">${esc(V[p.flow])}</span>`:''}</span><span class="mt-1 block text-base font-medium">${esc(p.name)}</span><span class="mt-1 block text-sm text-muted-foreground">${esc(p.objective)}</span>${d?`<span class="mini-prog"><span class="track"><span class="fill" style="display:block;width:${d/n*100}%"></span></span>${d===n?'Concluído':`${d} de ${n} passos · continuar no ${r+1}`}</span>`:`<span class="mt-2 block text-xs text-muted-foreground">${n} passos</span>`}</button><button type="button" class="star-btn" data-act="fav" data-id="${esc(p.id)}" aria-pressed="${fav}" aria-label="${fav?'Remover dos favoritos':'Adicionar aos favoritos'}: ${esc(p.name)}" title="${fav?'Remover dos favoritos':'Favoritar'}">${fav?'★':'☆'}</button></li>`}

// linha 510 do protótipo
const CFG=Object.assign({supabaseUrl:'',supabaseAnonKey:''},window.PO_CONFIG||{});

// linha 511 do protótipo
const DEMO=!(CFG.supabaseUrl&&CFG.supabaseAnonKey);

// linha 512 do protótipo
let GX=[];

// linha 512 do protótipo
let SB=null;

// linha 513 do protótipo
const AUTH={pronto:DEMO,user:null,papel:DEMO?'editor':null,erro:''};

// linha 514 do protótipo
const IA={estado:'idle',erro:'',rascunho:null,meta:{},editId:null,status:'rascunho',filtro:'',salvando:false};

// linha 515 do protótipo
const ST_L={rascunho:'Rascunho',em_revisao:'Em revisão',publicado:'Publicado',arquivado:'Arquivado'};

// linha 516 do protótipo
const ST_C={rascunho:'mute',em_revisao:'warn',publicado:'ok',arquivado:'mute'};

// linha 517 do protótipo
const podeEditar=()=>['editor','revisor','admin'].includes(AUTH.papel);

// linha 518 do protótipo
const podeRevisar=()=>['revisor','admin'].includes(AUTH.papel);

// linha 519 do protótipo
const AUTOSAVE='po-rascunho-v6';

// linha 520 do protótipo
I3.up='<path d="m6 15 6-6 6 6"/>';

// linha 520 do protótipo
I3.down='<path d="m6 9 6 6 6-6"/>';

// linha 520 do protótipo
I3.trash='<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>';

// linha 520 do protótipo
I3.plus='<path d="M12 5v14M5 12h14"/>';

// linha 520 do protótipo
I3.file='<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>';

// linha 520 do protótipo
I3.user='<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>';

// linha 520 do protótipo
I3.edit='<path d="M4 20h4L19 9l-4-4L4 16z"/>';

// linha 520 do protótipo
I3.copy='<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>';

// linha 520 do protótipo
I3.tpl='<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 10v10"/>';

// linha 523 do protótipo
function linhaParaProc(r){const sys=at.some(s=>s.id===r.sistema)?r.sistema:'outro';return{id:'IA:'+r.id,dbId:r.id,ia:true,status:r.status,codigo:r.codigo||'rascunho local',system:sys,name:r.nome,objective:r.objetivo||'',category:r.categoria||'',subcategory:'',prerequisites:r.pre_requisitos||[],gaps:r.lacunas||[],keywords:r.palavras_chave||[],decisions:[],path:[W(sys).name,r.categoria||'Criado pela equipe'],screens:[],videos:[],sources:['Criado pela equipe'],vrec:r.gravacao_id||'',vstart:r.video_inicio||0,reviewedAt:(r.revisado_em||r.atualizado_em||r.criado_em||'').slice(0,10),origem:r.origem,criado_por:r.criado_por,criado_em:r.criado_em,atualizado_em:r.atualizado_em,versao:r.versao,
steps:(r.passos||[]).map((s,i)=>({id:'s'+(i+1),title:s.titulo,body:s.descricao,action:s.acao,value:s.valor,note:s.observacao,validation:s.validacao||'PENDENTE',valNome:s.validado_nome||'',valEm:s.validado_em||null,valCom:s.validado_com||'',time:Number.isFinite(s.tempo)?hmsP(s.tempo):undefined}))}}

// linha 525 do protótipo
const procParaRascunho=p=>({nome:p.name,objetivo:p.objective,sistema:p.system,categoria:p.category,pre_requisitos:[...p.prerequisites],lacunas:[...p.gaps],palavras_chave:[...(p.keywords||[])],gravacao_id:p.ia?(p.vrec||''):(p.recording||(p.videos&&p.videos.length?K(p):'')),video_inicio:p.ia?(p.vstart||null):((demoLinks(p)[0]||{}).seconds??null),_vid:!!(p.ia&&p.vrec),passos:p.steps.map(s=>({titulo:s.title,descricao:s.body||'',acao:s.action,valor:s.value||null,observacao:s.note||null,validacao:s.validation,validado_nome:s.valNome||null,validado_em:s.valEm||null,validado_com:s.valCom||null,_h:vlHash(s.title,s.body,s.action,s.value),tempo:s.time&&Number.isFinite(z(s.time))?z(s.time):null}))});

// linha 526 do protótipo
const passoVazio=()=>({titulo:'',descricao:'',acao:'clicar',valor:null,observacao:null,validacao:'INFERIDO',tempo:null});

// linha 529 do protótipo
const loadScript=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Não foi possível carregar '+src));document.head.appendChild(s)});

// linha 530 do protótipo
async function iniciarSupabase(){if(DEMO){carregarDemo();return}
try{await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js');SB=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey);
const{data}=await SB.auth.getSession();await aoMudarSessao(data.session);SB.auth.onAuthStateChange((_e,s)=>{aoMudarSessao(s)})}
catch(e){AUTH.erro=e.message;AUTH.pronto=true;render()}}

// linha 534 do protótipo
async function aoMudarSessao(s){AUTH.user=s?.user||null;AUTH.papel=null;if(AUTH.user){const{data}=await SB.from('perfis').select('papel,nome_exibicao').eq('user_id',AUTH.user.id).maybeSingle();AUTH.papel=data?.papel||'leitor';AUTH.nome=data?.nome_exibicao||'';await carregarGX()}else GX=[];AUTH.pronto=true;render()}

// linha 535 do protótipo
async function carregarGX(){if(DEMO){carregarDemo();return}const{data,error}=await SB.from('procedimentos').select('*').neq('status','arquivado').order('atualizado_em',{ascending:false});if(error){toast('Não foi possível carregar os procedimentos do time');return}GX=data.map(linhaParaProc)}

// linha 536 do protótipo
function carregarDemo(){try{GX=(JSON.parse(localStorage.getItem('po-ia-demo')||'[]')).map(linhaParaProc)}catch(e){GX=[]}}

// linha 537 do protótipo
function salvarDemo(linha){let arr=[];try{arr=JSON.parse(localStorage.getItem('po-ia-demo')||'[]')}catch(e){}const i=arr.findIndex(x=>x.id===linha.id);if(i>=0)arr[i]=linha;else arr.unshift(linha);try{localStorage.setItem('po-ia-demo',JSON.stringify(arr))}catch(e){}}

// linha 540 do protótipo
const P=(t,d,a,v)=>({titulo:t,descricao:d||'',acao:a,valor:v||null,observacao:null,validacao:'PENDENTE'});

// linha 541 do protótipo
const MODELOS=[
{id:'acesso',nome:'Acessar um sistema',desc:'Entrar, achar o menu certo e conferir que abriu.',cat:'Acesso',pre:['Usuário e senha ativos no [sistema]','Acesso à rede ou VPN, se o sistema exigir'],passos:[P('Abrir o endereço do sistema','Use o endereço oficial do [sistema].','abrir'),P('Entrar com seu usuário e senha','','preencher'),P('Abrir o menu [nome do menu]','','clicar'),P('Escolher a opção [nome da opção]','','selecionar'),P('Conferir que a tela [nome da tela] abriu','Se não abrir, registre em "O que ainda falta confirmar".','observar')]},
{id:'relatorio',nome:'Emitir ou exportar um relatório',desc:'Filtrar, gerar e salvar o arquivo.',cat:'Relatórios',pre:['Permissão para consultar o relatório [nome]'],passos:[P('Abrir o relatório [nome do relatório]','','abrir'),P('Preencher o período: de [data] até [data]','','preencher'),P('Selecionar os filtros: [filtros usados]','','selecionar'),P('Clicar em Gerar','','clicar'),P('Conferir se os totais fazem sentido','Compare com [fonte de conferência].','observar'),P('Exportar como [PDF ou Excel] e salvar em [pasta]','','clicar')]},
{id:'solicitacao',nome:'Abrir uma solicitação ou chamado',desc:'Registrar um pedido com os campos obrigatórios.',cat:'Solicitações',pre:['Acesso ao [sistema de chamados]','Informações do pedido em mãos: [lista]'],passos:[P('Abrir o formulário de nova solicitação','','abrir'),P('Escolher a categoria [categoria]','','selecionar'),P('Preencher o título e a descrição','Diga o que precisa, onde e até quando.','preencher'),P('Anexar [documentos necessários]','','clicar'),P('Enviar e anotar o número do protocolo','','clicar'),P('Avisar [quem precisa saber] que a solicitação foi aberta','','observar')]},
{id:'conferencia',nome:'Conferir um documento',desc:'Checar dados de um documento antes de seguir.',cat:'Conferência',pre:['Documento recebido: [tipo]'],passos:[P('Abrir o documento [tipo]','','abrir'),P('Conferir [campo 1] com [fonte]','','observar'),P('Conferir [campo 2] com [fonte]','','observar'),P('Registrar o resultado em [onde]','','preencher'),P('Se houver divergência, avisar [responsável]','Anote em "O que ainda falta confirmar" o que fazer em cada caso.','observar')]},
{id:'comunicado',nome:'Enviar um comunicado padrão',desc:'E-mail ou mensagem com texto e destinatários definidos.',cat:'Comunicação',pre:['Lista de destinatários: [grupo]'],passos:[P('Abrir um novo e-mail ou conversa','','abrir'),P('Preencher os destinatários: [grupo]','','preencher'),P('Usar o assunto: [assunto padrão]','','preencher'),P('Colar o texto padrão e ajustar [campos variáveis]','','preencher'),P('Conferir anexos e destinatários antes de enviar','','observar'),P('Enviar','','clicar')]}];

// linha 549 do protótipo
let tAuto;

// linha 550 do protótipo
function guardar(){if(!(IA.estado==='revisar'&&IA.rascunho&&!IA.editId))return;try{localStorage.setItem(AUTOSAVE,JSON.stringify({r:IA.rascunho,meta:IA.meta,em:new Date().toISOString()}))}catch(e){}}

// linha 551 do protótipo
const lerGuardado=()=>{try{const x=JSON.parse(localStorage.getItem(AUTOSAVE)||'null');return x&&x.r&&(x.r.nome||x.r.passos.some(p=>p.titulo))?x:null}catch(e){return null}};

// linha 552 do protótipo
const limparGuardado=()=>{try{localStorage.removeItem(AUTOSAVE)}catch(e){}};

// linha 553 do protótipo
function abrirEditor(r,meta){IA.rascunho=r;IA.meta=meta||{};IA.editId=null;IA.status='rascunho';IA.erro='';IA.estado='revisar';render();window.scrollTo(0,0)}

// linha 554 do protótipo
const novoVazio=()=>({nome:'',objetivo:'',sistema:'',categoria:'',pre_requisitos:[],lacunas:[],palavras_chave:[],gravacao_id:'',video_inicio:null,passos:[passoVazio()]});

// linha 557 do protótipo
async function salvar(status){const r=IA.rascunho;if(!r)return;const vazios=r.passos.filter(p=>!p.titulo.trim()).length;
if(!r.nome.trim()||!r.sistema||!r.passos.length||vazios){toast(!r.nome.trim()?'Dê um nome ao procedimento':!r.sistema?'Escolha o sistema':vazios?'Há passos sem título':'Inclua pelo menos um passo');return}
IA.salvando=true;render();const linha={nome:r.nome.trim(),objetivo:r.objetivo.trim(),sistema:r.sistema,categoria:r.categoria.trim()||null,pre_requisitos:r.pre_requisitos.filter(x=>x.trim()),lacunas:r.lacunas.filter(x=>x.trim()),palavras_chave:r.palavras_chave,passos:r.passos.map(p=>({titulo:p.titulo.trim(),descricao:(p.descricao||'').trim(),acao:p.acao,valor:p.valor?.trim()||null,observacao:p.observacao?.trim()||null,...vlSalva(p),tempo:Number.isFinite(p.tempo)?Math.round(p.tempo):null})),status};
if(r.gravacao_id||r._vid){linha.gravacao_id=r.gravacao_id||null;linha.video_inicio=r.gravacao_id&&Number.isFinite(r.video_inicio)?Math.round(r.video_inicio):null}
try{let id;if(DEMO){const agora=new Date().toISOString();const ant=IA.editId?GX.find(p=>p.dbId===IA.editId):null;id=IA.editId||('demo-'+Date.now().toString(36));salvarDemo({...linha,id,codigo:ant?.codigo||'DEMO-'+String(GX.length+1).padStart(3,'0'),origem:'manual',criado_em:ant?.criado_em||agora,atualizado_em:agora,revisado_em:status==='publicado'?agora:null,versao:(ant?.versao||0)+1});carregarDemo()}
else if(IA.editId){const{error}=await SB.from('procedimentos').update(linha).eq('id',IA.editId);if(error)throw error;id=IA.editId;await carregarGX()}
else{const{data,error}=await SB.from('procedimentos').insert({...linha,origem:'manual'}).select('id').single();if(error)throw error;id=data.id;await carregarGX()}
const msg={rascunho:'Rascunho salvo',em_revisao:'Enviado para revisão',publicado:'Procedimento publicado'}[status];limparGuardado();Object.assign(IA,{estado:'idle',rascunho:null,editId:null,salvando:false});toast(msg);go({aba:'procedimentos',p:'IA:'+id,passo:'1'})}
catch(e){IA.salvando=false;render();const m=String(e.message||e);toast(/gravacao_id|video_inicio/.test(m)?'O banco ainda não tem as colunas do vídeo. Aplique a migração 20261119120000 no Supabase.':'Não foi possível salvar: '+m)}}

// linha 566 do protótipo
async function excluir(dbId){if(!conf2('Excluir este rascunho? Esta ação não pode ser desfeita.'))return;if(DEMO){let arr=[];try{arr=JSON.parse(localStorage.getItem('po-ia-demo')||'[]')}catch(e){}try{localStorage.setItem('po-ia-demo',JSON.stringify(arr.filter(x=>x.id!==dbId)))}catch(e){}carregarDemo()}else{const{error}=await SB.from('procedimentos').delete().eq('id',dbId);if(error){toast('Não foi possível excluir: '+error.message);return}await carregarGX()}toast('Rascunho excluído');go({aba:'procedimentos'})}

// linha 569 do protótipo
const stChip=s=>`<span class="b3d ${ST_C[s]||'mute'}">${ST_L[s]||s}</span>`;

// linha 570 do protótipo
function contaBox(){if(DEMO)return`<div class="ia-conn demo"><b>Modo demonstração</b><span>Supabase ainda não configurado. Tudo fica só neste navegador.</span></div>`;
if(!AUTH.pronto)return`<div class="ia-conn"><span>Conectando ao Supabase…</span></div>`;
if(AUTH.erro)return`<div class="ia-conn err"><b>Sem conexão com o Supabase</b><span>${esc(AUTH.erro)}</span></div>`;
if(!AUTH.user)return loginBox();
return''}

// linha 575 do protótipo
function loginBox(){return`<form class="ia-login" data-ia-form="login" autocomplete="on"><b>Entre para criar e ver procedimentos do time</b><label>E-mail<input type="email" name="email" required autocomplete="username"></label><label>Senha<input type="password" name="senha" autocomplete="current-password"></label><div class="ia-login-a"><button class="btn3 pri" type="submit">Entrar</button><button class="btn3" type="button" data-ia="magic">Receber link por e-mail</button></div><small class="cap3">Acesso só por convite. Peça ao administrador do Fidax.</small></form>`}

// linha 576 do protótipo
function iaBar(){const mine=GX;const f=IA.filtro;const list=mine.filter(p=>!f||(f==='meus'?p.status==='rascunho':p.status===f));
const cnt=s=>mine.filter(p=>p.status===s).length;const chip=(v,l,n)=>`<button type="button" class="sg4 ${f===v?'on':''}" data-ia-filtro="${v}">${l}${n!=null?` <b class="mono3">${n}</b>`:''}</button>`;
return`<section class="ia-hero"><div class="ia-hero-t"><span class="ia-spark">${ic('file')}</span><div><h2>Criar procedimento</h2><p>Comece de um modelo, copie um procedimento parecido ou escreva do zero. Nada é publicado sem revisão.</p></div></div><div class="ia-hero-a">${(DEMO||podeEditar())&&(DEMO||AUTH.user)?`<a class="btn3 pri big" href="#/caderno?aba=procedimentos&novo=1" data-ia="novo">${ic('plus')}Novo procedimento</a>`:''}${contaBox()}</div></section>
${(DEMO||AUTH.user)?`<section class="ia-time"><div class="sx-sh"><h2>Criados pelo time</h2>${mine.length?`<div class="sgw">${chip('','Todos',mine.length)}${chip('meus','Rascunhos',cnt('rascunho'))}${chip('em_revisao','Em revisão',cnt('em_revisao'))}${chip('publicado','Publicados',cnt('publicado'))}</div>`:''}</div>
${list.length?`<ul class="ia-list">${list.map(p=>`<li><a href="#/caderno?aba=procedimentos&p=${encodeURIComponent(p.id)}&passo=1"><div class="ia-l-h">${stChip(p.status)}<span class="mono3">${esc(p.codigo)}</span><span class="cap3">${esc(W(p.system).name)}</span></div><b>${esc(p.name)}</b><span class="cap3">${p.steps.length} passos · ${p.steps.filter(s=>s.validation==='PENDENTE').length} pendentes · ${p.atualizado_em?esc(Fe(p.atualizado_em.slice(0,10))):''}</span></a></li>`).join('')}</ul>`:`<p class="empty4">${mine.length?'Nada neste filtro.':'Nenhum procedimento criado pelo time ainda. Use "Novo procedimento" para começar.'}</p>`}</section>`:''}
<div class="ph3 ia-cat"><h2>Catálogo das gravações</h2><p>Os 33 procedimentos vistos nas reuniões de 30/10, 03/11 e 04/11/2026.</p></div>`}

// linha 584 do protótipo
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

// linha 598 do protótipo
function iaEditor(){const r=IA.rascunho,m=IA.meta;const pend=r.passos.filter(p=>p.validacao==='PENDENTE').length;const semT=r.passos.filter(p=>!p.titulo.trim()).length;
const txtAll=[r.nome,r.objetivo,r.categoria,...r.pre_requisitos,...r.passos.flatMap(p=>[p.titulo,p.descricao,p.valor,p.observacao])].join(' ');const colch=(txtAll.match(/\[[^\]]+\]/g)||[]).length;
const vopts=v=>`<select class="ia-vsel ${VC(v)}" data-ia-step-k="validacao" aria-label="Validação">${['INFERIDO','PENDENTE',...(podeRevisar()?['CONFIRMADO']:[])].concat(v==='CONFIRMADO'&&!podeRevisar()?['CONFIRMADO']:[]).map(x=>`<option value="${x}" ${x===v?'selected':''}>${Ge[x]}</option>`).join('')}</select>`;
const listEd=(k,label,ph)=>`<div class="ia-lst"><div class="sx-sh"><h3>${label}</h3><button type="button" class="btn3 sm" data-ia="add-item" data-k="${k}">${ic('plus')}Adicionar</button></div>${r[k].map((x,i)=>`<div class="ia-li"><input class="ia-in" data-ia-list="${k}" data-i="${i}" value="${esc(x)}" placeholder="${ph}"><button type="button" class="fx-tool" data-ia="rm-item" data-k="${k}" data-i="${i}" aria-label="Remover">${ic('x')}</button></div>`).join('')||`<p class="cap3">Nenhum item.</p>`}</div>`;
const titulo=IA.editId?'Editando procedimento':m.ia?'Rascunho gerado por IA':m.modelo?`Modelo: ${m.modelo}`:m.copia?'Cópia de um procedimento':'Novo procedimento';
const sub=IA.editId?'Salve para criar uma nova versão.':m.ia?`A IA (Groq) montou este rascunho a partir de “${m.ia}”. Os passos entram como “Inferido” ou “Pendente”, nunca como “Confirmado”. Confira cada passo com quem executa, corrija o que for preciso e só então envie para revisão.`:m.modelo?'Troque tudo o que estiver entre [colchetes] pelo que vale na prática.':m.copia?`Copiado de “${m.copia}”. Os passos confirmados viraram “Inferido”, porque agora são um procedimento novo.`:'Escreva um passo por vez. Enter no título cria o próximo passo.';
return`<div class="ia-banner">${ic('file')}<div><b>${esc(titulo)}</b><span>${esc(sub)}${IA.editId?'':' O que você digita é guardado neste navegador enquanto escreve.'}</span></div></div>
<div class="ia-ed"><div class="ia-ed-main">
<section class="ia-card"><label class="ia-lbl" for="ia-f-nome">Nome do procedimento</label><input id="ia-f-nome" class="ia-in big" data-ia-f="nome" value="${esc(r.nome)}" placeholder="Ex.: Solicitar acesso ao SOMA para loja nova">
<label class="ia-lbl" for="ia-f-obj">Objetivo</label><textarea id="ia-f-obj" class="ia-ta" rows="2" data-ia-f="objetivo" placeholder="Para que serve e quando usar.">${esc(r.objetivo)}</textarea>
<div class="ia-row"><label class="ia-lbl">Sistema<select class="sel4" data-ia-f="sistema"><option value="" ${r.sistema?'':'selected'}>Escolha o sistema…</option>${at.map(s=>`<option value="${esc(s.id)}" ${r.sistema===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}<option value="outro" ${r.sistema==='outro'?'selected':''}>Outro sistema</option></select></label><label class="ia-lbl">Categoria<input class="ia-in" data-ia-f="categoria" value="${esc(r.categoria)}" placeholder="Ex.: Criação de Usuário"></label></div>
${vidCard(r)}</section>
<section class="ia-card">${listEd('pre_requisitos','Antes de começar','Ex.: Acesso ao SOMA')}</section>
<section class="ia-steps"><div class="sx-sh"><h2>Passos <span class="cap3">${r.passos.length}</span></h2>${legend4()}</div>
<ol>${r.passos.map((p,i)=>`<li class="ia-st ${VC(p.validacao)}" data-i="${i}"><div class="ia-st-h"><span class="ia-n">${i+1}</span><select class="sel4 sm" data-ia-step-k="acao" aria-label="Ação">${ACOES5.map(a=>`<option value="${a}" ${a===p.acao?'selected':''}>${esc(Ze[a]||a)}</option>`).join('')}</select>${vopts(p.validacao)}<span class="grow"></span><button type="button" class="fx-tool" data-ia="up" data-i="${i}" ${i===0?'disabled':''} aria-label="Subir passo">${ic('up')}</button><button type="button" class="fx-tool" data-ia="down" data-i="${i}" ${i===r.passos.length-1?'disabled':''} aria-label="Descer passo">${ic('down')}</button><button type="button" class="fx-tool" data-ia="dup-step" data-i="${i}" aria-label="Duplicar passo">${ic('copy')}</button><button type="button" class="fx-tool" data-ia="rm-step" data-i="${i}" aria-label="Remover passo">${ic('trash')}</button></div>
<input class="ia-in ia-st-t" data-ia-step-k="titulo" value="${esc(p.titulo)}" placeholder="O que fazer (verbo no imperativo)" aria-label="Título do passo ${i+1}">
<textarea class="ia-ta" rows="2" data-ia-step-k="descricao" placeholder="Detalhes (opcional)" aria-label="Descrição do passo ${i+1}">${esc(p.descricao||'')}</textarea>
<div class="ia-row"><input class="ia-in mono" data-ia-step-k="valor" value="${esc(p.valor||'')}" placeholder="Valor exato, ex.: nome do campo (opcional)" aria-label="Valor"><input class="ia-in" data-ia-step-k="observacao" value="${esc(p.observacao||'')}" placeholder="Observação (opcional)" aria-label="Observação"></div>${r.gravacao_id?`<label class="ia-lbl ia-tm">Minuto deste passo no vídeo (opcional)<input class="ia-in mono" data-ia-vt="passo" value="${esc(hmsTxt(p.tempo))}" placeholder="Ex.: 12:30"></label>`:''}</li>`).join('')}</ol>
<button type="button" class="btn3" data-ia="add-step">${ic('plus')}Adicionar passo</button></section>
<section class="ia-card">${listEd('lacunas','O que ainda falta confirmar','Ex.: Quem aprova o pedido?')}</section></div>
<aside class="ia-ed-side"><div class="ia-card"><h3>Checklist antes de enviar</h3><ul class="ia-chk"><li class="${r.nome.trim()?'ok':''}">Nome definido</li><li class="${r.sistema?'ok':''}">Sistema escolhido</li><li class="${r.objetivo.trim()?'ok':''}">Objetivo descrito</li><li class="${semT?'':'ok'}">${semT?`${semT} passo(s) sem título`:'Todos os passos têm título'}</li><li class="${colch?'':'ok'}">${colch?`${colch} trecho(s) em [colchetes] por preencher`:'Nada em [colchetes] por preencher'}</li><li class="${pend?'':'ok'}">${pend?`${pend} passo(s) pendente(s) de confirmação`:'Nenhum passo pendente'}</li></ul></div>
<div class="ia-legend"><h3>Validação dos passos</h3><p><span class="b3d warn">Inferido</span> você escreveu, mas ainda não foi validado com quem executa.</p><p><span class="b3d bad">Pendente</span> falta confirmar este passo.</p><p class="cap3">“Confirmado” só um revisor marca.</p></div></aside></div>
<footer class="fx-foot ia-foot"><span class="cap3">${IA.editId?`Status atual: ${ST_L[IA.status]}`:'Ainda não salvo'}</span><span class="fx-acts">${IA.editId?'':`<button type="button" class="btn3" data-ia="descartar">Descartar</button>`}${IA.editId&&IA.status==='rascunho'?`<button type="button" class="btn3" data-ia="excluir">${ic('trash')}Excluir</button>`:''}<button type="button" class="btn3" data-ia="salvar" data-st="rascunho" ${IA.salvando?'disabled':''}>Salvar rascunho</button><button type="button" class="btn3 pri big" data-ia="salvar" data-st="em_revisao" ${IA.salvando?'disabled':''}>Enviar para revisão</button>${podeRevisar()&&IA.editId&&IA.status==='em_revisao'?`<button type="button" class="btn3 okb big" data-ia="salvar" data-st="publicado">${ic('check')}Publicar</button>`:''}</span></footer>`}

// linha 622 do protótipo
const ACOES5=['abrir','clicar','selecionar','preencher','observar'];

// linha 625 do protótipo
function iaOrigemBox(p){return`<div class="fx-box"><h3>Origem</h3><p>${stChip(p.status)} <span class="mono3">${esc(p.codigo)}</span></p><p class="cap3">Criado pela equipe${p.criado_em?` em ${esc(Fe(p.criado_em.slice(0,10)))}`:''}. Versão ${p.versao||1}.${p.status!=='publicado'?' Ainda não revisado: não use como instrução oficial.':''}</p></div>`}

// linha 626 do protótipo
function iaTools(p){const meu=DEMO||(AUTH.user&&p.criado_por===AUTH.user.id);const pode=(meu&&['rascunho','em_revisao'].includes(p.status))||podeRevisar();return`${stChip(p.status)}${pode?`<button type="button" class="fx-tool" data-ia="editar" data-id="${esc(p.id)}" title="Editar" aria-label="Editar procedimento">${ic('edit')}</button>`:''}${DEMO||podeEditar()?`<button type="button" class="fx-tool" data-ia="copiar-de" data-id="${esc(p.id)}" title="Criar uma cópia" aria-label="Criar uma cópia deste procedimento">${ic('copy')}</button>`:''}`}

// linha 629 do protótipo
document.addEventListener('click',async e=>{const fl=e.target.closest('[data-ia-filtro]');if(fl){IA.filtro=fl.dataset.iaFiltro;render();return}
const b=e.target.closest('[data-ia]');if(!b)return;const a=b.dataset.ia,r=IA.rascunho,i=+b.dataset.i;
if(a==='novo'){if(IA.editId)Object.assign(IA,{estado:'idle',rascunho:null,editId:null});return}
if(a==='novo-branco'){IA.estado='entrada';PG.aba='upload';GQ.msg='';render();window.scrollTo(0,0)}
else if(a==='novo-modelo'){const m=MODELOS.find(x=>x.id===b.dataset.id);abrirEditor({nome:m.nome,objetivo:'',sistema:'',categoria:m.cat,pre_requisitos:[...m.pre],lacunas:[],palavras_chave:[],passos:m.passos.map(s=>({...s}))},{modelo:m.nome})}
else if(a==='novo-dup'||a==='copiar-de'){const p=lt(b.dataset.id);if(!p)return;const rs=procParaRascunho(p);rs.nome=p.name+' (cópia)';rs.passos.forEach(s=>{if(s.validacao==='CONFIRMADO')s.validacao='INFERIDO'});abrirEditor(rs,{copia:p.name});if(a==='copiar-de')go({aba:'procedimentos',novo:'1'})}
else if(a==='retomar'){const g=lerGuardado();if(g)abrirEditor(g.r,g.meta)}
else if(a==='esquecer'){if(conf2('Descartar o rascunho não salvo?')){limparGuardado();render()}}
else if(a==='descartar'){if(conf2('Descartar este rascunho?')){limparGuardado();Object.assign(IA,{estado:'idle',rascunho:null});render()}}
else if(a==='add-step'){r.passos.push(passoVazio());render();setTimeout(()=>{const t=document.querySelectorAll('.ia-st-t');t[t.length-1]?.focus()},30)}
else if(a==='dup-step'){r.passos.splice(i+1,0,JSON.parse(JSON.stringify(r.passos[i])));render()}
else if(a==='rm-step'){if(r.passos[i].titulo&&!conf2(`Remover o passo ${i+1}?`))return;r.passos.splice(i,1);if(!r.passos.length)r.passos.push(passoVazio());render()}
else if(a==='up'&&i>0){[r.passos[i-1],r.passos[i]]=[r.passos[i],r.passos[i-1]];render()}
else if(a==='down'&&i<r.passos.length-1){[r.passos[i+1],r.passos[i]]=[r.passos[i],r.passos[i+1]];render()}
else if(a==='add-item'){r[b.dataset.k].push('');render();setTimeout(()=>{const t=document.querySelectorAll(`[data-ia-list="${b.dataset.k}"]`);t[t.length-1]?.focus()},30)}
else if(a==='rm-item'){r[b.dataset.k].splice(i,1);render()}
else if(a==='salvar')salvar(b.dataset.st);
else if(a==='excluir')excluir(IA.editId);
else if(a==='editar'){const p=lt(b.dataset.id);if(!p)return;IA.rascunho=procParaRascunho(p);IA.editId=p.dbId;IA.status=p.status;IA.meta={};IA.estado='revisar';go({aba:'procedimentos',novo:'1'})}
else if(a==='sair'){await SB.auth.signOut();toast('Você saiu')}
else if(a==='magic'){const f=b.closest('form');const email=f.email.value.trim();if(!email){toast('Informe o e-mail');return}const{error}=await SB.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:location.href.split('#')[0]}});toast(error?'Não foi possível enviar: '+error.message:'Link enviado para '+email)}});

// linha 650 do protótipo
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-ia-form="login"]');if(!f)return;e.preventDefault();const{error}=await SB.auth.signInWithPassword({email:f.email.value.trim(),password:f.senha.value});if(error)toast('Não foi possível entrar: '+error.message)});

// linha 651 do protótipo
document.addEventListener('input',e=>{const t=e.target;
if(t.id==='cr-busca'){const q=t.value.trim().toLowerCase();let n=0;document.querySelectorAll('#cr-lista li').forEach(li=>{const ok=!q||li.dataset.t.includes(q);li.hidden=!ok;if(ok)n++});const nd=document.getElementById('cr-nada');if(nd)nd.hidden=n>0;return}
const r=IA.rascunho;if(!r)return;
if(t.dataset.iaF){r[t.dataset.iaF]=t.value;return}
if(t.dataset.iaList){r[t.dataset.iaList][+t.dataset.i]=t.value;return}
const sk=t.dataset.iaStepK;if(sk){const li=t.closest('.ia-st');r.passos[+li.dataset.i][sk]=t.value;if(sk==='validacao'){li.className='ia-st '+VC(t.value);t.className='ia-vsel '+VC(t.value)}}});

// linha 657 do protótipo
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter'||e.isComposing||!t.matches||!t.matches('.ia-st-t'))return;e.preventDefault();const r=IA.rascunho,i=+t.closest('.ia-st').dataset.i;if(!r||!t.value.trim())return;r.passos.splice(i+1,0,passoVazio());render();setTimeout(()=>document.querySelectorAll('.ia-st-t')[i+1]?.focus(),30)});

// linha 658 do protótipo
document.addEventListener('change',e=>{const t=e.target;if(t.tagName==='SELECT'&&t.closest('.ia-ed'))render()});

// linha 659 do protótipo
['click','input','change'].forEach(ev=>document.addEventListener(ev,()=>{clearTimeout(tAuto);tAuto=setTimeout(guardar,300)}));

// linha 660 do protótipo
iniciarSupabase();

// linha 1506 do protótipo
const PC_POR=12;

// linha 1507 do protótipo
function procFiltra(lista,f,q,terms,ehTime){const recIds=ST.rec.map(r=>r.id);const vista=f.vista;
return lista.filter(p=>{if(vista==='favoritos'&&!isFav(p.id))return false;if(vista==='recentes'&&!recIds.includes(p.id))return false;if(vista==='time'&&!ehTime)return false;
if(f.system&&p.system!==f.system&&!(typeof svIds==='function'&&svIds(f.system,'procedimento').includes(p.id)))return false;if(f.categoria&&(p.category||p.categoria||'')!==f.categoria)return false;if(f.validation&&overall(p)!==f.validation)return false;
if(!ehTime){if(f.flow&&p.flow!==f.flow)return false;if(f.recording&&K(p)!==f.recording)return false}else if(f.flow||f.recording)return false;
if(!terms.length)return true;const h=J([W(p.system).name,p.name,p.objective,p.category??'',p.subcategory??'',...(p.keywords||[]),...(p.path||[]),...p.steps.flatMap(s=>[s.title,s.body??'',s.value??''])].join(' '));return terms.every(t=>h.includes(t))})}

// linha 1512 do protótipo
function procCard2(p,ehTime){const n=p.steps.length,d=ehTime?0:doneCount(p),r=ehTime?0:resumeIdx(p),fav=isFav(p.id);
const v=overall(p),cl={CONFIRMADO:'ok',INFERIDO:'warn',PENDENTE:'bad'}[v]||'';
const chip=ehTime?stChip(p.status):badge(v);
const fonte=ehTime?(p.codigo||'do time'):(p.recording&&Ae[K(p)]?Ae[K(p)]:'');
return`<li class="pc2 ${ehTime?'time':cl}"><button type="button" class="pc2-m" ${dn({p:p.id,passo:String(d&&d<n?r+1:1)})}><span class="pc2-t"><span class="pc2-sys sc${rdCor(p.system)}">${esc(W(p.system).name)}</span><span class="pc2-st">${chip}</span></span><span class="pc2-n">${esc(p.name)}</span><span class="pc2-o">${esc(p.objective||'')}</span>${d?`<span class="mini-prog"><span class="track"><span class="fill" style="display:block;width:${d/n*100}%"></span></span>${d===n?'Concluído':`${d} de ${n} passos`}</span>`:''}<span class="pc2-f"><span>${ic('list')}${n} passo${n===1?'':'s'}</span>${fonte?`<span>${ic('play')}${esc(fonte)}</span>`:''}<span class="pc2-go" aria-hidden="true">${ic('arrow')}</span></span></button><button type="button" class="star-btn" data-act="fav" data-id="${esc(p.id)}" aria-pressed="${fav}" aria-label="${fav?'Remover dos favoritos':'Adicionar aos favoritos'}: ${esc(p.name)}" title="${fav?'Remover dos favoritos':'Favoritar'}">${fav?'★':'☆'}</button></li>`}

// linha 1517 do protótipo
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

// linha 1537 do protótipo
document.addEventListener('change',e=>{if(e.target.id==='caderno-categoria')nav({categoria:e.target.value||null,pag:null},{replace:true})});

// linha 2100 do protótipo
const PG={aba:'upload',tr:'',arq:'',nfal:0,gid:'',cap:'',ini:'',fim:'',rodando:false,abort:null,res:null};

// linha 2101 do protótipo
const PG_MAX=14000;

// linha 2102 do protótipo
const pgGravs=()=>X.filter(r=>r.transcript&&r.transcript.trim());

// linha 2103 do protótipo
function pgFonteNome(){if(PG.gid){const r=X.find(x=>x.id===PG.gid);return r?r.title:''}return PG.arq}

// linha 2104 do protótipo
function pgLinhas(){let ls;if(PG.gid){const r=X.find(x=>x.id===PG.gid);ls=r?gvTrLinhas({transcript:r.transcript}):[]}
else{const ti=PG.tr.trim()?gvTrNorm(PG.tr):null;ls=ti?gvTrLinhas({transcript:ti.texto}):[]}
const a=PG.ini.trim()?gvTempo(PG.ini):0,b=PG.fim.trim()?gvTempo(PG.fim):Infinity;
return{ls:ls.filter(l=>l.t>=(a==null?0:a)&&l.t<(b==null?Infinity:b)),a,b,total:ls.length}}

// linha 2108 do protótipo
const PG_SVG=(d,n)=>`<svg viewBox="0 0 24 24" width="${n||22}" height="${n||22}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// linha 2109 do protótipo
const PG_UP='<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>';

// linha 2110 do protótipo
const PG_SPK='<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>';

// linha 2111 do protótipo
const PG_PEN='<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>';

// linha 2112 do protótipo
const PG_DOC='<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>';

// linha 2114 do protótipo
function iaEntrada(){const gs=pgGravs(),r=PG.gid?X.find(x=>x.id===PG.gid):null,caps=r&&r.chapters?r.chapters:[];
const tem=PG.gid?!!r:!!PG.tr.trim(),up=PG.aba==='upload';
const abas=`<div class="en-tabs" role="tablist" aria-label="Como começar"><button type="button" role="tab" aria-selected="${up}" class="${up?'on':''}" data-pg="aba" data-v="upload">${PG_SVG(PG_UP,16)}Upload inteligente</button><button type="button" role="tab" aria-selected="${!up}" class="${up?'':'on'}" data-pg="aba" data-v="manual">${PG_SVG(PG_PEN,16)}Manual</button></div>`;
const topo=hd4('Novo procedimento','Entrada de material','Upload inteligente ou entrada manual')+abas;
if(!up)return topo+`<section class="en-card"><h2>${PG_SVG(PG_PEN,20)}Escrever do zero</h2><p class="cap3">Você já sabe o processo de cor? Abra o formulário vazio e escreva passo a passo.</p><div class="fx-acts"><button type="button" class="btn3 pri" data-pg="manual-go">${ic('plus')}Começar em branco</button><button type="button" class="btn3" data-pg="voltar">Voltar às opções</button></div></section>`;
return topo+`<div class="en-banner">${PG_SVG(PG_SPK,22)}<div><b>Importação inteligente com IA</b><span>A IA lê a transcrição e propõe o procedimento: nome, objetivo, sistema, passos e o que falta confirmar. Você aprova antes de o formulário ser preenchido.</span></div></div>
<section class="en-card"><h2>${PG_SVG(PG_SPK,20)}Upload inteligente <span class="en-badge">Detecção automática</span></h2>
<label class="en-drop ${tem&&!PG.gid?'ok':''}" for="pg-trf" data-pg-drop><span class="en-dic">${PG_SVG(PG_UP,30)}</span><b>${tem&&!PG.gid?'Trocar o arquivo':'Arraste seu arquivo aqui ou clique para selecionar'}</b><small>${tem&&!PG.gid?esc(PG.arq)+' · '+PG.nfal+' falas reconhecidas':'Formatos aceitos: Word (.docx), PDF, VTT, SRT e TXT, até 10 MB'}</small><span class="en-fmt">${PG_SVG(PG_DOC,18)}${PG_SVG(PG_DOC,18)}${PG_SVG(PG_DOC,18)}</span><input id="pg-trf" class="gv-fin" type="file" accept=".docx,.pdf,.vtt,.srt,.txt" aria-label="Enviar a transcrição em Word ou PDF"></label>
${gs.length?`<div class="en-ou"><div><label class="ia-lbl" for="pg-gid">Ou use uma gravação que já tem transcrição</label><select id="pg-gid" class="sel4"><option value="">Escolher uma gravação…</option>${gs.map(g=>`<option value="${esc(g.id)}" ${PG.gid===g.id?'selected':''}>${esc(g.title)}</option>`).join('')}</select></div>${caps.length?`<div><label class="ia-lbl" for="pg-cap">Capítulo da gravação</label><select id="pg-cap" class="sel4"><option value="">Gravação inteira</option>${caps.map((c,i)=>`<option value="${i}" ${PG.cap===String(i)?'selected':''}>${Z(c.startSeconds)} · ${esc(c.title)}</option>`).join('')}</select></div>`:''}</div>`:''}
<div class="en-info">${PG_SVG(PG_SPK,20)}<div><b>Processamento inteligente</b><span>O sistema lê o arquivo (Word, PDF ou legenda), anonimiza falantes e dados pessoais e envia o texto ao Groq. A IA monta um procedimento por vez; cabem cerca de 25 minutos de fala. Para gravações com vários processos, escolha o capítulo ou envie só o trecho.</span></div></div>
<details class="gv-ia" open><summary>Configuração do Groq</summary><div class="gv-iab"><div class="mp-2"><div><label class="ia-lbl" for="gq-k">Chave da API do Groq</label><input id="gq-k" class="ia-in" type="password" autocomplete="off" spellcheck="false" value="${esc(GQ.chave)}" placeholder="gsk_…"></div><div><label class="ia-lbl" for="gq-m">Modelo</label><select id="gq-m" class="sel4">${GQ_MODELOS.map(([k,n])=>`<option value="${k}" ${GQ.modelo===k?'selected':''}>${esc(n)}</option>`).join('')}</select></div></div>
<label class="gv-ok"><input type="checkbox" id="gq-l" ${GQ.lembrar?'checked':''}> Lembrar a chave neste navegador (só use em computador seu)</label>
<label class="gv-ok"><input type="checkbox" id="gq-c" ${GQ.ciente?'checked':''}> Entendo que o texto da transcrição, já anonimizado, será enviado ao Groq.</label></div></details>
<button type="button" class="en-go" data-pg="gerar" ${PG.rodando||!tem?'disabled':''}>${PG_SVG(PG_SPK,18)}${PG.rodando?'Processando…':'Processar arquivo'}</button>${PG.rodando?'<button type="button" class="btn3 sm en-stop" data-pg="parar">Parar</button>':''}
<p class="cap3 en-hint" role="status">${GQ.msg?esc(GQ.msg):(tem?'Pronto para processar.':'Selecione um arquivo para processar.')}</p>
<div class="fx-acts"><button type="button" class="btn3 sm" data-pg="voltar">Voltar às opções</button></div></section>`}

// linha 2131 do protótipo
function iaPrevia(){const r=PG.res;if(!r)return iaEntrada();const sis=r.sistema==='outro'?'Outro sistema':(at.find(s=>s.id===r.sistema)||{}).name||r.sistema;
const pend=r.passos.filter(p=>p.validacao==='PENDENTE').length;
const lista=(a)=>a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="cap3">Nada informado.</p>';
return hd4('Novo procedimento','Revise o que a IA entendeu','Nada foi salvo ainda. Confira o nome, os passos e o que falta confirmar. Depois aprove para abrir o formulário preenchido.')+
`<div class="en-banner ok">${PG_SVG('<path d="M20 6L9 17l-5-5"/>',22)}<div><b>Análise concluída${pgFonteNome()?` · ${esc(pgFonteNome())}`:''}</b><span>${r.passos.length} passo${r.passos.length===1?'':'s'}${pend?`, ${pend} marcado${pend===1?'':'s'} como pendente${pend===1?'':'s'} por dúvida da IA`:''}. A IA pode errar: confira com quem executa o processo.</span></div></div>
<section class="en-card en-prev"><dl><div><dt>Nome do procedimento</dt><dd><b>${esc(r.nome)}</b></dd></div><div><dt>Sistema</dt><dd>${esc(sis)}${r.categoria?` · ${esc(r.categoria)}`:''}</dd></div><div class="w"><dt>Objetivo</dt><dd>${esc(r.objetivo)||'<span class="cap3">Nada informado.</span>'}</dd></div><div class="w"><dt>Antes de começar</dt><dd>${lista(r.pre_requisitos)}</dd></div></dl>
<h3>Passos</h3><ol class="en-passos">${r.passos.map((p,i)=>`<li class="en-st" data-i="${i}"><span class="ia-n">${i+1}</span><div><b>${esc(p.titulo)}</b> <span class="b3d mute">${esc(Ze[p.acao]||p.acao)}</span> <span class="b3d ${p.validacao==='PENDENTE'?'bad':'warn'}">${esc(Ge[p.validacao])}</span>${p.descricao?`<small>${esc(p.descricao)}</small>`:''}${p.valor?`<small>Valor: <code>${esc(p.valor)}</code></small>`:''}${p.observacao?`<small>Observação: ${esc(p.observacao)}</small>`:''}</div></li>`).join('')}</ol>
<h3>O que ainda falta confirmar</h3>${lista(r.lacunas)}
<div class="fx-acts en-acts"><button type="button" class="en-go" data-pg="aprovar">${PG_SVG('<path d="M20 6L9 17l-5-5"/>',18)}Aprovar e preencher o formulário</button><button type="button" class="btn3" data-pg="refazer">Refazer</button><button type="button" class="btn3" data-pg="descartar">Descartar</button></div></section>`}

// linha 2141 do protótipo
function pgExemplo(){const alvo=G.find(p=>/usuário de loja/i.test(p.name)&&p.steps.length>=4)||G.find(p=>p.steps.length>=4&&p.system==='soma')||G.find(p=>p.steps.length>=4);if(!alvo)return'';
const cut=(t,n)=>String(t||'').slice(0,n);
return JSON.stringify({nome:alvo.name,objetivo:cut(alvo.objective,200),sistema:alvo.system,categoria:cut((alvo.path||[])[1]||'',60),pre_requisitos:(alvo.prerequisites||[]).slice(0,3).map(x=>cut(x,120)),passos:alvo.steps.slice(0,4).map(s=>({titulo:cut(s.title,90),descricao:cut(s.body,180),acao:s.action,valor:'',observacao:cut(s.note,120),certeza:'alta'})),lacunas:(alvo.gaps||[]).slice(0,2).map(x=>cut(x,120))})}

// linha 2144 do protótipo
function pgPrompt(ls){return`Sistemas disponíveis (use exatamente o id):
${at.map(s=>`- ${s.id} = ${s.name}`).join('\n')}
- outro = Outro sistema

Exemplo de procedimento já cadastrado (siga este estilo de escrita):
${pgExemplo()}

Transcrição do treinamento (cada linha começa com o horário):
${ls.map(l=>`[${Z(l.t)}] ${l.x}`).join('\n')}

Monte UM procedimento passo a passo com o que foi ensinado neste trecho. Regras:
- "nome": começa com verbo no infinitivo, até 90 caracteres (ex.: "Solicitar usuário de loja").
- "objetivo": uma ou duas frases dizendo para que serve e quando usar.
- "sistema": o id do sistema da lista onde o processo acontece; se nenhum servir, "outro".
- "categoria": curta (ex.: "Criação de Usuário"), ou vazio.
- "pre_requisitos": lista do que é preciso ter antes (acessos, dados); lista vazia se não foi dito.
- "passos": em ordem. Cada passo tem "titulo" (verbo no imperativo, ex.: "Abra o formulário"), "descricao" (detalhes só do que foi dito), "acao" (abrir, clicar, selecionar, preencher ou observar), "valor" (nome exato do campo, botão ou opção, só se foi dito; senão vazio), "observacao" (alerta ou exceção dita; senão vazio), e "certeza" ("alta" se o passo foi mostrado ou dito com clareza; "baixa" se você deduziu ou ficou ambíguo) e "minuto" (o horário [h:mm:ss] copiado da transcrição, da fala em que o passo começa; vazio se não souber).
- "lacunas": o que não ficou claro e precisa ser confirmado com quem executa.
Não invente campos, regras nem nomes de pessoas. Não escreva senhas, e-mails nem outros dados pessoais. Se o trecho não ensina um procedimento, devolva "passos": [].
Responda só com JSON neste formato: {"nome":"","objetivo":"","sistema":"","categoria":"","pre_requisitos":[],"passos":[{"titulo":"","descricao":"","acao":"","valor":"","observacao":"","certeza":"","minuto":""}],"lacunas":[]}`}

// linha 2164 do protótipo
function pgLer(json){let o;try{o=JSON.parse(json?.choices?.[0]?.message?.content||'')}catch(e){return null}
const t=(v,n)=>String(v==null?'':v).replace(/\s+/g,' ').trim().slice(0,n),lista=(a,n,m)=>(Array.isArray(a)?a:[]).map(x=>t(x,m)).filter(Boolean).slice(0,n);
const sistema=at.some(s=>s.id===o?.sistema)?o.sistema:'outro';
const passos=(Array.isArray(o?.passos)?o.passos:[]).map(p=>({titulo:t(p?.titulo,200),descricao:t(p?.descricao,800),acao:ACOES5.includes(p?.acao)?p.acao:'clicar',valor:t(p?.valor,200)||null,observacao:t(p?.observacao,400)||null,validacao:p?.certeza==='baixa'?'PENDENTE':'INFERIDO',tempo:vtParse(p?.minuto)})).filter(p=>p.titulo).slice(0,40);
if(!passos.length)return null;
return{nome:t(o.nome,140),objetivo:t(o.objetivo,600),sistema,categoria:t(o.categoria,60),pre_requisitos:lista(o.pre_requisitos,12,200),lacunas:lista(o.lacunas,12,250),palavras_chave:[],passos}}

// linha 2170 do protótipo
async function pgArquivo(f0){const r=await gvExtrair(f0);if(!r)return;Object.assign(PG,{tr:r.texto,arq:f0.name,nfal:r.ti.falas,gid:'',cap:'',ini:'',fim:''});GQ.msg='';render();toast(`Arquivo lido: ${r.ti.falas} falas reconhecidas.`)}

// linha 2171 do protótipo
async function pgGerar(){if(PG.rodando)return;
if(!/^gsk_[A-Za-z0-9_-]{20,}$/.test(GQ.chave.trim())){toast('Cole a chave do Groq (ela começa com gsk_).');return}
if(!GQ.ciente){toast('Marque a confirmação de envio do texto ao Groq.');return}
const {ls,a,b,total}=pgLinhas();
if(!total){toast('Envie a transcrição ou escolha uma gravação antes.');return}
if(a==null||b==null){toast('Horário inválido.');return}
if(!ls.length){toast('Não há falas nesse trecho.');return}
const chars=ls.reduce((n,l)=>n+l.x.length+10,0);
if(chars>PG_MAX){GQ.msg=`O texto tem cerca de ${Math.round(chars/1000)} mil caracteres, mais do que cabe de uma vez (cerca de ${PG_MAX/1000} mil). Se for uma gravação cadastrada, escolha um capítulo; se for arquivo, envie só o trecho do procedimento que você quer montar.`;render();return}
GQ.msg='Lendo a transcrição e montando o procedimento…';PG.rodando=true;PG.abort=new AbortController();render();
try{const j=await gqChamar({model:GQ.modelo,temperature:0.2,response_format:{type:'json_object'},messages:[{role:'system',content:'Você documenta procedimentos operacionais de TI a partir de transcrições de treinamentos. Responda somente com JSON válido.'},{role:'user',content:pgPrompt(ls)}]},PG.abort.signal);
const r=pgLer(j);
if(!r){GQ.msg='A IA não encontrou um procedimento nesse texto (ou respondeu em formato inesperado). Ajuste o trecho ou tente de novo.'}
else{if(!r.nome)r.nome='Procedimento a partir de '+(pgFonteNome()||'transcrição');GQ.msg='';if(PG.gid){r.gravacao_id=PG.gid;r.video_inicio=Number.isFinite(ls[0]&&ls[0].t)?ls[0].t:null}PG.res=r;IA.rascunho=r;IA.editId=null;IA.estado='previa';PG.rodando=false;PG.abort=null;render();window.scrollTo(0,0);return}}
catch(e){GQ.msg=e&&e.name==='AbortError'?'Processamento interrompido.':(e.message||'Falha ao falar com o Groq.')}
PG.rodando=false;PG.abort=null;render()}

// linha 2187 do protótipo
document.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(!b)return;const a=b.dataset.pg;
if(a==='gerar')pgGerar();
else if(a==='parar'&&PG.abort)PG.abort.abort();
else if(a==='aba'){PG.aba=b.dataset.v;render()}
else if(a==='manual-go'){abrirEditor(novoVazio(),{})}
else if(a==='voltar'){IA.estado='idle';IA.rascunho=null;GQ.msg='';render()}
else if(a==='aprovar'&&PG.res){const r=PG.res;PG.res=null;IA.editId=null;abrirEditor(r,{ia:pgFonteNome()||'transcrição'})}
else if(a==='refazer'){PG.res=null;IA.rascunho=null;IA.estado='entrada';render()}
else if(a==='descartar'){PG.res=null;IA.rascunho=null;IA.estado='idle';GQ.msg='';render()}});

// linha 2196 do protótipo
document.addEventListener('change',e=>{const t=e.target;
if(t.id==='pg-trf'&&t.files&&t.files[0]){pgArquivo(t.files[0]);return}
if(t.id==='pg-gid'){Object.assign(PG,{gid:t.value,cap:'',ini:'',fim:''});if(t.value)Object.assign(PG,{tr:'',arq:'',nfal:0});render();return}
if(t.id==='pg-cap'){PG.cap=t.value;const r=X.find(x=>x.id===PG.gid),cs=r&&r.chapters?r.chapters:[];if(t.value===''){PG.ini='';PG.fim=''}else{const i=+t.value;PG.ini=Z(cs[i].startSeconds);PG.fim=cs[i+1]?Z(cs[i+1].startSeconds):''}render()}});

// linha 2200 do protótipo
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('[data-pg-drop]');if(d){e.preventDefault();d.classList.add('arrasta')}});

// linha 2201 do protótipo
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('[data-pg-drop]');if(d)d.classList.remove('arrasta')});

// linha 2202 do protótipo
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('[data-pg-drop]');if(!d)return;e.preventDefault();d.classList.remove('arrasta');const f0=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f0)pgArquivo(f0)});

// linha 2349 do protótipo
function hmsTxt(t){if(!Number.isFinite(t))return'';t=Math.max(0,Math.floor(t));const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return(h?h+':'+String(m).padStart(2,'0'):String(m))+':'+String(s).padStart(2,'0')}

// linha 2350 do protótipo
function hmsP(t){t=Math.max(0,Math.floor(t));return String(Math.floor(t/3600)).padStart(2,'0')+':'+String(Math.floor(t%3600/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}

// linha 2351 do protótipo
function vtParse(txt){const m=/^\s*\[?(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)\]?\s*$/.exec(String(txt==null?'':txt));if(!m)return null;return(m[1]?+m[1]*3600:0)+(+m[2])*60+(+m[3])}

// linha 2352 do protótipo
function vidCard(r){const rec=X.find(x=>x.id===r.gravacao_id),caps=(rec&&rec.chapters)||[];
return`<div class="ia-vid"><h3>Vídeo de origem</h3>${X.length?`<div class="ia-row"><label class="ia-lbl">Gravação (o botão de demonstração abre o vídeo no minuto indicado)<select class="sel4" data-ia-f="gravacao_id"><option value="">Sem vídeo</option>${X.map(x=>`<option value="${esc(x.id)}" ${x.id===r.gravacao_id?'selected':''}>${esc(x.title)}${x.date?' · '+esc(Fe(x.date)):''}</option>`).join('')}</select></label>${r.gravacao_id?`<label class="ia-lbl">Procedimento começa no minuto<input class="ia-in mono" data-ia-vt="inicio" value="${esc(hmsTxt(r.video_inicio))}" placeholder="Ex.: 12:30"></label>`:''}</div>
${caps.length?`<label class="ia-lbl">Ou escolha um capítulo da gravação<select class="sel4" data-ia-vt="cap"><option value="">Escolher capítulo…</option>${caps.map(c=>`<option value="${c.startSeconds}">${esc(hmsTxt(c.startSeconds))} · ${esc(c.title)}</option>`).join('')}</select></label>`:''}`:'<p class="cap3">Nenhuma gravação cadastrada ainda. Cadastre em Gravações e volte aqui.</p>'}</div>`}

// linha 2355 do protótipo
document.addEventListener('change',e=>{const t=e.target,r=IA.rascunho;if(!r)return;
if(t.dataset&&t.dataset.iaF==='gravacao_id'){r.gravacao_id=t.value;if(!t.value)r.video_inicio=null;render();return}
const k=t.dataset&&t.dataset.iaVt;if(!k)return;
if(k==='cap'){if(t.value!==''){r.video_inicio=+t.value;render()}return}
const v=t.value.trim(),sec=v===''?null:vtParse(v);
if(v!==''&&sec==null){toast('Use o formato minutos:segundos, por exemplo 12:30 (ou 1:05:10).');t.value=hmsTxt(k==='inicio'?r.video_inicio:r.passos[+t.closest('.ia-st').dataset.i].tempo);return}
if(k==='inicio')r.video_inicio=sec;else r.passos[+t.closest('.ia-st').dataset.i].tempo=sec;t.value=hmsTxt(sec)});

