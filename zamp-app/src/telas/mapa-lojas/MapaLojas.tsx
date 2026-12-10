/**
 * Tela: Mapa de lojas
 * Rota: /mapa
 * Onde estão as lojas atendidas, estado por estado. Permite cadastrar, editar e excluir
 * lojas (gravadas pelo serviço de lojas; sem login nesta fase, todos podem editar).
 * Excluir pede confirmação e apaga também as pendências da loja.
 * Referência: referencia/telas/mapa.js (mapaView, lojasView, mapaSvg),
 * backup/prototipo_v1_funcionando.html
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { nomeDoEstado } from '../../componentes/mapa-brasil-contornos.ts';
import { listarLojas, listarPendenciasDaLoja } from '../../servicos/lojas-servico.ts';
import type { Loja, SituacaoLoja } from '../../tipos/loja.ts';
import { ConfirmarExclusaoLoja } from './ConfirmarExclusaoLoja.tsx';
import { FormularioLoja } from './FormularioLoja.tsx';
import { IconeMais } from './IconesLoja.tsx';
import { PainelLojas } from './PainelLojas.tsx';
import { SecaoAlertas } from './SecaoAlertas.tsx';
import { useCompacto } from './useCompacto.ts';
import { lerEstadoMapa, urlDoMapa } from '../../utilitarios/alertas-regras.ts';
import { filtrarLojas, resumirLojas, type FiltroLojas } from './filtro-lojas.ts';
import './mapa-lojas.css';

type Carga = { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; lojas: Loja[] };

/** Formulário aberto: loja em edição (null = cadastro novo) e estado já escolhido. */
interface FormularioAberto {
  loja: Loja | null;
  uf: string;
}

/** Loja a excluir e quantas pendências dela serão apagadas (null = não foi possível contar). */
interface ExclusaoAberta {
  loja: Loja;
  pendencias: number | null;
}

/** Para onde o foco volta quando o formulário ou o diálogo de exclusão fecha. */
type DestinoFoco =
  { tipo: 'cadastrar' } | { tipo: 'editar'; id: string } | { tipo: 'excluir'; id: string };

const SEM_LOJAS: Loja[] = [];

function MapaLojas() {
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [versao, setVersao] = useState(0);
  const [filtro, setFiltro] = useState<FiltroLojas>({ termo: '', situacao: '' });
  const [formulario, setFormulario] = useState<FormularioAberto | null>(null);
  const [exclusao, setExclusao] = useState<ExclusaoAberta | null>(null);
  const [mensagem, setMensagem] = useState('');
  // KPI "Estados atendidos" ativo (só troca o mapa para azul; não filtra nada)
  const [kpiEstados, setKpiEstados] = useState(false);
  // Painel de alertas em tela cheia (celular): ?painel=1; some o restante da tela
  const [params, setParams] = useSearchParams();
  const compacto = useCompacto();
  const botaoCadastrar = useRef<HTMLButtonElement>(null);
  const destinoFoco = useRef<DestinoFoco | null>(null);

  // Carrega na abertura e de novo após cada gravação (versao muda).
  // Na recarga a lista antiga continua na tela até a nova chegar.
  useEffect(() => {
    let ativo = true;
    listarLojas().then(
      (lojas) => {
        if (ativo) setCarga({ estado: 'pronto', lojas });
      },
      () => {
        if (ativo) setCarga({ estado: 'erro' });
      },
    );
    return () => {
      ativo = false;
    };
  }, [versao]);

  // Ao fechar o formulário ou o diálogo, devolve o foco ao botão de origem
  // (ou ao "Cadastrar loja", que é estável).
  useEffect(() => {
    const destino = destinoFoco.current;
    if (formulario || exclusao || !destino) return;
    destinoFoco.current = null;
    if (destino.tipo !== 'cadastrar') {
      const atributo = destino.tipo === 'editar' ? 'editarLoja' : 'excluirLoja';
      const botao = Array.from(
        document.querySelectorAll<HTMLButtonElement>(
          destino.tipo === 'editar' ? '[data-editar-loja]' : '[data-excluir-loja]',
        ),
      ).find((b) => b.dataset[atributo] === destino.id);
      if (botao) {
        botao.focus();
        return;
      }
    }
    botaoCadastrar.current?.focus();
  }, [formulario, exclusao]);

  const lojas = carga.estado === 'pronto' ? carga.lojas : SEM_LOJAS;
  const resumo = resumirLojas(lojas);
  const lojasVisiveis = useMemo(() => filtrarLojas(lojas, filtro), [lojas, filtro]);

  // KPI de situação: clicar de novo desfaz; '' mostra todas (o estado escolhido continua).
  // Todos os KPIs de lojas desfazem o filtro de alertas (o mapa volta ao azul).
  // Com filtro de alertas ou "Estados atendidos" ativo, o clique só escolhe a situação (não desfaz).
  const alternarSituacao = (
    situacao: SituacaoLoja | '',
    desfazer: boolean,
    limparNivel: () => void,
  ) => {
    setKpiEstados(false);
    limparNivel();
    setFiltro((atual) => ({
      ...atual,
      situacao: desfazer && atual.situacao === situacao ? '' : situacao,
    }));
  };
  // Trocar a situação pelas abas do painel de lojas também tira o destaque de "Estados atendidos".
  const mudarFiltro = (novo: FiltroLojas) => {
    if (novo.situacao !== filtro.situacao) setKpiEstados(false);
    setFiltro(novo);
  };
  const escolherLojas = (limparNivel: () => void) => {
    setKpiEstados(false);
    limparNivel();
    setFiltro((atual) => ({ ...atual, situacao: '' }));
  };
  const escolherEstados = (limparNivel: () => void) => {
    setKpiEstados(true);
    limparNivel();
    setFiltro((atual) => ({ ...atual, situacao: '' }));
  };

  const abrirCadastro = (uf = '') => {
    setMensagem('');
    setFormulario({ loja: null, uf });
  };

  const abrirEdicao = (loja: Loja) => {
    setMensagem('');
    setFormulario({ loja, uf: loja.uf });
  };

  // Conta as pendências antes de abrir o diálogo, para o aviso já sair completo.
  const abrindoExclusao = useRef(false);
  const abrirExclusao = async (loja: Loja) => {
    if (abrindoExclusao.current) return;
    abrindoExclusao.current = true;
    setMensagem('');
    // Se a contagem falhar, o aviso fica genérico (null).
    const pendencias = await listarPendenciasDaLoja(loja.id).then(
      (lista) => lista.length,
      () => null,
    );
    abrindoExclusao.current = false;
    setExclusao({ loja, pendencias });
  };

  const cancelarExclusao = () => {
    if (exclusao) destinoFoco.current = { tipo: 'excluir', id: exclusao.loja.id };
    setExclusao(null);
  };

  const aoExcluir = (loja: Loja) => {
    destinoFoco.current = { tipo: 'cadastrar' };
    setExclusao(null);
    // O estado selecionado e os filtros continuam; a lista, o mapa e a contagem recarregam.
    setMensagem(`Loja "${loja.nome}" excluída.`);
    setVersao((v) => v + 1);
  };

  const cancelar = () => {
    destinoFoco.current = formulario?.loja
      ? { tipo: 'editar', id: formulario.loja.id }
      : { tipo: 'cadastrar' };
    setFormulario(null);
  };

  const aoSalvar = (loja: Loja) => {
    const editada = Boolean(formulario?.loja);
    destinoFoco.current = { tipo: 'cadastrar' };
    setFormulario(null);
    // O estado escolhido fica na URL (junto com o filtro de alertas, se houver).
    const atual = lerEstadoMapa(params);
    setParams(
      new URLSearchParams(urlDoMapa({ uf: loja.uf, nivel: atual.nivel }).split('?')[1] ?? ''),
      {
        replace: true,
      },
    );
    // A busca por texto esconderia a lista do estado; o filtro de situação continua.
    setFiltro((atual) => ({ ...atual, termo: '' }));
    setMensagem(
      editada
        ? `Loja "${loja.nome}" atualizada.`
        : `Loja "${loja.nome}" cadastrada em ${nomeDoEstado(loja.uf)}.`,
    );
    setVersao((v) => v + 1);
  };

  const podeCadastrar = carga.estado === 'pronto' && !formulario;
  const emPainel =
    compacto &&
    lerEstadoMapa(params).painel &&
    carga.estado === 'pronto' &&
    !formulario &&
    lojas.length > 0;

  return (
    <div className="mapa-lojas">
      {!emPainel && (
        <div className="mapa-lojas__header">
          <div className="mapa-lojas__header-texto">
            <div className="mapa-lojas__rotulo">Operação</div>
            <h1 className="mapa-lojas__titulo">Mapa de lojas</h1>
            <p className="mapa-lojas__descricao">
              Onde estão as lojas atendidas, estado por estado. Clique em um estado para ver as
              lojas ou cadastrar uma nova.
            </p>
          </div>
          {podeCadastrar && (
            <div className="mapa-lojas__header-acoes">
              <Link to="/importar" className="mapa-lojas__botao-secundario-cabecalho">
                <Icone name="upload" tamanho={16} />
                Importar planilha
              </Link>
              <button
                ref={botaoCadastrar}
                type="button"
                className="mapa-lojas__botao-principal"
                onClick={() => abrirCadastro()}
              >
                <IconeMais />
                Cadastrar loja
              </button>
            </div>
          )}
        </div>
      )}

      {carga.estado === 'pronto' && !emPainel && (
        <p
          className={`mapa-lojas__confirmacao${mensagem ? ' mapa-lojas__confirmacao--visivel' : ''}`}
          role="status"
        >
          {mensagem}
        </p>
      )}

      {carga.estado === 'carregando' ? (
        <p className="mapa-lojas__vazio" role="status">
          Carregando lojas…
        </p>
      ) : carga.estado === 'erro' ? (
        <p className="mapa-lojas__vazio" role="alert">
          Não foi possível carregar as lojas. Recarregue a página para tentar de novo.
        </p>
      ) : formulario ? (
        <div className="mapa-lojas__formulario">
          <FormularioLoja
            // A chave reinicia o formulário ao trocar de loja.
            key={formulario.loja?.id ?? 'nova'}
            loja={formulario.loja}
            ufInicial={formulario.uf}
            lojas={lojas}
            onSalvar={aoSalvar}
            onCancelar={cancelar}
          />
        </div>
      ) : lojas.length === 0 ? (
        <section className="mapa-lojas__sem-lojas" aria-labelledby="mapa-lojas-sem-lojas">
          <span className="am-icone-sucesso mapa-lojas__sem-lojas-icone" aria-hidden="true">
            <Icone name="map-pin" tamanho={20} />
          </span>
          <b id="mapa-lojas-sem-lojas">Nenhuma loja cadastrada ainda</b>
          <p className="mapa-lojas__detalhe">
            Quando as lojas forem cadastradas, cada estado do mapa ganha cor conforme a quantidade,
            e você pode clicar nele para ver a lista.
          </p>
          <button
            type="button"
            className="mapa-lojas__botao-principal mapa-lojas__botao-principal--inicio"
            onClick={() => abrirCadastro()}
          >
            <IconeMais />
            Cadastrar a primeira loja
          </button>
        </section>
      ) : (
        <SecaoAlertas
          versao={versao}
          situacaoMapa={
            filtro.situacao === 'ativa' || filtro.situacao === 'implantacao' ? filtro.situacao : ''
          }
          resumoLojas={({ nivel, limparNivel }) => (
            <div className="mapa-lojas__grupo-kpis">
              <p className="am-rotulo-grupo" aria-hidden="true">
                Resumo das lojas
              </p>
              <section className="mapa-lojas__numeros" aria-label="Resumo das lojas">
                <button
                  type="button"
                  className="mapa-lojas__kpi rd-kpi rd-kpi-filtro"
                  aria-pressed={!nivel && !kpiEstados && filtro.situacao === ''}
                  aria-label={`Ver todas as lojas: ${resumo.total}`}
                  onClick={() => escolherLojas(limparNivel)}
                >
                  <span className="mapa-lojas__kpi-rotulo">Lojas</span>
                  <b className="mapa-lojas__kpi-valor">{resumo.total}</b>
                  <span className="mapa-lojas__kpi-nota">em todo o Brasil</span>
                </button>
                <button
                  type="button"
                  className="mapa-lojas__kpi rd-kpi rd-kpi-filtro"
                  aria-pressed={!nivel && kpiEstados}
                  aria-label={`Estados atendidos: ${resumo.estados} de 27`}
                  onClick={() => escolherEstados(limparNivel)}
                >
                  <span className="mapa-lojas__kpi-rotulo">Estados atendidos</span>
                  <b className="mapa-lojas__kpi-valor">{resumo.estados}</b>
                  <span className="mapa-lojas__kpi-nota">de 27 estados</span>
                </button>
                <button
                  type="button"
                  className="mapa-lojas__kpi rd-kpi rd-kpi-filtro"
                  aria-pressed={!nivel && !kpiEstados && filtro.situacao === 'ativa'}
                  aria-label={`${filtro.situacao === 'ativa' ? 'Limpar filtro' : 'Filtrar'}: lojas ativas, ${resumo.ativas}`}
                  onClick={() => alternarSituacao('ativa', !nivel && !kpiEstados, limparNivel)}
                >
                  <span className="mapa-lojas__kpi-rotulo">
                    <i className="mapa-lojas__ponto mapa-lojas__ponto--ativa" aria-hidden="true" />
                    Ativas
                  </span>
                  <b className="mapa-lojas__kpi-valor">{resumo.ativas}</b>
                  <span className="mapa-lojas__kpi-nota">em operação</span>
                </button>
                <button
                  type="button"
                  className="mapa-lojas__kpi rd-kpi rd-kpi-filtro"
                  aria-pressed={!nivel && !kpiEstados && filtro.situacao === 'implantacao'}
                  aria-label={`${filtro.situacao === 'implantacao' ? 'Limpar filtro' : 'Filtrar'}: lojas em implantação, ${resumo.emImplantacao}`}
                  onClick={() =>
                    alternarSituacao('implantacao', !nivel && !kpiEstados, limparNivel)
                  }
                >
                  <span className="mapa-lojas__kpi-rotulo">
                    <i
                      className="mapa-lojas__ponto mapa-lojas__ponto--implantacao"
                      aria-hidden="true"
                    />
                    Em implantação
                  </span>
                  <b className="mapa-lojas__kpi-valor">{resumo.emImplantacao}</b>
                  <span className="mapa-lojas__kpi-nota">abertura em andamento</span>
                </button>
              </section>
            </div>
          )}
          painelLojas={({ uf, limparUf }) => (
            <aside className="am-cartao mapa-lojas__painel" aria-label="Lojas">
              <PainelLojas
                lojas={lojas}
                lojasVisiveis={lojasVisiveis}
                ufSelecionada={uf}
                filtro={filtro}
                onMudarFiltro={mudarFiltro}
                onVerTodos={limparUf}
                onEditar={abrirEdicao}
                onExcluir={abrirExclusao}
                onCadastrarNoEstado={abrirCadastro}
              />
            </aside>
          )}
        />
      )}

      {exclusao && (
        <ConfirmarExclusaoLoja
          loja={exclusao.loja}
          pendencias={exclusao.pendencias}
          onExcluida={aoExcluir}
          onCancelar={cancelarExclusao}
        />
      )}
    </div>
  );
}

export default MapaLojas;
