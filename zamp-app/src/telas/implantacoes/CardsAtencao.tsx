/**
 * "Exige atenção agora": faixa de cartões das lojas com score de atenção maior que zero.
 *
 * - Ordena por score; mostra até 3 tags por loja.
 * - Setas anterior/próximo rolam a faixa; o texto "1–4 de 6" acompanha a rolagem.
 * - Clicar no cartão seleciona a loja e leva ao painel de pendências (a tela cuida do foco).
 * - Sem lojas em atenção, a seção não aparece.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';
import { calcularScoreAtencao, ini, pluralizar, rdCor } from './implantacoes-utilitarios.ts';
import './cards-atencao.css';

interface CardsAtencaoProps {
  lojas: Loja[];
  pendencias: PendenciaImplantacao[];
  lojaSelecionada?: string | null;
  /** Seleciona a loja e abre o painel de pendências. */
  onSelecionar?: (lojaId: string) => void;
}

/** Distância entre o início de dois cartões vizinhos (largura + espaço). */
function passoEntre(itens: NodeListOf<HTMLElement>, padrao: number): number {
  const [primeiro, segundo] = [itens[0], itens[1]];
  return primeiro && segundo ? segundo.offsetLeft - primeiro.offsetLeft : padrao;
}

export function CardsAtencao({
  lojas,
  pendencias,
  lojaSelecionada,
  onSelecionar,
}: CardsAtencaoProps) {
  const faixa = useRef<HTMLDivElement>(null);
  const [janela, setJanela] = useState({ primeiro: 1, ultimo: 1 });

  const lojasComScore = lojas
    .filter((l) => l.etapa)
    .map((l) => ({ loja: l, scoreInfo: calcularScoreAtencao(l, pendencias) }))
    .filter((x) => x.scoreInfo.score > 0)
    .sort((a, b) => b.scoreInfo.score - a.scoreInfo.score);

  const total = lojasComScore.length;

  const medir = useCallback(() => {
    const el = faixa.current;
    if (!el) return;
    const itens = el.querySelectorAll<HTMLElement>('.impl-at');
    const passo = passoEntre(itens, itens[0]?.offsetWidth ?? 0);
    if (!passo) {
      setJanela({ primeiro: 1, ultimo: Math.min(1, itens.length) || 1 });
      return;
    }
    const visiveis = Math.max(1, Math.floor((el.clientWidth + 8) / passo));
    const primeiro = Math.min(itens.length, Math.round(el.scrollLeft / passo) + 1);
    setJanela({ primeiro, ultimo: Math.min(itens.length, primeiro + visiveis - 1) });
  }, []);

  useEffect(() => {
    medir();
    const el = faixa.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, [medir, total]);

  if (total === 0) return null;

  const rolar = (sentido: 1 | -1) => {
    const el = faixa.current;
    if (!el) return;
    const itens = el.querySelectorAll<HTMLElement>('.impl-at');
    const passo = passoEntre(itens, 276);
    const quantos = Math.max(1, janela.ultimo - janela.primeiro + 1);
    const reduzir =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy?.({ left: sentido * passo * quantos, behavior: reduzir ? 'auto' : 'smooth' });
  };

  const critica = (msgs: Array<[string, string]>) => msgs.some(([tipo]) => tipo === 'bad');
  const rotuloTotal = `${total} ${pluralizar(total, 'loja', 'lojas')}`;

  return (
    <section className="impl-atencao" aria-labelledby="impl-atencao-titulo">
      <div className="impl-atencao__cab">
        <span className="impl-icone-caixa impl-tom--perigo" aria-hidden="true">
          <Icone name="alert-triangle" tamanho={20} />
        </span>
        <h2 id="impl-atencao-titulo" className="impl-h2">
          Exige atenção agora
        </h2>
        <span className="impl-selo impl-selo--perigo">{rotuloTotal}</span>
        <div className="impl-atencao__nav">
          <span className="impl-atencao__contador" role="status">
            {janela.primeiro}–{janela.ultimo} de {total}
          </span>
          <button
            type="button"
            className="impl-botao-icone"
            aria-label="Ver lojas anteriores"
            onClick={() => rolar(-1)}
            disabled={janela.primeiro <= 1}
          >
            <Icone name="chevron-left" tamanho={20} />
          </button>
          <button
            type="button"
            className="impl-botao-icone"
            aria-label="Ver próximas lojas"
            onClick={() => rolar(1)}
            disabled={janela.ultimo >= total}
          >
            <Icone name="chevron-right" tamanho={20} />
          </button>
        </div>
      </div>
      <div
        ref={faixa}
        className="impl-atencao__faixa"
        role="region"
        aria-label="Lojas que exigem atenção, role horizontalmente para ver mais"
        tabIndex={0}
        onScroll={medir}
      >
        {lojasComScore.map(({ loja, scoreInfo }) => (
          <div key={loja.id} className="impl-at-item">
            <button
              type="button"
              className={`impl-at ${critica(scoreInfo.mensagens) ? 'impl-at--critico' : ''}`}
              aria-pressed={lojaSelecionada === loja.id}
              aria-label={`Ver pendências de ${loja.nome}`}
              onClick={() => onSelecionar?.(loja.id)}
            >
              <span className="impl-at__topo">
                <span
                  className={`impl-marca sc${rdCor(loja.marca || '')}`}
                  title={loja.marca || 'Sem marca'}
                  aria-hidden="true"
                >
                  {ini(loja.marca || '') || '—'}
                </span>
                <b className="impl-at__nome">{loja.nome}</b>
                <Icone name="chevron-right" tamanho={18} />
              </span>
              <span className="impl-at__tags">
                {scoreInfo.mensagens.slice(0, 3).map(([tipo, msg]) => (
                  <span key={msg} className={`impl-tag impl-tag--${tipo}`}>
                    {msg}
                  </span>
                ))}
              </span>
              <span className="impl-at__link" aria-hidden="true">
                Ver pendências →
              </span>
            </button>
            <Link
              to={`/lojas/${encodeURIComponent(loja.id)}`}
              state={{ origem: 'implantacoes' }}
              className="impl-at-ficha"
              aria-label={`Abrir ficha de ${loja.nome}`}
            >
              Abrir ficha
              <Icone name="arrow" tamanho={16} />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
