/**
 * Abas das visões (Quadro, Minhas tarefas, Calendário) e contagem de abertos e atrasados.
 * A visão fica na URL (?vista=quadro|minhas|calendario), como no protótipo.
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import type { SituacaoDemanda } from '../../tipos/demanda.ts';
import { SITUACOES } from './demandas-utilitarios.ts';
import { VISTAS, type Vista } from './vistas.ts';

interface AbasDemandasProps {
  vista: Vista;
  abertos: number;
  atrasados: number;
  /** Filtro de situação ligado pelos KPIs. */
  situacao?: SituacaoDemanda;
  onLimparSituacao: () => void;
}

function AbasDemandas({
  vista,
  abertos,
  atrasados,
  situacao,
  onLimparSituacao,
}: AbasDemandasProps) {
  return (
    <div className="dm-bar">
      <div className="sgw" role="tablist" aria-label="Visões">
        {VISTAS.map((v) => (
          <Link
            key={v.chave}
            role="tab"
            aria-selected={vista === v.chave}
            className={`sg4 ${vista === v.chave ? 'on' : ''}`}
            to={{ search: `?vista=${v.chave}` }}
          >
            <Icone name={v.icone} tamanho={16} />
            {v.rotulo}
          </Link>
        ))}
      </div>
      <div className="dm-stat">
        <span>
          <b>{abertos}</b> em aberto
        </span>
        <span className={atrasados ? 'late' : ''}>
          <b>{atrasados}</b> atrasado(s)
        </span>
        {situacao && (
          <button type="button" className="dm-chip-filtro" onClick={onLimparSituacao}>
            Situação: {SITUACOES[situacao].rotulo}
            <Icone name="x" tamanho={16} />
            <span className="sr-only">Remover situação: {SITUACOES[situacao].rotulo}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default AbasDemandas;
