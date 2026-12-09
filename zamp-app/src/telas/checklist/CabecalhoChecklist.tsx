/**
 * Cabeçalho do checklist: "Voltar para a ficha da loja", eyebrow, título da loja (único h1),
 * cidade/UF com o tipo de projeto e, com checklist gerado, o botão "Excluir checklist".
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { VoltarAoMapa } from '../../componentes/VoltarAoMapa.tsx';
import type { Loja } from '../../tipos/loja.ts';
import {
  rotuloTipoProjeto,
  tituloDaLoja,
  type OrigemFicha,
} from '../ficha-loja/ficha-loja-utilitarios.ts';

interface CabecalhoChecklistProps {
  lojaId: string;
  /** Origem da ficha (devolvida no state do link, para o Voltar da ficha continuar certo) */
  origem: OrigemFicha;
  /** Sem loja = carregando (esqueleto) */
  loja?: Loja;
  /** Sem a função, o botão Excluir não aparece (estado vazio ou carregando) */
  onExcluir?: () => void;
  /** Vindo dos alertas do Mapa: o Voltar leva ao Mapa (mesma UF e filtro) */
  voltarAoMapa?: string;
}

export function CabecalhoChecklist({
  lojaId,
  origem,
  loja,
  onExcluir,
  voltarAoMapa,
}: CabecalhoChecklistProps) {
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
      {voltarAoMapa ? (
        <VoltarAoMapa para={voltarAoMapa} />
      ) : (
        <Link
          to={`/lojas/${encodeURIComponent(lojaId)}`}
          state={{ origem }}
          className="ficha-voltar"
        >
          <Icone name="back" tamanho={16} />
          Voltar para a ficha da loja
        </Link>
      )}
      <div className="ficha-cabecalho__linha">
        <div className="ficha-cabecalho__texto">
          <p className="ficha-eyebrow">Checklist de abertura</p>
          {loja ? (
            <>
              <h1 className="ficha-titulo">{tituloDaLoja(loja)}</h1>
              <p className="ficha-local">{local}</p>
            </>
          ) : (
            <>
              <h1 className="somente-leitor">Carregando checklist</h1>
              <span className="ficha-esq ficha-esq--titulo" aria-hidden="true" />
              <span className="ficha-esq ficha-esq--subtitulo" aria-hidden="true" />
            </>
          )}
        </div>
        {onExcluir ? (
          <button type="button" className="ficha-botao ck-botao-excluir" onClick={onExcluir}>
            <Icone name="trash" tamanho={18} />
            Excluir checklist
          </button>
        ) : (
          !loja && <span className="ficha-esq ficha-esq--botao" aria-hidden="true" />
        )}
      </div>
    </header>
  );
}

export default CabecalhoChecklist;
