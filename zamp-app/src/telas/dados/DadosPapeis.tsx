/**
 * Tela: Dados e papéis
 * Rota: /dados (filtros na URL: ?dq=<busca>&fluxo=<fluxo>, como no protótipo)
 * Referência: referencia/telas/dados.js (tabDados4), somente leitura.
 *
 * Duas seções: tabela de campos de dados (com busca e filtro por fluxo) e tabela de papéis
 * vistos nas gravações. Classes (.h4x, .tb4, .se4, .sg4, .imp-tw, .imp-t, .b3d, .call4...)
 * vêm de css/style.css.
 */

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import {
  FLUXOS,
  descricaoEvidencia,
  filtrarDadosCampos,
  listarDadosCampos,
  listarPapeis,
  rotuloEvidencia,
} from '../../servicos/dados-campos-servico.ts';
import type { CampoDadoExibicao, NivelEvidencia, Papel } from '../../tipos/dados.ts';
import './dados.css';

type EstadoCarga = 'carregando' | 'sucesso' | 'erro';

const COR_EVIDENCIA: Record<NivelEvidencia, string> = {
  observado: 'ok',
  'documento-tela': 'ok',
  declarado: 'warn',
  'inferencia-fonte': 'warn',
  parcial: 'bad',
  proposto: 'mute',
  'a-validar': 'bad',
};

function Evidencia({ nivel }: { nivel: NivelEvidencia }) {
  return (
    <span className={`b3d ${COR_EVIDENCIA[nivel] ?? 'mute'}`} title={descricaoEvidencia(nivel)}>
      {rotuloEvidencia(nivel)}
    </span>
  );
}

function DadosPapeis() {
  const [params, setParams] = useSearchParams();
  const [estado, setEstado] = useState<EstadoCarga>('carregando');
  const [erro, setErro] = useState('');
  const [campos, setCampos] = useState<CampoDadoExibicao[]>([]);
  const [papeis, setPapeis] = useState<Papel[]>([]);

  useEffect(() => {
    let ativo = true;
    Promise.all([listarDadosCampos(), listarPapeis()])
      .then(([c, p]) => {
        if (!ativo) return;
        setCampos(c);
        setPapeis(p);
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

  return (
    <section className="pg3 dp-pg">
      <header className="h4x" role="region" aria-label="Cabeçalho de Dados e papéis">
        <div>
          <div className="lbl3">Por onde a informação passa</div>
          <h1>Dados e papéis</h1>
          <p>
            De onde cada dado vem, para onde vai e quem mexe nele, como visto nas gravações. Nenhum
            dado real de loja foi guardado.
          </p>
        </div>
      </header>

      <section id="dx-campos" className="sec4" aria-labelledby="dx-campos-t">
        <h2 id="dx-campos-t">Campos de dados</h2>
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
          <div
            className="imp-tw dp-rolagem"
            role="region"
            aria-label="Tabela de campos de dados, role para ver todas as colunas"
            tabIndex={0}
          >
            <table className="imp-t dp-tabela">
              <caption className="sr-only">Campos de dados, origem, finalidade e evidência</caption>
              <thead>
                <tr>
                  <th scope="col">Dado</th>
                  <th scope="col">Origem</th>
                  <th scope="col">Finalidade</th>
                  <th scope="col">Fluxo</th>
                  <th scope="col">Evidência</th>
                  <th scope="col">Procedimento</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((c) => (
                  <tr key={`${c.data}|${c.flow}|${c.procedureId ?? ''}`}>
                    <th scope="row">
                      {c.data}
                      {c.note && <span className="cap3 dp-nota">{c.note}</span>}
                    </th>
                    <td>{c.source}</td>
                    <td>{c.purpose}</td>
                    <td>
                      <span className="b3d mute">{c.fluxoRotulo}</span>
                    </td>
                    <td>
                      <Evidencia nivel={c.evidence} />
                    </td>
                    <td>
                      {c.procedureId && c.procedimentoNome ? (
                        <Link
                          className="lnk4"
                          to={`/biblioteca/${encodeURIComponent(c.procedureId)}`}
                        >
                          <Icone name="arrow" />
                          {c.procedimentoNome}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty4" role="status">
            Nenhum dado encontrado. Tente outra palavra ou limpe o filtro.
          </p>
        )}
      </section>

      <section id="dx-papeis" className="sec4" aria-labelledby="dx-papeis-t">
        <h2 id="dx-papeis-t">Papéis e responsabilidades</h2>
        <div className="call4">
          <b>Papéis vistos na gravação, não designação formal (VAL-04).</b> Nenhum nome de pessoa
          foi cadastrado; aprovações e SLAs ainda dependem de um RACI por processo.
        </div>
        {papeis.length > 0 ? (
          <div
            className="imp-tw dp-rolagem"
            style={{ marginTop: 14 }}
            role="region"
            aria-label="Tabela de papéis, role para ver todas as colunas"
            tabIndex={0}
          >
            <table className="imp-t dp-tabela dp-papeis">
              <caption className="sr-only">Papéis, indícios e grau de certeza</caption>
              <thead>
                <tr>
                  <th scope="col">Papel</th>
                  <th scope="col">O que faz</th>
                  <th scope="col">Indício</th>
                  <th scope="col">Certeza</th>
                  <th scope="col">Evidência</th>
                </tr>
              </thead>
              <tbody>
                {papeis.map((p) => (
                  <tr key={p.role}>
                    <th scope="row">{p.role}</th>
                    <td>{p.what}</td>
                    <td>{p.clue}</td>
                    <td>{p.certainty}</td>
                    <td>
                      <Evidencia nivel={p.evidence} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty4" role="status">
            Nenhum papel cadastrado.
          </p>
        )}
      </section>
    </section>
  );
}

export default DadosPapeis;
