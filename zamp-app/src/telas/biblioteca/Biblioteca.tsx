/**
 * Tela: Biblioteca de procedimentos
 * Rota: /biblioteca
 * Lista e busca de procedimentos do catálogo e do time
 * Referência: referencia/telas/biblioteca.js, backup/prototipo_v1_funcionando.html
 */

import { useState, useMemo } from 'react';
import { CartaoProcedimento } from '../../componentes/CartaoProcedimento.tsx';
import {
  obterTodosProcedimentos,
  obterCategorias,
  obterSistemas,
  filtrarProcedimentos,
} from '../../servicos/procedimentos-servico.ts';
import './biblioteca.css';

type Vista = 'todos' | 'favoritos' | 'recentes';
type Validacao = '' | 'CONFIRMADO' | 'PENDENTE';

interface FiltrosAtivos {
  termo: string;
  categoria: string;
  sistema: string;
  validacao: Validacao;
}

const ITENS_POR_PAGINA = 20;

export default function Biblioteca() {
  const [vista, setVista] = useState<Vista>('todos');
  const [filtros, setFiltros] = useState<FiltrosAtivos>({
    termo: '',
    categoria: '',
    sistema: '',
    validacao: '',
  });
  const [pagina, setPagina] = useState(1);

  // Dados
  const todosProcedimentos = obterTodosProcedimentos();
  const categorias = obterCategorias();
  const sistemas = obterSistemas();

  // Calcula procedimentos filtrados
  const procedimentosFiltrados = useMemo(() => {
    return filtrarProcedimentos({
      termo: filtros.termo,
      categoria: filtros.categoria || undefined,
      sistema: filtros.sistema || undefined,
      validacao: filtros.validacao ? (filtros.validacao as 'CONFIRMADO' | 'PENDENTE') : undefined,
    });
  }, [filtros]);

  // Paginação
  const totalPaginas = Math.ceil(procedimentosFiltrados.length / ITENS_POR_PAGINA);
  const paginaAtual = Math.min(Math.max(1, pagina), totalPaginas || 1);
  const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
  const fim = inicio + ITENS_POR_PAGINA;
  const procedimentosVistos = procedimentosFiltrados.slice(inicio, fim);

  // Contadores por vista
  const totalCatalogo = todosProcedimentos.length;
  const confirmados = todosProcedimentos.filter(
    (p) => p.steps.length > 0 && p.steps.every((s) => s.validation === 'CONFIRMADO'),
  ).length;
  const comPendencia = todosProcedimentos.filter((p) =>
    p.steps.some((s) => s.validation === 'PENDENTE'),
  ).length;

  const handleFiltroMudou = (novosFiltros: Partial<FiltrosAtivos>) => {
    setFiltros((prev) => ({ ...prev, ...novosFiltros }));
    setPagina(1); // Reset paginação ao filtrar
  };

  return (
    <div className="biblioteca">
      {/* Cabeçalho */}
      <section className="biblioteca__header" aria-labelledby="biblioteca-titulo">
        <div>
          <div className="biblioteca__label">Referência</div>
          <h1 id="biblioteca-titulo" className="biblioteca__titulo">
            Biblioteca de procedimentos
          </h1>
          <p className="biblioteca__descricao">
            Consulte os procedimentos do ZAMP, passo a passo, com as fontes de gravação e validação.
          </p>
        </div>
      </section>

      {/* KPIs */}
      <section className="biblioteca__kpis" aria-label="Resumo de procedimentos">
        <div className="kpi">
          <div className="kpi__valor">{totalCatalogo}</div>
          <div className="kpi__titulo">Procedimentos</div>
          <div className="kpi__descricao">{totalCatalogo} total</div>
        </div>
        <div className="kpi">
          <div className="kpi__valor">{confirmados}</div>
          <div className="kpi__titulo">Confirmados</div>
          <div className="kpi__descricao">100% dos passos validados</div>
        </div>
        <div className="kpi">
          <div className="kpi__valor">{comPendencia}</div>
          <div className="kpi__titulo">Com passos a confirmar</div>
          <div className="kpi__descricao">Ainda há pendências</div>
        </div>
      </section>

      {/* Abas de vista */}
      <div className="biblioteca__abas" role="tablist" aria-label="Visões da biblioteca">
        <button
          role="tab"
          aria-selected={vista === 'todos'}
          className={`biblioteca__aba ${vista === 'todos' ? 'biblioteca__aba--ativo' : ''}`}
          onClick={() => {
            setVista('todos');
            setPagina(1);
          }}
        >
          Todos
          <span className="biblioteca__aba-count">{totalCatalogo}</span>
        </button>
        <button
          role="tab"
          aria-selected={vista === 'favoritos'}
          className={`biblioteca__aba ${vista === 'favoritos' ? 'biblioteca__aba--ativo' : ''}`}
          onClick={() => {
            setVista('favoritos');
            setPagina(1);
          }}
        >
          Favoritos
          <span className="biblioteca__aba-count">0</span>
        </button>
        <button
          role="tab"
          aria-selected={vista === 'recentes'}
          className={`biblioteca__aba ${vista === 'recentes' ? 'biblioteca__aba--ativo' : ''}`}
          onClick={() => {
            setVista('recentes');
            setPagina(1);
          }}
        >
          Recentes
          <span className="biblioteca__aba-count">0</span>
        </button>
      </div>

      {/* Filtros */}
      <form
        className="biblioteca__filtros"
        role="search"
        aria-label="Filtrar procedimentos"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="biblioteca__filtro-grupo">
          <label htmlFor="biblioteca-busca" className="biblioteca__label-filtro">
            Pesquisar
          </label>
          <input
            id="biblioteca-busca"
            type="search"
            placeholder="Buscar procedimento, sistema, palavra-chave…"
            value={filtros.termo}
            onChange={(e) => handleFiltroMudou({ termo: e.target.value })}
            className="biblioteca__input"
            aria-describedby="biblioteca-dicas"
          />
        </div>

        <div className="biblioteca__filtro-grupo">
          <label htmlFor="biblioteca-sistema" className="biblioteca__label-filtro">
            Sistema
          </label>
          <select
            id="biblioteca-sistema"
            value={filtros.sistema}
            onChange={(e) => handleFiltroMudou({ sistema: e.target.value })}
            className="biblioteca__select"
          >
            <option value="">Todos os sistemas</option>
            {sistemas.map((sistema) => (
              <option key={sistema} value={sistema}>
                {sistema}
              </option>
            ))}
          </select>
        </div>

        <div className="biblioteca__filtro-grupo">
          <label htmlFor="biblioteca-categoria" className="biblioteca__label-filtro">
            Categoria
          </label>
          <select
            id="biblioteca-categoria"
            value={filtros.categoria}
            onChange={(e) => handleFiltroMudou({ categoria: e.target.value })}
            className="biblioteca__select"
          >
            <option value="">Todas as categorias</option>
            {categorias.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>
        </div>

        <div className="biblioteca__filtro-grupo">
          <label htmlFor="biblioteca-validacao" className="biblioteca__label-filtro">
            Validação
          </label>
          <select
            id="biblioteca-validacao"
            value={filtros.validacao}
            onChange={(e) => handleFiltroMudou({ validacao: e.target.value as Validacao })}
            className="biblioteca__select"
          >
            <option value="">Qualquer estado</option>
            <option value="CONFIRMADO">Confirmados</option>
            <option value="PENDENTE">Com pendências</option>
          </select>
        </div>

        {(filtros.termo || filtros.categoria || filtros.sistema || filtros.validacao) && (
          <button
            type="button"
            onClick={() => {
              setFiltros({ termo: '', categoria: '', sistema: '', validacao: '' });
              setPagina(1);
            }}
            className="biblioteca__btn-limpar"
            aria-label="Limpar filtros"
          >
            Limpar filtros
          </button>
        )}
      </form>

      {/* Contagem de resultados */}
      <div className="biblioteca__info" role="status">
        <p className="biblioteca__info-texto">
          {procedimentosFiltrados.length} procedimento
          {procedimentosFiltrados.length !== 1 ? 's' : ''}
          {procedimentosFiltrados.length > 0
            ? ` · mostrando ${inicio + 1} a ${Math.min(fim, procedimentosFiltrados.length)}`
            : ''}
        </p>
      </div>

      {/* Lista de procedimentos */}
      {procedimentosVistos.length === 0 ? (
        <div className="biblioteca__vazio" role="status">
          <div className="biblioteca__vazio-titulo">Nenhum procedimento encontrado</div>
          <div className="biblioteca__vazio-desc">
            {filtros.termo
              ? 'Tente outra palavra ou limpe os filtros.'
              : vista === 'favoritos'
                ? 'Toque na estrela de um procedimento para fixá-lo aqui.'
                : vista === 'recentes'
                  ? 'Os procedimentos que você abrir aparecem aqui, só neste navegador.'
                  : 'Nenhum procedimento disponível.'}
          </div>
        </div>
      ) : (
        <ul className="biblioteca__lista" role="list">
          {procedimentosVistos.map((proc) => (
            <CartaoProcedimento key={proc.id} procedimento={proc} destaqueTime={false} />
          ))}
        </ul>
      )}

      {/* Paginação */}
      {totalPaginas > 1 && (
        <nav className="biblioteca__paginacao" aria-label="Paginação">
          <button
            onClick={() => setPagina((p) => Math.max(1, p - 1))}
            disabled={paginaAtual === 1}
            className="biblioteca__btn-paginacao"
            aria-label="Página anterior"
          >
            Anterior
          </button>

          <div className="biblioteca__info-paginacao">
            Página {paginaAtual} de {totalPaginas}
          </div>

          <button
            onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
            disabled={paginaAtual === totalPaginas}
            className="biblioteca__btn-paginacao"
            aria-label="Próxima página"
          >
            Próxima
          </button>
        </nav>
      )}
    </div>
  );
}
