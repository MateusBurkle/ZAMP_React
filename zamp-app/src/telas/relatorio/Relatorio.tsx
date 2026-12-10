/**
 * Tela: Relatório
 * Rota: /relatorio (item "Relatório" no menu lateral). Gestão interna.
 * Referência: Figma aprovado em 10/12/2026, página "5.10 Relatório" (só desktop 1440, claro e
 * escuro, mais a folha A4 de impressão).
 *
 * Filtro De/Até (padrão: últimos 30 dias) e escopo "Geral" ou "Por loja". A folha é montada por
 * regras puras (utilitarios/relatorio-regras.ts) a partir do serviço de relatório. O botão
 * "Imprimir / Salvar PDF" usa window.print(); o CSS de impressão (relatorio.css) deixa só a
 * folha, em A4 retrato com fundo branco. A situação das lojas é a de hoje; o filtro vale só
 * para itens com data. Estados: carregando, erro, escopo sem loja, período inválido, vazio.
 */

import { useEffect, useMemo, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { carregarDadosRelatorio } from '../../servicos/relatorio-servico.ts';
import type { DadosRelatorio, EscopoRelatorio } from '../../tipos/relatorio.ts';
import { isoParaTexto, textoParaIso } from '../../utilitarios/checklist-regras.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import {
  AVISO_PERIODO,
  montarRelatorio,
  periodoPadrao,
  validarPeriodo,
} from '../../utilitarios/relatorio-regras.ts';
import FiltrosRelatorio from './FiltrosRelatorio.tsx';
import FolhaRelatorio from './FolhaRelatorio.tsx';
import '../ficha-loja/ficha-loja.css';
import '../checklist/checklist.css';
import '../agenda-fornecedores/agenda-fornecedores.css';
import './relatorio.css';

type Carga =
  { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; dados: DadosRelatorio };

export function Relatorio() {
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const [escopo, setEscopo] = useState<EscopoRelatorio>('geral');
  const [lojaId, setLojaId] = useState('');
  // "Hoje" fica fixo enquanto a tela está aberta (o relatório mostra "Gerado em" dessa data)
  const [hoje] = useState(hojeISOLocal);
  const padrao = useMemo(() => periodoPadrao(hoje), [hoje]);
  const [de, setDe] = useState(() => isoParaTexto(padrao.de));
  const [ate, setAte] = useState(() => isoParaTexto(padrao.ate));

  useEffect(() => {
    let ativo = true;
    carregarDadosRelatorio(hoje)
      .then((dados) => {
        if (ativo) setCarga({ estado: 'pronto', dados });
      })
      .catch(() => {
        if (ativo) setCarga({ estado: 'erro' });
      });
    return () => {
      ativo = false;
    };
  }, [hoje, tentativa]);

  const deIso = textoParaIso(de);
  const ateIso = textoParaIso(ate);
  const erroPeriodo = validarPeriodo(deIso ?? '', ateIso ?? '');
  // Não mostra o erro enquanto a data ainda está sendo digitada
  const digitando = (de.length > 0 && de.length < 10) || (ate.length > 0 && ate.length < 10);
  const personalizado = deIso !== padrao.de || ateIso !== padrao.ate;
  const lojasOrdenadas = useMemo(
    () =>
      carga.estado === 'pronto'
        ? [...carga.dados.lojas].sort((a, b) =>
            a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true }),
          )
        : [],
    [carga],
  );

  const relatorio = useMemo(() => {
    if (carga.estado !== 'pronto' || erroPeriodo) return null;
    if (escopo === 'loja' && !lojaId) return null;
    return montarRelatorio(carga.dados, {
      de: deIso as string,
      ate: ateIso as string,
      escopo,
      ...(escopo === 'loja' ? { lojaId } : {}),
    });
  }, [carga, erroPeriodo, escopo, lojaId, deIso, ateIso]);

  return (
    <section
      className="rel-tela"
      aria-labelledby="rel-titulo"
      aria-busy={carga.estado === 'carregando'}
    >
      <div className="rel-cabecalho">
        <div>
          <p className="ficha-eyebrow">Gestão interna</p>
          <h1 id="rel-titulo" className="rel-cabecalho__titulo">
            Relatório
          </h1>
          <p className="rel-cabecalho__sub">
            Situação das lojas e andamento da implantação, para consulta e impressão.
          </p>
        </div>
        <button
          type="button"
          className="ficha-botao ficha-botao--primario"
          disabled={!relatorio}
          onClick={() => window.print()}
        >
          <Icone name="impressora" tamanho={18} />
          Imprimir / Salvar PDF
        </button>
      </div>

      <div className="rel-controles">
        <FiltrosRelatorio
          de={de}
          ate={ate}
          erroPeriodo={digitando ? '' : erroPeriodo}
          personalizado={personalizado}
          escopo={escopo}
          lojas={lojasOrdenadas}
          lojaId={lojaId}
          onDe={setDe}
          onAte={setAte}
          onEscopo={(e) => {
            setEscopo(e);
            if (e === 'geral') setLojaId('');
          }}
          onLoja={setLojaId}
        />
        <p className="rel-aviso" role="note">
          <Icone name="info" tamanho={18} />
          {AVISO_PERIODO}
        </p>
      </div>

      <div className="rel-palco">
        {carga.estado === 'carregando' && (
          <p role="status" className="rel-mensagem">
            Carregando o relatório…
          </p>
        )}
        {carga.estado === 'erro' && (
          <div role="alert" className="rel-mensagem rel-mensagem--erro">
            <p>Não foi possível carregar os dados do relatório.</p>
            <button
              type="button"
              className="ficha-botao ficha-botao--secundario"
              onClick={() => {
                setCarga({ estado: 'carregando' });
                setTentativa((t) => t + 1);
              }}
            >
              Tentar novamente
            </button>
          </div>
        )}
        {carga.estado === 'pronto' && !relatorio && (
          <p className="rel-mensagem">
            {erroPeriodo
              ? 'Corrija o período para ver o relatório.'
              : 'Escolha uma loja para gerar o relatório por loja.'}
          </p>
        )}
        {relatorio && (
          <>
            {relatorio.periodoVazio && (
              <p className="rel-aviso rel-aviso--vazio" role="status">
                <Icone name="alert" tamanho={18} />
                Nenhum item com data entre {isoParaTexto(relatorio.de)} e{' '}
                {isoParaTexto(relatorio.ate)}. Amplie o período para ver prazos, chamados, agenda e
                inaugurações.
              </p>
            )}
            <FolhaRelatorio r={relatorio} />
          </>
        )}
      </div>
    </section>
  );
}

export default Relatorio;
