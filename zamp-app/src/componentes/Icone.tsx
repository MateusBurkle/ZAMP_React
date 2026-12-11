import type { ReactNode } from 'react';

// Ícones de traço do protótipo (I3 e função ic em js/app.js), recriados como JSX.
const paths = {
  home: (
    <>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5 10v10h14V10" />
    </>
  ),
  book: (
    <>
      <path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0" />
      <path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0" />
      <path d="M3 6v13" />
      <path d="M12 6v13" />
      <path d="M21 6v13" />
    </>
  ),
  task: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  map: (
    <>
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z" />
      <path d="M9 4v14M15 6v14" />
    </>
  ),
  rocket: (
    <>
      <path d="M4 13a8 8 0 0 1 7 7a6 6 0 0 0 3-5a9 9 0 0 0 6-8a3 3 0 0 0-3-3a9 9 0 0 0-8 6a6 6 0 0 0-5 3" />
      <path d="M7 14a6 6 0 0 0-3 6a6 6 0 0 0 6-3" />
      <circle cx="15" cy="9" r="1" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1 1-1.1 1.7M12 17h.01" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  play: (
    <>
      <path d="M5 3l14 9-14 9V3z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M3 10h18M9 3v3M15 3v3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  flag: (
    <>
      <path d="M5 5v14h2l1-4h7l-1 4h2V5h-2l1-4H5l1 4z" />
    </>
  ),
  'clipboard-alert': (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <rect x="9" y="2.5" width="6" height="3.5" rx="1" />
      <path d="M12 10v4M12 17h.01" />
    </>
  ),
  list: (
    <>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </>
  ),
  'map-pin': (
    <>
      <path d="M12 2C8.1 2 5 5.1 5 9c0 5.3 7 13 7 13s7-7.7 7-13c0-3.9-3.1-7-7-7zm0 10c-1.7 0-3-1.3-3-3s1.3-3 3-3 3 1.3 3 3-1.3 3-3 3z" />
    </>
  ),
  project: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1" />
      <path d="M3 10h18M9 4v16" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  alert: (
    <>
      <path d="M12 2L2 20h20L12 2zm0 15h.01M12 11v3" />
    </>
  ),
  'arrow-right': (
    <>
      <path d="M5 12h14M12 5l7 7-7 7" />
    </>
  ),
  tpl: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M4 10h16M10 10v10" />
    </>
  ),
  right: (
    <>
      <path d="m9 6 6 6-6 6" />
    </>
  ),
  edit: (
    <>
      <path d="M3 17.25V21h3.75L17.81 9.94m-5.75-5.75L21 7" />
      <path d="m3 17.25 10.06-10.06" strokeLinecap="round" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </>
  ),
  check: (
    <>
      <path d="m5 12 5 5 9-10" />
    </>
  ),
  sys: (
    <>
      <rect x="3" y="4" width="18" height="6" rx="2" />
      <rect x="3" y="14" width="18" height="6" rx="2" />
      <path d="M7 7h.01M7 17h.01" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20a8 8 0 0 1 16 0" />
    </>
  ),
  file: (
    <>
      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
      <polyline points="13 2 13 9 20 9" />
    </>
  ),
  // Demandas (I3.cal, I3.left, I3.grip, I3.chat, I3.arch do protótipo; up e down seguem o mesmo traço)
  cal: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M8 3v4M16 3v4" />
    </>
  ),
  left: <path d="m15 6-6 6 6 6" />,
  up: <path d="m6 15 6-6 6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  grip: (
    <>
      <circle cx="9" cy="6" r="1.2" />
      <circle cx="15" cy="6" r="1.2" />
      <circle cx="9" cy="12" r="1.2" />
      <circle cx="15" cy="12" r="1.2" />
      <circle cx="9" cy="18" r="1.2" />
      <circle cx="15" cy="18" r="1.2" />
    </>
  ),
  chat: <path d="M5 5h14v10H10l-5 4z" />,
  arch: (
    <>
      <rect x="4" y="4" width="16" height="5" rx="1" />
      <path d="M6 9v10h12V9M10 13h4" />
    </>
  ),
  x: <path d="M18 6 6 18M6 6l12 12" />,
  // Gravações (I3.video e lista com marcadores do protótipo)
  video: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m10 9 5 3-5 3z" />
    </>
  ),
  // Voltar e seguir (I3.back e I3.arrow do protótipo), com haste; diferentes de left, right e arrow-right.
  back: <path d="M19 12H5M11 18l-6-6 6-6" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  // Baixar arquivo (IC2.down do protótipo).
  baixar: <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />,
  // Dados e papéis (I3.data do protótipo), usado na barra "Seções da Biblioteca".
  data: <path d="M7 7h11l-3-3M17 17H6l3 3" />,
  'lista-marcadores': (
    <>
      <path d="M8 6h13M8 12h13M8 18h13" />
      <circle cx="3.5" cy="6" r="1" />
      <circle cx="3.5" cy="12" r="1" />
      <circle cx="3.5" cy="18" r="1" />
    </>
  ),
  // Sistemas: desenhos exatos do protótipo, diferentes de flag, file e search.
  // bandeira = I3.flag; arquivo = I3.file.
  bandeira: <path d="M5 21V4h11l-2 4 2 4H5" />,
  arquivo: (
    <>
      <path d="M14 3H6v18h12V7z" />
      <path d="M14 3v4h4" />
    </>
  ),
  // busca = lupa do helper search() do protótipo: traço 2 e pontas padrão (sobrepõem o svg).
  busca: (
    <g strokeWidth="2" strokeLinecap="butt" strokeLinejoin="miter">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </g>
  ),
  // Ícones da tela Implantações (traço 1,8, mesma grade 24x24)
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5z" />
      <path d="m3 13 9 5 9-5" />
      <path d="m3 17.5 9 5 9-5" />
    </>
  ),
  'play-circle': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m10 8.5 5.5 3.5-5.5 3.5z" />
    </>
  ),
  'shield-alert': (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.5 3.1 8 7.5 9.5 4.4-1.5 7.5-5 7.5-9.5V6z" />
      <path d="M12 8.5v4M12 16h.01" />
    </>
  ),
  'shield-check': (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.5 3.1 8 7.5 9.5 4.4-1.5 7.5-5 7.5-9.5V6z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  'clipboard-check': (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V3h6v1M9.5 13l2 2 3.5-4" />
    </>
  ),
  'clipboard-plus': (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V3h6v1M12 10v7M8.5 13.5h7" />
    </>
  ),
  'bar-chart': <path d="M5 20V10M12 20V4M19 20v-7" />,
  'alert-triangle': (
    <>
      <path d="M12 3.5 2.5 20h19z" />
      <path d="M12 10v4.5M12 17.5h.01" />
    </>
  ),
  'external-link': (
    <>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 0 0-14.5-4M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.5 4M20 20v-4h-4" />
    </>
  ),
  'chevron-left': <path d="m15 6-6 6 6 6" />,
  'chevron-right': <path d="m9 6 6 6-6 6" />,
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  // Cabeça de cavalo em perfil (HORSE, 5.3f): traço 1,8, sem preenchimento, grade 24x24.
  horse: (
    <>
      <path d="M11 3.6 9.1 7 6.4 8.2 2.7 12.8 4 15.5l2.4-.6 2.7-2.5-1.8 8.2h13.2C20.5 14 18.5 8 14 5.7z" />
      <path d="M13.2 6.4c.2 3.6 4.2 6.1 4.7 14.2" />
      <path d="M8.6 9.7h.01M5.9 12.5h.01" />
    </>
  ),
  send: (
    <>
      <path d="M21 3 10 14" />
      <path d="M21 3 14.5 21l-4-7-7-4z" />
    </>
  ),
  pencil: (
    <>
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" />
      <path d="m13.5 6.5 4 4" />
    </>
  ),
  filter: <path d="M4 5h16l-6 7.5V19l-4 1.5v-8z" />,
  'map-pin-line': (
    <>
      <path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  // Ícones da tela Demandas (traço 1,8, mesma grade 24x24)
  kanban: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M8.5 8v8M15.5 8v5" />
    </>
  ),
  'calendar-days': (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M3 10h18M8 2.5v3M16 2.5v3M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" />
    </>
  ),
  message: (
    <path d="M5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H11l-5 4v-4h-.5A1.5 1.5 0 0 1 4 14.5v-9A1.5 1.5 0 0 1 5.5 4z" />
  ),
  'align-left': <path d="M4 6h16M4 10h10M4 14h16M4 18h10" />,
  tag: (
    <>
      <path d="M3.5 12.2V5A1.5 1.5 0 0 1 5 3.5h7.2a1.5 1.5 0 0 1 1.06.44l7.3 7.3a1.5 1.5 0 0 1 0 2.12l-7.2 7.2a1.5 1.5 0 0 1-2.12 0l-7.3-7.3a1.5 1.5 0 0 1-.44-1.06z" />
      <path d="M8 8h.01" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8" />
    </>
  ),
  'check-circle': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.2 2.4 2.4 4.6-5.1" />
    </>
  ),
  'circle-dot': (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  inbox: (
    <>
      <path d="m3.5 13.5 2.4-8a1.5 1.5 0 0 1 1.44-1h9.32a1.5 1.5 0 0 1 1.44 1l2.4 8" />
      <path d="M3.5 13.5V18A1.5 1.5 0 0 0 5 19.5h14a1.5 1.5 0 0 0 1.5-1.5v-4.5h-5l-1 2h-5l-1-2z" />
    </>
  ),
  'chevron-up': <path d="m6 15 6-6 6 6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  'arrow-up': <path d="M12 19V5M6 11l6-6 6 6" />,
  'arrow-down': <path d="M12 5v14M6 13l6 6 6-6" />,
  // Biblioteca e Início (traço 1,8, mesma grade 24x24)
  estrela: <path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.7l6.2-.9z" />,
  'pie-chart': (
    <>
      <path d="M12 3v9h9A9 9 0 1 1 12 3z" />
      <path d="M15 3.5A9 9 0 0 1 20.5 9H15z" />
    </>
  ),
  // Início: Hoje e amanhã e Próximas inaugurações (5.5; traço 1,8, mesma grade 24x24)
  store: (
    <>
      <path d="M4 9.5 5.5 4h13L20 9.5" />
      <path d="M4 9.5a2.67 2.67 0 0 0 5.33 0 2.67 2.67 0 0 0 5.34 0A2.67 2.67 0 0 0 20 9.5" />
      <path d="M5 12.5V20h14v-7.5" />
      <path d="M10 20v-4.5h4V20" />
    </>
  ),
  'alert-circle': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5M12 16h.01" />
    </>
  ),
  'calendar-check': (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
      <path d="m9 15 2.2 2.2L15.5 13" />
    </>
  ),
  sliders: (
    <>
      <path d="M6 4v16M12 4v16M18 4v16" />
      <path d="M4 9h4M10 14h4M16 8h4" />
    </>
  ),
  undo: (
    <>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </>
  ),
  // Ícones da importação de planilha (5.8)
  upload: <path d="M12 16V5m0 0-4 4m4-4 4 4M5 20h14" />,
  'eye-off': (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 6.1A9.6 9.6 0 0 1 12 6c5 0 8.5 4.2 9.5 6-.4.8-1.3 2-2.5 3.1M6.3 7.7C4.3 9 3 10.9 2.5 12c1 1.8 4.5 6 9.5 6 1.5 0 2.8-.4 4-1" />
      <path d="M9.9 10a3 3 0 0 0 4.1 4.1" />
    </>
  ),
  columns: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16M15 4v16" />
    </>
  ),
  table: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18M3 15h18M9 10v10" />
    </>
  ),
  'file-x': (
    <>
      <path d="M6 3h8l5 5v13H6z" />
      <path d="M14 3v5h5M10 12.5l4 4m0-4-4 4" />
    </>
  ),
  // Entrega da loja (5.9)
  link: (
    <>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" />
    </>
  ),
  flask: (
    <>
      <path d="M10 2v7.53a2 2 0 0 1-.21.9L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45L14.21 10.43a2 2 0 0 1-.21-.9V2" />
      <path d="M8.5 2h7M7 16h10" />
    </>
  ),
  relatorio: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4" />
      <path d="M9.5 17v-3M12 17v-5.5M14.5 17v-2" />
    </>
  ),
  pause: <path d="M9 5v14M15 5v14" />,
  impressora: (
    <>
      <path d="M7 9V3.5h10V9" />
      <path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
      <rect x="7" y="14" width="10" height="6.5" rx="1" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type NomeIcone = keyof typeof paths;

interface IconeProps {
  name: NomeIcone;
  className?: string;
  /** Tamanho em px (padrão do projeto: 16, 18 ou 20). Sem valor, o CSS do contexto define. */
  tamanho?: 16 | 18 | 20;
}

// Ícone decorativo: sempre acompanhado de texto visível ou rótulo acessível.
function Icone({ name, className, tamanho }: IconeProps) {
  return (
    <svg
      className={className ? `icone ${className}` : 'icone'}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      width={tamanho}
      height={tamanho}
      // Inline vence o .icone{width:18px} do global.css; sem `tamanho`, o CSS do contexto manda.
      style={tamanho ? { width: tamanho, height: tamanho } : undefined}
    >
      {paths[name]}
    </svg>
  );
}

export default Icone;
