/**
 * Passo "entrada" do Novo procedimento (`/cadastro?passo=entrada`): abas "Upload inteligente" e
 * "Manual". Só interface: a análise é um serviço simulado (upload-inteligente-servico.ts) e o
 * front-end não chama o back-end. Fluxo do protótipo (js/app.js, linhas 2087-2186): escolher
 * arquivo, "Processar arquivo", prévia para revisar, e só então o editor abre preenchido.
 * Não recriados de propósito (ficam para o back-end): configuração do Groq, escolha de gravação
 * e capítulo, prompt, limite de caracteres e contagem de falas.
 */

import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link } from 'react-router';
import {
  MSG_FALHA_PROCESSAR,
  analisarArquivoSimulado,
  foiInterrompido,
  validarArquivoUpload,
  type OpcoesAnalise,
  type ProcedimentoAnalisado,
} from '../../servicos/upload-inteligente-servico.ts';
import AreaSoltar from './AreaSoltar.tsx';
import { IconeBrilho, IconeEnvio, IconeLapis, IconeMais } from './IconesEntrada.tsx';
import PreviaIA from './PreviaIA.tsx';
import type { Rascunho } from './rascunho-tipos.ts';
import { rascunhoDeAnalise } from './rascunho-utilitarios.ts';
import './entrada-material.css';

type Aba = 'upload' | 'manual';
const ABAS: Aba[] = ['upload', 'manual'];

interface Props {
  /** "Começar em branco" (aba Manual): abre o editor vazio. */
  aoComecarEmBranco: () => void;
  /** "Aprovar e preencher o formulário": abre o editor com o rascunho da IA. */
  aoAprovar: (rascunho: Rascunho) => void;
  /** "Voltar às opções" e "Descartar". */
  aoVoltar: () => void;
  /** Só para testes: troca o serviço simulado. */
  analisar?: (
    arquivo: { name: string; size: number },
    opcoes?: OpcoesAnalise,
  ) => Promise<ProcedimentoAnalisado>;
  atrasoMs?: number;
}

/** Link "← Procedimentos" (bk4), mesmo padrão e destino de PontoDePartida. */
function VoltarProcedimentos() {
  return (
    <Link className="bk4" to="/biblioteca">
      <svg
        className="i3"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M19 12H5M11 18l-6-6 6-6" />
      </svg>
      Procedimentos
    </Link>
  );
}

function EntradaMaterial({
  aoComecarEmBranco,
  aoAprovar,
  aoVoltar,
  analisar = analisarArquivoSimulado,
  atrasoMs,
}: Props) {
  const id = useId();
  const [aba, setAba] = useState<Aba>('upload');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState('');
  const [processando, setProcessando] = useState(false);
  const [resultado, setResultado] = useState<ProcedimentoAnalisado | null>(null);
  const [devolverFoco, setDevolverFoco] = useState(false);
  const abortar = useRef<AbortController | null>(null);
  const botaoProcessar = useRef<HTMLButtonElement>(null);
  const botoesAba = useRef<Record<Aba, HTMLButtonElement | null>>({ upload: null, manual: null });
  const h1 = useRef<HTMLHeadingElement>(null);

  // Sair da tela durante a análise cancela o pedido.
  useEffect(() => () => abortar.current?.abort(), []);

  // Depois de parar ou falhar, o foco volta ao botão que reinicia (o "Parar" some da tela).
  useEffect(() => {
    if (devolverFoco && !processando) {
      botaoProcessar.current?.focus();
      // Devolução de foco única, depois que o botão volta a estar habilitado.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDevolverFoco(false);
    }
  }, [devolverFoco, processando]);

  const escolher = (f: File) => {
    const v = validarArquivoUpload(f);
    if (!v.ok) {
      setErro(v.mensagem);
      return;
    }
    setErro(null);
    setArquivo(f);
    setMensagem('');
  };

  const processar = async () => {
    if (!arquivo || processando) return;
    const controle = new AbortController();
    abortar.current = controle;
    setProcessando(true);
    setErro(null);
    setMensagem('Lendo o arquivo e montando o procedimento…');
    try {
      const r = await analisar(arquivo, { signal: controle.signal, atrasoMs });
      setMensagem('');
      setResultado(r);
    } catch (e) {
      if (foiInterrompido(e)) {
        setMensagem('Processamento interrompido.');
      } else {
        setMensagem('');
        setErro(MSG_FALHA_PROCESSAR);
      }
      setDevolverFoco(true);
    } finally {
      abortar.current = null;
      setProcessando(false);
    }
  };

  const teclaAba = (e: KeyboardEvent<HTMLButtonElement>, atual: Aba) => {
    const i = ABAS.indexOf(atual);
    let prox: Aba | null = null;
    if (e.key === 'ArrowRight') prox = ABAS[(i + 1) % ABAS.length] ?? null;
    else if (e.key === 'ArrowLeft') prox = ABAS[(i - 1 + ABAS.length) % ABAS.length] ?? null;
    else if (e.key === 'Home') prox = ABAS[0] ?? null;
    else if (e.key === 'End') prox = ABAS[ABAS.length - 1] ?? null;
    if (!prox) return;
    e.preventDefault();
    setAba(prox);
    botoesAba.current[prox]?.focus();
  };

  if (resultado) {
    return (
      <section className="pg3 pg-procedimentos">
        <VoltarProcedimentos />
        <PreviaIA
          resultado={resultado}
          fonte={arquivo?.name ?? ''}
          aoAprovar={() => aoAprovar(rascunhoDeAnalise(resultado, arquivo?.name ?? 'arquivo'))}
          aoRefazer={() => {
            setResultado(null);
            setMensagem('');
            setDevolverFoco(true);
          }}
          aoDescartar={aoVoltar}
        />
      </section>
    );
  }

  const idAba = (a: Aba) => `${id}-aba-${a}`;
  const idPainel = (a: Aba) => `${id}-painel-${a}`;
  const rotuloAba: Record<Aba, string> = { upload: 'Upload inteligente', manual: 'Manual' };
  const dica =
    mensagem || (arquivo ? 'Pronto para processar.' : 'Selecione um arquivo para processar.');

  return (
    <section className="pg3 pg-procedimentos">
      <VoltarProcedimentos />
      <header className="h4x" role="region" aria-label="Cabeçalho da entrada de material">
        <div>
          <div className="lbl3">Novo procedimento</div>
          <h1 ref={h1} tabIndex={-1}>
            Entrada de material
          </h1>
          <p>Upload inteligente ou entrada manual</p>
        </div>
      </header>

      <div className="en-tabs" role="tablist" aria-label="Como começar">
        {ABAS.map((a) => (
          <button
            key={a}
            ref={(el) => {
              botoesAba.current[a] = el;
            }}
            id={idAba(a)}
            type="button"
            role="tab"
            aria-selected={aba === a}
            aria-controls={idPainel(a)}
            tabIndex={aba === a ? 0 : -1}
            className={aba === a ? 'on' : ''}
            onClick={() => setAba(a)}
            onKeyDown={(e) => teclaAba(e, a)}
          >
            {a === 'upload' ? <IconeEnvio tamanho={16} /> : <IconeLapis tamanho={16} />}
            {rotuloAba[a]}
          </button>
        ))}
      </div>

      {aba === 'manual' ? (
        <section
          className="en-card"
          role="tabpanel"
          id={idPainel('manual')}
          aria-labelledby={idAba('manual')}
        >
          <h2>
            <IconeLapis tamanho={20} />
            Escrever do zero
          </h2>
          <p className="cap3">
            Você já sabe o processo de cor? Abra o formulário vazio e escreva passo a passo.
          </p>
          <div className="en-acoes">
            <button type="button" className="btn3 pri" onClick={aoComecarEmBranco}>
              <IconeMais />
              Começar em branco
            </button>
            <button type="button" className="btn3" onClick={aoVoltar}>
              Voltar às opções
            </button>
          </div>
        </section>
      ) : (
        <div role="tabpanel" id={idPainel('upload')} aria-labelledby={idAba('upload')}>
          <div className="en-banner">
            <IconeBrilho />
            <div>
              <b>Importação inteligente com IA</b>
              <span>
                A IA lê a transcrição e propõe o procedimento: nome, objetivo, sistema, passos e o
                que falta confirmar. Você aprova antes de o formulário ser preenchido.
              </span>
            </div>
          </div>

          <section className="en-card" aria-label="Upload inteligente" aria-busy={processando}>
            <h2>
              <IconeBrilho tamanho={20} />
              Upload inteligente <span className="en-badge">Detecção automática</span>
            </h2>

            <AreaSoltar
              arquivo={arquivo}
              erro={erro}
              desativada={processando}
              aoEscolher={escolher}
            />

            <div className="en-info">
              <IconeBrilho tamanho={20} />
              <div>
                <b>Processamento inteligente</b>
                <span>
                  O sistema lê o arquivo (Word, PDF ou legenda) e a IA monta um procedimento por
                  vez. Você revisa tudo antes de salvar.
                </span>
              </div>
            </div>

            <div className="en-proc">
              <button
                ref={botaoProcessar}
                type="button"
                className="en-go"
                disabled={processando || !arquivo}
                onClick={() => void processar()}
              >
                <IconeBrilho tamanho={18} />
                {processando ? 'Processando…' : 'Processar arquivo'}
              </button>
              {processando && (
                <button
                  type="button"
                  className="btn3 sm en-stop"
                  onClick={() => abortar.current?.abort()}
                >
                  Parar
                </button>
              )}
            </div>
            <p className="cap3 en-hint" role="status">
              {dica}
            </p>
            <div className="en-acoes">
              <button type="button" className="btn3 sm" onClick={aoVoltar}>
                Voltar às opções
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

export default EntradaMaterial;
