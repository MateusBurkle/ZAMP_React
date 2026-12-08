/**
 * Grade semanal (telas largas): fornecedores nas linhas e dias nas colunas (seg a sex; sáb. e dom.
 * com a opção). Cada item é um botão que abre a edição (Enter e Espaço funcionam; exclusão só
 * dentro do modal). Célula com 3 ou mais itens mostra 2 e o chip "+N mais", que abre a visão Dia
 * daquela data.
 */

import type { Agendamento } from '../../tipos/agenda.ts';
import type { Loja } from '../../tipos/loja.ts';
import {
  abreviacaoDoDia,
  diaMes,
  dividirCelula,
  itensDaCelula,
  rotuloDia,
  textoQuantidade,
} from '../../utilitarios/agenda-regras.ts';
import { CLASSE_SITUACAO, ROTULO_SITUACAO, tituloLojaAgenda } from './agenda-utilitarios.ts';

interface GradeSemanaProps {
  itens: readonly Agendamento[];
  dias: readonly string[];
  hoje: string;
  lojas: ReadonlyMap<string, Loja>;
  onEditar: (a: Agendamento) => void;
  onAbrirDia: (data: string) => void;
}

export function GradeSemana({ itens, dias, hoje, lojas, onEditar, onAbrirDia }: GradeSemanaProps) {
  const fornecedores = Array.from(new Set(itens.map((a) => a.fornecedor))).sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  );
  return (
    <div className="ag-grade-rolagem">
      <div
        className="ag-grade"
        role="group"
        aria-label="Agenda da semana em grade"
        style={{
          gridTemplateColumns: `minmax(130px, 170px) repeat(${dias.length}, minmax(150px, 1fr))`,
        }}
      >
        <span className="ag-grade__canto">Fornecedor</span>
        {dias.map((d) => (
          <span
            key={d}
            className={`ag-grade__dia${d === hoje ? ' ag-grade__dia--hoje' : ''}`}
            aria-label={rotuloDia(d)}
          >
            <small>
              {abreviacaoDoDia(d)}
              {d === hoje ? ' · Hoje' : ''}
            </small>
            <b>{diaMes(d)}</b>
          </span>
        ))}
        {fornecedores.map((f) => {
          const total = itens.filter((a) => a.fornecedor === f).length;
          return (
            <div key={f} className="ag-grade__linha" role="group" aria-label={f}>
              <div className="ag-grade__fornecedor">
                <b>{f}</b>
                <small>{textoQuantidade(total, 'agendamento', 'agendamentos')}</small>
              </div>
              {dias.map((d) => {
                const doDia = itensDaCelula(itens, f, d, lojas);
                const { visiveis, restantes } = dividirCelula(doDia);
                return (
                  <div
                    key={d}
                    className="ag-celula"
                    role="group"
                    aria-label={`${f}, ${rotuloDia(d)}`}
                  >
                    {visiveis.map((a) => {
                      const loja = lojas.get(a.lojaId);
                      const nome = tituloLojaAgenda(loja);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          className="ag-cartao"
                          aria-label={`Editar agendamento: ${a.servico}, ${nome}, ${ROTULO_SITUACAO[a.situacao]}`}
                          onClick={() => onEditar(a)}
                        >
                          <b>{nome}</b>
                          <span>{a.servico}</span>
                          <em
                            className={`ag-cartao__situacao ag-cartao__situacao--${CLASSE_SITUACAO[a.situacao]}`}
                          >
                            <i aria-hidden="true" />
                            {ROTULO_SITUACAO[a.situacao]}
                          </em>
                        </button>
                      );
                    })}
                    {restantes > 0 && (
                      <button
                        type="button"
                        className="ag-mais"
                        aria-label={`+${restantes} mais. Abrir o dia ${rotuloDia(d)} de ${f}`}
                        onClick={() => onAbrirDia(d)}
                      >
                        +{restantes} mais
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default GradeSemana;
