/**
 * Corpo do Mapa de lojas com alertas (5.7c): linha de totais (os KPIs de lojas, entregues pela
 * tela, e os totais Vencidos / Vence em breve, que são o filtro), cartão do mapa do Brasil ao lado
 * de "Estados com alertas", e a linha de baixo com o painel de lojas (entregue pela tela) e
 * "Alertas em <estado>" / "Alertas do Brasil todo".
 *
 * Ao entrar NÃO há estado selecionado. O mapa mostra lojas por estado em azul (KPIs Lojas, Estados
 * atendidos, Ativas e Em implantação), alertas vencidos em vermelho (filtro Vencidos) ou alertas
 * que vencem em breve em marrom (filtro Vence em breve), sempre com o número em cada estado. Com
 * Vencidos ou Vence em breve, clicar num estado mostra só ele em "Estados com alertas"; clicar de
 * novo volta a todos. Os alertas (lista, contagem e painel em tela cheia) seguem o tipo do filtro.
 *
 * A UF e o filtro ficam na URL (?uf=SP&nivel=vencido; sem `uf` = Brasil todo), para o "Voltar ao
 * Mapa" dos destinos reabrir o Mapa exatamente como o usuário o deixou. No celular (até 1279px) o
 * painel de alertas vira um botão fixo que o abre em tela cheia (?painel=1).
 *
 * Carrega os alertas pelo serviço de alertas e recarrega quando `versao` muda (após gravações da
 * tela). Estados: carregando (esqueletos), erro (mensagem por seção, sem esconder o resto), vazio
 * geral e estado sem alerta.
 */

import { useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { nomeDoEstado, plural } from '../../componentes/mapa-brasil-contornos.ts';
import { carregarAlertas, type DadosAlertas } from '../../servicos/alertas-servico.ts';
import type { SituacaoLoja } from '../../tipos/loja.ts';
import {
  agruparPorEstado,
  contar,
  estadosComNivel,
  filtrarPorNivel,
  lerEstadoMapa,
  ordenarPorData,
  urlDoMapa,
  type FiltroNivel,
  type OrdemAlertas,
} from '../../utilitarios/alertas-regras.ts';
import { CartaoMapaEstados, type ModoMapa } from './CartaoMapaEstados.tsx';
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
  /** Situação das lojas contadas no mapa azul (KPIs Ativas e Em implantação); '' = todas */
  situacaoMapa?: SituacaoLoja | '';
  /**
   * Cartões de resumo das lojas (ao lado dos totais de alertas); `nivel` é o filtro de alertas
   * ativo e `limparNivel` o desfaz (os KPIs de lojas voltam o mapa ao azul).
   */
  resumoLojas?: (contexto: { nivel: FiltroNivel; limparNivel: () => void }) => ReactNode;
  /** Cartão "Lojas em <estado>" (primeira coluna da linha de baixo) */
  painelLojas?: (contexto: { uf: string; limparUf: () => void }) => ReactNode;
}

export function SecaoAlertas({
  versao = 0,
  situacaoMapa = '',
  resumoLojas,
  painelLojas,
}: SecaoAlertasProps) {
  const [params, setParams] = useSearchParams();
  const url = lerEstadoMapa(params);
  const compacto = useCompacto();
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [ordem, setOrdem] = useState<OrdemAlertas>('antigos');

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

  const dados = carga.estado === 'pronto' ? carga.dados : null;
  const carregando = carga.estado === 'carregando';
  const erro = carga.estado === 'erro';
  const nivel = url.nivel;
  // Sem `uf` na URL = nenhum estado selecionado (Brasil todo)
  const ufAtual = url.uf;
  const modo: ModoMapa = nivel || 'lojas';

  const alertas = dados?.alertas ?? SEM_ALERTAS;
  // Alertas do tipo do filtro ativo (todos, sem filtro): base da lista, dos estados e do mapa
  const filtrados = filtrarPorNivel(alertas, nivel);
  const estados = agruparPorEstado(filtrados);

  // Número em cada estado: lojas (azul) ou alertas do nível (vermelho e marrom)
  const contagemPorUf: Record<string, number> = {};
  if (nivel) {
    for (const e of estados) contagemPorUf[e.uf] = e.total;
  } else {
    for (const l of dados?.lojas ?? []) {
      if (situacaoMapa && l.situacao !== situacaoMapa) continue;
      contagemPorUf[l.uf] = (contagemPorUf[l.uf] ?? 0) + 1;
    }
  }

  const atualizar = (mudancas: { uf?: string; nivel?: string; painel?: boolean }) => {
    const proximo = { uf: ufAtual, nivel, painel: url.painel, ...mudancas };
    const destino = urlDoMapa({
      uf: proximo.uf,
      nivel: proximo.nivel as FiltroNivel,
      painel: proximo.painel,
    });
    setParams(new URLSearchParams(destino.split('?')[1] ?? ''), { replace: true });
  };

  const voltarAoMapa = urlDoMapa({ uf: ufAtual, nivel, painel: compacto && url.painel });

  const todos = contar(alertas);
  const vazioGeral = !carregando && !erro && todos.total === 0;

  // Escopo do painel: o estado escolhido ou o Brasil todo. Os totais ignoram o filtro de tipo;
  // a lista e a contagem seguem o tipo do filtro.
  const doEscopo = (lista: typeof alertas) =>
    ufAtual ? lista.filter((a) => a.uf === ufAtual) : lista;
  const totaisEscopo = contar(doEscopo(alertas));
  const listaPainel = ordenarPorData(doEscopo(filtrados), ordem);
  const estadoMaisGrave = estados[0]?.uf;

  // Clicar no estado o escolhe; clicar de novo no escolhido desmarca (Brasil todo).
  const escolherUf = (uf: string) => atualizar({ uf: uf === ufAtual ? '' : uf });
  const alternarNivel = (n: string) => atualizar({ nivel: nivel === n ? '' : n });

  const emPainel = compacto && url.painel;
  const painel = (telaCheia: boolean) => (
    <PainelAlertas
      uf={ufAtual}
      alertas={listaPainel}
      ordem={ordem}
      onMudarOrdem={setOrdem}
      vencidos={totaisEscopo.vencidos}
      breves={totaisEscopo.breves}
      nivel={nivel}
      onAlternarNivel={alternarNivel}
      voltarAoMapa={voltarAoMapa}
      {...(estadoMaisGrave ? { estadoMaisGrave } : {})}
      onVerMaisGrave={() => estadoMaisGrave && atualizar({ uf: estadoMaisGrave })}
      onLimparEstado={() => atualizar({ uf: '' })}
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
        {resumoLojas?.({ nivel, limparNivel: () => atualizar({ nivel: '' }) })}
        <FaixaAlertas
          vencidos={todos.vencidos}
          breves={todos.breves}
          estadosVencidos={estadosComNivel(alertas, 'vencido')}
          estadosBreves={estadosComNivel(alertas, 'breve')}
          nivel={nivel}
          onAlternar={alternarNivel}
          vazioGeral={vazioGeral}
          carregando={carregando}
        />
      </div>

      <div className="am-linha am-linha--mapa">
        <CartaoMapaEstados
          modo={modo}
          contagemPorUf={contagemPorUf}
          ufAtual={ufAtual}
          onEscolherUf={escolherUf}
          compacto={compacto}
        />
        <EstadosAlertas
          estados={estados}
          ufAtual={ufAtual}
          nivel={nivel}
          onEscolher={escolherUf}
          vazioGeral={vazioGeral}
          carregando={carregando}
          erro={erro}
        />
      </div>

      <div className="am-linha am-linha--lojas">
        {painelLojas?.({ uf: ufAtual, limparUf: () => atualizar({ uf: '' }) })}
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
