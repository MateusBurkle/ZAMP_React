/**
 * Tela Sistemas: Lista de sistemas com busca e ordenação
 *
 * Exibe uma tabela com todos os sistemas, permitindo:
 * - Buscar por nome ou propósito
 * - Ordenar clicando nas colunas
 * - Responsivo para mobile e desktop
 */

import { useEffect, useState } from 'react';
import { listarSistemas, buscarSistemasPorNome } from '../../servicos/sistemas-servico.ts';
import type { Sistema } from '../../tipos/loja.ts';
import './sistemas.css';

type ColunaOrdenacao = 'nome' | 'host' | 'propósito' | 'seal';
type DirecaoOrdenacao = 'asc' | 'desc';

interface EstadoCarga {
  estado: 'carregando' | 'sucesso' | 'erro';
  erro?: string;
}

function Sistemas() {
  const [carga, setCarga] = useState<EstadoCarga>({ estado: 'carregando' });
  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [filtrados, setFiltrados] = useState<Sistema[]>([]);
  const [busca, setBusca] = useState('');
  const [coluna, setColuna] = useState<ColunaOrdenacao>('nome');
  const [direcao, setDirecao] = useState<DirecaoOrdenacao>('asc');

  // Carrega sistemas ao montar o componente
  useEffect(() => {
    const carregar = async () => {
      try {
        setCarga({ estado: 'carregando' });
        const sistemasCarregados = await listarSistemas();
        setSistemas(sistemasCarregados);
        setFiltrados(sistemasCarregados);
        setCarga({ estado: 'sucesso' });
      } catch (err) {
        const mensagem = err instanceof Error ? err.message : String(err);
        setCarga({ estado: 'erro', erro: mensagem });
      }
    };

    carregar();
  }, []);

  // Atualiza filtrados quando busca muda
  useEffect(() => {
    const atualizarFiltrados = async () => {
      if (busca.trim()) {
        const resultados = await buscarSistemasPorNome(busca);
        setFiltrados(resultados || []);
      } else {
        setFiltrados(sistemas);
      }
    };

    atualizarFiltrados();
  }, [busca, sistemas]);

  // Ordena os sistemas exibidos
  const sistemasOrdenados = [...filtrados].sort((a, b) => {
    let valorA: string | null;
    let valorB: string | null;

    switch (coluna) {
      case 'nome':
        valorA = a.name;
        valorB = b.name;
        break;
      case 'host':
        valorA = a.host ?? '';
        valorB = b.host ?? '';
        break;
      case 'propósito':
        valorA = a.purpose;
        valorB = b.purpose;
        break;
      case 'seal':
        valorA = a.seal;
        valorB = b.seal;
        break;
      default:
        return 0;
    }

    if (!valorA || !valorB) return 0;

    const comparacao = valorA.localeCompare(valorB, 'pt-BR');
    return direcao === 'asc' ? comparacao : -comparacao;
  });

  // Alterna ordenação quando clica em um cabeçalho
  const handleOrdenar = (novaColuna: ColunaOrdenacao) => {
    if (coluna === novaColuna) {
      // Alterna direção se clicou na mesma coluna
      setDirecao(direcao === 'asc' ? 'desc' : 'asc');
    } else {
      // Muda coluna e volta a ordenar ascendente
      setColuna(novaColuna);
      setDirecao('asc');
    }
  };

  if (carga.estado === 'carregando') {
    return <div className="sistemas-container">Carregando sistemas...</div>;
  }

  if (carga.estado === 'erro') {
    return (
      <div className="sistemas-container">
        <div className="empty-state">
          <p className="font-medium">Erro ao carregar sistemas</p>
          <p className="text-sm text-muted-foreground">{carga.erro}</p>
        </div>
      </div>
    );
  }

  if (sistemas.length === 0) {
    return (
      <div className="sistemas-container">
        <div className="empty-state">
          <p className="font-medium">Nenhum sistema encontrado</p>
          <p className="text-sm text-muted-foreground">
            Volte em breve para acompanhar os sistemas integrados ao ZAMP.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="sistemas-container">
      <div className="sistemas-header">
        <h1 className="page-title">Sistemas</h1>
        <p className="text-sm text-muted-foreground">
          {sistemasOrdenados.length} sistema{sistemasOrdenados.length !== 1 ? 's' : ''} integrado
          {sistemasOrdenados.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Campo de busca */}
      <div className="sistemas-busca">
        <div className="relative">
          <svg
            className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            className="field"
            style={{ paddingLeft: '2.25rem' }}
            placeholder="Buscar por nome ou propósito..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            aria-label="Buscar sistemas"
          />
        </div>
      </div>

      {/* Tabela */}
      {sistemasOrdenados.length > 0 ? (
        <div className="sistemas-tabela-wrapper">
          <table className="sistemas-tabela">
            <thead>
              <tr>
                <th>
                  <button
                    className="th-botao"
                    onClick={() => handleOrdenar('nome')}
                    title="Ordenar por nome"
                  >
                    Nome
                    {coluna === 'nome' && (
                      <span className="ml-1" aria-label={`Ordem ${direcao}`}>
                        {direcao === 'asc' ? '▲' : '▼'}
                      </span>
                    )}
                  </button>
                </th>
                <th>
                  <button
                    className="th-botao"
                    onClick={() => handleOrdenar('host')}
                    title="Ordenar por host"
                  >
                    Host
                    {coluna === 'host' && (
                      <span className="ml-1" aria-label={`Ordem ${direcao}`}>
                        {direcao === 'asc' ? '▲' : '▼'}
                      </span>
                    )}
                  </button>
                </th>
                <th>
                  <button
                    className="th-botao"
                    onClick={() => handleOrdenar('propósito')}
                    title="Ordenar por propósito"
                  >
                    Propósito
                    {coluna === 'propósito' && (
                      <span className="ml-1" aria-label={`Ordem ${direcao}`}>
                        {direcao === 'asc' ? '▲' : '▼'}
                      </span>
                    )}
                  </button>
                </th>
                <th>
                  <button
                    className="th-botao"
                    onClick={() => handleOrdenar('seal')}
                    title="Ordenar por status"
                  >
                    Status
                    {coluna === 'seal' && (
                      <span className="ml-1" aria-label={`Ordem ${direcao}`}>
                        {direcao === 'asc' ? '▲' : '▼'}
                      </span>
                    )}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {sistemasOrdenados.map((sistema) => (
                <tr key={sistema.id}>
                  <td className="font-medium">{sistema.name}</td>
                  <td className="font-mono text-xs text-muted-foreground">
                    {sistema.host || '—'}
                  </td>
                  <td className="text-sm">{sistema.purpose}</td>
                  <td>
                    <span className={`seal seal-${sistema.seal.toLowerCase()}`}>
                      {sistema.seal === 'DECLARADO' ? 'Declarado' : 'Validar'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <p className="font-medium">Nenhum resultado encontrado</p>
          <p className="text-sm text-muted-foreground">
            Nenhum sistema corresponde a "{busca}". Tente um outro termo de busca.
          </p>
        </div>
      )}
    </div>
  );
}

export default Sistemas;
