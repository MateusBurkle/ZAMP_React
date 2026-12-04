/**
 * Componente PainelPendencias: Exibe pendências de uma loja agrupadas por categoria
 *
 * Funcionalidade:
 * - 6 categorias (documentacao, montadora, obras, equipamentos, licencas, outros)
 * - Cada categoria em uma seção
 * - Cada pendência com checkbox (concluir/reabrir), título, prazo, badge crítica
 * - Botões editar e excluir por pendência
 * - Botão "Criar nova" por categoria
 */

import { useMemo } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Loja, PendenciaImplantacao, CategoriaPendencia } from '../../tipos/loja.ts';
import { CATEGORIAS_PENDENCIA } from '../../tipos/loja.ts';
import { formatarData } from './implantacoes-utilitarios.ts';
import './painel-pendencias.css';

interface PainelPendenciasProps {
  loja: Loja;
  pendencias: PendenciaImplantacao[];
  onCriar?: (categoria?: CategoriaPendencia) => void;
  onEditar?: (pendencia: PendenciaImplantacao) => void;
  onExcluir?: (pendencia: PendenciaImplantacao) => void;
  onConcluir?: (pendenciaId: string) => void;
  onReabrir?: (pendenciaId: string) => void;
}

export function PainelPendencias({
  loja,
  pendencias,
  onCriar,
  onEditar,
  onExcluir,
  onConcluir,
  onReabrir,
}: PainelPendenciasProps) {
  // Agrupa pendências por categoria
  const pendenciasPorCategoria = useMemo(() => {
    const grupos: Record<CategoriaPendencia, PendenciaImplantacao[]> = {
      documentacao: [],
      montadora: [],
      obras: [],
      equipamentos: [],
      licencas: [],
      outros: [],
    };
    for (const p of pendencias) {
      grupos[p.categoria].push(p);
    }
    return grupos;
  }, [pendencias]);

  const aoAlterarCheckbox = async (
    pendenciaId: string,
    concluida: boolean,
  ) => {
    if (concluida && onReabrir) {
      await onReabrir(pendenciaId);
    } else if (!concluida && onConcluir) {
      await onConcluir(pendenciaId);
    }
  };

  return (
    <section className="painel-pendencias">
      <div className="painel-pendencias__header">
        <h2 className="painel-pendencias__titulo">
          <Icone name="list" /> Pendências de {loja.nome}
        </h2>
      </div>

      {CATEGORIAS_PENDENCIA.map(([categoria, nomeCateg]) => {
        const pendenciasCateg = pendenciasPorCategoria[categoria];
        return (
          <div key={categoria} className="painel-pendencias__categoria">
            <div className="painel-pendencias__categoria-header">
              <h3 className="painel-pendencias__categoria-titulo">
                {nomeCateg} <span className="painel-pendencias__contagem">({pendenciasCateg.length})</span>
              </h3>
            </div>

            {pendenciasCateg.length > 0 ? (
              <ul className="painel-pendencias__lista">
                {pendenciasCateg.map((p) => (
                  <li key={p.id} className={`painel-pendencias__item ${p.concluida ? 'concluida' : ''} ${p.critica ? 'critica' : ''}`}>
                    <div className="painel-pendencias__checkbox-wrapper">
                      <input
                        type="checkbox"
                        id={`pend-${p.id}`}
                        className="painel-pendencias__checkbox"
                        checked={p.concluida}
                        onChange={(e) => aoAlterarCheckbox(p.id, e.target.checked)}
                      />
                      <label htmlFor={`pend-${p.id}`} className="painel-pendencias__checkbox-label" />
                    </div>

                    <div className="painel-pendencias__info">
                      <span className="painel-pendencias__titulo-pend">{p.titulo}</span>
                      <div className="painel-pendencias__metadados">
                        {p.prazo && (
                          <span className="painel-pendencias__prazo">
                            <Icone name="calendar" /> {formatarData(p.prazo)}
                          </span>
                        )}
                        {p.critica && (
                          <span className="painel-pendencias__badge-critica">CRÍTICA</span>
                        )}
                      </div>
                    </div>

                    <div className="painel-pendencias__acoes">
                      <button
                        type="button"
                        className="painel-pendencias__btn painel-pendencias__btn-editar"
                        onClick={() => onEditar?.(p)}
                        title="Editar pendência"
                      >
                        ✎
                        <span className="painel-pendencias__btn-texto">Editar</span>
                      </button>
                      <button
                        type="button"
                        className="painel-pendencias__btn painel-pendencias__btn-excluir"
                        onClick={() => onExcluir?.(p)}
                        title="Excluir pendência"
                      >
                        🗑️
                        <span className="painel-pendencias__btn-texto">Excluir</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="painel-pendencias__vazio">Nenhuma pendência nesta categoria.</p>
            )}

            <button
              type="button"
              className="painel-pendencias__btn-criar"
              onClick={() => onCriar?.(categoria)}
            >
              <Icone name="plus" /> Criar pendência
            </button>
          </div>
        );
      })}
    </section>
  );
}

export default PainelPendencias;
