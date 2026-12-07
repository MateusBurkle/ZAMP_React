/**
 * Estado "ponto de partida" da tela Novo procedimento ("Como você quer começar?").
 * Referência: procedimentos.referencia.js (iaComposer, linhas 172-184 e busca em 248).
 *
 * Ponto de integração com o editor (T2): o componente avisa a escolha por
 * `aoEscolher(EscolhaInicio)` e a retomada por `aoRetomar(rascunho)`.
 * T3: mostra a faixa "Você tem um rascunho que não foi salvo" (linhas 178-179 do protótipo)
 * se houver rascunho guardado válido; "Descartar" da faixa pede confirmação (D7).
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { obterProcedimentosDaBiblioteca } from '../../servicos/procedimentos-servico.ts';
import {
  lerRascunhoGuardado,
  limparRascunhoGuardado,
  type RascunhoGuardado,
} from '../../servicos/rascunho-procedimento-servico.ts';
import type { Rascunho } from './rascunho-tipos.ts';
import { formatarDataBr } from './rascunho-utilitarios.ts';
import { DialogoConfirmacao } from './DialogoConfirmacao.tsx';
import { obterNomeSistema } from '../../servicos/sistemas-servico.ts';
import { MODELOS, normalizar } from './modelos-procedimento.ts';
import type { EscolhaInicio } from './modelos-procedimento.ts';
import './cadastro.css';

interface Props {
  aoEscolher: (escolha: EscolhaInicio) => void;
  /** "Continuar de onde parei": abre o editor com o rascunho guardado (e a origem original). */
  aoRetomar: (rascunho: Rascunho) => void;
}

/** Ícone de traço do protótipo (classe i3; tamanho vem do CSS do contêiner). */
function Tracos({ children }: { children: ReactNode }) {
  return (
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
      {children}
    </svg>
  );
}

function PontoDePartida({ aoEscolher, aoRetomar }: Props) {
  const [busca, setBusca] = useState('');
  const [guardado, setGuardado] = useState<RascunhoGuardado | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [foco, setFoco] = useState<{ alvo: 'titulo' | 'descartar' } | null>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const botaoDescartar = useRef<HTMLButtonElement>(null);

  // Lido depois da montagem: assim já inclui a gravação feita ao sair do editor.
  useEffect(() => {
    // Leitura de um armazenamento externo depois da montagem (não dá para ler no render).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGuardado(lerRascunhoGuardado());
  }, []);

  useEffect(() => {
    if (!foco) return;
    (foco.alvo === 'titulo' ? h1 : botaoDescartar).current?.focus();
  }, [foco]);

  const descartarGuardado = () => {
    limparRascunhoGuardado();
    setGuardado(null);
    setConfirmando(false);
    setFoco({ alvo: 'titulo' });
  };

  const itens = useMemo(
    () =>
      obterProcedimentosDaBiblioteca().map((p) => {
        const sistema = obterNomeSistema(p.system);
        return { p, sistema, chave: normalizar(`${p.name} ${sistema}`) };
      }),
    [],
  );

  const q = normalizar(busca);
  const visiveis = itens.filter((i) => !q || i.chave.includes(q));

  return (
    <section className="pg3 pg-procedimentos">
      <Link className="bk4" to="/biblioteca">
        <Tracos>
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </Tracos>
        Procedimentos
      </Link>

      <header className="h4x" role="region" aria-label="Cabeçalho de Novo procedimento">
        <div>
          <div className="lbl3">Novo procedimento</div>
          <h1 ref={h1} tabIndex={-1}>
            Como você quer começar?
          </h1>
          <p>
            Escolha o ponto de partida. Dá para mudar tudo depois, e nada vai ao ar sem passar pela
            revisão.
          </p>
        </div>
      </header>

      {guardado && (
        <section className="cr-resume" aria-label="Rascunho guardado">
          <div>
            <b>Você tem um rascunho que não foi salvo</b>
            <span className="cap3">
              {guardado.rascunho.nome || 'Sem nome'} · {guardado.rascunho.passos.length} passo(s) ·{' '}
              {formatarDataBr(guardado.em)}
            </span>
          </div>
          <div className="fx-acts">
            <button type="button" className="btn3 pri" onClick={() => aoRetomar(guardado.rascunho)}>
              Continuar de onde parei
            </button>
            <button
              ref={botaoDescartar}
              type="button"
              className="btn3"
              onClick={() => setConfirmando(true)}
            >
              Descartar
            </button>
          </div>
        </section>
      )}

      {confirmando && (
        <DialogoConfirmacao
          titulo="Descartar o rascunho guardado?"
          rotuloConfirmar="Descartar rascunho"
          aoConfirmar={descartarGuardado}
          aoCancelar={() => {
            setConfirmando(false);
            setFoco({ alvo: 'descartar' });
          }}
        >
          <p>O que você escreveu será perdido.</p>
        </DialogoConfirmacao>
      )}

      <div className="cr-opts">
        <section className="cr-opt" aria-labelledby="cr-t-novo">
          <span className="cr-ic">
            <Tracos>
              <path d="M4 20h4L19 9l-4-4L4 16z" />
            </Tracos>
          </span>
          <h3 id="cr-t-novo">Começar novo</h3>
          <p>
            Envie uma transcrição para a IA montar o rascunho, ou escreva do zero, passo a passo.
          </p>
          <button
            type="button"
            className="btn3 pri"
            onClick={() => aoEscolher({ tipo: 'entrada' })}
          >
            <Tracos>
              <path d="M12 5v14M5 12h14" />
            </Tracos>
            Começar novo
          </button>
        </section>

        <section className="cr-opt" aria-labelledby="cr-t-modelo">
          <span className="cr-ic">
            <Tracos>
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <path d="M4 10h16M10 10v10" />
            </Tracos>
          </span>
          <h3 id="cr-t-modelo">A partir de um modelo</h3>
          <p>Uma estrutura pronta. Troque o que estiver entre [colchetes].</p>
          <ul className="cr-pick">
            {MODELOS.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => aoEscolher({ tipo: 'modelo', modelo: m })}>
                  <b>{m.nome}</b>
                  <span className="cap3">
                    {m.desc} {m.passos.length} passos.
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="cr-opt" aria-labelledby="cr-t-copia">
          <span className="cr-ic">
            <Tracos>
              <rect x="9" y="9" width="11" height="11" rx="2" />
              <path d="M5 15V6a2 2 0 0 1 2-2h9" />
            </Tracos>
          </span>
          <h3 id="cr-t-copia">Copiar um existente</h3>
          <p>Parecido com algo que já existe? Copie e ajuste só o que muda.</p>
          <input
            className="ia-in"
            type="search"
            placeholder="Buscar por nome ou sistema"
            aria-label="Buscar procedimento para copiar"
            autoComplete="off"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <ul className="cr-pick">
            {visiveis.map(({ p, sistema }) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => aoEscolher({ tipo: 'copia', procedimentoId: p.id })}
                >
                  <b>{p.name}</b>
                  <span className="cap3">
                    {sistema} · {p.steps.length} passos
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {visiveis.length === 0 && (
            <p className="cap3 cr-none" role="status">
              Nada encontrado.
            </p>
          )}
        </section>
      </div>
    </section>
  );
}

export default PontoDePartida;
