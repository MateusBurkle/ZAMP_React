/** Estado "Nenhum quadro ainda" (quadro-vazio.html): explica e oferece criar o primeiro quadro. */

import Icone from '../../componentes/Icone.tsx';
import { useState, type FormEvent } from 'react';

interface QuadroVazioProps {
  /** Devolve true se criou (o formulário limpa). */
  onCriar: (nome: string) => Promise<boolean>;
}

function QuadroVazio({ onCriar }: QuadroVazioProps) {
  const [nome, setNome] = useState('');

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    if (await onCriar(nome)) setNome('');
  };

  return (
    <div className="dm-first">
      <div className="dm-vazio">
        <span className="dm-icone-caixa dm-tom--primaria" aria-hidden="true">
          <Icone name="kanban" tamanho={20} />
        </span>
        <b>Nenhum quadro ainda</b>
      </div>
      <span className="cap3">
        Um quadro agrupa as demandas em listas (A fazer, Em andamento, Em revisão e Concluído). Você
        pode renomear, criar e reordenar as listas depois. No modo demonstração, tudo fica só neste
        navegador.
      </span>
      <form className="dm-inl" onSubmit={enviar}>
        <input
          id="dm-qn"
          className="ia-in"
          placeholder="Nome do quadro (ex.: Demandas do time)"
          aria-label="Nome do novo quadro"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
        <button type="submit" className="btn3 pri">
          Criar quadro
        </button>
      </form>
    </div>
  );
}

export default QuadroVazio;
