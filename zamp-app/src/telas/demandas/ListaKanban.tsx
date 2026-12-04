/**
 * Lista do Quadro (listaHtml do protótipo): nome editável, contagem, cartões, e o botão
 * (ou formulário) de criar cartão. No formulário, Enter cria o cartão e mantém o campo
 * aberto para o próximo; Esc ou Cancelar fecha.
 * O puxador (dm-grip) é a única parte da lista que arrasta; o cartão arrasta inteiro.
 * O estado do arrasto fica em QuadroKanban e chega aqui por `dnd`.
 */

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Demanda, Lista, Quadro } from '../../tipos/demanda.ts';
import CartaoKanban from './CartaoKanban.tsx';

export interface AcoesCartao {
  onAbrirCartao?: (id: string) => void;
  onAlternar: (cartao: Demanda) => void;
  onMoverParaLista: (cartao: Demanda, listaId: string) => void;
  onMoverNaLista: (cartao: Demanda, passo: -1 | 1) => void;
  onArquivarCartao: (cartao: Demanda) => void;
  onExcluirCartao: (cartao: Demanda) => void;
}

/** Arrastar e soltar: o que a lista precisa saber e chamar. */
export interface DndLista {
  /** Falso com modal ou diálogo aberto. */
  ativo: boolean;
  /** Id do cartão em arrasto, para o estilo "arrastando". */
  cartaoArrastando: string | null;
  /** Esta lista está sendo arrastada. */
  listaArrastando: boolean;
  /** Um cartão está sobre esta lista. */
  sobre: boolean;
  /** Indicador de destino: undefined = sem indicador; id = antes desse cartão; null = no fim. */
  indicadorAntesDe: string | null | undefined;
  aoIniciarCartao: (ev: DragEvent<HTMLElement>, cartao: Demanda) => void;
  aoIniciarLista: (ev: DragEvent<HTMLElement>, listaId: string, secao: HTMLElement | null) => void;
  aoSobre: (ev: DragEvent<HTMLElement>, listaId: string) => void;
  aoSoltar: (ev: DragEvent<HTMLElement>, listaId: string) => void;
  aoTerminar: () => void;
}

interface ListaKanbanProps extends AcoesCartao {
  dnd: DndLista;
  lista: Lista;
  quadro: Quadro;
  listas: readonly Lista[];
  /** Todos os cartões da lista, por posição. */
  todos: readonly Demanda[];
  /** Cartões que passam pelos filtros. */
  visiveis: readonly Demanda[];
  adicionando: boolean;
  /** Devolve true se salvou o nome. */
  onRenomear: (listaId: string, nome: string) => Promise<boolean>;
  onArquivar: (lista: Lista) => void;
  onAbrirAdicionar: (listaId: string) => void;
  onFecharAdicionar: () => void;
  /** Devolve true se criou o cartão. */
  onCriarCartao: (listaId: string, titulo: string) => Promise<boolean>;
}

function ListaKanban({
  lista,
  quadro,
  listas,
  todos,
  visiveis,
  dnd,
  adicionando,
  onRenomear,
  onArquivar,
  onAbrirAdicionar,
  onFecharAdicionar,
  onCriarCartao,
  ...acoes
}: ListaKanbanProps) {
  // Rascunho do nome: null enquanto o campo não está sendo editado (mostra o nome salvo).
  const [rascunho, setRascunho] = useState<string | null>(null);
  const nome = rascunho ?? lista.nome;
  // Esc marca o descarte: o blur que vem logo depois não pode salvar o rascunho.
  const descartar = useRef(false);
  const secao = useRef<HTMLElement>(null);
  const contagem =
    visiveis.length !== todos.length ? `${visiveis.length}/${todos.length}` : `${visiveis.length}`;

  const salvarNome = async () => {
    const novo = nome.trim();
    if (descartar.current || rascunho === null) {
      descartar.current = false;
      setRascunho(null);
      return;
    }
    if (novo && novo !== lista.nome) await onRenomear(lista.id, novo);
    setRascunho(null);
  };

  const aoTeclarNome = (ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      ev.currentTarget.blur();
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      descartar.current = true;
      setRascunho(null);
      ev.currentTarget.blur();
    }
  };

  return (
    <section
      ref={secao}
      className={`dm-list ${dnd.sobre ? 'sobre' : ''} ${dnd.listaArrastando ? 'arrastando' : ''}`}
      aria-label={lista.nome}
      data-dm-list={lista.id}
      onDragOver={(ev) => dnd.aoSobre(ev, lista.id)}
      onDrop={(ev) => dnd.aoSoltar(ev, lista.id)}
    >
      <div className="dm-lh">
        {dnd.ativo && (
          <span
            className="dm-grip"
            draggable
            title="Arraste para reordenar"
            aria-hidden="true"
            onDragStart={(ev) => dnd.aoIniciarLista(ev, lista.id, secao.current)}
            onDragEnd={dnd.aoTerminar}
          >
            <Icone name="grip" className="i3" />
          </span>
        )}
        <input
          className="dm-ln"
          aria-label="Nome da lista"
          value={nome}
          onChange={(e) => setRascunho(e.target.value)}
          onBlur={salvarNome}
          onKeyDown={aoTeclarNome}
        />
        <b className="mono3" title="Cartões na lista">
          {contagem}
        </b>
        <button
          type="button"
          className="fx-tool"
          title="Arquivar lista"
          aria-label={`Arquivar lista ${lista.nome}`}
          onClick={() => onArquivar(lista)}
        >
          <Icone name="arch" className="i3" />
        </button>
      </div>
      <div className="dm-cards">
        {visiveis.map((c) => (
          <Fragment key={c.id}>
            {dnd.indicadorAntesDe === c.id && <div className="dm-ind" />}
            <CartaoKanban
              cartao={c}
              quadro={quadro}
              listas={listas}
              indiceNaLista={todos.findIndex((t) => t.id === c.id)}
              totalNaLista={todos.length}
              onAbrir={acoes.onAbrirCartao}
              onAlternar={acoes.onAlternar}
              onMoverParaLista={acoes.onMoverParaLista}
              onMoverNaLista={acoes.onMoverNaLista}
              onArquivar={acoes.onArquivarCartao}
              onExcluir={acoes.onExcluirCartao}
              arrastavel={dnd.ativo}
              arrastando={dnd.cartaoArrastando === c.id}
              onArrastarInicio={dnd.aoIniciarCartao}
              onArrastarFim={dnd.aoTerminar}
            />
          </Fragment>
        ))}
        {dnd.indicadorAntesDe === null && <div className="dm-ind" />}
      </div>
      {adicionando ? (
        <FormularioNovoCartao
          listaId={lista.id}
          onCriar={onCriarCartao}
          onCancelar={onFecharAdicionar}
        />
      ) : (
        <button type="button" className="dm-addc" onClick={() => onAbrirAdicionar(lista.id)}>
          <Icone name="plus" className="i3" />
          Adicionar cartão
        </button>
      )}
    </section>
  );
}

interface FormularioNovoCartaoProps {
  listaId: string;
  onCriar: (listaId: string, titulo: string) => Promise<boolean>;
  onCancelar: () => void;
}

function FormularioNovoCartao({ listaId, onCriar, onCancelar }: FormularioNovoCartaoProps) {
  const [titulo, setTitulo] = useState('');
  const campo = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    campo.current?.focus();
    campo.current?.scrollIntoView?.({ block: 'center', inline: 'center' });
  }, []);

  const enviar = async (ev?: FormEvent) => {
    ev?.preventDefault();
    const texto = titulo.trim();
    if (!texto) return;
    setTitulo('');
    if (!(await onCriar(listaId, texto))) setTitulo(texto);
    // O campo continua aberto e com foco para o próximo cartão.
    campo.current?.focus();
  };

  const aoTeclar = (ev: KeyboardEvent<HTMLTextAreaElement>) => {
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.nativeEvent.isComposing) {
      ev.preventDefault();
      void enviar();
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      onCancelar();
    }
  };

  return (
    <form className="dm-nc" onSubmit={enviar}>
      <textarea
        ref={campo}
        id={`dm-nc-${listaId}`}
        className="ia-ta"
        rows={2}
        placeholder="Título do cartão. Enter adiciona."
        aria-label="Título do novo cartão"
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        onKeyDown={aoTeclar}
      />
      <div className="fx-acts">
        <button type="submit" className="btn3 pri sm">
          Adicionar
        </button>
        <button type="button" className="btn3 sm" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default ListaKanban;
