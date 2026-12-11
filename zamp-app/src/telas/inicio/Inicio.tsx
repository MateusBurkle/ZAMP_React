/**
 * Tela: Início
 * Rota: /
 * Painel executivo com overview dos procedimentos, sistemas, métricas e atividades recentes
 *
 * Estrutura conforme protótipo:
 * - Cabeçalho com eyebrow "Panorama" e título "Visão Executiva"
 * - Buscador (`.ask3`) com chips clicáveis
 * - 4 KPIs: Procedimentos, Gravações, Demandas, Cobertura
 * - Grid 3-cols: Cobertura por sistema, Status dos passos, Demandas por lista
 * - Grid 2-cols: Vistos recentemente, Próximos prazos
 * - Acesso rápido (full width)
 */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { obterTodosProcedimentos, buscarProcedimentos } from '../../servicos/procedimentos-servico';
import { listarSistemas } from '../../servicos/sistemas-servico';
import { listarGravacoes } from '../../servicos/gravacoes-servico';
import { listarCartoes, resumirCartoes } from '../../servicos/demandas-servico';
import { listarProcedimentosDoTime } from '../../servicos/procedimentos-time-servico';
import type { Procedimento } from '../../tipos/procedimento';
import type { Sistema } from '../../tipos/loja';
import Icone from '../../componentes/Icone';
import CartaoHojeAmanha from './CartaoHojeAmanha';
import CartaoProximasInauguracoes from './CartaoProximasInauguracoes';
import './inicio.css';

interface SistemaComContagem {
  sistema: Sistema;
  contagem: number;
  percentual: number;
}

interface SistemaMap {
  [key: string]: Sistema;
}

/** Total e cartões em aberto do indicador Demandas (resumirCartoes de demandas-servico). */
interface ResumoDemandasKpi {
  total: number;
  abertos: number;
}

/** Texto do número do indicador: "…" enquanto carrega ou se o serviço falhar (como no protótipo). */
const ESPERA = '…';

export function Inicio() {
  const [procedimentos, setProcedimentos] = useState<Procedimento[]>([]);
  const [sistemasComContagem, setSistemasComContagem] = useState<SistemaComContagem[]>([]);
  const [sistemasMap, setSistemasMap] = useState<SistemaMap>({});
  const [carregando, setCarregando] = useState(true);
  const [buscaTermo, setBuscaTermo] = useState('');
  const [resultadosBusca, setResultadosBusca] = useState<Procedimento[]>([]);
  const [listaAberta, setListaAberta] = useState(true);
  // Procedimentos do time (leitura síncrona do serviço); `null` se a leitura falhar.
  const [totalDoTime] = useState<number | null>(() => {
    try {
      return listarProcedimentosDoTime().length;
    } catch {
      return null;
    }
  });
  const [totalGravacoes, setTotalGravacoes] = useState<number | null>(null);
  const [resumoDemandas, setResumoDemandas] = useState<ResumoDemandasKpi | null>(null);
  const [falhaGravacoes, setFalhaGravacoes] = useState(false);
  const [falhaDemandas, setFalhaDemandas] = useState(false);
  const campoBuscaRef = useRef<HTMLInputElement>(null);

  // Chips fixos de sugestão
  const chips = [
    'Desmobilização',
    'Projeto',
    'Abertura de loja',
    'Consultar saldo',
    'Acompanhar chamado',
  ];

  useEffect(() => {
    const carregar = async () => {
      try {
        // Carregar procedimentos
        const procs = obterTodosProcedimentos();
        setProcedimentos(procs);

        // Carregar sistemas
        const sists = await listarSistemas();

        // Mapear sistemas por ID para acesso rápido
        const mapSistemas: SistemaMap = {};
        sists.forEach((s) => {
          mapSistemas[s.id] = s;
        });
        setSistemasMap(mapSistemas);

        // Contar procedimentos por sistema
        const contagem = new Map<string, number>();
        procs.forEach((proc) => {
          if (proc.system) {
            contagem.set(proc.system, (contagem.get(proc.system) ?? 0) + 1);
          }
        });

        // Preparar sistemas com contagem e percentual
        const totalProcedimentos = procs.length;
        const sistemasComContagem: SistemaComContagem[] = sists
          .map((s) => {
            const count = contagem.get(s.id) || 0;
            return {
              sistema: s,
              contagem: count,
              percentual: totalProcedimentos > 0 ? (count / totalProcedimentos) * 100 : 0,
            };
          })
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

  // Indicadores: cada serviço carrega à parte; uma falha só deixa o número em "…".
  useEffect(() => {
    let ativo = true;

    listarGravacoes()
      .then((lista) => {
        if (ativo) setTotalGravacoes(lista.length);
      })
      .catch(() => {
        if (ativo) setFalhaGravacoes(true);
      });

    listarCartoes()
      .then((cartoes) => {
        if (!ativo) return;
        const resumo = resumirCartoes(cartoes);
        setResumoDemandas({ total: resumo.total, abertos: resumo.abertos });
      })
      .catch(() => {
        if (ativo) setFalhaDemandas(true);
      });

    return () => {
      ativo = false;
    };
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

  // Obter status geral de um procedimento
  const obterStatusGeral = (proc: Procedimento): string => {
    if (!proc.steps || proc.steps.length === 0) return 'Sem passos';

    const validacoes = proc.steps.map((s) => s.validation || 'PENDENTE');

    if (validacoes.includes('PENDENTE')) {
      return 'Pendente validação';
    }
    if (validacoes.includes('INFERIDO')) {
      return 'Inferido';
    }
    return 'Confirmado';
  };

  // Obter nome do sistema
  const obterNomeSistema = (systemId: string): string => {
    return sistemasMap[systemId]?.name || systemId || 'Sistema';
  };

  // Handle busca
  const handleBusca = (termo: string) => {
    setBuscaTermo(termo);
    setListaAberta(true);
    if (termo.trim()) {
      const resultados = buscarProcedimentos(termo);
      setResultadosBusca(resultados.slice(0, 8));
    } else {
      setResultadosBusca([]);
    }
  };

  // Dados calculados
  const passosStatus = contarPassosPorValidacao();
  const totalPassos = passosStatus.CONFIRMADO + passosStatus.INFERIDO + passosStatus.PENDENTE || 1;
  const pctConfirmado = Math.round((passosStatus.CONFIRMADO / totalPassos) * 100);
  const totalCatalogo = procedimentos.length;
  const totalProcedimentos = totalDoTime === null ? null : totalCatalogo + totalDoTime;
  const numeroProcedimentos = totalProcedimentos === null ? ESPERA : String(totalProcedimentos);
  const numeroGravacoes = totalGravacoes === null ? ESPERA : String(totalGravacoes);
  const numeroDemandas = resumoDemandas === null ? ESPERA : String(resumoDemandas.total);
  const textoDemandas = resumoDemandas
    ? `${resumoDemandas.abertos} em aberto`
    : falhaDemandas
      ? 'indisponível'
      : 'carregando';
  // Nome acessível do número: o valor, "carregando" ou "indisponível" (quando o serviço falhou).
  const rotuloNumero = (n: string, falhou: boolean) =>
    n !== ESPERA ? n : falhou ? 'indisponível' : 'carregando';

  if (carregando) {
    return (
      <section className="rd-home">
        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--muted-foreground)' }}>
          Carregando panorama...
        </div>
      </section>
    );
  }

  // Circumferência do SVG: r="60" => 2π*60 ≈ 376.99
  const circunferencia = 376.99;
  const dashConfirmado = (passosStatus.CONFIRMADO / totalPassos) * circunferencia;
  const dashInferido = (passosStatus.INFERIDO / totalPassos) * circunferencia;

  return (
    <section className="rd-home">
      {/* Cabeçalho */}
      <header className="h4x ini-cab" role="region" aria-label="Visão Executiva">
        <div>
          <div className="lbl3 ini-cab__rotulo">Panorama</div>
          <h1>Visão Executiva</h1>
          <p>Panorama do Caderno: processos, gravações, demandas e atividades do time.</p>
        </div>
      </header>

      {/* Buscador */}
      <div
        className="rd-box rd-ask"
        onKeyDown={(e) => {
          if (e.key === 'Escape' && buscaTermo && listaAberta) {
            e.preventDefault();
            setListaAberta(false);
            campoBuscaRef.current?.focus();
          }
        }}
      >
        <div className="ask3">
          <label htmlFor="ask-q" className="sr3">
            Descreva o que você precisa fazer
          </label>
          <Icone name="search" tamanho={20} className="ask3-icone" />
          <input
            id="ask-q"
            ref={campoBuscaRef}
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
        </div>

        {/* Chips */}
        <div className="ask-chips" aria-label="Sugestões">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              className="chip3"
              onClick={() => handleBusca(chip)}
              data-ask={chip.toLowerCase().replace(/\s+/g, '-')}
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Resultados */}
        <div id="ask-res" aria-live="polite">
          {listaAberta && buscaTermo && resultadosBusca.length > 0 && (
            <div className="ax-list">
              {resultadosBusca.map((proc) => {
                const sistemaNome = obterNomeSistema(proc.system);
                const statusGeral = obterStatusGeral(proc);
                const numPassos = proc.steps?.length || 0;

                return (
                  <article key={proc.id} className="ax">
                    <span className="ax-ic" title={sistemaNome}>
                      {sistemaNome.substring(0, 2).toUpperCase() || 'XX'}
                    </span>
                    <div className="ax-tx">
                      <b>{proc.name}</b>
                      <small>
                        {sistemaNome} · {numPassos} {numPassos === 1 ? 'passo' : 'passos'} ·{' '}
                        {statusGeral}
                      </small>
                      <span className="ax-why">Encontrado no nome</span>
                    </div>
                    <Link to={`/biblioteca/${proc.id}`} className="btn3">
                      Abrir
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
          {listaAberta && buscaTermo && resultadosBusca.length === 0 && (
            <div className="ax-none">Nenhum resultado encontrado.</div>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="rd-kpis">
        <Link
          to="/biblioteca"
          className="rd-kpi rd-kpi-link"
          aria-label={`Procedimentos: ${rotuloNumero(numeroProcedimentos, totalDoTime === null)}, ver biblioteca`}
        >
          <span className="ini-icone-caixa ini-tom--primaria" aria-hidden="true">
            <Icone name="lista-marcadores" tamanho={20} />
          </span>
          <div className="rd-kt">
            <small>Procedimentos</small>
            <b>{numeroProcedimentos}</b>
            <em>
              {totalCatalogo} do catálogo · {totalDoTime ?? ESPERA} do time
            </em>
          </div>
        </Link>

        <Link
          to="/gravacoes"
          className="rd-kpi rd-kpi-link"
          aria-label={`Gravações: ${rotuloNumero(numeroGravacoes, falhaGravacoes)}, ver gravações`}
        >
          <span className="ini-icone-caixa ini-tom--info" aria-hidden="true">
            <Icone name="video" tamanho={20} />
          </span>
          <div className="rd-kt">
            <small>Gravações</small>
            <b>{numeroGravacoes}</b>
            <em>como fonte dos processos</em>
          </div>
        </Link>

        <Link
          to="/demandas"
          className="rd-kpi rd-kpi-link"
          aria-label={`Demandas: ${rotuloNumero(numeroDemandas, falhaDemandas)}, ver demandas`}
        >
          <span className="ini-icone-caixa ini-tom--aviso" aria-hidden="true">
            <Icone name="kanban" tamanho={20} />
          </span>
          <div className="rd-kt">
            <small>Demandas</small>
            <b>{numeroDemandas}</b>
            <em>{textoDemandas}</em>
          </div>
        </Link>

        <div className="rd-kpi">
          <span className="ini-icone-caixa ini-tom--sucesso" aria-hidden="true">
            <Icone name="pie-chart" tamanho={20} />
          </span>
          <div className="rd-kt">
            <small>Cobertura</small>
            <b>{pctConfirmado}%</b>
            <em>dos passos confirmados</em>
          </div>
        </div>
      </div>

      {/* Hoje e amanhã e Próximas inaugurações (5.5) */}
      <CartaoHojeAmanha />
      <CartaoProximasInauguracoes />

      {/* Grid 3 colunas */}
      <div className="rd-g3">
        {/* Card 1: Cobertura por sistema */}
        <section className="rd-box">
          <h2>
            <span className="ini-icone-caixa ini-tom--primaria" aria-hidden="true">
              <Icone name="sys" tamanho={20} />
            </span>
            Cobertura por sistema
            <Link to="/sistemas">Ver sistemas</Link>
          </h2>
          <ul className="rd-bars">
            {sistemasComContagem.map(({ sistema, contagem, percentual }) => (
              <li key={sistema.id}>
                <span className="rd-bn" title={sistema.name}>
                  {sistema.name}
                </span>
                <span className="rd-bt">
                  <i style={{ width: `${percentual}%` }} />
                </span>
                <b>{contagem}</b>
              </li>
            ))}
          </ul>
          <p className="cap3">Passos mapeados em cada sistema.</p>
        </section>

        {/* Card 2: Status dos passos */}
        <section className="rd-box">
          <h2>
            <span className="ini-icone-caixa ini-tom--sucesso" aria-hidden="true">
              <Icone name="clipboard-check" tamanho={20} />
            </span>
            Status dos passos
          </h2>
          <div className="rd-don">
            <svg
              className="dn4"
              viewBox="0 0 160 160"
              role="img"
              aria-label={`${passosStatus.CONFIRMADO} passos confirmados, ${passosStatus.INFERIDO} inferidos e ${passosStatus.PENDENTE} pendentes de ${totalPassos}`}
            >
              <g transform="rotate(-90 80 80)">
                <circle
                  className="ok"
                  r="60"
                  cx="80"
                  cy="80"
                  strokeDasharray={`${dashConfirmado} ${circunferencia}`}
                  strokeDashoffset="0"
                >
                  <title>
                    {passosStatus.CONFIRMADO} confirmados ({pctConfirmado}%)
                  </title>
                </circle>
                <circle
                  className="warn"
                  r="60"
                  cx="80"
                  cy="80"
                  strokeDasharray={`${dashInferido} ${circunferencia}`}
                  strokeDashoffset={`-${dashConfirmado}`}
                >
                  <title>
                    {passosStatus.INFERIDO} inferidos (
                    {Math.round((passosStatus.INFERIDO / totalPassos) * 100)}%)
                  </title>
                </circle>
                <circle
                  className="bad"
                  r="60"
                  cx="80"
                  cy="80"
                  strokeDasharray={`${(passosStatus.PENDENTE / totalPassos) * circunferencia} ${circunferencia}`}
                  strokeDashoffset={`-${dashConfirmado + dashInferido}`}
                >
                  <title>
                    {passosStatus.PENDENTE} pendente (
                    {Math.round((passosStatus.PENDENTE / totalPassos) * 100)}%)
                  </title>
                </circle>
              </g>
              <text x="80" y="78" textAnchor="middle" className="dn-v">
                {pctConfirmado}%
              </text>
              <text x="80" y="98" textAnchor="middle" className="dn-l">
                confirmados
              </text>
            </svg>
            <ul className="rd-lg">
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
          </div>
        </section>

        {/* Card 3: Demandas por lista */}
        <section className="rd-box">
          <h2>
            <span className="ini-icone-caixa ini-tom--aviso" aria-hidden="true">
              <Icone name="kanban" tamanho={20} />
            </span>
            Demandas por lista
            <Link to="/demandas">Abrir quadro</Link>
          </h2>
          <p className="cap3">Nenhum quadro ainda. Crie o primeiro em Demandas.</p>
        </section>
      </div>

      {/* Grid 2 colunas */}
      <div className="rd-g2">
        {/* Card 4: Vistos recentemente */}
        <section className="rd-box">
          <h2>
            <span className="ini-icone-caixa ini-tom--neutro" aria-hidden="true">
              <Icone name="clock" tamanho={20} />
            </span>
            Vistos recentemente
          </h2>
          <p className="cap3">
            Os procedimentos que você abrir aparecem aqui. A lista fica só neste navegador.
          </p>
        </section>

        {/* Card 5: Próximos prazos */}
        <section className="rd-box">
          <h2>
            <span className="ini-icone-caixa ini-tom--info" aria-hidden="true">
              <Icone name="calendar-days" tamanho={20} />
            </span>
            Próximos prazos
            <Link to="/demandas">Calendário</Link>
          </h2>
          <p className="cap3">Nenhum cartão em aberto com prazo.</p>
        </section>
      </div>

      {/* Acesso Rápido */}
      <section className="rd-box">
        <h2>
          <span className="ini-icone-caixa ini-tom--primaria" aria-hidden="true">
            <Icone name="arrow" tamanho={20} />
          </span>
          Acesso rápido
        </h2>
        <div className="rd-quick">
          <Link to="/cadastro" className="quick-link">
            <Icone name="arquivo" tamanho={20} />
            <span>Novo procedimento</span>
          </Link>
          <Link to="/lojas" className="quick-link">
            <Icone name="store" tamanho={20} />
            <span>Lojas</span>
          </Link>
          <Link to="/agenda-fornecedores" className="quick-link">
            <Icone name="calendar-days" tamanho={20} />
            <span>Agenda</span>
          </Link>
          <Link to="/mapa" className="quick-link">
            <Icone name="map" tamanho={20} />
            <span>Mapa de lojas</span>
          </Link>
          <Link to="/implantacoes" className="quick-link">
            <Icone name="rocket" tamanho={20} />
            <span>Implantações</span>
          </Link>
          <Link to="/importar" className="quick-link">
            <Icone name="table" tamanho={20} />
            <span>Importar lojas</span>
          </Link>
          <Link to="/biblioteca" className="quick-link">
            <Icone name="book" tamanho={20} />
            <span>Biblioteca</span>
          </Link>
        </div>
      </section>
    </section>
  );
}

export default Inicio;
