<div align="center">
  <img src="https://raw.githubusercontent.com/engolearn-platform/.github/main/profile/assets/engolearn-mark.png" alt="EngoLearn brand mark" width="88" />
  <h1>EngoLearn Frontend</h1>
  <p><strong>A connected learning experience, powered by AI.</strong></p>
  <p>
    <img alt="React 19" src="https://img.shields.io/badge/React-19-006565?style=flat-square" />
    <img alt="TypeScript 5.8" src="https://img.shields.io/badge/TypeScript-5.8-006565?style=flat-square" />
    <img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-006565?style=flat-square" />
    <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-006565?style=flat-square" />
  </p>
  <p>
    <a href="https://engolearn.vercel.app/"><strong>Live demo</strong></a> &nbsp;·&nbsp;
    <a href="https://github.com/engolearn-platform/engolearn-backend">Backend</a> &nbsp;·&nbsp;
    <a href="https://github.com/engolearn-platform">Organization</a>
  </p>
</div>

---

## Overview

EngoLearn is an English learning platform designed for Vietnamese learners. It brings structured lessons, daily practice, proficiency assessment, and AI-assisted learning together in a single web application.

This repository contains the learner experience and the management console for authorized staff. Learners can explore content aligned with their proficiency, build a learning routine, review their progress, and interact with Engo, the AI learning companion.

**Quick navigation:** [Key features](#key-features) · [Showcase](#product-showcase) · [Architecture](#frontend-architecture) · [Design system](#design-system) · [Technology stack](#technology-stack) · [Getting started](#getting-started) · [Development](#development--verification) · [Deployment](#deployment) · [Documentation](#documentation)

## Key Features

| Experience | What it offers |
| --- | --- |
| **Structured learning** | Explore topics, learn vocabulary and useful expressions, follow a grammar roadmap, and reinforce knowledge through exercises. |
| **Personalized learning paths** | Follow a structured learning plan with daily practice, progress tracking, and results. |
| **AI speaking practice** | Practice spoken conversations with AI through microphone input and audio responses, then review available speech and language feedback. |
| **AI learning companion** | Chat with Engo in a movable panel or expanded workspace, attach supported Topic lesson context, and manage remembered learning preferences. |
| **Proficiency assessment** | Take placement and periodic assessments, review results, and identify areas for improvement. |
| **Progress & subscription** | Review learning progress, manage the learner profile, and access trial or paid subscription benefits. |
| **Management console** | Manage learning content, assessment resources, users, and subscription policies through role-authorized interfaces. |

## Product Showcase

Screenshots of EngoLearn running locally with the real backend and synthetic learner data. The application interface is in Vietnamese. Select an image to view the full-size screenshot.

### Public landing page

[![EngoLearn landing page with CEFR learning journey and entry points](docs/assets/showcase/landing.png)](docs/assets/showcase/landing.png)

### Learner dashboard

[![Learner dashboard showing progress, assessment scores and the active learning path](docs/assets/showcase/dashboard.png)](docs/assets/showcase/dashboard.png)

### Learning and practice

<table>
  <tr>
    <td width="50%"><strong>Topic Learning</strong><br/>Scenario-based lessons, vocabulary, expressions and completion progress.</td>
    <td width="50%"><strong>Learning Path</strong><br/>Personalized micro-skill practice, active progress and previous paths.</td>
  </tr>
  <tr>
    <td><a href="docs/assets/showcase/topic-learning.png"><img src="docs/assets/showcase/topic-learning.png" alt="Topic detail with lesson completion and progress" width="100%" /></a></td>
    <td><a href="docs/assets/showcase/learning-paths.png"><img src="docs/assets/showcase/learning-paths.png" alt="Learning path list showing active practice and history" width="100%" /></a></td>
  </tr>
</table>

## Frontend Architecture

The application uses a **feature-first architecture**, organizing capabilities by business domain rather than user role. Learner and management interfaces can share domain types and services while keeping their views separate.

```mermaid
flowchart TB
    Shell["Application entry & routing"]
    subgraph Features["Business-domain features"]
        direction LR
        Learn["Topic · Grammar · Learning Path"]
        Assess["Placement · Assessment"]
        AI["Companion · Speaking"]
        Platform["Auth · Subscription · Management"]
    end
    Core["Core · Layouts & UI primitives"]
    Shared["Shared · Hooks, HTTP & utilities"]
    Backend["EngoLearn Backend"]
    Shell --> Features
    Features --> Core
    Features --> Shared
    Shared -->|"REST API"| Backend
    AI -->|"SSE / WebSocket"| Backend
    classDef brand fill:#006565,stroke:#006565,color:#ffffff
    classDef surface fill:#f5fefe,stroke:#b8dfdb,color:#006565
    class Shell,Backend brand
    class Learn,Assess,AI,Platform,Core,Shared surface
```

```text
src/
├── core/       # Application layouts, global styles and UI primitives
├── shared/     # Feature-neutral components, hooks, services and utilities
├── features/   # Business-domain capabilities and views
├── router.tsx  # Central route aggregation
└── main.tsx    # Application entry point and providers
```

The diagram summarizes responsibilities and communication paths, rather than every import dependency.

Features own their components, hooks, services and types. Cross-feature collaboration uses published capability contracts; reusable infrastructure belongs in `shared/` or `core/`. Backend authorization remains authoritative even when routes and navigation are role-aware.

See the [project structure guide](docs/architecture/project-structure.md) and [authorization policy](docs/architecture/security-authorization.md) for the complete rules.

## Design System

EngoLearn uses **EngoLearn Narrative**, a modern minimalist design language that emphasizes clarity, readability, whitespace, and a focused learning experience.

| Primary | Learning mint | Surface | Secondary accent |
| :---: | :---: | :---: | :---: |
| ![Primary teal](https://img.shields.io/badge/Primary-006565?style=flat-square) | ![Learning mint](https://img.shields.io/badge/Mint-ddf5f4?style=flat-square) | ![Surface](https://img.shields.io/badge/Surface-f7f9fb?style=flat-square) | ![Secondary accent](https://img.shields.io/badge/Accent-fcd400?style=flat-square) |
| `#006565` | `#ddf5f4` | `#f7f9fb` | `#fcd400` |

- **Typography:** Hanken Grotesk, with readable body text and appropriate line height for Vietnamese diacritics.
- **Layout:** mobile-first design principles, consistent spacing, and reusable layout patterns.
- **Components:** shared UI primitives and semantic tokens for consistent controls, cards, feedback, and navigation.

References: [Design principles](docs/design-system/principles.md) · [Design tokens](docs/design-system/tokens.yaml) · [Components](docs/design-system/components.md) · [Patterns](docs/design-system/patterns.md)

## Technology Stack

| Area | Technology |
| --- | --- |
| Application | React 19, TypeScript 5.8 |
| Routing | React Router 7 |
| Build & development | Vite 6, npm |
| Styling & UI | Tailwind CSS 4, shadcn/ui, Radix UI, Lucide |
| Backend integration | REST, cookie-based authentication, SSE, WebSocket |
| Verification | TypeScript, ESLint, Node.js test runner, jsdom |
| Hosting | Vercel |

## Getting Started

### Prerequisites

- Git, Node.js 22.18+ (Node 22 recommended), and npm.
- A running [EngoLearn Backend](https://github.com/engolearn-platform/engolearn-backend), with the required services and sample data configured.
- A valid backend account for protected features; management access requires the appropriate role.
- Browser microphone permission for AI speaking practice.

### 1. Clone and install

```bash
git clone https://github.com/engolearn-platform/engolearn-frontend.git
cd engolearn-frontend
npm ci
```

### 2. Configure the environment

Create a `.env` file in the repository root, using [`.env.example`](.env.example) as a reference.

```dotenv
VITE_API_PROXY_TARGET=http://localhost:8080
```

| Variable | Default / behavior |
| --- | --- |
| `VITE_API_PROXY_TARGET` | Defaults to `http://localhost:8080`. Vite forwards local `/api` and `/ws` requests to this backend origin. |
| `VITE_WS_BASE_URL` | Optional public WebSocket origin for Speaking. Leave unset for normal local development. |

Use an origin without an `/api` or `/ws` suffix. Restart Vite after changing environment variables.

Do not put provider credentials, passwords, or signing keys in frontend `VITE_*` variables: these can be exposed in the client bundle.

### 3. Start the application

With the backend running:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The dev server uses a strict port; ensure port 3000 is available.

## Development & Verification

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Type-check and build production assets into `dist/`. |
| `npm run lint` | Run ESLint. |
| `npm run preview` | Serve the production build locally. |
| `npm run test:auth` | Authentication and role-policy checks. |
| `npm run test:speaking` | Speaking API, socket protocol and UI checks. |
| `npm run test:topic` | Topic API, catalog, lesson and audio checks. |
| `npm run test:topic-api` | Topic API contract and generated-type checks. |
| `npm run topic:types` | Regenerate Topic API types. |
| `npm run topic:types:check` | Detect generated-type drift. |
| `npm run test:learning-path-passages` | Learning Path passage management checks. |
| `npm run test:topic-management-read` | Topic management read checks. |
| `npm run test:management-dashboard` | Management dashboard service checks. |
| `npm run test:home-live` | Live learner home verification with a running backend. |

The full Speaking test suite requires shared workspace fixtures not bundled in a standalone clone; see [Speaking setup](docs/features/speaking-with-ai/README.md).

Run build, lint and relevant feature checks before submitting application changes. Verify integrated flows with the actual backend and an authenticated session; isolated checks do not replace end-to-end verification.

See [testing guidance](docs/engineering/guides/testing.md) and [contributor instructions](AGENTS.md).

## Deployment

The frontend is hosted on Vercel as a single-page application. Build production assets with:

```bash
npm run build
```

The output directory is `dist/`. Production hosting must provide SPA route fallback and backend routing; the Vite development proxy is not included in the production bundle.

| Transport | Local development | Production |
| --- | --- | --- |
| REST API | Vite proxy: `/api/*` | Hosting routes `/api/*` to the backend. |
| Companion SSE | Vite proxy: `/api/*` | Same-origin API routing must support streamed responses. |
| Speaking WebSocket | Vite proxy: `/ws/*` | Configure `VITE_WS_BASE_URL` with the public backend WebSocket origin, or provide a compatible same-origin WebSocket proxy. |

For the direct Speaking connection, set the public origin at build time, for example `VITE_WS_BASE_URL=wss://api.example.com`, replacing the example with the actual backend origin. Speaking obtains its connection ticket through the authenticated API and uses the backend-provided socket path. This setting does not change REST or SSE routing.

The checked-in [Vercel configuration](vercel.json) contains API routing and SPA fallback, but does not define a WebSocket proxy. Ensure the deployed route targets, allowed origins and HTTPS/WSS settings match the intended environment. Local `VITE_API_PROXY_TARGET` does not configure Vercel production routing.

References: [API integration](docs/engineering/guides/api-integration.md) · [HTTP service](docs/engineering/guides/http-service.md) · [Speaking with AI](docs/features/speaking-with-ai/README.md)

## Documentation

| Area | Reference |
| --- | --- |
| Architecture | [Project structure](docs/architecture/project-structure.md) · [Authorization and RBAC](docs/architecture/security-authorization.md) |
| Design system | [Principles](docs/design-system/principles.md) · [Tokens](docs/design-system/tokens.yaml) · [Components](docs/design-system/components.md) · [Patterns](docs/design-system/patterns.md) |
| Engineering | [Engineering index](docs/engineering/README.md) · [API integration](docs/engineering/guides/api-integration.md) · [Testing](docs/engineering/guides/testing.md) |
| Learning & assessment | [Topic learning](docs/features/topic/learner/README.md) · [Grammar](docs/features/grammar/README.md) · [Assessment](docs/features/assessment/README.md) |
| AI experiences | [AI Companion](docs/features/companion/README.md) · [Speaking with AI](docs/features/speaking-with-ai/README.md) |
| Working conventions | [AGENTS.md](AGENTS.md) |

Feature documentation and architecture policies remain the source of truth for implementation details.
