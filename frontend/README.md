# CampusCare frontend

Student-side React + TypeScript app for the Student Support Coordination System.

## Run locally

Requires Node.js and npm. From the `frontend/` directory, copy `.env.example` to `.env`, add your Supabase project URL and publishable key, then run:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

`npm run build` creates a production build in `dist/`.

## Google sign-in setup

The app has a single Google sign-in option, using Supabase Auth. In the Supabase Dashboard, enable Google under **Authentication → Providers** and enter the Google OAuth client ID and secret there. In Google Cloud, add Supabase's callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) as an authorized redirect URI. In Supabase Auth URL configuration, allow your local and deployed frontend URLs as redirect destinations. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `frontend/.env`; these are browser-visible public project settings. Never put a Google client secret or Supabase service-role key in a `VITE_` variable.

The Supabase Auth hooks in `supabase/migrations/` enforce the preloaded email roster when the migration is applied and both hooks are enabled in the Supabase Dashboard. The frontend currently routes every authorized account to the student preview; Student versus Committee Member role routing and persisted case/message data are not implemented yet.

## Source layout

```text
src/
  app/                 App startup and auth gate
  features/
    auth/              Supabase session and Google sign-in
    landing/           Public landing page
    student/
      components/      Case cards and chat panel
      pages/           Student dashboard, cases, chat, guidance, history
      StudentWorkspace.tsx
    committee/
      components/      Committee-specific components (scaffold)
      pages/           Committee pages (scaffold)
  shared/components/   Reusable UI components
  styles.css           Global design tokens and styles
```

## Preview limitations

Google authentication uses Supabase when configured. Case data, messages, file selection, and case acceptance remain preview-only: they are held in React state and are not saved or sent to a committee member. Supporting documents can only be selected in the chat after a case is accepted, and the current picker only previews the filename rather than uploading it. Archive downloads are placeholders.
