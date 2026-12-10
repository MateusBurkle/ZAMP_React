/** Estados "inicial" (a) e "erro de arquivo inválido" (g): área de soltar o arquivo. */

import { useState, type DragEvent } from 'react';
import Icone from '../../componentes/Icone.tsx';

export interface ErroArquivo {
  titulo: string;
  texto: string;
}

interface AreaArquivoProps {
  erro: ErroArquivo | null;
  onEscolher: () => void;
  onSoltar: (arquivo: File) => void;
}

export function AreaArquivo({ erro, onEscolher, onSoltar }: AreaArquivoProps) {
  const [arrastando, setArrastando] = useState(false);

  const aoSoltar = (ev: DragEvent<HTMLDivElement>) => {
    ev.preventDefault();
    setArrastando(false);
    const arquivo = ev.dataTransfer.files[0];
    if (arquivo) onSoltar(arquivo);
  };

  return (
    <div className="ip-arquivo">
      {erro && (
        <div className="ip-aviso ip-aviso--perigo" role="alert">
          <Icone name="file-x" tamanho={20} />
          <div>
            <b>{erro.titulo}</b>
            <p>{erro.texto}</p>
          </div>
        </div>
      )}
      <div className={`ip-arquivo__corpo${erro ? ' ip-arquivo__corpo--unica' : ''}`}>
        <div className="ip-arquivo__coluna">
          <div
            className={`ip-soltar${arrastando ? ' ip-soltar--ativo' : ''}`}
            onDragOver={(ev) => {
              ev.preventDefault();
              setArrastando(true);
            }}
            onDragLeave={() => setArrastando(false)}
            onDrop={aoSoltar}
          >
            <span className="ip-caixa-icone ip-caixa-icone--roxo" aria-hidden="true">
              <Icone name="upload" tamanho={20} />
            </span>
            <h2 className="ip-soltar__titulo">Arraste a planilha .xlsx para cá</h2>
            <p className="ip-soltar__texto">ou escolha o arquivo no seu computador</p>
            <button type="button" className="ip-botao ip-botao--primario" onClick={onEscolher}>
              <Icone name="upload" tamanho={18} />
              {erro ? 'Escolher outro arquivo' : 'Escolher arquivo'}
            </button>
            {!erro && <p className="ip-soltar__dica">Somente arquivos .xlsx</p>}
          </div>

          <div className="ip-aviso ip-aviso--info">
            <Icone name="shield-check" tamanho={20} />
            <div>
              <b>O arquivo é lido só no seu navegador.</b>
              <p>Abas ocultas, dados pessoais, credenciais e valores financeiros são ignorados.</p>
            </div>
          </div>
        </div>

        {!erro && (
          <section className="ip-cartao ip-como" aria-labelledby="ip-como-titulo">
            <div className="ip-cartao__cab">
              <span className="ip-caixa-icone ip-caixa-icone--roxo" aria-hidden="true">
                <Icone name="list" tamanho={20} />
              </span>
              <div>
                <h2 id="ip-como-titulo" className="ip-cartao__titulo">
                  Como funciona
                </h2>
                <p className="ip-cartao__sub">Antes de gravar, você vê a prévia de cada linha.</p>
              </div>
            </div>
            <h3 className="ip-como__rotulo">Colunas obrigatórias</h3>
            <ul className="ip-chips" aria-label="Colunas obrigatórias">
              {['Marca', 'Número', 'Loja', 'Cidade', 'UF'].map((c) => (
                <li key={c} className="ip-chip ip-chip--obrigatoria">
                  {c}
                </li>
              ))}
            </ul>
            <h3 className="ip-como__rotulo">Chave anti-duplicata</h3>
            <p className="ip-como__texto">
              Marca + número da loja. A mesma loja não é criada duas vezes.
            </p>
            <h3 className="ip-como__rotulo">Lojas que já existem</h3>
            <p className="ip-como__texto">
              Só campos vazios são preenchidos. Para trocar um valor existente, marque Sobrescrever
              na linha.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

export default AreaArquivo;
