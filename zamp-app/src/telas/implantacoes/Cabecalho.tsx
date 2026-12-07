/**
 * Cabeçalho da tela Implantações: rótulo, título, subtítulo e o atalho para cadastrar
 * loja no Mapa de lojas (o cadastro de loja fica só no Mapa).
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import './cabecalho.css';

function Cabecalho() {
  return (
    <div className="impl-cab">
      <div className="impl-cab__texto">
        <div className="impl-cab__rotulo">Operação</div>
        <h1 className="impl-cab__titulo">Implantações</h1>
        <p className="impl-cab__descricao">
          Acompanhe lojas em implantação, riscos, prazos e distribuição geográfica.
        </p>
      </div>
      <Link to="/mapa" className="impl-botao-sec">
        <Icone name="map-pin-line" tamanho={18} />
        Cadastrar loja no Mapa
        <Icone name="external-link" tamanho={16} />
      </Link>
    </div>
  );
}

export default Cabecalho;
