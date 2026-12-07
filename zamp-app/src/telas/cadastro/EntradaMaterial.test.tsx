/**
 * Testes: Entrada de material (Upload inteligente | Manual), prévia e aprovação.
 * Usa só arquivos fictícios; o serviço simulado roda sem atraso.
 */

import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import NovoProcedimento from './NovoProcedimento.tsx';
import EntradaMaterial from './EntradaMaterial.tsx';
import { rascunhoDeAnalise } from './rascunho-utilitarios.ts';
import { analisarArquivoSimulado } from '../../servicos/upload-inteligente-servico.ts';

function Local() {
  const l = useLocation();
  return <p data-testid="local">{`${l.pathname}${l.search}`}</p>;
}

function renderTela() {
  return render(
    <MemoryRouter initialEntries={['/cadastro?passo=entrada']}>
      <Local />
      <Routes>
        <Route path="/cadastro" element={<NovoProcedimento />} />
      </Routes>
    </MemoryRouter>,
  );
}

/** O fluxo por NovoProcedimento usa o atraso padrão do serviço (1,5 s). */
const ESPERA = { timeout: 4000 };

const arquivo = (nome = 'treino-ficticio.vtt', tamanho = 1200) => {
  const f = new File(['x'], nome, { type: 'text/plain' });
  Object.defineProperty(f, 'size', { value: tamanho });
  return f;
};

const campo = () =>
  screen.getByLabelText('Enviar a transcrição em Word ou PDF') as HTMLInputElement;

function renderRapida(extra: Partial<React.ComponentProps<typeof EntradaMaterial>> = {}) {
  const props = {
    aoComecarEmBranco: vi.fn(),
    aoAprovar: vi.fn(),
    aoVoltar: vi.fn(),
    atrasoMs: 0,
    ...extra,
  };
  render(
    <MemoryRouter>
      <EntradaMaterial {...props} />
    </MemoryRouter>,
  );
  return props;
}

describe('Entrada de material: link Procedimentos', () => {
  it('mostra "Procedimentos" para a Biblioteca na entrada e na prévia', async () => {
    const user = userEvent.setup();
    renderRapida();
    const link = screen.getByRole('link', { name: 'Procedimentos' });
    expect(link).toHaveAttribute('href', '/biblioteca');
    expect(link).toHaveClass('bk4');
    fireEvent.change(campo(), { target: { files: [arquivo()] } });
    await user.click(screen.getByRole('button', { name: 'Processar arquivo' }));
    await screen.findByRole('heading', { name: 'Revise o que a IA entendeu' });
    expect(screen.getByRole('link', { name: 'Procedimentos' })).toHaveAttribute(
      'href',
      '/biblioteca',
    );
  });
});

describe('Entrada de material: abas', () => {
  it('tem tablist, tabs com aria-selected e painel associado', () => {
    renderTela();
    expect(screen.getByRole('tablist', { name: 'Como começar' })).toBeInTheDocument();
    const up = screen.getByRole('tab', { name: 'Upload inteligente' });
    const manual = screen.getByRole('tab', { name: 'Manual' });
    expect(up).toHaveAttribute('aria-selected', 'true');
    expect(manual).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', up.id);
  });

  it('navega por setas, Home e End e só a aba ativa entra na ordem do Tab', async () => {
    const user = userEvent.setup();
    renderTela();
    const up = screen.getByRole('tab', { name: 'Upload inteligente' });
    const manual = screen.getByRole('tab', { name: 'Manual' });
    expect(up).toHaveAttribute('tabindex', '0');
    expect(manual).toHaveAttribute('tabindex', '-1');
    up.focus();
    await user.keyboard('{ArrowRight}');
    expect(manual).toHaveFocus();
    expect(manual).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: /Escrever do zero/ })).toBeInTheDocument();
    await user.keyboard('{ArrowRight}');
    expect(up).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(manual).toHaveFocus();
    await user.keyboard('{Home}');
    expect(up).toHaveFocus();
    await user.keyboard('{End}');
    expect(manual).toHaveFocus();
  });

  it('Manual: "Começar em branco" abre o editor vazio', async () => {
    const user = userEvent.setup();
    renderTela();
    await user.click(screen.getByRole('tab', { name: 'Manual' }));
    await user.click(screen.getByRole('button', { name: 'Começar em branco' }));
    expect(screen.getByTestId('local')).toHaveTextContent('passo=editor');
    expect(screen.getByLabelText('Nome do procedimento')).toHaveValue('');
  });

  it('"Voltar às opções" volta ao ponto de partida', async () => {
    const user = userEvent.setup();
    renderTela();
    await user.click(screen.getByRole('button', { name: 'Voltar às opções' }));
    expect(screen.getByTestId('local')).toHaveTextContent(/^\/cadastro$/);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Como você quer começar?' }),
    ).toBeInTheDocument();
  });
});

describe('Entrada de material: textos do Upload inteligente', () => {
  it('mostra banner, selo, dicas e o aviso neutro', () => {
    renderTela();
    expect(screen.getByText('Importação inteligente com IA')).toBeInTheDocument();
    expect(screen.getByText('Detecção automática')).toBeInTheDocument();
    expect(
      screen.getByText('Arraste seu arquivo aqui ou clique para selecionar'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Formatos aceitos: Word (.docx), PDF, VTT, SRT e TXT, até 10 MB'),
    ).toBeInTheDocument();
    expect(screen.getByText('Selecione um arquivo para processar.')).toBeInTheDocument();
    expect(
      screen.getByText(
        'O sistema lê o arquivo (Word, PDF ou legenda) e a IA monta um procedimento por vez. Você revisa tudo antes de salvar.',
      ),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Groq|anonimiza|minutos/i);
    expect(screen.getByRole('button', { name: 'Processar arquivo' })).toBeDisabled();
  });

  it('o campo de arquivo tem rótulo e accept', () => {
    renderTela();
    expect(campo()).toHaveAttribute('accept', '.docx,.pdf,.vtt,.srt,.txt');
    expect(campo()).toHaveAttribute('type', 'file');
  });
});

describe('Entrada de material: validação do arquivo', () => {
  it('formato não aceito mostra a mensagem com role="alert" e não seleciona', async () => {
    renderTela();
    fireEvent.change(campo(), { target: { files: [arquivo('planilha.xlsx')] } });
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(
      'Formato não aceito. Envie Word (.docx), PDF, .vtt, .srt ou .txt.',
    );
    expect(campo()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('button', { name: 'Processar arquivo' })).toBeDisabled();
  });

  it('arquivo acima de 10 MB mostra a mensagem', async () => {
    renderTela();
    fireEvent.change(campo(), { target: { files: [arquivo('grande.pdf', 10_000_001)] } });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Arquivo grande demais (máximo 10 MB).',
    );
  });

  it('um arquivo válido limpa o erro e habilita o processamento', async () => {
    renderTela();
    fireEvent.change(campo(), { target: { files: [arquivo('a.exe')] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('Formato não aceito');
    fireEvent.change(campo(), { target: { files: [arquivo('treino.docx')] } });
    await waitFor(() => expect(screen.getByRole('alert')).toBeEmptyDOMElement());
    expect(screen.getByText(/treino\.docx · /)).toBeInTheDocument();
    expect(screen.getByText('Pronto para processar.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Processar arquivo' })).toBeEnabled();
    expect(screen.getByText('Trocar o arquivo')).toBeInTheDocument();
  });

  it('soltar um arquivo na área seleciona e mostra o estado "arrastando"', () => {
    renderTela();
    const area = campo().closest('label') as HTMLElement;
    fireEvent.dragOver(area);
    expect(area).toHaveClass('arrasta');
    expect(screen.getByText('Solte o arquivo aqui')).toBeInTheDocument();
    fireEvent.drop(area, { dataTransfer: { files: [arquivo('solto.srt')] } });
    expect(area).not.toHaveClass('arrasta');
    expect(screen.getByText(/solto\.srt · /)).toBeInTheDocument();
  });
});

describe('Entrada de material: processamento, prévia e aprovação', () => {
  it('processa, mostra a prévia com todas as seções e botões', async () => {
    const user = userEvent.setup();
    renderTela();
    fireEvent.change(campo(), { target: { files: [arquivo()] } });
    await user.click(screen.getByRole('button', { name: 'Processar arquivo' }));
    const titulo = await screen.findByRole(
      'heading',
      { level: 1, name: 'Revise o que a IA entendeu' },
      ESPERA,
    );
    // O resultado chega por um timer real, fora do act: o DOM aparece antes de o React
    // rodar o useEffect da prévia que aplica o foco. Por isso o foco é esperado, não lido.
    await waitFor(() => expect(titulo).toHaveFocus());
    expect(screen.getByText(/Análise concluída · treino-ficticio\.vtt/)).toBeInTheDocument();
    for (const t of [
      'Nome do procedimento',
      'Sistema',
      'Objetivo',
      'Antes de começar',
      'O que ainda falta confirmar',
    ]) {
      expect(screen.getByText(t)).toBeInTheDocument();
    }
    expect(screen.getByRole('heading', { level: 3, name: 'Passos' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(4);
    expect(
      screen.getByRole('button', { name: 'Aprovar e preencher o formulário' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refazer' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descartar' })).toBeInTheDocument();
  });

  it('Aprovar preenche o editor com o rascunho fictício', async () => {
    const user = userEvent.setup();
    renderTela();
    fireEvent.change(campo(), { target: { files: [arquivo()] } });
    await user.click(screen.getByRole('button', { name: 'Processar arquivo' }));
    await user.click(
      await screen.findByRole('button', { name: 'Aprovar e preencher o formulário' }, ESPERA),
    );
    expect(screen.getByTestId('local')).toHaveTextContent('passo=editor');
    expect(screen.getByLabelText('Nome do procedimento')).toHaveValue(
      'Solicitar acesso a um sistema para um colaborador novo',
    );
    expect(screen.getByText('Rascunho montado pela IA')).toBeInTheDocument();
  });

  it('Refazer volta à entrada mantendo o arquivo; Descartar volta às opções', async () => {
    const user = userEvent.setup();
    renderTela();
    fireEvent.change(campo(), { target: { files: [arquivo()] } });
    await user.click(screen.getByRole('button', { name: 'Processar arquivo' }));
    await user.click(await screen.findByRole('button', { name: 'Refazer' }, ESPERA));
    expect(screen.getByText(/treino-ficticio\.vtt · /)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Processar arquivo' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Processar arquivo' }));
    await user.click(await screen.findByRole('button', { name: 'Descartar' }, ESPERA));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Como você quer começar?' }),
    ).toBeInTheDocument();
  });

  it('mostra "Processando…" com "Parar", e Parar cancela e devolve o foco', async () => {
    const user = userEvent.setup();
    renderRapida({ atrasoMs: 60_000 });
    fireEvent.change(campo(), { target: { files: [arquivo()] } });
    await user.click(screen.getByRole('button', { name: 'Processar arquivo' }));
    expect(screen.getByRole('button', { name: 'Processando…' })).toBeDisabled();
    expect(campo()).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Parar' }));
    expect(await screen.findByText('Processamento interrompido.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Parar' })).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Processar arquivo' })).toHaveFocus(),
    );
  });

  it('falha no serviço mostra erro com role="alert"', async () => {
    const user = userEvent.setup();
    renderRapida({ analisar: () => Promise.reject(new Error('falha')) });
    fireEvent.change(campo(), { target: { files: [arquivo()] } });
    await user.click(screen.getByRole('button', { name: 'Processar arquivo' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível processar o arquivo. Tente de novo.',
    );
    expect(screen.getByRole('button', { name: 'Processar arquivo' })).toBeEnabled();
  });

  it('o serviço simulado é usado por padrão e o rascunho nunca traz passo confirmado', async () => {
    const a = await analisarArquivoSimulado({ name: 'x.txt', size: 1 }, { atrasoMs: 0 });
    const r = rascunhoDeAnalise(a, 'x.txt');
    expect(r.origem).toEqual({ tipo: 'ia', nome: 'x.txt' });
    expect(r.passos.map((p) => p.id)).toHaveLength(a.passos.length);
    expect(new Set(r.passos.map((p) => p.id)).size).toBe(a.passos.length);
    expect(r.sistema).toBe('soma');
    expect(rascunhoDeAnalise({ ...a, sistema: 'inexistente' }, 'x').sistema).toBe('outro');
  });
});
