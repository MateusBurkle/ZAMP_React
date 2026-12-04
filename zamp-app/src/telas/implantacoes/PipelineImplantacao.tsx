/**
 * Componente PipelineImplantacao: Gráfico das etapas de implantação
 *
 * Funcionalidade:
 * - Conta lojas por etapa
 * - Exibe barras horizontais com proporção de lojas
 * - Exibe donut chart com proporção total
 * - Cores por etapa conforme protocolo
 */

import { useMemo } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Loja, EtapaImplantacao } from '../../tipos/loja.ts';
import { ETAPAS_IMPLANTACAO } from '../../tipos/loja.ts';
import './pipeline-implantacao.css';

interface PipelineImplantacaoProps {
  lojas: Loja[];
}

// Cores das etapas conforme o protótipo
const CORES_ETAPAS: Record<EtapaImplantacao, string> = {
  planejamento: '#8B7DFF',
  aprovacao: '#5B8CFF',
  obras: '#B15CFF',
  equipamentos: '#2FB4FF',
  pre_inauguracao: '#16C5C0',
  pos_inauguracao: '#12B981',
};

export function PipelineImplantacao({ lojas }: PipelineImplantacaoProps) {
  // Conta lojas por etapa
  const contagemPorEtapa = useMemo(() => {
    const contagem: Record<EtapaImplantacao, number> = {
      planejamento: 0,
      aprovacao: 0,
      obras: 0,
      equipamentos: 0,
      pre_inauguracao: 0,
      pos_inauguracao: 0,
    };

    lojas.forEach((l) => {
      if (l.etapa) {
        contagem[l.etapa]++;
      }
    });

    return contagem;
  }, [lojas]);

  const totalLojas = useMemo(
    () => Object.values(contagemPorEtapa).reduce((a, b) => a + b, 0),
    [contagemPorEtapa],
  );

  // Dados para o gráfico de barras
  const dadosBarras = useMemo(
    () =>
      ETAPAS_IMPLANTACAO.map(([chave, label]) => ({
        chave,
        label,
        valor: contagemPorEtapa[chave],
        percentual: totalLojas ? Math.round((contagemPorEtapa[chave] / totalLojas) * 100) : 0,
        cor: CORES_ETAPAS[chave],
      })),
    [contagemPorEtapa, totalLojas],
  );

  // Calcula pontos para o donut chart
  const DonutChart = () => {
    const raio = 45;
    const circunferencia = 2 * Math.PI * raio;
    let cumulativo = 0;

    const segmentos = dadosBarras.filter((d) => d.valor > 0).map((d) => {
      const percentual = totalLojas ? d.valor / totalLojas : 0;
      const comprimento = circunferencia * percentual;
      const offset = cumulativo;
      cumulativo += comprimento;

      return {
        offset,
        comprimento,
        cor: d.cor,
        percentual: Math.round(percentual * 100),
        valor: d.valor,
      };
    });

    return (
      <svg className="pipeline-donut" viewBox="0 0 200 200">
        <circle
          cx="100"
          cy="100"
          r={raio}
          fill="none"
          stroke="var(--cor-suave)"
          strokeWidth="8"
        />
        {segmentos.map((seg, idx) => (
          <circle
            key={idx}
            cx="100"
            cy="100"
            r={raio}
            fill="none"
            stroke={seg.cor}
            strokeWidth="8"
            strokeDasharray={seg.comprimento}
            strokeDashoffset={-seg.offset}
            strokeLinecap="round"
            style={{ transform: 'rotate(-90deg)', transformOrigin: '100px 100px' }}
          />
        ))}
        <text x="100" y="105" textAnchor="middle" className="pipeline-donut__texto">
          {totalLojas}
        </text>
      </svg>
    );
  };

  return (
    <section className="pipeline-implantacao">
      <h2>
        <Icone name="project" /> Pipeline de implantação
      </h2>

      <div className="pipeline-container">
        <div className="pipeline-barras">
          <ul className="pipeline-lista">
            {dadosBarras.map((etapa) => (
              <li key={etapa.chave} className="pipeline-item">
                <span className="pipeline-item__label">{etapa.label}</span>
                <div className="pipeline-item__barra-container">
                  <div
                    className="pipeline-item__barra"
                    style={{
                      width: `${Math.max(3, etapa.percentual)}%`,
                      backgroundColor: etapa.cor,
                    }}
                  />
                </div>
                <span className="pipeline-item__info">
                  <strong>{etapa.valor}</strong>
                  <span className="pipeline-item__percentual">({etapa.percentual}%)</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pipeline-donut-container">
          {totalLojas > 0 ? (
            DonutChart()
          ) : (
            <div className="pipeline-vazio">
              <p>Nenhuma loja em implantação</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
