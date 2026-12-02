import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { filterSearchItems, type ItemBusca } from '../utilitarios/busca-global.ts';
import Icone from './Icone.tsx';
import './BuscaGlobal.css';

interface BuscaGlobalProps {
  onClose: () => void;
  onSelect: (item: ItemBusca) => void;
}

// Janela de busca do protótipo (ckRender em js/app.js). Abre pelo botão "Buscar", pelo
// campo "Buscar em tudo" ou com Ctrl K. Setas escolhem, Enter abre e Esc fecha.
function BuscaGlobal({ onClose, onSelect }: BuscaGlobalProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const listId = `${baseId}-lista`;
  const optionId = (index: number) => `${baseId}-opcao-${index}`;

  const results = filterSearchItems(query);
  const current = Math.min(selected, Math.max(0, results.length - 1));

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Mantém a opção escolhida visível ao navegar com as setas.
  useEffect(() => {
    document.getElementById(optionId(current))?.scrollIntoView?.({ block: 'nearest' });
  });

  function pick(index: number) {
    const item = results[index];
    if (item) onSelect(item);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelected(Math.min(results.length - 1, current + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelected(Math.max(0, current - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      pick(current);
    } else if (event.key === 'Tab') {
      // O foco fica no campo enquanto a janela está aberta.
      event.preventDefault();
    }
  }

  return (
    <div
      className="busca__fundo"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="busca"
        role="dialog"
        aria-modal="true"
        aria-label="Buscar no Caderno"
        onKeyDown={handleKeyDown}
      >
        <div className="busca__entrada">
          <Icone name="search" />
          <input
            ref={inputRef}
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="Buscar procedimento, passo, sistema, gravação, dado…"
            aria-label="Buscar no Caderno"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results.length ? optionId(current) : undefined}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
          />
          <kbd>Esc</kbd>
        </div>

        <ul className="busca__lista" id={listId} role="listbox" aria-label="Resultados">
          {results.length === 0 && (
            <li className="busca__vazio" role="presentation">
              Nada encontrado para “{query}”. Tente outra palavra.
            </li>
          )}
          {results.map((item, index) => {
            const showGroup = index === 0 || results[index - 1]?.group !== item.group;
            return [
              showGroup && (
                <li key={`grupo-${item.group}`} className="busca__grupo" role="presentation">
                  {item.group}
                </li>
              ),
              <li
                key={item.id}
                id={optionId(index)}
                className="busca__item"
                role="option"
                aria-selected={index === current}
                onMouseMove={() => {
                  if (index !== current) setSelected(index);
                }}
                onClick={() => pick(index)}
              >
                <span className="busca__simbolo" aria-hidden="true">
                  {item.symbol}
                </span>
                <span className="busca__texto">
                  <b>{item.title}</b>
                  <small>{item.subtitle}</small>
                </span>
              </li>,
            ];
          })}
        </ul>

        <div className="busca__rodape" aria-hidden="true">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> escolher
          </span>
          <span>
            <kbd>Enter</kbd> abrir
          </span>
          <span>
            <kbd>Esc</kbd> fechar
          </span>
        </div>
      </div>
    </div>
  );
}

export default BuscaGlobal;
