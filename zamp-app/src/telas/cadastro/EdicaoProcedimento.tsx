/**
 * Edição de um procedimento do time (T5b): `/cadastro?passo=editor&editar=<id>`.
 * Referência: procedimentos.referencia.js (`procParaRascunho` 81, `salvar` com `editId` 137-148,
 * `excluir` 148, banner e rodapé 187-209, ação `editar` 239).
 *
 * O item vem sempre do serviço (a URL só tem o id), então recarregar a página reabre o editor.
 * Id inexistente: volta para /cadastro substituindo o histórico.
 * Diferenças do novo procedimento: NÃO grava rascunho automático e NÃO mexe no rascunho guardado
 * de outro procedimento; "Descartar" volta ao Detalhe sem alterar nada guardado (o protótipo
 * limpa o rascunho guardado aqui; esta tela não, para não perder o rascunho de outro item).
 * Salvar cria uma nova versão (mesmos `id`, `codigo` e `criado_em`; `versao` + 1).
 */

import { useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { mostrarAviso } from '../../componentes/avisos.ts';
import {
  atualizarProcedimentoDoTime,
  excluirProcedimentoDoTime,
  obterProcedimentoDoTimePorId,
  validarRascunhoParaSalvar,
  type ErroValidacao,
  type StatusTime,
} from '../../servicos/procedimentos-time-servico.ts';
import EditorProcedimento from './EditorProcedimento.tsx';
import {
  MENSAGEM_ERRO_GRAVACAO,
  MENSAGEM_SUCESSO,
  chaveErro,
  errosParaEditor,
  idDoCampo,
} from './erros-salvar.ts';
import { LateralEditor } from './LateralEditor.tsx';
import type { Rascunho } from './rascunho-tipos.ts';
import { rascunhoDeLinhaDoTime, rascunhoFoiAlterado } from './rascunho-utilitarios.ts';

interface Carregado {
  inicial: Rascunho;
  status: StatusTime;
}

function EdicaoProcedimento({ id }: { id: string }) {
  const navegar = useNavigate();
  // Lido uma vez ao entrar: depois de salvar ou excluir, a tela não relê um item que mudou.
  const [carregado] = useState<Carregado | null>(() => {
    const linha = obterProcedimentoDoTimePorId(id);
    return linha ? { inicial: rascunhoDeLinhaDoTime(linha), status: linha.status } : null;
  });
  const [rascunho, setRascunho] = useState<Rascunho | null>(carregado?.inicial ?? null);
  const [invalidos, setInvalidos] = useState<ErroValidacao[]>([]);
  const [salvando, setSalvando] = useState(false);
  const salvandoRef = useRef(false);

  if (!carregado || !rascunho) return <Navigate to="/cadastro" replace />;

  // Ao editar, some só a marca dos campos que deixaram de ser inválidos.
  const aoMudar = (novo: Rascunho) => {
    setRascunho(novo);
    if (invalidos.length === 0) return;
    const ainda = new Set(validarRascunhoParaSalvar(novo).todos.map(chaveErro));
    const restantes = invalidos.filter((e) => ainda.has(chaveErro(e)));
    if (restantes.length !== invalidos.length) setInvalidos(restantes);
  };

  const aoSalvar = (status: StatusTime) => {
    if (salvandoRef.current) return;
    salvandoRef.current = true;
    setSalvando(true);
    const liberar = () => {
      salvandoRef.current = false;
      setSalvando(false);
    };
    const resultado = atualizarProcedimentoDoTime(id, rascunho, status);
    if (!resultado.ok) {
      liberar();
      if (resultado.motivo === 'validacao') {
        setInvalidos(resultado.todos);
        mostrarAviso(resultado.erro.mensagem, 'erro');
        document.getElementById(idDoCampo(resultado.erro))?.focus();
      } else if (resultado.motivo === 'inexistente') {
        mostrarAviso('Este procedimento não existe mais.', 'erro');
        navegar('/biblioteca', { replace: true });
      } else {
        mostrarAviso(MENSAGEM_ERRO_GRAVACAO, 'erro');
      }
      return;
    }
    mostrarAviso(MENSAGEM_SUCESSO[status], 'sucesso');
    navegar(`/biblioteca/${resultado.linha.id}`);
  };

  const aoExcluir = () => {
    if (!excluirProcedimentoDoTime(id)) {
      mostrarAviso(
        'Não foi possível excluir: o navegador não permitiu gravar. O rascunho continua na Biblioteca.',
        'erro',
      );
      return;
    }
    mostrarAviso('Rascunho excluído', 'sucesso');
    navegar('/biblioteca');
  };

  return (
    <EditorProcedimento
      rascunho={rascunho}
      aoMudar={aoMudar}
      erros={errosParaEditor(invalidos)}
      salvando={salvando}
      aoSalvar={aoSalvar}
      lateral={<LateralEditor rascunho={rascunho} />}
      modoEdicao={{
        statusAtual: carregado.status,
        alterado: rascunhoFoiAlterado(carregado.inicial, rascunho),
        aoExcluir,
      }}
      aoDescartar={() => navegar(`/biblioteca/${id}`)}
    />
  );
}

export default EdicaoProcedimento;
