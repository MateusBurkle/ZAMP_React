/**
 * Linha de cartão das visões Minhas tarefas e Calendário (linhaCartao do protótipo):
 * botão de concluir, título (abre o modal), selo de prazo, "Quadro › Lista" e etiquetas.
 * O botão do título leva `data-cartao-id` para o modal devolver o foco a ele ao fechar.
 */

import Icone from '../../componentes/Icone.tsx';
import { estaAtrasado } from '../../servicos/demandas-servico.ts';
import type { Demanda, Lista, Quadro } from '../../tipos/demanda.ts';
import { classePrazo, estiloEtiqueta, formatarData } from './demandas-utilitarios.ts';

interface LinhaCartaoProps {
  cartao: Demanda;
  quadros: readonly Quadro[];
  listas: readonly Lista[];
  hoje: string;
  onAlternar: (cartao: Demanda) => void;
  onAbrir: (id: string) => void;
}

function LinhaCartao({ cartao, quadros, listas, hoje, onAlternar, onAbrir }: LinhaCartaoProps) {
  const quadro = quadros.find((q) => q.id === cartao.quadro_id);
  const lista = listas.find((l) => l.id === cartao.lista_id);
  const etiquetas = cartao.etiquetas
    .map((id) => quadro?.etiquetas.find((e) => e.id === id))
    .filter((e): e is NonNullable<typeof e> => e !== undefined);

  return (
    <li className={`dm-row ${estaAtrasado(cartao, hoje) ? 'late' : ''}`}>
      <button
        type="button"
        className={`dm-ck ${cartao.concluida ? 'on' : ''}`}
        data-ck-id={cartao.id}
        aria-pressed={cartao.concluida}
        aria-label={`${cartao.concluida ? 'Reabrir' : 'Concluir'}: ${cartao.titulo}`}
        onClick={() => onAlternar(cartao)}
      >
        {cartao.concluida && <Icone name="check" className="i3" />}
      </button>
      <div className="dm-row-b">
        <button
          type="button"
          className="dm-t"
          data-cartao-id={cartao.id}
          onClick={() => onAbrir(cartao.id)}
        >
          {cartao.titulo}
        </button>
        <div className="dm-bd">
          {cartao.prazo && (
            <span className={`dm-prazo ${classePrazo(cartao, hoje)}`}>
              <Icone name="clock" className="i3" />
              {estaAtrasado(cartao, hoje) ? 'Atrasado · ' : ''}
              {formatarData(cartao.prazo)}
            </span>
          )}
          <span className="cap3">
            {quadro?.nome ?? ''} › {lista?.nome ?? ''}
          </span>
          {etiquetas.map((e) => (
            <span key={e.id} className="dm-etq" style={estiloEtiqueta(e)}>
              {e.nome}
            </span>
          ))}
        </div>
      </div>
    </li>
  );
}

export default LinhaCartao;
