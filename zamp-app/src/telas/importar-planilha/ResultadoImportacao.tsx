/** Estado "resultado" (f): totais gravados e próximos passos. */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import type { ResultadoGravacao } from '../../servicos/importacao-servico.ts';
import { plural } from './importar-planilha-utilitarios.ts';

interface ResultadoImportacaoProps {
  nomeArquivo: string;
  aba: string;
  resultado: ResultadoGravacao;
  sobrescritas: number;
  onOutroArquivo: () => void;
}

export function ResultadoImportacao({
  nomeArquivo,
  aba,
  resultado: r,
  sobrescritas,
  onOutroArquivo,
}: ResultadoImportacaoProps) {
  const gravadas = r.lojasCriadas + r.lojasAtualizadas;
  const titulo =
    gravadas === 0
      ? 'Nenhuma loja foi gravada'
      : plural(gravadas, 'loja importada', 'lojas importadas');
  const numeros: Array<[number, string, string]> = [
    [r.lojasCriadas, 'novas', 'sucesso'],
    [r.lojasAtualizadas, 'atualizadas', 'info'],
    [r.ignoradas, 'ignoradas', 'neutro'],
    [r.comErro, 'com erro', 'neutro'],
  ];

  return (
    <section
      className={`ip-cartao ip-resultado${r.falhas.length > 0 ? ' ip-resultado--atencao' : ''}`}
      aria-labelledby="ip-resultado-titulo"
    >
      <div className="ip-resultado__cab">
        <span
          className="ip-caixa-icone ip-caixa-icone--verde ip-caixa-icone--grande"
          aria-hidden="true"
        >
          <Icone name="check-circle" tamanho={20} />
        </span>
        <div>
          <h2 id="ip-resultado-titulo" className="ip-resultado__titulo">
            {titulo}
          </h2>
          <p className="ip-cartao__sub">
            {nomeArquivo} · aba {aba}
          </p>
        </div>
      </div>

      <ul className="ip-resultado__numeros" aria-label="Totais da importação">
        {numeros.map(([valor, rotulo, tom]) => (
          <li key={rotulo} className={`ip-numero ip-numero--${tom}`}>
            <b>{valor}</b>
            <span>{rotulo}</span>
          </li>
        ))}
      </ul>

      <div className="ip-aviso ip-aviso--info ip-aviso--compacto">
        <Icone name="info" tamanho={20} />
        <div>
          <b>O que foi gravado</b>
          <p>
            Lojas novas foram criadas e as que já existiam receberam só os campos vazios
            {sobrescritas > 0 &&
              ` (e os campos de ${plural(sobrescritas, 'linha', 'linhas')} com Sobrescrever)`}
            . Linhas ignoradas não foram gravadas.
            {r.lojasSemAlteracao > 0 &&
              ` ${plural(r.lojasSemAlteracao, 'loja já estava igual à planilha e não precisou', 'lojas já estavam iguais à planilha e não precisaram')} de alteração.`}
            {(r.chamadosCriados > 0 || r.itensChecklistCriados + r.itensChecklistAtualizados > 0) &&
              ` Também: ${plural(r.chamadosCriados, 'chamado criado', 'chamados criados')} e ${plural(r.itensChecklistCriados + r.itensChecklistAtualizados, 'item de checklist', 'itens de checklist')}.`}
          </p>
        </div>
      </div>

      {r.falhas.length > 0 && (
        <div className="ip-aviso ip-aviso--perigo" role="alert">
          <Icone name="alert-triangle" tamanho={20} />
          <div>
            <b>
              {plural(r.falhas.length, 'linha com falha ao gravar', 'linhas com falha ao gravar')}
            </b>
            <ul className="ip-falhas">
              {r.falhas.map((f) => (
                <li key={`${f.numeroLinha}-${f.motivo}`}>
                  Linha {f.numeroLinha}: {f.motivo}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="ip-resultado__acoes">
        <Link to="/mapa" className="ip-botao ip-botao--primario">
          <Icone name="store" tamanho={16} />
          Ver no Mapa de lojas
        </Link>
        <button type="button" className="ip-botao ip-botao--neutro" onClick={onOutroArquivo}>
          <Icone name="upload" tamanho={16} />
          Importar outro arquivo
        </button>
      </div>
    </section>
  );
}

export default ResultadoImportacao;
