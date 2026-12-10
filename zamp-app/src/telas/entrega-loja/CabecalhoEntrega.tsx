/**
 * Cabeçalho da entrega da loja: "Voltar para a ficha da loja", eyebrow, título da loja (único h1),
 * cidade/UF com o tipo de projeto e, à direita, a situação geral calculada.
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import type { SituacaoEntrega } from '../../tipos/entrega.ts';
import type { Loja } from '../../tipos/loja.ts';
import { ROTULO_SITUACAO_ENTREGA } from '../../utilitarios/entrega-regras.ts';
import {
  rotuloTipoProjeto,
  tituloDaLoja,
  type OrigemFicha,
} from '../ficha-loja/ficha-loja-utilitarios.ts';
import { CLASSE_SITUACAO_ENTREGA } from './entrega-utilitarios.ts';

interface CabecalhoEntregaProps {
  lojaId: string;
  origem: OrigemFicha;
  /** Sem loja = carregando (esqueleto) */
  loja?: Loja;
  situacao?: SituacaoEntrega;
}

export function CabecalhoEntrega({ lojaId, origem, loja, situacao }: CabecalhoEntregaProps) {
  const local = loja
    ? [
        [loja.cidade, loja.uf].filter(Boolean).join(' / '),
        loja.tipo_projeto ? rotuloTipoProjeto(loja.tipo_projeto) : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : '';
  return (
    <header className="ficha-cabecalho">
      <Link to={`/lojas/${encodeURIComponent(lojaId)}`} state={{ origem }} className="ficha-voltar">
        <Icone name="back" tamanho={16} />
        Voltar para a ficha da loja
      </Link>
      <div className="ficha-cabecalho__linha">
        <div className="ficha-cabecalho__texto">
          <p className="ficha-eyebrow">Entrega da loja</p>
          {loja ? (
            <>
              <h1 className="ficha-titulo">{tituloDaLoja(loja)}</h1>
              <p className="ficha-local">{local}</p>
            </>
          ) : (
            <>
              <h1 className="somente-leitor">Carregando entrega da loja</h1>
              <span className="ficha-esq ficha-esq--titulo" aria-hidden="true" />
              <span className="ficha-esq ficha-esq--subtitulo" aria-hidden="true" />
            </>
          )}
        </div>
        {situacao ? (
          <div className="ent-situacao-geral">
            <span className="ent-situacao-geral__rotulo">Situação geral</span>
            <span
              className={`ficha-status ficha-status--${CLASSE_SITUACAO_ENTREGA[situacao]} ent-chip-grande`}
            >
              <i aria-hidden="true" />
              {ROTULO_SITUACAO_ENTREGA[situacao]}
            </span>
          </div>
        ) : (
          <span className="ficha-esq ficha-esq--botao" aria-hidden="true" />
        )}
      </div>
    </header>
  );
}

export default CabecalhoEntrega;
