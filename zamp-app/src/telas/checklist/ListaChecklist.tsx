/**
 * Itens do checklist: tabela em telas largas (item, situação, prazo, atualizado em, ações),
 * versão enxuta no tablet ("Atualizado em" sob o item) e cartões empilhados no celular.
 * É a mesma tabela; o CSS escolhe a apresentação. Os trechos exclusivos de cada apresentação
 * ficam escondidos (display: none) nas outras, sem duplicar leitura para leitores de tela.
 */

import Icone from '../../componentes/Icone.tsx';
import type { ItemChecklist, SituacaoChecklist } from '../../tipos/ficha-loja.ts';
import {
  PRAZO_SUGERIDO_EXEMPLO,
  isoParaTexto,
  statusDoPrazo,
} from '../../utilitarios/checklist-regras.ts';
import ControleSituacao from './ControleSituacao.tsx';
import { dependenciaEmAberto } from './checklist-utilitarios.ts';

interface ListaChecklistProps {
  itens: readonly ItemChecklist[];
  /** Data de hoje (AAAA-MM-DD) */
  hoje: string;
  /** Ids dos itens com gravação em andamento */
  ocupados?: ReadonlySet<string>;
  /** Mensagem de falha ao gravar uma situação */
  erro?: string;
  onSituacao: (item: ItemChecklist, situacao: SituacaoChecklist) => void;
  onEditar: (item: ItemChecklist) => void;
}

function Prazo({ item, hoje }: { item: ItemChecklist; hoje: string }) {
  const status = statusDoPrazo(item, hoje);
  const data = isoParaTexto(item.prazo);
  if (!data) {
    const sugerir = item.situacao === 'pendente' || item.situacao === 'solicitado';
    return (
      <div className="ck-prazo">
        <span className="ck-prazo__valor">
          <span className="ck-so-cartao">Prazo: </span>
          <span className="ck-sem-prazo">Sem prazo</span>
        </span>
        {sugerir && (
          <small className="ck-prazo__sugerido">
            Prazo sugerido: {PRAZO_SUGERIDO_EXEMPLO} (exemplo)
          </small>
        )}
      </div>
    );
  }
  return (
    <div className="ck-prazo">
      <span className="ck-prazo__valor">
        <span className="ck-so-cartao">Prazo: </span>
        {data}
      </span>
      {status === 'vence_em_breve' && (
        <span className="ck-selo ck-selo--breve">
          <Icone name="clock" tamanho={16} />
          Vence em breve
        </span>
      )}
      {status === 'vencido' && (
        <span className="ck-selo ck-selo--vencido">
          <Icone name="alert" tamanho={16} />
          Vencido
        </span>
      )}
    </div>
  );
}

export function ListaChecklist({
  itens,
  hoje,
  ocupados,
  erro,
  onSituacao,
  onEditar,
}: ListaChecklistProps) {
  return (
    <>
      {erro && (
        <p role="alert" className="ficha-campo__erro">
          <Icone name="alert" tamanho={16} />
          <span>{erro}</span>
        </p>
      )}
      <table className="ck-tabela">
        <caption className="somente-leitor">Itens do checklist de abertura</caption>
        <thead>
          <tr>
            <th scope="col" className="ck-col-item">
              Item
            </th>
            <th scope="col" className="ck-col-situacao">
              Situação
            </th>
            <th scope="col" className="ck-col-prazo">
              Prazo
            </th>
            <th scope="col" className="ck-col-atualizado">
              Atualizado em
            </th>
            <th scope="col" className="ck-col-acoes">
              Ações
            </th>
          </tr>
        </thead>
        <tbody>
          {itens.map((item) => {
            const aguardando = dependenciaEmAberto(item, itens);
            const atualizado = isoParaTexto(item.atualizado_em);
            return (
              <tr
                key={item.id}
                className={item.situacao === 'nao_necessario' ? 'ck-linha--nao-necessario' : ''}
              >
                <th scope="row" className="ck-col-item">
                  <span className="ck-item__nome">{item.titulo}</span>
                  {aguardando && (
                    <span className="ck-item__dependencia">
                      <Icone name="info" tamanho={16} />
                      Aguardando: {aguardando}
                    </span>
                  )}
                  {item.observacao && (
                    <span className="ck-item__observacao">Observação: {item.observacao}</span>
                  )}
                  {atualizado && (
                    <span className="ck-item__atualizado ck-so-compacto">
                      Atualizado em {atualizado}
                    </span>
                  )}
                </th>
                <td className="ck-col-situacao">
                  <span className="ck-rotulo-cartao" aria-hidden="true">
                    Situação
                  </span>
                  <ControleSituacao
                    nomeItem={item.titulo}
                    valor={item.situacao}
                    disabled={ocupados?.has(item.id)}
                    onChange={(s) => onSituacao(item, s)}
                  />
                </td>
                <td className="ck-col-prazo">
                  <Prazo item={item} hoje={hoje} />
                </td>
                <td className="ck-col-atualizado">
                  <span className="ck-so-cartao">Atualizado em </span>
                  {atualizado}
                </td>
                <td className="ck-col-acoes">
                  <button
                    type="button"
                    className="ficha-botao-icone ck-editar"
                    aria-label={`Editar item ${item.titulo}`}
                    onClick={() => onEditar(item)}
                  >
                    <Icone name="pencil" tamanho={18} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

export default ListaChecklist;
