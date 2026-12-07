/**
 * Tela: Gravação (detalhe)
 * Rota: /gravacoes/:id?t=<segundos>
 * Referência: referencia/telas/gravacoes.js e tabGravacoes4 (ramo com gravação selecionada),
 * chapterRuler, gvPlayer0, gvCap, hd4, Z, Fe, lt, bt e W (referencia/compartilhado.js).
 *
 * Só consulta: sem Editar, Excluir, Trocar link nem Cadastrar link (gvPode).
 * A transcrição (gvTrPainel, PainelTranscricao.tsx) fica logo abaixo do bloco de assistir.
 * Dados da gravação lidos só por src/servicos/gravacoes-servico.ts; nomes de procedimento e
 * sistema pelos serviços respectivos. Classes (.gd4, .gv-pl, .ru4-*, .ch4, .chips4, .bk4) vêm
 * de css/style.css, com cores por variáveis (tema escuro) e grade responsiva (max-width 1100px).
 */

import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import type { Gravacao } from '../../tipos/gravacao.ts';
import { formatarTempo, obterGravacao } from '../../servicos/gravacoes-servico.ts';
import { obterProcedimentoPorIdComTime } from '../../servicos/procedimentos-servico.ts';
import { obterNomeSistema } from '../../servicos/sistemas-servico.ts';
import Icone from '../../componentes/Icone.tsx';
import BlocoAssistir from './BlocoAssistir.tsx';
import PainelTranscricao from './PainelTranscricao.tsx';
import ReguaCapitulosClicavel from './ReguaCapitulosClicavel.tsx';
import { capituloAtual, formatarDataGravacao, lerPosicao } from './gravacoes-utilitarios.ts';
import './gravacoes.css';

type EstadoCarga = 'carregando' | 'sucesso' | 'erro';

interface Carga {
  id: string;
  estado: 'sucesso' | 'erro';
  gravacao?: Gravacao;
  erro?: string;
}

/** Nome do sistema (W do protótipo): 'outro' vira "Outro sistema"; desconhecido fica o id. */
function nomeSistema(id: string): string {
  return id === 'outro' ? 'Outro sistema' : obterNomeSistema(id);
}

function LinkVoltar() {
  return (
    <Link className="bk4" to="/gravacoes">
      <Icone name="back" className="i3" />
      Todas as gravações
    </Link>
  );
}

function DetalheGravacao() {
  const { id = '' } = useParams();
  const [parametros] = useSearchParams();
  // Resultado da carga guardado com o id: se o id da rota mudar, volta a "carregando"
  // sem precisar de setState síncrono no efeito.
  const [carga, setCarga] = useState<Carga | null>(null);

  useEffect(() => {
    let ativo = true;
    obterGravacao(id)
      .then((g) => {
        if (ativo) setCarga({ id, estado: 'sucesso', gravacao: g });
      })
      .catch((e: unknown) => {
        if (ativo)
          setCarga({ id, estado: 'erro', erro: e instanceof Error ? e.message : String(e) });
      });
    return () => {
      ativo = false;
    };
  }, [id]);

  const estado: EstadoCarga = carga?.id === id ? carga.estado : 'carregando';
  const gravacao = carga?.id === id ? carga.gravacao : undefined;
  const posicao = lerPosicao(parametros.get('t'));
  const capitulos = gravacao?.chapters ?? [];
  const atual = capituloAtual(capitulos, posicao);
  const idAtual = atual?.id;

  // Lista de capítulos: mantém o capítulo atual visível rolando só a própria lista (como o
  // render() do protótipo). Só age quando a lista tem rolagem própria (coluna lateral, acima
  // de 1100px); abaixo disso a lista não tem altura máxima e a janela nunca é rolada.
  const listaRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const ol = listaRef.current;
    if (!ol || !idAtual) return;
    const liOn = ol.querySelector<HTMLLIElement>('li.on');
    if (!liOn || ol.scrollHeight <= ol.clientHeight) return;
    // offsetTop é relativo ao offsetParent; a .ch4 é sticky (posicionada) na coluna lateral.
    const topo = liOn.offsetParent === ol ? liOn.offsetTop : liOn.offsetTop - ol.offsetTop;
    ol.scrollTop = topo - ol.clientHeight / 3;
  }, [idAtual]);

  if (estado === 'carregando') {
    return (
      <section className="pg3 pg-gravacoes pg-gravacao">
        <LinkVoltar />
        <p className="cap3" role="status">
          Carregando gravação…
        </p>
      </section>
    );
  }

  if (estado === 'erro') {
    return (
      <section className="pg3 pg-gravacoes pg-gravacao">
        <LinkVoltar />
        <p className="empty4" role="alert">
          Não foi possível carregar a gravação. {carga?.erro}
        </p>
      </section>
    );
  }

  if (!gravacao) {
    return (
      <section className="pg3 pg-gravacoes pg-gravacao">
        <LinkVoltar />
        <div className="empty4" role="alert">
          <p>Gravação não encontrada. Ela pode ter sido removida ou o endereço está incorreto.</p>
          <Link className="lnk4" to="/gravacoes">
            Ver todas as gravações
          </Link>
        </div>
      </section>
    );
  }

  const duracao = gravacao.durationSeconds
    ? formatarTempo(gravacao.durationSeconds)
    : 'duração não informada';

  return (
    <section className="pg3 pg-gravacoes pg-gravacao">
      <LinkVoltar />
      <header className="h4x" role="region" aria-label="Cabeçalho da gravação">
        <div>
          {/* Sobretítulo oculto pelo style.css (.h4x .lbl3), como no protótipo. */}
          <div className="lbl3">
            {gravacao.source} · {formatarDataGravacao(gravacao.date)} · {duracao}
          </div>
          <h1>{gravacao.title}</h1>
          {gravacao.description && <p>{gravacao.description}</p>}
        </div>
      </header>

      <div className="gd4">
        <div className="gd-main">
          <BlocoAssistir gravacao={gravacao} posicao={posicao} capitulo={atual} />

          {/* Transcrição (gvTrPainel): só aparece com transcript; o termo zera ao trocar de gravação. */}
          <PainelTranscricao key={gravacao.id} gravacao={gravacao} />

          <div className="ru4-wrap">
            <div className="ru4-h">
              <span className="lbl3">Capítulos ao longo da gravação</span>
              <span className="cap3">em azul: capítulos ligados a um procedimento</span>
            </div>
            <ReguaCapitulosClicavel gravacao={gravacao} idAtual={atual?.id} />
            <div className="ru4-ax" aria-hidden="true">
              <span>0:00</span>
              <span>{formatarTempo(gravacao.durationSeconds / 2)}</span>
              <span>{formatarTempo(gravacao.durationSeconds)}</span>
            </div>
          </div>

          {gravacao.provenance && <p className="cap3">{gravacao.provenance}</p>}
          {gravacao.systems.length > 0 && (
            <div className="chips4" role="group" aria-label="Sistemas da gravação">
              {gravacao.systems.map((s) => (
                <Link key={s} className="chip3" to={`/sistemas?sis=${encodeURIComponent(s)}`}>
                  {nomeSistema(s)}
                </Link>
              ))}
            </div>
          )}
        </div>

        <ol className="ch4" aria-label="Capítulos" ref={listaRef}>
          {capitulos.map((c) => {
            const ehAtual = atual?.id === c.id;
            const procedimento = c.procedureId
              ? obterProcedimentoPorIdComTime(c.procedureId)
              : undefined;
            return (
              <li
                key={c.id}
                className={ehAtual ? 'on' : undefined}
                aria-current={ehAtual ? 'true' : undefined}
              >
                <Link
                  className="ch-t mono3"
                  to={{ search: `?t=${c.startSeconds}` }}
                  aria-label={`Ir para ${formatarTempo(c.startSeconds)}: ${c.title}`}
                >
                  {formatarTempo(c.startSeconds)}
                </Link>
                <div>
                  <b>{c.title}</b>
                  {c.summary && <p>{c.summary}</p>}
                  {gravacao.url && (
                    <a
                      className="lnk4 gv-capa"
                      href={gravacao.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icone name="video" className="i3" />
                      Abrir o vídeo (vá até {formatarTempo(c.startSeconds)})
                    </a>
                  )}
                  {procedimento && (
                    <Link
                      className="lnk4"
                      to={`/biblioteca/${encodeURIComponent(procedimento.id)}`}
                    >
                      <Icone name="arrow" className="i3" />
                      {procedimento.name}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export default DetalheGravacao;
