/**
 * Tela: Dados e papéis
 * Rota: /dados (filtros na URL: ?dq=<busca>&fluxo=<fluxo>, como no protótipo)
 * Referência: referencia/telas/dados.js (tabDados4), somente leitura.
 *
 * Três seções: fluxo de dados (lista .fl4, com busca e filtro por fluxo), comparação Projeto ×
 * Desmobilização (.cmp4) e papéis vistos nas gravações (cartões .rl4), mais exportação em CSV.
 * Classes (.h4x, .jump4, .tb4, .se4, .sg4, .fl4, .cmp4, .rl4, .b3d, .call4...) vêm de css/style.css.
 * Divergência intencional: dados_campos.json não tem destino, então a lista não mostra o nó de
 * destino (o protótipo mostrava uma barra vazia).
 */

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { mostrarAviso } from '../../componentes/avisos.ts';
import Icone from '../../componentes/Icone.tsx';
import {
  FLUXOS,
  descricaoEvidencia,
  filtrarDadosCampos,
  iniciais,
  listarAspectos,
  listarDadosCampos,
  listarPapeis,
  montarCsv,
  rotuloEvidencia,
} from '../../servicos/dados-campos-servico.ts';
import type {
  AspectoSolicitacao,
  CampoDadoExibicao,
  NivelEvidencia,
  Papel,
} from '../../tipos/dados.ts';
import './dados.css';

type EstadoCarga = 'carregando' | 'sucesso' | 'erro';

// Contorno fino sem fundo, como no protótipo (utilitários de css/style.css).
const COR_EVIDENCIA: Record<NivelEvidencia, string> = {
  observado: 'border-success/40 text-success',
  'documento-tela': 'border-success/40 text-success',
  declarado: 'border-warning/50 text-warning',
  'inferencia-fonte': 'border-warning/50 text-warning',
  parcial: 'border-danger/40 text-danger',
  proposto: 'border-border text-muted-foreground',
  'a-validar': 'border-danger/40 text-danger',
};

function Evidencia({ nivel }: { nivel: NivelEvidencia }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${COR_EVIDENCIA[nivel] ?? 'border-border text-muted-foreground'}`}
      title={descricaoEvidencia(nivel)}
    >
      {rotuloEvidencia(nivel)}
    </span>
  );
}

const SECOES: ReadonlyArray<{ id: string; rotulo: string }> = [
  { id: 'dx-fluxo', rotulo: 'Fluxo de dados' },
  { id: 'dx-comp', rotulo: 'Projeto × Desmobilização' },
  { id: 'dx-pap', rotulo: 'Papéis' },
];

function dataLocal(): string {
  const d = new Date();
  const dois = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

function DadosPapeis() {
  const [params, setParams] = useSearchParams();
  const [estado, setEstado] = useState<EstadoCarga>('carregando');
  const [erro, setErro] = useState('');
  const [campos, setCampos] = useState<CampoDadoExibicao[]>([]);
  const [papeis, setPapeis] = useState<Papel[]>([]);
  const [aspectos, setAspectos] = useState<AspectoSolicitacao[]>([]);

  useEffect(() => {
    let ativo = true;
    Promise.all([listarDadosCampos(), listarPapeis(), listarAspectos()])
      .then(([c, p, a]) => {
        if (!ativo) return;
        setCampos(c);
        setPapeis(p);
        setAspectos(a);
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
      <section className="pg3 dp-pg">
        <p className="cap3" role="status">
          Carregando dados e papéis…
        </p>
      </section>
    );
  }

  if (estado === 'erro') {
    return (
      <section className="pg3 dp-pg">
        <p className="empty4" role="alert">
          Não foi possível carregar os dados e papéis. {erro}
        </p>
      </section>
    );
  }

  const termo = params.get('dq') ?? '';
  const fluxoParam = params.get('fluxo') ?? '';
  const fluxo = FLUXOS.some((f) => f.id === fluxoParam) ? fluxoParam : '';
  const lista = filtrarDadosCampos(campos, { termo, fluxo });

  const atualizar = (chave: 'dq' | 'fluxo', valor: string) => {
    const prox = new URLSearchParams(params);
    if (valor) prox.set(chave, valor);
    else prox.delete(chave);
    setParams(prox, { replace: true });
  };

  const chips: Array<{ id: string; rotulo: string }> = [
    { id: '', rotulo: 'Todos' },
    ...FLUXOS.map((f) => ({ id: f.id, rotulo: f.rotulo })),
  ];

  const irPara = (id: string) => {
    const secao = document.getElementById(id);
    const titulo = document.getElementById(`${id}-t`);
    if (!secao || !titulo) return;
    titulo.focus({ preventScroll: true });
    const reduzir =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    secao.scrollIntoView?.({ behavior: reduzir ? 'auto' : 'smooth', block: 'start' });
  };

  const exportar = () => {
    const nome = `caderno-dados-${dataLocal()}.csv`;
    const url = URL.createObjectURL(
      new Blob([montarCsv(campos)], { type: 'text/csv;charset=utf-8' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 500);
    mostrarAviso(`${campos.length} linhas exportadas (${nome})`, 'sucesso');
  };

  return (
    <section className="pg3 dp-pg">
      <header className="h4x" role="region" aria-label="Cabeçalho de Dados e papéis">
        <div>
          <div className="lbl3">Dados e papéis</div>
          <h1>Por onde a informação passa</h1>
          <p>
            De onde cada dado vem, para onde vai e quem mexe nele, como visto nas gravações. Nenhum
            dado real de loja foi guardado.
          </p>
        </div>
        <div className="h4x-r">
          <button type="button" className="btn3 sm" onClick={exportar}>
            <Icone name="baixar" />
            Exportar dados
          </button>
        </div>
      </header>

      <nav className="jump4" aria-label="Seções">
        {SECOES.map((sec, i) => (
          <button key={sec.id} type="button" onClick={() => irPara(sec.id)}>
            {sec.rotulo} <b>{[campos.length, aspectos.length, papeis.length][i]}</b>
          </button>
        ))}
      </nav>

      <section id="dx-fluxo" className="sec4" aria-labelledby="dx-fluxo-t">
        <h2 id="dx-fluxo-t" className="sr-only" tabIndex={-1}>
          Fluxo de dados
        </h2>
        <div className="tb4">
          <div className="se4">
            <Icone name="busca" />
            <input
              id="dq"
              type="search"
              placeholder="Campo, sistema, finalidade… (ex.: loja, PEP, SOMA)"
              value={termo}
              onChange={(e) => atualizar('dq', e.target.value)}
              aria-label="Pesquisar dados"
            />
          </div>
          <div className="sgw" role="group" aria-label="Filtrar por fluxo">
            {chips.map((c) => (
              <button
                key={c.id || 'todos'}
                type="button"
                className={`sg4 ${fluxo === c.id ? 'on' : ''}`}
                aria-pressed={fluxo === c.id}
                onClick={() => atualizar('fluxo', c.id)}
              >
                {c.rotulo}
              </button>
            ))}
          </div>
        </div>
        <p className="cap3" role="status">
          {lista.length} de {campos.length} dados
        </p>
        {lista.length > 0 ? (
          <ul className="fl4">
            {lista.map((c) => (
              <li key={`${c.data}|${c.flow}|${c.procedureId ?? ''}`}>
                <div className="fl-r">
                  <span className="nd">
                    <span className="sr-only">Origem: </span>
                    {c.source}
                  </span>
                  <span className="ar">
                    <em>
                      <span className="sr-only">Dado: </span>
                      {c.data}
                    </em>
                  </span>
                </div>
                <div className="fl-m">
                  <span>{c.purpose}</span>
                  <Evidencia nivel={c.evidence} />
                  <span className="b3d mute">{c.fluxoRotulo}</span>
                  {c.note && <span className="cap3">{c.note}</span>}
                  {c.procedureId && c.procedimentoNome && (
                    <Link className="lnk4" to={`/biblioteca/${encodeURIComponent(c.procedureId)}`}>
                      <Icone name="arrow" />
                      {c.procedimentoNome}
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty4">
            <b>Nenhum dado encontrado</b>
            <br />
            Tente outra palavra ou limpe o filtro.
          </div>
        )}
      </section>

      <section id="dx-comp" className="sec4" aria-labelledby="dx-comp-t">
        <h2 id="dx-comp-t" tabIndex={-1}>
          Projeto × Desmobilização no SOMA
        </h2>
        <p className="cap3">
          São formulários diferentes, com fontes e anexos diferentes. Onde a captura não alcançou um
          campo, a célula diz que não foi visto, em vez de afirmar que não existe.
        </p>
        {aspectos.length > 0 ? (
          <div className="cmp4" role="table" aria-label="Comparação Projeto e Desmobilização">
            <div className="cmp-h" role="row">
              <span role="columnheader">Aspecto</span>
              <span role="columnheader">
                <i className="sw4 a" aria-hidden="true" />
                Projeto
              </span>
              <span role="columnheader">
                <i className="sw4 b" aria-hidden="true" />
                Desmobilização de Loja
              </span>
            </div>
            {aspectos.map((t) => (
              <div className="cmp-r" role="row" key={t.aspect}>
                <b role="rowheader">
                  {t.aspect}
                  <Evidencia nivel={t.evidence} />
                </b>
                <span role="cell" data-l="Projeto">
                  <span className="sr-only">Projeto: </span>
                  {t.projeto}
                </span>
                <span role="cell" data-l="Desmobilização">
                  <span className="sr-only">Desmobilização de Loja: </span>
                  {t.desmobilizacao}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty4">Nenhuma comparação cadastrada.</p>
        )}
      </section>

      <section id="dx-pap" className="sec4" aria-labelledby="dx-pap-t">
        <h2 id="dx-pap-t" tabIndex={-1}>
          Papéis e responsabilidades
        </h2>
        <div className="call4">
          <b>Papéis vistos na gravação, não designação formal (VAL-04).</b> Nenhum nome de pessoa
          foi cadastrado; aprovações e SLAs ainda dependem de um RACI por processo.
        </div>
        {papeis.length > 0 ? (
          <ul className="rl4">
            {papeis.map((p) => (
              <li key={p.role}>
                <div className="rl-h">
                  <span className="av4" aria-hidden="true">
                    {iniciais(p.role)}
                  </span>
                  <b>{p.role}</b>
                  <Evidencia nivel={p.evidence} />
                </div>
                <p>{p.what}</p>
                <dl>
                  <div>
                    <dt>Indício</dt>
                    <dd>{p.clue}</dd>
                  </div>
                  <div>
                    <dt>Certeza</dt>
                    <dd>{p.certainty}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty4">Nenhum papel cadastrado.</p>
        )}
      </section>
    </section>
  );
}

export default DadosPapeis;
