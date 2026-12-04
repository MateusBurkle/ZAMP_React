/**
 * Visão Minhas tarefas (dmMinhas do protótipo, telas_zamp/08-demandas/minhas-tarefas.html):
 * cartões de todos os quadros atribuídos ao usuário atual, em grupos Atrasados, Hoje,
 * Próximos 7 dias, Depois, Sem prazo e Concluídos (só os que têm cartões). Os filtros do
 * cabeçalho valem aqui. Dá para concluir/reabrir e abrir o cartão no modal.
 */

import { USUARIO_ATUAL, agruparMinhasTarefas } from '../../servicos/demandas-servico.ts';
import type { Demanda, FiltroDemandas, Lista, Quadro } from '../../tipos/demanda.ts';
import LinhaCartao from './LinhaCartao.tsx';
import { useFocoAposAlternar } from './usar-foco-apos-alternar.ts';

interface MinhasTarefasProps {
  /** Cartões de todos os quadros (não arquivados). */
  cartoes: readonly Demanda[];
  quadros: readonly Quadro[];
  listas: readonly Lista[];
  filtro: FiltroDemandas;
  /** Hoje (AAAA-MM-DD). */
  hoje: string;
  onAlternar: (cartao: Demanda) => Promise<boolean>;
  onAbrirCartao: (id: string) => void;
}

function MinhasTarefas({
  cartoes,
  quadros,
  listas,
  filtro,
  hoje,
  onAlternar,
  onAbrirCartao,
}: MinhasTarefasProps) {
  const alternar = useFocoAposAlternar(cartoes, onAlternar);
  const g = agruparMinhasTarefas(cartoes, filtro, hoje);
  const grupos: Array<[string, Demanda[], boolean]> = [
    ['Atrasados', g.atrasados, true],
    ['Hoje', g.hoje, false],
    ['Próximos 7 dias', g.proximos7Dias, false],
    ['Depois', g.depois, false],
    ['Sem prazo', g.semPrazo, false],
    ['Concluídos', g.concluidos, false],
  ];
  const visiveis = grupos.filter(([, itens]) => itens.length > 0);
  const filtrando = !!(filtro.texto?.trim() || filtro.etiqueta);

  return (
    <div className="dm-mine">
      <p className="cap3 dm-aviso">
        Cartões de todos os quadros atribuídos a <b>{USUARIO_ATUAL}</b>. No modo demonstração, use
        “Atribuir a mim” no cartão.
      </p>
      {visiveis.length === 0 && (
        <p className="empty4">Nada atribuído a você{filtrando ? ' neste filtro' : ''}.</p>
      )}
      {visiveis.map(([titulo, itens, atrasado]) => (
        <section key={titulo} className={`dm-grp ${atrasado ? 'late' : ''}`} aria-label={titulo}>
          <h2>
            {titulo} <b className="mono3">{itens.length}</b>
          </h2>
          <ul>
            {itens.map((c) => (
              <LinhaCartao
                key={c.id}
                cartao={c}
                quadros={quadros}
                listas={listas}
                hoje={hoje}
                onAlternar={alternar}
                onAbrir={onAbrirCartao}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default MinhasTarefas;
