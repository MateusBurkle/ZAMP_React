/** Campo de formulário da ficha: rótulo com asterisco, controle e mensagem de erro com ícone. */

import type { ReactNode } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { idErroCampo } from './ficha-loja-utilitarios.ts';

interface CampoFichaProps {
  id: string;
  rotulo: string;
  obrigatorio?: boolean;
  erro?: string;
  /** Texto de apoio abaixo do campo (ligado ao controle por aria-describedby) */
  ajuda?: string;
  /** Recebe os atributos de acessibilidade do controle */
  children: (atributos: {
    id: string;
    'aria-invalid': true | undefined;
    'aria-describedby': string | undefined;
    'aria-required': true | undefined;
  }) => ReactNode;
  largura?: 'inteira';
}

export function CampoFicha({
  id,
  rotulo,
  obrigatorio,
  erro,
  ajuda,
  children,
  largura,
}: CampoFichaProps) {
  const ids = [erro ? idErroCampo(id) : null, ajuda ? `${id}-ajuda` : null].filter(Boolean);
  return (
    <div className={`ficha-campo${largura ? ' ficha-campo--inteira' : ''}`}>
      <label htmlFor={id} className="ficha-campo__rotulo">
        {rotulo}
        {obrigatorio && (
          <>
            {' '}
            <span className="ficha-obrigatorio" aria-hidden="true">
              *
            </span>
          </>
        )}
      </label>
      {children({
        id,
        'aria-invalid': erro ? true : undefined,
        'aria-describedby': ids.length > 0 ? ids.join(' ') : undefined,
        'aria-required': obrigatorio ? true : undefined,
      })}
      {erro && (
        <p id={idErroCampo(id)} className="ficha-campo__erro">
          <Icone name="alert" tamanho={16} />
          <span>{erro}</span>
        </p>
      )}
      {ajuda && (
        <p id={`${id}-ajuda`} className="ficha-campo__ajuda">
          {ajuda}
        </p>
      )}
    </div>
  );
}

export default CampoFicha;
