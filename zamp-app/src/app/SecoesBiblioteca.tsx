import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import Icone from '../componentes/Icone.tsx';
import {
  contarSecoesBiblioteca,
  type ContadoresSecoesBiblioteca,
} from '../servicos/secoes-biblioteca-servico.ts';
import { secoesBiblioteca, type SecaoBiblioteca } from './secoes-biblioteca.ts';

interface SecoesBibliotecaProps {
  atual: SecaoBiblioteca;
  // Rota atual: recarrega os contadores ao navegar (o time pode ter salvo um procedimento).
  pathname: string;
}

// Barra "Seções da Biblioteca" (rdSub no protótipo). As classes .rd-sub e .rd-sub-i vêm de
// css/style.css, importado por src/estilos/global.css.
function SecoesBiblioteca({ atual, pathname }: SecoesBibliotecaProps) {
  const [contadores, setContadores] = useState<ContadoresSecoesBiblioteca | null>(null);

  useEffect(() => {
    let ativo = true;
    contarSecoesBiblioteca()
      .then((valores) => {
        if (ativo) setContadores(valores);
      })
      .catch(() => {
        // Em caso de falha, os contadores continuam como "…" (sem quebrar a navegação).
        if (ativo) setContadores(null);
      });
    return () => {
      ativo = false;
    };
  }, [pathname]);

  // No celular (até 600px) a barra rola na horizontal. Ao montar e ao trocar de seção, rola só
  // a barra até o item ativo, pelo caminho mais curto (como inline: 'nearest'). Ajusta
  // nav.scrollLeft em vez de usar scrollIntoView, que poderia rolar a janela. Repete quando os
  // contadores chegam, porque "…" e os números mudam a largura dos itens.
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    const itemAtivo = nav?.querySelector<HTMLElement>('.rd-sub-i.on');
    if (!nav || !itemAtivo || nav.scrollWidth <= nav.clientWidth) return;
    const caixaNav = nav.getBoundingClientRect();
    const caixaItem = itemAtivo.getBoundingClientRect();
    // Posição do item no conteúdo rolável da barra, com folga igual ao padding da .rd-sub.
    const folga = parseFloat(getComputedStyle(nav).paddingLeft) || 0;
    const inicio = caixaItem.left - caixaNav.left + nav.scrollLeft - folga;
    const fim = caixaItem.right - caixaNav.left + nav.scrollLeft + folga;
    if (inicio < nav.scrollLeft) nav.scrollLeft = inicio;
    else if (fim > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = fim - nav.clientWidth;
  }, [atual.key, contadores]);

  return (
    <nav
      ref={navRef}
      className="rd-sub"
      aria-label="Seções da Biblioteca"
      aria-busy={contadores === null}
    >
      {secoesBiblioteca.map((secao) => {
        const isAtual = secao.key === atual.key;
        return (
          <Link
            key={secao.key}
            to={secao.path}
            className={isAtual ? 'rd-sub-i on' : 'rd-sub-i'}
            aria-current={isAtual ? 'page' : undefined}
          >
            <Icone name={secao.icon} className="i3" />
            <span>{secao.label}</span>
            <b>{contadores ? contadores[secao.key] : '…'}</b>
          </Link>
        );
      })}
    </nav>
  );
}

export default SecoesBiblioteca;
