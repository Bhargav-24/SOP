# Local setup

## Requirements

- Node.js and npm
- A Supabase project for Google sign-in

## Run the frontend

From the repository root, copy the frontend environment template:

```powershell
Copy-Item frontend\.env.example frontend\.env
```

Edit `frontend\.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your Supabase project URL and publishable key. These are browser-visible settings; do not put a Google client secret or Supabase service-role key here.

Then start the app:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). Google sign-in also requires the Supabase Google provider and the project's Auth hooks to be configured; see [database setup](docs/database.md).

The backend folder does not currently have a separate local server to run.
