/**
 * Corpo do Mapa de lojas com alertas (5.7 e 5.7b): linha de totais (os KPIs de lojas, entregues
 * pela tela, e os totais Vencidos / Vence em breve, que são o filtro), cartão do mapa do Brasil
 * ("Lojas por estado") ao lado de "Estados com alertas", e a linha de baixo com o painel de lojas
 * (entregue pela tela) e "Alertas em <estado>". A UF e o filtro ficam na URL
 * (?uf=SP&nivel=vencido), para o "Voltar ao Mapa" dos destinos reabrir o Mapa exatamente como o
 * usuário o deixou. No celular (até 1279px) o painel de alertas vira um botão fixo que o abre em
 * tela cheia (?painel=1).
 *
 * Carrega os alertas pelo serviço de alertas e recarrega quando `versao` muda (após gravações da
 * tela). Estados: carregando (esqueletos), erro (mensagem por seção, sem esconder o resto), vazio
 * geral e estado sem alerta.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { nomeDoEstado, plural } from '../../componentes/mapa-brasil-contornos.ts';
import { carregarAlertas, type DadosAlertas } from '../../servicos/alertas-servico.ts';
import {
  UF_TODOS,
  agruparPorEstado,
  agruparPorLoja,
  contar,
  estadosComNivel,
  filtrarPorNivel,
  lerEstadoMapa,
  urlDoMapa,
  type NivelAlerta,
} from '../../utilitarios/alertas-regras.ts';
import { CartaoMapaEstados } from './CartaoMapaEstados.tsx';
import { EstadosAlertas } from './EstadosAlertas.tsx';
import { FaixaAlertas } from './FaixaAlertas.tsx';
import { PainelAlertas } from './PainelAlertas.tsx';
import { useCompacto } from './useCompacto.ts';
import './alertas-mapa.css';

type Carga =
  { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; dados: DadosAlertas };

const SEM_ALERTAS: DadosAlertas['alertas'] = [];

interface SecaoAlertasProps {
  /** Muda a cada gravação da tela (cadastro, edição, exclusão): recarrega os alertas */
  versao?: number;
  /** Cartões de resumo das lojas (ao lado dos totais de alertas); `abrirEstados` abre os 27 estados */
  resumoLojas?: (acoes: { abrirEstados: () => void }) => ReactNode;
  /** Cartão "Lojas em <estado>" (primeira coluna da linha de baixo) */
  painelLojas?: (contexto: { uf: string; limparUf: () => void }) => ReactNode;
}

export function SecaoAlertas({ versao = 0, resumoLojas, painelLojas }: SecaoAlertasProps) {
  const [params, setParams] = useSearchParams();
  const url = lerEstadoMapa(params);
  const compacto = useCompacto();
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [listaCompleta, setListaCompleta] = useState(false);
  const [pedidoFoco, setPedidoFoco] = useState(0);
  const listaEstados = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let ativo = true;
    carregarAlertas().then(
      (dados) => {
        if (ativo) setCarga({ estado: 'pronto', dados });
      },
      () => {
        if (ativo) setCarga({ estado: 'erro' });
      },
    );
    return () => {
      ativo = false;
    };
  }, [versao]);

  // KPI "Estados atendidos": abre os 27 estados, rola até a lista e leva o foco a ela.
  useEffect(() => {
    if (!pedidoFoco) return;
    const lista = listaEstados.current;
    lista?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
    lista?.focus({ preventScroll: true });
  }, [pedidoFoco]);

  const abrirEstados = () => {
    setListaCompleta(true);
    setPedidoFoco((n) => n + 1);
  };

  const dados = carga.estado === 'pronto' ? carga.dados : null;
  const carregando = carga.estado === 'carregando';
  const erro = carga.estado === 'erro';
  const nivel = url.nivel;

  const visao = (() => {
    const alertas = dados?.alertas ?? SEM_ALERTAS;
    const filtrados = filtrarPorNivel(alertas, nivel);
    const estados = agruparPorEstado(filtrados);
    // Lojas por estado: todas as cadastradas (como o antigo mapa), não só as que geram alerta
    const lojasPorUf: Record<string, number> = {};
    for (const l of dados?.lojas ?? []) lojasPorUf[l.uf] = (lojasPorUf[l.uf] ?? 0) + 1;
    // Mapa: cor do nível mais grave de cada estado e total de alertas (do filtro de agora)
    const gravidadePorUf: Record<string, NivelAlerta> = {};
    const totalPorUf: Record<string, number> = {};
    for (const e of estados) {
      gravidadePorUf[e.uf] = e.nivel;
      totalPorUf[e.uf] = e.total;
    }
    return { alertas, filtrados, estados, lojasPorUf, gravidadePorUf, totalPorUf };
  })();

  // Estado escolhido: o da URL se for válido; senão o mais grave. "todos" = Brasil todo.
  const ufDaUrl = url.uf;
  const ufAtual =
    ufDaUrl === UF_TODOS
      ? ''
      : ufDaUrl && (nivel ? visao.estados.some((e) => e.uf === ufDaUrl) : true)
        ? ufDaUrl
        : (visao.estados[0]?.uf ?? '');

  const atualizar = (mudancas: { uf?: string; nivel?: string; painel?: boolean }) => {
    const proximo = {
      uf: ufAtual || UF_TODOS,
      nivel,
      painel: url.painel,
      ...mudancas,
    };
    const destino = urlDoMapa({
      uf: proximo.uf,
      nivel: proximo.nivel as typeof nivel,
      painel: proximo.painel,
    });
    setParams(new URLSearchParams(destino.split('?')[1] ?? ''), { replace: true });
  };

  const voltarAoMapa = urlDoMapa({
    uf: ufAtual || UF_TODOS,
    nivel,
    painel: compacto && url.painel,
  });

  const todos = contar(visao.alertas);
  const vazioGeral = !carregando && !erro && todos.total === 0;

  // Alertas do estado (ou do Brasil todo), sem o filtro de nível, para os totais do painel
  const doEscopo = (lista: typeof visao.alertas) =>
    ufAtual ? lista.filter((a) => a.uf === ufAtual) : lista;
  const totaisEscopo = contar(doEscopo(visao.alertas));
  const gruposEscopo = agruparPorLoja(doEscopo(visao.filtrados));
  const estadoMaisGrave = visao.estados[0]?.uf;

  const escolherNoMapa = (uf: string) => atualizar({ uf: uf === ufAtual ? UF_TODOS : uf });

  const emPainel = compacto && url.painel;
  const painel = (telaCheia: boolean) => (
    <PainelAlertas
      uf={ufAtual}
      grupos={gruposEscopo}
      vencidos={totaisEscopo.vencidos}
      breves={totaisEscopo.breves}
      nivel={nivel}
      onAlternarNivel={(n) => atualizar({ nivel: nivel === n ? '' : n })}
      voltarAoMapa={voltarAoMapa}
      {...(estadoMaisGrave ? { estadoMaisGrave } : {})}
      onVerMaisGrave={() => estadoMaisGrave && atualizar({ uf: estadoMaisGrave })}
      onLimparEstado={() => atualizar({ uf: UF_TODOS })}
      telaCheia={telaCheia}
      onFechar={() => atualizar({ painel: false })}
      carregando={carregando}
      erro={erro}
    />
  );

  if (emPainel) return painel(true);

  const nomeEscopo = ufAtual ? nomeDoEstado(ufAtual) : 'Brasil todo';
  const nAlertasBotao = nivel
    ? nivel === 'vencido'
      ? totaisEscopo.vencidos
      : totaisEscopo.breves
    : totaisEscopo.total;
  const textoBotao =
    !carregando && !erro && totaisEscopo.total > 0
      ? `Ver ${plural(nAlertasBotao, 'alerta', 'alertas')} ${ufAtual ? 'de' : 'do'} ${nomeEscopo}`
      : `Ver alertas ${ufAtual ? 'de' : 'do'} ${nomeEscopo}`;

  return (
    <>
      <div className="am-kpis">
        {resumoLojas?.({ abrirEstados })}
        <FaixaAlertas
          vencidos={todos.vencidos}
          breves={todos.breves}
          estadosVencidos={estadosComNivel(visao.alertas, 'vencido')}
          estadosBreves={estadosComNivel(visao.alertas, 'breve')}
          nivel={nivel}
          onAlternar={(n) => atualizar({ nivel: nivel === n ? '' : n })}
          vazioGeral={vazioGeral}
          carregando={carregando}
        />
      </div>

      <div className="am-linha am-linha--mapa">
        <CartaoMapaEstados
          totalPorUf={visao.totalPorUf}
          gravidadePorUf={visao.gravidadePorUf}
          ufAtual={ufAtual}
          onEscolherUf={escolherNoMapa}
          listaCompleta={listaCompleta}
          onAlternarLista={() => setListaCompleta((v) => !v)}
          vazioGeral={vazioGeral || erro}
        />
        <EstadosAlertas
          listaRef={listaEstados}
          estados={visao.estados}
          lojasPorUf={visao.lojasPorUf}
          ufAtual={ufAtual}
          nivel={nivel}
          onEscolher={escolherNoMapa}
          completa={listaCompleta}
          vazioGeral={vazioGeral}
          carregando={carregando}
          erro={erro}
        />
      </div>

      <div className="am-linha am-linha--lojas">
        {painelLojas?.({ uf: ufAtual, limparUf: () => atualizar({ uf: UF_TODOS }) })}
        {!compacto && painel(false)}
      </div>

      {compacto && (
        <button
          type="button"
          className="am-botao-fixo"
          disabled={carregando || erro}
          onClick={() => atualizar({ painel: true })}
        >
          <Icone name="alert-circle" tamanho={18} />
          {textoBotao}
        </button>
      )}
    </>
  );
}
