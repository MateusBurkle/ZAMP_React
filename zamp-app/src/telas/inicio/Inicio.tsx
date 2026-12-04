/**
 * Tela: Início
 * Rota: /
 * Painel executivo com overview dos procedimentos, sistemas, métricas e atividades recentes
 *
 * Componentes:
 * - Título e subtítulo da página
 * - KPIs (procedimentos, sistemas com cobertura, confirmação de passos)
 * - Cards de cobertura por sistema (top 6)
 * - Status dos passos (donut chart)
 * - Procedimentos recentes
 * - Acesso rápido
 */

import { useEffect, useState } from 'react';
import { obterTodosProcedimentos } from '../../servicos/procedimentos-servico';
import { listarSistemas } from '../../servicos/sistemas-servico';
import type { Procedimento } from '../../tipos/procedimento';
import type { Sistema } from '../../tipos/loja';
import './inicio.css';

interface KPI {
  icon: string;
  title: string;
  value: string | number;
  subtitle: string;
  color: 'success' | 'primary' | 'warning';
}

interface SistemaComContagem {
  sistema: Sistema;
  contagem: number;
}

export function Inicio() {
  const [procedimentos, setProcedimentos] = useState<Procedimento[]>([]);
  const [sistemasComContagem, setSistemasComContagem] = useState<SistemaComContagem[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const carregar = async () => {
      try {
        // Carregar procedimentos
        const procs = obterTodosProcedimentos();
        setProcedimentos(procs);

        // Carregar sistemas
        const sists = await listarSistemas();

        // Contar procedimentos por sistema
        const contagem = new Map<string, number>();
        procs.forEach((proc) => {
          if (proc.system) {
            contagem.set(proc.system, (contagem.get(proc.system) ?? 0) + 1);
          }
        });

        // Preparar sistemas com contagem
        const sistemasComContagem: SistemaComContagem[] = sists
          .map((s) => ({
            sistema: s,
            contagem: contagem.get(s.id) || 0,
          }))
          .filter((x) => x.contagem > 0)
          .sort((a, b) => b.contagem - a.contagem)
          .slice(0, 6);

        setSistemasComContagem(sistemasComContagem);
        setCarregando(false);
      } catch {
        // Em caso de erro, ainda permite a visualização com dados parciais
        setCarregando(false);
      }
    };

    carregar();
  }, []);

  // Calcular status dos passos
  const contarPassosPorValidacao = () => {
    const contagem = { CONFIRMADO: 0, INFERIDO: 0, PENDENTE: 0 };
    procedimentos.forEach((proc) => {
      proc.steps?.forEach((passo) => {
        const val = (passo.validation || 'PENDENTE') as keyof typeof contagem;
        if (val in contagem) {
          contagem[val]++;
        }
      });
    });
    return contagem;
  };

  const passosStatus = contarPassosPorValidacao();
  const totalPassos = passosStatus.CONFIRMADO + passosStatus.INFERIDO + passosStatus.PENDENTE || 1;
  const pctConfirmado = Math.round((passosStatus.CONFIRMADO / totalPassos) * 100);

  // KPIs
  const kpis: KPI[] = [
    {
      icon: 'list',
      title: 'Procedimentos',
      value: procedimentos.length,
      subtitle: `${procedimentos.length} do catálogo`,
      color: 'primary',
    },
    {
      icon: 'check',
      title: 'Cobertura',
      value: `${pctConfirmado}%`,
      subtitle: 'dos passos confirmados',
      color: 'success',
    },
    {
      icon: 'cpu',
      title: 'Sistemas',
      value: sistemasComContagem.length,
      subtitle: 'com procedimentos mapeados',
      color: 'warning',
    },
  ];

  if (carregando) {
    return (
      <div className="inicio-container">
        <div className="inicio-carregando">Carregando panorama...</div>
      </div>
    );
  }

  return (
    <div className="inicio-container">
      {/* Cabeçalho */}
      <header className="inicio-header">
        <div>
          <h1>Panorama</h1>
          <p className="inicio-subtitulo">
            Visão Executiva: processos, sistemas, cobertura e atividades do time
          </p>
        </div>
      </header>

      {/* KPIs */}
      <section className="inicio-kpis">
        {kpis.map((kpi) => (
          <div key={kpi.title} className={`inicio-kpi inicio-kpi-${kpi.color}`}>
            <div className="inicio-kpi-numero">{kpi.value}</div>
            <div className="inicio-kpi-titulo">{kpi.title}</div>
            <div className="inicio-kpi-subtitulo">{kpi.subtitle}</div>
          </div>
        ))}
      </section>

      {/* Grid de cards */}
      <div className="inicio-grid-3">
        {/* Cobertura por sistema */}
        <section className="inicio-box">
          <div className="inicio-box-header">
            <h2>Cobertura por sistema</h2>
            <a href="#/sistemas" className="inicio-link">
              Ver sistemas
            </a>
          </div>
          {sistemasComContagem.length > 0 ? (
            <div className="inicio-lista-sistemas">
              {sistemasComContagem.map(({ sistema, contagem }) => (
                <div key={sistema.id} className="inicio-sistema-item">
                  <div className="inicio-sistema-nome">{sistema.name}</div>
                  <div className="inicio-sistema-barra">
                    <div
                      className="inicio-sistema-barra-preenchida"
                      style={{
                        width: `${sistemasComContagem[0] ? Math.min((contagem / sistemasComContagem[0].contagem) * 100, 100) : 0}%`,
                      }}
                    />
                  </div>
                  <div className="inicio-sistema-numero">{contagem} passos</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="inicio-vazio">Sem dados disponíveis.</p>
          )}
          <p className="inicio-legenda">Passos mapeados em cada sistema.</p>
        </section>

        {/* Status dos passos */}
        <section className="inicio-box">
          <h2>Status dos passos</h2>
          <div className="inicio-status-visual">
            <div className="inicio-status-numero">{pctConfirmado}%</div>
            <div className="inicio-status-label">Confirmados</div>
          </div>
          <ul className="inicio-lista-status">
            <li>
              <i className="inicio-badge inicio-confirmado" />
              Confirmado <b>{passosStatus.CONFIRMADO}</b>
            </li>
            <li>
              <i className="inicio-badge inicio-inferido" />
              Inferido <b>{passosStatus.INFERIDO}</b>
            </li>
            <li>
              <i className="inicio-badge inicio-pendente" />
              Pendente <b>{passosStatus.PENDENTE}</b>
            </li>
          </ul>
        </section>

        {/* Procedimentos recentes */}
        <section className="inicio-box">
          <h2>Procedimentos recentes</h2>
          {procedimentos.length > 0 ? (
            <ul className="inicio-lista">
              {procedimentos.slice(0, 5).map((proc) => (
                <li key={proc.id}>
                  <a href={`#/biblioteca/${proc.id}`}>
                    <span className="inicio-proc-nome">{proc.name}</span>
                    <small>{proc.system || 'Sistema não mapeado'}</small>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="inicio-vazio">Nenhum procedimento disponível.</p>
          )}
        </section>
      </div>

      {/* Acesso rápido */}
      <section className="inicio-box inicio-box-atalhos">
        <h2>Acesso rápido</h2>
        <div className="inicio-atalhos">
          <a href="#/biblioteca" className="inicio-atalho">
            <span className="inicio-atalho-icone">📚</span>
            <span>Biblioteca</span>
          </a>
          <a href="#/sistemas" className="inicio-atalho">
            <span className="inicio-atalho-icone">🖥️</span>
            <span>Sistemas</span>
          </a>
          <a href="#/implantacoes" className="inicio-atalho">
            <span className="inicio-atalho-icone">🏗️</span>
            <span>Implantações</span>
          </a>
          <a href="#/mapa" className="inicio-atalho">
            <span className="inicio-atalho-icone">🗺️</span>
            <span>Mapa de lojas</span>
          </a>
        </div>
      </section>
    </div>
  );
}

export default Inicio;
