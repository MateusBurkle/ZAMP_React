/**
 * Serviço do "Upload inteligente" do Novo procedimento (SERVIÇO SIMULADO).
 *
 * A leitura do arquivo e a IA ficam no back-end. Nesta fase o front-end só valida o arquivo e pede
 * uma análise: `analisarArquivoSimulado` espera um instante e devolve SEMPRE o mesmo exemplo
 * fictício, sem ler nem enviar o arquivo. Quando o back-end existir, só a implementação desta
 * função muda (ver docs/contrato_frontend_backend.md, "Upload inteligente (serviço simulado)").
 * Regras de validação: js/app.js (gvExtrair), com as mensagens exatas do protótipo.
 */

import type { AcaoPasso, ValidacaoPasso } from '../telas/cadastro/rascunho-tipos.ts';

export const EXTENSOES_ACEITAS = ['docx', 'pdf', 'vtt', 'srt', 'txt'] as const;
/** Valor do atributo `accept` do campo de arquivo. */
export const ACCEPT_ARQUIVO = EXTENSOES_ACEITAS.map((e) => `.${e}`).join(',');
/** Limite do protótipo: `f0.size > 10e6` (10 milhões de bytes). */
export const TAMANHO_MAXIMO_BYTES = 10_000_000;

export const MSG_FORMATO_INVALIDO =
  'Formato não aceito. Envie Word (.docx), PDF, .vtt, .srt ou .txt.';
export const MSG_ARQUIVO_GRANDE = 'Arquivo grande demais (máximo 10 MB).';
export const MSG_FALHA_PROCESSAR = 'Não foi possível processar o arquivo. Tente de novo.';

export function formatarTamanho(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(0)} KB`;
  return `${(bytes / 1_000_000).toFixed(1).replace('.', ',')} MB`;
}

export type ResultadoValidacao = { ok: true } | { ok: false; mensagem: string };

/** Valida só o que o navegador sabe: extensão e tamanho. A extensão não diferencia maiúsculas. */
export function validarArquivoUpload(arquivo: { name: string; size: number }): ResultadoValidacao {
  const ext = (arquivo.name.split('.').pop() ?? '').toLowerCase();
  const temPonto = arquivo.name.includes('.');
  if (!temPonto || !(EXTENSOES_ACEITAS as readonly string[]).includes(ext)) {
    return { ok: false, mensagem: MSG_FORMATO_INVALIDO };
  }
  if (arquivo.size > TAMANHO_MAXIMO_BYTES) return { ok: false, mensagem: MSG_ARQUIVO_GRANDE };
  return { ok: true };
}

export interface PassoAnalisado {
  titulo: string;
  descricao: string;
  acao: AcaoPasso;
  valor: string | null;
  observacao: string | null;
  validacao: ValidacaoPasso;
}

/** Procedimento proposto pela IA (formato do `pgLer` do protótipo, sem os campos de gravação). */
export interface ProcedimentoAnalisado {
  nome: string;
  objetivo: string;
  /** Id de um sistema de sistemas.json ou 'outro'. */
  sistema: string;
  categoria: string;
  pre_requisitos: string[];
  lacunas: string[];
  passos: PassoAnalisado[];
}

export interface OpcoesAnalise {
  /** Cancela a análise: a promessa rejeita com `DOMException` de nome `AbortError`. */
  signal?: AbortSignal;
  /** Atraso simulado em ms (padrão 1500; os testes usam 0). */
  atrasoMs?: number;
}

export const ATRASO_SIMULADO_MS = 1500;

/** Exemplo fictício: não contém dados de pessoas nem de gravações. */
function exemploFicticio(): ProcedimentoAnalisado {
  return {
    nome: 'Solicitar acesso a um sistema para um colaborador novo',
    objetivo:
      'Pedir pelo portal de chamados o acesso de um colaborador recém-contratado a um sistema da operação.',
    sistema: 'soma',
    categoria: 'Acessos',
    pre_requisitos: ['Estar logado no portal de chamados', 'Ter o cadastro do colaborador em mãos'],
    lacunas: ['Quem aprova o pedido quando o gestor está ausente?', 'Prazo esperado de liberação.'],
    passos: [
      {
        titulo: 'Abrir o portal de chamados',
        descricao: 'Acesse o endereço do portal pelo navegador e entre com o seu usuário.',
        acao: 'abrir',
        valor: null,
        observacao: null,
        validacao: 'INFERIDO',
      },
      {
        titulo: 'Escolher o formulário de acesso',
        descricao: 'No menu, abra a área de acessos e clique em "Solicitar acesso".',
        acao: 'clicar',
        valor: null,
        observacao: null,
        validacao: 'INFERIDO',
      },
      {
        titulo: 'Informar o sistema desejado',
        descricao: 'Selecione na lista o sistema ao qual o colaborador precisa de acesso.',
        acao: 'selecionar',
        valor: null,
        observacao: null,
        validacao: 'INFERIDO',
      },
      {
        titulo: 'Preencher o perfil de acesso',
        descricao: 'Digite o perfil pedido pelo gestor do colaborador.',
        acao: 'preencher',
        valor: 'Perfil de consulta',
        observacao: 'A IA não teve certeza do nome exato do perfil.',
        validacao: 'PENDENTE',
      },
    ],
  };
}

function esperar(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolver, rejeitar) => {
    if (signal?.aborted) {
      rejeitar(new DOMException('Processamento interrompido.', 'AbortError'));
      return;
    }
    const aoAbortar = () => {
      clearTimeout(timer);
      rejeitar(new DOMException('Processamento interrompido.', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', aoAbortar);
      resolver();
    }, ms);
    signal?.addEventListener('abort', aoAbortar, { once: true });
  });
}

export function foiInterrompido(erro: unknown): boolean {
  return erro instanceof DOMException && erro.name === 'AbortError';
}

/**
 * Pede a análise do arquivo. SIMULADO: não lê o arquivo. Rejeita com `AbortError` se cancelada.
 * Assinatura estável: o back-end real receberá o arquivo e devolverá o mesmo formato.
 */
export async function analisarArquivoSimulado(
  arquivo: { name: string; size: number },
  opcoes: OpcoesAnalise = {},
): Promise<ProcedimentoAnalisado> {
  const valido = validarArquivoUpload(arquivo);
  if (!valido.ok) throw new Error(valido.mensagem);
  await esperar(opcoes.atrasoMs ?? ATRASO_SIMULADO_MS, opcoes.signal);
  return exemploFicticio();
}
