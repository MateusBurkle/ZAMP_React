/**
 * Visão Quadro (quadroHtml do protótipo): as listas lado a lado com rolagem horizontal e,
 * no fim, "Adicionar outra lista" (botão ou formulário).
 *
 * Também gere o arrastar e soltar nativo (HTML5), como o protótipo: cartões entre listas e
 * dentro da lista; listas pelo puxador. O ponto de soltura é medido pela posição do ponteiro
 * em relação ao meio dos itens (ignorando o item arrastado). A posição gravada é calculada
 * sobre a lista COMPLETA (com filtros ativos, depois do último cartão visível anterior ao
 * indicador), como no protótipo.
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
import { cartoesDaLista, filtrarCartoes } from '../../servicos/demandas-servico.ts';
import type { Demanda, FiltroDemandas, Lista, Quadro } from '../../tipos/demanda.ts';
import ListaKanban, { type AcoesCartao, type DndLista } from './ListaKanban.tsx';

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
  /** Falso (modal ou diálogo aberto) desliga o arrastar e soltar. */
  arrastavel?: boolean;
  /** `indice` é a posição final entre os cartões da lista de destino (sem o cartão movido). */
  onSoltarCartao?: (cartao: Demanda, lista: Lista, indice: number) => void;
  /** `indice` é a posição final entre as listas do quadro (sem a lista movida). */
  onSoltarLista?: (lista: Lista, indice: number) => void;
}

type Arrasto = { tipo: 'cartao' | 'lista'; id: string };
type Destino =
  | { tipo: 'cartao'; listaId: string; antesDe: string | null }
  | { tipo: 'lista'; antesDe: string | null };

/** Id do primeiro item cujo meio está depois do ponteiro; null se o ponteiro passou de todos. */
function acharAntesDe(
  itens: readonly Element[],
  ev: DragEvent<HTMLElement>,
  atributo: string,
  horizontal: boolean,
): string | null {
  for (const item of itens) {
    const r = item.getBoundingClientRect();
    const meio = horizontal ? r.left + r.width / 2 : r.top + r.height / 2;
    if ((horizontal ? ev.clientX : ev.clientY) < meio) return item.getAttribute(atributo);
  }
  return null;
}

const mesmoDestino = (a: Destino | null, b: Destino): boolean =>
  a !== null &&
  a.tipo === b.tipo &&
  a.antesDe === b.antesDe &&
  (a.tipo !== 'cartao' || (b.tipo === 'cartao' && a.listaId === b.listaId));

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
  arrastavel = false,
  onSoltarCartao,
  onSoltarLista,
  ...acoes
}: QuadroKanbanProps) {
  const [criandoLista, setCriandoLista] = useState(false);
  // O arrasto "de verdade" fica na ref (vale já no dragstart); o estado só pinta a tela.
  const arrasto = useRef<Arrasto | null>(null);
  const adiar = useRef<number | undefined>(undefined);
  const [visual, setVisual] = useState<Arrasto | null>(null);
  const [destino, setDestino] = useState<Destino | null>(null);

  useEffect(() => () => window.clearTimeout(adiar.current), []);

  const terminar = () => {
    window.clearTimeout(adiar.current);
    arrasto.current = null;
    setVisual(null);
    setDestino(null);
  };

  const iniciar = (
    tipo: Arrasto['tipo'],
    id: string,
    ev: DragEvent<HTMLElement>,
    imagem?: HTMLElement | null,
  ) => {
    arrasto.current = { tipo, id };
    try {
      if (ev.dataTransfer) {
        ev.dataTransfer.effectAllowed = 'move';
        // O Firefox só inicia o arrasto se houver algum dado.
        ev.dataTransfer.setData('text/plain', id);
        if (imagem) ev.dataTransfer.setDragImage(imagem, 20, 20);
      }
    } catch {
      // Alguns navegadores bloqueiam o dataTransfer; o arrasto segue pela ref.
    }
    // A classe "arrastando" entra depois do dragstart, para a imagem do arrasto sair inteira.
    adiar.current = window.setTimeout(() => setVisual({ tipo, id }), 0);
  };

  const marcar = (novo: Destino) => {
    setDestino((atual) => (mesmoDestino(atual, novo) ? atual : novo));
  };

  const aoSobreLista = (ev: DragEvent<HTMLElement>, listaId: string) => {
    if (arrasto.current?.tipo !== 'cartao') return;
    const cont = ev.currentTarget.querySelector('.dm-cards');
    if (!cont) return;
    ev.preventDefault();
    if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
    const itens = [...cont.querySelectorAll('[data-dm-card]')].filter(
      (x) => x.getAttribute('data-dm-card') !== arrasto.current?.id,
    );
    marcar({ tipo: 'cartao', listaId, antesDe: acharAntesDe(itens, ev, 'data-dm-card', false) });
  };

  const aoSoltarNaLista = (ev: DragEvent<HTMLElement>, listaId: string) => {
    const atual = arrasto.current;
    if (atual?.tipo !== 'cartao') return;
    ev.preventDefault();
    const cartao = cartoes.find((c) => c.id === atual.id);
    const destinoLista = listas.find((l) => l.id === listaId);
    const cont = ev.currentTarget.querySelector('.dm-cards');
    terminar();
    if (!cartao || !destinoLista || !cont) return;
    const itens = [...cont.querySelectorAll('[data-dm-card]')].filter(
      (x) => x.getAttribute('data-dm-card') !== atual.id,
    );
    const antesDe = acharAntesDe(itens, ev, 'data-dm-card', false);
    // Posição sobre a lista completa: depois do último cartão visível que fica antes do indicador.
    const reais = cartoesDaLista(cartoes, listaId).filter((c) => c.id !== atual.id);
    const visiveis = filtrarCartoes(reais, filtro);
    const corte = antesDe === null ? visiveis.length : visiveis.findIndex((c) => c.id === antesDe);
    const anterior = corte > 0 ? visiveis[corte - 1] : undefined;
    const indice = anterior ? reais.findIndex((c) => c.id === anterior.id) + 1 : 0;
    if (cartao.lista_id === listaId) {
      const atualIdx = cartoesDaLista(cartoes, listaId).findIndex((c) => c.id === cartao.id);
      if (atualIdx === indice) return; // soltou onde já estava
    }
    onSoltarCartao?.(cartao, destinoLista, indice);
  };

  const aoSobreListas = (ev: DragEvent<HTMLElement>) => {
    if (arrasto.current?.tipo !== 'lista') return;
    ev.preventDefault();
    if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
    marcar({ tipo: 'lista', antesDe: antesDeLista(ev) });
  };

  const antesDeLista = (ev: DragEvent<HTMLElement>) => {
    const itens = [...ev.currentTarget.children].filter(
      (x) =>
        x.hasAttribute('data-dm-list') && x.getAttribute('data-dm-list') !== arrasto.current?.id,
    );
    return acharAntesDe(itens, ev, 'data-dm-list', true);
  };

  const aoSoltarListas = (ev: DragEvent<HTMLElement>) => {
    const atual = arrasto.current;
    if (atual?.tipo !== 'lista') return;
    ev.preventDefault();
    const movida = listas.find((l) => l.id === atual.id);
    const antesDe = antesDeLista(ev);
    terminar();
    if (!movida) return;
    const reais = listas.filter((l) => l.id !== atual.id);
    const indice = antesDe === null ? reais.length : reais.findIndex((l) => l.id === antesDe);
    if (indice < 0 || listas.findIndex((l) => l.id === atual.id) === indice) return;
    onSoltarLista?.(movida, indice);
  };

  const indicadorLista = destino?.tipo === 'lista' ? destino : null;

  return (
    <div className="dm-lists" onDragOver={aoSobreListas} onDrop={aoSoltarListas}>
      {listas.map((lista) => {
        const todos = cartoesDaLista(cartoes, lista.id);
        const dnd: DndLista = {
          ativo: arrastavel,
          cartaoArrastando: visual?.tipo === 'cartao' ? visual.id : null,
          listaArrastando: visual?.tipo === 'lista' && visual.id === lista.id,
          sobre: destino?.tipo === 'cartao' && destino.listaId === lista.id,
          indicadorAntesDe:
            destino?.tipo === 'cartao' && destino.listaId === lista.id
              ? destino.antesDe
              : undefined,
          aoIniciarCartao: (ev, c) => iniciar('cartao', c.id, ev),
          aoIniciarLista: (ev, id, secao) => iniciar('lista', id, ev, secao),
          aoSobre: aoSobreLista,
          aoSoltar: aoSoltarNaLista,
          aoTerminar: terminar,
        };
        return (
          <Fragment key={lista.id}>
            {indicadorLista?.antesDe === lista.id && <div className="dm-ind" />}
            <ListaKanban
              dnd={dnd}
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
          </Fragment>
        );
      })}
      {indicadorLista?.antesDe === null && <div className="dm-ind" />}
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
