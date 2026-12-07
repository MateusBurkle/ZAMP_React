/**
 * Componente ProximasInauguracles: inaugurações futuras, da data mais próxima de hoje
 * para a mais distante (passadas ficam ocultas).
 *
 * Funcionalidade:
 * - Filtros combinados Ano, Mês e Dia (Dia só habilita depois do mês; mudar ano reinicia
 *   mês e dia; mudar mês reinicia o dia). "Limpar filtros" volta ao padrão.
 * - Cada item mostra a marca, o nome, cidade/UF, a data (DD/MM/AAAA), o risco (ponto
 *   colorido) e "em N dias"
 * - Clique em uma loja a seleciona e leva ao painel de pendências (a tela cuida do foco)
 * - Resultado anunciado por role="status"; vazio mostra mensagem clara
 * - No celular mostra 3 itens e "Ver as N inaugurações"
 * - "hoje" injetável pela prop obterHoje (testes)
 */

import { useId, useMemo, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Loja } from '../../tipos/loja.ts';
import { RISCOS_IMPLANTACAO } from '../../tipos/loja.ts';
import {
  FILTRO_INAUGURACAO_VAZIO,
  diasAte,
  filtrarInauguracoes,
  formatarData,
  hojeISOLocal,
  ini,
  inauguracoesFuturas,
  opcoesInauguracao,
  pluralizar,
  rdCor,
  type FiltroInauguracao,
} from './implantacoes-utilitarios.ts';
import { useCelular } from './useCelular.ts';
import './proximas-inauguracles.css';

interface ProximasInauguraclesProps {
  lojas: Loja[];
  /** Loja aberta no painel de pendências (destaca o item). */
  lojaSelecionada?: string | null;
  /** Seleciona a loja e abre o painel de pendências. */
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

const ITENS_NO_CELULAR = 3;

function textoPrazo(dias: number | null): string {
  if (dias === null) return '';
  if (dias <= 0) return 'hoje';
  return `em ${dias} ${pluralizar(dias, 'dia', 'dias')}`;
}

export function ProximasInauguracles({
  lojas,
  lojaSelecionada,
  onSelecionar,
  obterHoje = hojeISOLocal,
}: ProximasInauguraclesProps) {
  const idBase = useId();
  const celular = useCelular();
  const [filtro, setFiltro] = useState<FiltroInauguracao>(FILTRO_INAUGURACAO_VAZIO);
  const [expandida, setExpandida] = useState(false);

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
  const limitar = celular && !expandida && total > ITENS_NO_CELULAR;
  const visiveis = limitar ? exibidas.slice(0, ITENS_NO_CELULAR) : exibidas;

  const cabecalho = (
    <div className="impl-cartao__cab">
      <span className="impl-icone-caixa impl-tom--info" aria-hidden="true">
        <Icone name="calendar" tamanho={20} />
      </span>
      <div className="impl-cartao__titulos">
        <h2 className="impl-h2">Próximas inaugurações</h2>
        <p className="impl-sub">Só datas futuras · mais próxima primeiro</p>
      </div>
      {futuras.length > 0 && (
        <span className="impl-selo impl-selo--info" role="status">
          {contagem}
        </span>
      )}
    </div>
  );

  if (futuras.length === 0) {
    return (
      <section className="impl-cartao proximas-inauguracles">
        {cabecalho}
        <p className="impl-vazio" role="status">
          Nenhuma inauguração futura com data cadastrada.
        </p>
      </section>
    );
  }

  return (
    <section className="impl-cartao proximas-inauguracles">
      {cabecalho}

      <div
        className="proximas-inauguracles__filtros"
        role="group"
        aria-label="Filtrar inaugurações por data"
      >
        <label className="proximas-inauguracles__campo" htmlFor={`${idBase}-ano`}>
          Ano
          <select
            id={`${idBase}-ano`}
            className="impl-campo"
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
            className="impl-campo"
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
            className="impl-campo"
            value={filtro.dia}
            disabled={!filtro.mes}
            title={filtro.mes ? undefined : 'Escolha o mês primeiro'}
            onChange={(e) => setFiltro({ ...filtro, dia: e.target.value })}
          >
            <option value="">Todos</option>
            {dias.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="impl-link proximas-inauguracles__limpar"
          aria-label="Limpar filtros"
          onClick={() => setFiltro(FILTRO_INAUGURACAO_VAZIO)}
          disabled={!filtrando}
        >
          Limpar
        </button>
      </div>

      {total === 0 && (
        <p className="impl-vazio" role="status">
          Nenhuma inauguração futura para o período escolhido
        </p>
      )}

      {total > 0 && (
        <ul className="proximas-inauguracles__lista">
          {visiveis.map((loja) => {
            const diasAteData = loja.inauguracao ? diasAte(loja.inauguracao, obterHoje()) : null;
            const rotuloRisco = RISCOS_IMPLANTACAO.find((r) => r[0] === loja.risco)?.[1];
            return (
              <li key={loja.id}>
                <button
                  type="button"
                  className="proximas-inauguracles__item"
                  aria-pressed={lojaSelecionada === loja.id}
                  onClick={() => onSelecionar?.(loja.id)}
                  aria-label={`Selecionar ${loja.nome}`}
                >
                  <span
                    className={`impl-marca impl-marca--pequena sc${rdCor(loja.marca || '')}`}
                    aria-hidden="true"
                  >
                    {ini(loja.marca || '') || '—'}
                  </span>

                  <span className="proximas-inauguracles__info">
                    <b className="proximas-inauguracles__nome" title={loja.nome}>
                      {loja.nome}
                    </b>
                    <span
                      className="proximas-inauguracles__localizacao"
                      title={[loja.cidade, loja.uf].filter(Boolean).join('/') || undefined}
                    >
                      {[loja.cidade, loja.uf].filter(Boolean).join('/')}
                    </span>
                  </span>

                  <span className="proximas-inauguracles__quando">
                    <span className="proximas-inauguracles__data">
                      <Icone name="calendar" tamanho={16} />
                      {loja.inauguracao ? formatarData(loja.inauguracao) : '—'}
                    </span>
                    <span className="proximas-inauguracles__prazo">
                      {loja.risco && (
                        <i
                          className={`impl-ponto impl-ponto--${loja.risco}`}
                          title={rotuloRisco ? `Risco ${rotuloRisco.toLowerCase()}` : undefined}
                          aria-hidden="true"
                        />
                      )}
                      {textoPrazo(diasAteData)}
                    </span>
                  </span>

                  <Icone name="chevron-right" tamanho={18} className="impl-chevron" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {celular && total > ITENS_NO_CELULAR && (
        <button
          type="button"
          className="impl-botao-largo"
          aria-expanded={expandida}
          onClick={() => setExpandida((v) => !v)}
        >
          {expandida ? 'Ver só as 3 primeiras' : `Ver as ${total} inaugurações`}
        </button>
      )}
    </section>
  );
}
