/**
 * Avisos rápidos (toast). Armazém simples fora do React para que a mensagem sobreviva à troca de
 * tela: quem chama `mostrarAviso` pode navegar logo em seguida e a `RegiaoAvisos` do layout
 * continua exibindo. Cada aviso some sozinho (padrão do protótipo: poucos segundos).
 */

export type TipoAviso = 'sucesso' | 'erro' | 'info';

export interface Aviso {
  id: number;
  texto: string;
  tipo: TipoAviso;
}

export const DURACAO_AVISO_MS = 4000;

type Ouvinte = () => void;

let avisos: readonly Aviso[] = [];
let proximoId = 1;
const ouvintes = new Set<Ouvinte>();
const timers = new Map<number, ReturnType<typeof setTimeout>>();

function emitir(): void {
  ouvintes.forEach((o) => o());
}

export function mostrarAviso(texto: string, tipo: TipoAviso = 'info'): number {
  const id = proximoId++;
  // Um aviso por vez: o novo substitui o anterior (como o toast único do protótipo).
  timers.forEach((t) => clearTimeout(t));
  timers.clear();
  avisos = [{ id, texto, tipo }];
  timers.set(
    id,
    setTimeout(() => fecharAviso(id), DURACAO_AVISO_MS),
  );
  emitir();
  return id;
}

export function fecharAviso(id: number): void {
  const t = timers.get(id);
  if (t) clearTimeout(t);
  timers.delete(id);
  if (!avisos.some((a) => a.id === id)) return;
  avisos = avisos.filter((a) => a.id !== id);
  emitir();
}

export function assinarAvisos(ouvinte: Ouvinte): () => void {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function lerAvisos(): readonly Aviso[] {
  return avisos;
}

/** Só para testes: zera a fila. */
export function limparAvisos(): void {
  timers.forEach((t) => clearTimeout(t));
  timers.clear();
  avisos = [];
  emitir();
}
