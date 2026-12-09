/**
 * Tela: Agenda de fornecedores
 * Rota: /agenda-fornecedores (sem item no menu; aberta pelo link do cartão Fornecedores da ficha
 * da loja). Parâmetros opcionais: ?visao=dia|semana e ?data=AAAA-MM-DD.
 * Referência: Figma aprovado, página "5.4 Agenda de fornecedores"
 * (https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp).
 *
 * A agenda é a fonte única dos agendamentos (serviço de agenda, gravação no navegador). Visões
 * Dia (agrupada por fornecedor) e Semana (grade em telas largas, lista por dia nas demais), área
 * "Sem data", KPIs que filtram por situação, busca e filtros. Estados: preenchido, vazio,
 * carregando, erro e busca sem resultados.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import {
  ErroValidacaoAgenda,
  atualizarSituacaoAgendamento,
  listarAgendamentos,
  obterCatalogoAgenda,
} from '../../servicos/agenda-servico.ts';
import { listarLojas } from '../../servicos/lojas-servico.ts';
import type { Agendamento, CatalogoAgenda } from '../../tipos/agenda.ts';
import type { SituacaoFornecedor } from '../../tipos/ficha-loja.ts';
import type { Loja } from '../../tipos/loja.ts';
import {
  FILTROS_VAZIOS,
  calcularIndicadores,
  diasDaSemana,
  ehSemData,
  estaNoPeriodo,
  filtrarAgendamentos,
  filtrarPorSituacao,
  inicioDaSemana,
  periodoDaVisao,
  somarDias,
  temFiltroAtivo,
  textoQuantidade,
  type FiltroSituacao,
  type FiltrosAgenda,
  type Visao,
} from '../../utilitarios/agenda-regras.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import { ehDataIsoValida, hojeISOLocal } from '../../utilitarios/data-iso.ts';
import { EstadoVazioCartao } from '../ficha-loja/CartaoFicha.tsx';
import { lerVoltarAoMapa } from '../../utilitarios/alertas-regras.ts';
import CabecalhoAgenda from './CabecalhoAgenda.tsx';
import ConfirmarExclusaoAgendamento from './ConfirmarExclusaoAgendamento.tsx';
import ControlesAgenda from './ControlesAgenda.tsx';
import EsqueletoAgenda from './EsqueletoAgenda.tsx';
import FormularioAgendamento from './FormularioAgendamento.tsx';
import GradeSemana from './GradeSemana.tsx';
import KpisAgenda from './KpisAgenda.tsx';
import ListaPorFornecedor from './ListaPorFornecedor.tsx';
import ListaSemana from './ListaSemana.tsx';
import { lerOrigemAgenda, tituloLojaAgenda } from './agenda-utilitarios.ts';
import '../ficha-loja/ficha-loja.css';
import '../ficha-loja/ficha-loja-dialogos.css';
import '../checklist/checklist.css';
import './agenda-fornecedores.css';

interface Dados {
  agendamentos: Agendamento[];
  lojas: Loja[];
  catalogo: CatalogoAgenda;
}

type Carga = { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; dados: Dados };

type Dialogo =
  { tipo: 'form'; agendamento?: Agendamento } | { tipo: 'excluir'; agendamento: Agendamento };

async function carregar(): Promise<Dados> {
  const [agendamentos, lojas, catalogo] = await Promise.all([
    listarAgendamentos(),
    listarLojas(),
    obterCatalogoAgenda(),
  ]);
  return { agendamentos, lojas, catalogo };
}

function dataInicial(parametro: string | null, hoje: string): string {
  return parametro && ehDataIsoValida(parametro) ? parametro : hoje;
}

export function AgendaFornecedores() {
  const estadoNav = useLocation().state;
  const origem = lerOrigemAgenda(estadoNav);
  const voltarAoMapa = lerVoltarAoMapa(estadoNav);
  const [params] = useSearchParams();
  const hoje = hojeISOLocal();
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const [visao, setVisao] = useState<Visao>(params.get('visao') === 'semana' ? 'semana' : 'dia');
  const [data, setData] = useState(() => dataInicial(params.get('data'), hoje));
  const [fimDeSemana, setFimDeSemana] = useState(false);
  const [filtros, setFiltros] = useState<FiltrosAgenda>(FILTROS_VAZIOS);
  const [situacao, setSituacao] = useState<FiltroSituacao>('total');
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const [ocupados, setOcupados] = useState<ReadonlySet<string>>(new Set());
  const [erroLinha, setErroLinha] = useState('');
  const botaoNovo = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let ativo = true;
    carregar()
      .then((dados) => {
        if (ativo) setCarga({ estado: 'pronto', dados });
      })
      .catch(() => {
        if (ativo) setCarga({ estado: 'erro' });
      });
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const tentarNovamente = () => {
    setCarga({ estado: 'carregando' });
    setTentativa((n) => n + 1);
  };

  const dados = carga.estado === 'pronto' ? carga.dados : null;
  const lojas = useMemo(
    () => new Map((dados?.lojas ?? []).map((l) => [l.id, l] as const)),
    [dados],
  );
  const periodo = periodoDaVisao(visao, data);
  const inicioSemana = inicioDaSemana(data);

  const recarregarAgendamentos = useCallback(async () => {
    const agendamentos = await listarAgendamentos();
    setCarga((atual) =>
      atual.estado === 'pronto'
        ? { estado: 'pronto', dados: { ...atual.dados, agendamentos } }
        : atual,
    );
  }, []);

  const mover = (sentido: -1 | 1) =>
    setData((d) => somarDias(d, (visao === 'dia' ? 1 : 7) * sentido));

  const limparFiltros = () => {
    setFiltros(FILTROS_VAZIOS);
    setSituacao('total');
  };

  const cabecalho = (
    <CabecalhoAgenda
      ref={botaoNovo}
      origem={origem}
      voltarAoMapa={voltarAoMapa}
      onNovo={() => setDialogo({ tipo: 'form' })}
    />
  );

  const controles = (
    <ControlesAgenda
      visao={visao}
      data={data}
      inicioSemana={inicioSemana}
      fimDeSemana={fimDeSemana}
      filtros={filtros}
      fornecedores={dados?.catalogo.fornecedores ?? []}
      montadoras={dados?.catalogo.montadoras ?? []}
      onVisao={setVisao}
      onAnterior={() => mover(-1)}
      onHoje={() => setData(hoje)}
      onProximo={() => mover(1)}
      onFimDeSemana={setFimDeSemana}
      onFiltros={setFiltros}
    />
  );

  if (carga.estado === 'carregando') {
    return (
      <div className="ficha-loja ag-tela" aria-busy="true">
        {cabecalho}
        <p role="status" className="somente-leitor">
          Carregando
        </p>
        <EsqueletoAgenda />
      </div>
    );
  }

  if (carga.estado === 'erro') {
    return (
      <div className="ficha-loja ag-tela" aria-busy="false">
        {cabecalho}
        {controles}
        <section className="ficha-cartao ag-erro" aria-labelledby="ag-erro-titulo">
          <div className="ficha-cartao__cab">
            <span className="ficha-icone ficha-tom--perigo" aria-hidden="true">
              <Icone name="alert" tamanho={20} />
            </span>
            <h2 id="ag-erro-titulo" className="ficha-h2">
              Não foi possível carregar a agenda
            </h2>
          </div>
          <p role="alert" className="ficha-vazio__texto ag-erro__texto">
            Ocorreu um erro ao buscar os agendamentos. Verifique a conexão e tente novamente.
          </p>
          <button
            type="button"
            className="ficha-botao ficha-botao--primario ag-erro__botao"
            onClick={tentarNovamente}
          >
            <Icone name="refresh" tamanho={18} />
            Tentar novamente
          </button>
        </section>
      </div>
    );
  }

  const { agendamentos, lojas: listaLojas, catalogo } = carga.dados;
  const indicadores = calcularIndicadores(agendamentos, periodo);
  const filtrados = filtrarPorSituacao(filtrarAgendamentos(agendamentos, filtros, lojas), situacao);
  const doPeriodo = filtrados.filter((a) => estaNoPeriodo(a, periodo));
  const semData = filtrados.filter(ehSemData);
  const filtrando = temFiltroAtivo(filtros) || situacao !== 'total';
  const diasGrade = diasDaSemana(inicioSemana, fimDeSemana);
  const naGrade = doPeriodo.filter((a) => a.data !== undefined && diasGrade.includes(a.data));
  const escondidosFimDeSemana = doPeriodo.length - naGrade.length;

  const mudarSituacao = async (a: Agendamento, nova: SituacaoFornecedor) => {
    if (nova === a.situacao) return;
    setErroLinha('');
    setOcupados((o) => new Set(o).add(a.id));
    try {
      await atualizarSituacaoAgendamento(a.id, nova);
      await recarregarAgendamentos();
    } catch (erro) {
      setErroLinha(
        erro instanceof ErroValidacaoAgenda && erro.campos.data
          ? `"${a.servico}" não tem data. ${erro.campos.data}`
          : `Não foi possível salvar a situação de "${a.servico}". Tente novamente.`,
      );
    } finally {
      setOcupados((o) => {
        const novo = new Set(o);
        novo.delete(a.id);
        return novo;
      });
    }
  };

  const acoes = {
    lojas,
    ocupados,
    onSituacao: (a: Agendamento, s: SituacaoFornecedor) => void mudarSituacao(a, s),
    onEditar: (a: Agendamento) => setDialogo({ tipo: 'form', agendamento: a }),
    onExcluir: (a: Agendamento) => setDialogo({ tipo: 'excluir', agendamento: a }),
  };

  const vazioPeriodo = (semana: boolean) =>
    filtrando ? (
      <EstadoVazioCartao
        icone="calendar"
        tom="roxo"
        titulo={
          temFiltroAtivo(filtros) && filtros.busca.trim()
            ? 'Nenhuma loja encontrada'
            : 'Nenhum agendamento encontrado'
        }
        texto={
          filtros.busca.trim()
            ? `Nenhum agendamento corresponde à busca "${filtros.busca.trim()}" ou aos filtros aplicados.`
            : 'Nenhum agendamento corresponde aos filtros aplicados.'
        }
      >
        <button
          type="button"
          className="ficha-botao ficha-botao--secundario"
          onClick={limparFiltros}
        >
          <Icone name="x" tamanho={18} />
          Limpar filtros
        </button>
      </EstadoVazioCartao>
    ) : (
      <EstadoVazioCartao
        icone="calendar"
        tom="roxo"
        titulo={semana ? 'Nenhum agendamento nesta semana' : 'Nenhum agendamento neste dia'}
        texto={`Escolha ${semana ? 'outra semana' : 'outra data'} ou crie um novo agendamento. Itens sem data aparecem na área abaixo.`}
      >
        <button
          type="button"
          className="ficha-botao ficha-botao--primario"
          onClick={() => setDialogo({ tipo: 'form' })}
        >
          <Icone name="plus" tamanho={18} />
          Novo agendamento
        </button>
      </EstadoVazioCartao>
    );

  const titulo = visao === 'dia' ? 'Agendamentos do dia' : 'Agenda da semana';
  const resumo =
    visao === 'dia'
      ? `${textoQuantidade(doPeriodo.length, 'agendamento', 'agendamentos')} · ${isoParaTexto(data)}`
      : `${textoQuantidade(doPeriodo.length, 'agendamento', 'agendamentos')} com data`;

  return (
    <div className="ficha-loja ag-tela" aria-busy="false">
      {cabecalho}
      <KpisAgenda indicadores={indicadores} ativo={situacao} onFiltrar={setSituacao} />
      {controles}

      {erroLinha && (
        <p role="alert" className="ficha-campo__erro">
          <Icone name="alert" tamanho={16} />
          <span>{erroLinha}</span>
        </p>
      )}

      <section className="ficha-cartao ag-secao" aria-labelledby="ag-periodo-titulo">
        <div className="ficha-cartao__cab ag-secao__cab">
          <span className="ficha-icone ficha-tom--roxo" aria-hidden="true">
            <Icone name="calendar" tamanho={20} />
          </span>
          <div className="ag-secao__titulos">
            <h2 id="ag-periodo-titulo" className="ficha-h2">
              {titulo}
            </h2>
            <p className="ag-secao__resumo">{resumo}</p>
          </div>
        </div>
        {doPeriodo.length === 0 ? (
          vazioPeriodo(visao === 'semana')
        ) : visao === 'dia' ? (
          <ListaPorFornecedor itens={doPeriodo} {...acoes} />
        ) : (
          <>
            {escondidosFimDeSemana > 0 && (
              <p className="ag-aviso-fim-semana">
                {textoQuantidade(escondidosFimDeSemana, 'agendamento', 'agendamentos')} no fim de
                semana. Marque "Exibir sáb. e dom." para ver
                {escondidosFimDeSemana === 1 ? ' o item' : ' os itens'}.
              </p>
            )}
            <div className="ag-semana-grade">
              <GradeSemana
                itens={naGrade}
                dias={diasGrade}
                hoje={hoje}
                lojas={lojas}
                onEditar={acoes.onEditar}
                onAbrirDia={(d) => {
                  setVisao('dia');
                  setData(d);
                }}
              />
            </div>
            <div className="ag-semana-lista-caixa">
              <ListaSemana itens={naGrade} hoje={hoje} {...acoes} />
            </div>
          </>
        )}
      </section>

      <section className="ficha-cartao ag-secao ag-sem-data" aria-labelledby="ag-sem-data-titulo">
        <div className="ficha-cartao__cab ag-secao__cab">
          <span className="ficha-icone ficha-tom--ambar" aria-hidden="true">
            <Icone name="clock" tamanho={20} />
          </span>
          <div className="ag-secao__titulos">
            <h2 id="ag-sem-data-titulo" className="ficha-h2">
              Sem data
            </h2>
            <p className="ag-secao__resumo">{semData.length} a agendar</p>
          </div>
        </div>
        <p className="ag-sem-data__texto">
          Agendamentos ainda sem data. Informe a data para que entrem no calendário.
        </p>
        {semData.length === 0 ? (
          <p className="ag-sem-data__texto">
            {filtrando
              ? 'Nenhum agendamento sem data para este filtro.'
              : 'Nenhum agendamento sem data.'}
          </p>
        ) : (
          <ListaPorFornecedor itens={semData} {...acoes} />
        )}
      </section>

      {dialogo?.tipo === 'form' && (
        <FormularioAgendamento
          agendamento={dialogo.agendamento}
          lojas={listaLojas}
          catalogo={catalogo}
          onCancelar={() => setDialogo(null)}
          onSalvo={(salvo) => {
            // Leva a visão ao dia do item salvo quando ele cairia fora do período mostrado
            if (salvo.data && !estaNoPeriodo(salvo, periodo)) setData(salvo.data);
            setDialogo(null);
            void recarregarAgendamentos();
          }}
        />
      )}
      {dialogo?.tipo === 'excluir' && (
        <ConfirmarExclusaoAgendamento
          agendamento={dialogo.agendamento}
          tituloLoja={tituloLojaAgenda(lojas.get(dialogo.agendamento.lojaId))}
          focoAlternativo={() => botaoNovo.current}
          onCancelar={() => setDialogo(null)}
          onExcluido={() => {
            // Recarrega antes de fechar: o botão da linha excluída já saiu da tela e o foco
            // volta ao "Novo agendamento" (nunca ao body)
            void recarregarAgendamentos().then(() => {
              setDialogo(null);
              botaoNovo.current?.focus();
            });
          }}
        />
      )}
    </div>
  );
}

export default AgendaFornecedores;
