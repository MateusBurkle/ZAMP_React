/**
 * Lista recolhível com os 27 estados, alternativa textual ao mapa.
 * Referência: details "Ver todos os estados em lista" de lojasView (referencia/telas/mapa.js).
 */

import { nomeDoEstado, siglasPorNome } from '../../componentes/mapa-brasil-contornos.ts';

interface ListaEstadosProps {
  contagem: Readonly<Record<string, number>>;
  ufSelecionada: string;
  onEscolherUf: (uf: string) => void;
}

export function ListaEstados({ contagem, ufSelecionada, onEscolherUf }: ListaEstadosProps) {
  return (
    <details className="mapa-lojas__estados">
      <summary>Ver todos os estados em lista</summary>
      <ul className="mapa-lojas__estados-lista" aria-label="Estados">
        {siglasPorNome().map((uf) => (
          <li key={uf}>
            <button
              type="button"
              className="mapa-lojas__botao-estado"
              aria-pressed={uf === ufSelecionada}
              onClick={() => onEscolherUf(uf)}
            >
              <span>
                {nomeDoEstado(uf)} <small>{uf}</small>
              </span>
              <b className="mapa-lojas__numero">{contagem[uf] ?? 0}</b>
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
