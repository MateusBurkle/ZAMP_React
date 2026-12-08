/**
 * Linha de um agendamento (usada no dia, no "Sem data" e na lista da semana). O CSS escolhe o
 * leiaute: colunas em telas largas, duas linhas no tablet e cartão empilhado no celular.
 * Situação editável direto na linha; editar e excluir abrem os diálogos.
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import type { Agendamento } from '../../tipos/agenda.ts';
import type { SituacaoFornecedor } from '../../tipos/ficha-loja.ts';
import type { Loja } from '../../tipos/loja.ts';
import { SEM_MONTADORA } from '../../utilitarios/agenda-regras.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import ControleSituacaoAgenda from './ControleSituacaoAgenda.tsx';
import { codigoLoja, resumoAgendamento, tituloLojaAgenda } from './agenda-utilitarios.ts';

interface LinhaAgendamentoProps {
  agendamento: Agendamento;
  loja: Loja | undefined;
  /** Na lista da semana o fornecedor aparece na linha (não há cabeçalho de grupo) */
  mostrarFornecedor?: boolean;
  ocupado?: boolean;
  onSituacao: (a: Agendamento, situacao: SituacaoFornecedor) => void;
  onEditar: (a: Agendamento) => void;
  onExcluir: (a: Agendamento) => void;
}

export function LinhaAgendamento({
  agendamento: a,
  loja,
  mostrarFornecedor,
  ocupado,
  onSituacao,
  onEditar,
  onExcluir,
}: LinhaAgendamentoProps) {
  const titulo = tituloLojaAgenda(loja);
  const resumo = resumoAgendamento(a, loja);
  const codigo = codigoLoja(loja);
  return (
    <li className="ag-linha">
      <div className="ag-linha__loja">
        <b className="ag-linha__titulo">{titulo}</b>
        <span className="ag-linha__codigo">
          {codigo && <span>Código {codigo}</span>}
          {loja && (
            <Link to={`/lojas/${encodeURIComponent(loja.id)}`} className="ag-abrir-ficha">
              Abrir ficha
              <span className="somente-leitor"> de {titulo}</span>
              <Icone name="arrow" tamanho={16} />
            </Link>
          )}
        </span>
      </div>
      <p className="ag-linha__servico">{a.servico}</p>
      <p className="ag-linha__montadora">
        {mostrarFornecedor && <b className="ag-linha__fornecedor">{a.fornecedor}</b>}
        {a.montadora ? (
          <span>{a.montadora}</span>
        ) : (
          <span className="ag-suave">{SEM_MONTADORA}</span>
        )}
      </p>
      <p className="ag-linha__data">
        <span className="ag-rotulo-cartao">Data: </span>
        {a.data ? isoParaTexto(a.data) : <span className="ag-suave">Sem data</span>}
      </p>
      <div className="ag-linha__situacao">
        <ControleSituacaoAgenda
          rotulo={`Situação: ${resumo}`}
          valor={a.situacao}
          disabled={ocupado}
          onChange={(s) => onSituacao(a, s)}
        />
      </div>
      <div className="ag-linha__acoes">
        <button
          type="button"
          className="ficha-botao-icone ag-acao ag-acao--editar"
          aria-label={`Editar agendamento: ${resumo}`}
          onClick={() => onEditar(a)}
        >
          <Icone name="pencil" tamanho={18} />
        </button>
        <button
          type="button"
          className="ficha-botao-icone ag-acao ag-acao--excluir"
          aria-label={`Excluir agendamento: ${resumo}`}
          onClick={() => onExcluir(a)}
        >
          <Icone name="trash" tamanho={18} />
        </button>
      </div>
    </li>
  );
}

export default LinhaAgendamento;
