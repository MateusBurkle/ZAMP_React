// REFERÊNCIA: trechos copiados do protótipo para a tela 10-implantacoes. Não roda sozinho.

// linha 1568 do protótipo
const IMP={cli:'',mar:'',eta:'',ris:'',mon:'',sit:'abertas',q:'',agr:false,sel:null,ord:''};

// linha 1569 do protótipo
const IMP_COR={planejamento:'#8B7DFF',aprovacao:'#5B8CFF',obras:'#B15CFF',equipamentos:'#2FB4FF',pre_inauguracao:'#16C5C0',pos_inauguracao:'#12B981'};

// linha 1570 do protótipo
const PEND_CAT=[['documentacao','Documentação'],['montadora','Montadora'],['obras','Obras'],['equipamentos','Equipamentos'],['licencas','Licenças'],['outros','Outros']];

// linha 1571 do protótipo
const pendCatNome=k=>(PEND_CAT.find(x=>x[0]===k)||[0,'Outros'])[1];

// linha 1574 do protótipo
const PD={l:[],carregado:false,carregando:false};

// linha 1575 do protótipo
const PD_KEY='po-impl-pend-demo';

// linha 1576 do protótipo
const pdSalvarDemo=()=>{try{localStorage.setItem(PD_KEY,JSON.stringify({l:PD.l}))}catch(e){}};

// linha 1577 do protótipo
async function carregarPD(){if(PD.carregando)return;PD.carregando=true;await new Promise(r=>setTimeout(r,0));
try{if(DEMO){PD.l=(JSON.parse(localStorage.getItem(PD_KEY)||'null')||{l:[]}).l}
else{if(!SB||!AUTH.user){PD.carregando=false;return}const r=await SB.from('implantacao_pendencias').select('*').order('prazo',{ascending:true,nullsFirst:false});if(r.error)throw r.error;PD.l=r.data}
PD.carregado=true}catch(e){const m=String(e.message||e);toast(/relation|does not exist|schema cache/i.test(m)?'O banco ainda não tem a tabela de pendências. Aplique a migração 20261114120000_implantacoes.sql no Supabase.':'Não foi possível carregar as pendências: '+m);PD.carregado=true}
PD.carregando=false;render()}

// linha 1582 do protótipo
async function pdPersistir(k,dado,id){if(DEMO){pdSalvarDemo();return true}
try{let r;if(k==='ins')r=await SB.from('implantacao_pendencias').insert(dado);else if(k==='upd')r=await SB.from('implantacao_pendencias').update(dado).eq('id',id);else r=await SB.from('implantacao_pendencias').delete().eq('id',id);if(r.error)throw r.error;return true}
catch(e){toast('Não foi possível salvar: '+(e.message||e));PD.carregado=false;carregarPD();return false}}

// linha 1585 do protótipo
const pdDe=l=>PD.l.filter(p=>p.loja_id===l.id);

// linha 1586 do protótipo
const pdAbertas=l=>pdDe(l).filter(p=>!p.concluida);

// linha 1587 do protótipo
const pdVencida=p=>!p.concluida&&p.prazo&&p.prazo<hojeISO();

// linha 1590 do protótipo
const impBase=()=>LJ.l.filter(l=>l.etapa);

// linha 1591 do protótipo
const impDias=l=>{if(!l.inauguracao)return null;const a=new Date(l.inauguracao+'T00:00:00'),b=new Date(hojeISO()+'T00:00:00');return Math.round((a-b)/864e5)};

// linha 1592 do protótipo
const impAberta=l=>l.situacao_impl!=='concluida';

// linha 1593 do protótipo
const impAntes=['planejamento','aprovacao','obras','equipamentos'];

// linha 1594 do protótipo
function impAtencao(l){const m=[],d=impDias(l),ab=pdAbertas(l);let sc=0;
if(ab.some(p=>p.critica)){m.push(['bad','Pendência crítica']);sc+=3}
if(l.risco==='alto'){m.push(['bad','Risco alto']);sc+=3}
if(l.escalada){m.push(['bad','Escalada']);sc+=2}
if(d!=null&&d<0&&l.etapa!=='pos_inauguracao'){m.push(['bad',`Inauguração atrasada há ${-d} dia${d===-1?'':'s'}`]);sc+=3}
else if(d!=null&&d>=0&&d<=7&&impAntes.includes(l.etapa)){m.push(['warn',d===0?'Inaugura hoje':`Inaugura em ${d} dia${d===1?'':'s'}`]);sc+=2}
if(ab.some(p=>p.categoria==='montadora'&&pdVencida(p))){m.push(['warn','Montadora atrasada']);sc+=2}
if(ab.some(p=>p.categoria==='documentacao')){m.push(['info','Documentação pendente']);sc+=1}
const venc=ab.filter(pdVencida).length;if(venc){m.push(['warn',`${venc} pendência${venc===1?'':'s'} vencida${venc===1?'':'s'}`]);sc+=1}
return{m,sc}}

// linha 1604 do protótipo
function impVis(){const t=IMP.q.trim().toLowerCase();
return impBase().filter(l=>(!IMP.cli||l.cliente===IMP.cli)&&(!IMP.mar||l.marca===IMP.mar)&&(!IMP.eta||l.etapa===IMP.eta)&&(!IMP.ris||l.risco===IMP.ris)&&(!IMP.mon||l.montadora===IMP.mon)
&&(IMP.sit==='abertas'?impAberta(l):IMP.sit==='todas'?true:l.situacao_impl===IMP.sit)&&(!t||[l.nome,l.cidade,l.marca,l.cliente,l.montadora,l.uf,ufNome(l.uf)].join(' ').toLowerCase().includes(t)))}

// linha 1607 do protótipo
function impDonut(it,total){const R=52,C=2*Math.PI*R;let off=0;
const seg=it.filter(x=>x.n).map(x=>{const len=x.n/total*C,s=`<circle cx="70" cy="70" r="${R}" fill="none" stroke="${x.c}" stroke-width="16" stroke-dasharray="${Math.max(0,len-2).toFixed(2)} ${(C-Math.max(0,len-2)).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"/>`;off+=len;return s}).join('');
return`<svg class="imp-don" viewBox="0 0 140 140" role="img" aria-label="${total} lojas no total"><circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--muted)" stroke-width="16"/>${seg}<text x="70" y="68" text-anchor="middle" class="imp-dn">${total}</text><text x="70" y="86" text-anchor="middle" class="imp-dl">lojas</text></svg>`}

// linha 1610 do protótipo
const impBrasao=(m)=>m?`<span class="imp-br sc${rdCor(m)}" title="${esc(m)}">${esc(ini(m))}</span>`:'<span class="imp-br sem" title="Sem marca">–</span>';

// linha 1611 do protótipo
const impEt=k=>k?`<span class="imp-et et-${k}">${esc(etapaNome(k))}</span>`:'';

// linha 1612 do protótipo
const impRk=k=>k?`<span class="imp-rk rk-${k}">${ic('flag')}${esc(riscoNome(k))}</span>`:'<span class="cap3">—</span>';

// linha 1613 do protótipo
const impSi=k=>`<span class="imp-si si-${esc(k||'aberto')}">${esc(impSitNome(k||'aberto'))}</span>`;

// linha 1614 do protótipo
function impLinha(l,pode){const sel=IMP.sel===l.id,ab=pdAbertas(l),venc=ab.filter(pdVencida).length;
return`<tr class="imp-r ${sel?'on':''}" data-imp="sel" data-id="${esc(l.id)}"><td><button type="button" class="imp-rd" data-imp="sel" data-id="${esc(l.id)}" aria-pressed="${sel}" aria-label="Selecionar ${esc(l.nome)}: mostra o estado no mapa e as pendências"></button></td><td><b>${esc(l.nome)}</b>${l.escalada?' <span class="imp-tag bad">Escalada</span>':''}${l.codigo?`<small class="cap3"> cód. ${esc(l.codigo)}</small>`:''}</td><td>${esc(l.cliente||'—')}</td><td><span class="imp-m">${impBrasao(l.marca)}${esc(l.marca||'—')}</span></td><td>${esc([l.cidade,l.uf].filter(Boolean).join('/'))}</td><td>${impEt(l.etapa)}</td><td>${l.inauguracao?`<span class="imp-dt">${ic('cal')}${esc(Fe(l.inauguracao))}</span>`:'<span class="cap3">—</span>'}</td><td>${impRk(l.risco)}</td><td>${esc(l.montadora||'—')}</td><td>${impSi(l.situacao_impl)}</td><td class="imp-n ${venc?'late':''}" title="${venc?venc+' vencida(s)':''}">${ab.length}</td><td class="imp-ac">${pode?`<button type="button" class="fx-tool" data-lj="editar" data-id="${esc(l.id)}" aria-label="Editar ${esc(l.nome)}">${ic('edit')}</button>`:''}</td></tr>`}

// linha 1618 do protótipo
function impPendencias(l,pode){const todas=pdDe(l).sort((a,b)=>Number(a.concluida)-Number(b.concluida)||String(a.prazo||'9').localeCompare(String(b.prazo||'9')));
const itens=todas.map(p=>`<li class="pd-i ${p.concluida?'ok':''} ${pdVencida(p)?'late':''}"><label class="pd-ck"><input type="checkbox" data-pd="toggle" data-id="${esc(p.id)}" ${p.concluida?'checked':''} ${pode?'':'disabled'} aria-label="Marcar como concluída: ${esc(p.titulo)}"></label><span class="pd-t"><b>${esc(p.titulo)}</b><span class="pd-m"><span class="imp-et">${esc(pendCatNome(p.categoria))}</span>${p.critica?'<span class="imp-tag bad">Crítica</span>':''}${p.pos_inauguracao?'<span class="imp-tag info">Pós-inauguração</span>':''}${p.prazo?`<span class="imp-dt ${pdVencida(p)?'late':''}">${ic('cal')}${pdVencida(p)?'Vencida · ':''}${esc(Fe(p.prazo))}</span>`:'<span class="cap3">sem prazo</span>'}</span></span>${pode?`<button type="button" class="fx-tool" data-pd="del" data-id="${esc(p.id)}" aria-label="Excluir pendência ${esc(p.titulo)}">${ic('trash')}</button>`:''}</li>`).join('');
const form=pode?`<form class="pd-form" data-pd-form="nova" novalidate><div class="pd-f1"><label class="ia-lbl" for="pd-t">Nova pendência</label><input id="pd-t" class="ia-in" maxlength="160" placeholder="Ex.: Enviar alvará de funcionamento" autocomplete="off"></div><div><label class="ia-lbl" for="pd-c">Categoria</label><select id="pd-c" class="sel4">${PEND_CAT.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div><div><label class="ia-lbl" for="pd-p">Prazo</label><input id="pd-p" class="ia-in" type="date"></div><label class="gv-ok"><input type="checkbox" id="pd-k"> Crítica</label><label class="gv-ok"><input type="checkbox" id="pd-o"> Pós-inauguração</label><button type="submit" class="btn3 pri sm">${ic('plus')}Adicionar</button></form>`:'';
return`<section class="rd-box imp-pend" aria-label="Pendências da loja"><h2>${ic('flag')}Pendências · ${esc(l.nome)} <span class="cap3">(${todas.filter(p=>!p.concluida).length} em aberto)</span><a href="#" data-imp="sel" data-id="${esc(l.id)}" onclick="return false">Fechar</a></h2>${itens?`<ul class="pd-l">${itens}</ul>`:'<p class="cap3">Nenhuma pendência cadastrada para esta loja.</p>'}${form}</section>`}

// linha 1624 do protótipo
function impExemplos(){const h=new Date(),dia=n=>isoDe(new Date(h.getFullYear(),h.getMonth(),h.getDate()+n)),agora=new Date().toISOString();
const D=[['Exemplo 01 · Campinas Norte','SP','Campinas','Marca A','Cliente 1','pre_inauguracao',3,'alto','Montadora A','ativa',true],['Exemplo 02 · Recife Centro','PE','Recife','Marca B','Cliente 1','obras',6,'alto','Montadora B','acompanhamento',false],['Exemplo 03 · Barueri','SP','Barueri','Marca C','Cliente 2','pos_inauguracao',-8,'medio','Montadora C','acompanhamento',false],['Exemplo 04 · Salvador Shopping','BA','Salvador','Marca A','Cliente 1','equipamentos',11,'medio','Montadora A','aberto',false],['Exemplo 05 · Curitiba Batel','PR','Curitiba','Marca C','Cliente 2','aprovacao',16,'baixo','Montadora C','analise',false],['Exemplo 06 · Rio Barra','RJ','Rio de Janeiro','Marca A','Cliente 1','planejamento',24,'medio','Montadora B','aberto',false],['Exemplo 07 · Belo Horizonte','MG','Belo Horizonte','Marca B','Cliente 1','obras',28,'baixo','Montadora A','ativa',false],['Exemplo 08 · Fortaleza','CE','Fortaleza','Marca B','Cliente 1','planejamento',41,'baixo','Montadora B','aberto',false],['Exemplo 09 · Brasília','DF','Brasília','Marca C','Cliente 2','aprovacao',55,'baixo','Montadora C','analise',false],['Exemplo 10 · Santos','SP','Santos','Marca A','Cliente 1','obras',-2,'medio','Montadora A','ativa',false],['Exemplo 11 · Niterói','RJ','Niterói','Marca B','Cliente 1','pos_inauguracao',-9,'baixo','Montadora B','acompanhamento',false],['Exemplo 12 · Salvador Norte','BA','Salvador','Marca C','Cliente 2','equipamentos',19,'alto','Montadora C','aberto',false]];
const velhos=new Set(LJ.l.filter(l=>/^EX-/.test(l.codigo||'')).map(l=>l.id));LJ.l=LJ.l.filter(l=>!velhos.has(l.id));PD.l=PD.l.filter(p=>!velhos.has(p.loja_id));
const ids=D.map(()=>uid());
D.forEach((x,i)=>LJ.l.push({id:ids[i],nome:x[0],uf:x[1],cidade:x[2],codigo:'EX-'+String(i+1).padStart(2,'0'),situacao:x[5]==='pos_inauguracao'?'ativa':'implantacao',observacao:'Dado fictício de exemplo',cliente:x[4],marca:x[3],etapa:x[5],inauguracao:dia(x[6]),risco:x[7],montadora:x[8],situacao_impl:x[9],escalada:x[10],criado_por:AUTH.user?.id||null,criado_em:agora}));
const P=(i,t,c,d,k,o,ok)=>PD.l.push({id:uid(),loja_id:ids[i],titulo:t,categoria:c,prazo:d==null?null:dia(d),critica:!!k,pos_inauguracao:!!o,concluida:!!ok,concluida_em:ok?agora:null,criado_por:AUTH.user?.id||null,criado_em:agora});
P(0,'Liberar ponto de energia definitivo','obras',1,true);P(0,'Enviar alvará de funcionamento','documentacao',2);P(0,'Confirmar entrega do mobiliário','montadora',-2);
P(1,'Entregar projeto aprovado à montadora','montadora',-3);P(1,'Concluir instalação elétrica','obras',2);P(1,'Registrar vistoria dos bombeiros','licencas',4);P(1,'Receber layout final','documentacao',5);P(1,'Agendar treinamento da equipe','outros',6);
P(2,'Ajustar sinalização externa','obras',3,false,true);P(2,'Conferir relatório de pós-obra','documentacao',7,false,true);
P(3,'Instalar equipamentos de cozinha','equipamentos',8);P(3,'Testar sistema de pedidos','equipamentos',9);P(3,'Receber nota fiscal dos equipamentos','documentacao',7);P(3,'Validar rede e Wi-Fi','outros',10);
P(4,'Aprovar planta com a vigilância sanitária','licencas',12);P(5,'Fechar escopo com a montadora','montadora',10);P(5,'Definir cronograma de obras','obras',14);
P(9,'Corrigir acabamento da fachada','obras',-4);P(9,'Entregar manual de operação','documentacao',-1);P(9,'Concluir limpeza final de obra','obras',1);P(9,'Reposição de peças do balcão','equipamentos',2);P(9,'Atualizar planilha de ativos','documentacao',3);P(9,'Pendência antiga já resolvida','outros',-6,false,false,true);
P(10,'Fechar pendências do pós-inauguração','outros',5,false,true);P(11,'Entregar mobiliário do salão','montadora',-1,true);P(11,'Aprovar layout com o cliente','documentacao',2);P(11,'Reunião de alinhamento de obra','obras',3);
pdSalvarDemo();return ljPersistir('ins')}

// linha 1639 do protótipo
function implView(q){const pode=ljPode();
const topo=hd4('Operação','Implantações','Acompanhe lojas em implantação, riscos, prazos e distribuição geográfica.',pode&&LJ.carregado&&!LJ.form?`<button type="button" class="btn3 pri big" data-lj="nova" data-impl="1">${ic('plus')}Nova implantação</button>`:'');
if(!DEMO&&!AUTH.user)return topo+`<div class="ia-narrow">${contaBox()}</div>`;
if(!LJ.carregado){carregarLJ();return topo+'<p class="empty4" role="status">Carregando lojas…</p>'}
if(!PD.carregado){carregarPD();return topo+'<p class="empty4" role="status">Carregando implantações…</p>'}
if(LJ.form)return topo+`<div class="mp-formw">${formLoja()}</div>`;
const base=impBase(),semEtapa=LJ.l.filter(l=>!l.etapa).length,temEx=LJ.l.some(l=>/^EX-/.test(l.codigo||''));
if(!base.length)return topo+`<div class="rd-box imp-vazio">${ic('rocket')}<b>Nenhuma implantação acompanhada ainda</b><p class="cap3">Cadastre uma loja com uma <b>etapa de implantação</b> (Planejamento, Aprovação, Obras…). Ela aparece aqui e no mesmo mapa da aba Mapa. Depois, selecione a loja na lista para cadastrar as pendências dela.${semEtapa?` Há ${semEtapa} loja${semEtapa===1?'':'s'} no Mapa sem etapa: edite-${semEtapa===1?'a':'as'} para acompanhar aqui.`:''}</p><div class="fx-acts">${pode?`<button type="button" class="btn3 pri sm" data-lj="nova" data-impl="1">${ic('plus')}Nova implantação</button>`:''}${DEMO?'<button type="button" class="btn3 sm" data-imp="exemplos">Carregar exemplos fictícios</button>':''}<a class="btn3 sm" href="#/caderno?aba=linha-do-tempo">Ir para o Mapa</a></div>${DEMO?'<p class="cap3">Os exemplos são fictícios e ficam só neste navegador. Dá para removê-los depois.</p>':''}</div>`;
const abertas=base.filter(impAberta);
const emN=n=>abertas.filter(l=>{const d=impDias(l);return d!=null&&d>=0&&d<=n}).length;
const aten=abertas.map(l=>({l,a:impAtencao(l)})).filter(x=>x.a.sc>0).sort((a,b)=>b.a.sc-a.a.sc||String(a.l.inauguracao||'9').localeCompare(String(b.l.inauguracao||'9')));
const pAb=abertas.flatMap(pdAbertas),pVenc=pAb.filter(pdVencida).length,pPos=pAb.filter(p=>p.pos_inauguracao).length;
const kp=[['tpl','Em aberto',abertas.length,'v'],['play','Ativas',abertas.filter(l=>l.situacao_impl==='ativa').length,'g'],['cal','Inauguram em 7 dias',emN(7),'b'],['cal','Inauguram em 15 dias',emN(15),'b'],['cal','Inauguram em 30 dias',emN(30),'b'],['flag','Em risco ou escaladas',abertas.filter(l=>l.risco==='alto'||l.escalada).length,'r'],['clock','Pendências vencidas',pVenc,pVenc?'r':'o'],['list','Pendências pós-inaug.',pPos,'m'],['flag','Itens de atenção',aten.length,aten.length?'r':'g']];
const cards=aten.slice(0,3).map(({l,a})=>`<button type="button" class="imp-at ${a.m.some(x=>x[0]==='bad')?'bad':'info'}" data-imp="sel" data-id="${esc(l.id)}">${impBrasao(l.marca)}<span class="imp-at-t"><b>${esc(l.nome)}</b><span class="imp-at-m">${a.m.slice(0,3).map(([c,t])=>`<span class="imp-tag ${c}">${esc(t)}</span>`).join('')}</span></span>${ic('right')}</button>`).join('');
const vis=impVis(),filtrado=LJ.uf?vis.filter(l=>l.uf===LJ.uf):vis;
const cont={};vis.forEach(l=>{cont[l.uf]=(cont[l.uf]||0)+1});
const rank=Object.keys(cont).sort((a,b)=>cont[b]-cont[a]||ufNome(a).localeCompare(ufNome(b),'pt-BR')).slice(0,8);
const leg=[['Sem lojas',0],['1',1],['2 a 3',2],['4 a 9',3],['10 ou mais',4]];
const pipe=ETAPAS.map(([k,n])=>({k,n:n,c:IMP_COR[k],q:abertas.filter(l=>l.etapa===k).length})),totP=abertas.length||1;
const prox=abertas.filter(l=>{const d=impDias(l);return d!=null&&d>=0&&l.etapa!=='pos_inauguracao'}).sort((a,b)=>a.inauguracao.localeCompare(b.inauguracao)).slice(0,5);
const opt=(chave,rot,campo)=>{const v=[...new Set(base.map(l=>l[campo]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));return`<div><label class="ia-lbl" for="imp-${chave}">${rot}</label><select id="imp-${chave}" class="sel4" data-imp-f="${chave}"><option value="">Todos</option>${v.map(x=>`<option value="${esc(x)}" ${IMP[chave]===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`};
const ordem=IMP.ord==='inaug'?(a,b)=>String(a.inauguracao||'9').localeCompare(String(b.inauguracao||'9')):(a,b)=>impAtencao(b).sc-impAtencao(a).sc||String(a.inauguracao||'9').localeCompare(String(b.inauguracao||'9'));
const lista=filtrado.slice().sort(ordem);
const corpo=IMP.agr?[...new Set(lista.map(l=>l.marca||'Sem marca'))].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(m=>{const g=lista.filter(l=>(l.marca||'Sem marca')===m);return`<tr class="imp-g"><th colspan="12">${esc(m)} <span class="cap3">· ${g.length} loja${g.length===1?'':'s'}</span></th></tr>${g.map(l=>impLinha(l,pode)).join('')}`}).join(''):lista.map(l=>impLinha(l,pode)).join('');
const pip=pipe.map(x=>`<li><span class="rd-bn">${esc(x.n)}</span><span class="rd-bt"><i style="width:${x.q?Math.max(3,Math.round(x.q/totP*100)):0}%;background:${x.c}"></i></span><b>${x.q} <small>(${Math.round(x.q/totP*100)}%)</small></b></li>`).join('');
const lojaSel=IMP.sel&&LJ.l.find(l=>l.id===IMP.sel&&l.etapa);
return topo+
(aten.length?`<section aria-label="Exige atenção agora"><h2 class="imp-h">Exige atenção agora</h2><div class="imp-ats">${cards}</div></section>`:'')+
`<div class="imp-kp">${kp.map(([i,t,n,c])=>`<div class="rd-kpi"><span class="rd-ki ${c}">${ic(i)}</span><div class="rd-kt"><small>${esc(t)}</small><b>${n}</b></div></div>`).join('')}</div>
<div class="imp-g2"><section class="rd-box imp-mapa"><h2>${ic('pin')}Mapa de implantações${LJ.uf?`<a href="#" data-lj="limpar" onclick="return false">Ver o Brasil todo</a>`:''}</h2><div class="imp-mp"><div class="mp-map">${mapaSvg(cont)}<div class="mp-leg" aria-label="Legenda do mapa"><span>Lojas por estado:</span>${leg.map(([t,b])=>`<span><i class="mp-sw mq${b}"></i>${t}</span>`).join('')}</div></div>
<aside class="imp-rank" aria-label="Principais estados"><b>Principais estados</b><ul>${rank.map(s=>`<li><button type="button" data-lj="uf" data-uf="${s}" aria-pressed="${s===LJ.uf}"><span>${s}</span><span>${plural(cont[s],'loja','lojas')}</span></button></li>`).join('')||'<li class="cap3">Nenhuma loja neste filtro.</li>'}</ul></aside></div></section>
<div class="imp-col"><section class="rd-box"><h2>${ic('sys')}Pipeline de implantação</h2><div class="imp-pipe"><ul class="rd-bars">${pip}</ul>${impDonut(pipe.map(x=>({n:x.q,c:x.c})),abertas.length)}</div></section>
<section class="rd-box"><h2>${ic('cal')}Próximas inaugurações<a href="#" data-imp="prox" onclick="return false">Ver todas</a></h2>${prox.length?`<ul class="rd-lst imp-prox">${prox.map(l=>`<li><button type="button" data-imp="sel" data-id="${esc(l.id)}">${impBrasao(l.marca)}<span class="rd-lt"><b>${esc(l.nome)}</b><small>${esc([l.cidade,l.uf].filter(Boolean).join('/'))}</small></span><span class="imp-dt">${ic('cal')}${esc(Fe(l.inauguracao))}</span>${impRk(l.risco)}</button></li>`).join('')}</ul>`:'<p class="cap3">Nenhuma inauguração futura com data cadastrada.</p>'}</section></div></div>
${lojaSel?impPendencias(lojaSel,pode):''}
<section class="rd-box imp-lista"><h2>${ic('list')}Lista de implantações <span class="cap3">(${filtrado.length}${filtrado.length!==vis.length||LJ.uf?` de ${base.length}`:''})</span>${LJ.uf?`<a href="#" data-lj="limpar" onclick="return false">Estado: ${esc(ufNome(LJ.uf))} · limpar</a>`:''}</h2>
<div class="imp-filt">${opt('cli','Cliente','cliente')}${opt('mar','Marca','marca')}<div><label class="ia-lbl" for="imp-eta">Etapa</label><select id="imp-eta" class="sel4" data-imp-f="eta"><option value="">Todas</option>${ETAPAS.map(([k,n])=>`<option value="${k}" ${IMP.eta===k?'selected':''}>${n}</option>`).join('')}</select></div><div><label class="ia-lbl" for="imp-ris">Risco</label><select id="imp-ris" class="sel4" data-imp-f="ris"><option value="">Todos</option>${RISCOS.map(([k,n])=>`<option value="${k}" ${IMP.ris===k?'selected':''}>${n}</option>`).join('')}</select></div>${opt('mon','Montadora','montadora')}<div><label class="ia-lbl" for="imp-sit">Situação</label><select id="imp-sit" class="sel4" data-imp-f="sit"><option value="abertas" ${IMP.sit==='abertas'?'selected':''}>Não concluídas</option><option value="todas" ${IMP.sit==='todas'?'selected':''}>Todas</option>${IMPSIT.map(([k,n])=>`<option value="${k}" ${IMP.sit===k?'selected':''}>${n}</option>`).join('')}</select></div><label class="gv-ok imp-agr"><input type="checkbox" id="imp-agr" ${IMP.agr?'checked':''}> Agrupar por marca</label><div class="imp-busca"><label class="ia-lbl" for="imp-q">Buscar</label><input id="imp-q" class="ia-in" type="search" placeholder="Buscar implantação…" value="${esc(IMP.q)}"></div></div>
${lista.length?`<div class="imp-tw"><table class="imp-t"><thead><tr><th><span class="sr3">Selecionar</span></th><th>Loja</th><th>Cliente</th><th>Marca</th><th>Cidade/UF</th><th>Etapa</th><th>Inauguração</th><th>Risco</th><th>Montadora</th><th>Situação</th><th>Pend.</th><th><span class="sr3">Ações</span></th></tr></thead><tbody>${corpo}</tbody></table></div>`:'<p class="empty4">Nenhuma implantação neste filtro.</p>'}
<p class="cap3 imp-rod">Selecione uma loja na lista (círculo à esquerda) para ver o estado no mapa e cadastrar as pendências dela.${semEtapa?` ${semEtapa} loja${semEtapa===1?'':'s'} do <a href="#/caderno?aba=linha-do-tempo">Mapa</a> sem etapa não aparece${semEtapa===1?'':'m'} aqui.`:''} ${DEMO&&temEx?'Há exemplos fictícios carregados. <button type="button" class="btn3 sm" data-imp="sem-exemplos">Remover exemplos</button>':''}</p></section>`}

// linha 1679 do protótipo
document.addEventListener('click',async e=>{const b=e.target.closest('[data-imp]');if(!b)return;if(e.target.closest('[data-lj]')&&b.tagName==='TR')return;if(e.target.closest('[data-pd]'))return;const a=b.dataset.imp;
if(a==='sel'){const l=LJ.l.find(x=>x.id===b.dataset.id);if(!l)return;const ja=IMP.sel===l.id;IMP.sel=ja?null:l.id;LJ.uf=ja?'':l.uf;render()}
else if(a==='prox'){IMP.ord=IMP.ord==='inaug'?'':'inaug';render();setTimeout(()=>document.querySelector('.imp-lista')?.scrollIntoView({behavior:'smooth',block:'start'}),50)}
else if(a==='exemplos'){await impExemplos();render();toast('Exemplos fictícios carregados')}
else if(a==='sem-exemplos'){const ids=new Set(LJ.l.filter(l=>/^EX-/.test(l.codigo||'')).map(l=>l.id));LJ.l=LJ.l.filter(l=>!ids.has(l.id));PD.l=PD.l.filter(p=>!ids.has(p.loja_id));pdSalvarDemo();IMP.sel=null;LJ.uf='';await ljPersistir('ins');render();toast('Exemplos removidos')}});

// linha 1684 do protótipo
document.addEventListener('click',async e=>{const b=e.target.closest('[data-pd="del"]');if(!b)return;e.stopPropagation();if(!conf2('Excluir esta pendência? Esta ação não pode ser desfeita.'))return;
const id=b.dataset.id;PD.l=PD.l.filter(p=>p.id!==id);render();await pdPersistir('del',null,id)});

// linha 1686 do protótipo
document.addEventListener('change',async e=>{const t=e.target;
if(t.dataset&&t.dataset.pd==='toggle'){const p=PD.l.find(x=>x.id===t.dataset.id);if(!p)return;p.concluida=t.checked;p.concluida_em=t.checked?new Date().toISOString():null;render();await pdPersistir('upd',{concluida:p.concluida},p.id);return}
if(t.dataset&&t.dataset.ljF==='escalada'&&LJ.form){LJ.form.escalada=t.checked;return}
if(t.dataset&&t.dataset.impF){IMP[t.dataset.impF]=t.value;render()}else if(t.id==='imp-agr'){IMP.agr=t.checked;render()}});

// linha 1690 do protótipo
document.addEventListener('input',e=>{if(e.target.id==='imp-q'){IMP.q=e.target.value;render()}});

// linha 1691 do protótipo
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-pd-form]');if(!f)return;e.preventDefault();
const l=LJ.l.find(x=>x.id===IMP.sel);if(!l)return;const titulo=(document.getElementById('pd-t').value||'').trim();
if(titulo.length<2){toast('Descreva a pendência');document.getElementById('pd-t').focus();return}
const p={id:uid(),loja_id:l.id,titulo:titulo.slice(0,160),categoria:document.getElementById('pd-c').value,prazo:document.getElementById('pd-p').value||null,critica:document.getElementById('pd-k').checked,pos_inauguracao:document.getElementById('pd-o').checked,concluida:false,concluida_em:null,criado_por:AUTH.user?.id||null,criado_em:new Date().toISOString()};
PD.l.push(p);render();toast('Pendência adicionada');
await pdPersistir('ins',{id:p.id,loja_id:p.loja_id,titulo:p.titulo,categoria:p.categoria,prazo:p.prazo,critica:p.critica,pos_inauguracao:p.pos_inauguracao,criado_por:p.criado_por})});

