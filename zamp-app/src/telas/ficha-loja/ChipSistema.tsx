/** Chip do sistema (6 tons, .sc0 a .sc5 do global.css), texto branco. */

interface ChipSistemaProps {
  rotulo: string;
  /** Índice do tom, de 0 a 5 */
  tom: number;
}

export function ChipSistema({ rotulo, tom }: ChipSistemaProps) {
  const indice = Math.min(5, Math.max(0, Math.trunc(tom)));
  return <span className={`ficha-chip-sistema sc${indice}`}>{rotulo}</span>;
}

export default ChipSistema;
