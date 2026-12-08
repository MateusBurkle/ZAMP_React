/**
 * Barra de controles: visão Dia/Semana (segmentado), anterior/Hoje/próximo, período, opção
 * "Exibir sáb. e dom." (só na semana), busca por loja e filtros de fornecedor e montadora.
 */

import { useId } from 'react';
import Icone from '../../componentes/Icone.tsx';
import {
  SEM_MONTADORA,
  rotuloDia,
  rotuloSemana,
  type FiltrosAgenda,
  type Visao,
} from '../../utilitarios/agenda-regras.ts';

interface ControlesAgendaProps {
  visao: Visao;
  /** Data de referência (AAAA-MM-DD): o dia, ou qualquer dia da semana exibida */
  data: string;
  inicioSemana: string;
  fimDeSemana: boolean;
  filtros: FiltrosAgenda;
  fornecedores: readonly string[];
  montadoras: readonly string[];
  onVisao: (visao: Visao) => void;
  onAnterior: () => void;
  onHoje: () => void;
  onProximo: () => void;
  onFimDeSemana: (exibir: boolean) => void;
  onFiltros: (filtros: FiltrosAgenda) => void;
}

export function ControlesAgenda({
  visao,
  data,
  inicioSemana,
  fimDeSemana,
  filtros,
  fornecedores,
  montadoras,
  onVisao,
  onAnterior,
  onHoje,
  onProximo,
  onFimDeSemana,
  onFiltros,
}: ControlesAgendaProps) {
  const base = useId();
  const unidade = visao === 'dia' ? 'dia' : 'semana';
  const periodo = visao === 'dia' ? rotuloDia(data) : rotuloSemana(inicioSemana);
  return (
    <section className="ficha-cartao ag-controles" aria-label="Controles da agenda">
      <div className="ag-controles__linha">
        <div className="ag-segmentado" role="group" aria-label="Visão da agenda">
          {(
            [
              ['dia', 'Dia'],
              ['semana', 'Semana'],
            ] as const
          ).map(([v, rotulo]) => (
            <button
              key={v}
              type="button"
              className="ag-segmentado__opcao"
              aria-pressed={visao === v}
              onClick={() => onVisao(v)}
            >
              {rotulo}
            </button>
          ))}
        </div>
        <div className="ag-navegacao">
          <button
            type="button"
            className="ag-nav-botao"
            aria-label={`Ir para ${unidade === 'dia' ? 'o dia anterior' : 'a semana anterior'}`}
            onClick={onAnterior}
          >
            <Icone name="chevron-left" tamanho={18} />
          </button>
          <button type="button" className="ag-nav-botao ag-nav-hoje" onClick={onHoje}>
            Hoje
          </button>
          <button
            type="button"
            className="ag-nav-botao"
            aria-label={`Ir para ${unidade === 'dia' ? 'o próximo dia' : 'a próxima semana'}`}
            onClick={onProximo}
          >
            <Icone name="chevron-right" tamanho={18} />
          </button>
        </div>
        <p className="ag-periodo" aria-live="polite">
          {periodo}
        </p>
        {visao === 'semana' && (
          <label className="ag-fim-semana">
            <input
              type="checkbox"
              checked={fimDeSemana}
              onChange={(e) => onFimDeSemana(e.target.checked)}
            />
            Exibir sáb. e dom.
          </label>
        )}
      </div>
      <div className="ag-controles__filtros">
        <div className="ag-busca">
          <label htmlFor={`${base}-busca`} className="somente-leitor">
            Buscar por loja (nome ou código)
          </label>
          <span className="ag-busca__icone" aria-hidden="true">
            <Icone name="search" tamanho={18} />
          </span>
          <input
            id={`${base}-busca`}
            type="search"
            className="ficha-controle ag-busca__campo"
            placeholder="Buscar por loja (nome ou código)"
            autoComplete="off"
            value={filtros.busca}
            onChange={(e) => onFiltros({ ...filtros, busca: e.target.value })}
          />
        </div>
        <div className="ag-select">
          <label htmlFor={`${base}-fornecedor`} className="somente-leitor">
            Fornecedor
          </label>
          <select
            id={`${base}-fornecedor`}
            className="ficha-controle"
            value={filtros.fornecedor}
            onChange={(e) => onFiltros({ ...filtros, fornecedor: e.target.value })}
          >
            <option value="">Todos os fornecedores</option>
            {fornecedores.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          <Icone name="chevron-down" tamanho={16} />
        </div>
        <div className="ag-select">
          <label htmlFor={`${base}-montadora`} className="somente-leitor">
            Montadora
          </label>
          <select
            id={`${base}-montadora`}
            className="ficha-controle"
            value={filtros.montadora}
            onChange={(e) => onFiltros({ ...filtros, montadora: e.target.value })}
          >
            <option value="">Todas as montadoras</option>
            {montadoras.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
            <option value={SEM_MONTADORA}>{SEM_MONTADORA}</option>
          </select>
          <Icone name="chevron-down" tamanho={16} />
        </div>
      </div>
    </section>
  );
}

export default ControlesAgenda;
