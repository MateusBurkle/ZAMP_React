import type { RouteObject } from 'react-router';
import GuiaUso from '../telas/ajuda/GuiaUso.tsx';
import AgendaFornecedores from '../telas/agenda-fornecedores/AgendaFornecedores.tsx';
import Biblioteca from '../telas/biblioteca/Biblioteca.tsx';
import NovoProcedimento from '../telas/cadastro/NovoProcedimento.tsx';
import Checklist from '../telas/checklist/Checklist.tsx';
import DadosPapeis from '../telas/dados/DadosPapeis.tsx';
import Demandas from '../telas/demandas/Demandas.tsx';
import DetalheProcedimento from '../telas/detalhe-procedimento/DetalheProcedimento.tsx';
import EntregaLoja from '../telas/entrega-loja/EntregaLoja.tsx';
import Entrar from '../telas/entrar/Entrar.tsx';
import FichaLoja from '../telas/ficha-loja/FichaLoja.tsx';
import DetalheGravacao from '../telas/gravacoes/DetalheGravacao.tsx';
import Gravacoes from '../telas/gravacoes/Gravacoes.tsx';
import HorseLoja from '../telas/horse-loja/HorseLoja.tsx';
import HorsePainel from '../telas/horse-painel/HorsePainel.tsx';
import Implantacoes from '../telas/implantacoes/Implantacoes.tsx';
import ImportarPlanilha from '../telas/importar-planilha/ImportarPlanilha.tsx';
import Inicio from '../telas/inicio/Inicio.tsx';
import Lojas from '../telas/lojas/Lojas.tsx';
import MapaLojas from '../telas/mapa-lojas/MapaLojas.tsx';
import PaginaNaoEncontrada from '../telas/nao-encontrada/PaginaNaoEncontrada.tsx';
import Relatorio from '../telas/relatorio/Relatorio.tsx';
import RegrasPrazo from '../telas/regras-prazo/RegrasPrazo.tsx';
import Sistemas from '../telas/sistemas/Sistemas.tsx';
import LayoutPrincipal from './LayoutPrincipal.tsx';

// Mapa de rotas (docs/plano_migracao_react.md, seção 5).
export const routes: RouteObject[] = [
  // Fora do layout: tela sem menu.
  { path: '/entrar', element: <Entrar /> },
  {
    element: <LayoutPrincipal />,
    children: [
      { index: true, element: <Inicio /> },
      { path: 'biblioteca', element: <Biblioteca /> },
      { path: 'biblioteca/:id', element: <DetalheProcedimento /> },
      { path: 'cadastro', element: <NovoProcedimento /> },
      { path: 'demandas', element: <Demandas /> },
      { path: 'agenda-fornecedores', element: <AgendaFornecedores /> },
      { path: 'mapa', element: <MapaLojas /> },
      { path: 'importar', element: <ImportarPlanilha /> },
      { path: 'implantacoes', element: <Implantacoes /> },
      { path: 'lojas', element: <Lojas /> },
      { path: 'lojas/:id', element: <FichaLoja /> },
      { path: 'lojas/:id/checklist', element: <Checklist /> },
      { path: 'lojas/:id/entrega', element: <EntregaLoja /> },
      { path: 'lojas/:id/horse', element: <HorseLoja /> },
      { path: 'horse', element: <HorsePainel /> },
      { path: 'relatorio', element: <Relatorio /> },
      { path: 'regras-prazo', element: <RegrasPrazo /> },
      { path: 'sistemas', element: <Sistemas /> },
      { path: 'gravacoes', element: <Gravacoes /> },
      { path: 'gravacoes/:id', element: <DetalheGravacao /> },
      { path: 'dados', element: <DadosPapeis /> },
      { path: 'ajuda', element: <GuiaUso /> },
      { path: '*', element: <PaginaNaoEncontrada /> },
    ],
  },
];
