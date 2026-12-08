/**
 * Seletor de situação do agendamento (A agendar, Agendado, Concluído): select nativo com ponto
 * de cor e texto, igual ao do checklist (borda --cor-campo, alvo de 44px até 768px).
 */

import Icone from '../../componentes/Icone.tsx';
import { SITUACOES_FORNECEDOR, type SituacaoFornecedor } from '../../tipos/ficha-loja.ts';
import { CLASSE_SITUACAO } from './agenda-utilitarios.ts';

interface ControleSituacaoAgendaProps {
  rotulo: string;
  valor: SituacaoFornecedor;
  id?: string;
  disabled?: boolean;
  onChange: (situacao: SituacaoFornecedor) => void;
}

export function ControleSituacaoAgenda({
  rotulo,
  valor,
  id,
  disabled,
  onChange,
}: ControleSituacaoAgendaProps) {
  return (
    <span className={`ck-situacao ck-situacao--${CLASSE_SITUACAO[valor]} ag-situacao`}>
      <i className="ck-situacao__ponto" aria-hidden="true" />
      <select
        id={id}
        className="ck-situacao__select"
        aria-label={rotulo}
        value={valor}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as SituacaoFornecedor)}
      >
        {SITUACOES_FORNECEDOR.map(([v, texto]) => (
          <option key={v} value={v}>
            {texto}
          </option>
        ))}
      </select>
      <span className="ck-situacao__seta" aria-hidden="true">
        <Icone name="chevron-down" tamanho={16} />
      </span>
    </span>
  );
}

export default ControleSituacaoAgenda;
