/**
 * Área de soltar arquivo do Upload inteligente. Estados: vazio, arrastando, arquivo selecionado e
 * erro. O campo de arquivo cobre a área (clicar e Tab/Enter funcionam nele); o processamento
 * (com "Parar") fica no botão da Entrada. Referência: iaEntrada em referencia/compartilhado.js.
 */

import { useId, useState } from 'react';
import type { DragEvent } from 'react';
import { ACCEPT_ARQUIVO, formatarTamanho } from '../../servicos/upload-inteligente-servico.ts';
import { IconeDocumento, IconeEnvio } from './IconesEntrada.tsx';

interface Props {
  arquivo: File | null;
  erro: string | null;
  /** Desativa durante o processamento. */
  desativada: boolean;
  aoEscolher: (arquivo: File) => void;
}

function AreaSoltar({ arquivo, erro, desativada, aoEscolher }: Props) {
  const id = useId();
  const idErro = `${id}-erro`;
  const [arrastando, setArrastando] = useState(false);
  const temArquivo = arquivo !== null;

  const aoSoltar = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setArrastando(false);
    if (desativada) return;
    const f = e.dataTransfer.files[0];
    if (f) aoEscolher(f);
  };

  const classe = [
    'en-drop',
    temArquivo ? 'ok' : '',
    arrastando ? 'arrasta' : '',
    erro ? 'erro' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="en-drop-wrap">
      <label
        className={classe}
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          if (!desativada) setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={aoSoltar}
      >
        <span className="en-dic">
          <IconeEnvio tamanho={30} />
        </span>
        <b>
          {arrastando
            ? 'Solte o arquivo aqui'
            : temArquivo
              ? 'Trocar o arquivo'
              : 'Arraste seu arquivo aqui ou clique para selecionar'}
        </b>
        <small>
          {temArquivo
            ? `${arquivo.name} · ${formatarTamanho(arquivo.size)}`
            : 'Formatos aceitos: Word (.docx), PDF, VTT, SRT e TXT, até 10 MB'}
        </small>
        <span className="en-fmt" aria-hidden="true">
          <IconeDocumento tamanho={18} />
          <IconeDocumento tamanho={18} />
          <IconeDocumento tamanho={18} />
        </span>
        <input
          id={id}
          className="gv-fin"
          type="file"
          accept={ACCEPT_ARQUIVO}
          aria-label="Enviar a transcrição em Word ou PDF"
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? idErro : undefined}
          disabled={desativada}
          onChange={(e) => {
            const f = e.target.files?.[0];
            // Limpa o campo para que escolher o mesmo arquivo de novo dispare a validação outra vez.
            e.target.value = '';
            if (f) aoEscolher(f);
          }}
        />
      </label>
      <div role="alert">
        {erro && (
          <p id={idErro} className="en-err">
            {erro}
          </p>
        )}
      </div>
    </div>
  );
}

export default AreaSoltar;
