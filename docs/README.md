# Student Support Coordination System

## Contribution guidelines

We use a fork-based contribution workflow. All contributions must go through Pull Requests targeting the `development` branch.

### Workflow

1. **Fork the repository** to your own GitHub account.
2. **Clone your fork** to your local machine.

   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_FORK.git
   cd YOUR_FORK
   ```

3. **Create a new branch** for your changes. Do not work directly on `main` or `development`.

   ```bash
   git checkout -b feature/your-feature-name
   ```

4. Make your changes and commit them with clear commit messages.

   ```bash
   git add .
   git commit -m "Describe your changes"
   ```

5. **Push your branch** to your fork.

   ```bash
   git push -u origin feature/your-feature-name
   ```

6. **Open a Pull Request** from your fork to the original repository.

   **IMPORTANT: Set the base branch to `development`, NOT `main`.**

   - Base repository: Original Campus Care repository
   - Base branch: `development`
   - Head repository: Your fork
   - Compare branch: Your feature branch

   **Pull Requests targeting `main` will be automatically rejected.**

7. Wait for review and address any requested changes before your PR is merged.

### Important rules

- Never push directly to the original repository's `main` or `development` branches.
- Never make changes directly on your fork's `main` or `development` branches.
- Always create a separate branch for each feature, bug fix, or documentation change.
- All contributions must target `development` through Pull Requests.
- Keep Pull Requests focused and avoid combining unrelated changes.
- The `main` branch is reserved for stable, tested code and is updated by the maintainers only.

## Project overview

A student-centred support coordination platform with two separate channels:

- **Guidance Desk:** informal conversations with real committee members. Desk conversations are not formal cases and are never converted automatically.
- **Formal support cases:** structured requests that enter a committee queue and become chat-enabled only after a committee member accepts them.

## Project layout

- `backend/` — reserved for custom server code if needed; Supabase currently provides the backend services
- `frontend/` — feature-organized React + TypeScript app with separate student and committee feature areas; case workflows are still preview-only
- `docs/` — project scope, workflow, and technical documentation

## Roles and access

The system has exactly two roles: **Student** and **Committee Member**. The frontend starts authentication through Google and Supabase Auth. The Supabase Auth hooks documented in [Database and Supabase operations](./database.md) enforce the preloaded email roster after they are applied and enabled. Role-based interface routing and authorization for real student data still need implementation.

## Student workflow

- Use the Guidance Desk for general questions, guidance, or help choosing case categories.
- Submit a formal case with a short description, relevant tags, and an Emergency Yes/No answer. Supporting files can be attached after a committee member accepts the case and opens its chat.
- A student can have at most two active cases. They can resolve their own case at any time and view past cases in their history.
- Case chat is unavailable until a committee member accepts the case.
- Show an advisory reminder to respond within 36 hours; it must not trigger automated inactivity tracking or status changes.

## Committee workflow

The dashboard shows the incoming request queue, the case currently being handled, and previously handled cases. Emergency cases appear first; cases within each priority group are ordered oldest first. A committee member can handle at most one active case at a time.

After accepting a case, the committee member introduces themselves and can communicate with the student, exchange supporting files, and resolve the case. Either party may resolve a case.

## Case history and archives

Assign each case a sequential human-readable number when it is created, alongside a unique ID. Resolved cases appear in both parties' history and are retained for one year from resolution. Before deletion, both the student and the handling committee member can download a ZIP containing a PDF case report and the original attachments.

Committee recognition milestones are based on students helped: 10, 25, 50, and 100.

## Planned technology

- Frontend: React with TypeScript or JavaScript; Vercel deployment
- Backend services: Supabase PostgreSQL, Supabase Auth, and Supabase Edge Functions as needed
- Live messaging: Supabase Realtime
- File uploads: Supabase Storage

## Prototype boundaries

Do not add anonymous case submissions, sign-up, chatbot-based guidance, automatic conversion of desk conversations into cases, case chat before acceptance, automatic 36-hour expiry, or workload-limit bypasses. Resolved cases must remain downloadable during the one-year retention period and be deleted after it.

## Source documents

The supplied source documents are included here:

- [Implementation scope and feature requirements](./student_support_coordination_scope.pdf)
- [Detailed workflow](./detailed_workflow.pdf)
- [Database and Supabase operations](./database.md)
