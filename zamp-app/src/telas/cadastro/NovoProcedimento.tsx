/**
 * Tela: Novo procedimento
 * Rota única: /cadastro. Os passos seguintes usam `?passo=` e `?aba=` (decisão D1).
 *
 * Sem parâmetro: "ponto de partida" (T1). Com `?passo=entrada`: Entrada de material, com as abas
 * Upload inteligente e Manual (serviço simulado). Com `?passo=editor`: editor do rascunho (T2a).
 * O rascunho vive em estado do React e é gravado no navegador 300 ms depois de cada alteração
 * (T3, usar-rascunho-automatico). Abrir `?passo=editor` sem ter escolhido (recarga ou link
 * direto) volta para /cadastro, onde a faixa "Você tem um rascunho..." oferece retomar.
 * Escolher modelo/"Começar novo"/cópia NÃO apaga o guardado; ele só é sobrescrito quando o novo
 * rascunho tiver conteúdo (como o protótipo). Descartar (editor ou faixa) apaga o guardado.
 */

import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { mostrarAviso } from '../../componentes/avisos.ts';
import { obterProcedimentoPorIdComTime } from '../../servicos/procedimentos-servico.ts';
import { limparRascunhoGuardado } from '../../servicos/rascunho-procedimento-servico.ts';
import {
  salvarProcedimentoDoTime,
  validarRascunhoParaSalvar,
  type ErroValidacao,
  type StatusTime,
} from '../../servicos/procedimentos-time-servico.ts';
import EdicaoProcedimento from './EdicaoProcedimento.tsx';
import {
  MENSAGEM_ERRO_GRAVACAO,
  MENSAGEM_SUCESSO,
  chaveErro,
  errosParaEditor,
  idDoCampo,
} from './erros-salvar.ts';
import { useRascunhoAutomatico } from './usar-rascunho-automatico.ts';
import EditorProcedimento from './EditorProcedimento.tsx';
import { LateralEditor } from './LateralEditor.tsx';
import EntradaMaterial from './EntradaMaterial.tsx';
import PontoDePartida from './PontoDePartida.tsx';
import type { EscolhaInicio } from './modelos-procedimento.ts';
import type { Rascunho } from './rascunho-tipos.ts';
import { novoRascunhoVazio, rascunhoDeCopia, rascunhoDeModelo } from './rascunho-utilitarios.ts';

function rascunhoInicial(escolha: EscolhaInicio): Rascunho | null {
  if (escolha.tipo === 'modelo') return rascunhoDeModelo(escolha.modelo);
  if (escolha.tipo === 'copia') {
    const p = obterProcedimentoPorIdComTime(escolha.procedimentoId);
    return p ? rascunhoDeCopia(p) : null;
  }
  return novoRascunhoVazio();
}

function NovoProcedimentoFluxo() {
  const [params, setParams] = useSearchParams();
  const navegar = useNavigate();
  const local = useLocation();
  // "Criar cópia" do Detalhe: `navigate('/cadastro?passo=editor', { state: { copiarDe: id } })`.
  // O conteúdo não vai na URL nem no estado; só o id, resolvido aqui.
  const [rascunho, setRascunho] = useState<Rascunho | null>(() => {
    const id = (local.state as { copiarDe?: unknown } | null)?.copiarDe;
    return typeof id === 'string' ? rascunhoInicial({ tipo: 'copia', procedimentoId: id }) : null;
  });
  const [invalidos, setInvalidos] = useState<ErroValidacao[]>([]);
  const [salvando, setSalvando] = useState(false);
  const salvandoRef = useRef(false);

  // O pedido de cópia vale uma vez: sem ele no histórico, "voltar" não reabre outra cópia.
  const pediuCopia = local.state !== null && typeof local.state === 'object';
  useEffect(() => {
    if (pediuCopia) navegar(`${local.pathname}${local.search}`, { replace: true, state: null });
    // Só ao montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const editorAberto = params.get('passo') === 'editor' && rascunho !== null;
  const { cancelar } = useRascunhoAutomatico(editorAberto ? rascunho : null);

  const abrirEditor = (inicial: Rascunho) => {
    setRascunho(inicial);
    const prox = new URLSearchParams(params);
    prox.set('passo', 'editor');
    setParams(prox);
  };

  // Ao editar, some só a marca dos campos que deixaram de ser inválidos.
  const aoMudar = (novo: Rascunho) => {
    setRascunho(novo);
    if (invalidos.length === 0) return;
    const ainda = new Set(validarRascunhoParaSalvar(novo).todos.map(chaveErro));
    const restantes = invalidos.filter((e) => ainda.has(chaveErro(e)));
    if (restantes.length !== invalidos.length) setInvalidos(restantes);
  };

  const aoSalvar = (status: StatusTime) => {
    if (!rascunho || salvandoRef.current) return;
    salvandoRef.current = true;
    setSalvando(true);
    const liberar = () => {
      salvandoRef.current = false;
      setSalvando(false);
    };
    const resultado = salvarProcedimentoDoTime(rascunho, status);
    if (!resultado.ok) {
      liberar();
      if (resultado.motivo === 'validacao') {
        setInvalidos(resultado.todos);
        mostrarAviso(resultado.erro.mensagem, 'erro');
        document.getElementById(idDoCampo(resultado.erro))?.focus();
      } else {
        mostrarAviso(MENSAGEM_ERRO_GRAVACAO, 'erro');
      }
      return;
    }
    cancelar();
    limparRascunhoGuardado();
    mostrarAviso(MENSAGEM_SUCESSO[status], 'sucesso');
    navegar(`/biblioteca/${resultado.linha.id}`);
  };

  const aoEscolher = (escolha: EscolhaInicio) => {
    if (escolha.tipo === 'entrada') {
      const prox = new URLSearchParams(params);
      prox.set('passo', 'entrada');
      setParams(prox);
      return;
    }
    const inicial = rascunhoInicial(escolha);
    if (inicial) abrirEditor(inicial);
  };

  if (params.get('passo') === 'editor') {
    if (!rascunho) return <Navigate to="/cadastro" replace />;
    return (
      <EditorProcedimento
        rascunho={rascunho}
        aoMudar={aoMudar}
        erros={errosParaEditor(invalidos)}
        salvando={salvando}
        aoSalvar={aoSalvar}
        lateral={<LateralEditor rascunho={rascunho} />}
        aoDescartar={() => {
          cancelar();
          limparRascunhoGuardado();
          setRascunho(null);
          setInvalidos([]);
          navegar('/cadastro', { replace: true });
        }}
      />
    );
  }

  if (params.get('passo') === 'entrada') {
    return (
      <EntradaMaterial
        aoComecarEmBranco={() => abrirEditor(novoRascunhoVazio())}
        aoAprovar={abrirEditor}
        aoVoltar={() => navegar('/cadastro')}
      />
    );
  }

  return <PontoDePartida aoEscolher={aoEscolher} aoRetomar={abrirEditor} />;
}

/**
 * Rota /cadastro. `?passo=editor&editar=<id>` abre a edição de um procedimento do time (T5b);
 * qualquer outro `passo` ignora `editar` e segue o fluxo de novo procedimento, que não muda.
 */
function NovoProcedimento() {
  const [params] = useSearchParams();
  const editar = params.get('editar');
  if (params.get('passo') === 'editor' && editar) {
    return <EdicaoProcedimento key={editar} id={editar} />;
  }
  return <NovoProcedimentoFluxo />;
}

export default NovoProcedimento;
