/**
 * Um alerta da lista, em formato compacto (5.7b): ícone da fonte (bandeira, checklist, calendário
 * ou relógio) no lugar do rótulo, título, linha de meta "Loja · cidade · data · atraso", selo de
 * gravidade e, quando houver, selo do chamado (CH-xxxx). O corpo é um link para o destino da fonte
 * e o selo do chamado é um segundo link. O ícone tem o nome completo da fonte no aria-label e num
 * tooltip que aparece só com mouse ou foco do teclado (no toque valem a legenda e o aria-label).
 * Foco visível (anel de 2px primário); Enter e Espaço abrem.
 */

import { useRef, useState, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import {
  ROTULO_FONTE,
  ROTULO_NIVEL,
  destinoDoAlerta,
  rotuloAcessivel,
  rotuloAcessivelChamado,
  textoPrazoAlerta,
  type Alerta,
} from '../../utilitarios/alertas-regras.ts';
import { ICONE_FONTE } from './icones-alerta.ts';

interface ItemAlertaProps {
  alerta: Alerta;
  /** URL do Mapa (UF, filtro e painel de agora) para o "Voltar ao Mapa" do destino */
  voltarAoMapa: string;
  /** Mostra a UF depois da cidade (quando a lista é do Brasil todo) */
  mostrarUf?: boolean;
}

/** Foco de teclado (:focus-visible); onde o seletor não existe, conta como teclado. */
function teclado(el: HTMLElement): boolean {
  try {
    return el.matches(':focus-visible');
  } catch {
    return true;
  }
}

/** Posição do tooltip (fixa na janela, para a lista rolável não cortá-lo). */
interface PosicaoDica {
  x: number;
  y: number;
  abaixo: boolean;
}

export function ItemAlerta({ alerta, voltarAoMapa, mostrarUf = false }: ItemAlertaProps) {
  const navegar = useNavigate();
  const icone = useRef<HTMLSpanElement>(null);
  const [dica, setDica] = useState<PosicaoDica | null>(null);
  const corpo = destinoDoAlerta(alerta, voltarAoMapa);
  const chamado = alerta.chamado ? destinoDoAlerta(alerta, voltarAoMapa, true) : null;
  const nomeFonte = ROTULO_FONTE[alerta.fonte];

  const mostrarDica = () => {
    const caixa = icone.current?.getBoundingClientRect();
    if (!caixa) return;
    setDica({ x: caixa.left, y: caixa.top, abaixo: caixa.top < 40 });
  };

  // O link já abre com Enter; o Espaço também deve abrir (padrão de botão).
  const aoTeclar = (e: KeyboardEvent<HTMLAnchorElement>) => {
    if (e.key === ' ') {
      e.preventDefault();
      void navegar(corpo.para, { state: corpo.state });
    }
  };

  const local = mostrarUf ? `${alerta.cidade}/${alerta.uf}` : alerta.cidade;

  return (
    <li className={`am-alerta am-alerta--${alerta.nivel}`}>
      <span
        ref={icone}
        className="am-alerta__icone"
        role="img"
        aria-label={nomeFonte}
        onPointerEnter={(e) => e.pointerType === 'mouse' && mostrarDica()}
        onPointerLeave={() => setDica(null)}
        // O ícone fica acima do link que cobre o item (para receber o mouse): clicar nele abre também.
        onClick={() => void navegar(corpo.para, { state: corpo.state })}
      >
        <Icone name={ICONE_FONTE[alerta.fonte]} tamanho={18} />
        {dica && (
          <span
            className={`am-dica${dica.abaixo ? ' am-dica--abaixo' : ''}`}
            role="tooltip"
            aria-hidden="true"
            style={{ left: dica.x, top: dica.y }}
          >
            {nomeFonte}
          </span>
        )}
      </span>
      <div className="am-alerta__texto">
        <Link
          to={corpo.para}
          state={corpo.state}
          className="am-alerta__corpo"
          aria-label={rotuloAcessivel(alerta)}
          onKeyDown={aoTeclar}
          onFocus={(e) => {
            // Só o foco de teclado abre o tooltip; o clique não.
            if (teclado(e.currentTarget)) mostrarDica();
          }}
          onBlur={() => setDica(null)}
        >
          {alerta.titulo}
        </Link>
        <span className="am-alerta__meta">
          {alerta.lojaNome} · {local} ·{' '}
          <span className="am-alerta__prazo">{textoPrazoAlerta(alerta)}</span>
        </span>
      </div>
      <div className="am-alerta__selos">
        <span className="am-selo" aria-hidden="true">
          <i />
          {ROTULO_NIVEL[alerta.nivel]}
        </span>
        {alerta.chamado && chamado && (
          <Link
            to={chamado.para}
            state={chamado.state}
            className="am-chamado"
            aria-label={rotuloAcessivelChamado(alerta)}
          >
            {alerta.chamado.numero}
          </Link>
        )}
      </div>
      <span className="am-alerta__seta" aria-hidden="true">
        <Icone name="chevron-right" tamanho={18} />
      </span>
    </li>
  );
}
