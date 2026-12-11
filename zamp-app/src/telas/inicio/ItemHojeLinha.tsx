/**
 * Linha de um item do cartão "Hoje e amanhã": ícone do tipo, tipo, loja (nome e código), detalhe,
 * selo e link de destino. Item concluído: só a caixa do ícone fica atenuada; o texto mantém o
 * contraste (nunca opacity no bloco de texto).
 */

import { Link } from 'react-router';
import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import {
  detalheDoItem,
  linkDoItem,
  nomeAcessivelDoLink,
  rotuloSelo,
  rotuloTipo,
  textoAtraso,
  diasDeAtraso,
  type ItemHoje,
} from '../../utilitarios/hoje-amanha-regras.ts';

interface ItemHojeLinhaProps {
  item: ItemHoje;
  hoje: string;
  /** Dentro da seção "Em atraso": detalhe com "prazo original" e linha "N dias de atraso" */
  emAtraso?: boolean;
}

function iconeDo(item: ItemHoje): { nome: NomeIcone; tom: string } {
  if (item.vencido && !item.concluido) return { nome: 'alert-circle', tom: 'perigo' };
  if (item.tipo === 'horse') return { nome: 'horse', tom: 'aviso' };
  if (item.tipo === 'inauguracao') return { nome: 'store', tom: 'primaria' };
  if (item.tipo === 'agendamento') return { nome: 'calendar', tom: 'info' };
  return { nome: 'clock', tom: 'aviso' };
}

export function ItemHojeLinha({ item, hoje, emAtraso = false }: ItemHojeLinhaProps) {
  const icone = iconeDo(item);
  const link = linkDoItem(item);
  const atraso = diasDeAtraso(item, hoje);
  const classes = [
    'hoje-item',
    item.concluido ? 'hoje-item--concluido' : '',
    item.vencido && !item.concluido ? 'hoje-item--vencido' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <li className={classes}>
      <span className={`hoje-item__icone hoje-tom--${icone.tom}`} aria-hidden="true">
        <Icone name={icone.nome} tamanho={20} />
      </span>
      <div className="hoje-item__corpo">
        <span className="hoje-item__tipo">{rotuloTipo(item)}</span>
        <p className="hoje-item__loja">
          <b>{item.lojaNome}</b>
          {item.lojaCodigo && <span className="hoje-item__codigo">{item.lojaCodigo}</span>}
        </p>
        <p className="hoje-item__detalhe">{detalheDoItem(item, hoje, emAtraso)}</p>
        {emAtraso && atraso > 0 && <p className="hoje-item__atraso">{textoAtraso(atraso)}</p>}
      </div>
      <div className="hoje-item__acoes">
        <span className={`hoje-selo hoje-selo--${item.selo}`}>
          <i aria-hidden="true" />
          {rotuloSelo(item, hoje)}
        </span>
        <Link to={link.para} className="hoje-link" aria-label={nomeAcessivelDoLink(item)}>
          {link.rotulo}
          <Icone name="arrow-right" tamanho={16} />
        </Link>
      </div>
    </li>
  );
}

export default ItemHojeLinha;
