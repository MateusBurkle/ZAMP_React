/**
 * Componente PainelPendencias: Exibe pendências de uma loja
 *
 * Funcionalidade:
 * - Painel sempre presente ao lado das próximas inaugurações; sem loja selecionada mostra
 *   um estado vazio que orienta a escolher uma loja
 * - Formulário inline para adicionar nova pendência (campo, categoria, prazo, Crítica e
 *   Pós-inauguração com caixa de seleção própria)
 * - Lista: caixa para concluir/reabrir, título, selos, prazo (vermelho se vencido)
 * - Botões editar e excluir por pendência
 */

import { useMemo, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Loja, PendenciaImplantacao, CategoriaPendencia } from '../../tipos/loja.ts';
import { CATEGORIAS_PENDENCIA } from '../../tipos/loja.ts';
import { criarPendencia } from '../../servicos/lojas-servico.ts';
import { ETAPAS_IMPLANTACAO } from '../../tipos/loja.ts';
import { formatarData, hojeISOLocal } from './implantacoes-utilitarios.ts';
import './painel-pendencias.css';

interface PainelPendenciasProps {
  /** Loja aberta; sem loja, o painel mostra o estado vazio. */
  loja?: Loja | null;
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
  onEditar,
  onExcluir,
  onConcluir,
  onReabrir,
  onFechar,
  onPendenciaAdicionada,
  painelRef,
}: PainelPendenciasProps) {
  const formVazio = {
    titulo: '',
    categoria: 'documentacao' as CategoriaPendencia,
    prazo: '',
    critica: false,
    pos_inauguracao: false,
  };
  const [formData, setFormData] = useState(formVazio);

  // Ordena pendências: não concluídas primeiro, depois por prazo
  const pendenciasOrdenadas = useMemo(() => {
    return [...pendencias].sort((a, b) => {
      if (a.concluida !== b.concluida) return Number(a.concluida) - Number(b.concluida);
      return String(a.prazo || '9').localeCompare(String(b.prazo || '9'));
    });
  }, [pendencias]);

  const contagemAberta = useMemo(() => pendencias.filter((p) => !p.concluida).length, [pendencias]);

  // Pode editar quando a tela fornece onCriar
  const podeEditar = !!onCriar;

  if (!loja) {
    return (
      <section
        ref={painelRef}
        tabIndex={-1}
        className="impl-cartao impl-pend impl-pend--vazio"
        aria-label="Pendências (nenhuma loja selecionada)"
      >
        <div className="impl-pend__vazio">
          <span className="impl-icone-caixa impl-tom--neutro" aria-hidden="true">
            <Icone name="clipboard-check" tamanho={20} />
          </span>
          <h2 className="impl-h2">Pendências da loja</h2>
          <p className="impl-sub">
            Selecione uma loja nos cartões de atenção, nas próximas inaugurações ou na lista para
            ver e cadastrar as pendências dela.
          </p>
        </div>
      </section>
    );
  }

  const etapa = ETAPAS_IMPLANTACAO.find((e) => e[0] === loja.etapa)?.[1];
  const subtitulo = [
    [loja.cidade, loja.uf].filter(Boolean).join('/'),
    etapa,
    loja.inauguracao ? `inauguração em ${formatarData(loja.inauguracao)}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const hoje = hojeISOLocal();
  const vencida = (p: PendenciaImplantacao) => !p.concluida && !!p.prazo && p.prazo < hoje;

  // Marcar conclui a pendência; desmarcar reabre
  const aoAlterarCheckbox = async (pendenciaId: string, estavaConcluida: boolean) => {
    if (estavaConcluida) await onReabrir?.(pendenciaId);
    else await onConcluir?.(pendenciaId);
  };

  const aoEnviarFormulario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.titulo.trim()) return;

    try {
      await criarPendencia(loja.id, {
        titulo: formData.titulo.trim(),
        categoria: formData.categoria,
        prazo: formData.prazo || null,
        critica: formData.critica,
        pos_inauguracao: formData.pos_inauguracao,
        concluida: false,
      });
      setFormData(formVazio);
      onPendenciaAdicionada?.();
    } catch {
      // Erro ao criar pendência é silencioso; o usuário pode tentar novamente
    }
  };

  return (
    <section
      ref={painelRef}
      tabIndex={-1}
      className="impl-cartao impl-pend impl-pend--aberto"
      aria-label="Pendências da loja"
    >
      <div className="impl-cartao__cab">
        <span className="impl-icone-caixa impl-tom--primaria" aria-hidden="true">
          <Icone name="clipboard-check" tamanho={20} />
        </span>
        <div className="impl-cartao__titulos">
          <h2 className="impl-h2">Pendências · {loja.nome}</h2>
          {subtitulo && <p className="impl-sub">{subtitulo}</p>}
        </div>
        <span className="impl-selo impl-selo--primaria">{contagemAberta} em aberto</span>
        <button
          type="button"
          className="impl-botao-icone"
          onClick={onFechar}
          aria-label="Fechar painel de pendências"
        >
          <Icone name="x" tamanho={20} />
        </button>
      </div>

      {podeEditar && (
        <form className="impl-pend__form" noValidate onSubmit={aoEnviarFormulario}>
          <div className="impl-pend__linha">
            <label className="somente-leitor" htmlFor="pd-t">
              Nova pendência
            </label>
            <input
              id="pd-t"
              className="impl-campo impl-pend__titulo"
              maxLength={160}
              placeholder="Nova pendência"
              autoComplete="off"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
            />
            <button type="submit" className="impl-botao-prim">
              <Icone name="plus" tamanho={18} />
              Adicionar
            </button>
          </div>
          <div className="impl-pend__opcoes">
            <label className="somente-leitor" htmlFor="pd-c">
              Categoria
            </label>
            <select
              id="pd-c"
              className="impl-campo"
              value={formData.categoria}
              onChange={(e) =>
                setFormData({ ...formData, categoria: e.target.value as CategoriaPendencia })
              }
            >
              {CATEGORIAS_PENDENCIA.map(([k, n]) => (
                <option key={k} value={k}>
                  {n}
                </option>
              ))}
            </select>
            <label className="somente-leitor" htmlFor="pd-p">
              Prazo
            </label>
            <input
              id="pd-p"
              className="impl-campo"
              type="date"
              value={formData.prazo}
              onChange={(e) => setFormData({ ...formData, prazo: e.target.value })}
            />
            <label className="impl-check">
              <input
                type="checkbox"
                id="pd-k"
                checked={formData.critica}
                onChange={(e) => setFormData({ ...formData, critica: e.target.checked })}
              />
              <span className="impl-check__caixa" aria-hidden="true">
                <Icone name="check" tamanho={16} />
              </span>
              Crítica
            </label>
            <label className="impl-check">
              <input
                type="checkbox"
                id="pd-o"
                checked={formData.pos_inauguracao}
                onChange={(e) => setFormData({ ...formData, pos_inauguracao: e.target.checked })}
              />
              <span className="impl-check__caixa" aria-hidden="true">
                <Icone name="check" tamanho={16} />
              </span>
              Pós-inaug.
            </label>
          </div>
        </form>
      )}

      {pendenciasOrdenadas.length === 0 ? (
        <p className="impl-vazio">Nenhuma pendência cadastrada para esta loja.</p>
      ) : (
        <ul className="impl-pend__lista">
          {pendenciasOrdenadas.map((p) => (
            <li
              key={p.id}
              className={`impl-pend__item${p.concluida ? ' impl-pend__item--ok' : ''}`}
            >
              <label className="impl-check impl-check--lista">
                <input
                  type="checkbox"
                  data-pd="toggle"
                  data-id={p.id}
                  checked={p.concluida}
                  onChange={(e) => aoAlterarCheckbox(p.id, !e.target.checked)}
                  disabled={!podeEditar}
                  aria-label={`Marcar como concluída: ${p.titulo}`}
                />
                <span className="impl-check__caixa" aria-hidden="true">
                  <Icone name="check" tamanho={16} />
                </span>
              </label>
              <span className="impl-pend__texto">
                <b className="impl-pend__nome">{p.titulo}</b>
                <span className="impl-pend__meta">
                  <span className="impl-selo impl-selo--neutro">
                    {nomeDaCategoria(p.categoria)}
                  </span>
                  {p.critica && <span className="impl-selo impl-selo--perigo">Crítica</span>}
                  {p.pos_inauguracao && (
                    <span className="impl-selo impl-selo--info">Pós-inauguração</span>
                  )}
                  {p.prazo ? (
                    <span
                      className={`impl-pend__prazo${vencida(p) ? ' impl-pend__prazo--vencido' : ''}`}
                    >
                      <Icone name="calendar" tamanho={16} />
                      {vencida(p) ? 'Vencida · ' : ''}
                      {formatarData(p.prazo)}
                    </span>
                  ) : (
                    <span className="impl-pend__prazo">sem prazo</span>
                  )}
                </span>
              </span>
              {podeEditar && (
                <span className="impl-pend__acoes">
                  <button
                    type="button"
                    className="impl-botao-icone impl-botao-icone--pequeno"
                    onClick={() => onEditar?.(p)}
                    aria-label={`Editar pendência ${p.titulo}`}
                  >
                    <Icone name="pencil" tamanho={18} />
                  </button>
                  <button
                    type="button"
                    className="impl-botao-icone impl-botao-icone--pequeno"
                    data-pd="del"
                    data-id={p.id}
                    onClick={() => onExcluir?.(p)}
                    aria-label={`Excluir pendência ${p.titulo}`}
                  >
                    <Icone name="trash" tamanho={18} />
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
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

export default PainelPendencias;
