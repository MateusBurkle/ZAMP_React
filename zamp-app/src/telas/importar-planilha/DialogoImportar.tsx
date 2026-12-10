/** Diálogo de confirmação "Importar N lojas?" (e). */

import { useId, useState } from 'react';
import type { TotaisPrevia } from '../../servicos/importacao-servico.ts';
import ModalFicha from '../ficha-loja/ModalFicha.tsx';
import { plural } from './importar-planilha-utilitarios.ts';

interface DialogoImportarProps {
  nomeArquivo: string;
  aba: string;
  totais: TotaisPrevia;
  sobrescritas: number;
  /** Executa a gravação; lançar erro mantém o diálogo aberto com aviso */
  onConfirmar: () => Promise<void>;
  onCancelar: () => void;
}

export function DialogoImportar(p: DialogoImportarProps) {
  const idTitulo = useId();
  const [ocupado, setOcupado] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const gravaveis = p.totais.novas + p.totais.atualizar;

  const confirmar = async () => {
    setOcupado(true);
    setFalhou(false);
    try {
      await p.onConfirmar();
    } catch {
      setFalhou(true);
      setOcupado(false);
    }
  };

  const numeros: Array<[number, string, string]> = [
    [p.totais.novas, 'novas', 'sucesso'],
    [p.totais.atualizar, 'atualizadas', 'info'],
    [p.totais.ignoradas, 'ignoradas', 'neutro'],
    [p.totais.erros, 'com erro', 'neutro'],
  ];

  return (
    <ModalFicha
      idTitulo={idTitulo}
      titulo={`Importar ${plural(gravaveis, 'loja', 'lojas')}?`}
      subtitulo={`${p.nomeArquivo} · aba ${p.aba}`}
      classe="ip-dialogo"
      focoInicial="[data-foco-inicial]"
      ocupado={ocupado}
      onFechar={p.onCancelar}
    >
      <ul className="ip-dialogo__numeros" aria-label="Resumo da importação">
        {numeros.map(([valor, rotulo, tom]) => (
          <li key={rotulo} className={`ip-numero ip-numero--${tom}`}>
            <b>{valor}</b>
            <span>{rotulo}</span>
          </li>
        ))}
      </ul>
      <p className="ip-dialogo__texto">
        Nas lojas que já existem, só campos vazios são preenchidos;{' '}
        {p.sobrescritas > 0
          ? `valores existentes só são trocados em ${plural(p.sobrescritas, 'linha', 'linhas')} com Sobrescrever marcado.`
          : 'nenhum valor existente será trocado (nenhuma linha tem Sobrescrever marcado).'}{' '}
        Linhas ignoradas e com erro não são gravadas.
      </p>
      {falhou && (
        <p className="ip-dialogo__erro" role="alert">
          Não foi possível gravar a importação. Tente de novo.
        </p>
      )}
      <div className="ficha-dialogo__acoes">
        <button
          type="button"
          className="ficha-botao ficha-botao--secundario"
          disabled={ocupado}
          data-foco-inicial
          onClick={p.onCancelar}
        >
          Cancelar
        </button>
        <button
          type="button"
          className="ficha-botao ficha-botao--primario"
          disabled={ocupado}
          onClick={confirmar}
        >
          {ocupado ? 'Gravando…' : `Importar ${plural(gravaveis, 'loja', 'lojas')}`}
        </button>
      </div>
    </ModalFicha>
  );
}

export default DialogoImportar;
