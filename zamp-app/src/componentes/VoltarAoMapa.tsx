/**
 * Botão "Voltar ao Mapa" dos destinos dos alertas do Mapa (5.7): mesmo lugar e mesma aparência em
 * todos. Leva à URL guardada no state da navegação, para o Mapa reabrir com a mesma UF e o mesmo
 * filtro (ver utilitarios/alertas-regras.ts: urlDoMapa e lerVoltarAoMapa).
 */

import { Link } from 'react-router';
import Icone from './Icone.tsx';
import './VoltarAoMapa.css';

export function VoltarAoMapa({ para }: { para: string }) {
  return (
    <Link to={para} className="voltar-ao-mapa">
      <Icone name="back" tamanho={16} />
      Voltar ao Mapa
    </Link>
  );
}

export default VoltarAoMapa;
