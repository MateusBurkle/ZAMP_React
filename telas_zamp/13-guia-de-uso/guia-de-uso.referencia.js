// REFERÊNCIA: trechos copiados do protótipo para a tela 13-guia-de-uso. Não roda sozinho.

// linha 1025 do protótipo
const GUIA=[
{id:'comecar',t:'Primeiros passos',ic:'home',r:'Como se mover pelo sistema.',
 p:['Use o <b>menu</b> para trocar de área: fica na lateral no computador e no topo no celular (role de lado para ver todas as áreas).','Toque em <b>Buscar</b> (ou use <b>Ctrl K</b>) para procurar um procedimento, sistema, tela ou ação de qualquer lugar.','O botão <b>Tema</b> troca entre fundo branco e fundo escuro.','O botão <b>Ajuda</b> abre este guia. Nele, <b>Fazer o passeio rápido</b> repete a apresentação inicial.'],
 d:['Se aparecer o aviso de modo demonstração, o que você criar fica só neste navegador.','Quando o sistema está ligado ao banco, será pedido login e o seu perfil define o que você pode fazer (veja “Perfis e permissões”).'],ir:['inicio','Ir para o Início']},
{id:'achar',t:'Encontrar um procedimento',ic:'search',r:'Da pergunta direta até os filtros.',
 p:['Na página <b>Início</b>, escreva o que você precisa fazer (por exemplo, “saldo de PEP” ou “abertura de loja”). As respostas aparecem enquanto você digita; <b>Enter</b> abre a primeira.','Em <b>Procedimentos</b>, use a busca e os filtros de <b>sistema</b>, <b>situação</b>, <b>fluxo</b> e <b>gravação de origem</b>.','A lista junta os procedimentos <b>criados pelo time</b> e o catálogo vindo das gravações.','Cada procedimento mostra a situação: <b>Confirmado</b>, <b>Inferido</b> ou <b>Pendente</b>.'],
 d:['Use a estrela para <b>favoritar</b> e voltar rápido depois.','Se não achar, tente uma palavra mais curta, como o nome do sistema.'],ir:['procedimentos','Ir para Procedimentos']},
{id:'seguir',t:'Seguir um procedimento passo a passo',ic:'list',r:'O modo foco: passos, tela do sistema e linha do tempo.',
 p:['Toque em um procedimento para abrir o <b>modo foco</b>, com um passo de cada vez.','A <b>linha do tempo</b> lateral lista todos os passos: toque em um para pular até ele. O botão de lateral mostra ou oculta essa linha.','Marque os passos conforme avança; o progresso aparece no procedimento. <b>Reiniciar progresso</b> zera.','Para sair, use o link de voltar do topo.'],
 d:['<b>Copiar link</b> copia o endereço do passo atual, para mandar a um colega.','<b>Imprimir ou salvar em PDF</b> gera uma versão para levar.'],ir:['procedimentos','Abrir um procedimento']},
{id:'criar',t:'Criar o seu procedimento',ic:'plus',r:'Em branco, a partir de um modelo ou copiando outro.',
 p:['Em <b>Procedimentos</b>, toque em <b>Novo procedimento</b>.','Escolha o ponto de partida: <b>Em branco</b>, <b>Modelos</b> (acesso, relatório, solicitação, conferência e comunicado) ou <b>Copiar um existente</b> (com busca).','Dê um nome e escreva o primeiro passo. <b>Enter</b> cria o passo seguinte; o botão de duplicar copia um passo; cada passo aceita uma checklist.','Use <b>Salvar rascunho</b> sempre que quiser parar; o rascunho também é guardado sozinho neste navegador.','Quando estiver pronto, use <b>Enviar para revisão</b>. Quem tem perfil de revisor confirma e <b>Publica</b>.'],
 d:['Nada nasce <b>Confirmado</b>: cópias de passos confirmados viram <b>Inferido</b> até alguém revisar.','Quem criou o procedimento não publica o próprio (exceto administrador). Toda alteração gera uma versão.','Esta criação exige perfil de editor ou superior.'],ir:['procedimentos','Ir para Procedimentos']},
{id:'tela',t:'Montar a simulação de tela de um passo',ic:'sys',r:'Uma tela de exemplo com os botões do próprio sistema.',
 p:['No editor, dentro de um passo, toque em <b>Montar tela</b>.','Adicione elementos: <b>menu superior, título, campo de busca, campo de formulário, botão, abas, lista, tabela, aviso e texto</b>.','Escolha qual elemento é o <b>alvo</b> do passo; ele aparece destacado para quem estiver seguindo.','Confira a <b>pré-visualização</b> ao lado e ajuste os textos.','Para reaproveitar, copie a tela do passo anterior. <b>Remover a tela do passo</b> desfaz.'],
 d:['Use só <b>exemplos fictícios</b>. Não coloque dados reais de lojas, clientes ou colaboradores.'],ir:['procedimentos','Ir para Procedimentos']},
{id:'demandas',t:'Demandas: quadros, listas e cartões',ic:'task',r:'Como acompanhar o trabalho do time.',
 p:['Em <b>Demandas</b>, escolha o quadro ou crie um com <b>Novo quadro</b>. As listas iniciais são A fazer, Em andamento, Em revisão e Concluído.','Toque em <b>Novo cartão</b> (ou em “Adicionar cartão” no pé de uma lista). <b>Enter</b> cria e deixa o campo aberto para o próximo.','<b>Arraste</b> o cartão entre as listas conforme ele avança. No celular, use as setas do cartão ou o campo “Mover para a lista”.','Abra o cartão para ver e editar: descrição, <b>etiquetas</b>, <b>membros</b>, <b>prazo</b>, <b>checklist</b> com barra de progresso e <b>comentários</b>. Tudo salva sozinho.','Crie, renomeie, arquive e <b>reordene listas</b> arrastando pela alça.'],
 d:['Use a busca e os filtros por etiqueta e membro para achar cartões.','Em “Membros”, escreva o e-mail de quem vai fazer; <b>Atribuir a mim</b> usa o seu.','Arquivar tira da tela sem apagar. Excluir não tem volta e pede um segundo toque.'],ir:['demandas','Ir para Demandas']},
{id:'minhas',t:'Minhas tarefas e Calendário',ic:'cal',r:'Só o que é seu, e os prazos do mês.',
 p:['Em Demandas, abra <b>Minhas tarefas</b>: cartões de todos os quadros atribuídos a você, agrupados em Atrasados, Hoje, Próximos 7 dias, Depois e Sem prazo.','Marque o círculo do cartão para concluir.','Abra <b>Calendário</b>: cada dia com prazo mostra um número; toque no dia para ver os cartões. Use as setas para trocar de mês e <b>Hoje</b> para voltar.'],
 d:['Para o cartão aparecer em “Minhas tarefas”, o membro precisa ser o seu e-mail de login.','Cartões sem prazo não aparecem no calendário.'],ir:['demandas','Ir para Demandas']},
{id:'lojas',t:'Mapa de lojas',ic:'map',r:'Onde estão as lojas, estado por estado.',
 p:['Na aba <b>Mapa</b>, veja o Brasil por estado: quanto mais lojas, mais forte a cor, e o número aparece no estado.','Toque em <b>Cadastrar loja</b> e preencha nome, estado, cidade, código (opcional), situação e observação.','Toque em um estado (ou use “Ver todos os estados em lista”) para ver as lojas dele, <b>editar</b> ou <b>excluir</b>.','Use a busca para achar uma loja no Brasil todo e o filtro de <b>situação</b> para recolorir o mapa.'],
 d:['Situações: Ativa, Em implantação, Pausada e Encerrada.','Coloque só dados da loja, nunca dados pessoais de clientes ou colaboradores.','Cadastrar e editar exige perfil de editor ou superior.'],ir:['linha-do-tempo','Ir para o Mapa']},
{id:'consultas',t:'Biblioteca (Gravações, Sistemas, Dados) e consultas',ic:'play',r:'O que foi observado nas reuniões.',
 p:['<b>Gravações</b>: as reuniões gravadas, com capítulos. O botão <b>Assistir</b> (no cartão ou dentro da gravação) abre o vídeo no SharePoint em outra aba; é preciso ter acesso à pasta. Quem edita pode <b>Adicionar gravação</b>: preenche título, data, link do vídeo, sistemas e os capítulos (um por linha, no formato horário | título | resumo | procedimento). Em gravação sem link, use <b>Cadastrar link do vídeo</b>. No cadastro também dá para colar a <b>transcrição</b> (arquivo .vtt do Teams): os nomes viram Falante 1, 2… e a gravação ganha uma pesquisa com o minuto de cada trecho.','<b>Sistemas</b>: escolha um sistema e veja o <b>fluxograma</b> de cada processo dele, na ordem dos passos. Clique no processo para abrir ou recolher o desenho. Linha tracejada vermelha = passo a confirmar; amarela = inferido; verde = confirmado. Os botões Abrir todos e Recolher ajudam quando há vários.','<b>Dados</b>: de onde cada informação vem, para onde vai e quem mexe nela. Dá para pesquisar e <b>Exportar dados</b> em planilha (CSV).','<b>Pendências</b>: o que ainda falta confirmar, em quadro por prioridade.','<b>Cobertura</b>: o quanto dos procedimentos já está confirmado, por sistema.'],
 d:['Essas áreas são de consulta: servem para entender o contexto de um processo.','São observações das gravações, não homologação de processos.'],ir:['gravacoes','Ir para Gravações']},
{id:'perfis',t:'Perfis e permissões',ic:'user',r:'O que cada perfil pode fazer.',
 p:['<b>Leitor</b>: consulta tudo, mas não cria nem altera.','<b>Editor</b>: cria procedimentos, cartões e lojas, e movimenta cartões.','<b>Revisor</b>: tudo do editor e também confirma e publica procedimentos.','<b>Administrador</b>: tudo, inclusive apagar e publicar o próprio procedimento.'],
 d:['Se um botão de criar não aparece, o seu perfil provavelmente é de leitor. Peça ao administrador do sistema.'],ir:null},
{id:'faq',t:'Dúvidas frequentes',ic:'flag',r:'Respostas rápidas.',
 p:['<b>Perdi o que estava escrevendo.</b> O rascunho do procedimento é guardado sozinho neste navegador; abra Novo procedimento no mesmo aparelho.','<b>O que criei sumiu.</b> No modo demonstração, os dados ficam só neste navegador e somem se os dados do site forem limpos.','<b>O botão de excluir não funcionou.</b> Ele pede um segundo toque para confirmar; toque de novo logo depois.','<b>Posso colocar dados de cliente ou de colaborador?</b> Não. Use só exemplos fictícios, por causa da LGPD.','<b>Como voltar ao passeio inicial?</b> Abra este guia e use “Fazer o passeio rápido”.'],
 d:['Se o problema continuar, fale com o responsável pelo sistema na sua equipe.'],ir:null}];

// linha 1059 do protótipo
const GD={q:''};

// linha 1060 do protótipo
const gdTexto=g=>(g.t+' '+g.r+' '+g.p.join(' ')+' '+g.d.join(' ')).replace(/<[^>]+>/g,' ').toLowerCase();

// linha 1061 do protótipo
function ajudaView(q){
const t=GD.q.trim().toLowerCase(),lista=GUIA.filter(g=>!t||gdTexto(g).includes(t));
const topo=hd4('Guia de uso','Como usar a ferramenta','Cada área explicada passo a passo. Escolha um assunto ou pesquise.',`<button type="button" class="btn3 pri sm" data-tut="abrir">${ic('play')}Fazer o passeio rápido</button>`);
return topo+`<div class="gd-wrap"><div class="tb4"><div class="se4">${ic('search')}<input id="gd-q" type="search" placeholder="Pesquisar no guia (ex.: cartão, loja, rascunho)" value="${esc(GD.q)}" aria-label="Pesquisar no guia"></div></div>
<nav class="gd-idx" aria-label="Assuntos do guia">${GUIA.map(g=>`<a class="chip3" href="#gd-${g.id}" data-gd="ir" data-id="${g.id}">${ic(g.ic)}${esc(g.t)}</a>`).join('')}</nav>
${lista.length?lista.map((g,i)=>`<section class="gd-sec" id="gd-${g.id}" aria-labelledby="gd-h-${g.id}"><header><span class="gd-n">${GUIA.indexOf(g)+1}</span><div><h2 id="gd-h-${g.id}">${esc(g.t)}</h2><p class="cap3">${esc(g.r)}</p></div></header>
<ol class="gd-ol">${g.p.map(x=>`<li>${x}</li>`).join('')}</ol>
${g.d.length?`<div class="gd-dica"><b>Dicas</b><ul>${g.d.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}
${g.ir?`<a class="btn3 sm gd-go" href="#/caderno?aba=${g.ir[0]}">${ic('arrow')}${esc(g.ir[1])}</a>`:''}</section>`).join(''):`<p class="empty4">Nada encontrado para “${esc(GD.q)}”. Tente outra palavra.</p>`}</div>`}

// linha 1070 do protótipo
document.addEventListener('input',e=>{if(e.target.id==='gd-q'){GD.q=e.target.value;render()}});

// linha 1071 do protótipo
document.addEventListener('click',e=>{const a=e.target.closest('[data-gd="ir"]');if(!a)return;e.preventDefault();document.getElementById('gd-'+a.dataset.id)?.scrollIntoView({behavior:'smooth',block:'start'})});

// linha 1072 do protótipo
document.addEventListener('click',e=>{if(e.target.closest('[data-tut="guia"]'))go({aba:'ajuda'})});

