/** Esqueleto resumido do checklist enquanto a loja carrega (sem animação com reduced motion). */

import Icone from '../../componentes/Icone.tsx';

const barra = (classe: string) => <span className={`ficha-esq ${classe}`} />;

export function EsqueletoChecklist() {
  return (
    <div className="ficha-esqueleto" aria-hidden="true">
      <div className="ficha-kpis ck-kpis">
        {(
          [
            ['list', 'Total', 'roxo'],
            ['clipboard-check', 'Concluídos', 'verde'],
            ['clock', 'Em aberto', 'ambar'],
            ['alert', 'Vencidos', 'perigo'],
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
      <section className="ficha-cartao">
        <div className="ficha-cartao__cab">
          <span className="ficha-icone ficha-tom--verde">
            <Icone name="clipboard-check" tamanho={20} />
          </span>
          <h2 className="ficha-h2">Itens do checklist</h2>
        </div>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <span key={n}>{barra('ficha-esq--bloco')}</span>
        ))}
      </section>
    </div>
  );
}

export default EsqueletoChecklist;
