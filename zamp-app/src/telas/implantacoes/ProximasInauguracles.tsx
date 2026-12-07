/**
 * Componente ProximasInauguracles: inaugurações futuras, da data mais próxima de hoje
 * para a mais distante (passadas ficam ocultas).
 *
 * Funcionalidade:
 * - Filtros combinados Ano, Mês e Dia (Dia só habilita depois do mês; mudar ano reinicia
 *   mês e dia; mudar mês reinicia o dia). "Limpar filtros" volta ao padrão.
 * - Exibe logo da marca, nome, cidade/UF, data (DD/MM/AAAA) e ícone de risco
 * - Clique em uma loja a seleciona
 * - Resultado anunciado por role="status"; vazio mostra mensagem clara
 * - "hoje" injetável pela prop obterHoje (testes)
 */

import { useId, useMemo, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Loja } from '../../tipos/loja.ts';
import {
  FILTRO_INAUGURACAO_VAZIO,
  filtrarInauguracoes,
  formatarData,
  hojeISOLocal,
  ini,
  inauguracoesFuturas,
  opcoesInauguracao,
  type FiltroInauguracao,
} from './implantacoes-utilitarios.ts';
import './proximas-inauguracles.css';

interface ProximasInauguraclesProps {
  lojas: Loja[];
  onSelecionar?: (lojaId: string) => void;
  /** Retorna a data de hoje em AAAA-MM-DD (injetável para testes) */
  obterHoje?: () => string;
}

const NOMES_MES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const CORES_RISCO = {
  baixo: '#10b981',
  medio: '#f59e0b',
  alto: '#ef4444',
};

export function ProximasInauguracles({
  lojas,
  onSelecionar,
  obterHoje = hojeISOLocal,
}: ProximasInauguraclesProps) {
  const idBase = useId();
  const [filtro, setFiltro] = useState<FiltroInauguracao>(FILTRO_INAUGURACAO_VAZIO);

  // Todas as futuras, da mais próxima para a mais distante
  const futuras = useMemo(() => {
    const emImplantacao = lojas.filter((l) => l.etapa);
    return inauguracoesFuturas(emImplantacao, obterHoje());
  }, [lojas, obterHoje]);

  const exibidas = useMemo(() => filtrarInauguracoes(futuras, filtro), [futuras, filtro]);
  const anos = useMemo(() => opcoesInauguracao(futuras, 'ano', filtro), [futuras, filtro]);
  const meses = useMemo(() => opcoesInauguracao(futuras, 'mes', filtro), [futuras, filtro]);
  const dias = useMemo(() => opcoesInauguracao(futuras, 'dia', filtro), [futuras, filtro]);

  const filtrando = !!(filtro.ano || filtro.mes || filtro.dia);
  const total = exibidas.length;
  const contagem = `${total} ${total === 1 ? 'inauguração' : 'inaugurações'}`;

  const titulo = (
    <h2>
      <Icone name="calendar" /> Próximas inaugurações{' '}
    </h2>
  );

  if (futuras.length === 0) {
    return (
      <section className="proximas-inauguracles">
        {titulo}
        <p className="proximas-inauguracles__vazio" role="status">
          Nenhuma inauguração futura com data cadastrada.
        </p>
      </section>
    );
  }

  return (
    <section className="proximas-inauguracles">
      {titulo}

      <div
        className="proximas-inauguracles__filtros"
        role="group"
        aria-label="Filtrar inaugurações por data"
      >
        <label className="proximas-inauguracles__campo" htmlFor={`${idBase}-ano`}>
          Ano
          <select
            id={`${idBase}-ano`}
            className="sel4"
            value={filtro.ano}
            onChange={(e) => setFiltro({ ano: e.target.value, mes: '', dia: '' })}
          >
            <option value="">Todos</option>
            {anos.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>

        <label className="proximas-inauguracles__campo" htmlFor={`${idBase}-mes`}>
          Mês
          <select
            id={`${idBase}-mes`}
            className="sel4"
            value={filtro.mes}
            onChange={(e) => setFiltro({ ...filtro, mes: e.target.value, dia: '' })}
          >
            <option value="">Todos</option>
            {meses.map((m) => (
              <option key={m} value={m}>
                {NOMES_MES[Number(m) - 1] ?? m}
              </option>
            ))}
          </select>
        </label>

        <label className="proximas-inauguracles__campo" htmlFor={`${idBase}-dia`}>
          Dia
          <select
            id={`${idBase}-dia`}
            className="sel4"
            value={filtro.dia}
            disabled={!filtro.mes}
            onChange={(e) => setFiltro({ ...filtro, dia: e.target.value })}
          >
            <option value="">{filtro.mes ? 'Todos' : 'Escolha o mês'}</option>
            {dias.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="btn3 proximas-inauguracles__limpar"
          onClick={() => setFiltro(FILTRO_INAUGURACAO_VAZIO)}
          disabled={!filtrando}
        >
          Limpar filtros
        </button>
      </div>

      <p className="proximas-inauguracles__contagem" role="status">
        {total === 0 ? 'Nenhuma inauguração futura para o período escolhido' : contagem}
      </p>

      {total > 0 && (
        <ul className="proximas-inauguracles__lista">
          {exibidas.map((loja) => (
            <li key={loja.id}>
              <button
                type="button"
                className="proximas-inauguracles__item"
                onClick={() => onSelecionar?.(loja.id)}
                aria-label={`Selecionar ${loja.nome}`}
              >
                <div className="proximas-inauguracles__marca">{ini(loja.marca || '') || '—'}</div>

                <div className="proximas-inauguracles__info">
                  <div className="proximas-inauguracles__nome">{loja.nome}</div>
                  <div className="proximas-inauguracles__localizacao">
                    {[loja.cidade, loja.uf].filter(Boolean).join('/')}
                  </div>
                </div>

                <div className="proximas-inauguracles__data">
                  <Icone name="calendar" />
                  {loja.inauguracao ? formatarData(loja.inauguracao) : '—'}
                </div>

                {loja.risco && (
                  <div
                    className="proximas-inauguracles__risco"
                    style={{ color: CORES_RISCO[loja.risco] || '#666' }}
                    title={`Risco: ${loja.risco}`}
                  >
                    <Icone name="flag" />
                  </div>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
