/**
 * Modelos de procedimento da tela "Novo procedimento".
 * Fonte: telas_zamp/03-procedimentos/procedimentos.referencia.js (MODELOS, linhas 111-116).
 * Textos genéricos, sem dados reais. Tudo entre [colchetes] é para o autor trocar.
 */

export type AcaoModelo = 'abrir' | 'clicar' | 'selecionar' | 'preencher' | 'observar';

export interface PassoModelo {
  titulo: string;
  descricao: string;
  acao: AcaoModelo;
  valor: string | null;
  observacao: string | null;
  validacao: 'PENDENTE';
}

export interface ModeloProcedimento {
  id: string;
  nome: string;
  desc: string;
  cat: string;
  pre: string[];
  passos: PassoModelo[];
}

/** Escolha feita no ponto de partida. A T2 (editor) consome este tipo. */
export type EscolhaInicio =
  | { tipo: 'branco' }
  | { tipo: 'modelo'; modelo: ModeloProcedimento }
  | { tipo: 'copia'; procedimentoId: string }
  /** "Começar novo": abre a Entrada de material (Upload inteligente | Manual). */
  | { tipo: 'entrada' };

const P = (titulo: string, descricao: string, acao: AcaoModelo): PassoModelo => ({
  titulo,
  descricao,
  acao,
  valor: null,
  observacao: null,
  validacao: 'PENDENTE',
});

export const MODELOS: ModeloProcedimento[] = [
  {
    id: 'acesso',
    nome: 'Acessar um sistema',
    desc: 'Entrar, achar o menu certo e conferir que abriu.',
    cat: 'Acesso',
    pre: ['Usuário e senha ativos no [sistema]', 'Acesso à rede ou VPN, se o sistema exigir'],
    passos: [
      P('Abrir o endereço do sistema', 'Use o endereço oficial do [sistema].', 'abrir'),
      P('Entrar com seu usuário e senha', '', 'preencher'),
      P('Abrir o menu [nome do menu]', '', 'clicar'),
      P('Escolher a opção [nome da opção]', '', 'selecionar'),
      P(
        'Conferir que a tela [nome da tela] abriu',
        'Se não abrir, registre em "O que ainda falta confirmar".',
        'observar',
      ),
    ],
  },
  {
    id: 'relatorio',
    nome: 'Emitir ou exportar um relatório',
    desc: 'Filtrar, gerar e salvar o arquivo.',
    cat: 'Relatórios',
    pre: ['Permissão para consultar o relatório [nome]'],
    passos: [
      P('Abrir o relatório [nome do relatório]', '', 'abrir'),
      P('Preencher o período: de [data] até [data]', '', 'preencher'),
      P('Selecionar os filtros: [filtros usados]', '', 'selecionar'),
      P('Clicar em Gerar', '', 'clicar'),
      P('Conferir se os totais fazem sentido', 'Compare com [fonte de conferência].', 'observar'),
      P('Exportar como [PDF ou Excel] e salvar em [pasta]', '', 'clicar'),
    ],
  },
  {
    id: 'solicitacao',
    nome: 'Abrir uma solicitação ou chamado',
    desc: 'Registrar um pedido com os campos obrigatórios.',
    cat: 'Solicitações',
    pre: ['Acesso ao [sistema de chamados]', 'Informações do pedido em mãos: [lista]'],
    passos: [
      P('Abrir o formulário de nova solicitação', '', 'abrir'),
      P('Escolher a categoria [categoria]', '', 'selecionar'),
      P('Preencher o título e a descrição', 'Diga o que precisa, onde e até quando.', 'preencher'),
      P('Anexar [documentos necessários]', '', 'clicar'),
      P('Enviar e anotar o número do protocolo', '', 'clicar'),
      P('Avisar [quem precisa saber] que a solicitação foi aberta', '', 'observar'),
    ],
  },
  {
    id: 'conferencia',
    nome: 'Conferir um documento',
    desc: 'Checar dados de um documento antes de seguir.',
    cat: 'Conferência',
    pre: ['Documento recebido: [tipo]'],
    passos: [
      P('Abrir o documento [tipo]', '', 'abrir'),
      P('Conferir [campo 1] com [fonte]', '', 'observar'),
      P('Conferir [campo 2] com [fonte]', '', 'observar'),
      P('Registrar o resultado em [onde]', '', 'preencher'),
      P(
        'Se houver divergência, avisar [responsável]',
        'Anote em "O que ainda falta confirmar" o que fazer em cada caso.',
        'observar',
      ),
    ],
  },
  {
    id: 'comunicado',
    nome: 'Enviar um comunicado padrão',
    desc: 'E-mail ou mensagem com texto e destinatários definidos.',
    cat: 'Comunicação',
    pre: ['Lista de destinatários: [grupo]'],
    passos: [
      P('Abrir um novo e-mail ou conversa', '', 'abrir'),
      P('Preencher os destinatários: [grupo]', '', 'preencher'),
      P('Usar o assunto: [assunto padrão]', '', 'preencher'),
      P('Colar o texto padrão e ajustar [campos variáveis]', '', 'preencher'),
      P('Conferir anexos e destinatários antes de enviar', '', 'observar'),
      P('Enviar', '', 'clicar'),
    ],
  },
];

/** Minúsculas e sem acento, para filtrar sem diferenciar. */
export function normalizar(t: string): string {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
