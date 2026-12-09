/**
 * Mapa SVG do Brasil por estado, com cor por faixa de quantidade e legenda.
 * Reutilizado nas telas Mapa de lojas e Implantações.
 * Referência: mapaSvg e legenda de lojasView (referencia/telas/mapa.js).
 *
 * Cada estado é um botão (mouse, ou Tab + Enter/Espaço). O componente só avisa
 * qual estado foi escolhido; quem usa decide se seleciona ou desmarca.
 */

import type { KeyboardEvent } from 'react';
import {
  ALTURA_MAPA,
  CONTORNOS_ESTADOS,
  LARGURA_MAPA,
  LEGENDA_FAIXAS,
  SIGLAS_ESTADOS,
  faixaDaContagem,
  plural,
} from './mapa-brasil-contornos.ts';
import './MapaBrasil.css';

export type TomMapa = 'azul' | 'vermelho' | 'marrom';

interface MapaBrasilProps {
  /** Quantidade por sigla de UF; estados ausentes contam como 0. */
  contagem: Readonly<Record<string, number>>;
  /** Sigla do estado selecionado ('' para nenhum). */
  ufSelecionada: string;
  onEscolherUf: (uf: string) => void;
  /** Palavras usadas no rótulo de cada estado (padrão: loja/lojas). */
  unidade?: readonly [singular: string, plural: string];
  /** Título da legenda (padrão: "Lojas por estado:"). */
  tituloLegenda?: string;
  /** Não desenha a legenda embaixo; quem usa a coloca onde quiser com LegendaMapa. */
  semLegenda?: boolean;
  /**
   * Cor das faixas: azul (padrão, lojas), vermelho (alertas vencidos) ou marrom (vencem em breve).
   * As faixas e os cortes são os mesmos nos três tons.
   */
  tom?: TomMapa;
  /** Texto da primeira faixa da legenda (padrão: "Sem lojas"). */
  rotuloSem?: string;
  /** Nome acessível do mapa (padrão: "Mapa do Brasil por estado…"). */
  rotulo?: string;
}

/** Legenda das 5 faixas de cor do mapa. */
export function LegendaMapa({
  titulo = 'Lojas por estado:',
  tom = 'azul',
  rotuloSem,
}: {
  titulo?: string;
  tom?: TomMapa;
  rotuloSem?: string;
}) {
  return (
    <div
      className={`mapa-brasil__legenda mapa-brasil--tom-${tom}`}
      role="group"
      aria-label="Legenda do mapa"
    >
      {titulo && <span>{titulo}</span>}
      {LEGENDA_FAIXAS.map(([faixa, texto]) => (
        <span key={faixa}>
          <i className={`mapa-brasil__amostra mapa-brasil--faixa-${faixa}`} aria-hidden="true" />
          {faixa === 0 && rotuloSem ? rotuloSem : texto}
        </span>
      ))}
    </div>
  );
}

export function MapaBrasil({
  contagem,
  ufSelecionada,
  onEscolherUf,
  unidade = ['loja', 'lojas'],
  tituloLegenda = 'Lojas por estado:',
  semLegenda = false,
  tom = 'azul',
  rotuloSem,
  rotulo = 'Mapa do Brasil por estado. Use Tab e Enter para escolher um estado.',
}: MapaBrasilProps) {
  const classeDaUf = (n: number) => `mapa-brasil--faixa-${faixaDaContagem(n)}`;
  const siglaForte = (n: number) => faixaDaContagem(n) >= 3;
  // O estado selecionado vai por último para o contorno de destaque ficar por cima.
  const ordemDesenho = [
    ...SIGLAS_ESTADOS.filter((s) => s !== ufSelecionada),
    ...SIGLAS_ESTADOS.filter((s) => s === ufSelecionada),
  ];

  const aoTeclar = (evento: KeyboardEvent<SVGGElement>, uf: string) => {
    if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault();
      onEscolherUf(uf);
    }
  };

  return (
    <div className={`mapa-brasil mapa-brasil--tom-${tom}`}>
      <svg
        className="mapa-brasil__svg"
        viewBox={`0 0 ${LARGURA_MAPA} ${ALTURA_MAPA}`}
        role="group"
        aria-label={rotulo}
      >
        {ordemDesenho.map((uf) => {
          const estado = CONTORNOS_ESTADOS[uf];
          if (!estado) return null;
          const n = contagem[uf] ?? 0;
          const selecionado = uf === ufSelecionada;
          const descricao = plural(n, unidade[0], unidade[1]);
          return (
            <g
              key={uf}
              className={`mapa-brasil__uf ${classeDaUf(n)}${selecionado ? ' mapa-brasil__uf--selecionado' : ''}`}
              role="button"
              tabIndex={0}
              aria-pressed={selecionado}
              aria-label={`${estado.nome}: ${descricao}`}
              data-uf={uf}
              onClick={() => onEscolherUf(uf)}
              onKeyDown={(e) => aoTeclar(e, uf)}
            >
              <title>{`${estado.nome} · ${descricao}`}</title>
              <path d={estado.d} />
            </g>
          );
        })}
        <g className="mapa-brasil__rotulos" aria-hidden="true">
          {SIGLAS_ESTADOS.map((uf) => {
            const estado = CONTORNOS_ESTADOS[uf];
            if (!estado) return null;
            const n = contagem[uf] ?? 0;
            return (
              <g key={uf} data-rotulo-uf={uf}>
                <text
                  className={`mapa-brasil__sigla${siglaForte(n) ? ' mapa-brasil__sigla--forte' : ''}`}
                  x={estado.x}
                  y={estado.y}
                >
                  {uf}
                </text>
                {n > 0 && (
                  <g className="mapa-brasil__contador">
                    <circle cx={estado.x + 11} cy={estado.y - 10} r={8.5} />
                    <text x={estado.x + 11} y={estado.y - 10}>
                      {n > 99 ? '99+' : n}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>
      {!semLegenda && (
        <LegendaMapa titulo={tituloLegenda} tom={tom} {...(rotuloSem ? { rotuloSem } : {})} />
      )}
    </div>
  );
}
