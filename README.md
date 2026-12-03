# Engo Learn Frontend

Engo Learn is an English-learning platform for Vietnamese learners. This repository contains the web application for learners and the management console for authorized staff. It integrates with the [Engo Learn Backend](https://github.com/engolearn-platform/engolearn-backend) for authentication, learning content, assessments, AI speaking sessions and management operations.

## Tech stack

| Area | Technology |
| --- | --- |
| UI | React 19, TypeScript 5.8 |
| Development and build | Vite 6 |
| Routing | React Router 7 (`react-router`) |
| Styling and UI primitives | Tailwind CSS 4, shadcn/ui, Radix UI, Lucide |
| Testing | Node.js test runner, jsdom |
| Integration | REST API, cookie-based authentication, WebSocket |

## Getting started

### Prerequisites

- Git, Node.js 22.18+ (recommended within the Node 22 release line) and npm.
- A running Engo Learn Backend instance. Follow the backend repository's setup instructions, including its required services and database configuration.
- A valid backend account for authenticated features and the appropriate role for management features.
- A browser with microphone permission for voice-based Speaking practice.

### 1. Clone and install

```bash
git clone --branch dev https://github.com/engolearn-platform/engolearn-frontend.git
cd engolearn-frontend
npm ci
```

### 2. Configure the environment

Create a `.env` file in the repository root (next to `package.json` and `vite.config.ts`):

```dotenv
VITE_API_PROXY_TARGET=http://localhost:8080
```

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_PROXY_TARGET` | `http://localhost:8080` | Backend HTTP(S) origin used by the Vite development proxy for both REST API and WebSocket traffic. |

This is the only environment setting needed for the standard local application setup. The default is used when the variable is omitted. Change the origin if the backend runs on another reachable host or port. Do not append `/api` or `/ws` to the target.

Use the same target for all business modules, including Speaking. Start with no separate WebSocket origin override so that both transports use the development proxy.

Restart the development server after changing `.env`. Local `.env` and `.env.local` files are ignored by Git. Never put backend credentials, provider keys, passwords or tokens in frontend `VITE_*` variables; they may be exposed to the browser.

### 3. Start the application

With the backend running:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The port is strict: if port 3000 is occupied, stop the conflicting process before starting Vite.

## Backend integration

The application uses same-origin requests for local development. Vite forwards both traffic types to the configured backend origin:

```text
Browser (http://localhost:3000)
  |-- REST API   /api/... ---------+
  |-- WebSocket /ws/... -----------+
                                   |
                               Vite proxy
                                   |
                            VITE_API_PROXY_TARGET
                                   |
                      Engo Learn Backend (:8080 by default)
```

- REST requests use the shared HTTP service and relative API paths. Authentication and session refresh are handled through the shared cookie-based session.
- Speaking establishes a ticket-based WebSocket connection using the backend-provided relative socket path. By default, its origin follows the browser (`ws://` on HTTP, `wss://` on HTTPS).
- Backend authorization is authoritative. Frontend route guards and role-dependent UI are not substitutes for server-side authorization.
- If requests fail, check that the backend is running, the configured origin is reachable, the user session is valid and the proxy can forward the relevant path. For voice practice, also check browser microphone permissions.

See [API integration](docs/engineering/guides/api-integration.md), [HTTP service](docs/engineering/guides/http-service.md) and [Speaking with AI](docs/features/speaking-with-ai/README.md).

## Business modules

Features are organized by business domain rather than by user role.

| Module | Responsibility |
| --- | --- |
| `landing-page` | Public entry and learning resource navigation |
| `auth` | Authentication, session and authorization capabilities |
| `placement` | Learner placement and placement management |
| `topic` | Topic catalog, learning resources, practice and content management |
| `grammar` | Grammar learning and content management |
| `learning-path` | Learning paths, practice and learning path management |
| `assessment` | Periodic learner assessments and assessment management |
| `speaking` | AI speaking sessions, voice interaction and assessment presentation |
| `companion` | Learning companion capabilities |
| `subscription` | Learner subscriptions and subscription management |
| `user-management` | User administration |
| `management-dashboard` | Management dashboard |

Legacy `Post` and `Product` examples remain in the source tree but are not templates for new business modules.

## Project architecture

```text
src/
├── core/                # App-wide layouts, global styles, UI primitives
├── shared/              # Feature-neutral components, hooks, HTTP and utilities
├── features/            # Business-domain modules
│   ├── auth/
│   ├── topic/
│   ├── speaking/
│   └── ...
├── router.tsx           # Central route aggregation
└── main.tsx             # Application entry point
```

A feature uses the folders it needs: `components/`, `hooks/`, `services/`, `types/`, `views/`, optional `contract/` and `routes.ts`. Learning and management surfaces may be separated within components and views while sharing the domain's types and services.

- Keep domain-specific capabilities in their owning feature. Cross-feature imports are permitted only through the provider's published `contract/index.ts`; avoid importing another feature's internals or creating dependency cycles.
- Use `shared/` only for genuinely feature-neutral functionality and `core/` for app-wide infrastructure.
- Register feature route groups in `src/router.tsx` and follow the authorization policy for protected routes and role-dependent UI.
- Follow the design system and reuse existing UI primitives.

| Alias | Path |
| --- | --- |
| `@/` | `src/` |
| `@features/` | `src/features/` |
| `@shared/` | `src/shared/` |

The [project structure guide](docs/architecture/project-structure.md) is the architectural source of truth and takes precedence over this summary.

## Development and verification

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build production assets into `dist/` |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build locally |
| `npm run test:auth` | Authentication and role policy tests |
| `npm run test:speaking` | Speaking protocol, API, socket URL and UI tests |
| `npm run test:topic` | Topic API, catalog, lesson and audio tests |
| `npm run test:topic-api` | Topic API boundary and generated type checks |
| `npm run test:topic-management-read` | Topic management read tests |
| `npm run topic:types` | Generate Topic API types |
| `npm run topic:types:check` | Check generated Topic API types for drift |
| `npm run test:learning-path-passages` | Learning path passage management tests |
| `npm run test:management-dashboard` | Management dashboard service tests |
| `npm run test:home-live` | Live learner home summary verification (requires backend setup) |

Run build and lint before submitting code changes, along with relevant feature tests. Verify real backend integration against the running application and authenticated backend; unit or contract tests alone do not establish end-to-end behavior. See the [testing guide](docs/engineering/guides/testing.md) and [AGENTS.md](AGENTS.md).

## Production deployment

```bash
npm run build
```

Serve `dist/` using a production host with SPA route fallback. The Vite development proxy is not part of the built application; `VITE_API_PROXY_TARGET` does not configure production hosting.

For a single-origin deployment, configure the hosting or reverse-proxy layer to forward `/api/*` and WebSocket upgrades on `/ws/*` to the backend while preserving authentication behavior. Use HTTPS and WSS in production.

The current [Vercel configuration](vercel.json) defines API routing and SPA fallback but does not define a WebSocket proxy. A deployment that relies on same-origin Speaking WebSockets must provide this capability separately in its hosting infrastructure; the local setup above does not by itself configure production connectivity.

## Documentation

| Area | Reference |
| --- | --- |
| Architecture | [Project structure](docs/architecture/project-structure.md) |
| Security | [Authorization and RBAC](docs/architecture/security-authorization.md) |
| Engineering | [API integration](docs/engineering/guides/api-integration.md) · [HTTP service](docs/engineering/guides/http-service.md) · [Testing](docs/engineering/guides/testing.md) |
| Design system | [Principles](docs/design-system/principles.md) · [Tokens](docs/design-system/tokens.yaml) · [Components](docs/design-system/components.md) · [Patterns](docs/design-system/patterns.md) |
| Features | [Feature documentation](docs/features/) · [Speaking with AI](docs/features/speaking-with-ai/README.md) · [Periodic assessment (F01/F02)](docs/features/assessment/README.md) |
| Contributor and agent workflow | [AGENTS.md](AGENTS.md) |

Keep documentation and implementation aligned in the same change. When working on a feature, read its applicable documentation and agent instructions before making changes.
