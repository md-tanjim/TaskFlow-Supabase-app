# Supabase LWS

React + Vite frontend for following the Supabase crash course.

## Stack

- React 19
- Vite 8
- React Router
- Supabase JavaScript client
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

Supabase must allow the current client role to perform SELECT, INSERT, UPDATE and DELETE. If RLS is enabled, create policies appropriate for the app access model. Login and signup are not connected yet, so avoid unrestricted public policies for private data. For production, connect authentication and restrict task access to the authenticated owner.

## Authentication

Login and signup currently perform browser-side form validation only. Supabase authentication is not connected yet.

## Routes

- / redirects to dashboard
- /dashboard task dashboard
- /login login page
- /signup signup page
