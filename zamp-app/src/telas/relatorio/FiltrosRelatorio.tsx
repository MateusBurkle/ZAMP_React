/**
 * Filtros do Relatório: período De/Até (DD/MM/AAAA), escopo "Geral" ou "Por loja" e, neste
 * último, a escolha da loja com busca por nome. Tudo fica escondido na impressão.
 */

import { useId } from 'react';
import BotaoCalendario from '../../componentes/BotaoCalendario.tsx';
import Icone from '../../componentes/Icone.tsx';
import type { Loja } from '../../tipos/loja.ts';
import type { EscopoRelatorio } from '../../tipos/relatorio.ts';
import { mascararData } from '../../utilitarios/checklist-regras.ts';
import CampoLoja from '../agenda-fornecedores/CampoLoja.tsx';

interface FiltrosRelatorioProps {
  de: string;
  ate: string;
  /** Mensagem de erro do período ('' = válido) */
  erroPeriodo: string;
  personalizado: boolean;
  escopo: EscopoRelatorio;
  lojas: readonly Loja[];
  lojaId: string;
  onDe: (texto: string) => void;
  onAte: (texto: string) => void;
  onEscopo: (escopo: EscopoRelatorio) => void;
  onLoja: (lojaId: string) => void;
}

function CampoData({
  id,
  rotulo,
  valor,
  invalido,
  descricao,
  onChange,
}: {
  id: string;
  rotulo: string;
  valor: string;
  invalido: boolean;
  descricao?: string;
  onChange: (texto: string) => void;
}) {
  return (
    <div className="rel-campo">
      <label htmlFor={id}>{rotulo}</label>
      <span className="ck-campo-data">
        <input
          id={id}
          className="ficha-controle"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="DD/MM/AAAA"
          maxLength={10}
          value={valor}
          aria-invalid={invalido || undefined}
          aria-describedby={descricao}
          onChange={(e) => onChange(mascararData(e.target.value))}
        />
        <BotaoCalendario valor={valor} onEscolher={onChange} />
      </span>
    </div>
  );
}

export function FiltrosRelatorio(p: FiltrosRelatorioProps) {
  const base = useId();
  const idErro = `${base}-erro`;
  const idLoja = `${base}-loja`;
  const descricao = p.erroPeriodo ? idErro : undefined;
  return (
    <div className="rel-filtros" role="group" aria-label="Filtros do relatório">
      <div className="rel-filtros__linha">
        <CampoData
          id={`${base}-de`}
          rotulo="De"
          valor={p.de}
          invalido={Boolean(p.erroPeriodo)}
          descricao={descricao}
          onChange={p.onDe}
        />
        <CampoData
          id={`${base}-ate`}
          rotulo="Até"
          valor={p.ate}
          invalido={Boolean(p.erroPeriodo)}
          descricao={descricao}
          onChange={p.onAte}
        />
        <span className="rel-filtros__dica">
          {p.personalizado ? 'Período personalizado' : 'Padrão: últimos 30 dias'}
        </span>

        <span className="rel-filtros__divisor" aria-hidden="true" />

        <div className="rel-campo">
          <span id={`${base}-escopo`} className="rel-campo__rotulo">
            Escopo
          </span>
          <div className="rel-segmentos" role="group" aria-labelledby={`${base}-escopo`}>
            {(
              [
                ['geral', 'Geral'],
                ['loja', 'Por loja'],
              ] as const
            ).map(([valor, rotulo]) => (
              <button
                key={valor}
                type="button"
                className="rel-segmento"
                aria-pressed={p.escopo === valor}
                onClick={() => p.onEscopo(valor)}
              >
                {rotulo}
              </button>
            ))}
          </div>
        </div>

        {p.escopo === 'loja' ? (
          <div className="rel-campo rel-campo--loja">
            <label htmlFor={idLoja}>Loja</label>
            <CampoLoja
              id={idLoja}
              lojas={p.lojas}
              valor={p.lojaId}
              atributos={{
                'aria-invalid': undefined,
                'aria-describedby': undefined,
                'aria-required': true,
              }}
              onChange={p.onLoja}
            />
          </div>
        ) : (
          <span className="rel-filtros__dica">
            Escolha “Por loja” para selecionar uma loja da lista.
          </span>
        )}
      </div>
      {p.erroPeriodo && (
        <p id={idErro} role="alert" className="rel-filtros__erro">
          <Icone name="alert" tamanho={16} />
          {p.erroPeriodo}
        </p>
      )}
    </div>
  );
}

export default FiltrosRelatorio;
