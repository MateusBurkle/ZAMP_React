/**
 * Cabeçalho da ficha: Voltar (conforme a origem), eyebrow "Loja", título (único h1),
 * cidade/UF e o botão "Editar dados". O selo de tipo aparece junto ao título.
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { VoltarAoMapa } from '../../componentes/VoltarAoMapa.tsx';
import type { Loja } from '../../tipos/loja.ts';
import SeloTipoProjeto from './SeloTipoProjeto.tsx';
import { DESTINO_VOLTAR, tituloDaLoja, type OrigemFicha } from './ficha-loja-utilitarios.ts';

interface CabecalhoFichaProps {
  origem: OrigemFicha;
  /** Sem loja = carregando (esqueleto) */
  loja?: Loja;
  onEditar?: () => void;
  /** Vindo dos alertas do Mapa: o Voltar leva ao Mapa (mesma UF e filtro) */
  voltarAoMapa?: string;
}

export function CabecalhoFicha({ origem, loja, onEditar, voltarAoMapa }: CabecalhoFichaProps) {
  const voltar = DESTINO_VOLTAR[origem];
  return (
    <header className="ficha-cabecalho">
      {voltarAoMapa ? (
        <VoltarAoMapa para={voltarAoMapa} />
      ) : (
        <Link to={voltar.para} className="ficha-voltar">
          <Icone name="back" tamanho={16} />
          {voltar.rotulo}
        </Link>
      )}
      <div className="ficha-cabecalho__linha">
        <div className="ficha-cabecalho__texto">
          <p className="ficha-eyebrow">Loja</p>
          {loja ? (
            <>
              <h1 className="ficha-titulo">{tituloDaLoja(loja)}</h1>
              <p className="ficha-local">
                {[loja.cidade, loja.uf].filter(Boolean).join(' / ')}
                {loja.tipo_projeto && (
                  <span className="ficha-local__selo">
                    <SeloTipoProjeto tipo={loja.tipo_projeto} />
                  </span>
                )}
              </p>
            </>
          ) : (
            <>
              <h1 className="somente-leitor">Carregando loja</h1>
              <span className="ficha-esq ficha-esq--titulo" aria-hidden="true" />
              <span className="ficha-esq ficha-esq--subtitulo" aria-hidden="true" />
            </>
          )}
        </div>
        {loja && onEditar ? (
          <button type="button" className="ficha-botao ficha-botao--secundario" onClick={onEditar}>
            <Icone name="pencil" tamanho={18} />
            Editar dados
          </button>
        ) : (
          <span className="ficha-esq ficha-esq--botao" aria-hidden="true" />
        )}
      </div>
    </header>
  );
}

export default CabecalhoFicha;
