/**
 * Tela Implantações: orquestrador principal
 *
 * Carrega lojas e pendências do serviço e organiza os 11 sub-componentes.
 * Estado: carregamento, loja selecionada, filtros, diálogos de pendência.
 */

import { useEffect, useState } from 'react';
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
import { KpisStatus } from './KpisStatus.tsx';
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

function Implantacoes() {
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [lojas, setLojas] = useState<Loja[]>([]);
  const [pendencias, setPendencias] = useState<PendenciaImplantacao[]>([]);
  const [versao, setVersao] = useState(0);
  const [ufSelecionada, setUfSelecionada] = useState('');
  const [lojaSelecionada, setLojaSelecionada] = useState<string | null>(null);
  const [filtros, setFiltros] = useState<FiltrosImplantacoes>(FILTROS_INICIAIS);
  const [formularioPendencia, setFormularioPendencia] = useState<FormularioAberto | null>(null);
  const [exclusaoPendencia, setExclusaoPendencia] = useState<ExclusaoAberta | null>(null);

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
      <h1>Implantações</h1>
      <KpisStatus lojas={lojas} pendencias={pendencias} />

      <CardsAtencao
        lojas={lojas}
        pendencias={pendencias}
        onSelecionar={setLojaSelecionada}
      />

      <div className="implantacoes-g2">
        <div className="implantacoes-col">
          <MapaSecao lojas={lojas} uf={ufSelecionada} onUfChange={setUfSelecionada} />
          <PipelineImplantacao lojas={lojas} />
          <ProximasInauguracles lojas={lojas} onSelecionar={setLojaSelecionada} />
        </div>

        <ListaLojas
          lojas={lojas}
          pendencias={pendencias}
          filtros={filtros}
          onFiltrosChange={setFiltros}
          lojaSelecionada={lojaSelecionada}
          onSelecionar={setLojaSelecionada}
        />
      </div>

      {lojaAtual && (
        <PainelPendencias
          loja={lojaAtual}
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
        />
      )}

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
