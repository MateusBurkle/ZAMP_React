/**
 * Cartão "Estados com alertas" (5.7c): só os estados que têm alerta (do filtro de agora), do mais
 * grave ao menos grave e, em cada nível, da data mais antiga, com rolagem interna. O contador do
 * estado é o total de alertas, na cor do nível mais grave. Com Vencidos ou Vence em breve ativo,
 * clicar num estado mostra só ele; clicar de novo volta a todos os estados com alertas do filtro
 * (a tela decide pelo `onEscolher`). O mapa do Brasil fica no cartão ao lado (CartaoMapaEstados).
 */

import type { Ref } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { nomeDoEstado, plural } from '../../componentes/mapa-brasil-contornos.ts';
import {
  ROTULO_NIVEL,
  type FiltroNivel,
  type GrupoEstado,
} from '../../utilitarios/alertas-regras.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import { EsqueletoEstados } from './EsqueletoAlertas.tsx';

interface EstadosAlertasProps {
  listaRef?: Ref<HTMLUListElement>;
  /** Estados com alerta (já filtrados pelo nível), na ordem de gravidade */
  estados: readonly GrupoEstado[];
  /** Estado escolhido ('' = nenhum) */
  ufAtual: string;
  nivel: FiltroNivel;
  onEscolher: (uf: string) => void;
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
  soUf: string,
): string {
  if (carregando) return 'Carregando alertas…';
  if (vazioGeral) return 'Nenhum estado com alerta';
  const n = plural(total, 'estado', 'estados');
  if (soUf) return `Só ${nomeDoEstado(soUf)} · clique nele de novo para ver os ${n}`;
  if (nivel === 'vencido') return `${n} com alertas vencidos · data mais antiga primeiro`;
  if (nivel === 'breve') return `${n} com alertas que vencem em breve · data mais próxima primeiro`;
  return `${n} · mais grave primeiro, data mais antiga primeiro`;
}

export function EstadosAlertas({
  listaRef,
  estados,
  ufAtual,
  nivel,
  onEscolher,
  vazioGeral = false,
  carregando = false,
  erro = false,
}: EstadosAlertasProps) {
  // Com filtro de nível e estado escolhido: só ele (o total de estados continua no subtítulo).
  const soUf = nivel && ufAtual ? ufAtual : '';
  const visiveis = soUf ? estados.filter((e) => e.uf === soUf) : estados;
  const rotuloData = nivel === 'breve' ? 'Primeiro a vencer' : 'Mais antigo';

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
            {subtitulo(nivel, estados.length, vazioGeral, carregando, soUf)}
          </p>
        </div>
      </div>

      {carregando ? (
        <EsqueletoEstados />
      ) : erro ? (
        <p className="mapa-lojas__vazio" role="alert">
          Não foi possível carregar os alertas. Recarregue a página para tentar de novo.
        </p>
      ) : vazioGeral ? (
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
            {visiveis.map((g) => {
              const uf = g.uf;
              const nome = nomeDoEstado(uf);
              return (
                <li key={uf}>
                  <button
                    type="button"
                    className="am-estado"
                    aria-pressed={uf === ufAtual}
                    aria-label={`${nome}: ${plural(g.total, 'alerta', 'alertas')}, mais grave ${ROTULO_NIVEL[g.nivel].toLowerCase()}`}
                    onClick={() => onEscolher(uf)}
                  >
                    <span className="am-estado__sigla" aria-hidden="true">
                      {uf}
                    </span>
                    <span className="am-estado__texto">
                      <b>{nome}</b>
                      <small>
                        {g.maisAntigo ? `${rotuloData} ${isoParaTexto(g.maisAntigo)} · ` : ''}
                        {plural(g.lojas.length, 'loja', 'lojas')}
                      </small>
                    </span>
                    <span className={`am-contador am-contador--${g.nivel}`} aria-hidden="true">
                      {g.total}
                    </span>
                  </button>
                </li>
              );
            })}
            {visiveis.length === 0 && (
              <li className="am-vazio-lista">
                Nenhum alerta {nivel === 'vencido' ? 'vencido' : 'que vence em breve'} em{' '}
                {soUf ? nomeDoEstado(soUf) : 'nenhum estado'}.
                {soUf && (
                  <>
                    {' '}
                    <button type="button" className="am-link" onClick={() => onEscolher(soUf)}>
                      Ver todos os estados
                    </button>
                  </>
                )}
              </li>
            )}
          </ul>
        </div>
      )}
    </section>
  );
}
