import { Link, useLocation } from 'react-router';

const abas = [
  { path: '/agenda-fornecedores', label: 'Agenda' },
  { path: '/regras-prazo', label: 'Regras de prazo' },
] as const;

function semBarraFinal(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') || '/' : pathname;
}

// Abas da área Agenda (5.11). Cada aba é a própria rota. O contexto de loja (state da navegação)
// segue na troca de aba, para o "Voltar" continuar levando à Ficha. Vindo da Agenda, a tela de
// regras marca "de: agenda", como o botão "Regras de prazo" do cabeçalho da Agenda.
function AbasAgenda({ pathname }: { pathname: string }) {
  const { state } = useLocation() as { state: unknown };
  const atual = semBarraFinal(pathname);
  const contexto = typeof state === 'object' && state !== null ? (state as object) : {};
  return (
    <nav className="abas-agenda" aria-label="Agenda">
      {abas.map((aba) => {
        const ativa = aba.path === atual;
        return (
          <Link
            key={aba.path}
            to={aba.path}
            state={aba.path === '/regras-prazo' ? { ...contexto, de: 'agenda' } : contexto}
            className={ativa ? 'abas-agenda__aba abas-agenda__aba--ativa' : 'abas-agenda__aba'}
            aria-current={ativa ? 'page' : undefined}
          >
            {aba.label}
          </Link>
        );
      })}
    </nav>
  );
}

export default AbasAgenda;
