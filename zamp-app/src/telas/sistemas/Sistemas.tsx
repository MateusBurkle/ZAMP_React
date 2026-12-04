/**
 * Tela Sistemas: Lista de sistemas com detalhes
 *
 * Layout grid 2 colunas:
 * - Esquerda (60%): Tabela + Filtros
 * - Direita (40%): Painel de detalhes
 *
 * Funcionalidades:
 * - Busca em tempo real (nome, propósito, host, notas)
 * - Filtro por procedimentos
 * - Seleção clicável de linha
 * - Paginação 8 itens/página
 * - Painel com 8 seções de detalhes
 */

import { useEffect, useState } from 'react';
import { listarSistemasEnriquecidos, buscarSistemasPorNome, filtrarSistemasPorProcedimentos } from '../../servicos/sistemas-servico.ts';
import type { SistemaEnriquecido } from '../../servicos/sistemas-servico.ts';
import Icone from '../../componentes/Icone.tsx';
import './sistemas.css';

type EstadoCarga = 'carregando' | 'sucesso' | 'erro';

interface Carga {
  estado: EstadoCarga;
  erro?: string;
}

const ITENS_POR_PAGINA = 8;

function Sistemas() {
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [sistemas, setSistemas] = useState<SistemaEnriquecido[]>([]);
  const [filtrados, setFiltrados] = useState<SistemaEnriquecido[]>([]);
  const [busca, setBusca] = useState('');
  const [filtroProcedimentos, setFiltroProcedimentos] = useState<'todos' | 'com' | 'sem'>('todos');
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [sistemaSelecionadoId, setSistemaSelecionadoId] = useState<string | null>(null);

  // Carrega sistemas ao montar o componente
  useEffect(() => {
    const carregar = async () => {
      try {
        setCarga({ estado: 'carregando' });
        const sistemasCarregados = await listarSistemasEnriquecidos();
        setSistemas(sistemasCarregados);
        setFiltrados(sistemasCarregados);
        if (sistemasCarregados.length > 0 && sistemasCarregados[0]) {
          setSistemaSelecionadoId(sistemasCarregados[0].id);
        }
        setCarga({ estado: 'sucesso' });
      } catch (err) {
        const mensagem = err instanceof Error ? err.message : String(err);
        setCarga({ estado: 'erro', erro: mensagem });
      }
    };

    carregar();
  }, []);

  // Atualiza filtrados quando busca ou filtro muda
  useEffect(() => {
    const aplicarFiltros = async () => {
      let resultado = [...sistemas];

      // Aplica filtro de procedimentos
      if (filtroProcedimentos !== 'todos') {
        const procFiltrados = await filtrarSistemasPorProcedimentos(
          filtroProcedimentos as 'com' | 'sem'
        );
        const ids = new Set(procFiltrados.map((s) => s.id));
        resultado = resultado.filter((s) => ids.has(s.id));
      }

      // Aplica busca
      if (busca.trim()) {
        const buscaFiltrados = await buscarSistemasPorNome(busca);
        const ids = new Set(buscaFiltrados.map((s) => s.id));
        resultado = resultado.filter((s) => ids.has(s.id));
      }

      setFiltrados(resultado);
      setPaginaAtual(1); // Reseta paginação
    };

    aplicarFiltros();
  }, [busca, filtroProcedimentos, sistemas]);

  // Calcula índices de paginação
  const totalPaginas = Math.ceil(filtrados.length / ITENS_POR_PAGINA);
  const indiceInicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
  const indiceFim = indiceInicio + ITENS_POR_PAGINA;
  const sistemasPaginados = filtrados.slice(indiceInicio, indiceFim);

  // Obtém sistema selecionado
  const sistemaSelecionado = sistemas.find((s) => s.id === sistemaSelecionadoId);

  // Calcula KPIs
  const totalSistemas = sistemas.length;
  const comProcedimentos = sistemas.filter((s) => s.totalProcedimentos > 0).length;
  const totalGravacoes = 0; // Será calculado quando houver dados de gravações
  const validados = sistemas.filter((s) => {
    const val = s.validacao;
    return val.CONFIRMADO > 0 && val.INFERIDO === 0 && val.PENDENTE === 0;
  }).length;

  if (carga.estado === 'carregando') {
    return <div className="sx">Carregando sistemas...</div>;
  }

  if (carga.estado === 'erro') {
    return (
      <div className="sx">
        <div className="empty-state">
          <p className="font-medium">Erro ao carregar sistemas</p>
          <p className="text-sm text-muted-foreground">{carga.erro}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sx">
      {/* Cabeçalho */}
      <div className="sx-header">
        <div>
          <div className="lbl3">Ecossistema</div>
          <h1>Sistemas</h1>
          <p>Visão geral dos sistemas e do quanto já se sabe de cada um. Clique em um sistema para ver os fluxogramas.</p>
        </div>
        <div className="sx-header-btn">
          <button type="button" className="btn3 pri big">
            <Icone name="plus" />
            Novo sistema
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="sx-kpis">
        <div className="sx-kpi">
          <span className="sx-ki v">
            <Icone name="project" />
          </span>
          <div className="sx-kt">
            <small>Total de sistemas</small>
            <b>{totalSistemas}</b>
            <em>aparecem nas gravações</em>
          </div>
        </div>
        <div className="sx-kpi">
          <span className="sx-ki b">
            <Icone name="list" />
          </span>
          <div className="sx-kt">
            <small>Com procedimentos</small>
            <b>{comProcedimentos}</b>
            <em>{totalSistemas - comProcedimentos} sem tutorial</em>
          </div>
        </div>
        <div className="sx-kpi">
          <span className="sx-ki g">
            <Icone name="play" />
          </span>
          <div className="sx-kt">
            <small>Com gravações</small>
            <b>{totalGravacoes}</b>
            <em>como fonte</em>
          </div>
        </div>
        <div className="sx-kpi">
          <span className="sx-ki m">
            <Icone name="check" />
          </span>
          <div className="sx-kt">
            <small>Validados</small>
            <b>{validados}</b>
            <em>todos os passos confirmados</em>
          </div>
        </div>
      </div>

      {/* Grid principal: Tabela esquerda + Detalhes direita */}
      <div className="sx-grid">
        {/* Coluna esquerda: Filtros e tabela */}
        <div className="sx-list">
          {/* Filtros */}
          <div className="sx-filtros">
            <div className="sx-busca">
              <label className="label" htmlFor="sx-busca">Buscar</label>
              <div className="relative">
                <svg
                  className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  id="sx-busca"
                  type="search"
                  className="field"
                  style={{ paddingLeft: '2.25rem' }}
                  placeholder="Buscar sistema, sigla ou descrição…"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                />
              </div>
            </div>

            <div className="sx-filtro">
              <label className="label" htmlFor="sx-procs">Procedimentos</label>
              <select
                id="sx-procs"
                className="field"
                value={filtroProcedimentos}
                onChange={(e) => setFiltroProcedimentos(e.target.value as 'todos' | 'com' | 'sem')}
              >
                <option value="todos">Todos</option>
                <option value="com">Com procedimentos</option>
                <option value="sem">Sem procedimentos</option>
              </select>
            </div>
          </div>

          {/* Tabela */}
          {filtrados.length > 0 ? (
            <>
              <div className="sxt-wrapper">
                <table className="sxt">
                  <thead>
                    <tr>
                      <th className="sxt-col-sistema">Sistema</th>
                      <th className="sxt-col-procs">Procedimentos</th>
                      <th className="sxt-col-grav">Gravações</th>
                      <th className="sxt-col-val">Validação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sistemasPaginados.map((sys) => (
                      <tr
                        key={sys.id}
                        className={`sxr ${sistemaSelecionadoId === sys.id ? 'on' : ''}`}
                        onClick={() => setSistemaSelecionadoId(sys.id)}
                        role="row"
                        aria-current={sistemaSelecionadoId === sys.id ? 'true' : 'false'}
                      >
                        <td className="sxt-col-sistema">
                          <div className="sy-cell">
                            <div className={`av4 sc${rdCor(sys.id)}`} title={sys.name}>
                              {ini(sys.name)}
                            </div>
                            <div className="sy-info">
                              <div className="sy-h">{sys.name}</div>
                              <div className="sy-d">{truncarTexto(sys.purpose, 48)}</div>
                            </div>
                          </div>
                        </td>
                        <td className="sxt-col-procs sxr-n">
                          <b>{sys.totalProcedimentos}</b>
                        </td>
                        <td className="sxt-col-grav sxr-n">
                          <b>{sys.totalGravacoes}</b>
                        </td>
                        <td className="sxt-col-val">
                          <StackBar validacao={sys.validacao} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Paginação */}
              {totalPaginas > 1 && (
                <div className="sx-paginacao">
                  <button
                    onClick={() => setPaginaAtual(Math.max(1, paginaAtual - 1))}
                    disabled={paginaAtual === 1}
                    className="pg-btn"
                  >
                    ← Anterior
                  </button>

                  <div className="pg-numeros">
                    {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
                      <button
                        key={num}
                        onClick={() => setPaginaAtual(num)}
                        className={`pg-numero ${paginaAtual === num ? 'on' : ''}`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setPaginaAtual(Math.min(totalPaginas, paginaAtual + 1))}
                    disabled={paginaAtual === totalPaginas}
                    className="pg-btn"
                  >
                    Próxima →
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <p className="font-medium">Nenhum sistema encontrado</p>
              <p className="text-sm text-muted-foreground">
                Ajuste os filtros e tente novamente.
              </p>
            </div>
          )}
        </div>

        {/* Coluna direita: Painel de detalhes */}
        <div className="sx-d">
          {sistemaSelecionado ? (
            <PainelDetalhes sistema={sistemaSelecionado} />
          ) : (
            <div className="empty-state">
              <p className="font-medium">Nenhum sistema selecionado</p>
              <p className="text-sm text-muted-foreground">
                Clique em um sistema na tabela para ver os detalhes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Painel de detalhes com 8 seções
 */
function PainelDetalhes({ sistema }: { sistema: SistemaEnriquecido }) {
  return (
    <aside className="sx-painel">
      {/* 1. Cabeçalho */}
      <section className="sx-sec">
        <div className="sx-cabecalho">
          <div className={`av4 xl sc${rdCor(sistema.id)}`} title={sistema.name}>
            {ini(sistema.name)}
          </div>
          <div className="sx-titulo">
            <h2>{sistema.name}</h2>
            <span className="mono3">{sistema.host || '—'}</span>
            <span className={`seal seal-${sistema.seal.toLowerCase()}`}>
              {sistema.seal === 'DECLARADO' ? 'Declarado' : 'Validar'}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Chips de contadores */}
      <section className="sx-sec">
        <div className="sx-chips">
          <div className="sx-chip">
            <span className="sx-chip-label">Procedimentos</span>
            <b>{sistema.totalProcedimentos} procedimento{sistema.totalProcedimentos !== 1 ? 's' : ''}</b>
          </div>
          <div className="sx-chip">
            <span className="sx-chip-label">Passos</span>
            <b>
              {Object.values(sistema.validacao).reduce((a, b) => a + b, 0)} passos mapeados
            </b>
          </div>
          <div className="sx-chip">
            <span className="sx-chip-label">Registros</span>
            <b>0 registros</b>
          </div>
          <div className="sx-chip">
            <span className="sx-chip-label">Capturas</span>
            <b>0 capturas</b>
          </div>
        </div>
      </section>

      {/* 3. Propósito */}
      <section className="sx-sec">
        <h3>Propósito</h3>
        <p className="sx-purpose">{sistema.purpose || 'Sem descrição cadastrada.'}</p>
      </section>

      {/* 4. Validação dos passos */}
      <section className="sx-sec">
        <h3>Validação dos passos</h3>
        <div className="sx-validacao">
          <StackBar validacao={sistema.validacao} fullWidth />
          <div className="sx-legenda">
            <span>
              <i className="ok"></i>
              <b>{sistema.validacao.CONFIRMADO}</b> confirmado{sistema.validacao.CONFIRMADO !== 1 ? 's' : ''}
            </span>
            <span>
              <i className="warn"></i>
              <b>{sistema.validacao.INFERIDO}</b> inferido{sistema.validacao.INFERIDO !== 1 ? 's' : ''}
            </span>
            <span>
              <i className="bad"></i>
              <b>{sistema.validacao.PENDENTE}</b> pendente{sistema.validacao.PENDENTE !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </section>

      {/* 5. Fluxos/Processos */}
      <section className="sx-sec">
        <h3>Fluxos/Processos</h3>
        {sistema.procedimentos.length > 0 ? (
          <ul className="sx-procs">
            {sistema.procedimentos.slice(0, 5).map((proc) => (
              <li key={proc.id}>
                <a href={`#/biblioteca/${proc.id}`}>
                  <Icone name="book" className="sx-proc-icon" />
                  <span>{proc.name}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cap3">Nenhum procedimento para este sistema.</p>
        )}
      </section>

      {/* 6. Notas / "Como ele é usado" */}
      <section className="sx-sec">
        <h3>Notas</h3>
        {sistema.notes && sistema.notes.length > 0 ? (
          <ul className="nl4">
            {sistema.notes.map((nota, idx) => (
              <li key={idx}>{nota}</li>
            ))}
          </ul>
        ) : (
          <p className="cap3">Sem notas cadastradas</p>
        )}
      </section>

      {/* 7. Dados que passam */}
      <section className="sx-sec">
        <h3>Dados que passam</h3>
        <p className="cap3">Nenhum dado mapeado</p>
      </section>

      {/* 8. Evidências nas gravações */}
      <section className="sx-sec">
        <h3>Evidências nas gravações</h3>
        <p className="cap3">Nenhuma gravação ligada a este sistema.</p>
      </section>
    </aside>
  );
}

/**
 * Componente StackBar horizontal
 */
function StackBar({ validacao, fullWidth = false }: { validacao: { CONFIRMADO: number; INFERIDO: number; PENDENTE: number }, fullWidth?: boolean }) {
  const total = validacao.CONFIRMADO + validacao.INFERIDO + validacao.PENDENTE || 1;

  return (
    <div className={`stackBar ${fullWidth ? 'fullwidth' : ''}`} role="img" aria-label={`${validacao.CONFIRMADO} confirmados, ${validacao.INFERIDO} inferidos, ${validacao.PENDENTE} pendentes`}>
      {validacao.CONFIRMADO > 0 && (
        <span
          className="ok"
          style={{ flex: validacao.CONFIRMADO }}
          title={`${validacao.CONFIRMADO} confirmados (${Math.round((validacao.CONFIRMADO / total) * 100)}%)`}
        />
      )}
      {validacao.INFERIDO > 0 && (
        <span
          className="warn"
          style={{ flex: validacao.INFERIDO }}
          title={`${validacao.INFERIDO} inferidos (${Math.round((validacao.INFERIDO / total) * 100)}%)`}
        />
      )}
      {validacao.PENDENTE > 0 && (
        <span
          className="bad"
          style={{ flex: validacao.PENDENTE }}
          title={`${validacao.PENDENTE} pendentes (${Math.round((validacao.PENDENTE / total) * 100)}%)`}
        />
      )}
    </div>
  );
}

/**
 * Utilitários de formatação
 */
function rdCor(id: string): number {
  let h = 0;
  for (const ch of String(id)) {
    h = (h * 31 + ch.charCodeAt(0)) % 6;
  }
  return h;
}

function ini(s: string): string {
  return String(s)
    .replace(/[^A-Za-zÀ-ú0-9 ]/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

function truncarTexto(s: string, max: number): string {
  if (!s) return '';
  return s.length > max ? s.substring(0, max) + '…' : s;
}

export default Sistemas;
