# BinBuddy database schema

The Drizzle schema keeps the starter `users` table and adds two product tables.

## `users`

The existing table stores the Manus OAuth identity, display name, email, role, and sign-in timestamps. The `role` enum is `user` or `admin` and is the basis for role-aware server procedures.

## `reports`

Each report uses a human-readable ID such as `BB-2026-0048`. The row stores the problem type, location, description, status, optional dustbin ID, assignee, photo URL, reporter name, awarded points, and submission/update timestamps. Status values are `Submitted`, `Under Review`, `Cleaning in Progress`, and `Resolved`.

## `dustbins`

Each registered dustbin has a stable ID, location, status, accepted waste type, fill level, last-serviced note, and unique QR token. The token is intended to resolve a scan to `/report?bin=BB-NQ-03` or an equivalent server-generated URL.

## Migration workflow

After intentional schema changes, run:

```bash
pnpm db:push
```

The current Preview uses the demo report procedures in `server/routers.ts`. The procedure boundaries match the schema, so replacing the module-level demo collection with Drizzle queries is a contained persistence step.
