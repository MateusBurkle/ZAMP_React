/**
 * Componente MapaSecao: Mapa Brasil com ranking dos 8 principais estados
 *
 * Funcionalidade:
 * - Exibe mapa SVG do Brasil com cores por faixa de quantidade
 * - Legenda com 5 níveis
 * - Ranking dos 8 principais estados (top por contagem)
 * - Clique em estado alterna a seleção
 * - Clique de novo desseleciona
 */

import { useMemo } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { MapaBrasil } from '../../componentes/MapaBrasil.tsx';
import type { Loja } from '../../tipos/loja.ts';
import './mapa-secao.css';

interface MapaSecaoProps {
  lojas: Loja[];
  uf: string;
  onUfChange: (uf: string) => void;
}

export function MapaSecao({ lojas, uf, onUfChange }: MapaSecaoProps) {
  // Conta lojas por UF (apenas as com etapa)
  const contagemPorUf = useMemo(() => {
    const contagem: Record<string, number> = {};
    lojas.forEach((l) => {
      if (l.etapa) {
        contagem[l.uf] = (contagem[l.uf] || 0) + 1;
      }
    });
    return contagem;
  }, [lojas]);

  // Top 8 estados por contagem
  const top8Estados = useMemo(() => {
    return Object.entries(contagemPorUf)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([sigla]) => sigla);
  }, [contagemPorUf]);

  const aoAlternarUf = (sigla: string) => {
    onUfChange(uf === sigla ? '' : sigla);
  };

  return (
    <section className="mapa-secao">
      <div className="mapa-secao__header">
        <h2>
          <Icone name="map-pin" /> Mapa de implantações
        </h2>
        {uf && (
          <button
            type="button"
            className="mapa-secao__limpar"
            onClick={() => onUfChange('')}
            aria-label="Ver o Brasil todo"
          >
            Ver o Brasil todo
          </button>
        )}
      </div>

      <div className="mapa-secao__container">
        <div className="mapa-secao__mapa">
          <MapaBrasil
            contagem={contagemPorUf}
            ufSelecionada={uf}
            onEscolherUf={aoAlternarUf}
            unidade={['loja', 'lojas']}
            tituloLegenda="Lojas por estado:"
          />
        </div>

        <aside className="mapa-secao__ranking">
          <h3>Principais estados</h3>
          {top8Estados.length > 0 ? (
            <ul className="mapa-secao__lista">
              {top8Estados.map((sigla) => (
                <li key={sigla}>
                  <button
                    type="button"
                    className={`mapa-secao__btn-estado ${uf === sigla ? 'mapa-secao__btn-estado--ativo' : ''}`}
                    onClick={() => aoAlternarUf(sigla)}
                    aria-pressed={uf === sigla}
                  >
                    <span className="mapa-secao__uf">{sigla}</span>
                    <span className="mapa-secao__contagem">
                      {contagemPorUf[sigla] || 0} loja{contagemPorUf[sigla] !== 1 ? 's' : ''}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mapa-secao__vazio">Nenhuma loja com etapa de implantação.</p>
          )}
        </aside>
      </div>
    </section>
  );
}
