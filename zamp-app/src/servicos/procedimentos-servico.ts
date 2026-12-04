/**
 * Serviço de acesso aos procedimentos
 * Fonte: dados/procedimentos.json e dados/procedimentos_complementares.json
 * Fase 1-2: dados locais. Fase 3+: integração com backend.
 */

import type { Procedimento } from '../tipos/procedimento.ts';
import procedimentosData from '../dados/procedimentos.json';
import procedimentosComplementaresData from '../dados/procedimentos_complementares.json';

// Combina procedimentos do catálogo com os do time (complementares)
let cache: Procedimento[] | null = null;

export function obterTodosProcedimentos(): Procedimento[] {
  if (cache) {
    return cache;
  }

  const todosProcedimentos: Procedimento[] = [
    ...procedimentosData,
    ...procedimentosComplementaresData,
  ];

  cache = todosProcedimentos;
  return todosProcedimentos;
}

export function obterProcedimentoPorId(id: string): Procedimento | undefined {
  return obterTodosProcedimentos().find((p) => p.id === id);
}

export function buscarProcedimentos(termo: string): Procedimento[] {
  const termosNormalizados = termo.toLowerCase().split(/\s+/).filter(Boolean);

  if (termosNormalizados.length === 0) {
    return obterTodosProcedimentos();
  }

  return obterTodosProcedimentos().filter((proc) => {
    const conteudo =
      `${proc.name} ${proc.objective} ${proc.system} ${(proc.keywords || []).join(' ')}`.toLowerCase();
    return termosNormalizados.every((termo) => conteudo.includes(termo));
  });
}

export function obterCategorias(): string[] {
  const categorias = new Set<string>();
  obterTodosProcedimentos().forEach((p) => {
    if (p.category) {
      categorias.add(p.category);
    }
  });
  return Array.from(categorias).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export function obterSistemas(): string[] {
  const sistemas = new Set(
    obterTodosProcedimentos()
      .map((p) => p.system)
      .filter(Boolean),
  );
  return Array.from(sistemas).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export function filtrarProcedimentos(opcoes: {
  termo?: string;
  categoria?: string;
  sistema?: string;
  validacao?: 'CONFIRMADO' | 'PENDENTE';
}): Procedimento[] {
  let resultado = obterTodosProcedimentos();

  if (opcoes.termo) {
    resultado = buscarProcedimentos(opcoes.termo);
  }

  if (opcoes.categoria) {
    resultado = resultado.filter((p) => p.category === opcoes.categoria);
  }

  if (opcoes.sistema) {
    resultado = resultado.filter((p) => p.system === opcoes.sistema);
  }

  if (opcoes.validacao === 'CONFIRMADO') {
    resultado = resultado.filter(
      (p) => p.steps.length > 0 && p.steps.every((s) => s.validation === 'CONFIRMADO'),
    );
  } else if (opcoes.validacao === 'PENDENTE') {
    resultado = resultado.filter((p) => p.steps.some((s) => s.validation === 'PENDENTE'));
  }

  return resultado;
}
