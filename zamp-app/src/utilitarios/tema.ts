// Tema claro ou escuro da interface. O tema fica no atributo data-mode do <html>,
// como no protótipo, e a preferência é salva só neste navegador.

export type Tema = 'light' | 'dark';

const STORAGE_KEY = 'zamp-tema';

function readStoredTheme(): Tema | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    // Armazenamento bloqueado pelo navegador: segue com o tema padrão.
    return null;
  }
}

// Tema inicial: preferência salva ou, sem ela, o claro (padrão do protótipo).
export function getInitialTheme(): Tema {
  return readStoredTheme() ?? 'light';
}

export function applyTheme(theme: Tema): void {
  document.documentElement.dataset.mode = theme;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Sem armazenamento, o tema vale só até a página ser recarregada.
  }
}
