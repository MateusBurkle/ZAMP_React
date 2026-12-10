/** Estado "carregando" (i): esqueleto enquanto o arquivo é lido no navegador. */

import Icone from '../../componentes/Icone.tsx';

const barra = (classe: string) => <span className={`ficha-esq ${classe}`} />;

export function EsqueletoImportacao() {
  return (
    <div className="ip-pilha">
      <div className="ip-esqueleto-arquivo ip-cartao" aria-hidden="true">
        <span className="ficha-esq ip-esq--icone" />
        <div className="ip-esq-linhas">
          {barra('ip-esq--nome')}
          {barra('ip-esq--detalhe')}
        </div>
      </div>
      <div className="ip-aviso ip-aviso--info" role="status">
        <span className="ip-girando">
          <Icone name="refresh" tamanho={20} />
        </span>
        <div>
          <b>Lendo o arquivo no seu navegador…</b>
          <p>Isso pode levar alguns segundos. Nada sai do seu computador.</p>
        </div>
      </div>
      <div className="ip-kpis" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="ip-cartao ip-esqueleto-kpi">
            {barra('ficha-esq--rotulo')}
            {barra('ip-esq--valor')}
            {barra('ip-esq--detalhe')}
          </div>
        ))}
      </div>
      <div className="ip-cartao ip-esqueleto-tabela" aria-hidden="true">
        <div className="ip-esqueleto-arquivo">
          <span className="ficha-esq ip-esq--icone" />
          <div className="ip-esq-linhas">
            {barra('ip-esq--nome')}
            {barra('ip-esq--detalhe')}
          </div>
        </div>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="ip-esq-linha">
            {barra('ip-esq--curto')}
            {barra('ip-esq--medio')}
            {barra('ip-esq--medio')}
            {barra('ip-esq--curto')}
            {barra('ip-esq--curto')}
            {barra('ip-esq--curto')}
          </div>
        ))}
      </div>
    </div>
  );
}

export default EsqueletoImportacao;
