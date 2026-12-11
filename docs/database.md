# Database and Supabase operations

Use this document to maintain CampusCare's database schemas, migrations,
row-level security policies, Supabase Auth hooks, and operational procedures.
Add each new table definition here as it is agreed upon. Only the `students`
table has been provided so far.

## `public.students`

```sql
create table public.students (
  gmail text not null,
  name text null,
  committee boolean null default false,
  constraint contacts_pkey primary key (gmail)
) TABLESPACE pg_default;
```

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `gmail` | `text` | `NOT NULL`, primary key | Google email identifier |
| `name` | `text` | Nullable | Optional display name |
| `committee` | `boolean` | Nullable, default `false` | Committee-role flag; the meaning of `NULL` has not been specified |

This table serves as the preloaded account roster and role lookup. The table
DDL alone does not define row-level security or enforce login eligibility;
the accompanying migration below adds the roster protection and Auth hooks.

For reliable email matching, store and compare Google email addresses in a
consistent normalized form, such as lowercase.

## Login allowlist

The migration [`restrict_auth_to_students_roster`](../supabase/migrations/20261211170000_restrict_auth_to_students_roster.sql)
uses `public.students.gmail` as the sign-in allowlist. It defines two Supabase
Auth Postgres hooks:

- `public.hook_restrict_unlisted_signup` rejects new Auth users whose email is
  not in the roster.
- `public.hook_restrict_unlisted_access_token` rejects access-token issuance
  for existing Auth users whose email is not in the roster.

The migration grants `supabase_auth_admin` read access needed by the hooks,
enables RLS on the roster table, and removes direct table privileges from
`anon` and `authenticated` so the roster is not exposed through the Data API.

To activate the roster restriction in a Supabase project:

1. In **SQL Editor**, run the contents of the
   [`restrict_auth_to_students_roster` migration](../supabase/migrations/20261211170000_restrict_auth_to_students_roster.sql).
2. Go to **Authentication → Hooks** and add a **Postgres function** hook:
   - Choose **Before User Created** and select
     `public.hook_restrict_unlisted_signup`.
   - Add another **Postgres function** hook, choose **Custom Access Token**,
     and select `public.hook_restrict_unlisted_access_token`.
3. Save and enable both hooks.
4. Sign out and test with an email both present and absent from
   `public.students.gmail`. Use a private browser window to avoid a previously
   issued session.

Until both hooks are enabled, the roster restriction is not active in that
project.

An access token already issued before enabling the hook can remain valid until
it expires. Keep row-level security policies on application tables as the
data-access boundary as the rest of the schema is added.
