/** Filtros por texto, etiqueta e membro (dm-filt do protótipo). */

import { SEM_MEMBRO } from '../../servicos/demandas-servico.ts';
import type { Etiqueta, FiltroDemandas } from '../../tipos/demanda.ts';

interface FiltrosDemandasProps {
  filtro: FiltroDemandas;
  etiquetas: readonly Etiqueta[];
  membros: readonly string[];
  onChange: (filtro: FiltroDemandas) => void;
}

function FiltrosDemandas({ filtro, etiquetas, membros, onChange }: FiltrosDemandasProps) {
  return (
    <div className="dm-filt">
      <input
        id="dm-q"
        className="ia-in"
        type="search"
        placeholder="Filtrar cartões por título ou descrição"
        aria-label="Filtrar cartões"
        value={filtro.texto ?? ''}
        onChange={(e) => onChange({ ...filtro, texto: e.target.value })}
      />
      <select
        id="dm-etq-f"
        className="sel4"
        aria-label="Filtrar por etiqueta"
        value={filtro.etiqueta ?? ''}
        onChange={(e) => onChange({ ...filtro, etiqueta: e.target.value })}
      >
        <option value="">Todas as etiquetas</option>
        {etiquetas.map((e) => (
          <option key={e.id} value={e.id}>
            {e.nome}
          </option>
        ))}
      </select>
      <select
        id="dm-resp-f"
        className="sel4"
        aria-label="Filtrar por membro"
        value={filtro.membro ?? ''}
        onChange={(e) => onChange({ ...filtro, membro: e.target.value })}
      >
        <option value="">Todos os membros</option>
        <option value={SEM_MEMBRO}>Sem membro</option>
        {membros.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
    </div>
  );
}

export default FiltrosDemandas;
