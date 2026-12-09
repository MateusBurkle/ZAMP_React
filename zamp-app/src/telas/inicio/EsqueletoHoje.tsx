/**
 * Esqueleto do cartão "Hoje e amanhã" enquanto os dados carregam: 5 tiles e duas colunas.
 * Decorativo (aria-hidden); o texto "Carregando" para leitor de tela fica no cartão.
 */

const barra = (classe: string) => <span className={`hoje-esq ${classe}`} />;

export function EsqueletoHoje() {
  return (
    <div className="hoje-esqueleto" aria-hidden="true">
      <div className="hoje-tiles hoje-tiles--5">
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="hoje-tile hoje-tile--esq">
            {barra('hoje-esq--icone')}
            <span className="hoje-esq__coluna">
              {barra('hoje-esq--rotulo')}
              {barra('hoje-esq--valor')}
            </span>
          </div>
        ))}
      </div>
      <div className="hoje-colunas">
        {[1, 2].map((c) => (
          <div key={c} className="hoje-esq__dia">
            {barra('hoje-esq--cab')}
            {[1, 2, 3].map((n) => (
              <div key={n} className="hoje-esq__item">
                {barra('hoje-esq--icone')}
                <span className="hoje-esq__coluna">
                  {barra('hoje-esq--titulo')}
                  {barra('hoje-esq--linha')}
                </span>
                {barra('hoje-esq--selo')}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default EsqueletoHoje;
