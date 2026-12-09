/**
 * Um alerta da lista: o corpo é um link para o destino da fonte (pendência, item de checklist,
 * agendamento ou prazo calculado) e o selo do chamado (CH-xxxx, só em itens do checklist com
 * chamado) é um segundo link, para o item do chamado. Foco visível (anel de 2px primário), hover
 * e pressionado no item inteiro; Enter e Espaço abrem (link nativo e `role` do teclado).
 */

import type { KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import {
  ROTULO_FONTE,
  ROTULO_NIVEL,
  destinoDoAlerta,
  rotuloAcessivel,
  rotuloAcessivelChamado,
  textoPrazoAlerta,
  type Alerta,
  type FonteAlerta,
} from '../../utilitarios/alertas-regras.ts';

const ICONE: Record<FonteAlerta, NomeIcone> = {
  pendencia: 'flag',
  checklist: 'task',
  agendamento: 'calendar',
  prazo: 'clock',
};

interface ItemAlertaProps {
  alerta: Alerta;
  /** URL do Mapa (UF, filtro e painel de agora) para o "Voltar ao Mapa" do destino */
  voltarAoMapa: string;
}

export function ItemAlerta({ alerta, voltarAoMapa }: ItemAlertaProps) {
  const navegar = useNavigate();
  const corpo = destinoDoAlerta(alerta, voltarAoMapa);
  const chamado = alerta.chamado ? destinoDoAlerta(alerta, voltarAoMapa, true) : null;

  // O link já abre com Enter; o Espaço também deve abrir (padrão de botão).
  const aoTeclar = (e: KeyboardEvent<HTMLAnchorElement>) => {
    if (e.key === ' ') {
      e.preventDefault();
      void navegar(corpo.para, { state: corpo.state });
    }
  };

  return (
    <li className={`am-alerta am-alerta--${alerta.nivel}`}>
      <span className="am-alerta__icone" aria-hidden="true">
        <Icone name={ICONE[alerta.fonte]} tamanho={20} />
      </span>
      <div className="am-alerta__texto">
        <span className="am-alerta__fonte">{ROTULO_FONTE[alerta.fonte]}</span>
        <Link
          to={corpo.para}
          state={corpo.state}
          className="am-alerta__corpo"
          aria-label={rotuloAcessivel(alerta)}
          onKeyDown={aoTeclar}
        >
          {alerta.titulo}
        </Link>
        <span className="am-alerta__prazo">{textoPrazoAlerta(alerta)}</span>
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
