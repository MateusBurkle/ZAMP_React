/** Esqueleto resumido da ficha enquanto a loja carrega (brilho some com prefers-reduced-motion). */

import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';

function CabecalhoCartao({
  icone,
  titulo,
  tom,
}: {
  icone: NomeIcone;
  titulo: string;
  tom: string;
}) {
  return (
    <div className="ficha-cartao__cab">
      <span className={`ficha-icone ficha-tom--${tom}`} aria-hidden="true">
        <Icone name={icone} tamanho={20} />
      </span>
      <h2 className="ficha-h2">{titulo}</h2>
    </div>
  );
}

const barra = (classe: string) => <span className={`ficha-esq ${classe}`} />;

export function EsqueletoFicha() {
  return (
    <div className="ficha-esqueleto" aria-hidden="true">
      <div className="ficha-kpis">
        {(
          [
            ['calendar', 'Inauguração', 'azul'],
            ['inbox', 'Chamados', 'ambar'],
            ['clipboard-check', 'Checklist', 'verde'],
            ['users', 'Fornecedores', 'roxo'],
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
      <div className="ficha-colunas">
        <div className="ficha-coluna">
          <section className="ficha-cartao">
            <CabecalhoCartao icone="project" titulo="Dados do projeto" tom="roxo" />
            <div className="ficha-esq-grade">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <span key={n} className="ficha-esq-campo">
                  {barra('ficha-esq--rotulo')}
                  {barra('ficha-esq--linha')}
                </span>
              ))}
            </div>
          </section>
          <section className="ficha-cartao">
            <CabecalhoCartao icone="inbox" titulo="Chamados" tom="ambar" />
            {[1, 2, 3].map((n) => (
              <span key={n}>{barra('ficha-esq--bloco')}</span>
            ))}
          </section>
          <section className="ficha-cartao">
            <CabecalhoCartao icone="book" titulo="Procedimentos relacionados" tom="azul" />
            {[1, 2].map((n) => (
              <span key={n}>{barra('ficha-esq--bloco-alto')}</span>
            ))}
          </section>
        </div>
        <div className="ficha-coluna">
          <section className="ficha-cartao">
            <CabecalhoCartao icone="clipboard-check" titulo="Checklist de abertura" tom="verde" />
            {[1, 2, 3, 4].map((n) => (
              <span key={n}>{barra('ficha-esq--bloco')}</span>
            ))}
          </section>
          <section className="ficha-cartao">
            <CabecalhoCartao icone="users" titulo="Fornecedores" tom="roxo" />
            {[1, 2].map((n) => (
              <span key={n}>{barra('ficha-esq--bloco')}</span>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}

export default EsqueletoFicha;
