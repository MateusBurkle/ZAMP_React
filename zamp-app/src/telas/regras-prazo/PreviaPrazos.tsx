/**
 * Seção "Prévia dos prazos": loja de exemplo, inauguração, feriados do período e tabela com
 * Regra/item, Regra aplicada, Prazo calculado, Situação e Ações ("Restaurar prazo calculado").
 * Loja sem inauguração mostra o cartão tracejado "Definir inauguração".
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import type { Loja } from '../../tipos/loja.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import {
  ROTULO_SITUACAO_PREVIA,
  situacaoDaPrevia,
  textoDiasUteis,
} from '../../utilitarios/prazo-regras.ts';
import CartaoFicha from '../ficha-loja/CartaoFicha.tsx';
import { tituloDaLoja, type OrigemFicha } from '../ficha-loja/ficha-loja-utilitarios.ts';
import { Selo } from './PartesRegras.tsx';
import { diaDaSemana, feriadosDoPeriodo, juntarLista } from './regras-prazo-utilitarios.ts';

export interface LinhaPrevia {
  chave: string;
  titulo: string;
  /** Dias da regra aplicada; ausente = não definido */
  dias?: number;
  /** Prazo calculado pela regra (AAAA-MM-DD) */
  calculado: string | null;
  /** Prazo ajustado à mão (AAAA-MM-DD), quando houver */
  manual?: string;
  /** Há como restaurar o prazo calculado (item do checklist com prazo manual) */
  restauravel?: boolean;
  /** Prazo de envio da HORSE: a Situação mostra a origem da regra (Padrão ou Ajustada nesta loja) */
  seloOrigem?: 'padrao' | 'loja' | 'indefinida';
}

interface PreviaPrazosProps {
  lojas: readonly Loja[];
  loja?: Loja;
  linhas: readonly LinhaPrevia[];
  hoje: string;
  origemFicha?: OrigemFicha;
  onLoja: (id: string) => void;
  onRestaurar: (linha: LinhaPrevia) => void;
}

function Situacao({ linha, hoje }: { linha: LinhaPrevia; hoje: string }) {
  if (linha.manual) {
    return (
      <Selo tom="roxo" icone="pencil">
        Ajustado manualmente
      </Selo>
    );
  }
  if (linha.seloOrigem === 'padrao') return <Selo tom="roxo">Padrão</Selo>;
  if (linha.seloOrigem === 'loja') {
    return (
      <Selo tom="roxo" icone="pencil">
        Ajustada nesta loja
      </Selo>
    );
  }
  if (linha.dias === undefined || !linha.calculado) {
    return (
      <Selo tom="ambar" icone="calendar">
        Defina o prazo
      </Selo>
    );
  }
  const situacao = situacaoDaPrevia(linha.calculado, hoje);
  if (situacao === 'vencido') {
    return (
      <Selo tom="perigo" icone="alert">
        {ROTULO_SITUACAO_PREVIA[situacao]}
      </Selo>
    );
  }
  if (situacao === 'vence_hoje') {
    return (
      <Selo tom="ambar" icone="clock">
        {ROTULO_SITUACAO_PREVIA[situacao]}
      </Selo>
    );
  }
  return <Selo tom="ok">{ROTULO_SITUACAO_PREVIA[situacao]}</Selo>;
}

export function PreviaPrazos({
  lojas,
  loja,
  linhas,
  hoje,
  origemFicha,
  onLoja,
  onRestaurar,
}: PreviaPrazosProps) {
  const inauguracao = loja?.inauguracao;
  const datas = linhas
    .flatMap((l) => [l.calculado, l.manual])
    .filter((d): d is string => Boolean(d))
    .sort();
  const feriados =
    inauguracao && datas.length > 0 ? feriadosDoPeriodo(datas[0] ?? inauguracao, inauguracao) : [];

  return (
    <CartaoFicha
      id="regras-previa"
      icone="calendar-check"
      tom="roxo"
      titulo="Prévia dos prazos"
      className="rp-previa-secao"
    >
      <p className="rp-descricao">
        Escolha uma loja de exemplo com inauguração para ver os prazos calculados a partir das
        regras acima.
      </p>
      <div className="rp-seletor">
        <label htmlFor="rp-loja" className="somente-leitor">
          Prévia por loja
        </label>
        <span className="rp-select">
          <Icone name="store" tamanho={18} />
          <select
            id="rp-loja"
            className="ficha-controle"
            value={loja ? loja.id : ''}
            onChange={(e) => onLoja(e.target.value)}
          >
            <option value="">Escolha uma loja</option>
            {lojas.map((l) => (
              <option key={l.id} value={l.id}>
                {tituloDaLoja(l)}
              </option>
            ))}
          </select>
          <Icone name="chevron-down" tamanho={16} />
        </span>
        {inauguracao && (
          <Selo tom="azul" icone="calendar">
            Inauguração: {isoParaTexto(inauguracao)} · {diaDaSemana(inauguracao)}
          </Selo>
        )}
      </div>

      {!loja && <p className="rp-previa-texto">Escolha uma loja para ver os prazos calculados.</p>}

      {loja && !inauguracao && (
        <div className="rp-sem-inauguracao">
          <Icone name="store" tamanho={20} />
          <div className="rp-sem-inauguracao__texto">
            <p>
              <b>{tituloDaLoja(loja)}</b>
              <Selo tom="ambar" icone="calendar">
                Defina a inauguração
              </Selo>
            </p>
            <p className="rp-previa-texto">
              Loja sem data de inauguração: nenhum prazo é calculado até a data ser definida.
            </p>
          </div>
          <Link
            to={`/lojas/${encodeURIComponent(loja.id)}`}
            state={origemFicha ? { origem: origemFicha } : undefined}
            className="ficha-botao ficha-botao--secundario"
          >
            <Icone name="calendar" tamanho={18} />
            Definir inauguração
          </Link>
        </div>
      )}

      {loja && inauguracao && (
        <>
          <p className="rp-previa-texto">
            Contagem em dias úteis, sem{' '}
            {feriados.length > 0
              ? `os feriados nacionais do período (${juntarLista(feriados)}).`
              : 'sábados, domingos e feriados nacionais (nenhum feriado em dia útil no período).'}
          </p>
          <table className="rp-tabela rp-tabela--previa">
            <caption className="somente-leitor">Prévia dos prazos de {tituloDaLoja(loja)}</caption>
            <thead>
              <tr>
                <th scope="col">Regra / item</th>
                <th scope="col">Regra aplicada</th>
                <th scope="col">Prazo calculado</th>
                <th scope="col">Situação</th>
                <th scope="col" className="rp-col-acoes">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.chave} className="rp-linha">
                  <th scope="row" className="rp-col-nome">
                    {l.titulo}
                  </th>
                  <td data-rotulo="Regra aplicada">
                    {l.dias === undefined ? (
                      <Selo tom="ambar">Não definido</Selo>
                    ) : (
                      textoDiasUteis(l.dias)
                    )}
                  </td>
                  <td data-rotulo="Prazo calculado">
                    {l.manual || l.calculado ? (
                      <>
                        <b className="rp-dias">{isoParaTexto(l.manual ?? l.calculado ?? '')}</b>
                        {l.manual && l.calculado && (
                          <small className="rp-padrao">
                            Calculado: {isoParaTexto(l.calculado)}
                          </small>
                        )}
                      </>
                    ) : (
                      <span className="rp-previa-texto">Não calculado</span>
                    )}
                  </td>
                  <td data-rotulo="Situação">
                    <Situacao linha={l} hoje={hoje} />
                  </td>
                  <td className="rp-col-acoes">
                    {l.manual && l.restauravel && l.calculado && (
                      <button
                        type="button"
                        className="rp-link-acao"
                        aria-label={`Restaurar prazo calculado de ${l.titulo}`}
                        onClick={() => onRestaurar(l)}
                      >
                        <Icone name="undo" tamanho={16} />
                        Restaurar prazo calculado
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </CartaoFicha>
  );
}

export default PreviaPrazos;
