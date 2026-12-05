/**
 * Componente PainelPendencias: Exibe pendências de uma loja
 *
 * Funcionalidade:
 * - Lista simples de pendências (sem agrupamento por categoria)
 * - Formulário inline para adicionar nova pendência
 * - Cada pendência com checkbox (concluir/reabrir), título, prazo, badges crítica e pós-inauguração
 * - Botões editar e excluir por pendência
 */

import { useMemo, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Loja, PendenciaImplantacao, CategoriaPendencia } from '../../tipos/loja.ts';
import { CATEGORIAS_PENDENCIA } from '../../tipos/loja.ts';
import { criarPendencia } from '../../servicos/lojas-servico.ts';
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
  onFechar?: () => void;
  onPendenciaAdicionada?: () => void;
  /** Ref da seção, para a tela mover foco e rolagem até o painel. */
  painelRef?: React.Ref<HTMLElement>;
}

export function PainelPendencias({
  loja,
  pendencias,
  onCriar,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onEditar: _onEditar, // prop kept for backwards compatibility but not used in this layout
  onExcluir,
  onConcluir,
  onReabrir,
  onFechar,
  onPendenciaAdicionada,
  painelRef,
}: PainelPendenciasProps) {
  // Estado para o formulário
  const [formData, setFormData] = useState({
    titulo: '',
    categoria: 'documentacao' as CategoriaPendencia,
    prazo: '',
    critica: false,
    pos_inauguracao: false,
  });

  // Ordena pendências: não concluídas primeiro, depois por prazo
  const pendenciasOrdenadas = useMemo(() => {
    return [...pendencias].sort((a, b) => {
      // Não concluída vem primeiro
      if (a.concluida !== b.concluida) {
        return Number(a.concluida) - Number(b.concluida);
      }
      // Depois ordena por prazo
      const prazoCmp = String(a.prazo || '9').localeCompare(String(b.prazo || '9'));
      return prazoCmp;
    });
  }, [pendencias]);

  // Conta pendências abertas
  const contagemAberta = useMemo(() => {
    return pendencias.filter((p) => !p.concluida).length;
  }, [pendencias]);

  // Verifica se pode editar (simplificado - assumir que pode se onCriar existe)
  const podeEditar = !!onCriar;

  const aoAlterarCheckbox = async (pendenciaId: string, concluida: boolean) => {
    if (concluida && onReabrir) {
      await onReabrir(pendenciaId);
    } else if (!concluida && onConcluir) {
      await onConcluir(pendenciaId);
    }
  };

  const aoEnviarFormulario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.titulo.trim()) return;

    try {
      // Salva a pendência diretamente
      await criarPendencia(loja.id, {
        titulo: formData.titulo.trim(),
        categoria: formData.categoria,
        prazo: formData.prazo || null,
        critica: formData.critica,
        pos_inauguracao: formData.pos_inauguracao,
        concluida: false,
      });

      // Limpa o formulário
      setFormData({
        titulo: '',
        categoria: 'documentacao',
        prazo: '',
        critica: false,
        pos_inauguracao: false,
      });

      // Avisa ao pai para recarregar dados
      onPendenciaAdicionada?.();
    } catch {
      // Erro ao criar pendência é silencioso
      // O usuário pode tentar novamente
    }
  };

  return (
    <section
      ref={painelRef}
      tabIndex={-1}
      className="rd-box imp-pend"
      aria-label="Pendências da loja"
    >
      <h2>
        <Icone name="flag" />
        Pendências · {loja.nome}
        <span className="cap3">
          ({contagemAberta} em aberto)
        </span>
        <button
          type="button"
          className="imp-fechar-btn"
          onClick={onFechar}
          aria-label="Fechar painel de pendências"
        >
          Fechar
        </button>
      </h2>

      {pendenciasOrdenadas.length === 0 ? (
        <p className="cap3">Nenhuma pendência cadastrada para esta loja.</p>
      ) : (
        <ul className="pd-l">
          {pendenciasOrdenadas.map((p) => (
            <li
              key={p.id}
              className={`pd-i ${p.concluida ? 'ok' : ''} ${isPrazoVencido(p.prazo) ? 'late' : ''}`}
            >
              <label className="pd-ck">
                <input
                  type="checkbox"
                  data-pd="toggle"
                  data-id={p.id}
                  checked={p.concluida}
                  onChange={(e) => aoAlterarCheckbox(p.id, e.target.checked)}
                  disabled={!podeEditar}
                  aria-label={`Marcar como concluída: ${p.titulo}`}
                />
              </label>
              <span className="pd-t">
                <b>{p.titulo}</b>
                <span className="pd-m">
                  <span className="imp-et">{nomeDaCategoria(p.categoria)}</span>
                  {p.critica && <span className="imp-tag bad">Crítica</span>}
                  {p.pos_inauguracao && <span className="imp-tag info">Pós-inauguração</span>}
                  {p.prazo ? (
                    <span
                      className={`imp-dt ${isPrazoVencido(p.prazo) ? 'late' : ''}`}
                    >
                      <Icone name="calendar" />
                      {isPrazoVencido(p.prazo) ? 'Vencida · ' : ''}
                      {formatarData(p.prazo)}
                    </span>
                  ) : (
                    <span className="cap3">sem prazo</span>
                  )}
                </span>
              </span>
              {podeEditar && (
                <button
                  type="button"
                  className="fx-tool"
                  data-pd="del"
                  data-id={p.id}
                  onClick={() => onExcluir?.(p)}
                  aria-label={`Excluir pendência ${p.titulo}`}
                >
                  <Icone name="trash" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {podeEditar && (
        <form className="pd-form" data-pd-form="nova" noValidate onSubmit={aoEnviarFormulario}>
          <div className="pd-f1">
            <label className="ia-lbl" htmlFor="pd-t">
              Nova pendência
            </label>
            <input
              id="pd-t"
              className="ia-in"
              maxLength={160}
              placeholder="Ex.: Enviar alvará de funcionamento"
              autoComplete="off"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
            />
          </div>
          <div>
            <label className="ia-lbl" htmlFor="pd-c">
              Categoria
            </label>
            <select
              id="pd-c"
              className="sel4"
              value={formData.categoria}
              onChange={(e) => setFormData({ ...formData, categoria: e.target.value as CategoriaPendencia })}
            >
              {CATEGORIAS_PENDENCIA.map(([k, n]) => (
                <option key={k} value={k}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="ia-lbl" htmlFor="pd-p">
              Prazo
            </label>
            <input
              id="pd-p"
              className="ia-in"
              type="date"
              value={formData.prazo}
              onChange={(e) => setFormData({ ...formData, prazo: e.target.value })}
            />
          </div>
          <label className="gv-ok">
            <input
              type="checkbox"
              id="pd-k"
              checked={formData.critica}
              onChange={(e) => setFormData({ ...formData, critica: e.target.checked })}
            />
            Crítica
          </label>
          <label className="gv-ok">
            <input
              type="checkbox"
              id="pd-o"
              checked={formData.pos_inauguracao}
              onChange={(e) => setFormData({ ...formData, pos_inauguracao: e.target.checked })}
            />
            Pós-inauguração
          </label>
          <button type="submit" className="btn3 pri sm">
            <Icone name="plus" />
            Adicionar
          </button>
        </form>
      )}
    </section>
  );
}

/**
 * Utilitários internos
 */

function nomeDaCategoria(categoria: CategoriaPendencia): string {
  const nomes: Record<CategoriaPendencia, string> = {
    documentacao: 'Documentação',
    montadora: 'Montadora',
    obras: 'Obras',
    equipamentos: 'Equipamentos',
    licencas: 'Licenças',
    outros: 'Outros',
  };
  return nomes[categoria] || categoria;
}

function isPrazoVencido(prazo?: string | null): boolean {
  if (!prazo) return false;
  const hoje = new Date().toISOString().split('T')[0] || '';
  return prazo < hoje;
}

export default PainelPendencias;
