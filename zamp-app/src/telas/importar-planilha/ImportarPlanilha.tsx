/**
 * Tela: Importar planilha
 * Rota: /importar (sem item no menu; aberta pelo botão "Importar planilha" do Mapa de lojas).
 * Referência: Figma aprovado, página "5.8 Importar planilha"
 * (https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp).
 *
 * Fluxo: Arquivo (escolher ou soltar o .xlsx) → Aba (só abas visíveis e reconhecidas) → Prévia
 * (nada é gravado) → confirmação → Resultado. O arquivo é lido só no navegador. Estados:
 * inicial, carregando, arquivo inválido, nenhuma aba reconhecida, prévia (com ou sem erros),
 * confirmação e resultado. A lógica fica em servicos/importacao-servico.ts.
 */

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import {
  ErroPlanilha,
  gerarPrevia,
  gravarImportacao,
  lerAba,
  listarAbasVisiveis,
  type PlanilhaLida,
  type PreviaImportacao,
  type ResultadoGravacao,
} from '../../servicos/importacao-servico.ts';
import AreaArquivo, { type ErroArquivo } from './AreaArquivo.tsx';
import DialogoImportar from './DialogoImportar.tsx';
import EscolhaAba from './EscolhaAba.tsx';
import EsqueletoImportacao from './EsqueletoImportacao.tsx';
import PassosImportacao, { type EtapaAtual } from './PassosImportacao.tsx';
import PreviaImportacaoTela from './PreviaImportacaoTela.tsx';
import ResultadoImportacao from './ResultadoImportacao.tsx';
import { contarSobrescritas, formatarTamanho } from './importar-planilha-utilitarios.ts';
import '../ficha-loja/ficha-loja.css';
import '../ficha-loja/ficha-loja-dialogos.css';
import './importar-planilha.css';

type Fase = 'arquivo' | 'lendo' | 'aba' | 'previa' | 'resultado';

interface InfoArquivo {
  nome: string;
  tamanho: number;
}

const ETAPA_DA_FASE: Record<Fase, EtapaAtual> = {
  arquivo: 1,
  lendo: 2,
  aba: 2,
  previa: 3,
  resultado: 4,
};

const TITULO_INVALIDO = 'O arquivo não é uma planilha .xlsx válida';

function erroDeArquivo(nome: string, e: unknown): ErroArquivo {
  const mensagem = e instanceof ErroPlanilha ? e.message : '';
  if (!mensagem || /válida|corrompido/.test(mensagem)) {
    return {
      titulo: TITULO_INVALIDO,
      texto: `O arquivo ${nome} não pôde ser aberto. Escolha um arquivo no formato .xlsx (Excel). Nada foi gravado.`,
    };
  }
  return {
    titulo: 'Não foi possível ler o arquivo',
    texto: `${mensagem} Arquivo: ${nome}. Nada foi gravado.`,
  };
}

function ImportarPlanilha() {
  const navegar = useNavigate();
  const entradaArquivo = useRef<HTMLInputElement>(null);
  const regiao = useRef<HTMLDivElement>(null);
  const leitura = useRef(0);
  const primeiraRender = useRef(true);

  const [fase, setFase] = useState<Fase>('arquivo');
  const [erroArquivo, setErroArquivo] = useState<ErroArquivo | null>(null);
  const [arquivo, setArquivo] = useState<InfoArquivo>({ nome: '', tamanho: 0 });
  const [visiveis, setVisiveis] = useState(0);
  const [abas, setAbas] = useState<PlanilhaLida[]>([]);
  const [escolhida, setEscolhida] = useState('');
  const [gerando, setGerando] = useState(false);
  const [erroAba, setErroAba] = useState<string | null>(null);
  const [previa, setPrevia] = useState<PreviaImportacao | null>(null);
  const [sobrescrever, setSobrescrever] = useState<Record<number, boolean>>({});
  const [confirmando, setConfirmando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoGravacao | null>(null);
  const [sobrescritas, setSobrescritas] = useState(0);

  // Ao trocar de etapa, o foco vai para a região da etapa (leitores de tela anunciam a mudança).
  useEffect(() => {
    if (primeiraRender.current) {
      primeiraRender.current = false;
      return;
    }
    regiao.current?.focus();
  }, [fase]);

  const reiniciar = useCallback(() => {
    leitura.current++;
    setFase('arquivo');
    setErroArquivo(null);
    setAbas([]);
    setPrevia(null);
    setResultado(null);
    setSobrescrever({});
    setEscolhida('');
    setErroAba(null);
    setGerando(false);
  }, []);

  const abrirSeletor = () => entradaArquivo.current?.click();

  const abrirArquivo = useCallback(async (file: File) => {
    const id = ++leitura.current;
    const info = { nome: file.name, tamanho: file.size };
    setArquivo(info);
    setErroArquivo(null);
    setPrevia(null);
    setResultado(null);
    setSobrescrever({});
    setErroAba(null);

    if (!/\.xlsx$/i.test(file.name)) {
      setErroArquivo(erroDeArquivo(file.name, null));
      setFase('arquivo');
      return;
    }
    setFase('lendo');
    try {
      const nomes = await listarAbasVisiveis(file);
      const reconhecidas: PlanilhaLida[] = [];
      for (const nome of nomes) {
        try {
          const lida = await lerAba(file, nome);
          if (lida.obrigatoriasAusentes.length === 0) reconhecidas.push(lida);
        } catch (e) {
          // Aba sem cabeçalho reconhecível: fica de fora da lista; outros erros seguem para o catch externo.
          if (!(e instanceof ErroPlanilha)) throw e;
        }
      }
      if (id !== leitura.current) return;
      setVisiveis(nomes.length);
      setAbas(reconhecidas);
      setEscolhida(reconhecidas[0]?.aba ?? '');
      setFase('aba');
    } catch (e) {
      if (id !== leitura.current) return;
      setErroArquivo(erroDeArquivo(file.name, e));
      setFase('arquivo');
    }
  }, []);

  const aoEscolherArquivo = (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (file) void abrirArquivo(file);
  };

  const verPrevia = async () => {
    const planilha = abas.find((a) => a.aba === escolhida);
    if (!planilha) return;
    setGerando(true);
    setErroAba(null);
    try {
      const nova = await gerarPrevia(planilha);
      setPrevia(nova);
      setSobrescrever({});
      setFase('previa');
    } catch {
      setErroAba('Tente de novo ou escolha outro arquivo.');
    } finally {
      setGerando(false);
    }
  };

  const confirmar = async () => {
    if (!previa) return;
    // Só as linhas "Atualizar" com troca e caixa marcada valem; as demais ficam sem sobrescrever.
    const marcadas: Record<number, boolean> = {};
    for (const l of previa.linhas) {
      if (l.status === 'atualizar' && l.temTroca && sobrescrever[l.numeroLinha]) {
        marcadas[l.numeroLinha] = true;
      }
    }
    const gravado = await gravarImportacao(previa, { sobrescrever: marcadas });
    setSobrescritas(contarSobrescritas(previa.linhas, marcadas));
    setResultado(gravado);
    setConfirmando(false);
    setFase('resultado');
  };

  const detalheArquivo = `${formatarTamanho(arquivo.tamanho)} · lido no navegador`;
  const planilhaEscolhida = abas.find((a) => a.aba === escolhida);

  return (
    <div className="importar-planilha">
      <input
        ref={entradaArquivo}
        type="file"
        className="ip-oculto"
        accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        aria-label="Arquivo da planilha (.xlsx)"
        tabIndex={-1}
        onChange={aoEscolherArquivo}
      />

      <header className="ip-cabecalho">
        <Link to="/mapa" className="ip-voltar">
          <Icone name="back" tamanho={16} />
          Voltar ao Mapa de lojas
        </Link>
        <div>
          <div className="ip-rotulo">Operação</div>
          <h1 className="ip-titulo">Importar planilha</h1>
          <p className="ip-descricao">
            Cadastre várias lojas de uma vez a partir de uma planilha .xlsx. Você confere tudo antes
            de gravar.
          </p>
        </div>
        <PassosImportacao atual={ETAPA_DA_FASE[fase]} />
      </header>

      <div ref={regiao} tabIndex={-1} className="ip-etapa">
        {fase === 'arquivo' && (
          <AreaArquivo erro={erroArquivo} onEscolher={abrirSeletor} onSoltar={abrirArquivo} />
        )}
        {fase === 'lendo' && <EsqueletoImportacao />}
        {fase === 'aba' && (
          <EscolhaAba
            nomeArquivo={arquivo.nome}
            detalheArquivo={detalheArquivo}
            visiveis={visiveis}
            abas={abas.map((a) => ({ nome: a.aba, linhas: a.linhas.length }))}
            escolhida={escolhida}
            gerando={gerando}
            erro={erroAba}
            onEscolherAba={setEscolhida}
            onVerPrevia={verPrevia}
            onOutroArquivo={abrirSeletor}
            onCancelar={() => navegar('/mapa')}
          />
        )}
        {fase === 'previa' && previa && planilhaEscolhida && (
          <PreviaImportacaoTela
            nomeArquivo={arquivo.nome}
            previa={previa}
            colunasLidas={planilhaEscolhida.colunasLidas}
            sobrescrever={sobrescrever}
            onSobrescrever={(n, m) => setSobrescrever((atual) => ({ ...atual, [n]: m }))}
            onImportar={() => setConfirmando(true)}
            onOutroArquivo={abrirSeletor}
            onCancelar={() => navegar('/mapa')}
          />
        )}
        {fase === 'resultado' && resultado && previa && (
          <ResultadoImportacao
            nomeArquivo={arquivo.nome}
            aba={previa.aba}
            resultado={resultado}
            sobrescritas={sobrescritas}
            onOutroArquivo={reiniciar}
          />
        )}
      </div>

      {confirmando && previa && (
        <DialogoImportar
          nomeArquivo={arquivo.nome}
          aba={previa.aba}
          totais={previa.totais}
          sobrescritas={contarSobrescritas(previa.linhas, sobrescrever)}
          onConfirmar={confirmar}
          onCancelar={() => setConfirmando(false)}
        />
      )}
    </div>
  );
}

export default ImportarPlanilha;
