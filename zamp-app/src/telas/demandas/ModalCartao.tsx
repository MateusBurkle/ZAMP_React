/**
 * Modal do cartão aberto (dmModal do protótipo, telas_zamp/08-demandas/cartao-aberto.html).
 *
 * Blocos: título e "na lista"; resumo (etiquetas, membros, prazo); descrição; checklist com
 * barra de progresso; comentários; e a lateral com etiquetas (marcar e criar), membros,
 * prazo e concluído, mover de lista, procedimento relacionado, arquivar e excluir.
 *
 * Salva sozinho: cada alteração vai direto ao serviço (por `onAlterar`, que também recarrega
 * o quadro, então ele muda ao vivo atrás do modal). Textos (título, descrição, itens da
 * checklist) salvam ao sair do campo (blur) e ao fechar. As gravações entram numa fila, uma
 * por vez, para não se atropelarem. Erros do serviço (limites, validação) aparecem num aviso
 * dentro do modal.
 *
 * Diálogo: role="dialog" com nome ("Cartão: título"), foco inicial no título, Tab preso,
 * Esc e clique no fundo fecham, fundo inerte e sem rolagem (useBloqueioDeFundo), foco volta
 * ao título do cartão que abriu. A confirmação de arquivar e excluir usa DialogoConfirmacao,
 * fora da caixa do modal (para as teclas dele não chegarem aqui).
 * O estado do modal é só local (o protótipo não o põe na URL).
 */

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import {
  adicionarComentario,
  adicionarItemChecklist,
  adicionarResponsavel,
  atribuirAMim,
  atualizarCartao,
  atualizarItemChecklist,
  criarEtiqueta,
  estaAtrasado,
  moverCartao,
  obterCartao,
  removerItemChecklist,
  removerResponsavel,
} from '../../servicos/demandas-servico.ts';
import {
  obterProcedimentoPorId,
  obterTodosProcedimentos,
} from '../../servicos/procedimentos-servico.ts';
import { useBloqueioDeFundo } from '../../utilitarios/usar-bloqueio-de-fundo.ts';
import { CORES_ETIQUETA, type Demanda, type Lista, type Quadro } from '../../tipos/demanda.ts';
import DialogoConfirmacao from './DialogoConfirmacao.tsx';
import {
  classePrazo,
  estiloEtiqueta,
  formatarData,
  formatarDataHora,
  iniciais,
  mensagemDeErro,
} from './demandas-utilitarios.ts';

export interface AvisoCartao {
  tipo: 'ok' | 'erro';
  texto: string;
}

interface ModalCartaoProps {
  cartao: Demanda;
  quadro: Quadro;
  listas: readonly Lista[];
  /** Membros já usados no quadro (sugestões do campo "E-mail ou nome"). */
  membrosSugeridos: readonly string[];
  /** Roda a alteração no serviço e recarrega o quadro. Lança se falhar. */
  onAlterar: (acao: () => Promise<unknown>) => Promise<void>;
  /** Só a chamada ao serviço (sem recarregar). Lançam se falhar. */
  onArquivar: () => Promise<void>;
  onExcluir: () => Promise<void>;
  onFechar: (opcoes?: { aviso?: AvisoCartao; recarregar?: boolean }) => void;
}

const SELETOR_FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary';

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function ModalCartao({
  cartao,
  quadro,
  listas,
  membrosSugeridos,
  onAlterar,
  onArquivar,
  onExcluir,
  onFechar,
}: ModalCartaoProps) {
  const idTitulo = useId();
  const idDescricao = useId();
  const idMembros = useId();
  const fundo = useRef<HTMLDivElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const campoTitulo = useRef<HTMLInputElement>(null);
  const campoNovoItem = useRef<HTMLInputElement>(null);
  const [aberturaPor] = useState<Element | null>(() => document.activeElement);

  const [titulo, setTitulo] = useState(cartao.titulo);
  const [descricao, setDescricao] = useState(cartao.descricao);
  const [itens, setItens] = useState<Record<number, string>>({});
  const [novoItem, setNovoItem] = useState('');
  const [novoComentario, setNovoComentario] = useState('');
  const [novoMembro, setNovoMembro] = useState('');
  const [nomeEtiqueta, setNomeEtiqueta] = useState('');
  const [corEtiqueta, setCorEtiqueta] = useState<string>(CORES_ETIQUETA[0]);
  const [erro, setErro] = useState('');
  const [confirmacao, setConfirmacao] = useState<'arquivar' | 'excluir' | null>(null);
  const [encerrar, setEncerrar] = useState<'arquivar' | 'excluir' | null>(null);

  // Últimos textos gravados (evita gravar de novo o que não mudou), fila de gravações e falhas.
  const salvo = useRef({ titulo: cartao.titulo, descricao: cartao.descricao });
  const fila = useRef<Promise<unknown>>(Promise.resolve());
  const falhas = useRef({ total: 0, ultima: '' });
  const fechando = useRef(false);

  useBloqueioDeFundo(fundo);

  useEffect(() => {
    const campo = campoTitulo.current;
    campo?.focus();
    // O foco leva o cursor ao fim do texto; em telas estreitas isso rolaria o campo e cortaria o
    // início do título. Volta o cursor e a rolagem ao começo.
    if (campo) {
      campo.setSelectionRange(0, 0);
      campo.scrollLeft = 0;
    }
    return () => {
      // Devolve o foco ao título do cartão que abriu (ou ao equivalente, se ele foi recriado).
      const alvo =
        aberturaPor instanceof HTMLElement && aberturaPor.isConnected
          ? aberturaPor
          : document.querySelector<HTMLElement>(`[data-cartao-id="${cartao.id}"]`);
      alvo?.focus();
    };
  }, [aberturaPor, cartao.id]);

  // Arquivar ou excluir: só fecha o modal depois que a confirmação saiu da tela, para os dois
  // fundos inertes serem desfeitos na ordem certa.
  useEffect(() => {
    if (!encerrar || confirmacao) return;
    onFechar({
      aviso: {
        tipo: 'ok',
        texto: encerrar === 'arquivar' ? 'Cartão arquivado' : 'Cartão excluído',
      },
      recarregar: true,
    });
  }, [encerrar, confirmacao, onFechar]);

  /** Enfileira uma gravação. Devolve true se deu certo; se falhar, mostra o erro no modal. */
  const gravar = (acao: () => Promise<unknown>, padrao: string): Promise<boolean> => {
    const rodar = async (): Promise<boolean> => {
      try {
        await onAlterar(acao);
        setErro('');
        return true;
      } catch (falha) {
        const mensagem = mensagemDeErro(falha, padrao);
        setErro(mensagem);
        falhas.current = { total: falhas.current.total + 1, ultima: mensagem };
        return false;
      }
    };
    const andamento = fila.current.then(rodar);
    fila.current = andamento;
    return andamento;
  };

  /* ---------- fechar ---------- */

  const fechar = async () => {
    if (fechando.current) return;
    fechando.current = true;
    const antes = falhas.current.total;
    // Tirar o foco do campo dispara o blur dele, que grava o que estiver pendente.
    const ativo = document.activeElement;
    if (ativo instanceof HTMLElement && caixa.current?.contains(ativo)) ativo.blur();
    await fila.current;
    if (falhas.current.total > antes) {
      onFechar({
        aviso: { tipo: 'erro', texto: `Alteração não salva. ${falhas.current.ultima}` },
      });
    } else {
      onFechar();
    }
  };

  const aoTeclar = (ev: KeyboardEvent<HTMLDivElement>) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      void fechar();
      return;
    }
    if (ev.key !== 'Tab' || !caixa.current) return;
    const focaveis = Array.from(
      caixa.current.querySelectorAll<HTMLElement>(SELETOR_FOCAVEIS),
    ).filter((el) => el.tagName === 'SUMMARY' || !el.closest('details:not([open])'));
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (!primeiro || !ultimo) {
      ev.preventDefault();
      return;
    }
    const atual = document.activeElement;
    if (ev.shiftKey && (atual === primeiro || !caixa.current.contains(atual))) {
      ev.preventDefault();
      ultimo.focus();
    } else if (!ev.shiftKey && (atual === ultimo || !caixa.current.contains(atual))) {
      ev.preventDefault();
      primeiro.focus();
    }
  };

  const aoClicarNoFundo = (ev: MouseEvent<HTMLDivElement>) => {
    if (ev.target === ev.currentTarget) void fechar();
  };

  /* ---------- título e descrição ---------- */

  const salvarTitulo = () => {
    const t = titulo.trim();
    if (t === salvo.current.titulo) {
      setTitulo(t);
      return;
    }
    void gravar(async () => {
      await atualizarCartao(cartao.id, { titulo: t });
      salvo.current.titulo = t;
    }, 'Não foi possível salvar o título.').then((ok) => {
      if (ok) setTitulo(t);
      else if (!t) setTitulo(salvo.current.titulo);
    });
  };

  const salvarDescricao = () => {
    const d = descricao.trim();
    if (d === salvo.current.descricao) {
      setDescricao(d);
      return;
    }
    void gravar(async () => {
      await atualizarCartao(cartao.id, { descricao: d });
      salvo.current.descricao = d;
    }, 'Não foi possível salvar a descrição.').then((ok) => {
      if (ok) setDescricao(d);
    });
  };

  /* ---------- etiquetas ---------- */

  const alternarEtiqueta = (etiquetaId: string) =>
    void gravar(async () => {
      const atual = await obterCartao(cartao.id);
      const ids = new Set(atual?.etiquetas ?? []);
      if (ids.has(etiquetaId)) ids.delete(etiquetaId);
      else ids.add(etiquetaId);
      await atualizarCartao(cartao.id, { etiquetas: [...ids] });
    }, 'Não foi possível atualizar as etiquetas.');

  const criarNovaEtiqueta = (ev: FormEvent) => {
    ev.preventDefault();
    const nome = nomeEtiqueta.trim();
    if (!nome) return;
    void gravar(async () => {
      const etiqueta = await criarEtiqueta(quadro.id, nome, corEtiqueta);
      const atual = await obterCartao(cartao.id);
      await atualizarCartao(cartao.id, { etiquetas: [...(atual?.etiquetas ?? []), etiqueta.id] });
    }, 'Não foi possível criar a etiqueta.').then((ok) => {
      if (ok) setNomeEtiqueta('');
    });
  };

  /* ---------- membros ---------- */

  const adicionarMembro = (ev: FormEvent) => {
    ev.preventDefault();
    const nome = novoMembro.trim();
    if (!nome) return;
    void gravar(
      () => adicionarResponsavel(cartao.id, nome),
      'Não foi possível adicionar o membro.',
    ).then((ok) => {
      if (ok) setNovoMembro('');
    });
  };

  /* ---------- prazo, conclusão, lista, procedimento ---------- */

  const mudarPrazo = (valor: string) =>
    void gravar(
      () => atualizarCartao(cartao.id, { prazo: valor || null }),
      'Não foi possível salvar o prazo.',
    );

  const mudarConclusao = (concluida: boolean) =>
    void gravar(
      () => atualizarCartao(cartao.id, { concluida }),
      'Não foi possível atualizar o cartão.',
    );

  const mudarLista = (listaId: string) =>
    void gravar(() => moverCartao(cartao.id, listaId), 'Não foi possível mover o cartão.');

  const mudarProcedimento = (ref: string) =>
    void gravar(
      () => atualizarCartao(cartao.id, { procedimento_ref: ref || null }),
      'Não foi possível salvar o procedimento.',
    );

  /* ---------- checklist ---------- */

  const adicionarItem = (ev: FormEvent) => {
    ev.preventDefault();
    const texto = novoItem.trim();
    if (!texto) return;
    void gravar(
      () => adicionarItemChecklist(cartao.id, texto),
      'Não foi possível adicionar o item.',
    ).then((ok) => {
      if (ok) {
        setNovoItem('');
        campoNovoItem.current?.focus();
      }
    });
  };

  const marcarItem = (indice: number, feito: boolean) =>
    void gravar(
      () => atualizarItemChecklist(cartao.id, indice, { feito }),
      'Não foi possível atualizar o item.',
    );

  const removerItem = (indice: number) => {
    setItens({});
    void gravar(() => removerItemChecklist(cartao.id, indice), 'Não foi possível remover o item.');
  };

  const salvarItem = (indice: number) => {
    const rascunho = itens[indice];
    const atual = cartao.checklist[indice];
    if (rascunho === undefined || !atual) return;
    const texto = rascunho.trim();
    const limpar = () =>
      setItens((anteriores) =>
        Object.fromEntries(Object.entries(anteriores).filter(([k]) => Number(k) !== indice)),
      );
    if (texto === atual.texto) {
      limpar();
      return;
    }
    // Item sem texto some da lista (como no protótipo).
    if (!texto) {
      removerItem(indice);
      return;
    }
    void gravar(
      () => atualizarItemChecklist(cartao.id, indice, { texto }),
      'Não foi possível salvar o item.',
    ).then((ok) => {
      if (ok) limpar();
    });
  };

  /* ---------- comentários ---------- */

  const comentar = (ev: FormEvent) => {
    ev.preventDefault();
    const texto = novoComentario.trim();
    if (!texto) return;
    void gravar(
      () => adicionarComentario(cartao.id, texto),
      'Não foi possível adicionar o comentário.',
    ).then((ok) => {
      if (ok) setNovoComentario('');
    });
  };

  /* ---------- dados para exibir ---------- */

  const lista = listas.find((l) => l.id === cartao.lista_id);
  const etiquetasDoCartao = cartao.etiquetas
    .map((id) => quadro.etiquetas.find((e) => e.id === id))
    .filter((e): e is NonNullable<typeof e> => e !== undefined);
  const feitos = cartao.checklist.filter((i) => i.feito).length;
  const total = cartao.checklist.length;
  const porcentagem = total ? Math.round((feitos / total) * 100) : 0;
  const procedimentos = obterTodosProcedimentos();
  const procedimento = cartao.procedimento_ref
    ? obterProcedimentoPorId(cartao.procedimento_ref)
    : undefined;
  const comentarios = cartao.comentarios.slice().reverse();
  const mostrarResumo =
    etiquetasDoCartao.length > 0 || cartao.responsaveis.length > 0 || cartao.prazo !== null;

  return (
    <>
      {createPortal(
        <div ref={fundo} className="dm-ov" onClick={aoClicarNoFundo}>
          <div
            ref={caixa}
            className="dm-md"
            role="dialog"
            aria-modal="true"
            aria-label={`Cartão: ${cartao.titulo}`}
            onKeyDown={aoTeclar}
          >
            <header>
              <div className="dm-mh">
                <input
                  ref={campoTitulo}
                  id={idTitulo}
                  className="dm-mi"
                  aria-label="Título do cartão"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  onBlur={salvarTitulo}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                  }}
                />
                <span className="cap3">
                  Quadro {quadro.nome} · na lista <b>{lista?.nome ?? ''}</b>
                </span>
              </div>
              <button
                type="button"
                className="fx-tool"
                aria-label="Fechar"
                title="Fechar"
                onClick={() => void fechar()}
              >
                <Icone name="x" tamanho={20} />
              </button>
            </header>
            <div className="dm-body">
              <div className="dm-main">
                {erro && (
                  <p className="cap3 dm-aviso-acao erro" role="alert">
                    {erro}
                  </p>
                )}
                {mostrarResumo && (
                  <div className="dm-resumo">
                    {etiquetasDoCartao.length > 0 && (
                      <div>
                        <span className="lbl3">Etiquetas</span>
                        <div className="dm-etqs">
                          {etiquetasDoCartao.map((e) => (
                            <span key={e.id} className="dm-etq" style={estiloEtiqueta(e)}>
                              {e.nome}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {cartao.responsaveis.length > 0 && (
                      <div>
                        <span className="lbl3">Membros</span>
                        <div className="dm-membros">
                          {cartao.responsaveis.map((r) => (
                            <span key={r} className="dm-mem">
                              <span className="dm-av" aria-hidden="true">
                                {iniciais(r)}
                              </span>
                              {r}
                              <button
                                type="button"
                                className="dm-x"
                                aria-label={`Remover ${r}`}
                                title={`Remover ${r}`}
                                onClick={() =>
                                  void gravar(
                                    () => removerResponsavel(cartao.id, r),
                                    'Não foi possível remover o membro.',
                                  )
                                }
                              >
                                <Icone name="x" tamanho={16} />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {cartao.prazo && (
                      <div>
                        <span className="lbl3">Prazo</span>
                        <div>
                          <span className={`dm-prazo ${classePrazo(cartao)}`}>
                            <Icone name="calendar" tamanho={16} />
                            {estaAtrasado(cartao) ? 'Atrasado · ' : ''}
                            {formatarData(cartao.prazo)}
                          </span>
                          {cartao.concluida && <span className="b3d ok">Concluído</span>}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <label className="ia-lbl" htmlFor={idDescricao}>
                  Descrição
                </label>
                <textarea
                  id={idDescricao}
                  className="ia-ta"
                  rows={4}
                  placeholder="Adicione detalhes, links ou o contexto do pedido."
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  onBlur={salvarDescricao}
                />
                <div className="ia-lst">
                  <div className="sx-sh">
                    <h3>
                      <span
                        className="dm-icone-caixa dm-icone-caixa--sm dm-tom--info"
                        aria-hidden="true"
                      >
                        <Icone name="task" tamanho={18} />
                      </span>
                      Checklist{' '}
                      {total > 0 && (
                        <span className="cap3">
                          {feitos}/{total}
                        </span>
                      )}
                    </h3>
                  </div>
                  {total > 0 && (
                    <div
                      className="dm-prog"
                      role="progressbar"
                      aria-label="Progresso da checklist"
                      aria-valuenow={porcentagem}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <i style={{ width: `${porcentagem}%` }} />
                    </div>
                  )}
                  {cartao.checklist.map((item, i) => (
                    <div key={i} className="ia-li dm-ckrow">
                      <input
                        type="checkbox"
                        className="dm-chk"
                        aria-label={`Item concluído: ${item.texto}`}
                        checked={item.feito}
                        onChange={(e) => marcarItem(i, e.target.checked)}
                      />
                      <input
                        className={`ia-in ${item.feito ? 'dm-feito' : ''}`}
                        placeholder="Item"
                        aria-label={`Texto do item ${i + 1}`}
                        value={itens[i] ?? item.texto}
                        onChange={(e) => setItens((a) => ({ ...a, [i]: e.target.value }))}
                        onBlur={() => salvarItem(i)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') e.currentTarget.blur();
                        }}
                      />
                      <button
                        type="button"
                        className="fx-tool"
                        aria-label={`Remover item: ${item.texto}`}
                        title="Remover item"
                        onClick={() => removerItem(i)}
                      >
                        <Icone name="x" tamanho={18} />
                      </button>
                    </div>
                  ))}
                  <form
                    className="dm-inl"
                    aria-label="Adicionar item à checklist"
                    onSubmit={adicionarItem}
                  >
                    <input
                      ref={campoNovoItem}
                      className="ia-in"
                      placeholder="Adicionar um item"
                      aria-label="Novo item da checklist"
                      value={novoItem}
                      onChange={(e) => setNovoItem(e.target.value)}
                    />
                    <button type="submit" className="btn3 sm">
                      <Icone name="plus" tamanho={16} />
                      Adicionar
                    </button>
                  </form>
                </div>
                <div className="ia-lst">
                  <div className="sx-sh">
                    <h3>
                      <span
                        className="dm-icone-caixa dm-icone-caixa--sm dm-tom--primaria"
                        aria-hidden="true"
                      >
                        <Icone name="message" tamanho={18} />
                      </span>
                      Comentários <span className="cap3">{comentarios.length || ''}</span>
                    </h3>
                  </div>
                  <form
                    className="dm-inl dm-cm"
                    aria-label="Adicionar comentário"
                    onSubmit={comentar}
                  >
                    <textarea
                      className="ia-ta"
                      rows={2}
                      placeholder="Escreva um comentário"
                      aria-label="Novo comentário"
                      value={novoComentario}
                      onChange={(e) => setNovoComentario(e.target.value)}
                    />
                    <button type="submit" className="btn3 pri sm">
                      Comentar
                    </button>
                  </form>
                  <ul className="dm-cms">
                    {comentarios.length === 0 && <li className="cap3">Nenhum comentário ainda.</li>}
                    {comentarios.map((c, i) => (
                      <li key={`${c.em}-${i}`}>
                        <span className="dm-av" aria-hidden="true">
                          {iniciais(c.autor)}
                        </span>
                        <div>
                          <b>{c.autor || 'Alguém'}</b>{' '}
                          <span className="cap3">{formatarDataHora(c.em)}</span>
                          <p>{c.texto}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <aside className="dm-side" aria-label="Ações do cartão">
                <div className="dm-sb">
                  <span className="lbl3 dm-lbl">
                    <Icone name="tag" tamanho={16} />
                    Etiquetas
                  </span>
                  <div className="dm-etqs dm-tog">
                    {quadro.etiquetas.length === 0 && <span className="cap3">Sem etiquetas.</span>}
                    {quadro.etiquetas.map((e) => {
                      const ligada = cartao.etiquetas.includes(e.id);
                      return (
                        <button
                          key={e.id}
                          type="button"
                          className={`dm-etq ${ligada ? 'on' : ''}`}
                          style={estiloEtiqueta(e)}
                          aria-pressed={ligada}
                          onClick={() => alternarEtiqueta(e.id)}
                        >
                          {ligada && <Icone name="check" tamanho={16} />}
                          {e.nome}
                        </button>
                      );
                    })}
                  </div>
                  <details className="dm-nova">
                    <summary className="cap3">Nova etiqueta</summary>
                    <form
                      className="dm-inl"
                      aria-label="Criar etiqueta"
                      onSubmit={criarNovaEtiqueta}
                    >
                      <input
                        className="ia-in"
                        placeholder="Nome"
                        aria-label="Nome da etiqueta"
                        value={nomeEtiqueta}
                        onChange={(e) => setNomeEtiqueta(e.target.value)}
                      />
                      <select
                        className="sel4"
                        aria-label="Cor da etiqueta"
                        value={corEtiqueta}
                        onChange={(e) => setCorEtiqueta(e.target.value)}
                      >
                        {CORES_ETIQUETA.map((cor) => (
                          <option key={cor} value={cor}>
                            {maiuscula(cor)}
                          </option>
                        ))}
                      </select>
                      <button type="submit" className="btn3 sm">
                        Criar
                      </button>
                    </form>
                  </details>
                </div>
                <div className="dm-sb">
                  <span className="lbl3 dm-lbl">
                    <Icone name="users" tamanho={16} />
                    Membros
                  </span>
                  <form className="dm-inl" aria-label="Adicionar membro" onSubmit={adicionarMembro}>
                    <input
                      className="ia-in"
                      list={idMembros}
                      placeholder="E-mail ou nome"
                      aria-label="Adicionar membro"
                      value={novoMembro}
                      onChange={(e) => setNovoMembro(e.target.value)}
                    />
                    <datalist id={idMembros}>
                      {membrosSugeridos.map((m) => (
                        <option key={m} value={m} />
                      ))}
                    </datalist>
                    <button type="submit" className="btn3 sm">
                      <Icone name="plus" tamanho={16} />
                      Adicionar
                    </button>
                  </form>
                  <button
                    type="button"
                    className="btn3 sm"
                    onClick={() =>
                      void gravar(
                        () => atribuirAMim(cartao.id),
                        'Não foi possível atribuir o cartão.',
                      )
                    }
                  >
                    <Icone name="user" tamanho={16} />
                    Atribuir a mim
                  </button>
                </div>
                <div className="dm-sb">
                  <span className="lbl3 dm-lbl">
                    <Icone name="calendar" tamanho={16} />
                    Prazo
                  </span>
                  <input
                    className="ia-in"
                    type="date"
                    aria-label="Prazo"
                    value={cartao.prazo ?? ''}
                    onChange={(e) => mudarPrazo(e.target.value)}
                  />
                  <label className="dm-lblck">
                    <input
                      type="checkbox"
                      className="dm-chk"
                      checked={cartao.concluida}
                      onChange={(e) => mudarConclusao(e.target.checked)}
                    />{' '}
                    Marcar como concluído
                  </label>
                </div>
                <div className="dm-sb">
                  <label className="lbl3" htmlFor={`${idTitulo}-lista`}>
                    Mover para a lista
                  </label>
                  <select
                    id={`${idTitulo}-lista`}
                    className="sel4"
                    value={cartao.lista_id}
                    onChange={(e) => mudarLista(e.target.value)}
                  >
                    {listas.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="dm-sb">
                  <label className="lbl3" htmlFor={`${idTitulo}-proc`}>
                    Procedimento relacionado
                  </label>
                  <select
                    id={`${idTitulo}-proc`}
                    className="sel4"
                    value={procedimento ? procedimento.id : ''}
                    onChange={(e) => mudarProcedimento(e.target.value)}
                  >
                    <option value="">Nenhum</option>
                    {procedimentos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  {procedimento && (
                    <Link className="cap3" to={`/biblioteca/${procedimento.id}`}>
                      Abrir o procedimento
                    </Link>
                  )}
                </div>
                <div className="dm-sb">
                  <button
                    type="button"
                    className="btn3 sm"
                    onClick={() => setConfirmacao('arquivar')}
                  >
                    <Icone name="arch" tamanho={16} />
                    Arquivar cartão
                  </button>
                  <button
                    type="button"
                    className="btn3 sm"
                    onClick={() => setConfirmacao('excluir')}
                  >
                    <Icone name="trash" tamanho={16} />
                    Excluir cartão
                  </button>
                </div>
              </aside>
            </div>
          </div>
        </div>,
        document.body,
      )}
      {confirmacao && (
        <DialogoConfirmacao
          titulo={confirmacao === 'excluir' ? 'Excluir cartão?' : 'Arquivar cartão?'}
          rotuloConfirmar={confirmacao === 'excluir' ? 'Excluir cartão' : 'Arquivar'}
          icone={confirmacao === 'excluir' ? 'trash' : 'arch'}
          onConfirmar={async () => {
            await (confirmacao === 'excluir' ? onExcluir() : onArquivar());
            setEncerrar(confirmacao);
            setConfirmacao(null);
          }}
          onCancelar={() => setConfirmacao(null)}
        >
          {confirmacao === 'excluir' ? (
            <>
              <p>
                O cartão <b>{cartao.titulo}</b> será excluído.
              </p>
              <p className="confirmar-exclusao__irreversivel">Esta ação não pode ser desfeita.</p>
            </>
          ) : (
            <p>
              Arquivar o cartão <b>{cartao.titulo}</b>? Ele some do quadro.
            </p>
          )}
        </DialogoConfirmacao>
      )}
    </>
  );
}

export default ModalCartao;
