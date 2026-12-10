/** CEP: máscara 00000-000 (guardado com hífen). */

/** Só os dígitos do texto, no máximo 8. */
export function digitosDoCep(texto: string): string {
  return texto.replace(/\D/g, '').slice(0, 8);
}

/** Máscara de digitação: "01310100" vira "01310-100"; parcial fica parcial ("013101" → "01310-1"). */
export function mascararCep(texto: string): string {
  const d = digitosDoCep(texto);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

/** CEP completo formatado (00000-000), ou null se não tiver exatamente 8 dígitos. */
export function formatarCep(texto: string): string | null {
  const d = texto.replace(/\D/g, '');
  return d.length === 8 ? `${d.slice(0, 5)}-${d.slice(5)}` : null;
}
