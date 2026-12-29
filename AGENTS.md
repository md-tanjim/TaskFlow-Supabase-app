# AGENTS.md

React 19 + Vite 8 SPA (JavaScript/JSX) for task CRUD against Supabase, with React Router 7. No backend in this repo; Supabase is called directly from the browser.

## Commands

- `npm run dev` — Vite dev server on http://localhost:5173
- `npm run build` — production build to `dist/` (gitignored)
- `npm run lint` — oxlint; for one file: `npm run lint -- src/pages/Dashboard.jsx`
- `npm run preview` — serve the built app

There is no test runner, typecheck script, ESLint, Prettier, or tsconfig. Do not invent test/typecheck commands. Lint only enforces `react/rules-of-hooks` (error) and `react/only-export-components` (warn) via `.oxlintrc.json`.

## Environment

- `.env` must define `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Vite exposes only `VITE_*` vars to the client).
- `.env` is **not** listed in `.gitignore` and currently contains a real-looking key pair. Never commit it; treat its values as secrets.
- `src/utils/supabase.ts` creates the Supabase client at module load, so a missing/invalid URL throws immediately on import.

## Quirks to know before editing

- **Mixed TS in a JS project**: `src/utils/supabase.ts` is the only `.ts` file. `src/services/taskService.js` imports it via dynamic `import('../utils/supabase.js')` (written `.js`), while `src/pages/Signup.jsx` uses `import { supabase } from '../utils/supabase'`. Both work through Vite resolution. Don't rename it to `.js` or add extension changes without updating all callers.
- **All DB access goes through `src/services/taskService.js`** (`listTasks`, `createTask`, `updateTask`, `deleteTask`). Table is `public.tasks` with columns `id, title, description, created_at`; inserts/updates send only `title` and `description`, so `id` and `created_at` must be DB-generated.
- **Delete requires SELECT too**: `deleteTask` runs `.delete().eq('id', id).select('id').maybeSingle()` and throws if no row comes back. RLS needs both DELETE and SELECT policies for deletes to succeed (and INSERT/SELECT/UPDATE for the rest). Auth ownership is not implemented; per `README.md`, don't add unrestricted public policies for private data.
- **Auth is incomplete**: `Login.jsx` is validation-only; `Signup.jsx` calls `supabase.auth.signUp({ name, email, password })`, which is not valid supabase-js input (extra fields belong in `options.data`), ignores the error, and still shows a success message. README says auth is not connected. Don't assume a session/user exists or add route guards without wiring auth first.
- **Dashboard state is local**: `Dashboard.jsx` fetches all tasks once (and on Refresh), then search and "load more" pagination filter/slice client-side (`visibleCount` increments by 5); mutations patch local state instead of refetching. `TaskModal` and `TaskRow` are presentational children under `src/components/dashboard/`.
- **Routing**: `src/App.jsx` maps `/` and `*` to a redirect to `/dashboard`, plus `/login` and `/signup`; `BrowserRouter` and `StrictMode` are in `src/main.jsx`. No auth guards.
- Styles are plain CSS colocated by area (`src/index.css`, `src/pages/Dashboard.css`, `src/pages/Auth.css`); `src/hooks`, `src/layouts`, and `src/lib` are empty placeholders.
- `README.md` documents the schema, CRUD service behavior, RLS expectations, and routes. Keep it in sync if you change those.
