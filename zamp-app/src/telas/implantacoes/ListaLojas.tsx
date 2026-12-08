/**
 * Lista de implantações (largura total).
 *
 * - Filtros em uma linha: busca, Cliente, Marca, Etapa, Risco, Situação e "Agrupar por marca".
 * - Desktop: tabela sem rolagem horizontal (Loja, Cidade/UF, Etapa, Inauguração, Risco,
 *   Montadora, Pend., Editar). Celular: cartões, busca e botão "Filtros" que abre os selects.
 * - A linha inteira abre as pendências da loja (seleciona, rola e foca o painel).
 * - Selos de etapa e risco filtram a lista; os filtros de estado e de indicador aparecem
 *   como chips removíveis.
 * - Mostra 8 linhas (5 cartões no celular) e permite ver todas.
 */

import { useId, useMemo, useState, type Ref } from 'react';
import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { nomeDoEstado } from '../../componentes/mapa-brasil-contornos.ts';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';
import { ETAPAS_IMPLANTACAO, RISCOS_IMPLANTACAO } from '../../tipos/loja.ts';
import {
  FILTROS_INICIAIS,
  OPCOES_SITUACAO,
  ROTULOS_EXTRA,
  aplicarTodosFiltros,
  agruparPorMarca,
  contarFiltrosAtivos,
  extrairValoresUnicos,
  formatarData,
  hojeISOLocal,
  ini,
  pluralizar,
  rdCor,
  rotuloSituacao,
  type FiltrosImplantacoes,
} from './implantacoes-utilitarios.ts';
import { useCelular } from './useCelular.ts';
import './lista-lojas.css';

interface ListaLojasProps {
  lojas: Loja[];
  pendencias: PendenciaImplantacao[];
  filtros: FiltrosImplantacoes;
  onFiltrosChange: (filtros: FiltrosImplantacoes) => void;
  lojaSelecionada?: string | null;
  /** Abre o painel de pendências da loja (seleciona, rola e foca o painel). */
  onAbrirPendencias: (lojaId: string) => void;
  /** Ref do título, para a tela levar o foco até a lista (ex.: clique no mapa). */
  tituloRef?: Ref<HTMLHeadingElement>;
}

const LIMITE_DESKTOP = 8;
const LIMITE_CELULAR = 5;

const rotuloEtapa = (etapa?: string) => ETAPAS_IMPLANTACAO.find((e) => e[0] === etapa)?.[1] ?? '';
const rotuloRisco = (risco?: string) => RISCOS_IMPLANTACAO.find((r) => r[0] === risco)?.[1] ?? '';

export function ListaLojas({
  lojas,
  pendencias,
  filtros,
  onFiltrosChange,
  lojaSelecionada,
  onAbrirPendencias,
  tituloRef,
}: ListaLojasProps) {
  const idBase = useId();
  const celular = useCelular();
  const [expandida, setExpandida] = useState(false);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  const lojasComEtapa = useMemo(() => lojas.filter((l) => l.etapa), [lojas]);
  const lojasFiltradas = useMemo(
    () => aplicarTodosFiltros(lojasComEtapa, filtros, { pendencias }),
    [lojasComEtapa, filtros, pendencias],
  );

  const pendentes = useMemo(() => {
    const mapa = new Map<string, number>();
    pendencias.forEach((p) => {
      if (!p.concluida) mapa.set(p.loja_id, (mapa.get(p.loja_id) ?? 0) + 1);
    });
    return mapa;
  }, [pendencias]);

  const clientes = useMemo(() => extrairValoresUnicos(lojasComEtapa, 'cliente'), [lojasComEtapa]);
  const marcas = useMemo(() => extrairValoresUnicos(lojasComEtapa, 'marca'), [lojasComEtapa]);

  const limite = celular ? LIMITE_CELULAR : LIMITE_DESKTOP;
  const total = lojasFiltradas.length;
  const limitada = !expandida && total > limite;
  const mostradas = limitada ? lojasFiltradas.slice(0, limite) : lojasFiltradas;
  const restantes = total - mostradas.length;

  const hoje = hojeISOLocal();
  const atrasada = (l: Loja) =>
    !!l.inauguracao && l.inauguracao < hoje && l.etapa !== 'pos_inauguracao';

  const mudar = (parcial: Partial<FiltrosImplantacoes>) => {
    setExpandida(false);
    onFiltrosChange({ ...filtros, ...parcial });
  };
  const alternarCampo = (campo: 'etapa' | 'risco', valor: string) =>
    mudar({ [campo]: filtros[campo] === valor ? '' : valor });

  const titulo = (
    <div className="impl-cartao__cab">
      <span className="impl-icone-caixa impl-tom--primaria" aria-hidden="true">
        <Icone name="list" tamanho={20} />
      </span>
      <div className="impl-cartao__titulos">
        <h2 ref={tituloRef} tabIndex={-1} className="impl-h2">
          Lista de implantações
        </h2>
        <p className="impl-sub">Toque numa linha para abrir as pendências da loja</p>
      </div>
      {lojasComEtapa.length > 0 && (
        <span className="impl-selo impl-selo--primaria">
          {total} {pluralizar(total, 'loja', 'lojas')}
        </span>
      )}
    </div>
  );

  if (lojasComEtapa.length === 0) {
    return (
      <section className="impl-cartao lista-lojas">
        {titulo}
        <p className="impl-vazio">Nenhuma loja em implantação.</p>
      </section>
    );
  }

  const nFiltros = contarFiltrosAtivos(filtros);
  const filtrosEmUso = !!(filtros.uf || filtros.extra);

  const seloEtapa = (l: Loja) =>
    l.etapa ? (
      <button
        type="button"
        className={`impl-selo-etapa impl-selo-etapa--${l.etapa}`}
        aria-pressed={filtros.etapa === l.etapa}
        aria-label={`Filtrar por etapa: ${rotuloEtapa(l.etapa)}`}
        onClick={(e) => {
          e.stopPropagation();
          alternarCampo('etapa', l.etapa as string);
        }}
      >
        <i aria-hidden="true" />
        {rotuloEtapa(l.etapa)}
      </button>
    ) : (
      '—'
    );

  const seloRisco = (l: Loja) =>
    l.risco ? (
      <button
        type="button"
        className={`impl-selo-risco impl-selo-risco--${l.risco}`}
        aria-pressed={filtros.risco === l.risco}
        aria-label={`Filtrar por risco: ${rotuloRisco(l.risco)}`}
        onClick={(e) => {
          e.stopPropagation();
          alternarCampo('risco', l.risco as string);
        }}
      >
        <i aria-hidden="true" />
        {rotuloRisco(l.risco)}
      </button>
    ) : (
      '—'
    );

  const dataInauguracao = (l: Loja) =>
    l.inauguracao ? (
      <span className={`lista-lojas__data${atrasada(l) ? ' lista-lojas__data--atrasada' : ''}`}>
        <Icone name="calendar" tamanho={16} />
        {formatarData(l.inauguracao)}
      </span>
    ) : (
      '—'
    );

  const contador = (l: Loja) => {
    const n = pendentes.get(l.id) ?? 0;
    return (
      <button
        type="button"
        className="lista-lojas__pend"
        aria-label={`${n} ${pluralizar(n, 'pendência aberta', 'pendências abertas')} de ${l.nome}: abrir pendências`}
        onClick={(e) => {
          e.stopPropagation();
          onAbrirPendencias(l.id);
        }}
      >
        {n}
        <span className="lista-lojas__pend-sufixo" aria-hidden="true">
          {' '}
          pend.
        </span>
      </button>
    );
  };

  const botaoLapis = (l: Loja) => (
    <button
      type="button"
      className="impl-botao-icone impl-botao-icone--pequeno"
      onClick={(e) => {
        e.stopPropagation();
        onAbrirPendencias(l.id);
      }}
      aria-label={`Editar pendências de ${l.nome}`}
      title="Editar pendências"
    >
      <Icone name="pencil" tamanho={18} />
    </button>
  );

  const linkFicha = (l: Loja) => (
    <Link
      to={`/lojas/${encodeURIComponent(l.id)}`}
      state={{ origem: 'implantacoes' }}
      className="impl-botao-icone impl-botao-icone--pequeno"
      onClick={(e) => e.stopPropagation()}
      aria-label={`Abrir ficha de ${l.nome}`}
      title="Abrir ficha"
    >
      <Icone name="arrow" tamanho={18} />
    </Link>
  );

  const celulaLoja = (l: Loja) => (
    <button
      type="button"
      className="lista-lojas__loja"
      aria-pressed={lojaSelecionada === l.id}
      aria-label={`Selecionar ${l.nome}`}
      onClick={() => onAbrirPendencias(l.id)}
    >
      <span className={`impl-marca sc${rdCor(l.marca || '')}`} aria-hidden="true">
        {ini(l.marca || '') || '—'}
      </span>
      <span className="lista-lojas__loja-texto">
        <span className="lista-lojas__nome">
          <b>{l.nome}</b>
          {l.escalada && <span className="impl-selo impl-selo--perigo">Escalada</span>}
        </span>
        <small title={[l.cliente, l.marca].filter(Boolean).join(' · ') || undefined}>
          {[l.cliente, l.marca].filter(Boolean).join(' · ') || '—'}
          <span className="lista-lojas__cidade-inline">
            {' · '}
            {[l.cidade, l.uf].filter(Boolean).join('/')}
          </span>
        </small>
      </span>
    </button>
  );

  const linha = (l: Loja) => (
    <tr
      key={l.id}
      className={lojaSelecionada === l.id ? 'lista-lojas__linha ativo' : 'lista-lojas__linha'}
      onClick={() => onAbrirPendencias(l.id)}
    >
      <td className="lista-lojas__col-loja">{celulaLoja(l)}</td>
      <td className="lista-lojas__col-cidade">{[l.cidade, l.uf].filter(Boolean).join('/')}</td>
      <td>{seloEtapa(l)}</td>
      <td>{dataInauguracao(l)}</td>
      <td>{seloRisco(l)}</td>
      <td className="lista-lojas__col-montadora">{l.montadora || '—'}</td>
      <td className="lista-lojas__col-pend">{contador(l)}</td>
      <td className="lista-lojas__col-editar">
        {linkFicha(l)}
        {botaoLapis(l)}
      </td>
    </tr>
  );

  const grupos = filtros.agrupamento ? agruparPorMarca(mostradas) : null;

  const campoSelect = (
    chave: 'cliente' | 'marca' | 'etapa' | 'risco' | 'situacao',
    rotulo: string,
    opcoes: ReadonlyArray<readonly [string, string]>,
    todos: string,
  ) => (
    <div className="lista-lojas__campo">
      <label className="somente-leitor" htmlFor={`${idBase}-${chave}`}>
        {rotulo}
      </label>
      <select
        id={`${idBase}-${chave}`}
        className="impl-campo"
        value={filtros[chave]}
        onChange={(e) => mudar({ [chave]: e.target.value })}
      >
        {chave !== 'situacao' && <option value="">{todos}</option>}
        {opcoes.map(([v, r]) => (
          <option key={v} value={v}>
            {r}
          </option>
        ))}
      </select>
    </div>
  );

  const selects = (
    <>
      {campoSelect(
        'cliente',
        'Cliente',
        clientes.map((c) => [c, c] as const),
        'Cliente',
      )}
      {campoSelect(
        'marca',
        'Marca',
        marcas.map((m) => [m, m] as const),
        'Marca',
      )}
      {campoSelect('etapa', 'Etapa', ETAPAS_IMPLANTACAO, 'Etapa')}
      {campoSelect('risco', 'Risco', RISCOS_IMPLANTACAO, 'Risco')}
      {campoSelect('situacao', 'Situação', OPCOES_SITUACAO, '')}
      <button
        type="button"
        role="switch"
        aria-checked={!!filtros.agrupamento}
        className="impl-alternador"
        onClick={() => mudar({ agrupamento: !filtros.agrupamento })}
      >
        <span className="impl-alternador__trilho" aria-hidden="true">
          <span className="impl-alternador__bola" />
        </span>
        Agrupar por marca
      </button>
    </>
  );

  return (
    <section className="impl-cartao lista-lojas">
      {titulo}

      <div className="lista-lojas__filtros" role="search" aria-label="Filtrar implantações">
        <div className="lista-lojas__busca">
          <label className="somente-leitor" htmlFor={`${idBase}-busca`}>
            Buscar implantação
          </label>
          <Icone name="search" tamanho={18} />
          <input
            id={`${idBase}-busca`}
            type="search"
            className="impl-campo"
            placeholder="Buscar implantação…"
            value={filtros.busca}
            onChange={(e) => mudar({ busca: e.target.value })}
          />
        </div>
        {celular ? (
          <button
            type="button"
            className="impl-botao-sec lista-lojas__botao-filtros"
            aria-expanded={filtrosAbertos}
            aria-controls={`${idBase}-painel`}
            onClick={() => setFiltrosAbertos((v) => !v)}
          >
            <Icone name="filter" tamanho={18} />
            Filtros
            {nFiltros > 0 && <span className="impl-contador">{nFiltros}</span>}
          </button>
        ) : (
          selects
        )}
      </div>
      {celular && filtrosAbertos && (
        <div id={`${idBase}-painel`} className="lista-lojas__painel-filtros">
          {selects}
        </div>
      )}

      {filtrosEmUso && (
        <div className="lista-lojas__chips" role="group" aria-label="Filtros em uso">
          {filtros.uf && (
            <button
              type="button"
              className="impl-chip"
              onClick={() => mudar({ uf: '' })}
              aria-label={`Remover o filtro do estado ${nomeDoEstado(filtros.uf)}`}
            >
              Estado: {filtros.uf}
              <Icone name="x" tamanho={16} />
            </button>
          )}
          {filtros.extra && (
            <button
              type="button"
              className="impl-chip"
              onClick={() => mudar({ extra: '', situacao: '' })}
              aria-label={`Remover o filtro: ${ROTULOS_EXTRA[filtros.extra]}`}
            >
              {ROTULOS_EXTRA[filtros.extra]}
              <Icone name="x" tamanho={16} />
            </button>
          )}
          <button
            type="button"
            className="impl-link"
            onClick={() => {
              setExpandida(false);
              onFiltrosChange({ ...FILTROS_INICIAIS, agrupamento: filtros.agrupamento });
            }}
          >
            Limpar filtros
          </button>
        </div>
      )}

      {total === 0 ? (
        <p className="impl-vazio">Nenhuma implantação neste filtro.</p>
      ) : celular ? (
        <ul className="lista-lojas__cartoes">
          {mostradas.map((l) => (
            <li
              key={l.id}
              className={`lista-lojas__cartao${lojaSelecionada === l.id ? ' ativo' : ''}`}
              onClick={() => onAbrirPendencias(l.id)}
            >
              <div className="lista-lojas__cartao-topo">
                {celulaLoja(l)}
                {linkFicha(l)}
                {botaoLapis(l)}
              </div>
              <div className="lista-lojas__cartao-meta">
                <span className="lista-lojas__cartao-local">
                  {[l.cidade, l.uf].filter(Boolean).join('/')}
                </span>
                {seloEtapa(l)}
                {seloRisco(l)}
              </div>
              <div className="lista-lojas__cartao-rodape">
                {dataInauguracao(l)}
                {contador(l)}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="lista-lojas__wrapper">
          <table className="lista-lojas__tabela">
            <thead>
              <tr>
                <th scope="col">Loja</th>
                <th scope="col" className="lista-lojas__col-cidade">
                  Cidade/UF
                </th>
                <th scope="col">Etapa</th>
                <th scope="col">Inauguração</th>
                <th scope="col">Risco</th>
                <th scope="col" className="lista-lojas__col-montadora">
                  Montadora
                </th>
                <th scope="col">Pend.</th>
                <th scope="col">
                  <span className="somente-leitor">Editar</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {grupos
                ? Array.from(grupos.entries()).flatMap(([marca, lojasGrupo]) => [
                    <tr key={`marca-${marca}`} className="lista-lojas__agrupador">
                      <td colSpan={8}>
                        <strong>{marca}</strong>
                        <span className="lista-lojas__contagem-grupo">
                          · {lojasGrupo.length} {pluralizar(lojasGrupo.length, 'loja', 'lojas')}
                        </span>
                      </td>
                    </tr>,
                    ...lojasGrupo.map(linha),
                  ])
                : mostradas.map(linha)}
            </tbody>
          </table>
        </div>
      )}

      {total > 0 && (
        <div className="lista-lojas__rodape">
          <p>
            Mostrando {mostradas.length} de {total} {pluralizar(total, 'loja', 'lojas')} · situação:{' '}
            {rotuloSituacao(filtros.situacao).toLowerCase()}
          </p>
          {(limitada || expandida) && total > limite && (
            <button
              type="button"
              className="impl-link"
              onClick={() => setExpandida((v) => !v)}
              aria-expanded={expandida}
            >
              {expandida ? 'Ver menos' : celular ? `Ver mais ${restantes} lojas` : 'Ver todas'}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
