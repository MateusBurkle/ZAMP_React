/**
 * Itens do checklist: tabela em telas largas (item, situação, prazo, atualizado em, ações),
 * versão enxuta no tablet ("Atualizado em" sob o item) e cartões empilhados no celular.
 * É a mesma tabela; o CSS escolhe a apresentação. Os trechos exclusivos de cada apresentação
 * ficam escondidos (display: none) nas outras, sem duplicar leitura para leitores de tela.
 */

import { useEffect } from 'react';
import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import type { ItemChecklist, SituacaoChecklist } from '../../tipos/ficha-loja.ts';
import { isoParaTexto, statusDoPrazo } from '../../utilitarios/checklist-regras.ts';
import { textoRegra } from '../../utilitarios/prazo-regras.ts';
import {
  prazoDaChave,
  type PrazoCalculado,
  type PrazosDaLoja,
} from '../../servicos/regras-prazo-servico.ts';
import ControleSituacao from './ControleSituacao.tsx';
import { dependenciaEmAberto } from './checklist-utilitarios.ts';

interface ListaChecklistProps {
  /** Loja do checklist (destino dos links de prazo) */
  lojaId: string;
  itens: readonly ItemChecklist[];
  /** Data de hoje (AAAA-MM-DD) */
  hoje: string;
  /** Ids dos itens com gravação em andamento */
  ocupados?: ReadonlySet<string>;
  /** Mensagem de falha ao gravar uma situação */
  erro?: string;
  /** Item em destaque (vindo dos alertas do Mapa): rola até ele e o realça */
  itemEmDestaque?: string;
  onSituacao: (item: ItemChecklist, situacao: SituacaoChecklist) => void;
  onEditar: (item: ItemChecklist) => void;
  /** Regras de prazo da loja (5.6); ausente = sem cálculo */
  prazos?: PrazosDaLoja;
  /** "Restaurar prazo calculado" de um item ajustado à mão */
  onRestaurarPrazo?: (item: ItemChecklist) => void;
}

function Prazo({
  item,
  lojaId,
  hoje,
  calculado,
  onRestaurar,
}: {
  item: ItemChecklist;
  lojaId: string;
  hoje: string;
  /** Regra e prazo calculado do item (5.6); ausente = regras não carregadas */
  calculado?: PrazoCalculado;
  onRestaurar: (item: ItemChecklist) => void;
}) {
  const manual = Boolean(item.prazo);
  const data = item.prazo ?? calculado?.data ?? undefined;
  const status = statusDoPrazo({ situacao: item.situacao, prazo: data }, hoje);
  const emAberto = item.situacao === 'pendente' || item.situacao === 'solicitado';
  const texto = isoParaTexto(data);
  const semCalculo = !manual && !calculado?.data && emAberto && calculado;
  return (
    <div className="ck-prazo">
      <span className="ck-prazo__valor">
        <span className="ck-so-cartao">Prazo: </span>
        {texto ? (
          texto
        ) : semCalculo ? (
          <span className="ck-sem-prazo">
            {calculado.dias === undefined
              ? 'Sem regra de prazo'
              : 'Defina a inauguração para calcular o prazo'}
          </span>
        ) : (
          <span className="ck-sem-prazo">Sem prazo</span>
        )}
      </span>
      {manual && (
        <span className="ck-selo ck-selo--ajustado">
          <Icone name="pencil" tamanho={16} />
          Ajustado manualmente
        </span>
      )}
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
      {manual && calculado?.data && (
        <>
          <small className="ck-prazo__sugerido">
            Calculado: {isoParaTexto(calculado.data)}
            {calculado.dias !== undefined && ` · ${textoRegra(calculado.dias)}`}
          </small>
          <button
            type="button"
            className="ck-prazo__acao"
            aria-label={`Restaurar prazo calculado de ${item.titulo}`}
            onClick={() => onRestaurar(item)}
          >
            <Icone name="undo" tamanho={16} />
            Restaurar prazo calculado
          </button>
        </>
      )}
      {!manual && calculado?.data && calculado.dias !== undefined && (
        <small className="ck-prazo__sugerido">Prazo calculado: {textoRegra(calculado.dias)}</small>
      )}
      {semCalculo && calculado.dias === undefined && (
        <Link to="/regras-prazo" state={{ lojaId }} className="ck-prazo__acao ck-prazo__acao--link">
          Definir regra de prazo
        </Link>
      )}
      {semCalculo && calculado.dias !== undefined && (
        <Link
          to={`/lojas/${encodeURIComponent(lojaId)}`}
          className="ck-prazo__acao ck-prazo__acao--link"
        >
          Definir inauguração
        </Link>
      )}
    </div>
  );
}

export function ListaChecklist({
  lojaId,
  itens,
  hoje,
  ocupados,
  erro,
  itemEmDestaque,
  onSituacao,
  onEditar,
  prazos,
  onRestaurarPrazo,
}: ListaChecklistProps) {
  const temDestaque = itens.some((i) => i.id === itemEmDestaque);
  useEffect(() => {
    if (!temDestaque || !itemEmDestaque) return;
    document
      .getElementById(`ck-item-${itemEmDestaque}`)
      ?.scrollIntoView?.({ block: 'center', behavior: 'auto' });
  }, [temDestaque, itemEmDestaque]);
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
                id={`ck-item-${item.id}`}
                aria-current={item.id === itemEmDestaque ? 'true' : undefined}
                className={[
                  item.situacao === 'nao_necessario' ? 'ck-linha--nao-necessario' : '',
                  item.id === itemEmDestaque ? 'ck-linha--destaque' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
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
                  <Prazo
                    item={item}
                    lojaId={lojaId}
                    hoje={hoje}
                    calculado={prazos ? prazoDaChave(prazos, item.id) : undefined}
                    onRestaurar={(i) => onRestaurarPrazo?.(i)}
                  />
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
