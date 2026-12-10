/** Esqueleto resumido da entrega enquanto a loja carrega. */

import Icone from '../../componentes/Icone.tsx';

const barra = (classe: string) => <span className={`ficha-esq ${classe}`} />;

export function EsqueletoEntrega() {
  return (
    <div className="ficha-esqueleto" aria-hidden="true">
      <div className="ficha-kpis ent-kpis">
        {(
          [
            ['link', 'Evidências', 'azul'],
            ['users', 'Parceiros', 'roxo'],
            ['clock', 'Pendências', 'ambar'],
            ['shield-check', 'Validação', 'verde'],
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
          <span className="ficha-icone ficha-tom--azul">
            <Icone name="link" tamanho={20} />
          </span>
          <h2 className="ficha-h2">Evidências</h2>
        </div>
        {[1, 2, 3].map((n) => (
          <span key={n}>{barra('ficha-esq--bloco')}</span>
        ))}
      </section>
    </div>
  );
}

export default EsqueletoEntrega;
