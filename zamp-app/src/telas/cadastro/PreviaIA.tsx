/**
 * Prévia "Revise o que a IA entendeu": mostra o procedimento proposto e deixa o humano aprovar,
 * refazer ou descartar. Nada é salvo aqui. Referência: iaPrevia em referencia/compartilhado.js.
 */

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { obterNomeSistema } from '../../servicos/sistemas-servico.ts';
import type { ProcedimentoAnalisado } from '../../servicos/upload-inteligente-servico.ts';
import { IconeOk } from './IconesEntrada.tsx';

interface Props {
  resultado: ProcedimentoAnalisado;
  /** Nome do arquivo analisado (aparece no banner). */
  fonte: string;
  aoAprovar: () => void;
  aoRefazer: () => void;
  aoDescartar: () => void;
}

const ROTULO_ACAO: Record<string, string> = {
  abrir: 'Abrir',
  clicar: 'Clicar',
  selecionar: 'Selecionar',
  preencher: 'Preencher',
  observar: 'Observar',
};

function Lista({ itens }: { itens: string[] }): ReactNode {
  if (itens.length === 0) return <p className="cap3">Nada informado.</p>;
  return (
    <ul>
      {itens.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

function PreviaIA({ resultado: r, fonte, aoAprovar, aoRefazer, aoDescartar }: Props) {
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    h1.current?.focus();
  }, []);

  const sistema = r.sistema === 'outro' ? 'Outro sistema' : obterNomeSistema(r.sistema);
  const pendentes = r.passos.filter((p) => p.validacao === 'PENDENTE').length;
  const n = r.passos.length;

  return (
    <>
      <header className="h4x" role="region" aria-label="Cabeçalho da prévia">
        <div>
          <div className="lbl3">Novo procedimento</div>
          <h1 ref={h1} tabIndex={-1}>
            Revise o que a IA entendeu
          </h1>
          <p>
            Nada foi salvo ainda. Confira o nome, os passos e o que falta confirmar. Depois aprove
            para abrir o formulário preenchido.
          </p>
        </div>
      </header>

      <div className="en-banner ok">
        <IconeOk />
        <div>
          <b>Análise concluída{fonte ? ` · ${fonte}` : ''}</b>
          <span>
            {n} passo{n === 1 ? '' : 's'}
            {pendentes > 0 &&
              `, ${pendentes} marcado${pendentes === 1 ? '' : 's'} como pendente${pendentes === 1 ? '' : 's'} por dúvida da IA`}
            . A IA pode errar: confira com quem executa o processo.
          </span>
        </div>
      </div>

      <section className="en-card en-prev" aria-label="Procedimento proposto pela IA">
        <dl>
          <div>
            <dt>Nome do procedimento</dt>
            <dd>
              <b>{r.nome}</b>
            </dd>
          </div>
          <div>
            <dt>Sistema</dt>
            <dd>
              {sistema}
              {r.categoria ? ` · ${r.categoria}` : ''}
            </dd>
          </div>
          <div className="w">
            <dt>Objetivo</dt>
            <dd>{r.objetivo || <span className="cap3">Nada informado.</span>}</dd>
          </div>
          <div className="w">
            <dt>Antes de começar</dt>
            <dd>
              <Lista itens={r.pre_requisitos} />
            </dd>
          </div>
        </dl>

        <h3>Passos</h3>
        <ol className="en-passos">
          {r.passos.map((p, i) => (
            <li key={i}>
              <span className="ia-n">{i + 1}</span>
              <div>
                <b>{p.titulo}</b> <span className="b3d mute">{ROTULO_ACAO[p.acao] ?? p.acao}</span>{' '}
                <span className={`b3d ${p.validacao === 'PENDENTE' ? 'bad' : 'warn'}`}>
                  {p.validacao === 'PENDENTE' ? 'Pendente de validação' : 'Inferido'}
                </span>
                {p.descricao && <small>{p.descricao}</small>}
                {p.valor && (
                  <small>
                    Valor: <code>{p.valor}</code>
                  </small>
                )}
                {p.observacao && <small>Observação: {p.observacao}</small>}
              </div>
            </li>
          ))}
        </ol>

        <h3>O que ainda falta confirmar</h3>
        <Lista itens={r.lacunas} />

        <div className="en-acoes">
          <button type="button" className="en-go" onClick={aoAprovar}>
            <IconeOk tamanho={18} />
            Aprovar e preencher o formulário
          </button>
          <button type="button" className="btn3" onClick={aoRefazer}>
            Refazer
          </button>
          <button type="button" className="btn3" onClick={aoDescartar}>
            Descartar
          </button>
        </div>
      </section>
    </>
  );
}

export default PreviaIA;
