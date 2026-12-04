/**
 * Componente que exibe 9 cards com métricas de status das implantações
 *
 * KPIs:
 * 1. Em aberto - lojas com situacao === 'implantacao'
 * 2. Ativas - lojas com situacao_impl === 'ativa'
 * 3-5. Inaugurações em 7/15/30 dias
 * 6. Em risco ou escaladas
 * 7. Pendências vencidas
 * 8. Pendências pós-inaug.
 * 9. Itens de atenção
 */

import Icone from '../../componentes/Icone.tsx';
import type { NomeIcone } from '../../componentes/Icone.tsx';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';
import {
  contarLojasAbertas,
  contarLojasAtivas,
  contarLojasPorPrazo,
  contarPendenciasVencidas,
  contarPendenciasPosPosInauguracao,
  contarItensAtencao,
} from './implantacoes-utilitarios.ts';
import './kpis-status.css';

interface KpisStatusProps {
  lojas: Loja[];
  pendencias: PendenciaImplantacao[];
}

interface KpiCard {
  icone: NomeIcone;
  titulo: string;
  valor: number;
  cor: string;
}

export function KpisStatus({ lojas, pendencias }: KpisStatusProps) {
  const lojasAbertas = lojas.filter((l) => l.situacao === 'implantacao' && l.etapa);

  // Mapear cores: purple → v, gray → g, blue → b, red → r, orange → o, magenta → m
  const corParaClasse = (cor: string): string => {
    const mapa: { [key: string]: string } = {
      'purple': 'v',
      'gray': 'g',
      'blue': 'b',
      'red': 'r',
      'orange': 'o',
      'magenta': 'm',
      'green': 'g',
    };
    return mapa[cor] || 'v';
  };

  const kpis: KpiCard[] = [
    {
      icone: 'tpl',
      titulo: 'Em aberto',
      valor: contarLojasAbertas(lojas),
      cor: 'purple',
    },
    {
      icone: 'play',
      titulo: 'Ativas',
      valor: contarLojasAtivas(lojas),
      cor: 'gray',
    },
    {
      icone: 'calendar',
      titulo: 'Inauguram em 7 dias',
      valor: contarLojasPorPrazo(lojasAbertas, 7),
      cor: 'blue',
    },
    {
      icone: 'calendar',
      titulo: 'Inauguram em 15 dias',
      valor: contarLojasPorPrazo(lojasAbertas, 15),
      cor: 'blue',
    },
    {
      icone: 'calendar',
      titulo: 'Inauguram em 30 dias',
      valor: contarLojasPorPrazo(lojasAbertas, 30),
      cor: 'blue',
    },
    {
      icone: 'flag',
      titulo: 'Em risco ou escaladas',
      valor: lojasAbertas.filter((l) => l.risco === 'alto' || l.escalada).length,
      cor: 'red',
    },
    {
      icone: 'clock',
      titulo: 'Pendências vencidas',
      valor: contarPendenciasVencidas(pendencias),
      cor: contarPendenciasVencidas(pendencias) > 0 ? 'red' : 'orange',
    },
    {
      icone: 'list',
      titulo: 'Pendências pós-inaug.',
      valor: contarPendenciasPosPosInauguracao(pendencias, lojas),
      cor: 'magenta',
    },
    {
      icone: 'alert',
      titulo: 'Itens de atenção',
      valor: contarItensAtencao(lojasAbertas),
      cor: contarItensAtencao(lojasAbertas) > 0 ? 'red' : 'green',
    },
  ];

  return (
    <div className="imp-kp">
      {kpis.map((kpi, idx) => (
        <div key={idx} className="rd-kpi">
          <span className={`rd-ki ${corParaClasse(kpi.cor)}`}>
            <Icone name={kpi.icone} />
          </span>
          <div className="rd-kt">
            <small>{kpi.titulo}</small>
            <b>{kpi.valor}</b>
          </div>
        </div>
      ))}
    </div>
  );
}
