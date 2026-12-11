/**
 * Tela: Regras de prazo por fornecedor
 * Rota: /regras-prazo (sem item no menu; links na ficha da loja e na agenda de fornecedores).
 * Referência: Figma aprovado, páginas "5.6 Regras de prazo" e "5.3d Regras de prazo (HORSE)"
 * (https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp).
 *
 * Abre em modo global (regras padrão). Vinda da ficha/agenda, abre com a loja selecionada
 * (seletor na "Prévia dos prazos", ao fim; ajustes valem só para ela). Ordem: aviso, banners,
 * KPIs, cartões Prazo de envio da HORSE (e-Deploy; padrão D-9) e Validade, tabela de regras e prévia. Prazo = inauguração menos N dias
 * úteis (calendário nacional). Estados: carregando, erro (Tentar novamente), vazio e preenchido.
 */

import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { listarAgendamentosDaLoja, obterCatalogoAgenda } from '../../servicos/agenda-servico.ts';
import { obterChecklistDaLoja, restaurarPrazoCalculado } from '../../servicos/checklist-servico.ts';
import { listarLojas } from '../../servicos/lojas-servico.ts';
import {
  obterEstadoRegras,
  obterPrazosDaLoja,
  prazoDaChave,
  recalcularCronograma,
  type PrazosDaLoja,
} from '../../servicos/regras-prazo-servico.ts';
import type { EstadoRegras } from '../../tipos/regras-prazo.ts';
import type { Loja } from '../../tipos/loja.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import {
  CHAVE_EDEPLOY,
  CHAVE_VALIDADE,
  chaveFornecedor,
  contarRecalculo,
  resolverRegra,
  validoAte,
} from '../../utilitarios/prazo-regras.ts';
import CartaoFicha from '../ficha-loja/CartaoFicha.tsx';
import { tituloDaLoja } from '../ficha-loja/ficha-loja-utilitarios.ts';
import { ConfirmarRecalculo, ConfirmarRestaurarPrazo } from './DialogosConfirmacao.tsx';
import EsqueletoRegras from './EsqueletoRegras.tsx';
import FormularioRegra from './FormularioRegra.tsx';
import { BannerAviso, CaixaComoFunciona, CartaoEspecial, KpisRegras } from './PartesRegras.tsx';
import PreviaPrazos, { type LinhaPrevia } from './PreviaPrazos.tsx';
import TabelaRegras from './TabelaRegras.tsx';
import {
  areaDaRegra,
  juntarLista,
  lerOrigemRegras,
  listarDefinicoes,
  type DefinicaoRegra,
} from './regras-prazo-utilitarios.ts';
import '../ficha-loja/ficha-loja.css';
import '../ficha-loja/ficha-loja-dialogos.css';
import '../checklist/checklist.css';
import './regras-prazo.css';

interface Dados {
  lojas: Loja[];
  fornecedores: string[];
  estado: EstadoRegras;
  /** Só com loja selecionada */
  prazos?: PrazosDaLoja;
  /** Chaves com prazo ajustado à mão na loja (checklist com prazo; fornecedor com data) */
  manuais: ReadonlyMap<string, ManualDaLoja>;
}

interface ManualDaLoja {
  /** Prazo digitado à mão (só item do checklist) */
  data?: string;
  /** Há como restaurar o prazo calculado (item do checklist) */
  restauravel: boolean;
}

type Carga = { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; dados: Dados };

type Dialogo =
  | { tipo: 'editar'; regra: Pick<DefinicaoRegra, 'chave' | 'titulo'>; area?: string }
  | { tipo: 'restaurar'; linha: LinhaPrevia }
  | { tipo: 'recalcular' };

const TITULO_EDEPLOY = 'Prazo de envio da HORSE (e-Deploy)';
const TITULO_VALIDADE = 'Validade do cronograma';

async function carregar(lojaId: string): Promise<Dados> {
  const [lojas, catalogo, estado] = await Promise.all([
    listarLojas(),
    obterCatalogoAgenda(),
    obterEstadoRegras(),
  ]);
  const loja = lojas.find((l) => l.id === lojaId);
  if (!loja) return { lojas, fornecedores: catalogo.fornecedores, estado, manuais: new Map() };
  const [prazos, itens, agendamentos] = await Promise.all([
    obterPrazosDaLoja(loja.id, loja.inauguracao),
    obterChecklistDaLoja(loja.id),
    listarAgendamentosDaLoja(loja.id),
  ]);
  const manuais = new Map<string, ManualDaLoja>([
    ...agendamentos
      .filter((a) => a.data)
      .map((a): [string, ManualDaLoja] => [chaveFornecedor(a.fornecedor), { restauravel: false }]),
    ...itens
      .filter((i) => i.prazo)
      .map((i): [string, ManualDaLoja] => [i.id, { data: i.prazo, restauravel: true }]),
  ]);
  return { lojas, fornecedores: catalogo.fornecedores, estado: prazos.estado, prazos, manuais };
}

function RegrasPrazoConteudo() {
  const estadoRota = useLocation().state;
  const [parametros] = useSearchParams();
  const origem = lerOrigemRegras(estadoRota, parametros.get('loja'));
  const [lojaId, setLojaId] = useState(origem.lojaId ?? '');
  const [versao, setVersao] = useState(0);
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const [dispensados, setDispensados] = useState<ReadonlySet<string>>(new Set());
  const [mostrarTudo, setMostrarTudo] = useState(false);
  const hoje = hojeISOLocal();

  useEffect(() => {
    let ativo = true;
    carregar(lojaId)
      .then((dados) => {
        if (ativo) setCarga({ estado: 'pronto', dados });
      })
      .catch(() => {
        if (ativo) setCarga({ estado: 'erro' });
      });
    return () => {
      ativo = false;
    };
  }, [lojaId, versao]);

  const recarregar = (mostrarEsqueleto = false) => {
    if (mostrarEsqueleto) setCarga({ estado: 'carregando' });
    setVersao((v) => v + 1);
  };

  const dados = carga.estado === 'pronto' ? carga.dados : null;
  const loja = dados?.lojas.find((l) => l.id === lojaId);
  const prazos = loja ? dados?.prazos : undefined;
  const tituloLoja = loja ? tituloDaLoja(loja) : '';

  const voltar = origem.lojaId ? (
    <Link
      to={`/lojas/${encodeURIComponent(origem.lojaId)}`}
      state={origem.origemFicha ? { origem: origem.origemFicha } : undefined}
      className="ficha-voltar"
    >
      <Icone name="back" tamanho={16} />
      Voltar para a ficha da loja
    </Link>
  ) : origem.daAgenda ? (
    <Link to="/agenda-fornecedores" className="ficha-voltar">
      <Icone name="back" tamanho={16} />
      Voltar para a agenda de fornecedores
    </Link>
  ) : (
    <Link to="/" className="ficha-voltar">
      <Icone name="back" tamanho={16} />
      Voltar ao Início
    </Link>
  );

  const cabecalho = (
    <header className="ficha-cabecalho">
      {voltar}
      <div className="ficha-cabecalho__texto">
        <p className="ficha-eyebrow">Prazos de abertura</p>
        <h1 className="ficha-titulo">Regras de prazo</h1>
        <p className="ficha-local">
          Quantos dias úteis antes da inauguração cada item ou fornecedor precisa estar pronto.
        </p>
      </div>
    </header>
  );

  if (carga.estado === 'carregando') {
    return (
      <div className="ficha-loja ck-tela" aria-busy="true">
        {cabecalho}
        <p role="status" className="rp-carregando">
          Carregando regras de prazo…
        </p>
        <EsqueletoRegras />
      </div>
    );
  }

  if (carga.estado === 'erro' || !dados) {
    return (
      <div className="ficha-loja ck-tela" aria-busy="false">
        {cabecalho}
        <section className="rp-centro rp-centro--erro" role="alert">
          <span className="rp-caixa-icone rp-caixa-icone--perigo" aria-hidden="true">
            <Icone name="alert" tamanho={20} />
          </span>
          <h2 className="ficha-h2">Não foi possível carregar as regras de prazo</h2>
          <p>
            Ocorreu um problema ao buscar as regras. Nada foi alterado nas regras já salvas. Confira
            a conexão e tente novamente.
          </p>
          <button
            type="button"
            className="ficha-botao ficha-botao--primario"
            onClick={() => recarregar(true)}
          >
            <Icone name="refresh" tamanho={18} />
            Tentar novamente
          </button>
        </section>
      </div>
    );
  }

  const { estado, manuais } = dados;
  const definicoes = listarDefinicoes(dados.fornecedores);
  const resolver = (chave: string) => resolverRegra(estado, chave, loja?.id);
  const dataDe = (chave: string) => (prazos ? prazoDaChave(prazos, chave).data : null);

  const algumDefinido =
    Object.keys(estado.globais).length > 0 ||
    Object.values(estado.porLoja).some((m) => Object.keys(m).length > 0);

  if (!algumDefinido && !mostrarTudo) {
    return (
      <div className="ficha-loja ck-tela" aria-busy="false">
        {cabecalho}
        <CaixaComoFunciona />
        <section className="rp-centro rp-centro--vazio">
          <span className="rp-caixa-icone rp-caixa-icone--roxo" aria-hidden="true">
            <Icone name="clock" tamanho={20} />
          </span>
          <h2 className="ficha-h2">Defina as regras de prazo</h2>
          <p>
            Nenhuma regra de prazo foi definida ainda. Informe quantos dias úteis antes da
            inauguração cada item do checklist e cada fornecedor da agenda precisa estar pronto. Sem
            regra, o prazo não é calculado.
          </p>
          <button
            type="button"
            className="ficha-botao ficha-botao--primario"
            onClick={() => setMostrarTudo(true)}
          >
            Definir regras de prazo
          </button>
        </section>
      </div>
    );
  }

  const linhas = definicoes.map((d) => ({
    definicao: d,
    regra: resolver(d.chave),
    padrao: estado.globais[d.chave],
  }));
  const eDeploy = resolver(CHAVE_EDEPLOY);
  // Valor global vigente (sem ajuste de loja): padrão D-9 ou o global gravado
  const eDeployGlobal = resolverRegra(estado, CHAVE_EDEPLOY);
  const validade = resolver(CHAVE_VALIDADE);

  // Indicadores
  const semPrazo = linhas.filter((l) => l.regra.dias === undefined).length;
  // O prazo de envio da HORSE nunca é indefinido (padrão D-9): não entra em "Sem prazo"
  const partesSemPrazo = [
    ...(validade.dias === undefined ? ['validade'] : []),
    ...(semPrazo > 0 ? [`${semPrazo} ${semPrazo === 1 ? 'regra' : 'regras'}`] : []),
  ];
  const ajustadas = linhas.filter((l) => l.regra.origem === 'loja').length;
  const kpis = [
    {
      icone: 'list',
      tom: 'roxo',
      rotulo: 'Regras',
      valor: linhas.length,
      detalhe: 'itens e fornecedores',
    },
    {
      icone: 'sliders',
      tom: 'roxo',
      rotulo: 'Padrão',
      valor: linhas.filter((l) => l.regra.origem === 'padrao').length,
      detalhe: 'valem para todas as lojas',
    },
    {
      icone: 'pencil',
      tom: 'azul',
      rotulo: 'Ajustadas',
      valor: ajustadas,
      detalhe: loja ? 'nesta loja' : 'escolha uma loja abaixo',
    },
    {
      icone: 'alert',
      tom: 'ambar',
      rotulo: 'Sem prazo',
      valor: partesSemPrazo.length,
      detalhe: partesSemPrazo.length > 0 ? juntarLista(partesSemPrazo) : 'tudo definido',
      alerta: partesSemPrazo.length > 0,
    },
  ] as const;

  // Recálculo e banners
  const chavesComRegra = [...definicoes.map((d) => d.chave), CHAVE_EDEPLOY].filter(
    (c) => resolver(c).dias !== undefined,
  );
  const contagem = contarRecalculo(chavesComRegra, new Set(manuais.keys()));
  const mudou = Boolean(
    loja && prazos && prazos.inauguracaoMudou && loja.inauguracao && prazos.cronograma,
  );
  const desatualizado = Boolean(loja && prazos?.desatualizado);
  const chaveBanner = (tipo: string) => `${tipo}:${lojaId}`;

  // Prévia dos prazos: regras definidas por data (a da HORSE sempre, pois tem padrão D-9)
  const linhasPrevia: LinhaPrevia[] = [
    ...definicoes
      .filter((d) => resolver(d.chave).dias !== undefined)
      .map((d) => ({ chave: d.chave, titulo: d.titulo })),
    { chave: CHAVE_EDEPLOY, titulo: TITULO_EDEPLOY },
  ]
    .map((r) => {
      const manual = manuais.get(r.chave);
      return {
        ...r,
        dias: resolver(r.chave).dias,
        calculado: dataDe(r.chave),
        seloOrigem: r.chave === CHAVE_EDEPLOY ? eDeploy.origem : undefined,
        manual: manual?.data,
        restauravel: manual?.restauravel,
      };
    })
    .sort((a, b) => {
      const da = a.manual ?? a.calculado ?? '9999';
      const db = b.manual ?? b.calculado ?? '9999';
      return da.localeCompare(db);
    });

  const abrirEdicao = (regra: Pick<DefinicaoRegra, 'chave' | 'titulo'>, area?: string) =>
    setDialogo({ tipo: 'editar', regra, area });

  const calculadoEm = prazos?.cronograma?.calculadoEm;
  const validoAteTexto =
    calculadoEm && validade.dias !== undefined
      ? isoParaTexto(validoAte(calculadoEm, validade.dias))
      : '';
  const dataEDeploy = dataDe(CHAVE_EDEPLOY);

  return (
    <div className="ficha-loja ck-tela" aria-busy="false">
      {cabecalho}
      <CaixaComoFunciona />

      {mudou && loja && prazos?.cronograma && !dispensados.has(chaveBanner('mudou')) && (
        <BannerAviso
          titulo="Recalcular prazos?"
          texto={`A inauguração da ${tituloLoja} mudou de ${isoParaTexto(prazos.cronograma.inauguracao)} para ${isoParaTexto(loja.inauguracao)}. Só os prazos não ajustados à mão serão atualizados; os ajustados manualmente continuam como estão.`}
          rotuloAcao="Recalcular prazos"
          onAcao={() => setDialogo({ tipo: 'recalcular' })}
          onDispensar={() => setDispensados((d) => new Set(d).add(chaveBanner('mudou')))}
        />
      )}
      {desatualizado && prazos?.cronograma && !dispensados.has(chaveBanner('velho')) && (
        <BannerAviso
          titulo="Cronograma desatualizado"
          texto={`O cronograma da ${tituloLoja} foi gerado em ${isoParaTexto(prazos.cronograma.calculadoEm)} e a validade de ${prazos.validade ?? ''} dias terminou em ${validoAteTexto}. Recalcule para atualizar os prazos; os ajustados manualmente continuam como estão.`}
          rotuloAcao="Recalcular"
          onAcao={() => setDialogo({ tipo: 'recalcular' })}
          onDispensar={() => setDispensados((d) => new Set(d).add(chaveBanner('velho')))}
        />
      )}

      <KpisRegras kpis={kpis} />

      <div className="rp-especiais">
        <CartaoEspecial
          icone="send"
          titulo={TITULO_EDEPLOY}
          subtitulo="Vale para Burger King e Subway. O prazo é contado em dias úteis antes da inauguração."
          nota="Starbucks segue o fluxo Netlogic, sem esse prazo."
          regra={eDeploy}
          sufixo="dias úteis"
          formatoD
          padraoGlobal={eDeployGlobal.dias}
          rotuloDefinir="Definir prazo"
          rotuloEditar="Editar prazo"
          extra={
            loja && eDeploy.dias !== undefined && dataEDeploy ? (
              <p className="rp-previa-texto">
                Prazo calculado para {tituloLoja}: {isoParaTexto(dataEDeploy)}
              </p>
            ) : undefined
          }
          onEditar={() => abrirEdicao({ chave: CHAVE_EDEPLOY, titulo: TITULO_EDEPLOY })}
        />
        <CartaoEspecial
          icone="shield-check"
          titulo={TITULO_VALIDADE}
          subtitulo="Dias corridos, valor global"
          regra={validade}
          sufixo="dias corridos"
          rotuloDefinir="Definir validade"
          rotuloEditar="Editar validade"
          aviso={
            validade.dias === undefined
              ? 'Defina a validade para ativar o aviso de cronograma desatualizado.'
              : undefined
          }
          situacao={
            validade.dias === undefined || !calculadoEm
              ? undefined
              : desatualizado
                ? { rotulo: 'Situação atual:', texto: 'Cronograma desatualizado', tom: 'ambar' }
                : { rotulo: 'Situação atual:', texto: 'Cronograma válido', tom: 'ok' }
          }
          extra={
            loja && calculadoEm && validade.dias !== undefined ? (
              <p className="rp-previa-texto">
                {desatualizado
                  ? `Cronograma gerado em ${isoParaTexto(calculadoEm)} · validade terminou em ${validoAteTexto}.`
                  : `Calculado em ${isoParaTexto(calculadoEm)} · válido até ${validoAteTexto}`}
              </p>
            ) : undefined
          }
          onEditar={() => abrirEdicao({ chave: CHAVE_VALIDADE, titulo: TITULO_VALIDADE })}
          onRevisar={desatualizado ? () => setDialogo({ tipo: 'recalcular' }) : undefined}
        />
      </div>

      <CartaoFicha
        id="regras-lista"
        icone="sliders"
        tom="roxo"
        titulo="Regras por item e fornecedor"
        acao={
          <span className="rp-contador">
            {linhas.length} {linhas.length === 1 ? 'regra' : 'regras'}
          </span>
        }
      >
        <p className="rp-descricao">
          Dias úteis antes da inauguração, pelo calendário brasileiro (feriados nacionais).
          &ldquo;Ajustada nesta loja&rdquo; mostra o padrão ao lado.
        </p>
        <TabelaRegras
          linhas={linhas}
          onEditar={(d) => abrirEdicao({ chave: d.chave, titulo: d.titulo }, areaDaRegra(d))}
        />
      </CartaoFicha>

      <PreviaPrazos
        lojas={dados.lojas}
        loja={loja}
        linhas={linhasPrevia}
        hoje={hoje}
        origemFicha={origem.origemFicha}
        onLoja={setLojaId}
        onRestaurar={(linha) => setDialogo({ tipo: 'restaurar', linha })}
      />

      {dialogo?.tipo === 'editar' && (
        <FormularioRegra
          regra={dialogo.regra}
          area={dialogo.area}
          dias={resolver(dialogo.regra.chave).dias}
          origem={resolver(dialogo.regra.chave).origem}
          padraoVigente={dialogo.regra.chave === CHAVE_EDEPLOY ? eDeployGlobal.dias : undefined}
          loja={
            loja ? { id: loja.id, titulo: tituloLoja, inauguracao: loja.inauguracao } : undefined
          }
          onCancelar={() => setDialogo(null)}
          onSalvo={() => {
            setDialogo(null);
            recarregar();
          }}
        />
      )}
      {dialogo?.tipo === 'restaurar' && loja && dialogo.linha.manual && dialogo.linha.calculado && (
        <ConfirmarRestaurarPrazo
          titulo={dialogo.linha.titulo}
          tituloLoja={tituloLoja}
          prazoAtual={dialogo.linha.manual}
          prazoCalculado={dialogo.linha.calculado}
          onCancelar={() => setDialogo(null)}
          onConfirmar={async () => {
            await restaurarPrazoCalculado(loja.id, dialogo.linha.chave);
            setDialogo(null);
            recarregar();
          }}
        />
      )}
      {dialogo?.tipo === 'recalcular' && loja?.inauguracao && (
        <ConfirmarRecalculo
          contagem={contagem}
          tituloLoja={tituloLoja}
          inauguracaoAntiga={prazos?.cronograma?.inauguracao}
          inauguracaoNova={loja.inauguracao}
          onCancelar={() => setDialogo(null)}
          onConfirmar={async () => {
            await recalcularCronograma(loja.id, loja.inauguracao ?? '', hoje);
            setDialogo(null);
            recarregar();
          }}
        />
      )}
    </div>
  );
}

export default RegrasPrazoConteudo;
