/**
 * Editor de "Novo procedimento" (`/cadastro?passo=editor`), núcleo da T2a.
 * Referência: procedimentos.referencia.js, iaEditor (linhas 198-209) e ações (221-258).
 * Marcação e classes do protótipo. T2b: lateral, rodapé fixo e descartar. Fora daqui:
 * recuperação de rascunho (T3) e gravação/validação ao salvar (T4).
 *
 * Componente controlado: o rascunho vive em quem o renderiza (`rascunho` + `aoMudar`).
 * `lateral` recebe o conteúdo da `aside` (T2b). `erros` deixa pronto o ponto de aria-invalid
 * com mensagem visível ao lado do campo.
 */

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { rotuloStatusTime } from '../../componentes/status-time.ts';
import { listarSistemas } from '../../servicos/sistemas-servico.ts';
import type { Sistema } from '../../tipos/loja.ts';
import { rascunhoEstaVazio } from './checklist-utilitarios.ts';
import { ConfirmarRemocaoPasso } from './ConfirmarRemocaoPasso.tsx';
import { DialogoConfirmacao } from './DialogoConfirmacao.tsx';
import { Tracos } from './Tracos.tsx';
import type { AcaoPasso, ChaveLista, Rascunho, ValidacaoPasso } from './rascunho-tipos.ts';
import {
  adicionarItem,
  adicionarPasso,
  atualizarItem,
  atualizarPasso,
  descerPasso,
  duplicarPasso,
  removerItem,
  removerPasso,
  subirPasso,
} from './rascunho-utilitarios.ts';
import { useAlturaRodape } from './usar-altura-rodape.ts';
import './editor.css';

/** Mensagens de erro por campo (a T4 preenche ao salvar). `passos` usa o id do passo. */
export interface ErrosEditor {
  nome?: string;
  objetivo?: string;
  sistema?: string;
  passos?: Record<string, string>;
}

/** Edição de um procedimento do time (T5b). */
export interface ModoEdicao {
  /** Status gravado do item (`rascunho` ou `em_revisao`). "Excluir" só aparece em `rascunho`. */
  statusAtual: string;
  /** Há diferença em relação ao item salvo: "Descartar" pede confirmação. */
  alterado: boolean;
  /** Exclusão confirmada no diálogo (só rascunho). */
  aoExcluir: () => void;
}

interface Props {
  rascunho: Rascunho;
  /** Presente = modo edição: banner, rodapé, "Excluir" e "Descartar" mudam. */
  modoEdicao?: ModoEdicao;
  aoMudar: (r: Rascunho) => void;
  lateral?: ReactNode;
  erros?: ErrosEditor;
  /** Descartar confirmado (ou rascunho vazio): quem renderiza zera o rascunho e navega. */
  aoDescartar: () => void;
  /** Gravação em andamento: desabilita os dois botões de salvar (evita envio duplo). */
  salvando?: boolean;
  /** Gravação (T4). Sem ela, os botões de salvar ficam desabilitados ("Disponível em breve"). */
  aoSalvar?: (status: 'rascunho' | 'em_revisao') => void;
}

const ACOES: { valor: AcaoPasso; rotulo: string }[] = [
  { valor: 'abrir', rotulo: 'Abrir' },
  { valor: 'clicar', rotulo: 'Clicar' },
  { valor: 'selecionar', rotulo: 'Selecionar' },
  { valor: 'preencher', rotulo: 'Preencher' },
  { valor: 'observar', rotulo: 'Observar' },
];

const VALIDACOES: { valor: ValidacaoPasso; rotulo: string }[] = [
  { valor: 'INFERIDO', rotulo: 'Inferido' },
  { valor: 'PENDENTE', rotulo: 'Pendente de validação' },
];

/** VC do protótipo, sem CONFIRMADO. */
const classeValidacao = (v: ValidacaoPasso) => (v === 'INFERIDO' ? 'warn' : 'bad');

const LISTAS: { chave: ChaveLista; titulo: string; marcador: string }[] = [
  { chave: 'pre_requisitos', titulo: 'Antes de começar', marcador: 'Ex.: Acesso ao SOMA' },
  {
    chave: 'lacunas',
    titulo: 'O que ainda falta confirmar',
    marcador: 'Ex.: Quem aprova o pedido?',
  },
];

const COMPLEMENTO_BANNER = ' O que você digita é guardado neste navegador enquanto escreve.';

function textosBanner(r: Rascunho): { titulo: string; sub: string } {
  const o = r.origem;
  if (o.tipo === 'edicao') {
    return { titulo: 'Editando procedimento', sub: 'Salve para criar uma nova versão.' };
  }
  if (o.tipo === 'modelo') {
    return {
      titulo: `Modelo: ${o.nome}`,
      sub: 'Troque tudo o que estiver entre [colchetes] pelo que vale na prática.',
    };
  }
  if (o.tipo === 'ia') {
    return {
      titulo: 'Rascunho montado pela IA',
      sub: `A IA montou este rascunho a partir de “${o.nome}”. Os passos entram como “Inferido” ou “Pendente”, nunca como “Confirmado”. Confira cada passo com quem executa, corrija o que for preciso e só então envie para revisão.`,
    };
  }
  if (o.tipo === 'copia') {
    return {
      titulo: 'Cópia de um procedimento',
      sub: `Copiado de “${o.nome}”. Os passos confirmados viraram “Inferido”, porque agora são um procedimento novo.`,
    };
  }
  return {
    titulo: 'Novo procedimento',
    sub: 'Escreva um passo por vez. Enter no título cria o próximo passo.',
  };
}

const idTitulo = (id: string) => `ia-p-${id}-t`;
const idBotao = (id: string, acao: string) => `ia-p-${id}-${acao}`;

function Erro({ id, texto }: { id: string; texto?: string }) {
  if (!texto) return null;
  return (
    <p id={id} className="ia-err">
      {texto}
    </p>
  );
}

function EditorProcedimento({
  rascunho: r,
  aoMudar,
  lateral,
  erros,
  aoDescartar,
  salvando = false,
  aoSalvar,
  modoEdicao,
}: Props) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const refRodape = useAlturaRodape();
  const focoPendente = useRef<string | null>(null);
  const [sistemas, setSistemas] = useState<Sistema[] | null>(null);
  const [erroSistemas, setErroSistemas] = useState(false);
  const [removendo, setRemovendo] = useState<number | null>(null);
  const [descartando, setDescartando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  // Ao entrar no editor, o foco vai para o h1 (troca de estado da tela).
  useEffect(() => {
    h1.current?.focus();
  }, []);

  useEffect(() => {
    let ativo = true;
    listarSistemas()
      .then((lista) => ativo && setSistemas(lista))
      .catch(() => ativo && setErroSistemas(true));
    return () => {
      ativo = false;
    };
  }, []);

  // Foco pedido por uma operação: aplicado depois que o React desenhou o novo estado.
  useEffect(() => {
    const alvo = focoPendente.current;
    if (!alvo) return;
    focoPendente.current = null;
    document.getElementById(alvo)?.focus();
  });

  const mudar = (novo: Rascunho, foco?: string) => {
    if (foco) focoPendente.current = foco;
    aoMudar(novo);
  };

  const { titulo, sub } = textosBanner(r);
  const editando = modoEdicao !== undefined;
  const rotuloTela = editando ? 'Editar procedimento' : 'Novo procedimento';
  const total = r.passos.length;

  const novoPassoApos = (i?: number) => {
    const novo = adicionarPasso(r, i);
    const idx = i === undefined ? novo.passos.length - 1 : i + 1;
    mudar(novo, idTitulo((novo.passos[idx] as { id: string }).id));
  };

  const remover = (i: number) => {
    const novo = removerPasso(r, i);
    const vizinho = total === 1 ? undefined : (novo.passos[i] ?? novo.passos[i - 1]);
    mudar(novo, vizinho ? idTitulo(vizinho.id) : 'ia-add-passo');
  };

  const pedirRemocao = (i: number) => {
    const p = r.passos[i];
    if (!p) return;
    if (p.titulo.trim()) setRemovendo(i);
    else remover(i);
  };

  const mover = (i: number, sentido: 'subir' | 'descer') => {
    const p = r.passos[i];
    if (!p) return;
    const novoIdx = sentido === 'subir' ? i - 1 : i + 1;
    const novo = sentido === 'subir' ? subirPasso(r, i) : descerPasso(r, i);
    // Mantém o foco no mesmo botão; se ele ficou desabilitado (chegou na ponta), vai ao oposto.
    const naPonta = sentido === 'subir' ? novoIdx === 0 : novoIdx === total - 1;
    const botao = naPonta ? (sentido === 'subir' ? 'descer' : 'subir') : sentido;
    mudar(novo, idBotao(p.id, botao));
  };

  const aoTeclarTitulo = (ev: KeyboardEvent<HTMLInputElement>, i: number) => {
    if (ev.key !== 'Enter' || ev.nativeEvent.isComposing) return;
    ev.preventDefault();
    if (!ev.currentTarget.value.trim()) return;
    novoPassoApos(i);
  };

  const removerItemLista = (chave: ChaveLista, i: number) => {
    const novo = removerItem(r, chave, i);
    const resta = novo[chave].length;
    const alvo = resta === 0 ? `ia-add-${chave}` : `ia-l-${chave}-${Math.min(i, resta - 1)}`;
    mudar(novo, alvo);
  };

  const passoRemovendo = removendo === null ? undefined : r.passos[removendo];

  return (
    <section className="pg3 pg-procedimentos">
      <Link className="bk4" to="/biblioteca">
        <Tracos>
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </Tracos>
        Procedimentos
      </Link>

      <header className="h4x" role="region" aria-label={`Cabeçalho de ${rotuloTela}`}>
        <div>
          <div className="lbl3">{rotuloTela}</div>
          <h1 ref={h1} tabIndex={-1}>
            {rotuloTela}
          </h1>
        </div>
      </header>

      <div className="ia-banner">
        <Tracos>
          <path d="M14 3H6v18h12V7z" />
          <path d="M14 3v4h4" />
        </Tracos>
        <div>
          <b>{titulo}</b>
          <span>{editando ? sub : sub + COMPLEMENTO_BANNER}</span>
        </div>
      </div>

      <div className="ia-ed">
        <div className="ia-ed-main">
          <section className="ia-card">
            <label className="ia-lbl" htmlFor="ia-f-nome">
              Nome do procedimento
            </label>
            <input
              id="ia-f-nome"
              className="ia-in big"
              value={r.nome}
              placeholder="Ex.: Solicitar acesso ao SOMA para loja nova"
              aria-invalid={erros?.nome ? true : undefined}
              aria-describedby={erros?.nome ? 'ia-e-nome' : undefined}
              onChange={(e) => mudar({ ...r, nome: e.target.value })}
            />
            <Erro id="ia-e-nome" texto={erros?.nome} />

            <label className="ia-lbl" htmlFor="ia-f-obj">
              Objetivo
            </label>
            <textarea
              id="ia-f-obj"
              className="ia-ta"
              rows={2}
              value={r.objetivo}
              placeholder="Para que serve e quando usar."
              aria-invalid={erros?.objetivo ? true : undefined}
              aria-describedby={erros?.objetivo ? 'ia-e-obj' : undefined}
              onChange={(e) => mudar({ ...r, objetivo: e.target.value })}
            />
            <Erro id="ia-e-obj" texto={erros?.objetivo} />

            <div className="ia-row">
              <div>
                <label className="ia-lbl" htmlFor="ia-f-sistema">
                  Sistema
                  <select
                    id="ia-f-sistema"
                    className="sel4"
                    value={r.sistema}
                    disabled={!sistemas && !erroSistemas}
                    aria-invalid={erros?.sistema ? true : undefined}
                    aria-describedby={erros?.sistema ? 'ia-e-sistema' : undefined}
                    onChange={(e) => mudar({ ...r, sistema: e.target.value })}
                  >
                    <option value="">Escolha o sistema…</option>
                    {(sistemas ?? []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                    <option value="outro">Outro sistema</option>
                  </select>
                </label>
                <Erro id="ia-e-sistema" texto={erros?.sistema} />
                {erroSistemas && (
                  <p className="ia-err" role="alert">
                    Não foi possível carregar a lista de sistemas. Use “Outro sistema”.
                  </p>
                )}
              </div>
              <label className="ia-lbl" htmlFor="ia-f-categoria">
                Categoria
                <input
                  id="ia-f-categoria"
                  className="ia-in"
                  value={r.categoria}
                  placeholder="Ex.: Criação de Usuário"
                  onChange={(e) => mudar({ ...r, categoria: e.target.value })}
                />
              </label>
            </div>
          </section>

          <section className="ia-card">
            <Lista
              rascunho={r}
              chave="pre_requisitos"
              aoAdicionar={(c) => mudar(adicionarItem(r, c), `ia-l-${c}-${r[c].length}`)}
              aoEditar={(c, i, v) => mudar(atualizarItem(r, c, i, v))}
              aoRemover={removerItemLista}
            />
          </section>

          <section className="ia-steps" aria-labelledby="ia-t-passos">
            <div className="sx-sh">
              <h2 id="ia-t-passos">
                Passos <span className="cap3">{total}</span>
              </h2>
              <div className="lg4" aria-label="Legenda">
                <span>
                  <i className="sw ok" aria-hidden="true"></i>Confirmado
                </span>
                <span>
                  <i className="sw warn" aria-hidden="true"></i>Inferido
                </span>
                <span>
                  <i className="sw bad" aria-hidden="true"></i>Pendente
                </span>
              </div>
            </div>
            <ol>
              {r.passos.map((p, i) => {
                const n = i + 1;
                const erro = erros?.passos?.[p.id];
                const cls = classeValidacao(p.validacao);
                return (
                  <li key={p.id} className={`ia-st ${cls}`}>
                    <div className="ia-st-h">
                      <span className="ia-n">{n}</span>
                      <select
                        className="sel4 sm"
                        value={p.acao}
                        aria-label={`Ação do passo ${n}`}
                        onChange={(e) =>
                          mudar(atualizarPasso(r, i, 'acao', e.target.value as AcaoPasso))
                        }
                      >
                        {ACOES.map((a) => (
                          <option key={a.valor} value={a.valor}>
                            {a.rotulo}
                          </option>
                        ))}
                      </select>
                      <select
                        className={`ia-vsel ${cls}`}
                        value={p.validacao}
                        aria-label={`Validação do passo ${n}`}
                        onChange={(e) =>
                          mudar(atualizarPasso(r, i, 'validacao', e.target.value as ValidacaoPasso))
                        }
                      >
                        {VALIDACOES.map((v) => (
                          <option key={v.valor} value={v.valor}>
                            {v.rotulo}
                          </option>
                        ))}
                      </select>
                      <span className="grow"></span>
                      <button
                        type="button"
                        id={idBotao(p.id, 'subir')}
                        className="fx-tool"
                        disabled={i === 0}
                        aria-label={`Subir passo ${n}`}
                        onClick={() => mover(i, 'subir')}
                      >
                        <Tracos>
                          <path d="m6 15 6-6 6 6" />
                        </Tracos>
                      </button>
                      <button
                        type="button"
                        id={idBotao(p.id, 'descer')}
                        className="fx-tool"
                        disabled={i === total - 1}
                        aria-label={`Descer passo ${n}`}
                        onClick={() => mover(i, 'descer')}
                      >
                        <Tracos>
                          <path d="m6 9 6 6 6-6" />
                        </Tracos>
                      </button>
                      <button
                        type="button"
                        className="fx-tool"
                        aria-label={`Duplicar passo ${n}`}
                        onClick={() => {
                          const novo = duplicarPasso(r, i);
                          mudar(novo, idTitulo((novo.passos[i + 1] as { id: string }).id));
                        }}
                      >
                        <Tracos>
                          <rect x="9" y="9" width="11" height="11" rx="2" />
                          <path d="M5 15V6a2 2 0 0 1 2-2h9" />
                        </Tracos>
                      </button>
                      <button
                        type="button"
                        id={idBotao(p.id, 'remover')}
                        className="fx-tool"
                        aria-label={`Remover passo ${n}`}
                        onClick={() => pedirRemocao(i)}
                      >
                        <Tracos>
                          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                        </Tracos>
                      </button>
                    </div>
                    <input
                      id={idTitulo(p.id)}
                      className="ia-in ia-st-t"
                      value={p.titulo}
                      placeholder="O que fazer (verbo no imperativo)"
                      aria-label={`Título do passo ${n}`}
                      aria-invalid={erro ? true : undefined}
                      aria-describedby={erro ? `ia-p-${p.id}-e` : undefined}
                      onChange={(e) => mudar(atualizarPasso(r, i, 'titulo', e.target.value))}
                      onKeyDown={(e) => aoTeclarTitulo(e, i)}
                    />
                    <Erro id={`ia-p-${p.id}-e`} texto={erro} />
                    <textarea
                      className="ia-ta"
                      rows={2}
                      value={p.descricao}
                      placeholder="Detalhes (opcional)"
                      aria-label={`Descrição do passo ${n}`}
                      onChange={(e) => mudar(atualizarPasso(r, i, 'descricao', e.target.value))}
                    />
                    <div className="ia-row">
                      <input
                        className="ia-in mono"
                        value={p.valor ?? ''}
                        placeholder="Valor exato, ex.: nome do campo (opcional)"
                        aria-label={`Valor do passo ${n}`}
                        onChange={(e) =>
                          mudar(atualizarPasso(r, i, 'valor', e.target.value || null))
                        }
                      />
                      <input
                        className="ia-in"
                        value={p.observacao ?? ''}
                        placeholder="Observação (opcional)"
                        aria-label={`Observação do passo ${n}`}
                        onChange={(e) =>
                          mudar(atualizarPasso(r, i, 'observacao', e.target.value || null))
                        }
                      />
                    </div>
                  </li>
                );
              })}
            </ol>
            <button
              type="button"
              id="ia-add-passo"
              className="btn3"
              onClick={() => novoPassoApos()}
            >
              <Tracos>
                <path d="M12 5v14M5 12h14" />
              </Tracos>
              Adicionar passo
            </button>
          </section>

          <section className="ia-card">
            <Lista
              rascunho={r}
              chave="lacunas"
              aoAdicionar={(c) => mudar(adicionarItem(r, c), `ia-l-${c}-${r[c].length}`)}
              aoEditar={(c, i, v) => mudar(atualizarItem(r, c, i, v))}
              aoRemover={removerItemLista}
            />
          </section>
        </div>
        <aside className="ia-ed-side" aria-label="Apoio ao preenchimento">
          {lateral}
        </aside>
      </div>

      <footer className="fx-foot ia-foot" ref={refRodape}>
        <span className="cap3">
          {modoEdicao
            ? `Status atual: ${rotuloStatusTime(modoEdicao.statusAtual)}`
            : 'Ainda não salvo'}
        </span>
        <span className="fx-acts">
          <button
            type="button"
            id="ia-descartar"
            className="btn3"
            onClick={() => {
              const pedeConfirmacao = modoEdicao ? modoEdicao.alterado : !rascunhoEstaVazio(r);
              if (pedeConfirmacao) setDescartando(true);
              else aoDescartar();
            }}
          >
            Descartar
          </button>
          {modoEdicao?.statusAtual === 'rascunho' && (
            <button
              type="button"
              id="ia-excluir"
              className="btn3"
              disabled={salvando}
              onClick={() => setExcluindo(true)}
            >
              <Tracos>
                <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
              </Tracos>
              Excluir
            </button>
          )}
          <button
            type="button"
            className="btn3"
            disabled={!aoSalvar || salvando}
            aria-disabled={!aoSalvar || salvando}
            title={aoSalvar ? undefined : 'Disponível em breve'}
            onClick={() => aoSalvar?.('rascunho')}
          >
            Salvar rascunho
          </button>
          <button
            type="button"
            className="btn3 pri big"
            disabled={!aoSalvar || salvando}
            aria-disabled={!aoSalvar || salvando}
            title={aoSalvar ? undefined : 'Disponível em breve'}
            onClick={() => aoSalvar?.('em_revisao')}
          >
            Enviar para revisão
          </button>
        </span>
      </footer>

      {descartando && (
        <DialogoConfirmacao
          titulo={editando ? 'Descartar as alterações?' : 'Descartar este rascunho?'}
          rotuloConfirmar={editando ? 'Descartar alterações' : 'Descartar rascunho'}
          aoConfirmar={() => {
            setDescartando(false);
            aoDescartar();
          }}
          aoCancelar={() => {
            focoPendente.current = 'ia-descartar';
            setDescartando(false);
          }}
        >
          <p>
            {editando
              ? 'As alterações feitas aqui serão perdidas. O procedimento salvo continua como está.'
              : 'O que você escreveu será perdido.'}
          </p>
        </DialogoConfirmacao>
      )}

      {excluindo && modoEdicao && (
        <DialogoConfirmacao
          titulo="Excluir este rascunho?"
          rotuloConfirmar="Excluir rascunho"
          aoConfirmar={() => {
            setExcluindo(false);
            modoEdicao.aoExcluir();
          }}
          aoCancelar={() => {
            focoPendente.current = 'ia-excluir';
            setExcluindo(false);
          }}
        >
          <p>Ele será removido da Biblioteca. Esta ação não pode ser desfeita.</p>
        </DialogoConfirmacao>
      )}

      {passoRemovendo && removendo !== null && (
        <ConfirmarRemocaoPasso
          numero={removendo + 1}
          titulo={passoRemovendo.titulo}
          aoConfirmar={() => {
            const i = removendo;
            setRemovendo(null);
            remover(i);
          }}
          aoCancelar={() => {
            focoPendente.current = idBotao(passoRemovendo.id, 'remover');
            setRemovendo(null);
          }}
        />
      )}
    </section>
  );
}

interface ListaProps {
  rascunho: Rascunho;
  chave: ChaveLista;
  aoAdicionar: (c: ChaveLista) => void;
  aoEditar: (c: ChaveLista, i: number, v: string) => void;
  aoRemover: (c: ChaveLista, i: number) => void;
}

function Lista({ rascunho, chave, aoAdicionar, aoEditar, aoRemover }: ListaProps) {
  const def = LISTAS.find((l) => l.chave === chave) as (typeof LISTAS)[number];
  const itens = rascunho[chave];
  return (
    <div className="ia-lst" role="group" aria-labelledby={`ia-t-${chave}`}>
      <div className="sx-sh">
        <h3 id={`ia-t-${chave}`}>{def.titulo}</h3>
        <button
          type="button"
          id={`ia-add-${chave}`}
          className="btn3 sm"
          onClick={() => aoAdicionar(chave)}
        >
          <Tracos>
            <path d="M12 5v14M5 12h14" />
          </Tracos>
          Adicionar
        </button>
      </div>
      {itens.length === 0 && <p className="cap3">Nenhum item.</p>}
      {itens.map((x, i) => (
        <div className="ia-li" key={i}>
          <input
            id={`ia-l-${chave}-${i}`}
            className="ia-in"
            value={x}
            placeholder={def.marcador}
            aria-label={`Item ${i + 1} de ${def.titulo}`}
            onChange={(e) => aoEditar(chave, i, e.target.value)}
          />
          <button
            type="button"
            className="fx-tool"
            aria-label={`Remover item ${i + 1} de ${def.titulo}`}
            onClick={() => aoRemover(chave, i)}
          >
            <Tracos>
              <path d="M18 6 6 18M6 6l12 12" />
            </Tracos>
          </button>
        </div>
      ))}
    </div>
  );
}

export default EditorProcedimento;
