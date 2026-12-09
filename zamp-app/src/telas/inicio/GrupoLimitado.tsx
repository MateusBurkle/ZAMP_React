/**
 * Lista de itens com limite de 5 e botão "Ver todos os N" / "Mostrar menos". O botão é sempre o
 * mesmo elemento (o foco permanece nele ao expandir e recolher); uma região aria-live anuncia
 * "N itens exibidos". Ao recolher, a página rola para manter o botão visível.
 */

import { useEffect, useRef } from 'react';
import Icone from '../../componentes/Icone.tsx';
import {
  LIMITE_ITENS_POR_GRUPO,
  limitarItens,
  type ItemHoje,
} from '../../utilitarios/hoje-amanha-regras.ts';
import ItemHojeLinha from './ItemHojeLinha.tsx';

interface GrupoLimitadoProps {
  itens: readonly ItemHoje[];
  hoje: string;
  expandido: boolean;
  onAlternar: () => void;
  /** Texto do botão recolhido, ex.: "Ver todos os 8 de hoje" */
  rotuloVerTodos: string;
  emAtraso?: boolean;
}

export function GrupoLimitado({
  itens,
  hoje,
  expandido,
  onAlternar,
  rotuloVerTodos,
  emAtraso = false,
}: GrupoLimitadoProps) {
  const botao = useRef<HTMLButtonElement>(null);
  const anterior = useRef(expandido);
  const visiveis = limitarItens(itens, expandido);
  const temLimite = itens.length > LIMITE_ITENS_POR_GRUPO;

  useEffect(() => {
    if (anterior.current && !expandido) botao.current?.scrollIntoView?.({ block: 'nearest' });
    anterior.current = expandido;
  }, [expandido]);

  return (
    <>
      <ul className="hoje-lista">
        {visiveis.map((item) => (
          <ItemHojeLinha key={item.id} item={item} hoje={hoje} emAtraso={emAtraso} />
        ))}
      </ul>
      {temLimite && (
        <>
          <button
            ref={botao}
            type="button"
            className="hoje-botao-largo"
            aria-expanded={expandido}
            onClick={onAlternar}
          >
            {expandido ? 'Mostrar menos' : rotuloVerTodos}
            <Icone name={expandido ? 'chevron-up' : 'chevron-down'} tamanho={16} />
          </button>
          <span role="status" className="somente-leitor">
            {expandido ? `${itens.length} itens exibidos` : ''}
          </span>
        </>
      )}
    </>
  );
}

export default GrupoLimitado;
