# Frontend TestLive MVP

Vue 3 single-page application for project management, test library editing, release scope management, and execution.

## Stack

- Vue 3
- TypeScript
- Vue Router 4
- Naive UI
- Vite

## Current structure

```text
frontend/src/
├── components/
├── composables/
├── features/
├── layouts/
├── router/
├── services/
├── types/
├── utils/
├── views/
├── auth.ts
├── config.ts
├── main.ts
└── theme.ts
```

## Feature areas

- `features/projects/`
- `features/releases/`
- `features/project-members/`
- `features/test-library/`
- `features/test-results/`
- `features/testing-workspace/`

## Route map

- `/login`
- `/projects`
- `/projects/:projectId/releases`
- `/projects/:projectId/members`
- `/projects/:projectId/library`
- `/projects/:projectId/releases/:releaseId/execution`

## Environment

Frontend uses Vite env variables.

```env
VITE_API_BASE_URL=/api
VITE_BACKEND_PROXY_TARGET=http://localhost:8000
```

`VITE_API_BASE_URL` is used by the browser app.

`VITE_BACKEND_PROXY_TARGET` is only used by local Vite dev proxy.

## Development

```bash
cd frontend
npm install
npm run dev
```

## Production-style build check

```bash
cd frontend
npm run build
```

## Structure guidelines

- Keep route views thin and focused on page composition
- Keep domain UI and state inside `features/`
- Keep API access inside `services/`
- Keep reusable cross-feature helpers in `composables/`, `utils/`, and `types/`
- Prefer relative API URLs through `/api`
