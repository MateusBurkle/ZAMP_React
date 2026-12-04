/**
 * Componente Cabecalho da tela Implantações
 *
 * Renderiza um header com:
 * - Ícone rocket em gradiente roxo-azul
 * - Título "Implantações"
 * - Subtítulo descritivo
 * - Botão "+ Nova implantação" alinhado à direita
 */

import Icone from '../../componentes/Icone.tsx';
import './cabecalho.css';

interface CabecalhoProps {
  /**
   * Função chamada ao clicar no botão "+ Nova implantação"
   */
  onNovaImplantacao?: () => void;
  /**
   * Se o usuário pode criar implantações (controla visibilidade do botão)
   */
  podeEditar?: boolean;
}

function Cabecalho({ onNovaImplantacao, podeEditar = false }: CabecalhoProps) {
  return (
    <div className="cabecalho-impl">
      <div className="cabecalho-conteudo">
        <div className="cabecalho-esquerda">
          <div className="cabecalho-icone">
            <Icone name="rocket" />
          </div>
          <div className="cabecalho-titulo">
            <h1>Implantações</h1>
            <p>
              Acompanhe lojas em implantação, riscos, prazos e distribuição geográfica.
            </p>
          </div>
        </div>

        {podeEditar && (
          <div className="cabecalho-direita">
            <button className="btn3 pri big" onClick={onNovaImplantacao}>
              <Icone name="plus" />
              Nova implantação
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cabecalho;
