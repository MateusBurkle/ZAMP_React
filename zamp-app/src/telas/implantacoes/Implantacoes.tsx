/**
 * Tela Implantações: orquestrador principal
 *
 * Carrega lojas e pendências do serviço e organiza os blocos da tela: cabeçalho, indicadores,
 * "Exige atenção agora", mapa + pipeline, próximas inaugurações + pendências e a lista.
 * Estado: carregamento, erro, loja selecionada, filtros (compartilhados entre indicadores,
 * mapa, pipeline e lista) e diálogos de pendência.
 */

import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { VoltarAoMapa } from '../../componentes/VoltarAoMapa.tsx';
import { lerVoltarAoMapa } from '../../utilitarios/alertas-regras.ts';
import Icone from '../../componentes/Icone.tsx';
import {
  listarLojas,
  listarPendencias,
  concluirPendencia,
  reabrirPendencia,
} from '../../servicos/lojas-servico.ts';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';
import {
  FILTROS_INICIAIS,
  alternarKpi,
  kpiAtivo,
  type FiltrosImplantacoes,
} from './implantacoes-utilitarios.ts';
import { irPara } from './useCelular.ts';
import Cabecalho from './Cabecalho.tsx';
import { KpisStatus, type KpiChave } from './KpisStatus.tsx';
import { CardsAtencao } from './CardsAtencao.tsx';
import { MapaSecao } from './MapaSecao.tsx';
import { PipelineImplantacao } from './PipelineImplantacao.tsx';
import { ProximasInauguracles } from './ProximasInauguracles.tsx';
import { ListaLojas } from './ListaLojas.tsx';
import { PainelPendencias } from './PainelPendencias.tsx';
import { FormularioPendencia } from './FormularioPendencia.tsx';
import { ConfirmarExclusaoPendencia } from './ConfirmarExclusaoPendencia.tsx';
import './implantacoes.css';

type EstadoCarga = 'carregando' | 'sucesso' | 'erro';

interface Carga {
  estado: EstadoCarga;
  erro?: string;
}

interface FormularioAberto {
  modo: 'criar' | 'editar';
  lojaId?: string;
  pendencia?: PendenciaImplantacao;
  categoria?: string;
}

interface ExclusaoAberta {
  pendencia: PendenciaImplantacao;
}

function Esqueleto() {
  return (
    <div className="impl-esqueleto" role="status" aria-live="polite">
      <span className="somente-leitor">Carregando...</span>
      <div className="impl-esqueleto__kpis" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="impl-esqueleto__bloco impl-esqueleto__bloco--kpi" />
        ))}
      </div>
      <div className="impl-esqueleto__linha" aria-hidden="true">
        <span className="impl-esqueleto__bloco impl-esqueleto__bloco--alto" />
        <span className="impl-esqueleto__bloco impl-esqueleto__bloco--alto" />
      </div>
      <span className="impl-esqueleto__bloco impl-esqueleto__bloco--lista" aria-hidden="true" />
    </div>
  );
}

function Implantacoes() {
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [lojas, setLojas] = useState<Loja[]>([]);
  const [pendencias, setPendencias] = useState<PendenciaImplantacao[]>([]);
  const [versao, setVersao] = useState(0);
  const tituloListaRef = useRef<HTMLHeadingElement>(null);
  const painelRef = useRef<HTMLElement>(null);
  const [lojaSelecionada, setLojaSelecionada] = useState<string | null>(null);
  // Incrementa a cada pedido de abertura; leva foco e rolagem ao painel já renderizado
  const [pedidoFocoPainel, setPedidoFocoPainel] = useState(0);
  const [filtros, setFiltros] = useState<FiltrosImplantacoes>(FILTROS_INICIAIS);
  // Vindo dos alertas do Mapa: "?loja=<id>" abre a loja e o "Voltar ao Mapa" aparece no topo.
  // Sem o parâmetro, a tela se comporta como sempre.
  const [params] = useSearchParams();
  const lojaDoAlerta = params.get('loja');
  const voltarAoMapa = lerVoltarAoMapa(useLocation().state);
  const lojaDoAlertaAberta = useRef(false);
  const [formularioPendencia, setFormularioPendencia] = useState<FormularioAberto | null>(null);
  const [exclusaoPendencia, setExclusaoPendencia] = useState<ExclusaoAberta | null>(null);

  // O mapa, os indicadores, o pipeline e a lista compartilham os filtros
  const aoMudarUf = (uf: string) => setFiltros((f) => ({ ...f, uf }));

  // Leva a tela até a lista e move o foco para o título dela
  const irParaLista = () => irPara(tituloListaRef.current);

  const aoAlternarKpi = (chave: KpiChave) => {
    const novos = alternarKpi(filtros, chave);
    setFiltros(novos);
    if (kpiAtivo(novos, chave)) irParaLista();
  };

  const aoEscolherEtapa = (etapa: string) => {
    const nova = filtros.etapa === etapa ? '' : etapa;
    setFiltros({ ...filtros, etapa: nova });
    if (nova) irParaLista();
  };

  // Seleciona a loja e pede foco e rolagem para o painel de pendências
  const abrirPendencias = (lojaId: string) => {
    setLojaSelecionada(lojaId);
    setPedidoFocoPainel((n) => n + 1);
  };

  useEffect(() => {
    if (pedidoFocoPainel === 0) return;
    irPara(painelRef.current);
  }, [pedidoFocoPainel]);

  // Carrega lojas e pendências ao montar e quando versao muda.
  // Recargas depois de salvar não trocam a tela por esqueleto: o conteúdo continua na tela.
  useEffect(() => {
    const carregar = async () => {
      try {
        const lojasCarregadas = await listarLojas();
        const pendenciasCarregadas = await listarPendencias();
        setLojas(lojasCarregadas);
        setPendencias(pendenciasCarregadas);
        setCarga({ estado: 'sucesso' });
        // Abre a loja do alerta uma única vez, depois que as lojas carregaram
        if (lojaDoAlerta && !lojaDoAlertaAberta.current) {
          lojaDoAlertaAberta.current = true;
          if (lojasCarregadas.some((l) => l.id === lojaDoAlerta)) abrirPendencias(lojaDoAlerta);
        }
      } catch (err) {
        const mensagem = err instanceof Error ? err.message : String(err);
        setCarga({ estado: 'erro', erro: mensagem });
      }
    };
    carregar();
  }, [versao, lojaDoAlerta]);

  const tentarNovamente = () => {
    setCarga({ estado: 'carregando' });
    setVersao((v) => v + 1);
  };

  const lojaAtual = lojas.find((l) => l.id === lojaSelecionada) ?? null;
  const pendenciasLoja = lojaAtual ? pendencias.filter((p) => p.loja_id === lojaAtual.id) : [];

  return (
    <div className="implantacoes">
      <div className="impl-corpo">
        {voltarAoMapa && <VoltarAoMapa para={voltarAoMapa} />}
        <Cabecalho />

        {carga.estado === 'carregando' && <Esqueleto />}

        {carga.estado === 'erro' && (
          <div className="impl-erro" role="alert">
            <span className="impl-icone-caixa impl-tom--perigo" aria-hidden="true">
              <Icone name="alert-triangle" tamanho={20} />
            </span>
            <div className="impl-erro__texto">
              <b>Não foi possível carregar as implantações</b>
              <p>Erro ao carregar dados: {carga.erro}</p>
            </div>
            <button type="button" className="impl-botao-prim" onClick={tentarNovamente}>
              Tentar novamente
            </button>
          </div>
        )}

        {carga.estado === 'sucesso' && (
          <>
            <KpisStatus
              lojas={lojas}
              pendencias={pendencias}
              filtros={filtros}
              onAlternar={aoAlternarKpi}
            />

            <CardsAtencao
              lojas={lojas}
              pendencias={pendencias}
              lojaSelecionada={lojaSelecionada}
              onSelecionar={abrirPendencias}
            />

            <div className="impl-linha impl-linha--mapa">
              <MapaSecao
                lojas={lojas}
                uf={filtros.uf}
                onUfChange={aoMudarUf}
                onIrParaLista={irParaLista}
              />
              <PipelineImplantacao
                lojas={lojas}
                etapaSelecionada={filtros.etapa}
                onEscolherEtapa={aoEscolherEtapa}
              />
            </div>

            <div className="impl-linha impl-linha--iguais">
              <ProximasInauguracles
                lojas={lojas}
                lojaSelecionada={lojaSelecionada}
                onSelecionar={abrirPendencias}
              />
              <PainelPendencias
                loja={lojaAtual}
                painelRef={painelRef}
                pendencias={pendenciasLoja}
                onCriar={(categoria) =>
                  lojaAtual &&
                  setFormularioPendencia({ modo: 'criar', lojaId: lojaAtual.id, categoria })
                }
                onEditar={(p) => setFormularioPendencia({ modo: 'editar', pendencia: p })}
                onExcluir={(p) => setExclusaoPendencia({ pendencia: p })}
                onConcluir={async (id) => {
                  await concluirPendencia(id);
                  setVersao((v) => v + 1);
                }}
                onReabrir={async (id) => {
                  await reabrirPendencia(id);
                  setVersao((v) => v + 1);
                }}
                onFechar={() => setLojaSelecionada(null)}
                onPendenciaAdicionada={() => setVersao((v) => v + 1)}
              />
            </div>

            <ListaLojas
              lojas={lojas}
              pendencias={pendencias}
              filtros={filtros}
              onFiltrosChange={setFiltros}
              lojaSelecionada={lojaSelecionada}
              onAbrirPendencias={abrirPendencias}
              tituloRef={tituloListaRef}
            />
          </>
        )}
      </div>

      {/* Formulário de pendência (modal) */}
      {formularioPendencia && (
        <FormularioPendencia
          lojaId={formularioPendencia.lojaId || lojaSelecionada || ''}
          pendencia={formularioPendencia.pendencia}
          onSalvar={() => {
            setFormularioPendencia(null);
            setVersao((v) => v + 1);
          }}
          onCancelar={() => setFormularioPendencia(null)}
        />
      )}

      {/* Confirmação de exclusão de pendência (modal) */}
      {exclusaoPendencia && (
        <ConfirmarExclusaoPendencia
          pendencia={exclusaoPendencia.pendencia}
          onConfirmar={() => {
            setExclusaoPendencia(null);
            setVersao((v) => v + 1);
          }}
          onCancelar={() => setExclusaoPendencia(null)}
        />
      )}
    </div>
  );
}

export default Implantacoes;
