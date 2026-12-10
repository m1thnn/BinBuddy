# BinBuddy setup

BinBuddy is a React, Express, tRPC, and Drizzle application. The Preview uses clearly labeled sample data so the main flows can be demonstrated without connecting to a real campus system.

## Run locally

From the project directory, install the pinned dependencies and start the development server:

```bash
pnpm install
pnpm dev
```

The app runs on port 3000 by default. Use `pnpm check` for TypeScript diagnostics and `pnpm build` for a production build.

## Demo accounts

The login page includes two safe demonstration paths. Use “Continue as student” to view reporting, tracking, locations, the guide, and Eco Points. Use “Enter admin demo” to open the role-aware housekeeping dashboard. These buttons are demo shortcuts and do not represent production credentials.

## Data and privacy

The dashboard labels all seed metrics and report rows as sample campus data. A report is added to the demo report service only after the create mutation succeeds, and the returned report ID is shown in the UI. Photo selection is kept as local file metadata in the demo. A production deployment should upload the file to private object storage, apply retention rules, and expose it only to authorized staff.

## Deployment

The initialized Webdev project is configured with a server, managed database, `pnpm dev` runtime, and `/api/health` readiness path. Before deployment, generate and apply the database migration with `pnpm db:push`, confirm environment values are available at runtime, then use the Webdev checkpoint and publish flow. The production server serves the Vite output from `dist/public` and honors the `PORT` environment variable.
