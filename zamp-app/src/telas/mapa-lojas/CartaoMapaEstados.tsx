/**
 * Cartão do mapa (5.7c): o mapa do Brasil real (componentes/MapaBrasil) com a legenda de faixas.
 * É o ÚNICO mapa da tela. O modo define o tom e o que se conta por estado: "lojas" (azul, lojas
 * por estado; também com os KPIs Estados atendidos, Ativas e Em implantação), "vencido"
 * (vermelho, alertas vencidos) e "breve" (marrom, alertas que vencem em breve). Clicar num estado
 * o escolhe; clicar de novo o desmarca (a tela decide).
 */

import Icone from '../../componentes/Icone.tsx';
import { LegendaMapa, MapaBrasil, type TomMapa } from '../../componentes/MapaBrasil.tsx';
import type { NivelAlerta } from '../../utilitarios/alertas-regras.ts';

export type ModoMapa = 'lojas' | NivelAlerta;

interface TextosModo {
  titulo: string;
  sub: string;
  subCompacto: string;
  legenda: string;
  semFaixa: string;
  unidade: readonly [string, string];
  tom: TomMapa;
}

const TEXTOS: Record<ModoMapa, TextosModo> = {
  lojas: {
    titulo: 'Lojas por estado',
    sub: 'Clique em um estado para ver as lojas dele',
    subCompacto: 'Toque em um estado para ver as lojas dele',
    legenda: 'Lojas:',
    semFaixa: 'Sem lojas',
    unidade: ['loja', 'lojas'],
    tom: 'azul',
  },
  vencido: {
    titulo: 'Vencidos por estado',
    sub: 'Clique em um estado para ver os alertas vencidos dele',
    subCompacto: 'Toque em um estado para ver os alertas vencidos',
    legenda: 'Vencidos:',
    semFaixa: 'Sem vencidos',
    unidade: ['alerta vencido', 'alertas vencidos'],
    tom: 'vermelho',
  },
  breve: {
    titulo: 'Vence em breve por estado',
    sub: 'Clique em um estado para ver os alertas que vencem em breve',
    subCompacto: 'Toque em um estado para ver os alertas que vencem em breve',
    legenda: 'Vence em breve:',
    semFaixa: 'Sem alertas',
    unidade: ['alerta que vence em breve', 'alertas que vencem em breve'],
    tom: 'marrom',
  },
};

interface CartaoMapaEstadosProps {
  modo: ModoMapa;
  /** Número no estado: lojas (modo "lojas") ou alertas do nível (demais modos) */
  contagemPorUf: Readonly<Record<string, number>>;
  ufAtual: string;
  onEscolherUf: (uf: string) => void;
  /** Celular: "Toque em..." no lugar de "Clique em..." */
  compacto?: boolean;
}

export function CartaoMapaEstados({
  modo,
  contagemPorUf,
  ufAtual,
  onEscolherUf,
  compacto = false,
}: CartaoMapaEstadosProps) {
  const t = TEXTOS[modo];
  return (
    <section className="am-cartao am-cartao--mapa" aria-labelledby="am-mapa-titulo">
      <div className="am-cartao__cab">
        <span className="am-icone-caixa" aria-hidden="true">
          <Icone name="map-pin" tamanho={20} />
        </span>
        <div>
          <h2 id="am-mapa-titulo" className="am-cartao__titulo">
            {t.titulo}
          </h2>
          <p className="am-cartao__sub">{compacto ? t.subCompacto : t.sub}</p>
        </div>
      </div>

      <LegendaMapa titulo={t.legenda} tom={t.tom} rotuloSem={t.semFaixa} />

      <div className="am-mapa">
        <MapaBrasil
          contagem={contagemPorUf}
          unidade={t.unidade}
          tom={t.tom}
          ufSelecionada={ufAtual}
          onEscolherUf={onEscolherUf}
          semLegenda
        />
      </div>
    </section>
  );
}
