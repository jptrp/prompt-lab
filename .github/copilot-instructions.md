## Prompt Lab — AI agent instructions

Quick facts (what this project is):
- Next.js (App Router) + TypeScript + Tailwind. See `app/` for pages and `app/api` for server endpoints.
- Small prompt-playground wired to OpenAI via `app/api/chat/route.ts`.

What an AI coding agent should know first
- Entry points: `app/practice/page.tsx` (client UI), `app/history/page.tsx` (client history UI), and `app/api/chat/route.ts` (server-side OpenAI integration).
- Data flow: Practice page POSTs { prompt, model } to `/api/chat`. The API validates with `zod`, calls OpenAI, and returns { text }.
- Persistence: sessions are saved client-side in localStorage under the key `promptLabSessions` (see `app/history/page.tsx`).

Environment & run commands
- Copy `.env.local.example` → `.env.local` and set `OPENAI_API_KEY` and optionally `OPENAI_MODEL`.
- Client default model is read from `process.env.NEXT_PUBLIC_DEFAULT_MODEL` in `app/practice/page.tsx`.
- Common commands (from `package.json`):
  - `npm install`
  - `npm run dev` (starts Next dev server on localhost:3000)
  - `npm run build` / `npm start` for production

Important patterns and conventions in this repo
- App Router: pages live in `app/`. Server components are default; client components include a top-line "use client" (see `app/practice/page.tsx` and `app/history/page.tsx`).
- API routes in the App Router: `app/api/*/route.ts` (example: `app/api/chat/route.ts`). The API uses Next's `NextResponse` + `NextRequest` APIs and sets `export const runtime = "nodejs"`.
- Validation: server-side input validation uses `zod` in `app/api/chat/route.ts` — prefer adding/maintaining zod schemas when changing request shapes.
- OpenAI usage: the server constructs a chat completion via the `openai` SDK. Model name comes from the request `model` or `process.env.OPENAI_MODEL` (fallback `gpt-4o`). Keep the server-side key in `OPENAI_API_KEY` only.
- Client/server env var split: set server-only vars (OPENAI_API_KEY, OPENAI_MODEL) without NEXT_PUBLIC; expose default client model via `NEXT_PUBLIC_DEFAULT_MODEL` if needed.

Request/response examples (exact shapes)
- Request (POST /api/chat): { "prompt": "...", "model": "gpt-4o" }
- Response success: { "text": "..." }
- Response error: { "error": "message" }

Files to inspect when making changes
- `app/api/chat/route.ts` — OpenAI call, zod schema, error handling.
- `app/practice/page.tsx` — client form, fetch to `/api/chat`, save-to-localStorage flow.
- `app/history/page.tsx` — UI for reading and deleting sessions from localStorage.
- `app/layout.tsx` — site chrome (navigation links).
- `package.json`, `next.config.ts`, `tailwind.config.ts`, `tsconfig.json` — build and runtime configs.

Testing & CI notes
- No test scripts are present in `package.json`. Linting is `npm run lint` (uses Next's ESLint config).

Edge-cases and things to watch for
- Missing `OPENAI_API_KEY` returns a 500 from the API — keep keys out of client bundles.
- Client code uses `crypto.randomUUID()`; if adding server-side rendering for save flows, ensure SSR-compatible ID generation.
- Model strings are passed through; validate or canonicalize model names if you add presets.

If you need to change behavior
- To change the assistant persona, edit the system message in `app/api/chat/route.ts`.
- To change the storage key or migration behavior, update `promptLabSessions` usage in both `app/practice/page.tsx` and `app/history/page.tsx`.

If anything here is unclear or you want me to expand examples (fetch traces, unit-test skeletons, or a small integration test for `/api/chat`), tell me which area and I'll iterate.
