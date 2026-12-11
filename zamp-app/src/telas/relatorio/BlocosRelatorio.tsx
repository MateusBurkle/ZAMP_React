/**
 * Blocos da folha do Relatório (1 a 7). Só apresentação: os números e textos vêm prontos de
 * utilitarios/relatorio-regras.ts. Cada bloco usa `data-bloco` para a impressão evitar quebrar
 * o bloco no meio quando ele cabe numa página.
 */

import { useState, type ReactNode } from 'react';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import { LINHAS_PENDENCIAS_NA_TELA } from '../../utilitarios/relatorio-regras.ts';
import type { Relatorio } from '../../tipos/relatorio.ts';

function Bloco({
  numero,
  titulo,
  nota,
  longo,
  children,
}: {
  numero: number;
  titulo: string;
  nota?: string;
  /** Bloco com tabela longa: na impressão pode continuar na página seguinte */
  longo?: boolean;
  children: ReactNode;
}) {
  const id = `rel-bloco-${numero}`;
  return (
    <section
      className="rel-bloco"
      aria-labelledby={id}
      data-bloco={numero}
      data-longo={longo || undefined}
    >
      <h4 id={id} className="rel-bloco__titulo">
        <span className="rel-bloco__numero" aria-hidden="true">
          {numero}
        </span>
        {titulo}
        {nota && <small>{nota}</small>}
      </h4>
      {children}
    </section>
  );
}

function Vazio({ children }: { children: ReactNode }) {
  return <p className="rel-vazio">{children}</p>;
}

function Subtitulo({ children }: { children: ReactNode }) {
  return <h5 className="rel-subtitulo">{children}</h5>;
}

const data = (iso?: string) => isoParaTexto(iso) || 'Sem data';

/* ---------- 1. Resumo executivo ---------- */

export function BlocoResumo({ r }: { r: Relatorio }) {
  return (
    <Bloco numero={1} titulo="Resumo executivo">
      <ul className="rel-cartoes">
        {r.resumo.cartoes.map((c) => (
          <li key={c.rotulo} className="rel-cartao">
            <span className="rel-cartao__rotulo">{c.rotulo}</span>
            <strong
              className={`rel-cartao__valor rel-cartao__valor--${c.tom}${c.texto ? ' rel-cartao__valor--texto' : ''}`}
            >
              {c.valor}
            </strong>
            <span className="rel-cartao__apoio">{c.apoio}</span>
          </li>
        ))}
      </ul>
      <Subtitulo>{r.resumo.tituloMarcas}</Subtitulo>
      <ul className="rel-barras">
        {r.resumo.marcas.map((m) => (
          <li key={m.marca} className="rel-barra">
            <span className="rel-barra__rotulo">{m.marca}</span>
            <span className="rel-barra__trilho" aria-hidden="true">
              <span className="rel-barra__preenchimento" style={{ width: `${m.percentual}%` }} />
            </span>
            <span className="rel-barra__valor">
              {m.quantidade} ({m.percentual}%)
            </span>
          </li>
        ))}
      </ul>
      <HorsePorSituacao horse={r.resumo.horse} />
    </Bloco>
  );
}

/** HORSE por situação (5.3e): informativo, situação atual; rótulo e valor legíveis sem a cor. */
function HorsePorSituacao({ horse }: { horse: Relatorio['resumo']['horse'] }) {
  const c = horse.contagens;
  const itens = c
    ? [
        { rotulo: 'Aguardando dados', valor: c.aguardando, tom: 'aguardando' },
        { rotulo: 'Pronta para envio', valor: c.pronta, tom: 'pronta' },
        { rotulo: 'Enviada', valor: c.enviada, tom: 'enviada' },
      ]
    : [];
  return (
    <section className="rel-horse" aria-labelledby="rel-horse-titulo" data-bloco="horse">
      <h5 id="rel-horse-titulo" className="rel-horse__titulo">
        HORSE por situação
      </h5>
      {c ? (
        <ul className="rel-horse__metricas">
          {itens.map((i) => (
            <li key={i.rotulo} className="rel-horse__metrica">
              <span className="rel-horse__rotulo">{i.rotulo}</span>
              <strong className={`rel-horse__valor rel-horse__valor--${i.tom}`}>{i.valor}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rel-horse__vazio">{horse.semHorse}</p>
      )}
    </section>
  );
}

/* ---------- 2. Situação por estado e marca ---------- */

export function BlocoEstadoMarca({ r, numero }: { r: Relatorio; numero: number }) {
  const t = r.estadoMarca;
  if (!t) return null;
  return (
    <Bloco numero={numero} titulo="Situação por estado e marca" nota="situação de hoje" longo>
      <table className="rel-tabela">
        <thead>
          <tr>
            <th scope="col">UF</th>
            {t.marcas.map((m) => (
              <th key={m} scope="col" className="rel-num">
                {m}
              </th>
            ))}
            <th scope="col" className="rel-num">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {t.linhas.map((l) => (
            <tr key={l.uf}>
              <th scope="row">{l.uf}</th>
              {l.porMarca.map((q, i) => (
                <td key={t.marcas[i]} className="rel-num">
                  {q}
                </td>
              ))}
              <td className="rel-num rel-forte">{l.total}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            {t.totaisPorMarca.map((q, i) => (
              <td key={t.marcas[i]} className="rel-num rel-forte">
                {q}
              </td>
            ))}
            <td className="rel-num rel-forte">{t.total}</td>
          </tr>
        </tfoot>
      </table>
    </Bloco>
  );
}

/* ---------- 3. Pendências e alertas ---------- */

export function BlocoPendencias({ r, numero }: { r: Relatorio; numero: number }) {
  const [todas, setTodas] = useState(false);
  const itens = r.pendencias;
  const total = itens.length;
  const sobra = total > LINHAS_PENDENCIAS_NA_TELA;
  return (
    <Bloco numero={numero} titulo="Pendências e alertas" nota="mais antigas primeiro" longo>
      {total === 0 ? (
        <Vazio>Nenhuma pendência ou alerta com prazo neste período.</Vazio>
      ) : (
        <>
          <table className="rel-tabela">
            <thead>
              <tr>
                <th scope="col">Loja</th>
                <th scope="col">Pendência</th>
                <th scope="col">Prazo</th>
                <th scope="col">Situação</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((p, i) => (
                <tr
                  // Na impressão todas as linhas aparecem (ver relatorio.css)
                  key={`${p.lojaRotulo}|${p.titulo}|${p.data ?? ''}|${i}`}
                  className={i >= LINHAS_PENDENCIAS_NA_TELA ? 'rel-linha-extra' : undefined}
                  hidden={i >= LINHAS_PENDENCIAS_NA_TELA && !todas}
                >
                  <td>{p.lojaRotulo}</td>
                  <td>{p.titulo}</td>
                  <td>{p.data ? isoParaTexto(p.data) : 'Sem prazo'}</td>
                  <td>
                    <span className={`rel-chip rel-chip--${p.nivel}`}>{p.situacao}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="rel-nota">
            <span className="rel-so-tela">
              {sobra && !todas
                ? `Mostrando ${LINHAS_PENDENCIAS_NA_TELA} de ${total} itens, das mais antigas para as mais recentes.`
                : `${total} ${total === 1 ? 'item' : 'itens'}, das mais antigas para as mais recentes.`}
              {sobra && (
                <button
                  type="button"
                  className="rel-link rel-so-tela"
                  aria-expanded={todas}
                  onClick={() => setTodas((v) => !v)}
                >
                  {todas ? 'Ver menos' : `Ver todas (${total})`}
                </button>
              )}
            </span>
            <span className="rel-so-impressao">
              {total} {total === 1 ? 'item' : 'itens'}, das mais antigas para as mais recentes.
            </span>
          </p>
        </>
      )}
    </Bloco>
  );
}

/* ---------- 4. Checklist e chamados ---------- */

export function BlocoChecklistChamados({ r, numero }: { r: Relatorio; numero: number }) {
  return (
    <Bloco numero={numero} titulo="Checklist e chamados">
      <div className="rel-colunas rel-colunas--checklist">
        <div>
          <Subtitulo>Checklist de abertura · % concluído por loja</Subtitulo>
          {r.checklist.length === 0 ? (
            <Vazio>Sem itens de checklist com data no período.</Vazio>
          ) : (
            <ul className="rel-barras rel-barras--checklist">
              {r.checklist.map((c) => (
                <li key={c.lojaRotulo} className="rel-barra">
                  <span className="rel-barra__rotulo">{c.lojaRotulo}</span>
                  <span className="rel-barra__trilho" aria-hidden="true">
                    <span
                      className={`rel-barra__preenchimento${c.percentual === 100 ? ' rel-barra__preenchimento--completo' : ''}`}
                      style={{ width: `${c.percentual}%` }}
                    />
                  </span>
                  <span className="rel-barra__valor">{c.percentual}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <Subtitulo>Chamados (RITM, SC, INC) · número e item</Subtitulo>
          {r.chamados.length === 0 ? (
            <Vazio>Nenhum chamado no período.</Vazio>
          ) : (
            <table className="rel-tabela">
              <thead>
                <tr>
                  <th scope="col">Número</th>
                  <th scope="col">Item</th>
                  <th scope="col">Data</th>
                </tr>
              </thead>
              <tbody>
                {r.chamados.map((c) => (
                  <tr key={`${c.numero}|${c.item}|${c.data}`}>
                    <td>{c.numero}</td>
                    <td>{c.item}</td>
                    <td>{data(c.data)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Bloco>
  );
}

/* ---------- 5. Agenda e fornecedores ---------- */

export function BlocoAgenda({ r, numero }: { r: Relatorio; numero: number }) {
  const { visitas, atrasos } = r.agenda;
  return (
    <Bloco numero={numero} titulo="Agenda e fornecedores">
      <div className="rel-colunas rel-colunas--agenda">
        <div>
          <Subtitulo>Próximas visitas</Subtitulo>
          {visitas.length === 0 ? (
            <Vazio>Nenhuma visita agendada no período.</Vazio>
          ) : (
            <table className="rel-tabela">
              <thead>
                <tr>
                  <th scope="col">Data</th>
                  <th scope="col">Loja</th>
                  <th scope="col">Fornecedor</th>
                </tr>
              </thead>
              <tbody>
                {visitas.map((v, i) => (
                  <tr key={`${v.data}|${v.lojaRotulo}|${v.fornecedor}|${i}`}>
                    <td>{data(v.data)}</td>
                    <td>{v.lojaRotulo}</td>
                    <td>{v.fornecedor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div>
          <Subtitulo>Atrasos por fornecedor</Subtitulo>
          {atrasos.length === 0 ? (
            <Vazio>Nenhum atraso no período.</Vazio>
          ) : (
            <table className="rel-tabela">
              <thead>
                <tr>
                  <th scope="col">Fornecedor</th>
                  <th scope="col" className="rel-num">
                    Atrasos
                  </th>
                </tr>
              </thead>
              <tbody>
                {atrasos.map((a) => (
                  <tr key={a.fornecedor}>
                    <td>{a.fornecedor}</td>
                    <td className="rel-num">{a.atrasos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Bloco>
  );
}

/* ---------- 6. Entrega da loja ---------- */

export function BlocoEntrega({ r, numero }: { r: Relatorio; numero: number }) {
  const e = r.entrega;
  const geral = r.escopo === 'geral';
  const situacoes = [
    { rotulo: 'Em andamento', valor: e.emAndamento, classe: 'andamento' },
    { rotulo: 'Pronta para validar', valor: e.pronta, classe: 'pronta' },
    { rotulo: 'Validada', valor: e.validada, classe: 'validada' },
  ];
  return (
    <Bloco numero={numero} titulo="Entrega da loja" nota="situação de hoje">
      <ul className="rel-situacoes">
        {situacoes.map((s) => (
          <li key={s.rotulo} className="rel-situacao">
            <span className={`rel-chip rel-chip--${s.classe}`}>{s.rotulo}</span>
            <strong>{s.valor}</strong>
          </li>
        ))}
      </ul>
      <div className="rel-colunas rel-colunas--entrega">
        <div>
          <Subtitulo>Evidências</Subtitulo>
          {e.evidencias === 0 ? (
            <Vazio>Sem evidências registradas no período.</Vazio>
          ) : (
            <p className="rel-destaque">
              <strong>
                {e.evidencias} {e.evidencias === 1 ? 'link' : 'links'}
              </strong>
              <span>
                {geral
                  ? `registrados em ${e.lojasComEvidencias} ${e.lojasComEvidencias === 1 ? 'loja' : 'lojas'} no período`
                  : 'registrados no período'}
              </span>
            </p>
          )}
        </div>
        <div>
          <Subtitulo>Validação por papel</Subtitulo>
          {e.validacoes.length === 0 ? (
            <Vazio>Sem validações no período.</Vazio>
          ) : (
            <table className="rel-tabela">
              <thead>
                <tr>
                  <th scope="col">Papel</th>
                  <th scope="col" className="rel-num">
                    Validações
                  </th>
                </tr>
              </thead>
              <tbody>
                {e.validacoes.map((v) => (
                  <tr key={v.papel}>
                    <td>{v.papel}</td>
                    <td className="rel-num">{v.validacoes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Bloco>
  );
}

/* ---------- 7. Inaugurações ---------- */

export function BlocoInauguracoes({ r, numero }: { r: Relatorio; numero: number }) {
  const { proximas, atrasadas } = r.inauguracoes;
  return (
    <Bloco numero={numero} titulo="Inaugurações">
      <div className="rel-colunas rel-colunas--inauguracoes">
        <div>
          <Subtitulo>Próximas</Subtitulo>
          {proximas.length === 0 ? (
            <Vazio>Nenhuma inauguração prevista no período.</Vazio>
          ) : (
            <table className="rel-tabela">
              <thead>
                <tr>
                  <th scope="col">Loja</th>
                  <th scope="col">Prevista</th>
                </tr>
              </thead>
              <tbody>
                {proximas.map((i) => (
                  <tr key={`${i.lojaRotulo}|${i.data}`}>
                    <td>{i.lojaRotulo}</td>
                    <td>{data(i.data)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div>
          <Subtitulo>Atrasadas</Subtitulo>
          {atrasadas.length === 0 ? (
            <Vazio>Nenhuma inauguração atrasada.</Vazio>
          ) : (
            <table className="rel-tabela">
              <thead>
                <tr>
                  <th scope="col">Loja</th>
                  <th scope="col">Prevista</th>
                  <th scope="col" className="rel-num">
                    Atraso
                  </th>
                </tr>
              </thead>
              <tbody>
                {atrasadas.map((i) => (
                  <tr key={`${i.lojaRotulo}|${i.data}`}>
                    <td>{i.lojaRotulo}</td>
                    <td>{data(i.data)}</td>
                    <td className="rel-num rel-atraso">
                      {i.diasAtraso} {i.diasAtraso === 1 ? 'dia' : 'dias'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Bloco>
  );
}
