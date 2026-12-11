import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import BuscaGlobal from '../componentes/BuscaGlobal.tsx';
import Icone from '../componentes/Icone.tsx';
import LogoFidax from '../componentes/LogoFidax.tsx';
import PasseioRapido from '../componentes/PasseioRapido.tsx';
import RegiaoAvisos from '../componentes/RegiaoAvisos.tsx';
import { listarPassosPasseio } from '../servicos/passeio-servico.ts';
import type { ItemBusca } from '../utilitarios/busca-global.ts';
import { applyTheme, getInitialTheme, type Tema } from '../utilitarios/tema.ts';
import {
  ehRotaDaAgenda,
  getSectionTitle,
  helpPath,
  isFocusRoute,
  isMenuItemActive,
  menuItems,
} from './itens-menu.ts';
import AbasAgenda from './AbasAgenda.tsx';
import { PasseioContext } from './passeio-contexto.ts';
import SecoesBiblioteca from './SecoesBiblioteca.tsx';
import { getSecaoBibliotecaAtual } from './secoes-biblioteca.ts';
import './LayoutPrincipal.css';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable;
}

// Layout compartilhado, igual ao shell do protótipo (shell3 em js/app.js):
// menu lateral com a marca Fidax, cabeçalho com breadcrumb, usuário e busca, e o conteúdo.
function LayoutPrincipal() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [theme, setTheme] = useState<Tema>(getInitialTheme);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [tourHighlight, setTourHighlight] = useState<string | null>(null);
  const tourReturnFocusRef = useRef<HTMLElement | null>(null);
  const wasTourOpenRef = useRef(false);
  const tourSteps = useMemo(() => listarPassosPasseio(), []);

  // Ao trocar de rota (só o pathname; mudar parâmetros de busca não conta): volta ao topo,
  // sem animação (vale também para prefers-reduced-motion), e leva o foco ao conteúdo.
  // Efeitos de filhos rodam antes deste; por isso, se a tela já pôs o foco num elemento
  // dela, o foco da tela prevalece. Não age no primeiro carregamento.
  const previousPathRef = useRef(pathname);
  useEffect(() => {
    if (previousPathRef.current === pathname) return;
    previousPathRef.current = pathname;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const content = document.getElementById('conteudo');
    const active = document.activeElement;
    const screenMovedFocus = content && active && active !== content && content.contains(active);
    // O passeio rápido (diálogo) também troca de rota e mantém o foco dele.
    const inDialog = active instanceof Element && active.closest('[role="dialog"]') !== null;
    if (content && !screenMovedFocus && !inDialog) content.focus({ preventScroll: true });
  }, [pathname]);

  const isFocus = isFocusRoute(pathname);
  const sectionTitle = getSectionTitle(pathname);
  // Barra "Seções da Biblioteca" (rdSub): só nas quatro telas do grupo e fora do modo foco.
  const secaoBiblioteca = isFocus ? null : getSecaoBibliotecaAtual(pathname);
  // Abas "Agenda" e "Regras de prazo" no topo das duas telas da área Agenda.
  const mostrarAbasAgenda = !isFocus && ehRotaDaAgenda(pathname);
  const isDark = theme === 'dark';

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const openSearch = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      returnFocusRef.current = document.activeElement;
    }
    setIsSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
    const target = returnFocusRef.current;
    if (target && document.contains(target)) target.focus();
  }, []);

  const openTour = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      tourReturnFocusRef.current = document.activeElement;
    }
    setIsTourOpen(true);
  }, []);

  const closeTour = useCallback(() => setIsTourOpen(false), []);

  // Ao fechar o passeio, devolve o foco a quem o abriu. Se esse botão já saiu da tela
  // (o passeio troca de rota), o foco vai para o conteúdo principal.
  useEffect(() => {
    if (wasTourOpenRef.current && !isTourOpen) {
      const target = tourReturnFocusRef.current;
      if (target && document.contains(target)) target.focus();
      else document.getElementById('conteudo')?.focus();
    }
    wasTourOpenRef.current = isTourOpen;
  }, [isTourOpen]);

  const tourContext = useMemo(() => ({ abrirPasseio: openTour }), [openTour]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  // Atalhos do protótipo: Ctrl K (ou Cmd K) abre a busca; "/" também, fora de campos de texto.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!isSearchOpen) openSearch();
        return;
      }
      if (
        event.key === '/' &&
        !isSearchOpen &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !isTypingTarget(event.target)
      ) {
        event.preventDefault();
        openSearch();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, openSearch]);

  function handleSearchSelect(item: ItemBusca) {
    setIsSearchOpen(false);
    if (item.action.type === 'navigate') {
      navigate(item.action.path);
    } else {
      toggleTheme();
      const target = returnFocusRef.current;
      if (target && document.contains(target)) target.focus();
    }
  }

  return (
    <PasseioContext.Provider value={tourContext}>
      <div className="layout" data-foco={isFocus}>
        <a className="layout__pular" href="#conteudo">
          Pular para o conteúdo
        </a>
        <RegiaoAvisos />

        <aside className="menu" aria-label="Seções do Caderno">
          <Link className="menu__marca" to="/" aria-label="Fidax · Caderno">
            <LogoFidax className="menu__logo" />
            <span className="menu__nome">
              <b>Fidax</b>
              <small>Caderno Técnico Operacional</small>
            </span>
          </Link>

          <nav className="menu__nav" aria-label="Menu principal">
            {menuItems.map((item) => {
              const isActive = !isFocus && isMenuItemActive(item, pathname);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={tourHighlight === item.path ? 'menu__item tut-hl' : 'menu__item'}
                  title={item.label}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icone name={item.icon} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="menu__rodape">
            <button
              type="button"
              className="menu__item"
              title="Buscar (Ctrl K)"
              onClick={openSearch}
            >
              <Icone name="search" />
              <span>Buscar</span>
            </button>
            <Link to={helpPath} className="menu__item" title="Guia de uso">
              <Icone name="help" />
              <span>Ajuda</span>
            </Link>
            <button
              type="button"
              className="menu__item"
              title={isDark ? 'Tema claro' : 'Tema escuro'}
              aria-pressed={isDark}
              onClick={toggleTheme}
            >
              <Icone name={isDark ? 'sun' : 'moon'} />
              <span>Tema</span>
            </button>
          </div>
        </aside>

        <main id="conteudo" className="layout__principal" tabIndex={-1}>
          {isFocus ? (
            <Outlet />
          ) : (
            <>
              <header className="topo">
                <div className="topo__trilha">
                  <span>Fidax · Caderno Técnico Operacional</span>
                  {sectionTitle && <b>/ {sectionTitle}</b>}
                </div>
                <div className="topo__direita">
                  <span className="usuario" title="Modo demonstração">
                    <span className="usuario__avatar" aria-hidden="true">
                      D
                    </span>
                    <span className="usuario__nome">
                      <b>Demonstração</b>
                      <small>Dados só neste navegador</small>
                    </span>
                  </span>
                  <button type="button" className="topo__busca" onClick={openSearch}>
                    <Icone name="search" />
                    <span>Buscar em tudo</span>
                    <kbd>Ctrl K</kbd>
                  </button>
                </div>
              </header>
              <div className="layout__pagina">
                {secaoBiblioteca && (
                  <div className="layout__secoes">
                    <SecoesBiblioteca atual={secaoBiblioteca} pathname={pathname} />
                  </div>
                )}
                {mostrarAbasAgenda && (
                  <div className="layout__abas">
                    <AbasAgenda pathname={pathname} />
                  </div>
                )}
                <Outlet />
              </div>
            </>
          )}
        </main>

        {isSearchOpen && <BuscaGlobal onClose={closeSearch} onSelect={handleSearchSelect} />}
        {isTourOpen && (
          <PasseioRapido passos={tourSteps} onDestaque={setTourHighlight} onFechar={closeTour} />
        )}
      </div>
    </PasseioContext.Provider>
  );
}

export default LayoutPrincipal;
