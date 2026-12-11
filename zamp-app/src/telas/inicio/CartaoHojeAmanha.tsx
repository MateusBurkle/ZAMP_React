/**
 * Cartão "Hoje e amanhã" do Início (5.5): inaugurações (lojas em implantação), agendamentos da
 * agenda (5.4) e prazos do checklist (5.2) de hoje e amanhã, com "Em atraso" fixo, período
 * (Hoje e amanhã | Dia | Mês | Ano), resumo por tipo como filtro e limite de 5 itens por dia.
 *
 * - Largura do cartão (não da janela): a partir de 860px de conteúdo, duas colunas (Hoje e Amanhã);
 *   abaixo, abas Hoje | Amanhã (role="tablist", setas). Os tiles são tratados por container query.
 * - "Hoje" é lido uma vez (hojeISOLocal) e não atualiza à meia-noite.
 * - Estados: carregando (esqueleto, aria-busy), erro (Tentar novamente), vazio e preenchido.
 */

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import { carregarItensHojeAmanha } from '../../servicos/hoje-amanha-servico.ts';
import { somarDias } from '../../utilitarios/agenda-regras.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import {
  agruparPorDia,
  agruparPorMes,
  filtrarPorTipo,
  intervaloDoPeriodo,
  itensEmAtraso,
  moverPeriodo,
  noIntervalo,
  ordenarDoDia,
  periodoAtual,
  periodoDoModo,
  periodoPadrao,
  resumirItens,
  resumoDoGrupo,
  rotuloAtual,
  rotuloGrupoDia,
  tituloDoPeriodo,
  type FiltroTipoHoje,
  type ItemHoje,
  type ModoPeriodo,
  type PeriodoHoje,
} from '../../utilitarios/hoje-amanha-regras.ts';
import EsqueletoHoje from './EsqueletoHoje.tsx';
import GrupoLimitado from './GrupoLimitado.tsx';
import './hoje-amanha.css';

interface CartaoHojeAmanhaProps {
  /** Retorna a data de hoje em AAAA-MM-DD (injetável para testes) */
  obterHoje?: () => string;
}

type Carga =
  { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; itens: ItemHoje[] };

/** Largura mínima do corpo do cartão para as duas colunas (cartão de ~900px). */
export const LARGURA_DUAS_COLUNAS = 860;

const MODOS: ReadonlyArray<readonly [ModoPeriodo, string]> = [
  ['padrao', 'Hoje e amanhã'],
  ['dia', 'Dia'],
  ['mes', 'Mês'],
  ['ano', 'Ano'],
];

const ANTERIOR: Record<Exclude<ModoPeriodo, 'padrao'>, [string, string]> = {
  dia: ['Ir para o dia anterior', 'Ir para o próximo dia'],
  mes: ['Ir para o mês anterior', 'Ir para o próximo mês'],
  ano: ['Ir para o ano anterior', 'Ir para o próximo ano'],
};

/** Mede o corpo do cartão (ResizeObserver). Sem medida (testes), considera largo. */
function useCorpoLargo(ativo: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [largo, setLargo] = useState(true);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!ativo || !el) return;
    const medir = () => {
      const w = el.getBoundingClientRect().width;
      setLargo(w === 0 || w >= LARGURA_DUAS_COLUNAS);
    };
    medir();
    if (typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, [ativo]);
  return { ref, largo };
}

interface CabecalhoDiaProps {
  nome: string;
  data: string;
  marca?: string;
  total: number;
  concluidos: number;
}

function CabecalhoDia({ nome, data, marca, total, concluidos }: CabecalhoDiaProps) {
  return (
    <h3 className="hoje-dia__cab">
      <Icone name="calendar" tamanho={16} />
      <b>{nome}</b>
      <span className="hoje-dia__data">
        {data}
        {marca ? ` ${marca}` : ''}
      </span>
      <span className="hoje-dia__cont">{resumoDoGrupo(total, concluidos)}</span>
    </h3>
  );
}

export function CartaoHojeAmanha({ obterHoje = hojeISOLocal }: CartaoHojeAmanhaProps) {
  const idBase = useId();
  const [hoje] = useState(obterHoje);
  const amanha = somarDias(hoje, 1);
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const [periodo, setPeriodo] = useState<PeriodoHoje>(() => periodoPadrao(hoje));
  const [filtro, setFiltro] = useState<FiltroTipoHoje>('todos');
  const [aba, setAba] = useState<'hoje' | 'amanha'>('hoje');
  const [expandidos, setExpandidos] = useState<ReadonlySet<string>>(new Set());
  const [mesesAlternados, setMesesAlternados] = useState<ReadonlySet<number>>(new Set());
  const abaHoje = useRef<HTMLButtonElement>(null);
  const abaAmanha = useRef<HTMLButtonElement>(null);
  const pronto = carga.estado === 'pronto';
  const { ref: refCorpo, largo } = useCorpoLargo(pronto);

  useEffect(() => {
    let ativo = true;
    carregarItensHojeAmanha(hoje)
      .then((dados) => {
        if (ativo) setCarga({ estado: 'pronto', itens: dados.itens });
      })
      .catch(() => {
        if (ativo) setCarga({ estado: 'erro' });
      });
    return () => {
      ativo = false;
    };
  }, [hoje, tentativa]);

  const tentarNovamente = useCallback(() => {
    setCarga({ estado: 'carregando' });
    setTentativa((n) => n + 1);
  }, []);

  const reiniciarLimites = () => {
    setExpandidos(new Set());
    setMesesAlternados(new Set());
  };

  const trocarPeriodo = (p: PeriodoHoje) => {
    setPeriodo(p);
    if (p.modo !== 'padrao' && filtro === 'atraso') setFiltro('todos');
    if (p.modo === 'padrao') setAba('hoje');
    reiniciarLimites();
  };

  const alternarLimite = (chave: string) =>
    setExpandidos((atual) => {
      const novo = new Set(atual);
      if (!novo.delete(chave)) novo.add(chave);
      return novo;
    });

  const itens = useMemo(() => (carga.estado === 'pronto' ? carga.itens : []), [carga]);
  const padrao = periodo.modo === 'padrao';
  const intervalo = useMemo(() => intervaloDoPeriodo(periodo, hoje), [periodo, hoje]);
  const doPeriodo = useMemo(
    () => itens.filter((i) => noIntervalo(i, intervalo)),
    [itens, intervalo],
  );
  // Em atraso: sempre calculado sobre todos os itens (também para o aviso fora do padrão).
  const atrasados = useMemo(() => itensEmAtraso(itens), [itens]);
  const resumo = resumirItens(doPeriodo, atrasados, padrao);
  const filtroAtivo: FiltroTipoHoje =
    filtro === 'atraso' && !(padrao && resumo.atraso > 0) ? 'todos' : filtro;
  const filtrados = filtrarPorTipo(doPeriodo, filtroAtivo);
  const mostrarAtraso =
    padrao && resumo.atraso > 0 && (filtroAtivo === 'todos' || filtroAtivo === 'atraso');
  const titulo = tituloDoPeriodo(periodo, hoje);

  const cabecalho = (
    <div className="hoje-cab">
      <span className="hoje-icone-caixa" aria-hidden="true">
        <Icone name="calendar-days" tamanho={20} />
      </span>
      <div className="hoje-cab__titulos">
        <h2 className="hoje-titulo" id={`${idBase}-titulo`} aria-live="polite">
          {titulo.titulo}
        </h2>
        <p className="hoje-sub">{titulo.subtitulo}</p>
      </div>
      {!padrao && (
        <button
          type="button"
          className="hoje-link hoje-link--acao"
          onClick={() => trocarPeriodo(periodoPadrao(hoje))}
        >
          <Icone name="back" tamanho={16} />
          Voltar ao padrão
        </button>
      )}
    </div>
  );

  const controle = (
    <div className="hoje-controle">
      <div className="hoje-segmentado" role="group" aria-label="Período">
        {MODOS.map(([modo, rotulo]) => (
          <button
            key={modo}
            type="button"
            className="hoje-segmentado__opcao"
            aria-pressed={periodo.modo === modo}
            onClick={() =>
              trocarPeriodo(modo === periodo.modo ? periodo : periodoDoModo(modo, hoje))
            }
          >
            {rotulo}
          </button>
        ))}
      </div>
      {periodo.modo !== 'padrao' && (
        <div className="hoje-nav" role="group" aria-label="Navegar no período">
          <button
            type="button"
            className="hoje-nav__botao"
            aria-label={ANTERIOR[periodo.modo][0]}
            onClick={() => trocarPeriodo(moverPeriodo(periodo, -1))}
          >
            <Icone name="chevron-left" tamanho={18} />
          </button>
          <button
            type="button"
            className="hoje-nav__botao hoje-nav__atual"
            onClick={() => trocarPeriodo(periodoAtual(periodo, hoje))}
          >
            {rotuloAtual(periodo.modo)}
          </button>
          <button
            type="button"
            className="hoje-nav__botao"
            aria-label={ANTERIOR[periodo.modo][1]}
            onClick={() => trocarPeriodo(moverPeriodo(periodo, 1))}
          >
            <Icone name="chevron-right" tamanho={18} />
          </button>
        </div>
      )}
    </div>
  );

  if (carga.estado === 'carregando') {
    return (
      <section className="rd-box hoje-amanha" aria-busy="true" aria-labelledby={`${idBase}-titulo`}>
        <div className="hoje-corpo">
          {cabecalho}
          {controle}
          <p role="status" className="somente-leitor">
            Carregando
          </p>
          <EsqueletoHoje />
        </div>
      </section>
    );
  }

  if (carga.estado === 'erro') {
    return (
      <section className="rd-box hoje-amanha" aria-busy="false" aria-labelledby={`${idBase}-erro`}>
        <div className="hoje-cab">
          <span className="hoje-icone-caixa hoje-tom--perigo" aria-hidden="true">
            <Icone name="alert" tamanho={20} />
          </span>
          <div className="hoje-cab__titulos">
            <h2 className="hoje-titulo" id={`${idBase}-erro`}>
              Não foi possível carregar Hoje e amanhã
            </h2>
          </div>
        </div>
        <p role="alert" className="hoje-erro__texto">
          Ocorreu um erro ao buscar inaugurações, agendamentos e prazos. Tente novamente.
        </p>
        <button type="button" className="hoje-botao-primario" onClick={tentarNovamente}>
          <Icone name="refresh" tamanho={18} />
          Tentar novamente
        </button>
      </section>
    );
  }

  // ---------- Resumo por tipo (filtro) ----------
  const tiles: Array<{
    filtro: FiltroTipoHoje;
    icone: NomeIcone;
    tom: string;
    rotulo: string;
    valor: number;
  }> = [
    { filtro: 'todos', icone: 'list', tom: 'primaria', rotulo: 'Todos', valor: resumo.todos },
    {
      filtro: 'inauguracao',
      icone: 'store',
      tom: 'primaria',
      rotulo: 'Inaugurações',
      valor: resumo.inauguracoes,
    },
    {
      filtro: 'agendamento',
      icone: 'calendar',
      tom: 'info',
      rotulo: 'Agendamentos',
      valor: resumo.agendamentos,
    },
    { filtro: 'prazo', icone: 'clock', tom: 'aviso', rotulo: 'Prazos', valor: resumo.prazos },
    { filtro: 'horse', icone: 'horse', tom: 'aviso', rotulo: 'HORSE', valor: resumo.horse },
  ];
  if (padrao && resumo.atraso > 0) {
    tiles.push({
      filtro: 'atraso',
      icone: 'alert-circle',
      tom: 'perigo',
      rotulo: 'Em atraso',
      valor: resumo.atraso,
    });
  }

  const resumoTiles = (
    <div
      className={`hoje-tiles hoje-tiles--${tiles.length}`}
      role="group"
      aria-label="Filtrar por tipo"
    >
      {tiles.map((t) => (
        <button
          key={t.filtro}
          type="button"
          className={`hoje-tile${t.filtro === 'atraso' ? ' hoje-tile--atraso' : ''}`}
          aria-pressed={filtroAtivo === t.filtro}
          onClick={() => {
            setFiltro(filtroAtivo === t.filtro ? 'todos' : t.filtro);
            reiniciarLimites();
          }}
        >
          <span className={`hoje-tile__icone hoje-tom--${t.tom}`} aria-hidden="true">
            <Icone name={t.icone} tamanho={18} />
          </span>
          <span className="hoje-tile__texto">
            <small>{t.rotulo}</small>
            <b>{t.valor}</b>
          </span>
        </button>
      ))}
    </div>
  );

  // ---------- Aviso de atraso fora do padrão ----------
  const aviso =
    !padrao && atrasados.length > 0 ? (
      <div className="hoje-aviso">
        <span className="hoje-aviso__texto">
          <Icone name="alert-circle" tamanho={16} />
          {atrasados.length} {atrasados.length === 1 ? 'item' : 'itens'} em atraso
        </span>
        <button
          type="button"
          className="hoje-link hoje-link--acao"
          onClick={() => trocarPeriodo(periodoPadrao(hoje))}
        >
          Ver em hoje e amanhã
          <Icone name="arrow-right" tamanho={16} />
        </button>
      </div>
    ) : null;

  // ---------- Seção "Em atraso" ----------
  const secaoAtraso = mostrarAtraso ? (
    <section className="hoje-atraso" aria-labelledby={`${idBase}-atraso`}>
      <div className="hoje-atraso__cab">
        <Icone name="alert-circle" tamanho={20} />
        <h3 id={`${idBase}-atraso`} className="hoje-atraso__titulo">
          Em atraso
        </h3>
        <span className="hoje-atraso__contador">{atrasados.length}</span>
        <span className="hoje-atraso__dica">Mais atrasado primeiro</span>
      </div>
      <GrupoLimitado
        itens={atrasados}
        hoje={hoje}
        emAtraso
        expandido={expandidos.has('atraso')}
        onAlternar={() => alternarLimite('atraso')}
        rotuloVerTodos={`Ver todos os ${atrasados.length} em atraso`}
      />
    </section>
  ) : null;

  // ---------- Dias ----------
  const gruposDoDia = (
    data: string,
    nome: string,
    chave: string,
    sufixo: string,
    comRotuloData: boolean,
  ) => {
    const dia = ordenarDoDia(filtrados.filter((i) => i.data === data));
    const concluidos = dia.filter((i) => i.concluido).length;
    const rotulo = rotuloGrupoDia(data, hoje);
    return (
      <>
        <CabecalhoDia
          nome={comRotuloData ? rotulo.nome : nome}
          data={rotulo.data}
          marca={comRotuloData ? rotulo.marca : ''}
          total={dia.length}
          concluidos={concluidos}
        />
        {dia.length === 0 ? (
          <p className="hoje-dia__vazio">Nada previsto para {nome.toLowerCase()}.</p>
        ) : (
          <GrupoLimitado
            itens={dia}
            hoje={hoje}
            expandido={expandidos.has(chave)}
            onAlternar={() => alternarLimite(chave)}
            rotuloVerTodos={`Ver todos os ${dia.length}${sufixo}`}
          />
        )}
      </>
    );
  };

  const teclasAba = (e: KeyboardEvent<HTMLButtonElement>) => {
    const vai = (destino: 'hoje' | 'amanha') => {
      e.preventDefault();
      setAba(destino);
      reiniciarLimites();
      (destino === 'hoje' ? abaHoje : abaAmanha).current?.focus();
    };
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') vai(aba === 'hoje' ? 'amanha' : 'hoje');
    else if (e.key === 'Home') vai('hoje');
    else if (e.key === 'End') vai('amanha');
  };

  const contaDia = (data: string) => filtrados.filter((i) => i.data === data).length;

  let lista: React.ReactNode = null;
  if (padrao && filtroAtivo !== 'atraso') {
    if (filtrados.length === 0) {
      lista = null;
    } else if (largo) {
      lista = (
        <div className="hoje-colunas">
          <section className="hoje-dia" aria-label="Hoje">
            {gruposDoDia(hoje, 'Hoje', 'hoje', ' de hoje', false)}
          </section>
          <section className="hoje-dia" aria-label="Amanhã">
            {gruposDoDia(amanha, 'Amanhã', 'amanha', ' de amanhã', false)}
          </section>
        </div>
      );
    } else {
      lista = (
        <div className="hoje-abas">
          <div className="hoje-abas__lista" role="tablist" aria-label="Dia">
            {(
              [
                ['hoje', 'Hoje', abaHoje, hoje],
                ['amanha', 'Amanhã', abaAmanha, amanha],
              ] as const
            ).map(([chave, rotulo, ref, data]) => (
              <button
                key={chave}
                ref={ref}
                type="button"
                role="tab"
                id={`${idBase}-aba-${chave}`}
                aria-selected={aba === chave}
                aria-controls={`${idBase}-painel`}
                tabIndex={aba === chave ? 0 : -1}
                className="hoje-aba"
                onClick={() => {
                  setAba(chave);
                  reiniciarLimites();
                }}
                onKeyDown={teclasAba}
              >
                {rotulo}
                <span className="hoje-aba__contagem">{contaDia(data)}</span>
              </button>
            ))}
          </div>
          <div
            role="tabpanel"
            id={`${idBase}-painel`}
            aria-labelledby={`${idBase}-aba-${aba}`}
            className="hoje-dia"
          >
            {aba === 'hoje'
              ? gruposDoDia(hoje, 'Hoje', 'hoje', ' de hoje', false)
              : gruposDoDia(amanha, 'Amanhã', 'amanha', ' de amanhã', false)}
          </div>
        </div>
      );
    }
  } else if (periodo.modo === 'dia' || periodo.modo === 'mes') {
    const grupos = agruparPorDia(filtrados);
    lista =
      grupos.length === 0 ? null : (
        <div className="hoje-grupos">
          {grupos.map((g) => (
            <section key={g.data} className="hoje-dia">
              {gruposDoDia(g.data, '', g.data, '', true)}
            </section>
          ))}
        </div>
      );
  } else if (periodo.modo === 'ano') {
    const meses = agruparPorMes(filtrados);
    const mesAtualAberto =
      Number(periodo.ref.slice(0, 4)) === Number(hoje.slice(0, 4)) ? Number(hoje.slice(5, 7)) : 0;
    lista = (
      <div className="hoje-meses">
        {meses.map((m) => {
          const aberto = (m.mes === mesAtualAberto) !== mesesAlternados.has(m.mes);
          const idPainel = `${idBase}-mes-${m.mes}`;
          return (
            <section key={m.mes} className="hoje-mes">
              {m.total === 0 ? (
                <h3 className="hoje-mes__cab hoje-mes__cab--vazio">
                  <Icone name="chevron-right" tamanho={16} />
                  <span className="hoje-mes__nome">{m.nome}</span>
                  <span className="hoje-dia__cont">{resumoDoGrupo(0, 0)}</span>
                </h3>
              ) : (
                <h3 className="hoje-mes__titulo">
                  <button
                    type="button"
                    className="hoje-mes__cab"
                    aria-expanded={aberto}
                    aria-controls={idPainel}
                    onClick={() =>
                      setMesesAlternados((atual) => {
                        const novo = new Set(atual);
                        if (!novo.delete(m.mes)) novo.add(m.mes);
                        return novo;
                      })
                    }
                  >
                    <Icone name={aberto ? 'chevron-down' : 'chevron-right'} tamanho={16} />
                    <span className="hoje-mes__nome">{m.nome}</span>
                    <span className="hoje-dia__cont">{resumoDoGrupo(m.total, m.concluidos)}</span>
                  </button>
                </h3>
              )}
              {aberto && m.total > 0 && (
                <div id={idPainel} className="hoje-grupos">
                  {m.dias.map((g) => (
                    <section key={g.data} className="hoje-dia">
                      {gruposDoDia(g.data, '', g.data, '', true)}
                    </section>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    );
  }

  const semItens = filtroAtivo !== 'atraso' && filtrados.length === 0;
  const vazio = semItens ? (
    <div className="hoje-vazio">
      <span className="hoje-icone-caixa hoje-vazio__icone" aria-hidden="true">
        <Icone name="calendar-check" tamanho={20} />
      </span>
      <p className="hoje-vazio__titulo">
        {padrao ? 'Nada previsto para hoje e amanhã' : 'Nada previsto neste período'}
      </p>
      <p className="hoje-vazio__texto">
        {filtroAtivo !== 'todos'
          ? 'Não há itens deste tipo no período.'
          : `Inaugurações, agendamentos e prazos de ${padrao ? `${titulo.subtitulo}` : titulo.titulo} aparecem aqui quando houver.`}
      </p>
    </div>
  ) : null;

  return (
    <section className="rd-box hoje-amanha" aria-busy="false" aria-labelledby={`${idBase}-titulo`}>
      <div className="hoje-corpo" ref={refCorpo}>
        {cabecalho}
        {controle}
        {aviso}
        {resumoTiles}
        {secaoAtraso}
        {lista}
        {vazio}
        <p className="hoje-nota">
          Mostra até 5 itens por dia; &quot;Ver todos&quot; expande no cartão. Em atraso só em Hoje
          e amanhã. Concluídos aparecem com selo; &quot;não necessário&quot; e &quot;A agendar&quot;
          ficam de fora.
        </p>
      </div>
    </section>
  );
}

export default CartaoHojeAmanha;
