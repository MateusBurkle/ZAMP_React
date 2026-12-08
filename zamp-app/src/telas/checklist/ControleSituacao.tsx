/**
 * Controle de situação do item, editado direto na linha: select nativo (acessível e com alvo
 * de toque de 44px) com ponto de cor e texto. O estado nunca depende só da cor.
 */

import Icone from '../../componentes/Icone.tsx';
import { SITUACOES_CHECKLIST, type SituacaoChecklist } from '../../tipos/ficha-loja.ts';

const CLASSE_SITUACAO: Record<SituacaoChecklist, string> = {
  pendente: 'pendente',
  solicitado: 'solicitado',
  concluido: 'concluido',
  nao_necessario: 'neutro',
};

interface ControleSituacaoProps {
  nomeItem: string;
  valor: SituacaoChecklist;
  disabled?: boolean;
  onChange: (situacao: SituacaoChecklist) => void;
}

export function ControleSituacao({ nomeItem, valor, disabled, onChange }: ControleSituacaoProps) {
  return (
    <span className={`ck-situacao ck-situacao--${CLASSE_SITUACAO[valor]}`}>
      <i className="ck-situacao__ponto" aria-hidden="true" />
      <select
        className="ck-situacao__select"
        aria-label={`Situação de ${nomeItem}`}
        value={valor}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as SituacaoChecklist)}
      >
        {SITUACOES_CHECKLIST.map(([v, rotulo]) => (
          <option key={v} value={v}>
            {rotulo}
          </option>
        ))}
      </select>
      <span className="ck-situacao__seta" aria-hidden="true">
        <Icone name="chevron-down" tamanho={16} />
      </span>
    </span>
  );
}

export default ControleSituacao;
