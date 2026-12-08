/**
 * Esqueleto da agenda enquanto os dados carregam. Os KPIs têm a mesma altura dos preenchidos
 * (mesmas classes). O texto "Carregando" para leitores de tela fica na tela, não aqui.
 */

import Icone from '../../componentes/Icone.tsx';

const barra = (classe: string) => <span className={`ficha-esq ${classe}`} />;

export function EsqueletoAgenda() {
  return (
    <div className="ficha-esqueleto" aria-hidden="true">
      <div className="ficha-kpis ag-kpis">
        {(
          [
            ['list', 'Total', 'roxo'],
            ['clock', 'A agendar', 'ambar'],
            ['calendar', 'Agendados', 'azul'],
            ['clipboard-check', 'Concluídos', 'verde'],
          ] as const
        ).map(([icone, rotulo, tom]) => (
          <div key={rotulo} className="rd-kpi ficha-kpi">
            <div className="ficha-kpi__topo">
              <span className={`ficha-icone ficha-tom--${tom}`}>
                <Icone name={icone} tamanho={18} />
              </span>
              <small>{rotulo}</small>
            </div>
            {barra('ficha-esq--valor')}
            {barra('ficha-esq--linha')}
          </div>
        ))}
      </div>
      <section className="ficha-cartao ag-controles">
        {barra('ficha-esq--bloco')}
        {barra('ficha-esq--bloco')}
      </section>
      <section className="ficha-cartao">
        <div className="ficha-cartao__cab">
          <span className="ficha-icone ficha-tom--roxo">
            <Icone name="calendar" tamanho={20} />
          </span>
          <h2 className="ficha-h2">Agenda</h2>
        </div>
        {[1, 2, 3, 4].map((n) => (
          <span key={n}>{barra('ficha-esq--bloco')}</span>
        ))}
      </section>
    </div>
  );
}

export default EsqueletoAgenda;
