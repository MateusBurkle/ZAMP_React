/** Estados "escolha da aba" (b) e "nenhuma aba visível reconhecida" (h). */

import Icone from '../../componentes/Icone.tsx';
import CartaoArquivo from './CartaoArquivo.tsx';
import { plural } from './importar-planilha-utilitarios.ts';

export interface AbaReconhecida {
  nome: string;
  linhas: number;
}

interface EscolhaAbaProps {
  nomeArquivo: string;
  /** Ex.: "184 KB · lido no navegador" */
  detalheArquivo: string;
  visiveis: number;
  abas: AbaReconhecida[];
  escolhida: string;
  gerando: boolean;
  erro: string | null;
  onEscolherAba: (nome: string) => void;
  onVerPrevia: () => void;
  onOutroArquivo: () => void;
  onCancelar: () => void;
}

export function EscolhaAba(p: EscolhaAbaProps) {
  const semAba = p.abas.length === 0;
  const botaoOutro = (
    <button type="button" className="ip-botao ip-botao--neutro" onClick={p.onOutroArquivo}>
      <Icone name="refresh" tamanho={16} />
      Escolher outro arquivo
    </button>
  );

  if (semAba) {
    return (
      <div className="ip-pilha">
        <CartaoArquivo
          nome={p.nomeArquivo}
          detalhe={`${p.detalheArquivo} · nenhuma aba visível reconhecida`}
        />
        <div className="ip-aviso ip-aviso--perigo" role="alert">
          <Icone name="alert-triangle" tamanho={20} />
          <div>
            <b>Nenhuma aba visível reconhecida</b>
            <p>Nenhuma aba visível tem as colunas obrigatórias. Abas ocultas não são lidas.</p>
          </div>
        </div>
        <section className="ip-cartao" aria-labelledby="ip-precisa-titulo">
          <div className="ip-cartao__cab">
            <span className="ip-caixa-icone ip-caixa-icone--roxo" aria-hidden="true">
              <Icone name="columns" tamanho={20} />
            </span>
            <div>
              <h2 id="ip-precisa-titulo" className="ip-cartao__titulo">
                O que a aba precisa ter
              </h2>
              <p className="ip-cartao__sub">Estas cinco colunas, com o nome no cabeçalho.</p>
            </div>
          </div>
          <ul className="ip-chips" aria-label="Colunas obrigatórias">
            {['Marca', 'Número', 'Loja', 'Cidade', 'UF'].map((c) => (
              <li key={c} className="ip-chip ip-chip--obrigatoria">
                {c}
              </li>
            ))}
          </ul>
        </section>
        <div className="ip-acoes">
          <button type="button" className="ip-botao ip-botao--secundario" onClick={p.onCancelar}>
            Cancelar
          </button>
          <button type="button" className="ip-botao ip-botao--primario" onClick={p.onOutroArquivo}>
            <Icone name="refresh" tamanho={16} />
            Escolher outro arquivo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ip-pilha">
      <CartaoArquivo
        nome={p.nomeArquivo}
        detalhe={`${p.detalheArquivo} · ${plural(p.visiveis, 'aba visível', 'abas visíveis')}`}
        acao={botaoOutro}
      />
      <section className="ip-cartao" aria-labelledby="ip-abas-titulo">
        <div className="ip-cartao__cab">
          <span className="ip-caixa-icone ip-caixa-icone--roxo" aria-hidden="true">
            <Icone name="layers" tamanho={20} />
          </span>
          <div>
            <h2 id="ip-abas-titulo" className="ip-cartao__titulo">
              Escolha a aba que tem as lojas
            </h2>
            <p className="ip-cartao__sub">Só as abas visíveis aparecem na lista.</p>
          </div>
        </div>
        <div role="radiogroup" aria-labelledby="ip-abas-titulo" className="ip-abas">
          {p.abas.map((aba) => (
            <label
              key={aba.nome}
              className={`ip-aba${p.escolhida === aba.nome ? ' ip-aba--escolhida' : ''}`}
            >
              <input
                type="radio"
                name="aba-planilha"
                className="ip-aba__radio"
                value={aba.nome}
                checked={p.escolhida === aba.nome}
                disabled={p.gerando}
                onChange={() => p.onEscolherAba(aba.nome)}
              />
              <span className="ip-aba__marca" aria-hidden="true" />
              <span className="ip-aba__texto">
                <b>{aba.nome}</b>
                <small>Aba visível · {plural(aba.linhas, 'linha', 'linhas')}</small>
              </span>
              <Icone name="arquivo" tamanho={18} />
            </label>
          ))}
        </div>
        <p className="ip-nota">
          <Icone name="eye-off" tamanho={16} />
          Abas ocultas não aparecem aqui e nunca são lidas.
          {p.abas.length < p.visiveis &&
            ' Abas visíveis sem as colunas obrigatórias também ficam de fora.'}
        </p>
      </section>
      {p.erro && (
        <div className="ip-aviso ip-aviso--perigo" role="alert">
          <Icone name="alert-triangle" tamanho={20} />
          <div>
            <b>Não foi possível gerar a prévia</b>
            <p>{p.erro}</p>
          </div>
        </div>
      )}
      <div className="ip-acoes">
        <button
          type="button"
          className="ip-botao ip-botao--secundario"
          disabled={p.gerando}
          onClick={p.onCancelar}
        >
          Cancelar
        </button>
        <button
          type="button"
          className="ip-botao ip-botao--primario"
          disabled={p.gerando || !p.escolhida}
          onClick={p.onVerPrevia}
        >
          <Icone name="arrow" tamanho={16} />
          {p.gerando ? 'Gerando prévia…' : 'Ver prévia'}
        </button>
      </div>
    </div>
  );
}

export default EscolhaAba;
