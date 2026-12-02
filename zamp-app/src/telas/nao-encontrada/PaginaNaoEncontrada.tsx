import { Link } from 'react-router';
import './PaginaNaoEncontrada.css';

function PaginaNaoEncontrada() {
  return (
    <section className="nao-encontrada" aria-labelledby="nao-encontrada-titulo">
      <h1 id="nao-encontrada-titulo">Página não encontrada</h1>
      <p className="nao-encontrada__texto">O endereço acessado não existe ou foi alterado.</p>
      <p>
        <Link to="/">Voltar para o Início</Link>
      </p>
    </section>
  );
}

export default PaginaNaoEncontrada;
