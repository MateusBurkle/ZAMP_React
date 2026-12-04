/**
 * Abas das visões (Quadro, Minhas tarefas, Calendário) e contagem de abertos e atrasados.
 * A visão fica na URL (?vista=quadro|minhas|calendario), como no protótipo.
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { VISTAS, type Vista } from './vistas.ts';

interface AbasDemandasProps {
  vista: Vista;
  abertos: number;
  atrasados: number;
}

function AbasDemandas({ vista, abertos, atrasados }: AbasDemandasProps) {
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
            <Icone name={v.icone} className="i3" />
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
      </div>
    </div>
  );
}

export default AbasDemandas;
