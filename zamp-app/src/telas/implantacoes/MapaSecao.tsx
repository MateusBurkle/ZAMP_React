/**
 * Mapa de implantações: mapa do Brasil em tamanho cheio, legenda no cabeçalho e ranking
 * compacto de estados sobreposto ao canto inferior esquerdo.
 *
 * - Clique em um estado alterna a seleção e filtra a lista (a tela leva até a lista).
 * - O chip "UF · Estado ✕" limpa a seleção (equivale a "Ver o Brasil todo").
 * - "Ver os 27 estados" abre a alternativa em lista, para quem não usa o mapa.
 * - No celular o ranking fica recolhido em "Ver ranking e os 27 estados".
 */

import { useMemo, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { LegendaMapa, MapaBrasil } from '../../componentes/MapaBrasil.tsx';
import {
  CONTORNOS_ESTADOS,
  nomeDoEstado,
  siglasPorNome,
} from '../../componentes/mapa-brasil-contornos.ts';
import type { Loja } from '../../tipos/loja.ts';
import { pluralizar } from './implantacoes-utilitarios.ts';
import './mapa-secao.css';

interface MapaSecaoProps {
  lojas: Loja[];
  uf: string;
  onUfChange: (uf: string) => void;
  /** Chamado ao escolher (não ao limpar) um estado que tem implantações. */
  onIrParaLista?: (uf: string) => void;
}

const TOPO_DO_RANKING = 4;

export function MapaSecao({ lojas, uf, onUfChange, onIrParaLista }: MapaSecaoProps) {
  const [rankingAberto, setRankingAberto] = useState(false);

  // Conta lojas por UF (apenas as com etapa)
  const contagemPorUf = useMemo(() => {
    const contagem: Record<string, number> = {};
    lojas.forEach((l) => {
      if (l.etapa) contagem[l.uf] = (contagem[l.uf] || 0) + 1;
    });
    return contagem;
  }, [lojas]);

  const ranking = useMemo(
    () =>
      Object.keys(contagemPorUf)
        .filter((s) => (contagemPorUf[s] ?? 0) > 0)
        .sort(
          (a, b) =>
            (contagemPorUf[b] ?? 0) - (contagemPorUf[a] ?? 0) ||
            nomeDoEstado(a).localeCompare(nomeDoEstado(b), 'pt-BR'),
        ),
    [contagemPorUf],
  );
  const topo = ranking.slice(0, TOPO_DO_RANKING);
  const resto = ranking.slice(TOPO_DO_RANKING);
  const maior = Math.max(1, ...topo.map((s) => contagemPorUf[s] ?? 0));
  const restoTodosComUma = resto.every((s) => contagemPorUf[s] === 1);

  const aoAlternarUf = (sigla: string) => {
    if (uf === sigla) {
      onUfChange('');
      return;
    }
    onUfChange(sigla);
    if ((contagemPorUf[sigla] ?? 0) > 0) onIrParaLista?.(sigla);
  };

  const total = uf ? (contagemPorUf[uf] ?? 0) : 0;
  const aviso = uf
    ? `${total === 0 ? 'Nenhuma implantação' : `${total} ${total === 1 ? 'implantação' : 'implantações'}`} em ${CONTORNOS_ESTADOS[uf]?.nome ?? uf}.`
    : '';

  return (
    <section className="impl-cartao impl-mapa" aria-labelledby="impl-mapa-titulo">
      <p className="somente-leitor" role="status">
        {aviso}
      </p>
      <div className="impl-cartao__cab">
        <span className="impl-icone-caixa impl-tom--primaria" aria-hidden="true">
          <Icone name="map-pin-line" tamanho={20} />
        </span>
        <div className="impl-cartao__titulos">
          <h2 id="impl-mapa-titulo" className="impl-h2">
            Mapa de implantações
          </h2>
          <p className="impl-sub">Clique em um estado para filtrar a lista de lojas</p>
        </div>
        <div className="impl-mapa__legenda">
          <LegendaMapa titulo="" />
        </div>
      </div>

      <div className="impl-mapa__corpo">
        {uf && (
          <button
            type="button"
            className="impl-mapa__chip"
            onClick={() => onUfChange('')}
            aria-label={`${uf} · ${nomeDoEstado(uf)}: limpar a seleção e ver o Brasil todo`}
          >
            <span>
              {uf} · {nomeDoEstado(uf)}
            </span>
            <Icone name="x" tamanho={16} />
          </button>
        )}

        <MapaBrasil
          contagem={contagemPorUf}
          ufSelecionada={uf}
          onEscolherUf={aoAlternarUf}
          unidade={['loja', 'lojas']}
          semLegenda
        />

        <div className="impl-rank" data-aberto={rankingAberto ? 'true' : 'false'}>
          <button
            type="button"
            className="impl-rank__alternar"
            aria-expanded={rankingAberto}
            aria-controls="impl-rank-corpo"
            onClick={() => setRankingAberto((v) => !v)}
          >
            Ver ranking e os 27 estados
            <Icone name="chevron-down" tamanho={16} />
          </button>
          <div id="impl-rank-corpo" className="impl-rank__corpo">
            <h3 className="impl-rank__titulo">Principais estados</h3>
            {topo.length > 0 ? (
              <ul className="impl-rank__lista">
                {topo.map((sigla) => (
                  <li key={sigla}>
                    <button
                      type="button"
                      className="impl-rank__item"
                      aria-pressed={uf === sigla}
                      aria-label={`${sigla}: ${contagemPorUf[sigla]} ${pluralizar(contagemPorUf[sigla] ?? 0, 'loja', 'lojas')} (ranking, ${nomeDoEstado(sigla)})`}
                      onClick={() => aoAlternarUf(sigla)}
                    >
                      <span className="impl-rank__sigla">{sigla}</span>
                      <span className="impl-rank__barra" aria-hidden="true">
                        <i style={{ width: `${((contagemPorUf[sigla] ?? 0) / maior) * 100}%` }} />
                      </span>
                      <b className="impl-rank__num">{contagemPorUf[sigla]}</b>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="impl-sub">Nenhuma loja com etapa de implantação.</p>
            )}
            {resto.length > 0 && (
              <p className="impl-sub">
                {restoTodosComUma
                  ? `+ ${resto.length} ${pluralizar(resto.length, 'estado', 'estados')} com 1 loja`
                  : `+ ${resto.length} ${pluralizar(resto.length, 'outro estado', 'outros estados')}`}
              </p>
            )}
            <details className="impl-rank__todos">
              <summary>Ver os 27 estados →</summary>
              <ul className="impl-rank__estados" aria-label="Estados">
                {siglasPorNome().map((sigla) => (
                  <li key={sigla}>
                    <button
                      type="button"
                      className="impl-rank__estado"
                      aria-pressed={uf === sigla}
                      onClick={() => aoAlternarUf(sigla)}
                    >
                      <span>
                        {nomeDoEstado(sigla)} <small>{sigla}</small>
                      </span>
                      <b>{contagemPorUf[sigla] ?? 0}</b>
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}
