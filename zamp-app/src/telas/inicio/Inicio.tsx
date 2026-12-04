/**
 * Tela: Início
 * Rota: /
 * Painel executivo com overview dos procedimentos, sistemas, métricas e atividades recentes
 *
 * Estrutura conforme briefing:
 * - Cabeçalho com eyebrow "Panorama" e título "Visão Executiva"
 * - Buscador (`.ask3`) com chips clicáveis
 * - 4 KPIs: Procedimentos, Gravações, Demandas, Cobertura
 * - Grid Bento (6 cards):
 *   1. Cobertura por sistema (3col×2row)
 *   2. Status dos passos (3col×2row)
 *   3. Demandas por lista (2col)
 *   4. Vistos recentemente (2col)
 *   5. Próximos prazos (2col)
 *   6. Acesso rápido (full width)
 */

import { useEffect, useState } from 'react';
import { obterTodosProcedimentos, buscarProcedimentos } from '../../servicos/procedimentos-servico';
import { listarSistemas } from '../../servicos/sistemas-servico';
import type { Procedimento } from '../../tipos/procedimento';
import type { Sistema } from '../../tipos/loja';
import Icone, { type NomeIcone } from '../../componentes/Icone';
import './inicio.css';

interface SistemaComContagem {
  sistema: Sistema;
  contagem: number;
}

interface KPIItem {
  icon: NomeIcone;
  title: string;
  value: string | number;
  subtitle: string;
  color: string;
}

export function Inicio() {
  const [procedimentos, setProcedimentos] = useState<Procedimento[]>([]);
  const [sistemasComContagem, setSistemasComContagem] = useState<SistemaComContagem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [buscaTermo, setBuscaTermo] = useState('');
  const [resultadosBusca, setResultadosBusca] = useState<Procedimento[]>([]);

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

  // Handle busca
  const handleBusca = (termo: string) => {
    setBuscaTermo(termo);
    if (termo.trim()) {
      const resultados = buscarProcedimentos(termo);
      setResultadosBusca(resultados.slice(0, 8));
    } else {
      setResultadosBusca([]);
    }
  };

  // Chips de busca rápida
  const chips = [
    'Desmobilização',
    'Projeto',
    'Abertura de loja',
    'Consultar saldo',
    'Acompanhar chamado',
  ];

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
  const totalGravacoes = 4; // Conforme briefing

  // KPIs (4 cards conforme briefing)
  const kpis: KPIItem[] = [
    {
      icon: 'list',
      title: 'Procedimentos',
      value: procedimentos.length,
      subtitle: `${procedimentos.length} no catálogo`,
      color: 'v', // violeta
    },
    {
      icon: 'play',
      title: 'Gravações',
      value: totalGravacoes,
      subtitle: 'com transcrição',
      color: 'b', // azul
    },
    {
      icon: 'task',
      title: 'Demandas',
      value: 0,
      subtitle: 'em aberto',
      color: 'm', // magenta
    },
    {
      icon: 'check',
      title: 'Cobertura',
      value: `${pctConfirmado}%`,
      subtitle: 'de passos confirmados',
      color: 'g', // verde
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
      {/* Cabeçalho (não usar <header> para evitar conflito com banner do layout) */}
      <div className="inicio-header">
        <div className="lbl3">Panorama</div>
        <h1>Visão Executiva</h1>
        <p className="inicio-subtitulo">
          Panorama do Caderno: processos, gravações, demandas e atividades do time. 04/12/2026.
        </p>
      </div>

      {/* Buscador com chips */}
      <div className="ask3">
        <svg
          className="ask-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="ask-q"
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={buscaTermo}
          onChange={(e) => handleBusca(e.target.value)}
          placeholder="O que você precisa fazer? Ex.: pedir usuário para loja nova, saldo de PEP…"
          aria-describedby="ask-hint"
          aria-controls="ask-res"
        />
        <kbd id="ask-hint">Enter abre</kbd>

        {/* Chips */}
        <div className="ask-chips">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              className="ask-chip"
              onClick={() => handleBusca(chip)}
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Resultados de busca */}
        {buscaTermo && (
          <div className="ask-res" id="ask-res">
            {resultadosBusca.length > 0 ? (
              <ul className="ask-results">
                {resultadosBusca.map((proc) => (
                  <li key={proc.id}>
                    <a href={`#/biblioteca/${proc.id}`}>{proc.name}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="ask-empty">Nenhum resultado encontrado.</div>
            )}
          </div>
        )}
      </div>

      {/* KPIs (4 cards) */}
      <section className="rd-kpis">
        {kpis.map((kpi) => (
          <div key={kpi.title} className={`rd-kpi rd-kpi-${kpi.color}`}>
            <span className={`rd-ki ${kpi.color}`}>
              <Icone name={kpi.icon} />
            </span>
            <div className="rd-kt">
              <small>{kpi.title}</small>
              <b>{kpi.value}</b>
              <em>{kpi.subtitle}</em>
            </div>
          </div>
        ))}
      </section>

      {/* Grid Bento (6 cards) */}
      <div className="bento3">
        {/* Card 1: Cobertura por sistema (3col×2row) */}
        <section className="b3-cont">
          <div className="b3-header">
            <h2>Cobertura por sistema</h2>
            <a href="#/sistemas" className="b3-link">
              Ver sistemas
            </a>
          </div>
          {sistemasComContagem.length > 0 ? (
            <>
              <div className="ring3" role="img" aria-label={`${pctConfirmado}% de cobertura`}>
                <svg viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" className="ring-background" />
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    className="ring-progress"
                    style={{
                      strokeDasharray: `${(pctConfirmado / 100) * 314} 314`,
                    }}
                  />
                  <text x="60" y="65" className="ring-text">
                    {pctConfirmado}%
                  </text>
                </svg>
              </div>
              <div className="b3-lista">
                {sistemasComContagem.map(({ sistema, contagem }) => (
                  <div key={sistema.id} className="b3-item">
                    <span className="b3-nome">{sistema.name}</span>
                    <span className="b3-num">{contagem}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="b3-vazio">Sem dados disponíveis.</p>
          )}
          <p className="b3-legenda">Passos mapeados em cada sistema.</p>
        </section>

        {/* Card 2: Status dos passos (3col×2row) */}
        <section className="b3-sys">
          <h2>Status dos passos</h2>
          <div className="dn4">
            {/* Donut chart */}
            <svg viewBox="0 0 120 120" className="donut-svg">
              <circle cx="60" cy="60" r="45" className="donut-seg donut-confirmado" />
              <circle cx="60" cy="60" r="45" className="donut-seg donut-inferido" />
              <circle cx="60" cy="60" r="45" className="donut-seg donut-pendente" />
              <text x="60" y="65" className="donut-text">
                {passosStatus.CONFIRMADO}
              </text>
            </svg>
          </div>
          <ul className="b3-legenda-status">
            <li>
              <i className="ok" />
              Confirmado <b>{passosStatus.CONFIRMADO}</b>
            </li>
            <li>
              <i className="warn" />
              Inferido <b>{passosStatus.INFERIDO}</b>
            </li>
            <li>
              <i className="bad" />
              Pendente <b>{passosStatus.PENDENTE}</b>
            </li>
          </ul>
        </section>

        {/* Card 3: Demandas por lista (2col) */}
        <section className="b3-card">
          <h2>Demandas por lista</h2>
          <a href="#/demandas" className="b3-link">
            Abrir quadro
          </a>
          <p className="b3-vazio">Nenhum quadro ainda...</p>
        </section>

        {/* Card 4: Vistos recentemente (2col) */}
        <section className="b3-card">
          <h2>Vistos recentemente</h2>
          <p className="b3-vazio">Os procedimentos que você abrir...</p>
        </section>

        {/* Card 5: Próximos prazos (2col) */}
        <section className="b3-card">
          <h2>Próximos prazos</h2>
          <a href="#/calendario" className="b3-link">
            Calendário
          </a>
          <p className="b3-vazio">Nenhum cartão em aberto...</p>
        </section>

        {/* Card 6: Acesso rápido (full width) */}
        <section className="rd-quick">
          <h2>Acesso rápido</h2>
          <div className="quick-links">
            <a href="#/biblioteca" className="quick-link">
              <Icone name="plus" />
              Novo procedimento
            </a>
            <a href="#/demandas" className="quick-link">
              <Icone name="task" />
              Demandas
            </a>
            <a href="#/gravacoes" className="quick-link">
              <Icone name="play" />
              Gravações
            </a>
            <a href="#/mapa" className="quick-link">
              <Icone name="map" />
              Mapa de lojas
            </a>
            <a href="#/sistemas" className="quick-link">
              <Icone name="project" />
              Sistemas
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Inicio;
