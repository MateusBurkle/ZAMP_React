/**
 * Componente ListaLojas: Tabela de implantações com 11 colunas e filtros
 *
 * Funcionalidade:
 * - Filtros: cliente, marca, etapa, risco, montadora, situação, busca
 * - Ordenação por nome ou atenção
 * - Agrupamento por marca (checkbox)
 * - Clique em loja a seleciona
 * - Exibe contagem de pendências por loja
 */

import { useMemo, useCallback, type Ref } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';
import { ETAPAS_IMPLANTACAO, RISCOS_IMPLANTACAO } from '../../tipos/loja.ts';
import {
  aplicarTodosFiltros,
  agruparPorMarca,
  extrairValoresUnicos,
  formatarData,
  type FiltrosImplantacoes,
} from './implantacoes-utilitarios.ts';
import './lista-lojas.css';

interface ListaLojasProps {
  lojas: Loja[];
  pendencias: PendenciaImplantacao[];
  filtros: FiltrosImplantacoes;
  onFiltrosChange: (filtros: FiltrosImplantacoes) => void;
  lojaSelecionada?: string | null;
  onSelecionar: (lojaId: string | null) => void;
  /** Abre o painel de pendências da loja (seleciona, rola e foca o painel). */
  onEditarPendencias?: (lojaId: string) => void;
  /** Ref do título, para a tela levar o foco até a lista (ex.: clique no mapa). */
  tituloRef?: Ref<HTMLHeadingElement>;
}

export function ListaLojas({
  lojas,
  pendencias,
  filtros,
  onFiltrosChange,
  lojaSelecionada,
  onSelecionar,
  onEditarPendencias,
  tituloRef,
}: ListaLojasProps) {
  // Apenas lojas com etapa
  const lojasComEtapa = useMemo(() => lojas.filter((l) => l.etapa), [lojas]);

  // Aplica filtros
  const lojasFiltradas = useMemo(
    () => aplicarTodosFiltros(lojasComEtapa, filtros),
    [lojasComEtapa, filtros],
  );

  // Conta pendências por loja
  const contarPendencias = useCallback(
    (lojaId: string) => {
      return pendencias.filter((p) => p.loja_id === lojaId && !p.concluida).length;
    },
    [pendencias],
  );

  // Extrai valores únicos para selects
  const clientesUnicos = useMemo(
    () => extrairValoresUnicos(lojasComEtapa, 'cliente'),
    [lojasComEtapa],
  );
  const marcasUnicas = useMemo(() => extrairValoresUnicos(lojasComEtapa, 'marca'), [lojasComEtapa]);
  const montadorasUnicas = useMemo(
    () => extrairValoresUnicos(lojasComEtapa, 'montadora'),
    [lojasComEtapa],
  );

  // Agrupa por marca se checkbox ativo
  const lojasAgrupadas: Map<string, Loja[]> | null = useMemo(() => {
    if (!filtros.agrupamento) return null;
    return agruparPorMarca(lojasFiltradas);
  }, [lojasFiltradas, filtros.agrupamento]);

  const aoAlterarFiltro = (campo: keyof FiltrosImplantacoes, valor: string) => {
    onFiltrosChange({ ...filtros, [campo]: valor });
  };

  const aoAlterarAgrupamento = (ativo: boolean) => {
    onFiltrosChange({ ...filtros, agrupamento: ativo });
  };

  const aoAlterarBusca = (termo: string) => {
    onFiltrosChange({ ...filtros, busca: termo });
  };

  if (lojasFiltradas.length === 0 && lojasComEtapa.length === 0) {
    return (
      <section className="lista-lojas">
        <h2 ref={tituloRef} tabIndex={-1}>
          <Icone name="list" /> Lista de implantações
        </h2>
        <div className="lista-lojas__vazio">
          <p>Nenhuma loja em implantação.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="lista-lojas">
      <div className="lista-lojas__header">
        <h2 ref={tituloRef} tabIndex={-1}>
          <Icone name="list" /> Lista de implantações
          <span className="lista-lojas__contagem">
            ({lojasFiltradas.length}
            {lojasFiltradas.length !== lojasComEtapa.length && ` de ${lojasComEtapa.length}`})
          </span>
        </h2>
      </div>

      {/* Filtros */}
      <div className="lista-lojas__filtros">
        <div className="lista-lojas__filtro-grupo">
          <label htmlFor="lista-cliente" className="lista-lojas__label">
            Cliente
          </label>
          <select
            id="lista-cliente"
            className="lista-lojas__select"
            value={filtros.cliente}
            onChange={(e) => aoAlterarFiltro('cliente', e.target.value)}
          >
            <option value="">Todos</option>
            {clientesUnicos.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="lista-lojas__filtro-grupo">
          <label htmlFor="lista-marca" className="lista-lojas__label">
            Marca
          </label>
          <select
            id="lista-marca"
            className="lista-lojas__select"
            value={filtros.marca}
            onChange={(e) => aoAlterarFiltro('marca', e.target.value)}
          >
            <option value="">Todas</option>
            {marcasUnicas.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="lista-lojas__filtro-grupo">
          <label htmlFor="lista-etapa" className="lista-lojas__label">
            Etapa
          </label>
          <select
            id="lista-etapa"
            className="lista-lojas__select"
            value={filtros.etapa}
            onChange={(e) => aoAlterarFiltro('etapa', e.target.value)}
          >
            <option value="">Todas</option>
            {ETAPAS_IMPLANTACAO.map(([chave, label]) => (
              <option key={chave} value={chave}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="lista-lojas__filtro-grupo">
          <label htmlFor="lista-risco" className="lista-lojas__label">
            Risco
          </label>
          <select
            id="lista-risco"
            className="lista-lojas__select"
            value={filtros.risco}
            onChange={(e) => aoAlterarFiltro('risco', e.target.value)}
          >
            <option value="">Todos</option>
            {RISCOS_IMPLANTACAO.map(([chave, label]) => (
              <option key={chave} value={chave}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="lista-lojas__filtro-grupo">
          <label htmlFor="lista-montadora" className="lista-lojas__label">
            Montadora
          </label>
          <select
            id="lista-montadora"
            className="lista-lojas__select"
            value={filtros.montadora}
            onChange={(e) => aoAlterarFiltro('montadora', e.target.value)}
          >
            <option value="">Todas</option>
            {montadorasUnicas.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="lista-lojas__filtro-grupo">
          <label htmlFor="lista-situacao" className="lista-lojas__label">
            Situação
          </label>
          <select
            id="lista-situacao"
            className="lista-lojas__select"
            value={filtros.situacao}
            onChange={(e) => aoAlterarFiltro('situacao', e.target.value)}
          >
            <option value="">Não concluídas</option>
          </select>
        </div>

        <div className="lista-lojas__filtro-grupo">
          <label htmlFor="lista-busca" className="lista-lojas__label">
            Buscar
          </label>
          <input
            id="lista-busca"
            type="search"
            className="lista-lojas__input"
            placeholder="Buscar implantação…"
            value={filtros.busca}
            onChange={(e) => aoAlterarBusca(e.target.value)}
          />
        </div>

        <div className="lista-lojas__checkbox-grupo">
          <label className="lista-lojas__checkbox-label">
            <input
              type="checkbox"
              className="lista-lojas__checkbox"
              checked={filtros.agrupamento}
              onChange={(e) => aoAlterarAgrupamento(e.target.checked)}
            />
            Agrupar por marca
          </label>
        </div>
      </div>

      {/* Tabela */}
      {lojasFiltradas.length > 0 ? (
        <div className="lista-lojas__wrapper">
          <table className="lista-lojas__tabela">
            <thead>
              <tr>
                <th aria-label="Selecionar" />
                <th>Loja</th>
                <th>Cliente</th>
                <th>Marca</th>
                <th>Cidade/UF</th>
                <th>Etapa</th>
                <th>Inauguração</th>
                <th>Risco</th>
                <th>Montadora</th>
                <th>Situação</th>
                <th>Pend.</th>
                <th aria-label="Editar" />
              </tr>
            </thead>
            <tbody>
              {lojasAgrupadas
                ? // Renderiza com agrupamento
                  Array.from(lojasAgrupadas.entries())
                    .map(([marca, lojasGrupo]) => [
                      <tr key={`marca-${marca}`} className="lista-lojas__agrupador">
                        <td colSpan={12}>
                          <strong>{marca}</strong>
                          <span className="lista-lojas__contagem-grupo">
                            · {lojasGrupo.length} loja{lojasGrupo.length === 1 ? '' : 's'}
                          </span>
                        </td>
                      </tr>,
                      ...lojasGrupo.map((loja) => (
                        <tr key={loja.id} className={lojaSelecionada === loja.id ? 'ativo' : ''}>
                          <td>
                            <button
                              type="button"
                              className="lista-lojas__radio"
                              onClick={() => onSelecionar(loja.id)}
                              aria-label={`Selecionar ${loja.nome}`}
                              aria-pressed={lojaSelecionada === loja.id}
                            />
                          </td>
                          <td className="lista-lojas__nome">
                            <div className="lista-lojas__nome-container">
                              <button
                                type="button"
                                className="lista-lojas__btn-loja"
                                onClick={() => onSelecionar(loja.id)}
                              >
                                {loja.nome}
                              </button>
                              {loja.escalada && (
                                <span className="lista-lojas__selo-escalada">Escalada</span>
                              )}
                            </div>
                          </td>
                          <td>{loja.cliente || '—'}</td>
                          <td>{loja.marca || '—'}</td>
                          <td>{[loja.cidade, loja.uf].filter(Boolean).join('/')}</td>
                          <td>
                            {loja.etapa ? (
                              <span
                                className={`lista-lojas__selo-etapa lista-lojas__selo-etapa--${loja.etapa}`}
                              >
                                {ETAPAS_IMPLANTACAO.find((e) => e[0] === loja.etapa)?.[1] ||
                                  loja.etapa}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>
                            {loja.inauguracao ? (
                              <span className="lista-lojas__data-inauguracao">
                                <Icone name="calendar" />
                                {formatarData(loja.inauguracao)}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>
                            {loja.risco ? (
                              <span
                                className={`lista-lojas__selo-risco lista-lojas__selo-risco--${loja.risco}`}
                              >
                                {RISCOS_IMPLANTACAO.find((r) => r[0] === loja.risco)?.[1] ||
                                  loja.risco}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>{loja.montadora || '—'}</td>
                          <td>
                            {loja.situacao_impl ? (
                              <span
                                className={`lista-lojas__selo-situacao lista-lojas__selo-situacao--${loja.situacao_impl}`}
                              >
                                {loja.situacao_impl}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="lista-lojas__pendencias">{contarPendencias(loja.id)}</td>
                          <td className="lista-lojas__editar">
                            <button
                              type="button"
                              className="lista-lojas__btn-editar"
                              onClick={() => (onEditarPendencias ?? onSelecionar)(loja.id)}
                              aria-label={`Editar pendências de ${loja.nome}`}
                              title="Editar pendências"
                            >
                              <Icone name="edit" />
                            </button>
                          </td>
                        </tr>
                      )),
                    ])
                    .flat()
                : // Renderiza sem agrupamento
                  lojasFiltradas.map((loja) => (
                    <tr key={loja.id} className={lojaSelecionada === loja.id ? 'ativo' : ''}>
                      <td>
                        <button
                          type="button"
                          className="lista-lojas__radio"
                          onClick={() => onSelecionar(loja.id)}
                          aria-label={`Selecionar ${loja.nome}`}
                          aria-pressed={lojaSelecionada === loja.id}
                        />
                      </td>
                      <td className="lista-lojas__nome">
                        <div className="lista-lojas__nome-container">
                          <button
                            type="button"
                            className="lista-lojas__btn-loja"
                            onClick={() => onSelecionar(loja.id)}
                          >
                            {loja.nome}
                          </button>
                          {loja.escalada && (
                            <span className="lista-lojas__selo-escalada">Escalada</span>
                          )}
                        </div>
                      </td>
                      <td>{loja.cliente || '—'}</td>
                      <td>{loja.marca || '—'}</td>
                      <td>{[loja.cidade, loja.uf].filter(Boolean).join('/')}</td>
                      <td>
                        {loja.etapa ? (
                          <span
                            className={`lista-lojas__selo-etapa lista-lojas__selo-etapa--${loja.etapa}`}
                          >
                            {ETAPAS_IMPLANTACAO.find((e) => e[0] === loja.etapa)?.[1] || loja.etapa}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        {loja.inauguracao ? (
                          <span className="lista-lojas__data-inauguracao">
                            <Icone name="calendar" />
                            {formatarData(loja.inauguracao)}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        {loja.risco ? (
                          <span
                            className={`lista-lojas__selo-risco lista-lojas__selo-risco--${loja.risco}`}
                          >
                            {RISCOS_IMPLANTACAO.find((r) => r[0] === loja.risco)?.[1] || loja.risco}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>{loja.montadora || '—'}</td>
                      <td>
                        {loja.situacao_impl ? (
                          <span
                            className={`lista-lojas__selo-situacao lista-lojas__selo-situacao--${loja.situacao_impl}`}
                          >
                            {loja.situacao_impl}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="lista-lojas__pendencias">{contarPendencias(loja.id)}</td>
                      <td className="lista-lojas__editar">
                        <button
                          type="button"
                          className="lista-lojas__btn-editar"
                          onClick={() => (onEditarPendencias ?? onSelecionar)(loja.id)}
                          aria-label={`Editar pendências de ${loja.nome}`}
                          title="Editar pendências"
                        >
                          <Icone name="edit" />
                        </button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="lista-lojas__vazio">Nenhuma implantação neste filtro.</p>
      )}

      <p className="lista-lojas__rodape">
        Selecione uma loja na lista (círculo à esquerda) para ver o estado no mapa e cadastrar as
        pendências dela.
      </p>
    </section>
  );
}
