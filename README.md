# Taskflow — Personal Task Management App

A full-stack task management application built with React, Vite, and Supabase. Taskflow provides a simple way to organize personal tasks, manage daily activities, and keep task data securely associated with individual user accounts.

🌐 **Live Demo:** https://taskflow-md-tanjim.vercel.app

---

## Overview

Taskflow is a web-based task management application designed around simplicity, usability, and secure data management.

Users can create an account, sign in, and manage their personal tasks through a dashboard. The application uses Supabase for authentication and PostgreSQL database operations, with Row Level Security (RLS) ensuring that users can access only their own task records.

The frontend is built with React and Vite, while Supabase handles the backend infrastructure, authentication, and database.

## Features

- **User Authentication** — Sign up and sign in using Supabase Authentication.
- **Personal Dashboard** — Manage tasks from a centralized dashboard.
- **Create Tasks** — Add new tasks with titles and descriptions.
- **View Tasks** — Retrieve and display saved tasks from the database.
- **Update Tasks** — Edit existing task information.
- **Delete Tasks** — Remove tasks that are no longer needed.
- **User-Specific Data** — Associate tasks with authenticated user accounts.
- **Row Level Security** — Protect task records using Supabase RLS policies.
- **Cloud Database** — Store and retrieve data using Supabase PostgreSQL.
- **Production Deployment** — Deploy the frontend through Vercel.

## Technology Stack

| Technology    | Purpose                              |
| ------------- | ------------------------------------ |
| React         | Component-based frontend development |
| Vite          | Development server and build tooling |
| JavaScript    | Application logic                    |
| React Router  | Client-side navigation               |
| Lucide React  | Interface icons                      |
| Supabase      | Backend-as-a-Service                 |
| Supabase Auth | User authentication                  |
| PostgreSQL    | Relational database                  |
| Supabase RLS  | Database-level access control        |
| Vercel        | Frontend deployment                  |

## Project Structure

```text
taskflow/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── Dashboard/
│   │   └── ...
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   └── Signup.jsx
│   │
│   ├── services/
│   │   └── taskService.js
│   │
│   ├── utils/
│   │   └── supabase.ts
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── .env.local
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

*The structure above illustrates the main application organization. Individual filenames may vary as the project evolves.*

## Getting Started

Follow these steps to run Taskflow locally.

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
```

### 2. Navigate to the project directory

```bash
cd taskflow
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with the credentials from your Supabase project.

**Important:** Never expose your Supabase service-role key or other secret credentials in frontend environment variables.

### 5. Start the development server

```bash
npm run dev
```

Vite will provide a local development URL, typically:

```text
http://localhost:5173
```

### 6. Build for production

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Backend and Database

Taskflow uses Supabase as its backend platform.

The application stores task information in a PostgreSQL table named `public.tasks`.

### Database Schema

| Column      | Type        | Description              |
| ----------- | ----------- | ------------------------ |
| id          | bigint      | Unique task identifier   |
| created_at  | timestamptz | Task creation timestamp  |
| title       | text        | Task title               |
| description | text        | Task description         |
| image       | text        | Optional image reference |
| user_id     | uuid        | ID of the task owner     |

The `user_id` column uses `auth.uid()` as its default value so newly created tasks are associated with the currently authenticated user.

### Row Level Security

Row Level Security is enabled on the `tasks` table.

Four policies enforce ownership-based access:

| Operation | Access rule                           |
| --------- | ------------------------------------- |
| SELECT    | Users can view their own tasks        |
| INSERT    | Users can create tasks for themselves |
| UPDATE    | Users can update their own tasks      |
| DELETE    | Users can delete their own tasks      |

Example policy:

```sql
CREATE POLICY tasks_select_own
ON public.tasks
FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = user_id);
```

Equivalent ownership checks are applied to INSERT, UPDATE, and DELETE operations.

These policies provide database-level access control rather than relying exclusively on frontend restrictions.

## Deployment

The frontend is deployed using Vercel, while Supabase Cloud provides the authentication and database services.

### Deploy with Vercel

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Select **Vite** as the framework preset.
4. Configure the environment variables:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

5. Use the following build configuration:

| Setting          | Value           |
| ---------------- | --------------- |
| Framework Preset | Vite            |
| Build Command    | `npm run build` |
| Output Directory | `dist`          |
| Install Command  | `npm install`   |

6. Deploy the project.

For client-side routing, the following `vercel.json` rewrite can be used:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

Make sure the production environment variables are configured in Vercel and the Supabase Authentication URL configuration contains the production website URL.

## What I Learned

Building Taskflow provided practical experience with several important areas of modern web development.

### Frontend Development

- Building reusable React components.
- Understanding component structure, props, and state.
- Managing form inputs and user interactions.
- Implementing client-side routing with React Router.
- Separating application logic from presentation.
- Organizing a frontend project into maintainable modules.

### Backend Integration

- Connecting a React application to **Supabase**.
- Configuring and using the **Supabase** JavaScript client.
- Performing database CRUD operations.
- Handling asynchronous requests and responses.
- Working with PostgreSQL tables and relational data.

### Authentication and Database Security

- Implementing authentication with Supabase Auth.
- Understanding user sessions and authenticated requests.
- Connecting authenticated users to their database records.
- Understanding Row Level Security and PostgreSQL policies.
- Applying ownership-based access restrictions.
- Understanding why frontend validation alone is not sufficient for data security.

### Deployment and Cloud Infrastructure

- Configuring environment variables for different environments.
- Building a production-ready React application with Vite.
- Deploying a frontend through Vercel.
- Connecting a deployed application to a managed cloud database.
- Understanding the difference between frontend hosting and backend hosting.
- Troubleshooting configuration and authentication issues between local and production environments.

### Development Practices

- Organizing code into reusable services.
- Separating database operations from UI components.
- Debugging API and authentication errors.
- Verifying database operations and access policies.
- Understanding the importance of testing production deployments.

## Future Improvements

Some ideas for extending Taskflow include:

- Task priority levels.
- Categories and tags.
- Task completion tracking.
- Due dates and reminders.
- Search, sorting, and filtering.
- Task attachments and image uploads.
- Improved dashboard analytics.
- Mobile-first UI enhancements.

## Security Notes

- Row Level Security is enabled on the tasks table.
- Database access is restricted to authenticated users.
- Task ownership is enforced through `auth.uid()`.
- Supabase publishable keys are used in the frontend.
- Secret and service-role keys must remain on trusted server environments and must never be committed to GitHub.

## Acknowledgements

Built as a hands-on project to explore modern frontend development, backend integration, authentication, database management, and cloud deployment.

---

**Taskflow — Stay organized. Stay productive.**
