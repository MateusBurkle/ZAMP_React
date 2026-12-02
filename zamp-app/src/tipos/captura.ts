/**
 * Tipos para capturas de gravação
 * Fonte: dados/capturas.json
 */

export interface Captura {
  id: string;
  caption: string;
  alt: string;
  part: number;
  localSeconds: number;
  absoluteSeconds: number;
  globalTime: string;
  system: string;
  file: string;
  status: string;
}
