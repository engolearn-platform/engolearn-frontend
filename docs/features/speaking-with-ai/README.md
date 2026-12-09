# Speaking V2 — frontend module

Speaking owns learner session routes, REST/realtime transport, audio framing, playback, history, and assessment presentation. Topic owns the entry points and the Speaking profile editor. Topic consumes Speaking through `@features/speaking/contract`.

## Documentation

| Document | Contents |
| --- | --- |
| [Module map](module-map.md) | Public boundary and source locations. |
| [Runtime flows](runtime-flows.md) | Entry, microphone, reconnect, result and history behavior. |
| [User flows](user-flows.md) | Learner screens and state handling. |
| [FE–BE API contract](api-contract.md) | REST and WebSocket operations. |
| [Session results](achievement-session-result.md) | Four criteria, partial results, audio replay and empty states. |

For the public as-built contracts, see the [backend Speaking documentation](https://github.com/engolearn-platform/engolearn-backend/blob/main/docs/technical/speaking-ai/README.md) and [frontend API contract](api-contract.md). The original shared design and protocol fixtures are maintained outside this repository.

## Local setup and checks

Run the frontend with `npm run dev`; Vite proxies `/api` and `/ws` to the configured backend. For cloud deployments without WebSocket proxy support, set the public build-time VITE_WS_BASE_URL to the Backend WebSocket origin (wss://...). Leave it unset locally to keep the Vite proxy. REST and one-time socket ticket issuance still use the same-origin /api proxy. The backend must allow the exact frontend Origin. Changing this public setting requires rebuilding the frontend. Speaking routes require an authenticated learner session. The explicit create/replacement action first requests microphone permission and releases its probe tracks. History and result screens do not access the microphone.

Run `npm run test:speaking` for fixture parity, API boundary and profile validation tests. The suite reads shared protocol and access/history JSON fixtures from a sibling workspace; a standalone clone does not contain those fixtures. Supply the approved fixtures before running the full suite. `npm run build`, `npm run lint`, and `npm run test:auth` cover compilation, frontend conventions and protected-route behavior. These checks do not make live provider or microphone claims.

Homepage read capability: the module exports its new `loadSpeakingHomeSummary` client and summary types through its public contract. Existing APIs and feature flows are unchanged. See [homepage integration](../topic/learner/15-homepage.md).
