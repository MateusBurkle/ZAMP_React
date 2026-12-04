/**
 * Visão Quadro (quadroHtml do protótipo): as listas lado a lado com rolagem horizontal e,
 * no fim, "Adicionar outra lista" (botão ou formulário).
 */

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { cartoesDaLista, filtrarCartoes } from '../../servicos/demandas-servico.ts';
import type { Demanda, FiltroDemandas, Lista, Quadro } from '../../tipos/demanda.ts';
import ListaKanban, { type AcoesCartao } from './ListaKanban.tsx';

interface QuadroKanbanProps extends AcoesCartao {
  quadro: Quadro;
  listas: readonly Lista[];
  cartoes: readonly Demanda[];
  filtro: FiltroDemandas;
  /** Lista com o formulário de novo cartão aberto, se houver. */
  listaAdicionando: string | null;
  onAbrirAdicionar: (listaId: string) => void;
  onFecharAdicionar: () => void;
  onCriarCartao: (listaId: string, titulo: string) => Promise<boolean>;
  onRenomearLista: (listaId: string, nome: string) => Promise<boolean>;
  onArquivarLista: (lista: Lista) => void;
  /** Devolve true se criou a lista. */
  onCriarLista: (nome: string) => Promise<boolean>;
}

function QuadroKanban({
  quadro,
  listas,
  cartoes,
  filtro,
  listaAdicionando,
  onAbrirAdicionar,
  onFecharAdicionar,
  onCriarCartao,
  onRenomearLista,
  onArquivarLista,
  onCriarLista,
  ...acoes
}: QuadroKanbanProps) {
  const [criandoLista, setCriandoLista] = useState(false);

  return (
    <div className="dm-lists">
      {listas.map((lista) => {
        const todos = cartoesDaLista(cartoes, lista.id);
        return (
          <ListaKanban
            key={lista.id}
            lista={lista}
            quadro={quadro}
            listas={listas}
            todos={todos}
            visiveis={filtrarCartoes(todos, filtro)}
            adicionando={listaAdicionando === lista.id}
            onRenomear={onRenomearLista}
            onArquivar={onArquivarLista}
            onAbrirAdicionar={onAbrirAdicionar}
            onFecharAdicionar={onFecharAdicionar}
            onCriarCartao={onCriarCartao}
            {...acoes}
          />
        );
      })}
      {criandoLista ? (
        <FormularioNovaLista
          onCriar={async (nome) => {
            const criou = await onCriarLista(nome);
            if (criou) setCriandoLista(false);
          }}
          onCancelar={() => setCriandoLista(false)}
        />
      ) : (
        <button type="button" className="dm-list dm-addl" onClick={() => setCriandoLista(true)}>
          <Icone name="plus" className="i3" />
          Adicionar outra lista
        </button>
      )}
    </div>
  );
}

interface FormularioNovaListaProps {
  onCriar: (nome: string) => Promise<void>;
  onCancelar: () => void;
}

function FormularioNovaLista({ onCriar, onCancelar }: FormularioNovaListaProps) {
  const [nome, setNome] = useState('');
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    campo.current?.focus();
    campo.current?.scrollIntoView?.({ block: 'center', inline: 'center' });
  }, []);

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!nome.trim()) return;
    await onCriar(nome);
  };

  const aoTeclar = (ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      onCancelar();
    }
  };

  return (
    <form className="dm-list dm-nl" onSubmit={enviar}>
      <input
        ref={campo}
        id="dm-nl"
        className="ia-in"
        placeholder="Nome da lista"
        aria-label="Nome da nova lista"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        onKeyDown={aoTeclar}
      />
      <div className="fx-acts">
        <button type="submit" className="btn3 pri sm">
          Adicionar lista
        </button>
        <button type="button" className="btn3 sm" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default QuadroKanban;
