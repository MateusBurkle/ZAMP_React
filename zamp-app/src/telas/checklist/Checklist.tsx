/**
 * Tela: Checklist de abertura
 * Rota: /lojas/:id/checklist (sem item no menu; aberta pelo link "Ver checklist completo" do
 * cartão Checklist da ficha da loja).
 * Referência: Figma aprovado em 08/12/2026, página "5.2 Checklist de abertura"
 * (https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp).
 *
 * Modelo único de 9 itens por loja (serviço de checklist, gravação no navegador). Situação
 * editada na linha; prazo e observação no modal "Editar item". Estados: preenchido, vazio
 * (ação "Gerar checklist"), carregando e erro ("Loja não encontrada").
 */

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import {
  atualizarSituacaoItem,
  contarChamadosLigados,
  gerarChecklist,
  obterChecklistDaLoja,
  restaurarPrazoCalculado,
} from '../../servicos/checklist-servico.ts';
import {
  obterPrazosDaLoja,
  prazoDaChave,
  type PrazosDaLoja,
} from '../../servicos/regras-prazo-servico.ts';
import { obterLoja } from '../../servicos/lojas-servico.ts';
import type { ItemChecklist, SituacaoChecklist } from '../../tipos/ficha-loja.ts';
import type { Loja } from '../../tipos/loja.ts';
import { lerItemEmDestaque, lerVoltarAoMapa } from '../../utilitarios/alertas-regras.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import CartaoFicha, { EstadoVazioCartao } from '../ficha-loja/CartaoFicha.tsx';
import { DESTINO_VOLTAR, lerOrigem, tituloDaLoja } from '../ficha-loja/ficha-loja-utilitarios.ts';
import CabecalhoChecklist from './CabecalhoChecklist.tsx';
import ConfirmarExclusaoChecklist from './ConfirmarExclusaoChecklist.tsx';
import EsqueletoChecklist from './EsqueletoChecklist.tsx';
import { ConfirmarRestaurarPrazo } from '../regras-prazo/DialogosConfirmacao.tsx';
import FormularioItem from './FormularioItem.tsx';
import KpisChecklist from './KpisChecklist.tsx';
import ListaChecklist from './ListaChecklist.tsx';
import '../ficha-loja/ficha-loja.css';
import '../ficha-loja/ficha-loja-dialogos.css';
import './checklist.css';

interface Dados {
  loja: Loja;
  itens: ItemChecklist[];
  chamados: number;
  /** Regras de prazo da loja (5.6) */
  prazos: PrazosDaLoja;
}

type Carga =
  { estado: 'carregando' } | { estado: 'naoEncontrada' } | { estado: 'pronto'; dados: Dados };

type Dialogo =
  | { tipo: 'editar'; item: ItemChecklist }
  | { tipo: 'restaurar'; item: ItemChecklist }
  | { tipo: 'excluir' };

async function carregar(id: string): Promise<Dados | null> {
  const loja = await obterLoja(id);
  if (!loja) return null;
  const [itens, chamados, prazos] = await Promise.all([
    obterChecklistDaLoja(id),
    contarChamadosLigados(id),
    obterPrazosDaLoja(id, loja.inauguracao),
  ]);
  return { loja, itens, chamados, prazos };
}

const ITENS_DO_MODELO =
  'e-mail da loja, documento do ambiente, IP, ID SiTef, links, separação de equipamentos, celular, notebook e impressora (Simpress)';

function ChecklistConteudo({ id }: { id: string }) {
  const estadoNav = useLocation().state;
  const origem = lerOrigem(estadoNav);
  const voltarAoMapa = lerVoltarAoMapa(estadoNav);
  const itemEmDestaque = lerItemEmDestaque(estadoNav);
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const [ocupados, setOcupados] = useState<ReadonlySet<string>>(new Set());
  const [erro, setErro] = useState('');
  const [gerando, setGerando] = useState(false);
  const botaoGerar = useRef<HTMLButtonElement>(null);
  const hoje = hojeISOLocal();

  useEffect(() => {
    let ativo = true;
    carregar(id)
      .then((dados) => {
        if (ativo) setCarga(dados ? { estado: 'pronto', dados } : { estado: 'naoEncontrada' });
      })
      .catch(() => {
        if (ativo) setCarga({ estado: 'naoEncontrada' });
      });
    return () => {
      ativo = false;
    };
  }, [id]);

  if (carga.estado === 'naoEncontrada') {
    return (
      <section className="ficha-loja ficha-loja--erro" aria-labelledby="checklist-erro-titulo">
        <h1 id="checklist-erro-titulo" className="ficha-titulo">
          Loja não encontrada
        </h1>
        <p className="ficha-local">
          A loja acessada não existe ou foi removida. Confira o endereço ou volte para a lista de
          lojas.
        </p>
        <p className="ficha-erro__acoes">
          <Link to={DESTINO_VOLTAR.mapa.para} className="ficha-link">
            <Icone name="back" tamanho={16} />
            {DESTINO_VOLTAR.mapa.rotulo}
          </Link>
          <Link to={DESTINO_VOLTAR.implantacoes.para} className="ficha-link">
            Ir para Implantações
            <Icone name="arrow" tamanho={16} />
          </Link>
        </p>
      </section>
    );
  }

  if (carga.estado === 'carregando') {
    return (
      <div className="ficha-loja ck-tela" aria-busy="true">
        <CabecalhoChecklist lojaId={id} origem={origem} voltarAoMapa={voltarAoMapa} />
        <p role="status" className="somente-leitor">
          Carregando os itens do checklist…
        </p>
        <EsqueletoChecklist />
      </div>
    );
  }

  const { loja, itens, chamados } = carga.dados;
  const gerado = itens.length > 0;
  const atualizar = (parcial: Partial<Dados>) =>
    setCarga((atual) =>
      atual.estado === 'pronto'
        ? { estado: 'pronto', dados: { ...atual.dados, ...parcial } }
        : atual,
    );

  const trocarItem = (novo: ItemChecklist) =>
    setCarga((atual) =>
      atual.estado === 'pronto'
        ? {
            estado: 'pronto',
            dados: {
              ...atual.dados,
              itens: atual.dados.itens.map((i) => (i.id === novo.id ? novo : i)),
            },
          }
        : atual,
    );

  const mudarSituacao = async (item: ItemChecklist, situacao: SituacaoChecklist) => {
    if (situacao === item.situacao) return;
    setErro('');
    setOcupados((o) => new Set(o).add(item.id));
    try {
      trocarItem(await atualizarSituacaoItem(id, item.id, situacao));
    } catch {
      setErro(`Não foi possível salvar a situação de "${item.titulo}". Tente novamente.`);
    } finally {
      setOcupados((o) => {
        const novo = new Set(o);
        novo.delete(item.id);
        return novo;
      });
    }
  };

  const gerar = async () => {
    setGerando(true);
    setErro('');
    try {
      atualizar({ itens: await gerarChecklist(id, hoje) });
    } catch {
      setErro('Não foi possível gerar o checklist. Tente novamente.');
    } finally {
      setGerando(false);
    }
  };

  const titulo = tituloDaLoja(loja);
  const { prazos } = carga.dados;
  // Para KPIs e selos, o prazo vale: o digitado à mão ou, na falta dele, o calculado pela regra
  const itensEfetivos = itens.map((i) => {
    const calculado = i.prazo ? null : prazoDaChave(prazos, i.id).data;
    return calculado ? { ...i, prazo: calculado } : i;
  });
  const cronogramaPendente = prazos.inauguracaoMudou || prazos.desatualizado;

  return (
    <div className="ficha-loja ck-tela" aria-busy="false">
      <CabecalhoChecklist
        lojaId={id}
        origem={origem}
        voltarAoMapa={voltarAoMapa}
        loja={loja}
        onExcluir={gerado ? () => setDialogo({ tipo: 'excluir' }) : undefined}
      />
      <KpisChecklist itens={itensEfetivos} hoje={hoje} />
      {gerado && cronogramaPendente && (
        <p role="status" className="ck-aviso-cronograma">
          <Icone name="alert" tamanho={16} />
          <span>
            {prazos.inauguracaoMudou
              ? 'A inauguração mudou: os prazos calculados ainda usam a data anterior.'
              : 'Cronograma desatualizado: a validade dos prazos calculados terminou.'}{' '}
            <Link to="/regras-prazo" state={{ lojaId: id, origem }} className="ficha-link">
              Recalcular prazos
            </Link>
          </span>
        </p>
      )}
      <CartaoFicha
        id="checklist-itens"
        icone="clipboard-check"
        tom="verde"
        titulo="Itens do checklist"
      >
        {gerado ? (
          <ListaChecklist
            lojaId={id}
            itens={itens}
            hoje={hoje}
            ocupados={ocupados}
            erro={erro}
            itemEmDestaque={itemEmDestaque}
            onSituacao={(item, s) => void mudarSituacao(item, s)}
            onEditar={(item) => setDialogo({ tipo: 'editar', item })}
            prazos={prazos}
            onRestaurarPrazo={(item) => setDialogo({ tipo: 'restaurar', item })}
          />
        ) : (
          <EstadoVazioCartao
            icone="clipboard-check"
            tom="verde"
            titulo="Checklist ainda não gerado"
            texto="Gere o checklist de abertura (9 itens) para acompanhar a abertura desta loja. Os chamados só podem ser cadastrados depois que o checklist for gerado."
          >
            {erro && (
              <p role="alert" className="ficha-campo__erro">
                <Icone name="alert" tamanho={16} />
                <span>{erro}</span>
              </p>
            )}
            <button
              ref={botaoGerar}
              type="button"
              className="ficha-botao ficha-botao--primario"
              disabled={gerando}
              onClick={() => void gerar()}
            >
              <Icone name="clipboard-plus" tamanho={18} />
              {gerando ? 'Gerando…' : 'Gerar checklist'}
            </button>
            <p className="ficha-vazio__texto">Itens do checklist: {ITENS_DO_MODELO}.</p>
          </EstadoVazioCartao>
        )}
      </CartaoFicha>

      {dialogo?.tipo === 'editar' && (
        <FormularioItem
          lojaId={id}
          tituloLoja={titulo}
          item={dialogo.item}
          onCancelar={() => setDialogo(null)}
          onSalvo={(novo) => {
            trocarItem(novo);
            setDialogo(null);
          }}
        />
      )}
      {dialogo?.tipo === 'restaurar' &&
        dialogo.item.prazo &&
        prazoDaChave(prazos, dialogo.item.id).data && (
          <ConfirmarRestaurarPrazo
            titulo={dialogo.item.titulo}
            tituloLoja={titulo}
            prazoAtual={dialogo.item.prazo}
            prazoCalculado={prazoDaChave(prazos, dialogo.item.id).data ?? ''}
            onCancelar={() => setDialogo(null)}
            onConfirmar={async () => {
              trocarItem(await restaurarPrazoCalculado(id, dialogo.item.id));
              setDialogo(null);
            }}
          />
        )}
      {dialogo?.tipo === 'excluir' && (
        <ConfirmarExclusaoChecklist
          lojaId={id}
          tituloLoja={titulo}
          chamadosLigados={chamados}
          focoAlternativo={() => botaoGerar.current}
          onCancelar={() => setDialogo(null)}
          onExcluido={() => {
            atualizar({ itens: [], chamados: 0 });
            setDialogo(null);
          }}
        />
      )}
    </div>
  );
}

function Checklist() {
  const { id = '' } = useParams();
  // key: ao trocar de loja, o estado recomeça em "carregando"
  return <ChecklistConteudo key={id} id={id} />;
}

export default Checklist;
