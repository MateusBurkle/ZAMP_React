/**
 * Cartão "Estados com alertas" (5.7b): lista de estados, do mais grave ao menos grave e, em cada
 * nível, da data mais antiga, com rolagem interna. O contador do estado é o total de alertas, na
 * cor do nível mais grave; estado sem alerta não tem selo. Com filtro ativo só aparecem estados
 * com aquele nível. Com `completa` (botão "Ver a lista dos 27 estados" ou KPI "Estados atendidos")
 * a lista traz os 27 estados. O mapa do Brasil fica no cartão ao lado (CartaoMapaEstados).
 */

import type { Ref } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { nomeDoEstado, plural, siglasPorNome } from '../../componentes/mapa-brasil-contornos.ts';
import {
  ROTULO_NIVEL,
  type FiltroNivel,
  type GrupoEstado,
} from '../../utilitarios/alertas-regras.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import { EsqueletoEstados } from './EsqueletoAlertas.tsx';

interface EstadosAlertasProps {
  /** Lista de estados (a tela leva o foco a ela ao abrir os 27 estados) */
  listaRef?: Ref<HTMLUListElement>;
  /** Estados com alerta (já filtrados pelo nível), na ordem de gravidade */
  estados: readonly GrupoEstado[];
  /** Lojas cadastradas por UF (para estados sem alerta) */
  lojasPorUf: Readonly<Record<string, number>>;
  ufAtual: string;
  nivel: FiltroNivel;
  onEscolher: (uf: string) => void;
  /** Lista dos 27 estados no lugar dos estados com alerta */
  completa?: boolean;
  /** Nenhum alerta em lugar nenhum (texto próprio, sem lista) */
  vazioGeral?: boolean;
  carregando?: boolean;
  /** Falha ao carregar os alertas: mensagem no lugar da lista */
  erro?: boolean;
}

function subtitulo(
  nivel: FiltroNivel,
  total: number,
  vazioGeral: boolean,
  carregando: boolean,
  completa: boolean,
): string {
  if (carregando) return 'Carregando alertas…';
  if (vazioGeral) return 'Nenhum estado com alerta';
  const n = plural(total, 'estado', 'estados');
  if (completa) return 'Os 27 estados · mais grave primeiro';
  if (nivel === 'vencido') return `${n} só com vencidos · data mais antiga primeiro`;
  if (nivel === 'breve') return `${n} só com vence em breve · data mais antiga primeiro`;
  return `${n} · mais grave primeiro, data mais antiga primeiro`;
}

export function EstadosAlertas({
  listaRef,
  estados,
  lojasPorUf,
  ufAtual,
  nivel,
  onEscolher,
  completa = false,
  vazioGeral = false,
  carregando = false,
  erro = false,
}: EstadosAlertasProps) {
  const comAlerta = new Set(estados.map((e) => e.uf));
  // Depois dos estados com alerta vêm os que têm lojas, em ordem alfabética.
  const semAlerta = nivel
    ? []
    : siglasPorNome().filter((uf) => !comAlerta.has(uf) && (lojasPorUf[uf] ?? 0) > 0);
  const base = [...estados.map((e) => e.uf), ...semAlerta];
  // Lista completa: os com alerta (mais grave primeiro) e depois os demais, por nome.
  const todos = [
    ...estados.map((e) => e.uf),
    ...siglasPorNome().filter((uf) => !comAlerta.has(uf)),
  ];
  const visiveis = completa ? todos : base;
  const grupos = new Map(estados.map((e) => [e.uf, e]));

  return (
    <section
      className="am-cartao am-cartao--estados"
      aria-labelledby="am-estados-titulo"
      aria-busy={carregando || undefined}
    >
      <div className="am-cartao__cab">
        <span className="am-icone-caixa" aria-hidden="true">
          <Icone name="map-pin" tamanho={20} />
        </span>
        <div>
          <h2 id="am-estados-titulo" className="am-cartao__titulo">
            Estados com alertas
          </h2>
          <p className="am-cartao__sub">
            {subtitulo(nivel, base.length, vazioGeral, carregando, completa)}
          </p>
        </div>
      </div>

      {carregando ? (
        <EsqueletoEstados />
      ) : erro ? (
        <p className="mapa-lojas__vazio" role="alert">
          Não foi possível carregar os alertas. Recarregue a página para tentar de novo.
        </p>
      ) : vazioGeral && !completa ? (
        <div className="am-tudo-em-dia">
          <span className="am-icone-sucesso" aria-hidden="true">
            <Icone name="check-circle" tamanho={20} />
          </span>
          <h3>Nenhum alerta pendente</h3>
          <p>As ações de todas as lojas estão em dia: nada venceu e nada vence em até 2 dias.</p>
        </div>
      ) : (
        <div className="am-rolagem">
          <ul ref={listaRef} className="am-estados" aria-label="Estados" tabIndex={-1}>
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
        </div>
      )}
    </section>
  );
}
