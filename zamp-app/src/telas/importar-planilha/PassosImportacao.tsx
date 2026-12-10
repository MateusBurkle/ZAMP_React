/** Indicador de etapas da importação: Arquivo, Aba, Prévia e Resultado. */

import Icone from '../../componentes/Icone.tsx';

export type EtapaAtual = 1 | 2 | 3 | 4;

const ETAPAS = ['Arquivo', 'Aba', 'Prévia', 'Resultado'] as const;

export function PassosImportacao({ atual }: { atual: EtapaAtual }) {
  return (
    <ol className="ip-passos" aria-label="Etapas da importação">
      {ETAPAS.map((nome, i) => {
        const numero = i + 1;
        const estado = numero < atual ? 'feito' : numero === atual ? 'atual' : 'pendente';
        return (
          <li
            key={nome}
            className={`ip-passo ip-passo--${estado}`}
            aria-current={estado === 'atual' ? 'step' : undefined}
          >
            <span className="ip-passo__marca" aria-hidden="true">
              {estado === 'feito' ? <Icone name="check" tamanho={16} /> : numero}
            </span>
            {nome}
            {estado === 'feito' && <span className="ip-oculto"> (concluída)</span>}
          </li>
        );
      })}
    </ol>
  );
}

export default PassosImportacao;
