import { useParams } from 'react-router';
import TelaProvisoria from '../../componentes/TelaProvisoria.tsx';

function DetalheProcedimento() {
  const { id } = useParams();

  return (
    <TelaProvisoria title="Detalhe do procedimento">
      <p>
        Procedimento: <strong>{id}</strong>
      </p>
    </TelaProvisoria>
  );
}

export default DetalheProcedimento;
