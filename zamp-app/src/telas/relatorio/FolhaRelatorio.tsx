/**
 * Folha do Relatório (padrão Faiston): é o que vai para o papel e o que aparece na tela, dentro
 * da área cinza. Cabeçalho com logo, filete em gradiente, Sumário executivo (bloco 1),
 * Desenvolvimento (blocos 2 a 7), Conclusões e rodapé institucional. Sempre branca, em qualquer tema.
 */

import logoFaiston from '../../assets/faiston_logo_horizontal.png';
import type { Relatorio } from '../../tipos/relatorio.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import { RODAPE_FAISTON } from '../../utilitarios/relatorio-regras.ts';
import {
  BlocoAgenda,
  BlocoChecklistChamados,
  BlocoEntrega,
  BlocoEstadoMarca,
  BlocoInauguracoes,
  BlocoPendencias,
  BlocoResumo,
} from './BlocosRelatorio.tsx';

function Secao({ titulo }: { titulo: string }) {
  return (
    <h3 className="rel-secao">
      <span>{titulo}</span>
    </h3>
  );
}

export function FolhaRelatorio({ r }: { r: Relatorio }) {
  // Sem o bloco "Situação por estado e marca" (escopo "Por loja"), a numeração segue sem buraco.
  let n = 1;
  const proximo = () => ++n;
  const nEstado = r.estadoMarca ? proximo() : 0;
  const nPendencias = proximo();
  const nChecklist = proximo();
  const nAgenda = proximo();
  const nEntrega = proximo();
  const nInauguracoes = proximo();
  return (
    <article className="rel-folha" aria-label="Folha do relatório">
      <div className="rel-folha__cabecalho">
        <img
          className="rel-folha__logo"
          src={logoFaiston}
          alt="Faiston"
          width={1116}
          height={292}
        />
        <div className="rel-folha__titulo">
          <h2 className="rel-folha__h1">Relatório de implantação de lojas</h2>
          <p>{r.subtitulo}</p>
        </div>
      </div>
      <div className="rel-filete" aria-hidden="true" />
      <dl className="rel-meta">
        <div>
          <dt>Gerado em</dt>
          <dd>{isoParaTexto(r.geradoEm)}</dd>
        </div>
        <div>
          <dt>Período</dt>
          <dd>
            {isoParaTexto(r.de)} a {isoParaTexto(r.ate)}
          </dd>
        </div>
        <div>
          <dt>Escopo</dt>
          <dd>{r.escopoTexto}</dd>
        </div>
      </dl>

      <Secao titulo="Sumário executivo" />
      <BlocoResumo r={r} />

      <Secao titulo="Desenvolvimento" />
      {r.estadoMarca && <BlocoEstadoMarca r={r} numero={nEstado} />}
      <BlocoPendencias r={r} numero={nPendencias} />
      <BlocoChecklistChamados r={r} numero={nChecklist} />
      <BlocoAgenda r={r} numero={nAgenda} />
      <BlocoEntrega r={r} numero={nEntrega} />
      <BlocoInauguracoes r={r} numero={nInauguracoes} />

      <section className="rel-conclusoes" data-bloco="conclusoes">
        <Secao titulo="Conclusões" />
        <ul>
          {r.conclusoes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>

      <div className="rel-folha__rodape">
        <div className="rel-filete rel-filete--rodape" aria-hidden="true" />
        <p>{RODAPE_FAISTON}</p>
      </div>
    </article>
  );
}

export default FolhaRelatorio;
