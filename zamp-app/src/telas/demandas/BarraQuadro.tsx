/**
 * Barra do quadro (dm-qbar do protótipo): seletor de quadro, ações (Novo cartão, Novo quadro,
 * Renomear, Arquivar, Excluir) e, abaixo, o formulário de nome (criar ou renomear).
 */

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Quadro } from '../../tipos/demanda.ts';

export type EditorQuadro = 'novo' | 'renomear' | null;

interface BarraQuadroProps {
  quadros: readonly Quadro[];
  quadro: Quadro;
  editor: EditorQuadro;
  onSelecionar: (id: string) => void;
  onNovoCartao: () => void;
  onAbrirEditor: (editor: Exclude<EditorQuadro, null>) => void;
  onFecharEditor: () => void;
  /** Devolve true se salvou (o formulário fecha). */
  onSalvarNome: (nome: string) => Promise<boolean>;
  onArquivar: () => void;
  onExcluir: () => void;
}

function BarraQuadro({
  quadros,
  quadro,
  editor,
  onSelecionar,
  onNovoCartao,
  onAbrirEditor,
  onFecharEditor,
  onSalvarNome,
  onArquivar,
  onExcluir,
}: BarraQuadroProps) {
  return (
    <>
      <div className="dm-qbar">
        <label className="dm-qsel">
          <span className="lbl3">Quadro</span>
          <select
            id="dm-qd"
            className="sel4"
            aria-label="Escolher quadro"
            value={quadro.id}
            onChange={(e) => onSelecionar(e.target.value)}
          >
            {quadros.map((q) => (
              <option key={q.id} value={q.id}>
                {q.nome}
              </option>
            ))}
          </select>
        </label>
        <div className="dm-qact">
          <button type="button" className="btn3 pri sm" onClick={onNovoCartao}>
            <Icone name="plus" className="i3" />
            Novo cartão
          </button>
          <button type="button" className="btn3 sm" onClick={() => onAbrirEditor('novo')}>
            <Icone name="plus" className="i3" />
            Novo quadro
          </button>
          <button type="button" className="btn3 sm" onClick={() => onAbrirEditor('renomear')}>
            <Icone name="edit" className="i3" />
            Renomear
          </button>
          <button type="button" className="btn3 sm" onClick={onArquivar}>
            <Icone name="arch" className="i3" />
            Arquivar
          </button>
          <button type="button" className="btn3 sm" onClick={onExcluir}>
            <Icone name="trash" className="i3" />
            Excluir
          </button>
        </div>
      </div>
      {editor && (
        <FormularioNomeQuadro
          // A chave reinicia o campo ao alternar entre criar e renomear.
          key={editor}
          editor={editor}
          nomeAtual={quadro.nome}
          onSalvar={onSalvarNome}
          onCancelar={onFecharEditor}
        />
      )}
    </>
  );
}

interface FormularioNomeQuadroProps {
  editor: Exclude<EditorQuadro, null>;
  nomeAtual: string;
  onSalvar: (nome: string) => Promise<boolean>;
  onCancelar: () => void;
}

function FormularioNomeQuadro({
  editor,
  nomeAtual,
  onSalvar,
  onCancelar,
}: FormularioNomeQuadroProps) {
  const [nome, setNome] = useState(editor === 'renomear' ? nomeAtual : '');
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    campo.current?.focus();
    if (editor === 'renomear') campo.current?.select();
  }, [editor]);

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    await onSalvar(nome);
  };

  const aoTeclar = (ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      onCancelar();
    }
  };

  const criando = editor === 'novo';
  return (
    <form className="dm-inl dm-edq" onSubmit={enviar}>
      <input
        ref={campo}
        id="dm-qn"
        className="ia-in"
        placeholder={criando ? 'Nome do novo quadro' : undefined}
        aria-label={criando ? 'Nome do novo quadro' : 'Novo nome do quadro'}
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        onKeyDown={aoTeclar}
      />
      <button type="submit" className="btn3 pri sm">
        {criando ? 'Criar' : 'Salvar'}
      </button>
      <button type="button" className="btn3 sm" onClick={onCancelar}>
        Cancelar
      </button>
    </form>
  );
}

export default BarraQuadro;
