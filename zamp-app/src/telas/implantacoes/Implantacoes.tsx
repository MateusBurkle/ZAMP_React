/**
 * Tela Implantações: orquestrador principal
 *
 * Carrega lojas e pendências do serviço e organiza os 11 sub-componentes.
 * Estado: carregamento, loja selecionada, filtros, diálogos de pendência.
 */

import { useEffect, useRef, useState } from 'react';
import {
  listarLojas,
  listarPendencias,
  concluirPendencia,
  reabrirPendencia,
} from '../../servicos/lojas-servico.ts';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';
import {
  FILTROS_INICIAIS,
  type FiltrosImplantacoes,
} from './implantacoes-utilitarios.ts';
import Cabecalho from './Cabecalho.tsx';
import { KpisStatus } from './KpisStatus.tsx';
import { CardsAtencao } from './CardsAtencao.tsx';
import { MapaSecao } from './MapaSecao.tsx';
import { PipelineImplantacao } from './PipelineImplantacao.tsx';
import { ProximasInauguracles } from './ProximasInauguracles.tsx';
import { ListaLojas } from './ListaLojas.tsx';
import { PainelPendencias } from './PainelPendencias.tsx';
import { FormularioPendencia } from './FormularioPendencia.tsx';
import { ConfirmarExclusaoPendencia } from './ConfirmarExclusaoPendencia.tsx';
import { FormularioLoja } from '../mapa-lojas/FormularioLoja.tsx';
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

interface FormularioLojaAberto {
  tipo: 'nova-loja' | 'editar-loja';
}

function Implantacoes() {
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [lojas, setLojas] = useState<Loja[]>([]);
  const [pendencias, setPendencias] = useState<PendenciaImplantacao[]>([]);
  const [versao, setVersao] = useState(0);
  const tituloListaRef = useRef<HTMLHeadingElement>(null);
  const painelRef = useRef<HTMLElement>(null);
  const [lojaSelecionada, setLojaSelecionada] = useState<string | null>(null);
  // Incrementa a cada clique no lápis; leva foco e rolagem ao painel já renderizado
  const [pedidoFocoPainel, setPedidoFocoPainel] = useState(0);
  const [filtros, setFiltros] = useState<FiltrosImplantacoes>(FILTROS_INICIAIS);
  const [formularioPendencia, setFormularioPendencia] = useState<FormularioAberto | null>(null);
  const [exclusaoPendencia, setExclusaoPendencia] = useState<ExclusaoAberta | null>(null);
  const [formularioLoja, setFormularioLoja] = useState<FormularioLojaAberto | null>(null);

  // O mapa e a lista compartilham o filtro de UF (filtros.uf)
  const aoMudarUf = (uf: string) => setFiltros((f) => ({ ...f, uf }));

  // Leva a tela até a lista e move o foco para o título dela
  const irParaLista = () => {
    const titulo = tituloListaRef.current;
    if (!titulo) return;
    titulo.focus({ preventScroll: true });
    const reduzir =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    titulo.scrollIntoView?.({ behavior: reduzir ? 'auto' : 'smooth', block: 'start' });
  };

  const abrirPendencias = (lojaId: string) => {
    setLojaSelecionada(lojaId);
    setPedidoFocoPainel((n) => n + 1);
  };

  useEffect(() => {
    if (pedidoFocoPainel === 0) return;
    const painel = painelRef.current;
    if (!painel) return;
    painel.focus({ preventScroll: true });
    const reduzir =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    painel.scrollIntoView?.({ behavior: reduzir ? 'auto' : 'smooth', block: 'start' });
  }, [pedidoFocoPainel]);

  // Carrega lojas e pendências ao montar e quando versao muda
  useEffect(() => {
    const carregar = async () => {
      try {
        setCarga({ estado: 'carregando' });
        const lojasCarregadas = await listarLojas();
        const pendenciasCarregadas = await listarPendencias();
        setLojas(lojasCarregadas);
        setPendencias(pendenciasCarregadas);
        setCarga({ estado: 'sucesso' });
      } catch (err) {
        const mensagem = err instanceof Error ? err.message : String(err);
        setCarga({ estado: 'erro', erro: mensagem });
      }
    };
    carregar();
  }, [versao]);

  if (carga.estado === 'carregando') {
    return <div className="implantacoes">Carregando...</div>;
  }

  if (carga.estado === 'erro') {
    return (
      <div className="implantacoes">
        <p>Erro ao carregar dados: {carga.erro}</p>
      </div>
    );
  }

  const lojaAtual = lojas.find((l) => l.id === lojaSelecionada);
  const pendenciasLoja = lojaAtual
    ? pendencias.filter((p) => p.loja_id === lojaAtual.id)
    : [];

  return (
    <div className="implantacoes">
      {/* Cabeçalho com ícone, título, subtítulo e botão */}
      <Cabecalho
        podeEditar={true}
        onNovaImplantacao={() => setFormularioLoja({ tipo: 'nova-loja' })}
      />

      {/* Exige atenção agora */}
      <CardsAtencao
        lojas={lojas}
        pendencias={pendencias}
        onSelecionar={setLojaSelecionada}
      />

      {/* Indicadores de status (KPIs) */}
      <KpisStatus lojas={lojas} pendencias={pendencias} />

      {/* Mapa em faixa única (mapa + ranking lado a lado), sem coluna vizinha que gere vazio */}
      <MapaSecao
        lojas={lojas}
        uf={filtros.uf}
        onUfChange={aoMudarUf}
        onIrParaLista={irParaLista}
      />

      {/* Pipeline e Próximas inaugurações lado a lado, no topo da mesma linha */}
      <div className="implantacoes-g2">
        <PipelineImplantacao lojas={lojas} />
        <ProximasInauguracles lojas={lojas} onSelecionar={setLojaSelecionada} />
      </div>

      {/* Painel de pendências (exibe apenas se uma loja está selecionada) */}
      {lojaAtual && (
        <PainelPendencias
          loja={lojaAtual}
          painelRef={painelRef}
          pendencias={pendenciasLoja}
          onCriar={(categoria) =>
            setFormularioPendencia({ modo: 'criar', lojaId: lojaAtual.id, categoria })
          }
          onEditar={(p) =>
            setFormularioPendencia({ modo: 'editar', pendencia: p })
          }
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
      )}

      {/* Lista de implantações (full-width, fora do grid) */}
      <ListaLojas
        lojas={lojas}
        pendencias={pendencias}
        filtros={filtros}
        onFiltrosChange={setFiltros}
        lojaSelecionada={lojaSelecionada}
        onSelecionar={setLojaSelecionada}
        onEditarPendencias={abrirPendencias}
        tituloRef={tituloListaRef}
      />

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

      {/* Formulário de loja (nova implantação) */}
      {formularioLoja && formularioLoja.tipo === 'nova-loja' && (
        <div className="formulario-loja-modal">
          <FormularioLoja
            loja={null}
            lojas={lojas}
            onSalvar={() => {
              setFormularioLoja(null);
              setVersao((v) => v + 1);
            }}
            onCancelar={() => setFormularioLoja(null)}
          />
        </div>
      )}
    </div>
  );
}

export default Implantacoes;
