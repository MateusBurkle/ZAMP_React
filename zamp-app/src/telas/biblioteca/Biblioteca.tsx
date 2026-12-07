/**
 * Tela: Biblioteca de procedimentos
 * Rota: /biblioteca
 * Lista e busca de procedimentos do catálogo e do time
 * Filtro de sistema na URL: /biblioteca?sistema=<id do sistema> (ex.: ?sistema=power-bi)
 * Referência: referencia/telas/biblioteca.js, telas_zamp/03-procedimentos/lista.html
 *
 * Todas as classes (.h4x, .rd-kpi, .pc2-*, .list-bar, .pg2...) vêm de css/style.css,
 * importado por src/estilos/global.css.
 */

import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { CartaoProcedimento } from '../../componentes/CartaoProcedimento.tsx';
import {
  obterProcedimentosDaBiblioteca,
  obterCategorias,
  obterSistemas,
  filtrarProcedimentos,
  ehConfirmadoKpi,
  temPassoPendenteKpi,
  aplicarFiltroEmRevisaoKpi,
  type EstadoValidacao,
} from '../../servicos/procedimentos-servico.ts';
import { obterNomeSistema } from '../../servicos/sistemas-servico.ts';
import {
  alternarFavorito,
  listarFavoritos,
  listarRecentes,
} from '../../servicos/favoritos-servico.ts';
import './biblioteca.css';

type Vista = 'todos' | 'favoritos' | 'recentes';
type Validacao = '' | EstadoValidacao;
type FiltroKpi = '' | 'confirmados' | 'pendentes' | 'revisao';

interface FiltrosAtivos {
  termo: string;
  categoria: string;
  validacao: Validacao;
}

/** Nome do parâmetro de URL do filtro de sistema; o valor é o id do sistema (sistemas.json). */
const PARAM_SISTEMA = 'sistema';

const ITENS_POR_PAGINA = 12;

export default function Biblioteca() {
  const [vista, setVista] = useState<Vista>('todos');
  const [filtros, setFiltros] = useState<FiltrosAtivos>({
    termo: '',
    categoria: '',
    validacao: '',
  });
  // O filtro de sistema vive na URL (?sistema=<id>), para a tela Sistemas abrir a lista já filtrada.
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtroKpi, setFiltroKpi] = useState<FiltroKpi>('');
  const [pagina, setPagina] = useState(1);
  const [favoritos, setFavoritos] = useState<string[]>(listarFavoritos);
  // Recentes só mudam ao abrir um detalhe; lidos ao montar a tela.
  const [recentes] = useState<string[]>(() => listarRecentes().map((r) => r.id));

  // Dados: [...time, ...catálogo] (time primeiro, como o protótipo). Lido ao montar a tela.
  const todosProcedimentos = useMemo(() => obterProcedimentosDaBiblioteca(), []);
  const categorias = useMemo(() => obterCategorias(todosProcedimentos), [todosProcedimentos]);
  const sistemas = useMemo(() => obterSistemas(todosProcedimentos), [todosProcedimentos]);
  const sistemaUrl = searchParams.get(PARAM_SISTEMA) ?? '';
  // Valor desconhecido na URL é ignorado (lista sem filtro de sistema e select em "Todos").
  const sistemaAtivo = sistemas.includes(sistemaUrl) ? sistemaUrl : '';
  const definirSistema = (valor: string) => {
    setSearchParams(
      (atuais) => {
        const proximos = new URLSearchParams(atuais);
        if (valor) proximos.set(PARAM_SISTEMA, valor);
        else proximos.delete(PARAM_SISTEMA);
        return proximos;
      },
      { replace: true },
    );
  };
  const emRevisaoTime = useMemo(
    () => todosProcedimentos.filter((p) => p.time === true && p.status === 'em_revisao'),
    [todosProcedimentos],
  );

  // Calcula procedimentos filtrados
  const procedimentosFiltrados = useMemo(() => {
    // Como no protótipo, as abas filtram a lista inteira (time e catálogo), na ordem dela.
    const ids = vista === 'favoritos' ? favoritos : vista === 'recentes' ? recentes : null;
    const base = filtrarProcedimentos({
      base: todosProcedimentos,
      termo: filtros.termo,
      categoria: filtros.categoria || undefined,
      sistema: sistemaAtivo || undefined,
      validacao: filtros.validacao || undefined,
    }).filter((p) => ids === null || ids.includes(p.id));
    if (filtroKpi === 'revisao') {
      return aplicarFiltroEmRevisaoKpi(base, emRevisaoTime);
    }
    return base.filter((p) =>
      filtroKpi === 'confirmados'
        ? ehConfirmadoKpi(p)
        : filtroKpi === 'pendentes'
          ? temPassoPendenteKpi(p)
          : true,
    );
  }, [
    filtros,
    sistemaAtivo,
    vista,
    favoritos,
    recentes,
    filtroKpi,
    todosProcedimentos,
    emRevisaoTime,
  ]);

  // Paginação
  const totalPaginas = Math.ceil(procedimentosFiltrados.length / ITENS_POR_PAGINA);
  const paginaAtual = Math.min(Math.max(1, pagina), totalPaginas || 1);
  const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
  const fim = inicio + ITENS_POR_PAGINA;
  const procedimentosVistos = procedimentosFiltrados.slice(inicio, fim);

  // Contadores por vista
  const totalTime = todosProcedimentos.filter((p) => p.time === true).length;
  // Regra de referencia/telas/biblioteca.js:120 (status === 'em_revisao' entre os do time).
  const emRevisao = emRevisaoTime.length;
  const totalCatalogo = todosProcedimentos.length - totalTime;
  const idsCatalogo = new Set(todosProcedimentos.map((p) => p.id));
  const totalFavoritos = favoritos.filter((id) => idsCatalogo.has(id)).length;
  const totalRecentes = new Set(recentes.filter((id) => idsCatalogo.has(id))).size;
  const alternarFav = (id: string) => setFavoritos(alternarFavorito(id));
  const confirmados = todosProcedimentos.filter(ehConfirmadoKpi).length;
  const comPendencia = todosProcedimentos.filter(temPassoPendenteKpi).length;
  const alternarKpi = (k: Exclude<FiltroKpi, ''>) => {
    setFiltroKpi((atual) => (atual === k ? '' : k));
    setPagina(1);
  };

  // "Limpar tudo": filtros, KPI, aba e página. O foco permanece no botão; o contador (role="status") anuncia o resultado.
  const mostrarTodos = () => {
    setFiltros({ termo: '', categoria: '', validacao: '' });
    if (sistemaUrl) definirSistema('');
    setFiltroKpi('');
    setVista('todos');
    setPagina(1);
  };

  const handleFiltroMudou = (novosFiltros: Partial<FiltrosAtivos>) => {
    setFiltros((prev) => ({ ...prev, ...novosFiltros }));
    setPagina(1); // Reset paginação ao filtrar
  };

  const intervalo = Math.min(fim, procedimentosFiltrados.length);
  const temFiltro = Boolean(
    filtros.termo || filtros.categoria || sistemaAtivo || filtros.validacao || filtroKpi,
  );
  // Textos do estado vazio, como no protótipo (referencia/telas/biblioteca.js, linha 142).
  const vazio =
    vista === 'favoritos'
      ? {
          titulo: 'Nenhum favorito ainda',
          detalhe: 'Toque na estrela de um procedimento para fixá-lo aqui.',
        }
      : vista === 'recentes'
        ? {
            titulo: 'Nada visto recentemente',
            detalhe: 'Os procedimentos que você abrir aparecem aqui, só neste navegador.',
          }
        : {
            titulo: 'Nenhum procedimento encontrado',
            detalhe: 'Tente outra palavra ou limpe os filtros.',
          };
  const trocarVista = (v: Vista) => {
    setVista(v);
    setPagina(1);
  };

  return (
    <section className="pg3 pg-procedimentos">
      <header className="h4x bib-cab" role="region" aria-label="Cabeçalho de Procedimentos">
        <div>
          <div className="lbl3 bib-cab__rotulo">Catálogo</div>
          <h1>Procedimentos</h1>
          <p>Os criados pelo time e o catálogo vindo das gravações.</p>
        </div>
      </header>

      <div className="rd-kpis">
        <button
          type="button"
          className="rd-kpi rd-kpi-acao"
          aria-label={`Mostrar todos os procedimentos, ${todosProcedimentos.length}`}
          onClick={mostrarTodos}
        >
          <span className="bib-icone-caixa bib-tom--primaria" aria-hidden="true">
            <Icone name="lista-marcadores" tamanho={20} />
          </span>
          <div className="rd-kt">
            <small>Procedimentos</small>
            <b>{todosProcedimentos.length}</b>
            <em>
              {totalCatalogo} do catálogo · {totalTime} do time
            </em>
          </div>
        </button>
        <button
          type="button"
          className="rd-kpi rd-kpi-filtro"
          aria-pressed={filtroKpi === 'confirmados'}
          aria-label={`Filtrar: Confirmados, ${confirmados}`}
          onClick={() => alternarKpi('confirmados')}
        >
          <span className="bib-icone-caixa bib-tom--sucesso" aria-hidden="true">
            <Icone name="check-circle" tamanho={20} />
          </span>
          <div className="rd-kt">
            <small>Confirmados</small>
            <b>{confirmados}</b>
            <em>100% dos passos</em>
          </div>
        </button>
        <button
          type="button"
          className="rd-kpi rd-kpi-filtro"
          aria-pressed={filtroKpi === 'pendentes'}
          aria-label={`Filtrar: Com passos a confirmar, ${comPendencia}`}
          onClick={() => alternarKpi('pendentes')}
        >
          <span className="bib-icone-caixa bib-tom--aviso" aria-hidden="true">
            <Icone name="bandeira" tamanho={20} />
          </span>
          <div className="rd-kt">
            <small>Com passos a confirmar</small>
            <b>{comPendencia}</b>
            <em>ainda há pendências</em>
          </div>
        </button>
        <button
          type="button"
          className="rd-kpi rd-kpi-filtro"
          aria-pressed={filtroKpi === 'revisao'}
          aria-label={`Filtrar: Em revisão, ${emRevisao}`}
          onClick={() => alternarKpi('revisao')}
        >
          <span className="bib-icone-caixa bib-tom--info" aria-hidden="true">
            <Icone name="pencil" tamanho={20} />
          </span>
          <div className="rd-kt">
            <small>Em revisão</small>
            <b>{emRevisao}</b>
            <em>criados pelo time</em>
          </div>
        </button>
      </div>

      <div className="pc2-bar">
        <div className="pc2-tabs" role="tablist" aria-label="Visões">
          <button
            type="button"
            role="tab"
            aria-selected={vista === 'todos'}
            className={`pc2-tab${vista === 'todos' ? ' on' : ''}`}
            onClick={() => trocarVista('todos')}
          >
            <Icone name="layers" tamanho={18} />
            Todos <b>{todosProcedimentos.length}</b>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={vista === 'favoritos'}
            className={`pc2-tab${vista === 'favoritos' ? ' on' : ''}`}
            onClick={() => trocarVista('favoritos')}
          >
            <Icone name="estrela" tamanho={18} />
            Favoritos <b>{totalFavoritos}</b>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={vista === 'recentes'}
            className={`pc2-tab${vista === 'recentes' ? ' on' : ''}`}
            onClick={() => trocarVista('recentes')}
          >
            <Icone name="clock" tamanho={18} />
            Recentes <b>{totalRecentes}</b>
          </button>
        </div>
        <Link className="btn3 pri big" to="/cadastro">
          <Icone name="plus" tamanho={18} />
          Novo procedimento
        </Link>
      </div>

      <form
        className="pc2-filt"
        role="search"
        aria-label="Pesquisar procedimentos"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="pc2-q">
          <label className="label" htmlFor="biblioteca-busca">
            Pesquisar
          </label>
          <div className="relative mt-1">
            <Icone
              name="search"
              tamanho={16}
              className="pointer-events-none absolute top-2.5 left-3 text-muted-foreground"
            />
            <input
              id="biblioteca-busca"
              type="search"
              className="field"
              style={{ paddingLeft: '2.25rem', minWidth: 0 }}
              placeholder="Buscar procedimento, sistema, palavra-chave…"
              value={filtros.termo}
              onChange={(e) => handleFiltroMudou({ termo: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="biblioteca-sistema">
            Sistema
          </label>
          <select
            id="biblioteca-sistema"
            className="field mt-1"
            style={{ minWidth: 0 }}
            value={sistemaAtivo}
            onChange={(e) => {
              definirSistema(e.target.value);
              setPagina(1);
            }}
          >
            <option value="">Todos</option>
            {sistemas.map((sistema) => (
              <option key={sistema} value={sistema}>
                {obterNomeSistema(sistema)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="biblioteca-validacao">
            Validação
          </label>
          <select
            id="biblioteca-validacao"
            className="field mt-1"
            style={{ minWidth: 0 }}
            value={filtros.validacao}
            onChange={(e) => handleFiltroMudou({ validacao: e.target.value as Validacao })}
          >
            <option value="">Todas</option>
            <option value="CONFIRMADO">Confirmado</option>
            <option value="INFERIDO">Inferido</option>
            <option value="PENDENTE">Pendente de validação</option>
          </select>
        </div>

        <div>
          <label className="label" htmlFor="biblioteca-categoria">
            Categoria
          </label>
          <select
            id="biblioteca-categoria"
            className="field mt-1"
            style={{ minWidth: 0 }}
            value={filtros.categoria}
            onChange={(e) => handleFiltroMudou({ categoria: e.target.value })}
          >
            <option value="">Todos</option>
            {categorias.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>
        </div>

        {temFiltro && (
          <button
            type="button"
            className="btn3"
            onClick={() => {
              setFiltros({ termo: '', categoria: '', validacao: '' });
              if (sistemaUrl) definirSistema('');
              setFiltroKpi('');
              setPagina(1);
            }}
          >
            Limpar filtros
          </button>
        )}
      </form>

      <div className="list-bar">
        <p className="text-sm text-muted-foreground" role="status">
          {procedimentosFiltrados.length} procedimento
          {procedimentosFiltrados.length !== 1 ? 's' : ''}
          {procedimentosFiltrados.length > 0 ? ` · mostrando ${inicio + 1} a ${intervalo}` : ''}
        </p>
      </div>

      {procedimentosVistos.length === 0 ? (
        <div className="empty-state" role="status">
          <p className="font-medium">{vazio.titulo}</p>
          <p className="text-sm text-muted-foreground">{vazio.detalhe}</p>
        </div>
      ) : (
        <ul className="pc2-grid">
          {procedimentosVistos.map((proc) => (
            <CartaoProcedimento
              key={proc.id}
              procedimento={proc}
              favorito={favoritos.includes(proc.id)}
              aoAlternarFavorito={alternarFav}
            />
          ))}
        </ul>
      )}

      {totalPaginas > 1 && (
        <nav className="pg2" aria-label="Páginas">
          {paginaAtual === 1 ? (
            <span className="pg2-b dis ant">
              <Icone name="chevron-left" tamanho={16} />
              Anterior
            </span>
          ) : (
            <button type="button" className="pg2-b ant" onClick={() => setPagina(paginaAtual - 1)}>
              <Icone name="chevron-left" tamanho={16} />
              Anterior
            </button>
          )}
          {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              className={`pg2-b${n === paginaAtual ? ' on' : ''}`}
              aria-current={n === paginaAtual ? 'page' : undefined}
              onClick={() => setPagina(n)}
            >
              {n}
            </button>
          ))}
          {paginaAtual === totalPaginas ? (
            <span className="pg2-b dis prox">
              Próxima
              <Icone name="chevron-right" tamanho={16} />
            </span>
          ) : (
            <button type="button" className="pg2-b prox" onClick={() => setPagina(paginaAtual + 1)}>
              Próxima
              <Icone name="chevron-right" tamanho={16} />
            </button>
          )}
        </nav>
      )}
    </section>
  );
}
