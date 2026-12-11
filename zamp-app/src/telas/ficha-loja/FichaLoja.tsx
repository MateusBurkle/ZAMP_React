/**
 * Tela: Ficha da loja
 * Rota: /lojas/:id (sem item no menu; acesso por link a partir do Mapa e de Implantações).
 * Referência: Figma aprovado em 08/12/2026, página "5.1 Ficha da loja"
 * (https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp).
 *
 * Mostra os dados do projeto, os chamados (cadastro no navegador, serviço de chamados), o resumo
 * do checklist de abertura (serviço de checklist, 5.2; a tela completa fica em
 * /lojas/:id/checklist) os fornecedores (derivados da agenda, 5.4, com link para /agenda-fornecedores) e, por enquanto com dados de exemplo somente leitura, os procedimentos (servicos/ficha-exemplos-servico.ts).
 * "Editar dados" regrava a loja pelo serviço de lojas, regerando o `nome` (marca + número).
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { listarChamadosDaLoja } from '../../servicos/chamados-servico.ts';
import { obterChecklistDaLoja } from '../../servicos/checklist-servico.ts';
import { obterResumoEntrega } from '../../servicos/entrega-servico.ts';
import {
  obterFornecedoresDaLoja,
  obterProcedimentosDaLoja,
} from '../../servicos/ficha-exemplos-servico.ts';
import { obterRegistroHorse } from '../../servicos/horse-servico.ts';
import { listarLojas, obterLoja } from '../../servicos/lojas-servico.ts';
import { obterEstadoRegras } from '../../servicos/regras-prazo-servico.ts';
import type { Chamado } from '../../tipos/chamado.ts';
import type { ResumoEntrega } from '../../tipos/entrega.ts';
import type {
  FornecedorDaLoja,
  ItemChecklist,
  ProcedimentoRelacionado,
} from '../../tipos/ficha-loja.ts';
import type { Loja } from '../../tipos/loja.ts';
import { hojeISOLocal } from '../implantacoes/implantacoes-utilitarios.ts';
import { lerDestaqueFicha, lerVoltarAoMapa } from '../../utilitarios/alertas-regras.ts';
import CabecalhoFicha from './CabecalhoFicha.tsx';
import CartaoChamados from './CartaoChamados.tsx';
import CartaoChecklist from './CartaoChecklist.tsx';
import CartaoEntrega from './CartaoEntrega.tsx';
import CartaoHorse from './CartaoHorse.tsx';
import CartaoDadosProjeto from './CartaoDadosProjeto.tsx';
import CartaoFornecedores from './CartaoFornecedores.tsx';
import CartaoProcedimentos from './CartaoProcedimentos.tsx';
import ConfirmarExclusaoChamado from './ConfirmarExclusaoChamado.tsx';
import EsqueletoFicha from './EsqueletoFicha.tsx';
import FormularioChamado from './FormularioChamado.tsx';
import FormularioDadosLoja from './FormularioDadosLoja.tsx';
import KpisFicha from './KpisFicha.tsx';
import { montarResumoHorse, type ResumoHorseFicha } from './ficha-horse-resumo.ts';
import { DESTINO_VOLTAR, lerOrigem, tituloDaLoja } from './ficha-loja-utilitarios.ts';
import './ficha-loja.css';
import './ficha-loja-dialogos.css';

interface DadosFicha {
  loja: Loja;
  marcas: string[];
  chamados: Chamado[];
  checklist: ItemChecklist[];
  fornecedores: FornecedorDaLoja[];
  procedimentos: ProcedimentoRelacionado[];
  entrega: ResumoEntrega;
  horse: ResumoHorseFicha;
}

type Carga =
  { estado: 'carregando' } | { estado: 'naoEncontrada' } | { estado: 'pronto'; dados: DadosFicha };

type DialogoAberto =
  | { tipo: 'editarLoja' }
  | { tipo: 'chamado'; chamado?: Chamado }
  | { tipo: 'excluirChamado'; chamado: Chamado };

async function carregar(id: string): Promise<DadosFicha | null> {
  const loja = await obterLoja(id);
  if (!loja) return null;
  const [lojas, chamados, checklist, fornecedores, procedimentos, entrega, registro, regras] =
    await Promise.all([
      listarLojas(),
      listarChamadosDaLoja(id),
      obterChecklistDaLoja(id),
      obterFornecedoresDaLoja(id),
      obterProcedimentosDaLoja(id),
      obterResumoEntrega(id),
      obterRegistroHorse(id),
      obterEstadoRegras(),
    ]);
  const marcas = Array.from(new Set(lojas.map((l) => l.marca).filter((m): m is string => !!m)));
  const horse = montarResumoHorse({
    loja,
    registro,
    checklist,
    regras,
    idsLojas: new Set(lojas.map((l) => l.id)),
  });
  return { loja, marcas, chamados, checklist, fornecedores, procedimentos, entrega, horse };
}

function FichaLojaConteudo({ id }: { id: string }) {
  const estadoNav = useLocation().state;
  const origem = lerOrigem(estadoNav);
  const voltarAoMapa = lerVoltarAoMapa(estadoNav);
  const destaque = lerDestaqueFicha(estadoNav);
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [dialogo, setDialogo] = useState<DialogoAberto | null>(null);
  const botaoAdicionar = useRef<HTMLButtonElement>(null);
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

  const atualizarChamados = useCallback(async () => {
    const chamados = await listarChamadosDaLoja(id);
    setCarga((atual) =>
      atual.estado === 'pronto' ? { estado: 'pronto', dados: { ...atual.dados, chamados } } : atual,
    );
    setDialogo(null);
  }, [id]);

  const fechar = () => setDialogo(null);

  if (carga.estado === 'naoEncontrada') {
    return (
      <section className="ficha-loja ficha-loja--erro" aria-labelledby="ficha-erro-titulo">
        <h1 id="ficha-erro-titulo" className="ficha-titulo">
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
      <div className="ficha-loja" aria-busy="true">
        <CabecalhoFicha origem={origem} voltarAoMapa={voltarAoMapa} />
        <p role="status" className="somente-leitor">
          Carregando a ficha da loja…
        </p>
        <EsqueletoFicha />
      </div>
    );
  }

  const { loja, marcas, chamados, checklist, fornecedores, procedimentos, entrega, horse } =
    carga.dados;
  const titulo = tituloDaLoja(loja);

  return (
    <div className="ficha-loja" aria-busy="false">
      <CabecalhoFicha
        origem={origem}
        voltarAoMapa={voltarAoMapa}
        loja={loja}
        onEditar={() => setDialogo({ tipo: 'editarLoja' })}
      />
      <KpisFicha
        inauguracao={loja.inauguracao}
        totalChamados={chamados.length}
        checklist={checklist}
        fornecedores={fornecedores}
        hoje={hoje}
      />
      <div className="ficha-colunas">
        <div className="ficha-coluna">
          <CartaoDadosProjeto loja={loja} hoje={hoje} />
          <CartaoChamados
            ref={botaoAdicionar}
            chamados={chamados}
            temChecklist={checklist.length > 0}
            onAdicionar={() => setDialogo({ tipo: 'chamado' })}
            onEditar={(chamado) => setDialogo({ tipo: 'chamado', chamado })}
            onExcluir={(chamado) => setDialogo({ tipo: 'excluirChamado', chamado })}
          />
          <CartaoProcedimentos procedimentos={procedimentos} />
        </div>
        <div className="ficha-coluna">
          <CartaoHorse lojaId={loja.id} origem={origem} resumo={horse} />
          <CartaoChecklist lojaId={loja.id} origem={origem} itens={checklist} hoje={hoje} />
          <CartaoFornecedores
            fornecedores={fornecedores}
            lojaId={loja.id}
            origem={origem}
            emDestaque={destaque === 'prazos'}
          />
          <CartaoEntrega lojaId={loja.id} origem={origem} resumo={entrega} />
        </div>
      </div>

      {dialogo?.tipo === 'editarLoja' && (
        <FormularioDadosLoja
          loja={loja}
          marcas={marcas}
          onCancelar={fechar}
          onSalvo={(atualizada) => {
            setCarga({ estado: 'pronto', dados: { ...carga.dados, loja: atualizada } });
            fechar();
          }}
        />
      )}
      {dialogo?.tipo === 'chamado' && (
        <FormularioChamado
          lojaId={loja.id}
          tituloLoja={titulo}
          itens={checklist.map((i) => i.titulo)}
          chamado={dialogo.chamado}
          onCancelar={fechar}
          onSalvo={() => void atualizarChamados()}
        />
      )}
      {dialogo?.tipo === 'excluirChamado' && (
        <ConfirmarExclusaoChamado
          chamado={dialogo.chamado}
          focoAlternativo={() => botaoAdicionar.current}
          onCancelar={fechar}
          onExcluido={() => void atualizarChamados()}
        />
      )}
    </div>
  );
}

function FichaLoja() {
  const { id = '' } = useParams();
  // key: ao trocar de loja, o estado recomeça em "carregando"
  return <FichaLojaConteudo key={id} id={id} />;
}

export default FichaLoja;
