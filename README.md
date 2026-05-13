# Assisty Front — React + Vite

Interface web para consumir a [API Assisty](../back/README.md). Stack obrigatória: **React 18 + Vite + TypeScript**. Diferenciais implementados: TanStack Query, Zustand (auth + tema), Recharts, react-hot-toast, tema claro/escuro com preferência persistida, layout responsivo.

---

## Sumário

1. [Como executar](#como-executar)
2. [Variáveis de ambiente](#variáveis-de-ambiente)
3. [Estrutura de pastas](#estrutura-de-pastas)
4. [Decisões técnicas](#decisões-técnicas)
5. [Telas](#telas)

---

## Como executar

> Pré-requisitos: Node 18+ e a API rodando em `http://localhost:8000` (veja [back/README.md](../back/README.md)).

```bash
cd front
cp .env.example .env       # ajuste VITE_API_BASE_URL se necessário
npm install
npm run dev                # abre em http://localhost:5173
```

Login padrão: **admin / admin123** (configurável no backend via `.env`).

Para build/preview de produção:

```bash
npm run build
npm run preview
```

---

## Variáveis de ambiente

| Variável | Default | Descrição |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000` | URL base da API |

---

## Estrutura de pastas

```
front/
├── src/
│   ├── api/                # Funções de chamada à API (Axios)
│   ├── components/         # Componentes reutilizáveis (Layout, Modal, Form, etc.)
│   ├── hooks/              # Hooks de query/mutation + utilitários
│   ├── lib/                # http (axios), queryClient, formatadores
│   ├── pages/              # Páginas (Login, Dashboard, Clientes)
│   ├── store/              # Stores Zustand (auth, tema)
│   ├── styles/global.css   # Design tokens (vars CSS) + utilitários
│   ├── types/              # Tipos TypeScript compartilhados
│   ├── App.tsx             # Router + providers
│   └── main.tsx            # Bootstrap
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## Decisões técnicas

### Estado e dados

* **TanStack Query** cuida do cache, refetch e estados de loading/erro de toda a chamada de rede. Mutations já invalidam as listas correlatas automaticamente.
* **Zustand** com middleware `persist` guarda token (com `expiresAt`) e tema. Optei por Zustand em vez de Context porque é mais leve e o seletor evita re-renderizar componentes que não usam aquele pedaço de estado.

### Comunicação com a API

Cliente Axios em [`src/lib/http.ts`](src/lib/http.ts) com interceptors que:

1. injetam o JWT em toda requisição;
2. fazem logout automático quando a API responde 401.

A função `extractErrorMessage` extrai `detail` do payload de erro padrão do FastAPI para exibir nos toasts.

### Rotas protegidas

`ProtectedRoute` consulta `useAuthStore.isAuthenticated()` (que considera `expiresAt`) e redireciona para `/login` preservando a rota destino.

### UI / UX

* Design tokens em CSS variables, tema light/dark via `data-theme` no `<html>`.
* Layout `grid` com sidebar persistente em telas largas e colapsada em telas estreitas.
* Toasts via `react-hot-toast` para feedback imediato.
* Filtros têm **debounce** (350ms) no campo de busca; toda a configuração de filtros e paginação fica na **querystring** — refresh e share preservam o estado.
* Tabela de clientes mostra dados mascarados vindos do backend; o detalhe (modal de edição) busca os dados sem máscara.
* Formulário aplica **máscara em tempo real** (CPF/CNPJ/CEP/telefone) e **valida dígito verificador** local antes de submeter, evitando ida desnecessária ao backend.

### Performance

* Páginas internas (`Dashboard` e `Clientes`) são **lazy-loaded** via `React.lazy` + `Suspense`.
* `vite.config.ts` define `manualChunks` separando `react-vendor`, `query`, `charts` e `http` — o bundle inicial fica leve e Recharts só carrega quando o dashboard abre.

### Resiliência

* `ErrorBoundary` global captura erros de render e mostra um fallback amigável.
* Interceptor do Axios faz logout automático em `401`.

### Acessibilidade

* Labels associados, atalho `Esc` para fechar modal, foco visível nos inputs, `aria-modal`/`aria-label` em diálogos.

---

## Telas

| Rota | Descrição |
|---|---|
| `/login` | Login com credenciais fake |
| `/dashboard` | Cards de KPIs + gráficos das procedures + tabela detalhada |
| `/clientes` | Tabela paginada com filtros (busca, UF, microrregião, vendedor, tipo), CRUD e soft delete |

Atualizações na tabela e no dashboard são imediatas após criar/editar/remover, graças à invalidação de cache do React Query.
