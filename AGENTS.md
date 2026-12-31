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
- `src/utils/supabase.ts` creates the cookie-based Supabase browser client via `@supabase/ssr` at module load, so a missing/invalid URL throws immediately on import.

## Quirks to know before editing

- **Mixed TS in a JS project**: `src/utils/supabase.ts` is the only `.ts` file, and both `src/services/taskService.js` and `src/context/AuthProvider.jsx` import it as `../utils/supabase` (extensionless, resolved by Vite). Don't rename it to `.js` without updating callers.
- **All DB access goes through `src/services/taskService.js`** (`listTasks`, `createTask`, `updateTask`, `deleteTask`). Table is `public.tasks` with columns `id, title, description, created_at`; inserts/updates send only `title` and `description`, so `id` and `created_at` must be DB-generated.
- **Delete requires SELECT too**: `deleteTask` runs `.delete().eq('id', id).select('id').maybeSingle()` and throws if no row comes back. RLS needs both DELETE and SELECT policies for deletes to succeed (and INSERT/SELECT/UPDATE for the rest). With auth connected, policies should target authenticated users/owners rather than public access.
- **Auth architecture**: `src/context/AuthProvider.jsx` owns session state via `getSession()` + `onAuthStateChange` and exposes `signIn`, `signUp`, `signOut`; access it with `useAuth()` from `src/hooks/useAuth.js`. `Login.jsx` and `Signup.jsx` call these helpers and show user-friendly toasts via `src/utils/authErrors.js`. `@supabase/ssr`'s browser client stores sessions in cookies and uses PKCE, so email confirmation links return to `/dashboard` (the `/dashboard` URL must be allowed in Supabase Auth redirect settings).
- **Route guards**: `src/App.jsx` wraps `/dashboard` in `ProtectedRoute` (redirects to `/login` with the attempted location) and `/login`/`/signup` in `PublicOnlyRoute` (redirects signed-in users to `/dashboard` or the remembered location). Both rely on `AuthProvider`'s loading state to avoid premature redirects.
- **Signup result handling**: Supabase returns a user with an empty `identities` array for duplicate emails when confirmation is enabled; `Signup.jsx` treats that as an existing-account error. If a session is returned (confirmation disabled) it goes to `/dashboard`; otherwise it redirects to `/login` with the email prefilled and asks the user to confirm by email.
- **Dashboard state is local**: `Dashboard.jsx` fetches all tasks once (and on Refresh), then search and "load more" pagination filter/slice client-side (`visibleCount` increments by 5); mutations patch local state instead of refetching. `TaskModal` and `TaskRow` are presentational children under `src/components/dashboard/`. The top navbar (`src/components/Navbar.jsx` + `Navbar.css`) shows the brand, signed-in user details and sign-out button (pending state disables it); there is no sidebar.
- **Routing**: `src/App.jsx` maps `/` and `*` to a redirect to `/dashboard`, plus `/login` and `/signup`; `BrowserRouter`, `AuthProvider`, and the single `ToastContainer` are in `src/main.jsx`.
- Styles are plain CSS colocated by area (`src/index.css`, `src/pages/Dashboard.css`, `src/pages/Auth.css`); `src/layouts` and `src/lib` are empty placeholders. Shared spin animation lives in `src/index.css`.
- `README.md` documents the schema, CRUD service behavior, RLS expectations, auth flow, and routes. Keep it in sync if you change those.
