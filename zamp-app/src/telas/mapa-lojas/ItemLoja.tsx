/**
 * Linha de uma loja no painel lateral, com os botões de editar e excluir.
 * Referência: linhaLoja (referencia/compartilhado.js).
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import type { Loja } from '../../tipos/loja.ts';
import { nomeDaSituacao } from './filtro-lojas.ts';
import { IconeEditar, IconeLixeira } from './IconesLoja.tsx';

interface ItemLojaProps {
  loja: Loja;
  /** Fora das primeiras lojas: no celular fica escondida até o "Ver mais". */
  extra?: boolean;
  onEditar: (loja: Loja) => void;
  onExcluir: (loja: Loja) => void;
}

export function ItemLoja({ loja, extra = false, onEditar, onExcluir }: ItemLojaProps) {
  const local = [loja.cidade, loja.uf].filter(Boolean).join(' · ');
  return (
    <li className={`mapa-lojas__loja${extra ? ' mapa-lojas__loja--extra' : ''}`}>
      <div className="mapa-lojas__loja-texto">
        <b>{loja.nome}</b>
        <span className="mapa-lojas__detalhe">
          {local}
          {loja.codigo && (
            <>
              {' · '}
              <span className="mapa-lojas__codigo">cód. {loja.codigo}</span>
            </>
          )}
        </span>
        {loja.observacao && <span className="mapa-lojas__detalhe">{loja.observacao}</span>}
      </div>
      <span className={`mapa-lojas__situacao mapa-lojas__situacao--${loja.situacao}`}>
        {nomeDaSituacao(loja.situacao)}
      </span>
      <span className="mapa-lojas__acoes-loja">
        <Link
          to={`/lojas/${encodeURIComponent(loja.id)}`}
          state={{ origem: 'mapa' }}
          className="mapa-lojas__ferramenta"
          aria-label={`Abrir ficha de ${loja.nome}`}
          title="Abrir ficha"
        >
          <Icone name="arrow" tamanho={16} />
        </Link>
        <button
          type="button"
          className="mapa-lojas__ferramenta"
          aria-label={`Editar ${loja.nome}`}
          title="Editar"
          data-editar-loja={loja.id}
          onClick={() => onEditar(loja)}
        >
          <IconeEditar />
        </button>
        <button
          type="button"
          className="mapa-lojas__ferramenta mapa-lojas__ferramenta--excluir"
          aria-label={`Excluir ${loja.nome}`}
          title="Excluir"
          data-excluir-loja={loja.id}
          onClick={() => onExcluir(loja)}
        >
          <IconeLixeira />
        </button>
      </span>
    </li>
  );
}
