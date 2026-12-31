# Supabase LWS

React + Vite frontend for following the Supabase crash course.

## Stack

- React 19
- Vite 8
- React Router
- Supabase Auth (`@supabase/ssr`) + `@supabase/supabase-js`
- React Toastify
- Lucide React
- Node.js / npm

## Getting started

Set these public client variables in your .env file:

    VITE_SUPABASE_URL=your_supabase_project_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

Then run:

    npm install
    npm run dev

Open http://localhost:5173.

## Dashboard and task CRUD

The dashboard uses the Supabase public.tasks table and these columns:

- id
- title
- description
- created_at

Database operations are in src/services/taskService.js:

- listTasks() fetches visible tasks, newest first.
- createTask(values) inserts a task.
- updateTask(id, values) updates by ID.
- deleteTask(id) deletes by ID.

The dashboard includes a create/edit form, delete confirmation, refresh, search, pagination, loading indicators and database error messages.

Insert sends only title and description, so the database must generate id and created_at. Update changes only title and description.

## Row Level Security

Supabase must allow the current client role to perform SELECT, INSERT, UPDATE and DELETE on `public.tasks`. With authentication now connected, update the RLS policies to allow authenticated users only (ideally restricting access to their own tasks). Do not leave unrestricted public policies for private data.

## Authentication

Authentication uses Supabase Auth through a cookie-based browser client (`@supabase/ssr`):

- `/login` signs in with email and password. Protected routes redirect unauthenticated users to `/login` and return them to the requested page after signing in.
- `/signup` creates a Supabase account with a client-validated name, email, password (minimum 8 characters) and terms confirmation. If email confirmation is disabled, the user is signed in and redirected to `/dashboard`. If email confirmation is enabled, a success toast asks the user to check their inbox and the app redirects to `/login` with the email prefilled. The confirmation link redirects to `/dashboard`.
- The dashboard navbar (`src/components/Navbar.jsx`) shows the brand, signed-in user details and a Sign out button. Signing out clears the Supabase session and redirects to `/login`.
- Auth errors are mapped to friendly toast messages via `src/utils/authErrors.js`; auth state and actions live in `src/context/AuthProvider.jsx` and are accessed with `src/hooks/useAuth.js`.
- Add `http://localhost:5173/dashboard` (and your production dashboard URL) to the Supabase Auth redirect URLs when email confirmation is enabled.

## Routes

- / and unknown routes redirect to /dashboard (which redirects to /login when signed out)
- /dashboard protected task dashboard
- /login login page (redirects to /dashboard when already signed in)
- /signup signup page (redirects to /dashboard when already signed in)
