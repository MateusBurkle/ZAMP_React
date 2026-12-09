/** Esqueleto da tela Regras de prazo enquanto os dados carregam (KPIs, cartões e tabela). */

const barra = (classe: string) => <span className={`ficha-esq ${classe}`} />;

export function EsqueletoRegras() {
  return (
    <div className="ficha-esqueleto" aria-hidden="true">
      <div className="ficha-kpis ck-kpis">
        {[1, 2, 3, 4].map((n) => (
          <section key={n} className="ficha-cartao">
            {barra('ficha-esq--rotulo')}
            {barra('ficha-esq--valor')}
            {barra('ficha-esq--linha')}
          </section>
        ))}
      </div>
      <div className="rp-especiais">
        {[1, 2].map((n) => (
          <section key={n} className="ficha-cartao">
            {barra('ficha-esq--titulo')}
            {barra('ficha-esq--linha')}
            {barra('ficha-esq--valor')}
            {barra('ficha-esq--botao')}
          </section>
        ))}
      </div>
      <section className="ficha-cartao">
        {barra('ficha-esq--titulo')}
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <span key={n}>{barra('ficha-esq--linha')}</span>
        ))}
      </section>
    </div>
  );
}

export default EsqueletoRegras;
