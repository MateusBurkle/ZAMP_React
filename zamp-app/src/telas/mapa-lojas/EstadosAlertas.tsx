/**
 * Coluna "Estados com alertas": o mapa do Brasil colorido pela gravidade (vencido, vence em breve,
 * sem alerta) e a lista de estados, do mais grave ao menos grave e, em cada nível, da data mais
 * antiga. O contador do estado é o total de alertas, na cor do nível mais grave; estado sem alerta
 * não tem selo. Com filtro ativo só aparecem estados com aquele nível e o link "Ver os 27 estados"
 * some.
 */

import { useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { MapaBrasil } from '../../componentes/MapaBrasil.tsx';
import { nomeDoEstado, plural, siglasPorNome } from '../../componentes/mapa-brasil-contornos.ts';
import {
  ROTULO_NIVEL,
  type FiltroNivel,
  type GrupoEstado,
  type NivelAlerta,
} from '../../utilitarios/alertas-regras.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';

/** Quantas linhas aparecem antes do "Ver os 27 estados". */
const LINHAS_INICIAIS = 10;

interface EstadosAlertasProps {
  /** Estados com alerta (já filtrados pelo nível), na ordem de gravidade */
  estados: readonly GrupoEstado[];
  /** Lojas ativas ou em implantação por UF (para estados sem alerta) */
  lojasPorUf: Readonly<Record<string, number>>;
  ufAtual: string;
  nivel: FiltroNivel;
  /** Todos os alertas por UF (cor do mapa); sem filtro igual a `estados` */
  gravidadePorUf: Readonly<Record<string, NivelAlerta>>;
  totalPorUf: Readonly<Record<string, number>>;
  onEscolher: (uf: string) => void;
  /** Nenhum alerta em lugar nenhum (subtítulo próprio) */
  vazioGeral?: boolean;
}

function subtitulo(nivel: FiltroNivel, vazioGeral: boolean): string {
  if (vazioGeral) return 'Nenhum estado com ações vencidas ou a vencer';
  if (nivel === 'vencido') return 'Só com vencidos · data mais antiga primeiro';
  if (nivel === 'breve') return 'Só com vence em breve · data mais antiga primeiro';
  return 'Mais grave primeiro, depois a data mais antiga';
}

export function LegendaGravidade() {
  return (
    <p className="am-legenda">
      <span>
        <i className="am-legenda__ponto am-legenda__ponto--vencido" aria-hidden="true" />
        Vencido
      </span>
      <span>
        <i className="am-legenda__ponto am-legenda__ponto--breve" aria-hidden="true" />
        Vence em breve
      </span>
      <span>
        <i className="am-legenda__ponto am-legenda__ponto--sem" aria-hidden="true" />
        Sem alerta
      </span>
    </p>
  );
}

export function EstadosAlertas({
  estados,
  lojasPorUf,
  ufAtual,
  nivel,
  gravidadePorUf,
  totalPorUf,
  onEscolher,
  vazioGeral = false,
}: EstadosAlertasProps) {
  const [expandido, setExpandido] = useState(false);

  const comAlerta = new Set(estados.map((e) => e.uf));
  // Sem filtro: depois dos estados com alerta vêm os que têm lojas, em ordem alfabética.
  const semAlerta = nivel
    ? []
    : siglasPorNome().filter((uf) => !comAlerta.has(uf) && (lojasPorUf[uf] ?? 0) > 0);
  const base = [...estados.map((e) => e.uf), ...semAlerta];
  const todos = nivel ? base : [...base, ...siglasPorNome().filter((uf) => !base.includes(uf))];
  const visiveis = expandido ? todos : base.slice(0, LINHAS_INICIAIS);
  const grupos = new Map(estados.map((e) => [e.uf, e]));

  return (
    <section className="am-cartao am-cartao--estados" aria-labelledby="am-estados-titulo">
      <header className="am-cartao__cab">
        <span className="am-icone-caixa" aria-hidden="true">
          <Icone name="map-pin" tamanho={20} />
        </span>
        <div>
          <h2 id="am-estados-titulo" className="am-cartao__titulo">
            Estados com alertas
          </h2>
          <p className="am-cartao__sub">{subtitulo(nivel, vazioGeral)}</p>
        </div>
      </header>

      <div className="am-mapa">
        <MapaBrasil
          contagem={totalPorUf}
          gravidade={gravidadePorUf}
          rotulo="Estados coloridos pela gravidade dos alertas. Use Tab e Enter para escolher um estado."
          unidade={['alerta', 'alertas']}
          ufSelecionada={ufAtual === 'todos' ? '' : ufAtual}
          onEscolherUf={onEscolher}
          semLegenda
        />
        <LegendaGravidade />
      </div>

      {vazioGeral ? (
        <div className="am-tudo-em-dia">
          <span className="am-icone-sucesso" aria-hidden="true">
            <Icone name="check-circle" tamanho={20} />
          </span>
          <h3>Nenhum alerta. Tudo em dia.</h3>
          <p>Nenhuma ação vencida e nenhuma que vence em até 2 dias, em todos os estados.</p>
        </div>
      ) : (
        <>
          <ul className="am-estados" aria-label="Estados">
            {visiveis.map((uf) => {
              const g = grupos.get(uf);
              const lojas = lojasPorUf[uf] ?? 0;
              const nome = nomeDoEstado(uf);
              const selecionado = uf === ufAtual;
              return (
                <li key={uf}>
                  <button
                    type="button"
                    className="am-estado"
                    aria-pressed={selecionado}
                    aria-label={
                      g
                        ? `${nome}: ${plural(g.total, 'alerta', 'alertas')}, mais grave ${ROTULO_NIVEL[g.nivel].toLowerCase()}`
                        : `${nome}: sem alertas`
                    }
                    onClick={() => onEscolher(uf)}
                  >
                    <span className="am-estado__sigla" aria-hidden="true">
                      {uf}
                    </span>
                    <span className="am-estado__texto">
                      <b>{nome}</b>
                      <small>
                        {g
                          ? `${g.maisAntigo ? `Mais antigo ${isoParaTexto(g.maisAntigo)} · ` : ''}${plural(g.lojas.length, 'loja', 'lojas')}`
                          : lojas > 0
                            ? plural(lojas, 'loja', 'lojas')
                            : 'Sem lojas'}
                      </small>
                    </span>
                    {g && (
                      <span className={`am-contador am-contador--${g.nivel}`} aria-hidden="true">
                        {g.total}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {!nivel && todos.length > LINHAS_INICIAIS && (
            <button
              type="button"
              className="am-link"
              aria-expanded={expandido}
              onClick={() => setExpandido((v) => !v)}
            >
              {expandido ? 'Ver menos estados' : 'Ver os 27 estados'}
              <Icone name="arrow-right" tamanho={16} />
            </button>
          )}
        </>
      )}
    </section>
  );
}
