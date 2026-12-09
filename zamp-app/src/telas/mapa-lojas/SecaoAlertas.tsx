/**
 * Alertas do Mapa de lojas (5.7): faixa de resumo (Vencidos e Vence em breve, que são o filtro) e
 * as colunas Estados, Lojas e Alertas. A UF e o filtro ficam na URL (?uf=SP&nivel=vencido), para o
 * "Voltar ao Mapa" dos destinos reabrir o Mapa exatamente como o usuário o deixou. No celular a
 * terceira coluna vira o painel em tela cheia (?painel=1).
 *
 * Carrega os alertas pelo serviço de alertas e recarrega quando `versao` muda (após gravações da
 * tela). Estados: carregando (esqueletos), erro, vazio geral e estado sem alerta.
 */

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { nomeDoEstado, plural } from '../../componentes/mapa-brasil-contornos.ts';
import { carregarAlertas, type DadosAlertas } from '../../servicos/alertas-servico.ts';
import {
  UF_TODOS,
  agruparPorEstado,
  agruparPorLoja,
  compararDatas,
  comPreposicao,
  contar,
  estadosComNivel,
  filtrarPorNivel,
  lerEstadoMapa,
  lojaAlerta,
  urlDoMapa,
  type NivelAlerta,
} from '../../utilitarios/alertas-regras.ts';
import { EsqueletoAlertas } from './EsqueletoAlertas.tsx';
import { EstadosAlertas } from './EstadosAlertas.tsx';
import { FaixaAlertas } from './FaixaAlertas.tsx';
import { LojasAlertas, type LinhaLoja } from './LojasAlertas.tsx';
import { PainelAlertas } from './PainelAlertas.tsx';
import { useCompacto } from './useCompacto.ts';
import './alertas-mapa.css';

type Carga =
  { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; dados: DadosAlertas };

const normalizar = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

interface SecaoAlertasProps {
  /** Muda a cada gravação da tela (cadastro, edição, exclusão): recarrega os alertas */
  versao?: number;
}

export function SecaoAlertas({ versao = 0 }: SecaoAlertasProps) {
  const [params, setParams] = useSearchParams();
  const url = lerEstadoMapa(params);
  const compacto = useCompacto();
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [busca, setBusca] = useState('');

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
  const nivel = url.nivel;

  const visao = (() => {
    const alertas = dados?.alertas ?? [];
    const filtrados = filtrarPorNivel(alertas, nivel);
    const estados = agruparPorEstado(filtrados);
    const lojas = (dados?.lojas ?? []).filter(lojaAlerta);
    const lojasPorUf: Record<string, number> = {};
    for (const l of lojas) lojasPorUf[l.uf] = (lojasPorUf[l.uf] ?? 0) + 1;
    // Mapa: cor do nível mais grave de cada estado e total de alertas (do filtro de agora)
    const gravidadePorUf: Record<string, NivelAlerta> = {};
    const totalPorUf: Record<string, number> = {};
    for (const e of estados) {
      gravidadePorUf[e.uf] = e.nivel;
      totalPorUf[e.uf] = e.total;
    }
    return { alertas, filtrados, estados, lojas, lojasPorUf, gravidadePorUf, totalPorUf };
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

  if (carga.estado === 'carregando') {
    return (
      <>
        <FaixaAlertas vencidos={0} breves={0} nivel="" onAlternar={() => {}} carregando />
        <EsqueletoAlertas />
      </>
    );
  }
  if (carga.estado === 'erro') {
    return (
      <p className="mapa-lojas__vazio" role="alert">
        Não foi possível carregar os alertas. Recarregue a página para tentar de novo.
      </p>
    );
  }

  const todos = contar(visao.alertas);
  const vazioGeral = todos.total === 0;
  const termo = normalizar(busca.trim());
  const casaBusca = (l: { nome: string; cidade: string; codigo?: string }) =>
    !termo || normalizar(`${l.nome} ${l.cidade} ${l.codigo ?? ''}`).includes(termo);

  // Alertas do estado (ou do Brasil todo), sem o filtro de nível, para os totais do painel
  const doEscopo = (lista: typeof visao.alertas) =>
    ufAtual ? lista.filter((a) => a.uf === ufAtual) : lista;
  const totaisEscopo = contar(doEscopo(visao.alertas));
  const gruposEscopo = agruparPorLoja(doEscopo(visao.filtrados)).filter((g) =>
    casaBusca({ nome: g.lojaNome, cidade: g.cidade, codigo: g.lojaCodigo }),
  );
  const estadoMaisGrave = visao.estados[0]?.uf;

  // Lojas da coluna do meio: com alerta (filtro de nível) e, num estado sem alerta, as do estado
  const porLoja = new Map(agruparPorLoja(doEscopo(visao.filtrados)).map((g) => [g.lojaId, g]));
  const baseLinhas: LinhaLoja[] = (
    ufAtual && !nivel
      ? visao.lojas.filter((l) => l.uf === ufAtual)
      : visao.lojas.filter((l) => porLoja.has(l.id))
  ).map((l) => ({
    id: l.id,
    nome: l.nome,
    ...(l.codigo ? { codigo: l.codigo } : {}),
    cidade: l.cidade,
    uf: l.uf,
    ...(porLoja.get(l.id) ? { grupo: porLoja.get(l.id) } : {}),
  }));
  const linhas = baseLinhas
    .filter(casaBusca)
    .sort(
      (a, b) =>
        (a.grupo ? 0 : 1) - (b.grupo ? 0 : 1) ||
        (a.grupo?.nivel === b.grupo?.nivel ? 0 : a.grupo?.nivel === 'vencido' ? -1 : 1) ||
        compararDatas(a.grupo?.maisAntigo, b.grupo?.maisAntigo) ||
        a.nome.localeCompare(b.nome, 'pt-BR'),
    );

  const nomeEscopo = ufAtual ? nomeDoEstado(ufAtual) : 'o Brasil todo';
  const tituloLojas = ufAtual
    ? `Lojas ${comPreposicao(ufAtual, nomeEscopo)}`
    : 'Lojas no Brasil todo';
  const nLojasAlerta = porLoja.size;
  const subtituloLojas =
    ufAtual && !nivel && nLojasAlerta === 0
      ? `${plural(baseLinhas.length, 'loja', 'lojas')} ativas ou em implantação`
      : `${plural(nLojasAlerta, 'loja', 'lojas')} com ${nivel === 'vencido' ? 'vencidos' : nivel === 'breve' ? 'vence em breve' : 'alertas'}`;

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
    />
  );

  if (emPainel && !vazioGeral) return painel(true);

  const textoBotao =
    totaisEscopo.total > 0
      ? `Ver ${plural(nivel ? (nivel === 'vencido' ? totaisEscopo.vencidos : totaisEscopo.breves) : totaisEscopo.total, 'alerta', 'alertas')} ${ufAtual ? 'de' : 'do'} ${ufAtual ? nomeDoEstado(ufAtual) : 'Brasil todo'}`
      : `Ver alertas de ${nomeEscopo}`;

  return (
    <>
      <FaixaAlertas
        vencidos={todos.vencidos}
        breves={todos.breves}
        estadosVencidos={estadosComNivel(visao.alertas, 'vencido')}
        estadosBreves={estadosComNivel(visao.alertas, 'breve')}
        nivel={nivel}
        onAlternar={(n) => atualizar({ nivel: nivel === n ? '' : n })}
        vazioGeral={vazioGeral}
      />
      {vazioGeral ? (
        <div className="am-grade am-grade--vazio">
          <EstadosAlertas
            vazioGeral
            estados={[]}
            lojasPorUf={visao.lojasPorUf}
            ufAtual=""
            nivel=""
            gravidadePorUf={{}}
            totalPorUf={{}}
            onEscolher={() => {}}
          />
        </div>
      ) : (
        <div className="am-grade">
          <EstadosAlertas
            estados={visao.estados}
            lojasPorUf={visao.lojasPorUf}
            ufAtual={ufAtual}
            nivel={nivel}
            gravidadePorUf={visao.gravidadePorUf}
            totalPorUf={visao.totalPorUf}
            onEscolher={(uf) => atualizar({ uf })}
          />
          <LojasAlertas
            titulo={tituloLojas}
            linhas={linhas}
            totalLojas={baseLinhas.length}
            busca={busca}
            onBuscar={setBusca}
            nivel={nivel}
            mostrarUf={!ufAtual}
            subtitulo={subtituloLojas}
            {...(compacto
              ? { botaoPainel: { rotulo: textoBotao, onAbrir: () => atualizar({ painel: true }) } }
              : {})}
          />
          {!compacto && painel(false)}
        </div>
      )}
    </>
  );
}
