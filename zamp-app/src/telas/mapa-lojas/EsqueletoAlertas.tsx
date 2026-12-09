/**
 * Carregando os alertas: três cartões (estados, lojas e alertas) com esqueletos no padrão da
 * ficha. Os títulos já aparecem; os textos e as linhas são blocos cinzas.
 */

import Icone from '../../componentes/Icone.tsx';

const LINHAS = [0, 1, 2, 3, 4, 5, 6, 7];

export function EsqueletoAlertas() {
  return (
    <div className="am-grade" aria-busy="true">
      <p className="somente-leitor" role="status">
        Carregando os alertas…
      </p>
      <section className="am-cartao am-cartao--estados" aria-hidden="true">
        <header className="am-cartao__cab">
          <span className="am-icone-caixa">
            <Icone name="map-pin" tamanho={20} />
          </span>
          <div>
            <h2 className="am-cartao__titulo">Estados com alertas</h2>
            <span className="am-esq am-esq--sub" />
          </div>
        </header>
        <span className="am-esq am-esq--mapa" />
        <ul className="am-estados">
          {LINHAS.map((i) => (
            <li key={i} className="am-esq-linha">
              <span className="am-esq am-esq--sigla" />
              <span className="am-esq-linha__textos">
                <span className="am-esq am-esq--curta" />
                <span className="am-esq am-esq--media" />
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="am-cartao am-cartao--lojas" aria-hidden="true">
        <header className="am-cartao__cab">
          <span className="am-icone-caixa">
            <Icone name="store" tamanho={20} />
          </span>
          <div>
            <h2 className="am-cartao__titulo">Lojas do estado</h2>
            <span className="am-esq am-esq--sub" />
          </div>
        </header>
        <div className="am-busca">
          <Icone name="search" tamanho={18} />
          <span>Buscar loja ou cidade</span>
        </div>
        <ul className="am-lojas">
          {LINHAS.slice(0, 5).map((i) => (
            <li key={i} className="am-loja am-loja--esq">
              <span className="am-esq am-esq--curta" />
              <span className="am-esq am-esq--media" />
            </li>
          ))}
        </ul>
      </section>
      <section className="am-cartao am-cartao--alertas" aria-hidden="true">
        <header className="am-cartao__cab">
          <span className="am-icone-caixa">
            <Icone name="alert-circle" tamanho={20} />
          </span>
          <div>
            <h2 className="am-cartao__titulo">Alertas do estado</h2>
            <span className="am-esq am-esq--sub" />
          </div>
        </header>
        <span className="am-esq am-esq--faixa" />
        {[0, 1].map((i) => (
          <div key={i} className="am-esq-alerta">
            <span className="am-esq am-esq--icone" />
            <span className="am-esq-linha__textos">
              <span className="am-esq am-esq--curta" />
              <span className="am-esq am-esq--longa" />
              <span className="am-esq am-esq--media" />
            </span>
            <span className="am-esq am-esq--selo" />
          </div>
        ))}
        <span className="am-esq am-esq--faixa" />
        {[2, 3].map((i) => (
          <div key={i} className="am-esq-alerta">
            <span className="am-esq am-esq--icone" />
            <span className="am-esq-linha__textos">
              <span className="am-esq am-esq--curta" />
              <span className="am-esq am-esq--longa" />
              <span className="am-esq am-esq--media" />
            </span>
            <span className="am-esq am-esq--selo" />
          </div>
        ))}
      </section>
    </div>
  );
}
