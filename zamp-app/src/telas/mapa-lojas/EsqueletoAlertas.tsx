/**
 * Carregando os alertas (5.7b): blocos cinzas no lugar das linhas de "Estados com alertas" e da
 * lista de alertas do estado. Os títulos, a legenda e as listas de lojas já aparecem; os totais
 * (Vencidos e Vence em breve) têm o próprio esqueleto em FaixaAlertas.
 */

const LINHAS = [0, 1, 2, 3, 4, 5];

export function EsqueletoEstados() {
  return (
    <div className="am-rolagem" aria-hidden="true">
      <p className="somente-leitor" role="status">
        Carregando os alertas…
      </p>
      <ul className="am-estados">
        {LINHAS.map((i) => (
          <li key={i} className="am-esq-linha">
            <span className="am-esq am-esq--sigla" />
            <span className="am-esq-linha__textos">
              <span className="am-esq am-esq--media" />
              <span className="am-esq am-esq--longa" />
            </span>
            <span className="am-esq am-esq--selo" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EsqueletoListaAlertas() {
  return (
    <div className="am-rolagem" aria-hidden="true">
      <ul className="am-alertas-lista">
        {LINHAS.map((i) => (
          <li key={i} className="am-esq-linha am-esq-linha--alerta">
            <span className="am-esq am-esq--icone" />
            <span className="am-esq-linha__textos">
              <span className="am-esq am-esq--longa" />
              <span className="am-esq am-esq--media" />
            </span>
            <span className="am-esq am-esq--selo" />
          </li>
        ))}
      </ul>
    </div>
  );
}
