/**
 * Tela: Demandas
 * Rota: /demandas (visão em ?vista=quadro|minhas|calendario; o padrão é o Quadro)
 * Referência: referencia/telas/demandas.js (demandasView) e telas_zamp/08-demandas
 * (quadro.html e quadro-vazio.html).
 *
 * Etapa atual: cabeçalho, KPIs, seletor de quadro, abas, filtros, a visão Quadro (listas e
 * cartões) e o modal do cartão (ModalCartao, aberto pelo título do cartão; estado só local).
 * Minhas tarefas e Calendário (MinhasTarefas, CalendarioDemandas) usam os cartões de todos
 * os quadros; abrir um cartão em qualquer visão usa o mesmo ModalCartao.
 * Arrastar e soltar de cartões e listas (HTML5 nativo, em QuadroKanban); o resultado é
 * anunciado na região role="status" do aviso.
 *
 * Os dados vêm só de src/servicos/demandas-servico.ts. As classes (.dm-*, .rd-kpi, .h4x...)
 * vêm de css/style.css, importado por src/estilos/global.css.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  arquivarCartao,
  arquivarLista,
  arquivarQuadro,
  cartoesDaLista,
  concluirCartao,
  criarCartao,
  criarLista,
  criarQuadro,
  excluirCartao,
  excluirQuadro,
  hojeISO,
  listarCartoes,
  listarListas,
  listarMembros,
  listarQuadros,
  moverCartao,
  reabrirCartao,
  renomearLista,
  renomearQuadro,
  reordenarLista,
  resumirCartoes,
} from '../../servicos/demandas-servico.ts';
import type {
  Demanda,
  FiltroDemandas,
  Lista,
  Quadro,
  SituacaoDemanda,
} from '../../tipos/demanda.ts';
import AbasDemandas from './AbasDemandas.tsx';
import BarraQuadro, { type EditorQuadro } from './BarraQuadro.tsx';
import DialogoConfirmacao from './DialogoConfirmacao.tsx';
import FiltrosDemandas from './FiltrosDemandas.tsx';
import KpisDemandas from './KpisDemandas.tsx';
import ModalCartao, { type AvisoCartao } from './ModalCartao.tsx';
import CalendarioDemandas from './CalendarioDemandas.tsx';
import MinhasTarefas from './MinhasTarefas.tsx';
import QuadroKanban from './QuadroKanban.tsx';
import QuadroVazio from './QuadroVazio.tsx';
import ResultadoSituacao from './ResultadoSituacao.tsx';
import { mensagemDeErro } from './demandas-utilitarios.ts';
import { lerVista } from './vistas.ts';
import './demandas.css';

type EstadoCarga = 'carregando' | 'sucesso' | 'erro';

interface Aviso {
  tipo: 'ok' | 'erro';
  texto: string;
}

type Dialogo =
  | { tipo: 'arquivar-quadro' }
  | { tipo: 'excluir-quadro' }
  | { tipo: 'arquivar-lista'; lista: Lista };

interface Dados {
  quadros: Quadro[];
  quadroId: string | null;
  listas: Lista[];
  /** Cartões do quadro escolhido (visão Quadro, KPIs e abas). */
  cartoes: Demanda[];
  /** Cartões de todos os quadros (Minhas tarefas, Calendário) e as listas de todos eles. */
  todosCartoes: Demanda[];
  todasListas: Lista[];
}

/** Lê tudo do serviço. Escolhe `preferido` se existir; senão, o primeiro quadro. */
async function buscarDados(preferido: string | null): Promise<Dados> {
  const quadros = await listarQuadros();
  const escolhido = quadros.find((q) => q.id === preferido) ?? quadros[0] ?? null;
  const [todosCartoes, listasPorQuadro] = await Promise.all([
    listarCartoes(),
    Promise.all(quadros.map((q) => listarListas(q.id))),
  ]);
  const todasListas = listasPorQuadro.flat();
  const quadroId = escolhido?.id ?? null;
  return {
    quadros,
    quadroId,
    listas: todasListas.filter((l) => l.quadro_id === quadroId),
    cartoes: todosCartoes.filter((c) => c.quadro_id === quadroId),
    todosCartoes,
    todasListas,
  };
}

function Demandas() {
  const [params, setParams] = useSearchParams();
  const vista = lerVista(params.get('vista'));

  const [estado, setEstado] = useState<EstadoCarga>('carregando');
  const [erroCarga, setErroCarga] = useState('');
  const [quadros, setQuadros] = useState<Quadro[]>([]);
  const [quadroId, setQuadroId] = useState<string | null>(null);
  const [listas, setListas] = useState<Lista[]>([]);
  const [cartoes, setCartoes] = useState<Demanda[]>([]);
  const [todosCartoes, setTodosCartoes] = useState<Demanda[]>([]);
  const [todasListas, setTodasListas] = useState<Lista[]>([]);

  const [filtro, setFiltro] = useState<FiltroDemandas>({});
  // Liga o anúncio (aria-live) depois do primeiro clique em um KPI.
  const [anunciarFiltro, setAnunciarFiltro] = useState(false);
  const [editor, setEditor] = useState<EditorQuadro>(null);
  const [listaAdicionando, setListaAdicionando] = useState<string | null>(null);
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [cartaoAbertoId, setCartaoAbertoId] = useState<string | null>(null);

  // Quadro escolhido, lido pelas ações assíncronas sem depender de estado velho.
  const quadroAtual = useRef<string | null>(null);

  const aplicar = useCallback((dados: Dados) => {
    quadroAtual.current = dados.quadroId;
    setQuadros(dados.quadros);
    setQuadroId(dados.quadroId);
    setListas(dados.listas);
    setCartoes(dados.cartoes);
    setTodosCartoes(dados.todosCartoes);
    setTodasListas(dados.todasListas);
  }, []);

  const carregar = useCallback(
    async (preferido: string | null) => aplicar(await buscarDados(preferido)),
    [aplicar],
  );

  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    buscarDados(null)
      .then((dados) => {
        if (!ativo) return;
        aplicar(dados);
        setEstado('sucesso');
      })
      .catch((e: unknown) => {
        if (!ativo) return;
        setErroCarga(e instanceof Error ? e.message : String(e));
        setEstado('erro');
      });
    return () => {
      ativo = false;
    };
  }, [aplicar, tentativa]);

  const tentarDeNovo = () => {
    setEstado('carregando');
    setTentativa((n) => n + 1);
  };

  /** Roda uma alteração, recarrega e mostra o aviso. Devolve true se deu certo. */
  const executar = useCallback(
    async (
      acao: () => Promise<unknown>,
      padrao: string,
      sucesso?: string,
      quadroDepois?: () => string | null,
    ): Promise<boolean> => {
      try {
        await acao();
        await carregar(quadroDepois ? quadroDepois() : quadroAtual.current);
        setAviso(sucesso ? { tipo: 'ok', texto: sucesso } : null);
        return true;
      } catch (falha) {
        setAviso({ tipo: 'erro', texto: mensagemDeErro(falha, padrao) });
        return false;
      }
    },
    [carregar],
  );

  /* ---------- quadros ---------- */

  const limparFiltrosDoQuadro = () => setFiltro((f) => ({ texto: f.texto }));

  const alterarSituacao = (situacao: SituacaoDemanda | undefined) => {
    setAnunciarFiltro(true);
    setFiltro((f) => ({ ...f, situacao }));
  };

  const selecionarQuadro = (id: string) => {
    setEditor(null);
    setListaAdicionando(null);
    limparFiltrosDoQuadro();
    setAviso(null);
    void executar(
      async () => undefined,
      'Não foi possível abrir o quadro.',
      undefined,
      () => id,
    );
  };

  const salvarNomeQuadro = async (nome: string): Promise<boolean> => {
    const id = quadroAtual.current;
    if (editor === 'novo') {
      let novoId: string | null = null;
      const ok = await executar(
        async () => {
          novoId = (await criarQuadro(nome)).id;
        },
        'Não foi possível criar o quadro.',
        undefined,
        () => novoId,
      );
      if (ok) {
        limparFiltrosDoQuadro();
        setEditor(null);
      }
      return ok;
    }
    if (!id) return false;
    const ok = await executar(
      () => renomearQuadro(id, nome),
      'Não foi possível renomear o quadro.',
    );
    if (ok) setEditor(null);
    return ok;
  };

  const criarPrimeiroQuadro = async (nome: string): Promise<boolean> => {
    let novoId: string | null = null;
    return executar(
      async () => {
        novoId = (await criarQuadro(nome)).id;
      },
      'Não foi possível criar o quadro.',
      undefined,
      () => novoId,
    );
  };

  const confirmarDialogo = async () => {
    if (!dialogo) return;
    const id = quadroAtual.current;
    try {
      if (dialogo.tipo === 'arquivar-quadro' && id) await arquivarQuadro(id);
      else if (dialogo.tipo === 'excluir-quadro' && id) await excluirQuadro(id);
      else if (dialogo.tipo === 'arquivar-lista') await arquivarLista(dialogo.lista.id);
      const depoisDoQuadro = dialogo.tipo !== 'arquivar-lista';
      await carregar(depoisDoQuadro ? null : id);
    } catch (falha) {
      // O diálogo mostra o erro e continua aberto.
      throw falha instanceof Error ? falha : new Error(String(falha));
    }
    setAviso({
      tipo: 'ok',
      texto:
        dialogo.tipo === 'arquivar-quadro'
          ? 'Quadro arquivado'
          : dialogo.tipo === 'excluir-quadro'
            ? 'Quadro excluído'
            : 'Lista arquivada',
    });
    if (dialogo.tipo !== 'arquivar-lista') {
      setEditor(null);
      setListaAdicionando(null);
      limparFiltrosDoQuadro();
    }
    setDialogo(null);
  };

  /* ---------- listas ---------- */

  const criarNovaLista = (nome: string) => {
    const id = quadroAtual.current;
    if (!id) return Promise.resolve(false);
    return executar(() => criarLista(id, nome), 'Não foi possível criar a lista.');
  };

  const renomearUmaLista = (listaId: string, nome: string) =>
    executar(() => renomearLista(listaId, nome), 'Não foi possível renomear a lista.');

  /* ---------- cartões ---------- */

  const novoCartaoNaPrimeiraLista = () => {
    const primeira = listas[0];
    if (!primeira) {
      setAviso({ tipo: 'erro', texto: 'Crie uma lista primeiro.' });
      return;
    }
    setAviso(null);
    setListaAdicionando(primeira.id);
    if (vista !== 'quadro') setParams({ vista: 'quadro' });
  };

  const criarNovoCartao = (listaId: string, titulo: string) =>
    executar(() => criarCartao(listaId, titulo), 'Não foi possível criar o cartão.');

  const alternarConclusao = (c: Demanda): Promise<boolean> =>
    executar(
      () => (c.concluida ? reabrirCartao(c.id) : concluirCartao(c.id)),
      'Não foi possível atualizar o cartão.',
    );

  const moverParaLista = (c: Demanda, listaId: string) => {
    if (listaId === c.lista_id) return;
    void executar(() => moverCartao(c.id, listaId), 'Não foi possível mover o cartão.');
  };

  const moverNaLista = (c: Demanda, passo: -1 | 1) => {
    const indice = cartoesDaLista(cartoes, c.lista_id).findIndex((x) => x.id === c.id);
    void executar(
      () => moverCartao(c.id, c.lista_id, indice + passo),
      'Não foi possível mover o cartão.',
    );
  };

  const soltarCartao = (c: Demanda, destino: Lista, indice: number) => {
    const total = cartoesDaLista(cartoes, destino.id).filter((x) => x.id !== c.id).length + 1;
    void executar(
      () => moverCartao(c.id, destino.id, indice),
      'Não foi possível mover o cartão.',
      `Cartão "${c.titulo}" movido para a lista ${destino.nome}, posição ${indice + 1} de ${total}`,
    );
  };

  const soltarLista = (l: Lista, indice: number) =>
    void executar(
      () => reordenarLista(l.id, indice),
      'Não foi possível mover a lista.',
      `Lista ${l.nome} movida para a posição ${indice + 1} de ${listas.length}`,
    );

  const arquivarUmCartao = (c: Demanda) =>
    void executar(
      () => arquivarCartao(c.id),
      'Não foi possível arquivar o cartão.',
      'Cartão arquivado',
    );

  const excluirUmCartao = (c: Demanda) =>
    void executar(
      () => excluirCartao(c.id),
      'Não foi possível excluir o cartão.',
      'Cartão excluído',
    );

  /* ---------- modal do cartão ---------- */

  /** Roda a alteração do modal e recarrega (o quadro muda ao vivo). Lança se a alteração falhar. */
  const alterarCartaoAberto = useCallback(
    async (acao: () => Promise<unknown>) => {
      try {
        await acao();
      } finally {
        // Recarrega mesmo se a alteração falhou (ela pode ter feito só parte do trabalho).
        await carregar(quadroAtual.current).catch(() => undefined);
      }
    },
    [carregar],
  );

  const fecharCartao = useCallback(
    (opcoes?: { aviso?: AvisoCartao; recarregar?: boolean }) => {
      setCartaoAbertoId(null);
      if (opcoes?.aviso) setAviso(opcoes.aviso);
      if (opcoes?.recarregar) {
        void carregar(quadroAtual.current).catch((falha: unknown) =>
          setAviso({
            tipo: 'erro',
            texto: mensagemDeErro(falha, 'Não foi possível atualizar o quadro.'),
          }),
        );
      }
    },
    [carregar],
  );

  /* ---------- tela ---------- */

  // div em vez de header (como o protótipo): o rotas.test.tsx exige um único landmark "banner".
  const cabecalho = (
    <div className="h4x dm-cab">
      <div>
        <div className="lbl3 dm-cab__rotulo">Gestão do time</div>
        <h1>Demandas</h1>
        <p>
          Quadros com listas e cartões, no estilo Kanban: arraste, etiquete, comente e acompanhe
          prazos.
        </p>
      </div>
    </div>
  );

  if (estado === 'carregando') {
    return (
      <section className="pg3 pg-demandas">
        {cabecalho}
        <p className="empty4" role="status">
          Carregando demandas…
        </p>
      </section>
    );
  }

  if (estado === 'erro') {
    return (
      <section className="pg3 pg-demandas">
        {cabecalho}
        <p className="empty4" role="alert">
          Não foi possível carregar as demandas. {erroCarga}{' '}
          <button type="button" className="btn3 sm" onClick={tentarDeNovo}>
            Tentar de novo
          </button>
        </p>
      </section>
    );
  }

  const quadro = quadros.find((q) => q.id === quadroId);
  const blocoAviso = aviso && (
    <p
      className={`cap3 dm-aviso-acao ${aviso.tipo === 'erro' ? 'erro' : ''}`}
      role={aviso.tipo === 'erro' ? 'alert' : 'status'}
    >
      {aviso.texto}
    </p>
  );

  if (!quadro) {
    return (
      <section className="pg3 pg-demandas">
        {cabecalho}
        {blocoAviso}
        <QuadroVazio onCriar={criarPrimeiroQuadro} />
      </section>
    );
  }

  const resumo = resumirCartoes(cartoes);
  const cartaoAberto = todosCartoes.find((c) => c.id === cartaoAbertoId);
  const quadroDoCartao = cartaoAberto && quadros.find((q) => q.id === cartaoAberto.quadro_id);
  const hoje = hojeISO();
  const abrirCartao = (id: string) => {
    setAviso(null);
    setCartaoAbertoId(id);
  };

  return (
    <section className="pg3 pg-demandas">
      {cabecalho}
      <KpisDemandas
        resumo={resumo}
        situacao={filtro.situacao}
        onAlterarSituacao={alterarSituacao}
      />
      <BarraQuadro
        quadros={quadros}
        quadro={quadro}
        editor={editor}
        onSelecionar={selecionarQuadro}
        onNovoCartao={novoCartaoNaPrimeiraLista}
        onAbrirEditor={(e) => {
          setAviso(null);
          setEditor(e);
        }}
        onFecharEditor={() => setEditor(null)}
        onSalvarNome={salvarNomeQuadro}
        onArquivar={() => setDialogo({ tipo: 'arquivar-quadro' })}
        onExcluir={() => setDialogo({ tipo: 'excluir-quadro' })}
      />
      {blocoAviso}
      <AbasDemandas
        vista={vista}
        abertos={resumo.abertos}
        atrasados={resumo.atrasados}
        situacao={filtro.situacao}
        onLimparSituacao={() => alterarSituacao(undefined)}
      />
      <FiltrosDemandas
        filtro={filtro}
        etiquetas={quadro.etiquetas}
        membros={listarMembros(cartoes)}
        onChange={setFiltro}
      />
      <ResultadoSituacao
        vista={vista}
        cartoes={cartoes}
        todosCartoes={todosCartoes}
        filtro={filtro}
        hoje={hoje}
        anunciar={anunciarFiltro}
        onLimpar={() => alterarSituacao(undefined)}
      />
      {vista === 'quadro' && (
        <QuadroKanban
          quadro={quadro}
          listas={listas}
          cartoes={cartoes}
          filtro={filtro}
          listaAdicionando={listaAdicionando}
          onAbrirAdicionar={setListaAdicionando}
          onFecharAdicionar={() => setListaAdicionando(null)}
          onCriarCartao={criarNovoCartao}
          onRenomearLista={renomearUmaLista}
          onArquivarLista={(lista) => setDialogo({ tipo: 'arquivar-lista', lista })}
          onCriarLista={criarNovaLista}
          arrastavel={!cartaoAberto && !dialogo && editor === null}
          onSoltarCartao={soltarCartao}
          onSoltarLista={soltarLista}
          onAlternar={(c) => void alternarConclusao(c)}
          onMoverParaLista={moverParaLista}
          onMoverNaLista={moverNaLista}
          onArquivarCartao={arquivarUmCartao}
          onExcluirCartao={excluirUmCartao}
          onAbrirCartao={abrirCartao}
        />
      )}
      {vista === 'minhas' && (
        <MinhasTarefas
          cartoes={todosCartoes}
          quadros={quadros}
          listas={todasListas}
          filtro={filtro}
          hoje={hoje}
          onAlternar={alternarConclusao}
          onAbrirCartao={abrirCartao}
        />
      )}
      {vista === 'calendario' && (
        <CalendarioDemandas
          cartoes={todosCartoes}
          quadros={quadros}
          listas={todasListas}
          filtro={filtro}
          hoje={hoje}
          onAlternar={alternarConclusao}
          onAbrirCartao={abrirCartao}
        />
      )}
      {cartaoAberto && quadroDoCartao && (
        <ModalCartao
          key={cartaoAberto.id}
          cartao={cartaoAberto}
          quadro={quadroDoCartao}
          listas={todasListas.filter((l) => l.quadro_id === cartaoAberto.quadro_id)}
          membrosSugeridos={listarMembros(
            todosCartoes.filter((c) => c.quadro_id === cartaoAberto.quadro_id),
          )}
          onAlterar={alterarCartaoAberto}
          onArquivar={() => arquivarCartao(cartaoAberto.id)}
          onExcluir={() => excluirCartao(cartaoAberto.id)}
          onFechar={fecharCartao}
        />
      )}
      {dialogo && (
        <DialogoConfirmacao
          titulo={
            dialogo.tipo === 'excluir-quadro'
              ? 'Excluir quadro?'
              : dialogo.tipo === 'arquivar-quadro'
                ? 'Arquivar quadro?'
                : 'Arquivar lista?'
          }
          rotuloConfirmar={dialogo.tipo === 'excluir-quadro' ? 'Excluir quadro' : 'Arquivar'}
          icone={dialogo.tipo === 'excluir-quadro' ? 'trash' : 'arch'}
          onConfirmar={confirmarDialogo}
          onCancelar={() => setDialogo(null)}
        >
          {dialogo.tipo === 'excluir-quadro' && (
            <>
              <p>
                O quadro <b>{quadro.nome}</b> será excluído, com TODAS as listas e cartões dele.
              </p>
              <p className="confirmar-exclusao__irreversivel">Esta ação não pode ser desfeita.</p>
            </>
          )}
          {dialogo.tipo === 'arquivar-quadro' && (
            <p>
              Arquivar o quadro <b>{quadro.nome}</b>? Listas e cartões somem da tela.
            </p>
          )}
          {dialogo.tipo === 'arquivar-lista' && (
            <p>
              Arquivar a lista <b>{dialogo.lista.nome}</b>? Os cartões dela somem do quadro.
            </p>
          )}
        </DialogoConfirmacao>
      )}
    </section>
  );
}

export default Demandas;
