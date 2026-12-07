/**
 * Ranking compacto de estados (sobre o mapa) e lista dos 27 estados, alternativa textual ao mapa.
 * Referência: details "Ver todos os estados em lista" de lojasView (referencia/telas/mapa.js).
 *
 * No desktop o ranking fica sempre visível; no celular vira um item recolhível.
 */

import { useImperativeHandle, useRef, useState, type Ref } from 'react';
import { flushSync } from 'react-dom';
import { nomeDoEstado, siglasPorNome } from '../../componentes/mapa-brasil-contornos.ts';
import { rankingDeEstados } from './filtro-lojas.ts';

/** Ação que a tela chama de fora (KPI "Estados atendidos"). */
export interface ListaEstadosAcoes {
  /** Abre o ranking (celular) e a lista dos 27 estados, rola até ela e leva o foco ao resumo. */
  abrir: () => void;
}

interface ListaEstadosProps {
  ref?: Ref<ListaEstadosAcoes>;
  contagem: Readonly<Record<string, number>>;
  ufSelecionada: string;
  onEscolherUf: (uf: string) => void;
}

const TOPO_DO_RANKING = 4;

export function ListaEstados({ ref, contagem, ufSelecionada, onEscolherUf }: ListaEstadosProps) {
  const [aberto, setAberto] = useState(false);
  const detalhes = useRef<HTMLDetailsElement>(null);

  useImperativeHandle(ref, () => ({
    abrir() {
      flushSync(() => setAberto(true));
      const el = detalhes.current;
      if (!el) return;
      el.open = true;
      const resumo = el.querySelector('summary');
      resumo?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
      resumo?.focus({ preventScroll: true });
    },
  }));
  const ranking = rankingDeEstados(contagem);
  const topo = ranking.slice(0, TOPO_DO_RANKING);
  const resto = ranking.slice(TOPO_DO_RANKING);
  const maior = Math.max(1, ...topo.map((uf) => contagem[uf] ?? 0));
  const restoTodosComUma = resto.every((uf) => contagem[uf] === 1);

  return (
    <div className="mapa-lojas__ranking-bloco" data-aberto={aberto ? 'true' : 'false'}>
      <button
        type="button"
        className="mapa-lojas__ranking-alternar"
        aria-expanded={aberto}
        aria-controls="mapa-lojas-ranking"
        onClick={() => setAberto((v) => !v)}
      >
        Ver ranking e os 27 estados
      </button>
      <div id="mapa-lojas-ranking" className="mapa-lojas__ranking-corpo">
        {topo.length > 0 ? (
          <ul className="mapa-lojas__ranking" aria-label="Ranking de estados">
            {topo.map((uf) => (
              <li key={uf}>
                <button
                  type="button"
                  className="mapa-lojas__ranking-item"
                  aria-pressed={uf === ufSelecionada}
                  aria-label={`${nomeDoEstado(uf)}: ${contagem[uf]}`}
                  onClick={() => onEscolherUf(uf)}
                >
                  <span className="mapa-lojas__ranking-sigla">{uf}</span>
                  <span className="mapa-lojas__ranking-barra" aria-hidden="true">
                    <i style={{ width: `${((contagem[uf] ?? 0) / maior) * 100}%` }} />
                  </span>
                  <b className="mapa-lojas__numero">{contagem[uf]}</b>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mapa-lojas__detalhe">Nenhuma loja neste filtro.</p>
        )}
        {resto.length > 0 && (
          <p className="mapa-lojas__detalhe">
            {restoTodosComUma
              ? `+ ${resto.length} ${resto.length === 1 ? 'estado' : 'estados'} com 1 loja`
              : `+ ${resto.length} ${resto.length === 1 ? 'outro estado' : 'outros estados'}`}
          </p>
        )}
        <details ref={detalhes} className="mapa-lojas__estados">
          <summary>Ver os 27 estados →</summary>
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
      </div>
    </div>
  );
}
