/**
 * Linha de uma loja no painel lateral (somente leitura).
 * Referência: linhaLoja (referencia/compartilhado.js), sem os botões de editar e excluir.
 */

import type { Loja } from '../../tipos/loja.ts';
import { nomeDaSituacao } from './filtro-lojas.ts';

interface ItemLojaProps {
  loja: Loja;
}

export function ItemLoja({ loja }: ItemLojaProps) {
  const local = [loja.cidade, loja.uf].filter(Boolean).join(' · ');
  return (
    <li className="mapa-lojas__loja">
      <div className="mapa-lojas__loja-texto">
        <b>{loja.nome}</b>
        <span className="mapa-lojas__detalhe">
          {local}
          {loja.codigo ? ` · cód. ${loja.codigo}` : ''}
        </span>
        {loja.observacao && <span className="mapa-lojas__detalhe">{loja.observacao}</span>}
      </div>
      <span className={`mapa-lojas__situacao mapa-lojas__situacao--${loja.situacao}`}>
        {nomeDaSituacao(loja.situacao)}
      </span>
    </li>
  );
}
