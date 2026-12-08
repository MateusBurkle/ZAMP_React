/**
 * Campo "Loja" do modal: busca por nome ou código com lista de sugestões (combobox). O valor
 * é o id da loja escolhida; digitar de novo limpa a escolha até selecionar outra sugestão.
 */

import { useId, useMemo, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Loja } from '../../tipos/loja.ts';
import { tituloDaLoja } from '../ficha-loja/ficha-loja-utilitarios.ts';

const MAXIMO_SUGESTOES = 8;

function normalizar(t: string): string {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function rotuloOpcao(l: Loja): string {
  const codigo = l.codigo ?? l.numero;
  return codigo ? `${tituloDaLoja(l)} · ${codigo}` : tituloDaLoja(l);
}

interface CampoLojaProps {
  id: string;
  lojas: readonly Loja[];
  /** Id da loja escolhida ('' = nenhuma) */
  valor: string;
  atributos: {
    'aria-invalid': true | undefined;
    'aria-describedby': string | undefined;
    'aria-required': true | undefined;
  };
  disabled?: boolean;
  onChange: (lojaId: string) => void;
}

export function CampoLoja({ id, lojas, valor, atributos, disabled, onChange }: CampoLojaProps) {
  const idLista = `${useId()}-lista`;
  const escolhida = lojas.find((l) => l.id === valor);
  const [texto, setTexto] = useState(escolhida ? rotuloOpcao(escolhida) : '');
  const [aberta, setAberta] = useState(false);
  const [ativa, setAtiva] = useState(0);

  const sugestoes = useMemo(() => {
    const busca = normalizar(texto.trim());
    const lista = busca
      ? lojas.filter((l) => normalizar(`${rotuloOpcao(l)} ${l.nome}`).includes(busca))
      : lojas;
    return lista.slice(0, MAXIMO_SUGESTOES);
  }, [lojas, texto]);

  const escolher = (l: Loja) => {
    setTexto(rotuloOpcao(l));
    setAberta(false);
    onChange(l.id);
  };

  const aoTeclar = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setAberta(true);
      setAtiva((i) => Math.min(i + 1, sugestoes.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setAtiva((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && aberta && sugestoes[ativa]) {
      e.preventDefault();
      escolher(sugestoes[ativa]);
    }
  };

  return (
    <span className="ag-combo">
      <input
        {...atributos}
        id={id}
        className="ficha-controle ag-combo__campo"
        type="text"
        role="combobox"
        aria-expanded={aberta}
        aria-controls={idLista}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="Buscar loja por nome ou código"
        value={texto}
        disabled={disabled}
        onChange={(e) => {
          setTexto(e.target.value);
          setAberta(true);
          setAtiva(0);
          if (valor) onChange('');
        }}
        onClick={() => setAberta(true)}
        onBlur={() => setAberta(false)}
        onKeyDown={aoTeclar}
      />
      <span className="ck-campo-data__icone" aria-hidden="true">
        <Icone name="search" tamanho={18} />
      </span>
      {aberta && (
        <ul id={idLista} role="listbox" aria-label="Lojas" className="ag-combo__lista">
          {sugestoes.length === 0 ? (
            <li className="ag-combo__vazio" role="presentation">
              Nenhuma loja encontrada
            </li>
          ) : (
            sugestoes.map((l, i) => (
              <li
                key={l.id}
                role="option"
                aria-selected={l.id === valor}
                className={`ag-combo__opcao${i === ativa ? ' ag-combo__opcao--ativa' : ''}`}
                // mouseDown (e não click): roda antes do blur do campo, que fecharia a lista
                onMouseDown={(e) => {
                  e.preventDefault();
                  escolher(l);
                }}
              >
                {rotuloOpcao(l)}
              </li>
            ))
          )}
        </ul>
      )}
    </span>
  );
}

export default CampoLoja;
