/** Estados "prévia preenchida" (c), "prévia com erros" (d) e "botão desabilitado" (k). */

import { useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { PreviaImportacao } from '../../servicos/importacao-servico.ts';
import type { ColunaPermitida } from '../../utilitarios/importacao-planilha.ts';
import CartaoArquivo from './CartaoArquivo.tsx';
import TabelaPrevia from './TabelaPrevia.tsx';
import {
  chipsReconhecidos,
  contarSobrescritas,
  filtrarLinhas,
  motivoIgnorada,
  plural,
  ROTULO_FILTRO,
  SUBTITULO_FILTRO,
  type FiltroPrevia,
} from './importar-planilha-utilitarios.ts';

interface PreviaImportacaoTelaProps {
  nomeArquivo: string;
  previa: PreviaImportacao;
  colunasLidas: readonly ColunaPermitida[];
  sobrescrever: Readonly<Record<number, boolean>>;
  onSobrescrever: (numeroLinha: number, marcado: boolean) => void;
  onImportar: () => void;
  onOutroArquivo: () => void;
  onCancelar: () => void;
}

export function PreviaImportacaoTela(p: PreviaImportacaoTelaProps) {
  const { previa } = p;
  const { totais } = previa;
  const [filtro, setFiltro] = useState<FiltroPrevia>('todas');
  const lidas = totais.novas + totais.atualizar + totais.erros + totais.ignoradas;
  const gravaveis = totais.novas + totais.atualizar;
  const visiveis = filtrarLinhas(previa.linhas, filtro);
  const chips = chipsReconhecidos(p.colunasLidas);
  const sobrescritas = contarSobrescritas(previa.linhas, p.sobrescrever);

  const alternar = (novo: FiltroPrevia) => setFiltro((atual) => (atual === novo ? 'todas' : novo));

  const kpis: Array<{
    chave: FiltroPrevia;
    rotulo: string;
    valor: number;
    nota: string;
    ponto?: string;
    perigo?: boolean;
  }> = [
    { chave: 'todas', rotulo: 'Linhas lidas', valor: lidas, nota: 'na aba escolhida' },
    {
      chave: 'nova',
      rotulo: 'Novas',
      valor: totais.novas,
      nota: 'serão criadas',
      ponto: 'sucesso',
    },
    {
      chave: 'atualizar',
      rotulo: 'A atualizar',
      valor: totais.atualizar,
      nota: 'lojas que já existem',
      ponto: 'info',
    },
    {
      chave: 'erro',
      rotulo: 'Com erro',
      valor: totais.erros,
      nota: totais.erros === 0 ? 'nenhuma linha com erro' : 'não entram na importação',
      ponto: 'perigo',
      perigo: totais.erros > 0,
    },
    {
      chave: 'ignorada',
      rotulo: 'Ignoradas',
      valor: totais.ignoradas,
      nota: 'em branco ou repetidas',
      ponto: 'neutro',
    },
  ];

  const resumoBarra = [
    plural(totais.novas, 'nova', 'novas'),
    `${totais.atualizar} a atualizar`,
    plural(totais.ignoradas, 'ignorada', 'ignoradas'),
    totais.erros > 0 ? `${totais.erros} com erro (não entram)` : '0 com erro',
  ].join(' · ');

  return (
    <div className="ip-pilha">
      <CartaoArquivo
        nome={p.nomeArquivo}
        detalhe={`Aba ${previa.aba} · ${plural(lidas, 'linha lida', 'linhas lidas')} · lido no navegador`}
      />

      <section className="ip-kpis" aria-label="Resumo da prévia">
        {kpis.map((k) => (
          <button
            key={k.chave}
            type="button"
            className="ip-kpi rd-kpi rd-kpi-filtro"
            aria-pressed={filtro === k.chave}
            aria-label={`${k.rotulo}: ${k.valor}. ${k.chave === 'todas' ? 'Mostrar todas as linhas' : `Filtrar linhas: ${k.rotulo.toLowerCase()}`}`}
            onClick={() => (k.chave === 'todas' ? setFiltro('todas') : alternar(k.chave))}
          >
            <span className="ip-kpi__rotulo">
              {k.ponto && <i className={`ip-ponto ip-ponto--${k.ponto}`} aria-hidden="true" />}
              {k.rotulo}
            </span>
            <b className={`ip-kpi__valor${k.perigo ? ' ip-kpi__valor--perigo' : ''}`}>{k.valor}</b>
            <span className="ip-kpi__nota">{k.nota}</span>
          </button>
        ))}
      </section>

      {totais.erros > 0 && (
        <div className="ip-aviso ip-aviso--alerta" role="status">
          <Icone name="alert-triangle" tamanho={20} />
          <div>
            <b>
              {plural(
                totais.erros,
                'linha com erro não será importada',
                'linhas com erro não serão importadas',
              )}
            </b>
            <p>
              Corrija a planilha e escolha o arquivo de novo, ou importe só{' '}
              {gravaveis === 1 ? 'a linha válida' : `as ${gravaveis} linhas válidas`}.
            </p>
          </div>
        </div>
      )}

      <div className="ip-duas-colunas">
        <section className="ip-cartao" aria-labelledby="ip-reconhecidas-titulo">
          <div className="ip-cartao__cab">
            <span className="ip-caixa-icone ip-caixa-icone--roxo" aria-hidden="true">
              <Icone name="columns" tamanho={20} />
            </span>
            <div>
              <h2 id="ip-reconhecidas-titulo" className="ip-cartao__titulo">
                Colunas reconhecidas
              </h2>
              <p className="ip-cartao__sub">
                {plural(chips.length, 'coluna será lida', 'colunas serão lidas')} · obrigatórias em
                destaque
              </p>
            </div>
          </div>
          <ul className="ip-chips" aria-label="Colunas reconhecidas">
            {chips.map((c) => (
              <li
                key={c.rotulo}
                className={`ip-chip${c.obrigatoria ? ' ip-chip--obrigatoria' : ' ip-chip--lida'}`}
              >
                <Icone name="check" tamanho={16} />
                {c.rotulo}
              </li>
            ))}
            {previa.colunasEmBreve.map((c) => (
              <li key={c} className="ip-chip ip-chip--breve">
                {c === 'CEP' ? c : c.charAt(0) + c.slice(1).toLowerCase()}
                <small>em breve</small>
              </li>
            ))}
          </ul>
        </section>

        <section className="ip-cartao" aria-labelledby="ip-ignoradas-titulo">
          <div className="ip-cartao__cab">
            <span className="ip-caixa-icone ip-caixa-icone--roxo" aria-hidden="true">
              <Icone name="eye-off" tamanho={20} />
            </span>
            <div>
              <h2 id="ip-ignoradas-titulo" className="ip-cartao__titulo">
                Colunas ignoradas
              </h2>
              <p className="ip-cartao__sub">
                Só o nome da coluna aparece. Nenhum valor é lido nem mostrado.
              </p>
            </div>
          </div>
          {previa.colunasIgnoradas.length === 0 ? (
            <p className="ip-como__texto">Nenhuma coluna ignorada nesta aba.</p>
          ) : (
            <ul className="ip-chips" aria-label="Colunas ignoradas">
              {previa.colunasIgnoradas.map((c) => (
                <li key={c.nome} className="ip-chip ip-chip--ignorada">
                  <Icone name="eye-off" tamanho={16} />
                  {c.nome}
                  <small>{motivoIgnorada(c)}</small>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="ip-cartao" aria-labelledby="ip-previa-titulo">
        <div className="ip-cartao__cab">
          <span className="ip-caixa-icone ip-caixa-icone--roxo" aria-hidden="true">
            <Icone name="table" tamanho={20} />
          </span>
          <div>
            <h2 id="ip-previa-titulo" className="ip-cartao__titulo">
              Prévia da importação
            </h2>
            <p className="ip-cartao__sub">
              {filtro === 'todas'
                ? `Mostrando as ${previa.linhas.length} linhas · role a lista para ver as demais`
                : SUBTITULO_FILTRO[filtro]}
            </p>
          </div>
        </div>

        {filtro !== 'todas' && (
          <div className="ip-filtro-ativo">
            <button
              type="button"
              className="ip-filtro-chip"
              aria-label={`Remover o filtro ${ROTULO_FILTRO[filtro]}`}
              onClick={() => setFiltro('todas')}
            >
              {ROTULO_FILTRO[filtro]} {visiveis.length}
            </button>
            <span>
              Mostrando {visiveis.length} de {previa.linhas.length} linhas · clique em Linhas lidas
              para ver todas
            </span>
          </div>
        )}

        {(filtro === 'todas' || filtro === 'atualizar') && (
          <div className="ip-aviso ip-aviso--info ip-aviso--compacto">
            <Icone name="info" tamanho={20} />
            <div>
              <b>Como a importação trata lojas que já existem</b>
              <p>
                A chave é marca + número da loja. Em linhas Atualizar, só campos vazios são
                preenchidos. Para trocar um valor existente, marque Sobrescrever na linha.
              </p>
            </div>
          </div>
        )}

        {visiveis.length === 0 ? (
          <p className="ip-vazio" role="status">
            Nenhuma linha nesta situação.
          </p>
        ) : (
          <TabelaPrevia
            linhas={visiveis}
            sobrescrever={p.sobrescrever}
            onSobrescrever={p.onSobrescrever}
          />
        )}
      </section>

      <section className="ip-cartao ip-barra" aria-label="Ações da importação">
        <div className="ip-barra__texto">
          <b>
            {gravaveis === 0
              ? 'Nenhuma linha válida para importar'
              : `${plural(gravaveis, 'loja será gravada', 'lojas serão gravadas')}`}
          </b>
          <p>
            {resumoBarra}
            {sobrescritas > 0 &&
              ` · ${plural(sobrescritas, 'linha com Sobrescrever', 'linhas com Sobrescrever')}`}
          </p>
        </div>
        <div className="ip-barra__acoes">
          <button type="button" className="ip-botao ip-botao--secundario" onClick={p.onCancelar}>
            Cancelar
          </button>
          <button type="button" className="ip-botao ip-botao--neutro" onClick={p.onOutroArquivo}>
            <Icone name="refresh" tamanho={16} />
            Escolher outro arquivo
          </button>
          <button
            type="button"
            className="ip-botao ip-botao--primario"
            disabled={gravaveis === 0}
            onClick={p.onImportar}
          >
            <Icone name="check" tamanho={16} />
            Importar {plural(gravaveis, 'loja', 'lojas')}
          </button>
        </div>
      </section>
    </div>
  );
}

export default PreviaImportacaoTela;
