/**
 * Tela: Sistemas
 * Rota: /sistemas (detalhe em /sistemas?sis=<id>, como no protótipo)
 * Referência: referencia/telas/sistemas.js (tabSistemas4) e dependências sysGrade, sysDetalhe.
 *
 * Grade: cabeçalho, 4 KPIs, filtros (busca e procedimentos), cartões `.sy-card`
 * ordenados por nº de procedimentos e nome, e dica de rodapé.
 * Detalhe: voltar, cabeçalho do sistema, 4 KPIs, fluxos (procedimentos),
 * resumo, validações em aberto, gravações (links para /gravacoes/:id) e procedimentos relacionados.
 *
 * Todas as classes (.sy-*, .rd-kpi, .sx2-filt, .h4x, .sb4...) vêm de css/style.css,
 * importado por src/estilos/global.css.
 */

import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { listarSistemasEnriquecidos, filtrarSistemas } from '../../servicos/sistemas-servico.ts';
import type { SistemaEnriquecido } from '../../servicos/sistemas-servico.ts';
import Icone from '../../componentes/Icone.tsx';
import { formatarDataGravacao } from '../gravacoes/gravacoes-utilitarios.ts';
import type { NomeIcone } from '../../componentes/Icone.tsx';
import './sistemas.css';

type EstadoCarga = 'carregando' | 'sucesso' | 'erro';
type Status = 'none' | 'bad' | 'warn' | 'ok';

/** Status do sistema (sysDados): rótulo vem da validação dos passos. */
function statusDe(s: SistemaEnriquecido): { st: Status; tx: string } {
  if (s.totalProcedimentos === 0) return { st: 'none', tx: 'Sem tutorial' };
  if (s.validacao.PENDENTE > 0) return { st: 'bad', tx: 'A confirmar' };
  if (s.validacao.INFERIDO > 0) return { st: 'warn', tx: 'Em validação' };
  return { st: 'ok', tx: 'Validado' };
}

/** Texto curto da validação no cartão (sysValida). */
function validaDe(s: SistemaEnriquecido): { cl: Status; tx: string } {
  if (s.totalProcedimentos === 0) return { cl: 'none', tx: '—' };
  if (s.validacao.PENDENTE > 0) return { cl: 'bad', tx: `${s.validacao.PENDENTE} a confirmar` };
  if (s.validacao.INFERIDO > 0) return { cl: 'warn', tx: 'Em andamento' };
  return { cl: 'ok', tx: 'OK' };
}

const plural = (n: number, u: string, p: string) => `${n} ${n === 1 ? u : p}`;

function rdCor(id: string): number {
  let h = 0;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 6;
  return h;
}

function ini(s: string): string {
  return String(s)
    .replace(/[^A-Za-zÀ-ú0-9 ]/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

function textoCurto(t: string, n: number): string {
  const limpo = String(t || '')
    .replace(/\s+/g, ' ')
    .trim();
  return limpo.length > n ? `${limpo.slice(0, n - 1).trimEnd()}…` : limpo;
}

function Sistemas() {
  const [params, setParams] = useSearchParams();
  const [estado, setEstado] = useState<EstadoCarga>('carregando');
  const [erro, setErro] = useState('');
  const [sistemas, setSistemas] = useState<SistemaEnriquecido[]>([]);

  useEffect(() => {
    let ativo = true;
    listarSistemasEnriquecidos()
      .then((lista) => {
        if (!ativo) return;
        setSistemas(lista);
        setEstado('sucesso');
      })
      .catch((e: unknown) => {
        if (!ativo) return;
        setErro(e instanceof Error ? e.message : String(e));
        setEstado('erro');
      });
    return () => {
      ativo = false;
    };
  }, []);

  if (estado === 'carregando') {
    return (
      <section className="pg3 sy-pg">
        <p className="cap3" role="status">
          Carregando sistemas…
        </p>
      </section>
    );
  }

  if (estado === 'erro') {
    return (
      <section className="pg3 sy-pg">
        <p className="empty4" role="alert">
          Não foi possível carregar os sistemas. {erro}
        </p>
      </section>
    );
  }

  const idSelecionado = params.get('sis');
  const selecionado = idSelecionado ? sistemas.find((s) => s.id === idSelecionado) : undefined;

  if (selecionado) {
    return <DetalheSistema sistema={selecionado} />;
  }

  const termo = params.get('sq') || '';
  const tutParam = params.get('tut');
  const tut: 'com' | 'sem' | '' = tutParam === 'com' || tutParam === 'sem' ? tutParam : '';

  const fkParam = params.get('fk');
  const fk: 'grav' | 'val' | '' = fkParam === 'grav' || fkParam === 'val' ? fkParam : '';

  const atualizar = (chave: 'sq' | 'tut' | 'fk', valor: string) => {
    const prox = new URLSearchParams(params);
    if (valor) prox.set(chave, valor);
    else prox.delete(chave);
    setParams(prox, { replace: true });
  };

  const limparFiltros = () => setParams(new URLSearchParams(), { replace: true });
  /** Indicadores de filtro: clicar de novo no ativo limpa o filtro. */
  const alternarTut = () => atualizar('tut', tut === 'com' ? '' : 'com');
  const alternarFk = (v: 'grav' | 'val') => atualizar('fk', fk === v ? '' : v);

  const lista = filtrarSistemas(sistemas, { termo, procedimentos: tut }).filter(
    (s) => (fk !== 'grav' || s.totalGravacoes > 0) && (fk !== 'val' || statusDe(s).st === 'ok'),
  );
  const filtrado = Boolean(termo.trim() || tut || fk);
  const comProcedimentos = sistemas.filter((s) => s.totalProcedimentos > 0).length;
  const comGravacoes = sistemas.filter((s) => s.totalGravacoes > 0).length;
  const validados = sistemas.filter((s) => statusDe(s).st === 'ok').length;

  return (
    <section className="pg3 sy-pg">
      <header className="h4x" role="region" aria-label="Cabeçalho de Sistemas">
        <div>
          <div className="lbl3">Ecossistema</div>
          <h1>Sistemas</h1>
          <p>
            Visão geral dos sistemas e do quanto já se sabe de cada um. Clique em um sistema para
            ver os fluxogramas.
          </p>
        </div>
      </header>

      <Kpis
        itens={[
          {
            i: 'sys',
            t: 'Total de sistemas',
            n: sistemas.length,
            s: 'aparecem nas gravações',
            c: 'v',
            aoClicar: limparFiltros,
            acao: 'Mostrar todos',
          },
          {
            i: 'lista-marcadores',
            t: 'Com procedimentos',
            n: comProcedimentos,
            s: `${sistemas.length - comProcedimentos} sem tutorial`,
            c: 'b',
            aoClicar: alternarTut,
            pressed: tut === 'com',
          },
          {
            i: 'video',
            t: 'Com gravações',
            n: comGravacoes,
            s: 'como fonte',
            c: 'g',
            aoClicar: () => alternarFk('grav'),
            pressed: fk === 'grav',
          },
          {
            i: 'check',
            t: 'Validados',
            n: validados,
            s: 'todos os passos confirmados',
            c: 'm',
            aoClicar: () => alternarFk('val'),
            pressed: fk === 'val',
          },
        ]}
      />

      <div className="sx2-filt">
        <div className="sx2-q">
          <label className="label" htmlFor="sx-q">
            Buscar
          </label>
          <div className="relative mt-1">
            <Icone
              name="busca"
              className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
            />
            <input
              id="sx-q"
              type="search"
              className="field"
              style={{ paddingLeft: '2.25rem' }}
              placeholder="Buscar sistema, sigla ou descrição…"
              value={termo}
              onChange={(e) => atualizar('sq', e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="sx-tut">
            Procedimentos
          </label>
          <select
            id="sx-tut"
            className="field mt-1"
            value={tut}
            onChange={(e) => atualizar('tut', e.target.value)}
          >
            <option value="">Todos</option>
            <option value="com">Com procedimentos</option>
            <option value="sem">Sem procedimentos</option>
          </select>
        </div>
      </div>

      <p className="cap3" role="status">
        {filtrado
          ? `Mostrando ${lista.length} de ${sistemas.length} sistemas.`
          : `${sistemas.length} sistemas.`}{' '}
        {filtrado && (
          <button type="button" className="btn3 sm" onClick={limparFiltros}>
            Limpar filtros
          </button>
        )}
      </p>

      {lista.length > 0 ? (
        <div className="sy-grid">
          {lista.map((s) => (
            <CartaoSistema key={s.id} sistema={s} />
          ))}
        </div>
      ) : (
        <p className="empty4">Nenhum sistema encontrado.</p>
      )}

      <p className="sy-dica">
        <Icone name="bandeira" className="i3" />
        Clique em um sistema para ver os fluxogramas. O status vem da validação dos passos:
        validado, em validação ou a confirmar.
      </p>
    </section>
  );
}

interface ItemKpi {
  i: NomeIcone;
  t: string;
  n: number;
  s?: string;
  c: string;
  /** Quando definido, o indicador vira botão (filtro). `pressed` omitido = sem estado alternável. */
  aoClicar?: () => void;
  pressed?: boolean;
  /** Prefixo do nome acessível quando o botão não é alternável (ex.: "Mostrar todos"). */
  acao?: string;
}

/** Equivalente de rdKpis do protótipo; cada indicador pode ser um botão de filtro. */
function Kpis({ itens }: { itens: ItemKpi[] }) {
  return (
    <div className="rd-kpis">
      {itens.map((k) => {
        const conteudo = (
          <>
            <span className={`rd-ki ${k.c}`}>
              <Icone name={k.i} className="i3" />
            </span>
            <div className="rd-kt">
              <small>{k.t}</small>
              <b>{k.n}</b>
              {k.s && <em>{k.s}</em>}
            </div>
          </>
        );
        if (!k.aoClicar) {
          return (
            <div className="rd-kpi" key={k.t}>
              {conteudo}
            </div>
          );
        }
        return (
          <button
            type="button"
            className="rd-kpi rd-kpi-filtro"
            key={k.t}
            aria-pressed={k.pressed}
            aria-label={`${k.acao ?? (k.pressed ? 'Limpar filtro' : 'Filtrar')}: ${k.t}, ${k.n}`}
            onClick={k.aoClicar}
          >
            {conteudo}
          </button>
        );
      })}
    </div>
  );
}

/** Cartão da grade (sysCard). */
function CartaoSistema({ sistema }: { sistema: SistemaEnriquecido }) {
  const { st, tx } = statusDe(sistema);
  const v = validaDe(sistema);
  const n = sistema.totalProcedimentos;
  const g = sistema.totalGravacoes;

  return (
    <Link className="sy-card" to={{ search: `?sis=${encodeURIComponent(sistema.id)}` }}>
      <span className="sy-h">
        <span className={`av4 sc${rdCor(sistema.id)}`}>{ini(sistema.name)}</span>
        <span className="sy-t">
          <b title={sistema.name}>{sistema.name}</b>
          <small>{textoCurto(sistema.purpose, 74)}</small>
        </span>
        <span className={`sy-st ${st}`}>
          <i />
          {tx}
        </span>
      </span>
      <ul className="sy-r">
        <li>
          <span>
            <Icone name="lista-marcadores" className="i3" />
            Procedimentos
          </span>
          <b className="sy-pill">{n ? plural(n, 'procedimento', 'procedimentos') : '—'}</b>
        </li>
        <li>
          <span>
            <Icone name="video" className="i3" />
            Gravações
          </span>
          <b className="sy-pill">{g ? plural(g, 'gravação', 'gravações') : '—'}</b>
        </li>
        <li>
          <span>
            <Icone name="check" className="i3" />
            Validação
          </span>
          <b className={`sy-v ${v.cl}`}>{v.tx}</b>
        </li>
      </ul>
      <span className="sy-go">
        Abrir sistema <Icone name="arrow" className="i3" />
      </span>
    </Link>
  );
}

/** Barra de validação (stackBar). */
function BarraValidacao({ c }: { c: SistemaEnriquecido['validacao'] }) {
  const total = c.CONFIRMADO + c.INFERIDO + c.PENDENTE || 1;
  const faixas: Array<[keyof typeof c, string, string]> = [
    ['CONFIRMADO', 'ok', 'confirmados'],
    ['INFERIDO', 'warn', 'inferidos'],
    ['PENDENTE', 'bad', 'pendentes'],
  ];
  return (
    <div
      className="sb4"
      role="img"
      aria-label={`${c.CONFIRMADO} confirmados, ${c.INFERIDO} inferidos, ${c.PENDENTE} pendentes`}
    >
      {faixas.map(([k, cl, rotulo]) =>
        c[k] ? (
          <span
            key={k}
            className={cl}
            style={{ flex: c[k] }}
            title={`${c[k]} ${rotulo} (${Math.round((c[k] / total) * 100)}%)`}
          />
        ) : null,
      )}
    </div>
  );
}

/** Visão de detalhe de um sistema (sysDetalhe). */
function DetalheSistema({ sistema }: { sistema: SistemaEnriquecido }) {
  const [params, setParams] = useSearchParams();
  const dkParam = params.get('dk');
  const dk: 'pend' | 'fluxos' | 'grav' | '' =
    dkParam === 'pend' || dkParam === 'fluxos' || dkParam === 'grav' ? dkParam : '';
  const alternarDk = (v: 'pend' | 'fluxos' | 'grav') => {
    const prox = new URLSearchParams(params);
    if (dk === v) prox.delete('dk');
    else prox.set('dk', v);
    setParams(prox, { replace: true });
  };
  const limparDk = () => {
    const prox = new URLSearchParams(params);
    prox.delete('dk');
    setParams(prox, { replace: true });
  };
  const { st, tx } = statusDe(sistema);
  const c = sistema.validacao;
  const totalPassos = c.CONFIRMADO + c.INFERIDO + c.PENDENTE;
  const pendentes = c.PENDENTE + c.INFERIDO;
  const procs = sistema.procedimentos;
  const gaps = procs.flatMap((p) => (p.gaps || []).map((g) => ({ g, nome: p.name })));
  const [verTodasValidacoes, setVerTodasValidacoes] = useState(false);
  const mostrarTodasGaps = verTodasValidacoes || dk === 'pend';
  const gapsVisiveis = mostrarTodasGaps ? gaps : gaps.slice(0, 4);
  /** Fluxos exibidos: com "passos a confirmar" só os procedimentos com passo não confirmado. */
  const procsFluxo =
    dk === 'pend' ? procs.filter((p) => p.steps.some((x) => x.validation !== 'CONFIRMADO')) : procs;
  const secaoGravacoes = useRef<HTMLElement>(null);
  useEffect(() => {
    if (dk === 'grav') {
      secaoGravacoes.current?.scrollIntoView?.({ block: 'center' });
      secaoGravacoes.current?.focus({ preventScroll: true });
    }
  }, [dk]);

  return (
    <section className="pg3 sy-pg">
      <Link className="bk4" to={{ search: '' }}>
        <Icone name="back" className="i3" />
        Todos os sistemas
      </Link>

      <header className="sy-head" role="region" aria-label={`Cabeçalho de ${sistema.name}`}>
        <span className={`av4 xl sc${rdCor(sistema.id)}`}>{ini(sistema.name)}</span>
        <div className="sy-ht">
          <h1>{sistema.name}</h1>
          <p>{sistema.purpose}</p>
          <div className="sx-meta">
            {sistema.host && <span className="mono3">{sistema.host}</span>}
            {sistema.seal && <span className="b3d mute">{sistema.seal}</span>}
            <span className={`sy-st ${st}`}>
              <i />
              {tx}
            </span>
          </div>
        </div>
      </header>

      <Kpis
        itens={[
          {
            i: 'lista-marcadores',
            t: 'Procedimentos',
            n: procs.length,
            s: procs.length ? `${totalPassos} passos` : 'sem tutorial',
            c: 'v',
            aoClicar: limparDk,
            acao: 'Mostrar todos os fluxos',
          },
          {
            i: 'video',
            t: 'Gravações',
            n: sistema.totalGravacoes,
            s: 'onde aparece',
            c: 'b',
            aoClicar: () => alternarDk('grav'),
            pressed: dk === 'grav',
          },
          {
            i: 'check',
            t: 'Passos a confirmar',
            n: pendentes,
            s: `${c.CONFIRMADO} já confirmados`,
            c: pendentes ? 'o' : 'g',
            aoClicar: () => alternarDk('pend'),
            pressed: dk === 'pend',
          },
          {
            i: 'sys',
            t: 'Fluxos mapeados',
            n: procs.length,
            s: 'processos e fluxogramas próprios',
            c: 'm',
            aoClicar: () => alternarDk('fluxos'),
            pressed: dk === 'fluxos',
          },
        ]}
      />

      <div className="sy-det">
        <div className="sy-main">
          <section className="rd-box sy-fl">
            <h2>
              <Icone name="sys" className="i3" />
              Fluxogramas do sistema
            </h2>
            {procs.length === 0 ? (
              <p className="empty4">Ainda não há processo ligado nem fluxograma neste sistema.</p>
            ) : procsFluxo.length === 0 ? (
              <p className="empty4">Nenhum fluxo com passos a confirmar.</p>
            ) : (
              <div className="fl-lista">
                {dk === 'pend' && (
                  <p className="cap3" role="status">
                    Mostrando {procsFluxo.length} de {procs.length} fluxos com passos a confirmar.
                  </p>
                )}
                {procsFluxo.map((p) => (
                  <details
                    className="fl-flow cf-flow cf-auto"
                    key={`${p.id}-${dk === 'fluxos'}`}
                    open={dk === 'fluxos' || undefined}
                  >
                    <summary>
                      <span className="sy-fh">
                        <span className="cf-tag proc">Procedimento</span>
                        <span className="t">
                          <b>{p.name}</b>
                          <small>{p.steps.length} passos</small>
                        </span>
                        <span className="sy-ver">
                          Ver fluxo <Icone name="right" className="i3" />
                        </span>
                      </span>
                    </summary>
                    <div className="fl-corpo">
                      {p.objective && <p className="fl-obj">{p.objective}</p>}
                      {(p.gaps || []).length > 0 && (
                        <div className="fl-gaps">
                          <b>O que ainda falta confirmar</b>
                          <ul>
                            {(p.gaps || []).map((g) => (
                              <li key={g}>{g}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <Link className="lnk4" to={`/biblioteca/${p.id}`}>
                        Abrir o passo a passo completo
                      </Link>
                    </div>
                  </details>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="sy-side">
          <section className="rd-box">
            <h2>
              <Icone name="help" className="i3" />
              Resumo do sistema
            </h2>
            <p className="sy-p">{sistema.purpose || 'Sem descrição cadastrada.'}</p>
            <div className="sy-vb">
              <BarraValidacao c={c} />
              <p className="cap3">
                {plural(c.CONFIRMADO, 'confirmado', 'confirmados')} ·{' '}
                {plural(c.INFERIDO, 'inferido', 'inferidos')} · {c.PENDENTE} a confirmar
              </p>
              {totalPassos === 0 && (
                <p className="cap3">
                  Ainda sem passos: ligue processos ao sistema para ver a validação.
                </p>
              )}
            </div>
          </section>

          <section className="rd-box sv-box">
            <h2>
              <Icone name="bandeira" className="i3" />
              Validações em aberto<b className="sy-n">{gaps.length}</b>
            </h2>
            {gapsVisiveis.length > 0 ? (
              <ul className="sy-ab sv-l">
                {gapsVisiveis.map(({ g, nome }, idx) => (
                  <li key={`${nome}-${idx}`}>
                    <i />
                    <span>
                      {g}
                      <small>{nome}</small>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="cap3">Nenhuma validação em aberto cadastrada.</p>
            )}
            {gaps.length > 4 && (
              <button
                type="button"
                className="btn3 sm"
                onClick={() => setVerTodasValidacoes((v) => !v)}
              >
                {verTodasValidacoes
                  ? 'Mostrar menos'
                  : `Ver todas as dos processos (${gaps.length})`}
              </button>
            )}
          </section>

          <section
            className={`rd-box${dk === 'grav' ? ' sy-destaque' : ''}`}
            ref={secaoGravacoes}
            tabIndex={-1}
            aria-label="Gravação relacionada"
          >
            <h2>
              <Icone name="video" className="i3" />
              Gravação relacionada<b className="sy-n">{sistema.totalGravacoes}</b>
            </h2>
            {sistema.gravacoes.length > 0 ? (
              <ul className="sy-gv">
                {sistema.gravacoes.map((r) => (
                  <li key={r.id}>
                    <span>
                      <b>{r.title}</b>
                      <small>
                        {r.source} · {formatarDataGravacao(r.date)}
                      </small>
                    </span>
                    <Link className="btn3 sm" to={`/gravacoes/${encodeURIComponent(r.id)}`}>
                      <Icone name="video" className="i3" />
                      Abrir gravação
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="cap3">Nenhuma gravação ligada a este sistema.</p>
            )}
          </section>

          <section className="rd-box">
            <h2>
              <Icone name="lista-marcadores" className="i3" />
              Procedimentos relacionados
            </h2>
            {procs.length > 0 ? (
              <>
                <ul className="sy-pr">
                  {procs.slice(0, 5).map((p) => (
                    <li key={p.id}>
                      <Link to={`/biblioteca/${p.id}`}>
                        <Icone name="arquivo" className="i3" />
                        <span>{p.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link className="lnk4" to="/biblioteca">
                  Ver todos os procedimentos ({procs.length})
                </Link>
              </>
            ) : (
              <p className="cap3">Nenhum procedimento para este sistema.</p>
            )}
          </section>
        </aside>
      </div>
    </section>
  );
}

export default Sistemas;
