import { Link } from 'react-router';
import './Entrar.css';

// Tela de login provisória, fora do layout com menu. A autenticação entra em outra tarefa.
function Entrar() {
  return (
    <main className="entrar">
      <section className="entrar__cartao" aria-labelledby="entrar-titulo">
        <p className="entrar__marca">ZAMP</p>
        <h1 id="entrar-titulo">Entrar</h1>
        <p className="entrar__aviso">Conteúdo em construção.</p>
        <Link to="/">Ir para o Início</Link>
      </section>
    </main>
  );
}

export default Entrar;
