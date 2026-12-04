// REFERÊNCIA: trechos copiados do protótipo para a tela 08-demandas. Não roda sozinho.

// linha 669 do protótipo
I3.task='<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m9 12 2 2 4-4"/>';

// linha 670 do protótipo
I3.cal='<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>';

// linha 671 do protótipo
I3.left='<path d="m15 6-6 6 6 6"/>';

// linha 671 do protótipo
I3.right='<path d="m9 6 6 6-6 6"/>';

// linha 671 do protótipo
I3.clock='<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>';

// linha 672 do protótipo
I3.grip='<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>';

// linha 673 do protótipo
I3.chat='<path d="M5 5h14v10H10l-5 4z"/>';

// linha 673 do protótipo
I3.tag='<path d="M4 12V4h8l8 8-8 8z"/><circle cx="8.5" cy="8.5" r="1.2"/>';

// linha 673 do protótipo
I3.arch='<rect x="4" y="4" width="16" height="5" rx="1"/><path d="M6 9v10h12V9M10 13h4"/>';

// linha 674 do protótipo
const CORES={azul:'#0054EC',indigo:'#2226C0',ciano:'#00FAFB',magenta:'#FD11A4',coral:'#FD5665',roxo:'#960A9C',grafite:'#4A4E5E',cinza:'#C9CCD6'};

// linha 675 do protótipo
const COR_ESC=new Set(['ciano','cinza']);

// linha 676 do protótipo
const ETQ_PADRAO=()=>[{id:'e-urg',nome:'Urgente',cor:'magenta'},{id:'e-alta',nome:'Alta',cor:'coral'},{id:'e-media',nome:'Média',cor:'azul'},{id:'e-baixa',nome:'Baixa',cor:'cinza'},{id:'e-bloq',nome:'Bloqueado',cor:'roxo'}];

// linha 677 do protótipo
const DM={q:[],l:[],c:[],quadro:null,vista:'quadro',f:{q:'',etq:'',resp:''},carregado:false,carregando:false,edit:null,add:null,addLista:'',edQ:null,mes:null,dia:null,drag:null,ck:{}};

// linha 678 do protótipo
const uid=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);

// linha 679 do protótipo
const pad2=n=>String(n).padStart(2,'0');

// linha 680 do protótipo
const isoDe=d=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;

// linha 681 do protótipo
const hojeISO=()=>isoDe(new Date());

// linha 682 do protótipo
const meuNome=()=>DEMO?'Eu':(AUTH.user?.email||'');

// linha 683 do protótipo
const dmPode=()=>DEMO||podeEditar();

// linha 684 do protótipo
const souEu=r=>(r||'').trim().toLowerCase()===meuNome().toLowerCase();

// linha 685 do protótipo
const ehMeu=c=>(c.responsaveis||[]).some(souEu);

// linha 686 do protótipo
const atrasado=c=>!c.concluida&&c.prazo&&c.prazo<hojeISO();

// linha 687 do protótipo
const quadroAtual=()=>DM.q.find(x=>x.id===DM.quadro)||DM.q[0]||null;

// linha 688 do protótipo
const listasDe=qid=>DM.l.filter(l=>l.quadro_id===qid&&!l.arquivada).sort((a,b)=>a.posicao-b.posicao);

// linha 689 do protótipo
const todosCartoes=()=>DM.c.filter(c=>!c.arquivada&&DM.q.some(q=>q.id===c.quadro_id));

// linha 690 do protótipo
const cartaoPorId=id=>DM.c.find(c=>c.id===id);

// linha 691 do protótipo
const iniciais=n=>{const p=(n||'?').replace(/@.*/,'').split(/[\s._-]+/).filter(Boolean);return((p[0]?.[0]||'?')+(p[1]?.[0]||'')).toUpperCase()};

// linha 693 do protótipo
let c2k=null,c2t;

// linha 693 do protótipo
function conf2(msg){if(c2k===msg){clearTimeout(c2t);c2k=null;return true}c2k=msg;toast(String(msg).replace(/\?.*$/,'?')+' Toque de novo para confirmar.');clearTimeout(c2t);c2t=setTimeout(()=>{c2k=null},4500);return false}

// linha 696 do protótipo
const DEMO_KEY='po-quadros-demo';

// linha 697 do protótipo
function gravarDemoDM(){try{localStorage.setItem(DEMO_KEY,JSON.stringify({q:DM.q,l:DM.l,c:DM.c}))}catch(e){}}

// linha 698 do protótipo
async function carregarDM(){if(DM.carregando)return;DM.carregando=true;await new Promise(r=>setTimeout(r,0));
try{if(DEMO){const x=JSON.parse(localStorage.getItem(DEMO_KEY)||'null')||{q:[],l:[],c:[]};Object.assign(DM,{q:x.q,l:x.l,c:x.c})}
else{if(!SB||!AUTH.user){DM.carregando=false;return}
const[a,b,c]=await Promise.all([SB.from('quadros').select('*').eq('arquivado',false).order('criado_em'),SB.from('listas').select('*').eq('arquivada',false).order('posicao'),SB.from('demandas').select('*').eq('arquivada',false).order('posicao')]);
const er=a.error||b.error||c.error;if(er)throw er;Object.assign(DM,{q:a.data,l:b.data,c:c.data})}
if(!DM.quadro||!DM.q.some(x=>x.id===DM.quadro))DM.quadro=DM.q[0]?.id||null;DM.carregado=true}
catch(e){toast('Não foi possível carregar as demandas: '+(e.message||e));DM.carregado=true}
DM.carregando=false;dmRender()}

// linha 706 do protótipo
async function persistir(t,k,dado,id){if(DEMO){gravarDemoDM();return true}
try{let r;if(k==='ins')r=await SB.from(t).insert(dado);else if(k==='upd')r=await SB.from(t).update(dado).eq('id',id);else r=await SB.from(t).delete().eq('id',id);if(r.error)throw r.error;return true}
catch(e){toast('Não foi possível salvar: '+(e.message||e));DM.carregado=false;carregarDM();return false}}

// linha 709 do protótipo
function dmRender(){const el=document.querySelector('.dm-lists');const sx=el?el.scrollLeft:0;const sy=[...document.querySelectorAll('.dm-cards')].map(c=>c.scrollTop);const mb=document.querySelector('.dm-md .dm-body');const my=mb?mb.scrollTop:0;
render();requestAnimationFrame(()=>{const e2=document.querySelector('.dm-lists');if(e2)e2.scrollLeft=sx;document.querySelectorAll('.dm-cards').forEach((c,i)=>{if(sy[i])c.scrollTop=sy[i]});const m2=document.querySelector('.dm-md .dm-body');if(m2)m2.scrollTop=my})}

// linha 713 do protótipo
const posEntre=(arr,i)=>{const a=arr[i-1],b=arr[i];if(a&&b)return(a.posicao+b.posicao)/2;if(a)return a.posicao+1024;if(b)return b.posicao-1024;return 1024};

// linha 714 do protótipo
async function criarQuadro(nome){nome=nome.trim();if(nome.length<2){toast('Dê um nome ao quadro');return}
const q={id:uid(),nome,etiquetas:ETQ_PADRAO(),arquivado:false,criado_por:AUTH.user?.id||null,criado_em:new Date().toISOString()};const ls=['A fazer','Em andamento','Em revisão','Concluído'].map((n,i)=>({id:uid(),quadro_id:q.id,nome:n,posicao:(i+1)*1024,arquivada:false}));
DM.q.push(q);DM.l.push(...ls);DM.quadro=q.id;DM.edQ=null;dmRender();
if(DEMO)gravarDemoDM();else{const row={id:q.id,nome:q.nome,etiquetas:q.etiquetas,criado_por:q.criado_por};if(await persistir('quadros','ins',row))await persistir('listas','ins',ls.map(l=>({id:l.id,quadro_id:l.quadro_id,nome:l.nome,posicao:l.posicao})))}}

// linha 718 do protótipo
async function renomearQuadro(id,nome){const q=DM.q.find(x=>x.id===id);nome=nome.trim();if(!q||nome.length<2)return;q.nome=nome;DM.edQ=null;dmRender();await persistir('quadros','upd',{nome},id)}

// linha 719 do protótipo
async function arquivarQuadro(id){const q=DM.q.find(x=>x.id===id);if(!q)return;q.arquivado=true;DM.q=DM.q.filter(x=>x.id!==id);DM.quadro=DM.q[0]?.id||null;dmRender();if(DEMO)gravarDemoDM();else await persistir('quadros','upd',{arquivado:true},id);toast('Quadro arquivado')}

// linha 720 do protótipo
const podeExcluirQ=q=>DEMO||AUTH.papel==='admin'||(AUTH.user&&q.criado_por===AUTH.user.id);

// linha 721 do protótipo
async function excluirQuadro(id){const q=DM.q.find(x=>x.id===id);if(!q)return;DM.q=DM.q.filter(x=>x.id!==id);DM.l=DM.l.filter(l=>l.quadro_id!==id);DM.c=DM.c.filter(c=>c.quadro_id!==id);DM.quadro=DM.q[0]?.id||null;DM.edit=null;dmRender();if(DEMO)gravarDemoDM();else await persistir('quadros','del',null,id);toast('Quadro excluído')}

// linha 722 do protótipo
async function criarLista(nome){const qd=quadroAtual();nome=nome.trim();if(!qd||!nome)return;const ls=listasDe(qd.id);const l={id:uid(),quadro_id:qd.id,nome,posicao:(ls.at(-1)?.posicao||0)+1024,arquivada:false};DM.l.push(l);DM.addLista='';dmRender();
if(DEMO)gravarDemoDM();else await persistir('listas','ins',{id:l.id,quadro_id:l.quadro_id,nome:l.nome,posicao:l.posicao})}

// linha 724 do protótipo
async function renomearLista(id,nome){const l=DM.l.find(x=>x.id===id);nome=nome.trim();if(!l||!nome||l.nome===nome){dmRender();return}l.nome=nome;await persistir('listas','upd',{nome},id)}

// linha 725 do protótipo
async function arquivarLista(id){const l=DM.l.find(x=>x.id===id);if(!l)return;l.arquivada=true;dmRender();if(DEMO)gravarDemoDM();else await persistir('listas','upd',{arquivada:true},id);toast('Lista arquivada')}

// linha 726 do protótipo
async function moverLista(id,idx){const l=DM.l.find(x=>x.id===id);if(!l)return;const ls=listasDe(l.quadro_id).filter(x=>x.id!==id);l.posicao=posEntre(ls,idx);dmRender();if(DEMO)gravarDemoDM();else await persistir('listas','upd',{posicao:l.posicao},id)}

// linha 727 do protótipo
async function criarCartao(listaId,titulo){titulo=titulo.trim();const l=DM.l.find(x=>x.id===listaId);if(!l||!titulo)return;const cs=DM.c.filter(c=>c.lista_id===listaId&&!c.arquivada).sort((a,b)=>a.posicao-b.posicao);
const c={id:uid(),quadro_id:l.quadro_id,lista_id:listaId,posicao:(cs.at(-1)?.posicao||0)+1024,titulo,descricao:'',etiquetas:[],responsaveis:[],prazo:null,concluida:false,checklist:[],comentarios:[],procedimento_ref:null,arquivada:false,criado_por:AUTH.user?.id||null,criado_em:new Date().toISOString(),atualizado_em:new Date().toISOString()};
DM.c.push(c);DM.add={l:listaId,texto:''};dmRender();setTimeout(()=>document.getElementById('dm-nc')?.focus(),30);
if(DEMO)gravarDemoDM();else{const{id,quadro_id,lista_id,posicao,criado_por}=c;await persistir('demandas','ins',{id,quadro_id,lista_id,posicao,titulo,criado_por})}}

// linha 731 do protótipo
async function atualizarCartao(id,patch){const c=cartaoPorId(id);if(!c)return;Object.assign(c,patch,{atualizado_em:new Date().toISOString()});if(DEMO)gravarDemoDM();else await persistir('demandas','upd',patch,id)}

// linha 732 do protótipo
async function moverCartao(id,listaId,idx){const c=cartaoPorId(id),l=DM.l.find(x=>x.id===listaId);if(!c||!l)return;const cs=DM.c.filter(x=>x.lista_id===listaId&&!x.arquivada&&x.id!==id).sort((a,b)=>a.posicao-b.posicao);
const patch={lista_id:listaId,quadro_id:l.quadro_id,posicao:posEntre(cs,idx==null?cs.length:idx)};Object.assign(c,patch);dmRender();if(DEMO)gravarDemoDM();else await persistir('demandas','upd',patch,id)}

// linha 734 do protótipo
async function excluirCartao(id){const c=cartaoPorId(id);if(!c)return;DM.c=DM.c.filter(x=>x.id!==id);DM.edit=null;dmRender();if(DEMO)gravarDemoDM();else await persistir('demandas','del',null,id);toast('Cartão excluído')}

// linha 735 do protótipo
const podeExcluir=c=>DEMO||(AUTH.papel==='admin')||(AUTH.user&&c.criado_por===AUTH.user.id);

// linha 738 do protótipo
const etqDe=(qd,id)=>(qd?.etiquetas||[]).find(e=>e.id===id);

// linha 739 do protótipo
const chipEtq=e=>`<span class="dm-etq" style="--c:${CORES[e.cor]||CORES.azul};--t:${COR_ESC.has(e.cor)?'#151720':'#fff'}">${esc(e.nome)}</span>`;

// linha 740 do protótipo
function chipPrazo(c){if(!c.prazo)return'';const cls=c.concluida?'ok':atrasado(c)?'late':c.prazo<=isoDe(new Date(Date.now()+864e5))?'soon':'';return`<span class="dm-prazo ${cls}">${ic('clock')}${atrasado(c)?'Atrasado · ':''}${esc(Fe(c.prazo))}</span>`}

// linha 741 do protótipo
function passa(c){const f=DM.f,q=f.q.trim().toLowerCase();return(!q||(c.titulo+' '+(c.descricao||'')).toLowerCase().includes(q))&&(!f.etq||(c.etiquetas||[]).includes(f.etq))&&(!f.resp||(f.resp==='__sem'?!(c.responsaveis||[]).length:(c.responsaveis||[]).some(r=>r.toLowerCase()===f.resp.toLowerCase())))}

// linha 742 do protótipo
function cartaoHtml(c,qd,ls){const pode=dmPode(),ck=c.checklist||[],feitos=ck.filter(x=>x.feito).length,i=ls.findIndex(l=>l.id===c.lista_id);const ref=c.procedimento_ref&&lt(c.procedimento_ref);
return`<article class="dm-card ${c.concluida?'feito':''}" ${pode?'draggable="true"':''} data-dm-card="${esc(c.id)}">
${(c.etiquetas||[]).length?`<div class="dm-etqs">${c.etiquetas.map(id=>etqDe(qd,id)).filter(Boolean).map(chipEtq).join('')}</div>`:''}
<div class="dm-tr">${pode?`<button type="button" class="dm-ck ${c.concluida?'on':''}" data-dm="alternar" data-id="${esc(c.id)}" aria-pressed="${!!c.concluida}" aria-label="${c.concluida?'Reabrir':'Concluir'}: ${esc(c.titulo)}">${c.concluida?ic('check'):''}</button>`:''}<button type="button" class="dm-t" data-dm="abrir" data-id="${esc(c.id)}">${esc(c.titulo)}</button></div>
<div class="dm-bd">${chipPrazo(c)}${ck.length?`<span class="dm-b ${feitos===ck.length?'ok':''}">${ic('check')}${feitos}/${ck.length}</span>`:''}${(c.comentarios||[]).length?`<span class="dm-b">${ic('chat')}${c.comentarios.length}</span>`:''}${c.descricao?`<span class="dm-b" title="Tem descrição">${ic('edit')}</span>`:''}${ref?`<span class="dm-b" title="${esc(ref.name)}">${ic('list')}</span>`:''}
<span class="grow"></span>${(c.responsaveis||[]).slice(0,3).map(r=>`<span class="dm-av" title="${esc(r)}" aria-label="${esc(r)}">${esc(iniciais(r))}</span>`).join('')}${(c.responsaveis||[]).length>3?`<span class="dm-av">+${c.responsaveis.length-3}</span>`:''}</div>
${pode?`<div class="dm-mv"><button type="button" class="fx-tool" data-dm="mover" data-id="${esc(c.id)}" data-dir="-1" ${i<=0?'disabled':''} aria-label="Mover para a lista anterior">${ic('left')}</button><button type="button" class="fx-tool" data-dm="mover" data-id="${esc(c.id)}" data-dir="1" ${i>=ls.length-1?'disabled':''} aria-label="Mover para a próxima lista">${ic('right')}</button></div>`:''}</article>`}

// linha 749 do protótipo
function listaHtml(l,qd,ls){const pode=dmPode();const cs=DM.c.filter(c=>c.lista_id===l.id&&!c.arquivada).sort((a,b)=>a.posicao-b.posicao);const vis=cs.filter(passa);const add=DM.add&&DM.add.l===l.id;
return`<section class="dm-list" data-dm-list="${esc(l.id)}" aria-label="${esc(l.nome)}"><header class="dm-lh">${pode?`<span class="dm-grip" draggable="true" data-dm-lgrip="${esc(l.id)}" title="Arraste para reordenar" aria-hidden="true">${ic('grip')}</span>`:''}<input class="dm-ln" data-dm-ln="${esc(l.id)}" value="${esc(l.nome)}" aria-label="Nome da lista" ${pode?'':'readonly'}><b class="mono3">${vis.length}${vis.length!==cs.length?'/'+cs.length:''}</b>${pode?`<button type="button" class="fx-tool" data-dm="arq-lista" data-id="${esc(l.id)}" title="Arquivar lista" aria-label="Arquivar lista ${esc(l.nome)}">${ic('arch')}</button>`:''}</header>
<div class="dm-cards" data-dm-cards="${esc(l.id)}">${vis.map(c=>cartaoHtml(c,qd,ls)).join('')}</div>
${pode?(add?`<form class="dm-nc" data-dm-form="cartao" data-l="${esc(l.id)}"><textarea id="dm-nc" class="ia-ta" rows="2" placeholder="Título do cartão. Enter adiciona." aria-label="Título do novo cartão">${esc(DM.add.texto)}</textarea><div class="fx-acts"><button type="submit" class="btn3 pri sm">Adicionar</button><button type="button" class="btn3 sm" data-dm="cancelar-add">Cancelar</button></div></form>`:`<button type="button" class="dm-addc" data-dm="add-cartao" data-id="${esc(l.id)}">${ic('plus')}Adicionar cartão</button>`):''}</section>`}

// linha 753 do protótipo
function quadroHtml(){const qd=quadroAtual(),ls=listasDe(qd.id),pode=dmPode();
return`<div class="dm-lists" data-dm-lists>${ls.map(l=>listaHtml(l,qd,ls)).join('')}${pode?(DM.addLista!==''&&DM.addLista!==false?`<form class="dm-list dm-nl" data-dm-form="lista"><input id="dm-nl" class="ia-in" value="${esc(DM.addLista===true?'':DM.addLista)}" placeholder="Nome da lista" aria-label="Nome da nova lista"><div class="fx-acts"><button type="submit" class="btn3 pri sm">Adicionar lista</button><button type="button" class="btn3 sm" data-dm="cancelar-lista">Cancelar</button></div></form>`:`<button type="button" class="dm-list dm-addl" data-dm="add-lista">${ic('plus')}Adicionar outra lista</button>`):''}</div>`}

// linha 755 do protótipo
function linhaCartao(c){const qd=DM.q.find(q=>q.id===c.quadro_id),l=DM.l.find(x=>x.id===c.lista_id);return`<li class="dm-row ${atrasado(c)?'late':''}"><button type="button" class="dm-ck ${c.concluida?'on':''}" ${dmPode()?`data-dm="alternar" data-id="${esc(c.id)}"`:'disabled'} aria-pressed="${!!c.concluida}" aria-label="${c.concluida?'Reabrir':'Concluir'}: ${esc(c.titulo)}">${c.concluida?ic('check'):''}</button><div class="dm-row-b"><button type="button" class="dm-t" data-dm="abrir" data-id="${esc(c.id)}">${esc(c.titulo)}</button><div class="dm-bd">${chipPrazo(c)}<span class="cap3">${esc(qd?.nome||'')} › ${esc(l?.nome||'')}</span>${(c.etiquetas||[]).map(id=>etqDe(qd,id)).filter(Boolean).map(chipEtq).join('')}</div></div></li>`}

// linha 756 do protótipo
function dmMinhas(){const hoje=hojeISO(),f7=isoDe(new Date(Date.now()+7*864e5));const todos=todosCartoes().filter(ehMeu).filter(passa),ab=todos.filter(c=>!c.concluida);
const gr=[['Atrasados',ab.filter(c=>c.prazo&&c.prazo<hoje)],['Hoje',ab.filter(c=>c.prazo===hoje)],['Próximos 7 dias',ab.filter(c=>c.prazo>hoje&&c.prazo<=f7)],['Depois',ab.filter(c=>c.prazo>f7)],['Sem prazo',ab.filter(c=>!c.prazo)],['Concluídos',todos.filter(c=>c.concluida)]].filter(g=>g[1].length);const ord=a=>a.slice().sort((x,y)=>(x.prazo||'9999').localeCompare(y.prazo||'9999'));
return`<div class="dm-mine"><p class="cap3 dm-aviso">Cartões de todos os quadros atribuídos a <b>${esc(meuNome()||'você')}</b>. ${DEMO?'No modo demonstração, use “Atribuir a mim” no cartão.':'O responsável precisa ser o seu e-mail de login.'}</p>${gr.map(([t,a])=>`<section class="dm-grp ${t==='Atrasados'?'late':''}"><h2>${t} <b class="mono3">${a.length}</b></h2><ul>${ord(a).map(linhaCartao).join('')}</ul></section>`).join('')||`<p class="empty4">Nada atribuído a você${DM.f.q||DM.f.etq?' neste filtro':''}.</p>`}</div>`}

// linha 759 do protótipo
function dmCalendario(){const l=todosCartoes().filter(passa).filter(c=>c.prazo),hoje=hojeISO();if(!DM.mes){const n=new Date();DM.mes=new Date(n.getFullYear(),n.getMonth(),1)}
const y=DM.mes.getFullYear(),m=DM.mes.getMonth(),ini=DM.mes.getDay(),dias=new Date(y,m+1,0).getDate();const mesNome=(t=>t[0].toUpperCase()+t.slice(1))(DM.mes.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}));
if(!DM.dia||DM.dia.slice(0,7)!==`${y}-${pad2(m+1)}`)DM.dia=hoje.slice(0,7)===`${y}-${pad2(m+1)}`?hoje:`${y}-${pad2(m+1)}-01`;
const cel=[];for(let i=0;i<ini;i++)cel.push('<span class="dm-cel vazia"></span>');
for(let d=1;d<=dias;d++){const iso=`${y}-${pad2(m+1)}-${pad2(d)}`,it=l.filter(x=>x.prazo===iso),late=it.some(atrasado);cel.push(`<button type="button" class="dm-cel ${iso===hoje?'hoje':''} ${iso===DM.dia?'sel':''}" data-dm="dia" data-d="${iso}" aria-label="${d} de ${esc(mesNome)}: ${it.length} cartão(ões)" aria-pressed="${iso===DM.dia}"><span class="dm-dn">${d}</span>${it.length?`<span class="dm-ct ${late?'late':''}">${it.length}</span>`:''}</button>`)}
const doDia=l.filter(x=>x.prazo===DM.dia),sem=todosCartoes().filter(c=>!c.prazo&&!c.concluida).length;
return`<div class="dm-cal"><div class="dm-cal-h"><button type="button" class="fx-tool" data-dm="mes" data-n="-1" aria-label="Mês anterior">${ic('left')}</button><h2>${esc(mesNome)}</h2><button type="button" class="fx-tool" data-dm="mes" data-n="1" aria-label="Próximo mês">${ic('right')}</button><button type="button" class="btn3 sm" data-dm="hoje">Hoje</button></div>
<div class="dm-grid" role="group" aria-label="Calendário de prazos">${['D','S','T','Q','Q','S','S'].map(x=>`<span class="dm-sem" aria-hidden="true">${x}</span>`).join('')}${cel.join('')}</div>
<section class="dm-dia"><h2>${esc(Fe(DM.dia))} <b class="mono3">${doDia.length}</b></h2>${doDia.length?`<ul>${doDia.map(linhaCartao).join('')}</ul>`:'<p class="cap3">Nenhum prazo neste dia.</p>'}${sem?`<p class="cap3">${sem} cartão(ões) em aberto sem prazo não aparecem no calendário.</p>`:''}</section></div>`}

// linha 770 do protótipo
function dmModal(){const c=DM.edit&&cartaoPorId(DM.edit);if(!c)return'';const qd=DM.q.find(q=>q.id===c.quadro_id),ls=listasDe(c.quadro_id),pode=dmPode(),dis=pode?'':'disabled';const lista=DM.l.find(l=>l.id===c.lista_id);
const ck=c.checklist||[],feitos=ck.filter(x=>x.feito).length,pct=ck.length?Math.round(feitos/ck.length*100):0;
const opts=[['','Nenhum'],...GX.map(p=>[p.id,p.name]),...G.map(p=>[p.id,p.name])];
const resp=[...new Set(todosCartoes().flatMap(x=>x.responsaveis||[]))];
return`<div class="dm-ov" data-dm="fundo"><div class="dm-md" role="dialog" aria-modal="true" aria-labelledby="dm-mt"><header><div class="dm-mh"><input id="dm-mt" class="dm-mi" data-dm-f="titulo" value="${esc(c.titulo)}" aria-label="Título do cartão" ${dis}><span class="cap3">Quadro ${esc(qd?.nome||'')} · na lista <b>${esc(lista?.nome||'')}</b></span></div><button type="button" class="fx-tool" data-dm="fechar" aria-label="Fechar">${ic('x')}</button></header>
<div class="dm-body"><div class="dm-main">
${(c.etiquetas||[]).length||(c.responsaveis||[]).length||c.prazo?`<div class="dm-resumo">${(c.etiquetas||[]).length?`<div><span class="lbl3">Etiquetas</span><div class="dm-etqs">${c.etiquetas.map(id=>etqDe(qd,id)).filter(Boolean).map(chipEtq).join('')}</div></div>`:''}${(c.responsaveis||[]).length?`<div><span class="lbl3">Membros</span><div class="dm-membros">${c.responsaveis.map((r,i)=>`<span class="dm-mem"><span class="dm-av">${esc(iniciais(r))}</span>${esc(r)}${pode?`<button type="button" class="dm-x" data-dm="rm-resp" data-i="${i}" aria-label="Remover ${esc(r)}">×</button>`:''}</span>`).join('')}</div></div>`:''}${c.prazo?`<div><span class="lbl3">Prazo</span><div>${chipPrazo(c)}${c.concluida?' <span class="b3d ok">Concluído</span>':''}</div></div>`:''}</div>`:''}
<label class="ia-lbl" for="dm-f-desc">Descrição</label><textarea id="dm-f-desc" class="ia-ta" rows="4" data-dm-f="descricao" placeholder="Adicione detalhes, links ou o contexto do pedido." ${dis}>${esc(c.descricao||'')}</textarea>
<div class="ia-lst"><div class="sx-sh"><h3>Checklist ${ck.length?`<span class="cap3">${feitos}/${ck.length}</span>`:''}</h3></div>${ck.length?`<div class="dm-prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>`:''}
${ck.map((x,i)=>`<div class="ia-li dm-ckrow"><input type="checkbox" class="dm-chk" data-dm-ck="feito" data-i="${i}" ${x.feito?'checked':''} ${dis} aria-label="Item concluído"><input class="ia-in ${x.feito?'dm-feito':''}" data-dm-ck="t" data-i="${i}" value="${esc(x.t)}" placeholder="Item" ${dis}>${pode?`<button type="button" class="fx-tool" data-dm="rm-ck" data-i="${i}" aria-label="Remover item">${ic('x')}</button>`:''}</div>`).join('')}
${pode?`<form class="dm-inl" data-dm-form="ck"><input id="dm-nck" class="ia-in" placeholder="Adicionar um item" aria-label="Novo item da checklist"><button type="submit" class="btn3 sm">${ic('plus')}Adicionar</button></form>`:''}</div>
<div class="ia-lst"><div class="sx-sh"><h3>Comentários <span class="cap3">${(c.comentarios||[]).length||''}</span></h3></div>${pode?`<form class="dm-inl dm-cm" data-dm-form="comentario"><textarea id="dm-ncm" class="ia-ta" rows="2" placeholder="Escreva um comentário" aria-label="Novo comentário"></textarea><button type="submit" class="btn3 pri sm">Comentar</button></form>`:''}
<ul class="dm-cms">${(c.comentarios||[]).slice().reverse().map(x=>`<li><span class="dm-av" aria-hidden="true">${esc(iniciais(x.autor))}</span><div><b>${esc(x.autor||'Alguém')}</b> <span class="cap3">${esc(Fe((x.em||'').slice(0,10)))} ${esc((x.em||'').slice(11,16))}</span><p>${esc(x.texto)}</p></div></li>`).join('')||'<li class="cap3">Nenhum comentário ainda.</li>'}</ul></div></div>
<aside class="dm-side" aria-label="Ações do cartão">
<div class="dm-sb"><span class="lbl3">Etiquetas</span><div class="dm-etqs dm-tog">${(qd?.etiquetas||[]).map(e=>`<button type="button" class="dm-etq ${(c.etiquetas||[]).includes(e.id)?'on':''}" style="--c:${CORES[e.cor]||CORES.azul};--t:${COR_ESC.has(e.cor)?'#151720':'#fff'}" data-dm="tog-etq" data-id="${esc(e.id)}" aria-pressed="${(c.etiquetas||[]).includes(e.id)}" ${dis}>${(c.etiquetas||[]).includes(e.id)?'✓ ':''}${esc(e.nome)}</button>`).join('')||'<span class="cap3">Sem etiquetas.</span>'}</div>
${pode?`<details class="dm-nova"><summary class="cap3">Nova etiqueta</summary><form class="dm-inl" data-dm-form="etiqueta"><input id="dm-ne" class="ia-in" placeholder="Nome" aria-label="Nome da etiqueta"><select id="dm-nec" class="sel4" aria-label="Cor da etiqueta">${Object.keys(CORES).map(k=>`<option value="${k}">${k[0].toUpperCase()+k.slice(1)}</option>`).join('')}</select><button type="submit" class="btn3 sm">Criar</button></form></details>`:''}</div>
<div class="dm-sb"><span class="lbl3">Membros</span>${pode?`<form class="dm-inl" data-dm-form="resp"><input id="dm-nr" class="ia-in" list="dm-lr" placeholder="E-mail ou nome" aria-label="Adicionar membro"><datalist id="dm-lr">${resp.map(r=>`<option value="${esc(r)}">`).join('')}</datalist><button type="submit" class="btn3 sm">Adicionar</button></form><button type="button" class="btn3 sm" data-dm="eu">${ic('user')}Atribuir a mim</button>`:'<span class="cap3">—</span>'}</div>
<div class="dm-sb"><span class="lbl3">Prazo</span><input class="ia-in" type="date" data-dm-f="prazo" value="${esc(c.prazo||'')}" ${dis}><label class="dm-lblck"><input type="checkbox" class="dm-chk" data-dm-f="concluida" ${c.concluida?'checked':''} ${dis}> Marcar como concluído</label></div>
<div class="dm-sb"><span class="lbl3">Mover para a lista</span><select class="sel4" data-dm-f="lista_id" ${dis}>${ls.map(l=>`<option value="${esc(l.id)}" ${l.id===c.lista_id?'selected':''}>${esc(l.nome)}</option>`).join('')}</select></div>
<div class="dm-sb"><span class="lbl3">Procedimento relacionado</span><select class="sel4" data-dm-f="procedimento_ref" ${dis}>${opts.map(([v,n])=>`<option value="${esc(v)}" ${(c.procedimento_ref||'')===v?'selected':''}>${esc(n)}</option>`).join('')}</select>${c.procedimento_ref&&lt(c.procedimento_ref)?`<a class="cap3" href="#/caderno?aba=procedimentos&p=${encodeURIComponent(c.procedimento_ref)}&passo=1">Abrir o procedimento</a>`:''}</div>
${pode?`<div class="dm-sb"><button type="button" class="btn3 sm" data-dm="arq-cartao" data-id="${esc(c.id)}">${ic('arch')}Arquivar cartão</button>${podeExcluir(c)?`<button type="button" class="btn3 sm" data-dm="excluir" data-id="${esc(c.id)}">${ic('trash')}Excluir cartão</button>`:''}</div>`:'<p class="cap3">Seu acesso é de leitura.</p>'}</aside></div></div></div>`}

// linha 793 do protótipo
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

// linha 809 do protótipo
document.addEventListener('click',async e=>{const b=e.target.closest('[data-dm]');if(!b)return;const a=b.dataset.dm;
if(a==='fundo'){if(e.target!==b)return;DM.edit=null;dmRender();return}
const id=b.dataset.id,c=(id&&['abrir','alternar','mover','arq-cartao','excluir'].includes(a))?cartaoPorId(id):(DM.edit?cartaoPorId(DM.edit):null);
if(a==='abrir'){DM.edit=id;dmRender()}
else if(a==='fechar'){DM.edit=null;dmRender()}
else if(a==='add-cartao'){DM.add={l:id,texto:''};dmRender();setTimeout(()=>document.getElementById('dm-nc')?.focus(),30)}
else if(a==='novo-cartao'){const ls=listasDe(DM.quadro||quadroAtual()?.id);if(!ls.length){toast('Crie uma lista primeiro');return}
if(DM.vista!=='quadro'){DM.add={l:ls[0].id,texto:''};go({aba:'demandas',vista:'quadro'})}else{DM.add={l:ls[0].id,texto:''};dmRender()}
setTimeout(()=>{const t=document.getElementById('dm-nc');if(t){t.scrollIntoView({block:'center',inline:'center'});t.focus()}},60)}
else if(a==='cancelar-add'){DM.add=null;dmRender()}
else if(a==='add-lista'){DM.addLista=true;dmRender();setTimeout(()=>document.getElementById('dm-nl')?.focus(),30)}
else if(a==='cancelar-lista'){DM.addLista='';dmRender()}
else if(a==='arq-lista'){if(conf2('Arquivar esta lista? Os cartões dela somem do quadro.'))arquivarLista(id)}
else if(a==='alternar'&&c)atualizarCartao(c.id,{concluida:!c.concluida}).then(dmRender);
else if(a==='mover'&&c){const ls=listasDe(c.quadro_id),i=ls.findIndex(l=>l.id===c.lista_id)+ +b.dataset.dir;if(ls[i])moverCartao(c.id,ls[i].id,null)}
else if(a==='tog-etq'&&c){const s=new Set(c.etiquetas||[]);s.has(id)?s.delete(id):s.add(id);await atualizarCartao(c.id,{etiquetas:[...s]});dmRender()}
else if(a==='rm-resp'&&c){const r=[...(c.responsaveis||[])];r.splice(+b.dataset.i,1);await atualizarCartao(c.id,{responsaveis:r});dmRender()}
else if(a==='eu'&&c){const r=[...(c.responsaveis||[])];if(!r.some(souEu))r.push(meuNome());await atualizarCartao(c.id,{responsaveis:r});dmRender()}
else if(a==='rm-ck'&&c){const k=[...(c.checklist||[])];k.splice(+b.dataset.i,1);await atualizarCartao(c.id,{checklist:k});dmRender()}
else if(a==='arq-cartao'&&c){await atualizarCartao(c.id,{arquivada:true});DM.edit=null;dmRender();toast('Cartão arquivado')}
else if(a==='excluir'&&c){if(conf2('Excluir este cartão? Esta ação não pode ser desfeita.'))excluirCartao(c.id)}
else if(a==='novo-q'){DM.edQ='novo';dmRender();setTimeout(()=>document.getElementById('dm-qn')?.focus(),30)}
else if(a==='renomear-q'){DM.edQ='renomear';dmRender();setTimeout(()=>document.getElementById('dm-qn')?.select(),30)}
else if(a==='cancelar-q'){DM.edQ=null;dmRender()}
else if(a==='exc-q'){if(conf2('Excluir este quadro e TODAS as listas e cartões dele? Esta ação não pode ser desfeita.'))excluirQuadro(id)}
else if(a==='arq-q'){if(conf2('Arquivar este quadro? Listas e cartões somem da tela.'))arquivarQuadro(id)}
else if(a==='dia'){DM.dia=b.dataset.d;dmRender()}
else if(a==='mes'){DM.mes=new Date(DM.mes.getFullYear(),DM.mes.getMonth()+ +b.dataset.n,1);dmRender()}
else if(a==='hoje'){const n=new Date();DM.mes=new Date(n.getFullYear(),n.getMonth(),1);DM.dia=hojeISO();dmRender()}});

// linha 838 do protótipo
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-dm-form]');if(!f)return;e.preventDefault();const k=f.dataset.dmForm;
if(k==='cartao'){const t=f.querySelector('textarea');await criarCartao(f.dataset.l,t.value)}
else if(k==='lista')criarLista(f.querySelector('input').value);
else if(k==='quadro')criarQuadro(f.querySelector('input').value);
else if(k==='renomear-q')renomearQuadro(DM.quadro,f.querySelector('input').value);
else{const c=DM.edit&&cartaoPorId(DM.edit);if(!c)return;const inp=f.querySelector('input,textarea'),v=inp.value.trim();if(!v)return;
if(k==='ck'){await atualizarCartao(c.id,{checklist:[...(c.checklist||[]),{t:v,feito:false}]});dmRender();setTimeout(()=>document.getElementById('dm-nck')?.focus(),30)}
else if(k==='comentario'){await atualizarCartao(c.id,{comentarios:[...(c.comentarios||[]),{autor:meuNome(),texto:v,em:new Date().toISOString()}]});dmRender()}
else if(k==='resp'){const r=[...(c.responsaveis||[])];if(!r.some(x=>x.toLowerCase()===v.toLowerCase()))r.push(v);await atualizarCartao(c.id,{responsaveis:r});dmRender()}
else if(k==='etiqueta'){const qd=DM.q.find(x=>x.id===c.quadro_id);const cor=document.getElementById('dm-nec').value;const et={id:uid().slice(0,8),nome:v,cor};qd.etiquetas=[...(qd.etiquetas||[]),et];if(DEMO)gravarDemoDM();else await persistir('quadros','upd',{etiquetas:qd.etiquetas},qd.id);await atualizarCartao(c.id,{etiquetas:[...(c.etiquetas||[]),et.id]});dmRender()}}});

// linha 848 do protótipo
document.addEventListener('input',e=>{const t=e.target;
if(t.id==='dm-q'){DM.f.q=t.value;dmRender();return}
if(t.id==='dm-nc'&&DM.add){DM.add.texto=t.value;return}
if(t.id==='dm-nl'){DM.addLista=t.value||true;return}
const c=DM.edit&&cartaoPorId(DM.edit);if(!c)return;
if(t.dataset.dmF&&t.type!=='checkbox'&&t.tagName!=='SELECT'&&t.type!=='date'){c[t.dataset.dmF]=t.value;return}
if(t.dataset.dmCk){const x=(c.checklist||[])[+t.dataset.i];if(!x)return;if(t.dataset.dmCk==='feito'){x.feito=t.checked;t.nextElementSibling?.classList.toggle('dm-feito',t.checked)}else x.t=t.value}});

// linha 855 do protótipo
document.addEventListener('change',async e=>{const t=e.target;
if(t.id==='dm-qd'){DM.quadro=t.value;DM.f={q:'',etq:'',resp:''};DM.add=null;dmRender();return}
if(t.id==='dm-etq-f'){DM.f.etq=t.value;dmRender();return}if(t.id==='dm-resp-f'){DM.f.resp=t.value;dmRender();return}
if(t.dataset.dmLn){renomearLista(t.dataset.dmLn,t.value);return}
const c=DM.edit&&cartaoPorId(DM.edit);if(!c)return;
if(t.dataset.dmCk){await atualizarCartao(c.id,{checklist:c.checklist.filter(x=>x.t.trim())});dmRender();return}
const k=t.dataset.dmF;if(!k)return;
if(k==='titulo'){const v=t.value.trim();if(v)await atualizarCartao(c.id,{titulo:v});else t.value=c.titulo}
else if(k==='descricao')await atualizarCartao(c.id,{descricao:t.value});
else if(k==='prazo'){await atualizarCartao(c.id,{prazo:t.value||null});dmRender()}
else if(k==='concluida'){await atualizarCartao(c.id,{concluida:t.checked});dmRender()}
else if(k==='procedimento_ref'){await atualizarCartao(c.id,{procedimento_ref:t.value||null});dmRender()}
else if(k==='lista_id'){await moverCartao(c.id,t.value,null)}});

// linha 868 do protótipo
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(DM.edit){DM.edit=null;dmRender()}else if(DM.add){DM.add=null;dmRender()}return}
if(e.key==='Enter'&&!e.shiftKey&&e.target.id==='dm-nc'){e.preventDefault();e.target.closest('form').requestSubmit()}
if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.dmLn){e.target.blur()}});

// linha 872 do protótipo
const dmInd=document.createElement('div');

// linha 872 do protótipo
dmInd.className='dm-ind';

// linha 873 do protótipo
function dmAcharIdx(cont,sel,ev,horizontal){const itens=[...cont.querySelectorAll(sel)].filter(x=>!x.classList.contains('arrastando'));let idx=itens.length;for(let i=0;i<itens.length;i++){const r=itens[i].getBoundingClientRect();const meio=horizontal?r.left+r.width/2:r.top+r.height/2;if((horizontal?ev.clientX:ev.clientY)<meio){idx=i;break}}return{idx,itens}}

// linha 874 do protótipo
document.addEventListener('dragstart',e=>{const g=e.target.closest&&e.target.closest('[data-dm-lgrip]');if(g){DM.drag={t:'lista',id:g.dataset.dmLgrip};const el=g.closest('.dm-list');el.classList.add('arrastando');try{e.dataTransfer.setDragImage(el,20,20);e.dataTransfer.setData('text/plain',DM.drag.id);e.dataTransfer.effectAllowed='move'}catch(x){}return}
const c=e.target.closest&&e.target.closest('[data-dm-card]');if(!c)return;DM.drag={t:'cartao',id:c.dataset.dmCard};e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',DM.drag.id)}catch(x){}setTimeout(()=>c.classList.add('arrastando'),0)});

// linha 876 do protótipo
document.addEventListener('dragend',()=>{DM.drag=null;dmInd.remove();document.querySelectorAll('.arrastando,.sobre').forEach(x=>x.classList.remove('arrastando','sobre'))});

// linha 877 do protótipo
document.addEventListener('dragover',e=>{if(!DM.drag||!e.target.closest)return;
if(DM.drag.t==='cartao'){const l=e.target.closest('[data-dm-list]');if(!l)return;const cont=l.querySelector('[data-dm-cards]');if(!cont)return;e.preventDefault();document.querySelectorAll('.dm-list.sobre').forEach(x=>{if(x!==l)x.classList.remove('sobre')});l.classList.add('sobre');const{idx,itens}=dmAcharIdx(cont,'[data-dm-card]',e,false);if(itens[idx])cont.insertBefore(dmInd,itens[idx]);else cont.appendChild(dmInd)}
else{const lists=e.target.closest('[data-dm-lists]');if(!lists)return;e.preventDefault();const{idx,itens}=dmAcharIdx(lists,'.dm-list[data-dm-list]',e,true);if(itens[idx])lists.insertBefore(dmInd,itens[idx]);else{const add=lists.querySelector('.dm-addl,.dm-nl');add?lists.insertBefore(dmInd,add):lists.appendChild(dmInd)}}});

// linha 880 do protótipo
document.addEventListener('drop',e=>{if(!DM.drag||!e.target.closest)return;const d=DM.drag;
if(d.t==='cartao'){const l=e.target.closest('[data-dm-list]');if(!l)return;e.preventDefault();const cont=l.querySelector('[data-dm-cards]');const{idx,itens}=dmAcharIdx(cont,'[data-dm-card]',e,false);
const antes=itens.slice(0,idx).map(x=>x.dataset.dmCard);const reais=DM.c.filter(c=>c.lista_id===l.dataset.dmList&&!c.arquivada&&c.id!==d.id).sort((a,b)=>a.posicao-b.posicao);
let i=0;if(antes.length){const ultimo=antes[antes.length-1];i=reais.findIndex(c=>c.id===ultimo)+1}
DM.drag=null;dmInd.remove();moverCartao(d.id,l.dataset.dmList,i)}
else{const lists=e.target.closest('[data-dm-lists]');if(!lists)return;e.preventDefault();const{idx,itens}=dmAcharIdx(lists,'.dm-list[data-dm-list]',e,true);const qd=quadroAtual();const reais=listasDe(qd.id).filter(x=>x.id!==d.id);const antes=itens.slice(0,idx).map(x=>x.dataset.dmList);let i=0;if(antes.length)i=reais.findIndex(x=>x.id===antes[antes.length-1])+1;DM.drag=null;dmInd.remove();moverLista(d.id,i)}});

