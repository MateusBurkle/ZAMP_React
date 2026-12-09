/**
 * Faixa de resumo dos alertas: os totais "Vencidos" e "Vence em breve", que SÃO o filtro
 * (botões com aria-pressed; clicar de novo volta a "todos"). A dica "Toque de novo para ver
 * todos" só aparece com filtro ativo. Variante "painel" (celular) é mais baixa, com o total ao lado.
 */

import Icone from '../../componentes/Icone.tsx';
import { plural } from '../../componentes/mapa-brasil-contornos.ts';
import type { FiltroNivel, NivelAlerta } from '../../utilitarios/alertas-regras.ts';

interface FaixaAlertasProps {
  vencidos: number;
  breves: number;
  /** Estados com ao menos um alerta do nível (só na variante "pagina") */
  estadosVencidos?: number;
  estadosBreves?: number;
  nivel: FiltroNivel;
  onAlternar: (nivel: NivelAlerta) => void;
  variante?: 'pagina' | 'painel';
  /** Nenhum alerta em lugar nenhum: zeros em cor de sucesso e textos "nenhuma ação" */
  vazioGeral?: boolean;
  /** Carregando: mostra só o rótulo e esqueletos no lugar dos números */
  carregando?: boolean;
}

interface CartaoNivel {
  nivel: NivelAlerta;
  rotulo: string;
  total: number;
  estados?: number;
  icone: 'alert-circle' | 'clock';
  /** Parte fixa da nota quando há alertas (ex.: "em até 2 dias"); vazia = só os estados */
  notaCheia: string;
  notaVazia: string;
}

function CartaoFaixa({
  c,
  nivel,
  variante,
  vazioGeral,
  carregando,
  onAlternar,
}: {
  c: CartaoNivel;
  nivel: FiltroNivel;
  variante: 'pagina' | 'painel';
  vazioGeral: boolean;
  carregando: boolean;
  onAlternar: (nivel: NivelAlerta) => void;
}) {
  const ativo = nivel === c.nivel;
  const estados =
    c.estados !== undefined && c.total > 0 ? plural(c.estados, 'estado', 'estados') : '';
  // "em 5 estados" (vencidos) ou "em até 2 dias · 9 estados" (vence em breve)
  const nota =
    c.total === 0
      ? c.notaVazia
      : c.notaCheia
        ? `${c.notaCheia}${estados ? ` · ${estados}` : ''}`
        : estados
          ? `em ${estados}`
          : '';
  return (
    <button
      type="button"
      className={`am-faixa__cartao am-faixa__cartao--${c.nivel} am-faixa__cartao--${variante}`}
      aria-pressed={ativo}
      aria-label={
        carregando
          ? c.rotulo
          : `${ativo ? 'Limpar filtro' : 'Filtrar'}: ${c.rotulo.toLowerCase()}, ${c.total}`
      }
      disabled={carregando}
      onClick={() => onAlternar(c.nivel)}
    >
      <span className="am-faixa__icone" aria-hidden="true">
        <Icone name={c.icone} tamanho={20} />
      </span>
      <span className="am-faixa__rotulo">{c.rotulo}</span>
      {carregando ? (
        <span className="am-esq am-esq--valor" aria-hidden="true" />
      ) : (
        <b className={`am-faixa__valor${vazioGeral ? ' am-faixa__valor--sucesso' : ''}`}>
          {c.total}
        </b>
      )}
      {carregando ? (
        <span className="am-esq am-esq--nota" aria-hidden="true" />
      ) : variante === 'pagina' ? (
        <span className="am-faixa__nota">{nota}</span>
      ) : null}
    </button>
  );
}

export function FaixaAlertas({
  vencidos,
  breves,
  estadosVencidos,
  estadosBreves,
  nivel,
  onAlternar,
  variante = 'pagina',
  vazioGeral = false,
  carregando = false,
}: FaixaAlertasProps) {
  const cartoes: CartaoNivel[] = [
    {
      nivel: 'vencido',
      rotulo: 'Vencidos',
      total: vencidos,
      estados: estadosVencidos,
      icone: 'alert-circle',
      notaCheia: '',
      notaVazia: 'nenhuma ação vencida',
    },
    {
      nivel: 'breve',
      rotulo: 'Vence em breve',
      total: breves,
      estados: estadosBreves,
      icone: 'clock',
      notaCheia: 'em até 2 dias',
      notaVazia: 'nada vence em até 2 dias',
    },
  ];
  return (
    <div className={`am-faixa am-faixa--${variante}`}>
      {variante === 'pagina' && (
        <p className="am-rotulo-grupo" aria-hidden="true">
          Alertas pendentes · toque para filtrar
        </p>
      )}
      <div className="am-faixa__grade" role="group" aria-label="Resumo dos alertas">
        {cartoes.map((c) => (
          <CartaoFaixa
            key={c.nivel}
            c={c}
            nivel={nivel}
            variante={variante}
            vazioGeral={vazioGeral}
            carregando={carregando}
            onAlternar={onAlternar}
          />
        ))}
      </div>
      {nivel && !carregando && <p className="am-faixa__dica">Toque de novo para ver todos</p>}
    </div>
  );
}
