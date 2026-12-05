/**
 * Componente MapaSecao: Mapa Brasil com ranking dos 8 principais estados
 *
 * Funcionalidade:
 * - Exibe mapa SVG do Brasil com cores por faixa de quantidade
 * - Legenda com 5 níveis
 * - Ranking dos 8 principais estados (top por contagem)
 * - Clique em estado alterna a seleção
 * - Clique de novo desseleciona
 * - Ao escolher um estado com implantações, avisa o pai (onIrParaLista) para levar o
 *   usuário até a lista; um aviso para leitor de tela informa o resultado
 */

import { useMemo, useRef, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { MapaBrasil } from '../../componentes/MapaBrasil.tsx';
import { CONTORNOS_ESTADOS } from '../../componentes/mapa-brasil-contornos.ts';
import {
  gravarLarguraMapa,
  lerLarguraMapa,
  limitarLarguraMapa,
  MAPA_LARGURA_MAX,
  MAPA_LARGURA_MIN,
  MAPA_LARGURA_PADRAO,
} from '../../servicos/mapa-tamanho-servico.ts';
import type { Loja } from '../../tipos/loja.ts';
import './mapa-secao.css';

type Lado = 'esquerda' | 'direita';

interface MapaSecaoProps {
  lojas: Loja[];
  uf: string;
  onUfChange: (uf: string) => void;
  /** Chamado ao escolher (não ao limpar) um estado que tem implantações. */
  onIrParaLista?: (uf: string) => void;
}

export function MapaSecao({ lojas, uf, onUfChange, onIrParaLista }: MapaSecaoProps) {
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

  // Tamanho do mapa (% da coluna), salvo no navegador
  const [largura, setLargura] = useState<number>(() => lerLarguraMapa());
  const colunaRef = useRef<HTMLDivElement>(null);
  const arrastoRef = useRef<{ lado: Lado; x: number; largura: number; base: number } | null>(null);

  const alterarLargura = (valor: number) => setLargura(gravarLarguraMapa(valor));

  const aoIniciarArrasto = (e: React.PointerEvent<HTMLDivElement>, lado: Lado) => {
    // Base = largura da coluna do mapa quando ele está em 100%
    const base = ((colunaRef.current?.clientWidth ?? 0) * 100) / largura;
    arrastoRef.current = { lado, x: e.clientX, largura, base };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const aoArrastar = (e: React.PointerEvent<HTMLDivElement>) => {
    const arrasto = arrastoRef.current;
    if (!arrasto || arrasto.base <= 0) return;
    const colunaPx = arrasto.base;
    // O mapa é centralizado: cada lado se move metade da variação total de largura
    const dx = e.clientX - arrasto.x;
    const sentido = arrasto.lado === 'direita' ? 1 : -1;
    setLargura(limitarLarguraMapa(arrasto.largura + ((sentido * dx * 2) / colunaPx) * 100));
  };

  const aoEncerrarArrasto = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!arrastoRef.current) return;
    arrastoRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setLargura((atual) => gravarLarguraMapa(atual));
  };

  // Alça direita: seta para a direita aumenta. Alça esquerda: seta para a esquerda aumenta.
  const aoTeclar = (e: React.KeyboardEvent<HTMLDivElement>, lado: Lado) => {
    const passo = e.shiftKey ? 10 : 5;
    let novo: number | null = null;
    if (e.key === 'ArrowRight') novo = largura + (lado === 'direita' ? passo : -passo);
    else if (e.key === 'ArrowLeft') novo = largura + (lado === 'direita' ? -passo : passo);
    else if (e.key === 'Home') novo = MAPA_LARGURA_MIN;
    else if (e.key === 'End') novo = MAPA_LARGURA_MAX;
    if (novo === null) return;
    e.preventDefault();
    alterarLargura(novo);
  };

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
    <section className="mapa-secao">
      <p className="somente-leitor" role="status">
        {aviso}
      </p>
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
        <div
          className="mapa-secao__mapa"
          ref={colunaRef}
          style={{ '--mapa-fator': largura / 100 } as React.CSSProperties}
        >
          <div className="mapa-secao__redimensionavel">
            <MapaBrasil
              contagem={contagemPorUf}
              ufSelecionada={uf}
              onEscolherUf={aoAlternarUf}
              unidade={['loja', 'lojas']}
              tituloLegenda="Lojas por estado:"
            />
            {(['esquerda', 'direita'] as const).map((lado) => (
              <div
                key={lado}
                role="separator"
                tabIndex={0}
                aria-orientation="vertical"
                aria-valuemin={MAPA_LARGURA_MIN}
                aria-valuemax={MAPA_LARGURA_MAX}
                aria-valuenow={largura}
                aria-valuetext={`${largura}% da largura`}
                aria-label={`Ajustar largura do mapa (alça ${lado})`}
                className={`mapa-secao__alca mapa-secao__alca--${lado}`}
                onPointerDown={(e) => aoIniciarArrasto(e, lado)}
                onPointerMove={aoArrastar}
                onPointerUp={aoEncerrarArrasto}
                onPointerCancel={aoEncerrarArrasto}
                onKeyDown={(e) => aoTeclar(e, lado)}
              >
                <span className="mapa-secao__alca-marca" aria-hidden="true" />
              </div>
            ))}
          </div>
          <button
            type="button"
            className="mapa-secao__restaurar"
            onClick={() => alterarLargura(MAPA_LARGURA_PADRAO)}
            disabled={largura === MAPA_LARGURA_PADRAO}
          >
            Restaurar tamanho
          </button>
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
