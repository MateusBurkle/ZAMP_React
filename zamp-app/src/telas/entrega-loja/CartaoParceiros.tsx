/**
 * Checklist dos parceiros: um item por fornecedor do catálogo fixo da Agenda, com situação
 * (Pendente, Entregue ou Não se aplica) editada na linha, data da última mudança e progresso.
 */

import Icone from '../../componentes/Icone.tsx';
import {
  SITUACOES_PARCEIRO,
  type ParceiroEntrega,
  type SituacaoParceiro,
} from '../../tipos/entrega.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import { contarResolvidos, FUNCAO_FORNECEDOR } from '../../utilitarios/entrega-regras.ts';
import CartaoFicha, { EstadoVazioCartao } from '../ficha-loja/CartaoFicha.tsx';

const CLASSE: Record<SituacaoParceiro, string> = {
  pendente: 'pendente',
  entregue: 'concluido',
  nao_se_aplica: 'neutro',
};

interface CartaoParceirosProps {
  parceiros: readonly ParceiroEntrega[];
  ocupados: ReadonlySet<string>;
  erro: string;
  onSituacao: (parceiro: ParceiroEntrega, situacao: SituacaoParceiro) => void;
}

export function CartaoParceiros({ parceiros, ocupados, erro, onSituacao }: CartaoParceirosProps) {
  const total = parceiros.length;
  const resolvidos = contarResolvidos(parceiros);
  const percentual = total === 0 ? 0 : Math.round((resolvidos / total) * 100);
  return (
    <CartaoFicha
      id="entrega-parceiros"
      icone="users"
      tom="roxo"
      titulo="Checklist dos parceiros"
      acao={
        total > 0 && (
          <span className="ent-progresso">
            <span
              className="ent-progresso__barra"
              role="progressbar"
              aria-label="Parceiros resolvidos"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={resolvidos}
            >
              <span className="ent-progresso__preenchido" style={{ width: `${percentual}%` }} />
            </span>
            <span className="ent-progresso__texto">
              {resolvidos} de {total} resolvidos
            </span>
          </span>
        )
      }
    >
      {erro && (
        <p role="alert" className="ficha-campo__erro">
          <Icone name="alert" tamanho={16} />
          <span>{erro}</span>
        </p>
      )}
      {total === 0 ? (
        <EstadoVazioCartao
          icone="users"
          tom="roxo"
          titulo="Nenhum fornecedor no catálogo"
          texto="Os fornecedores vêm do catálogo da Agenda de fornecedores."
        />
      ) : (
        <table className="ent-tabela ent-tabela--parceiros">
          <caption className="somente-leitor">Checklist dos parceiros da entrega</caption>
          <thead>
            <tr>
              <th scope="col">Fornecedor</th>
              <th scope="col">Situação</th>
              <th scope="col">Atualizado em</th>
            </tr>
          </thead>
          <tbody>
            {parceiros.map((p) => (
              <tr key={p.fornecedor}>
                <th scope="row" className="ent-col-titulo">
                  <span className="ent-evidencia__titulo">{p.fornecedor}</span>
                  {FUNCAO_FORNECEDOR[p.fornecedor] && (
                    <span className="ent-parceiro__funcao">{FUNCAO_FORNECEDOR[p.fornecedor]}</span>
                  )}
                </th>
                <td>
                  <span className={`ck-situacao ck-situacao--${CLASSE[p.situacao]}`}>
                    <i className="ck-situacao__ponto" aria-hidden="true" />
                    <select
                      className="ck-situacao__select"
                      aria-label={`Situação de ${p.fornecedor}`}
                      value={p.situacao}
                      disabled={ocupados.has(p.fornecedor)}
                      onChange={(e) => onSituacao(p, e.target.value as SituacaoParceiro)}
                    >
                      {SITUACOES_PARCEIRO.map(([v, rotulo]) => (
                        <option key={v} value={v}>
                          {rotulo}
                        </option>
                      ))}
                    </select>
                    <span className="ck-situacao__seta" aria-hidden="true">
                      <Icone name="chevron-down" tamanho={16} />
                    </span>
                  </span>
                </td>
                <td className="ent-col-data ent-col-data--suave">
                  {p.atualizado_em ? isoParaTexto(p.atualizado_em) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </CartaoFicha>
  );
}

export default CartaoParceiros;
