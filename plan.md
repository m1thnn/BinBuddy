# BinBuddy implementation plan

## Product scope

BinBuddy is a responsive campus waste-management workspace. The first release is a demo-ready full-stack web app with a clear sample-data mode. It covers the student reporting flow, report tracking, dustbin directory, segregation education, Eco Points, and a role-aware housekeeping admin view.

## Implementation approach

The project uses the initialized React, Express, tRPC, and Drizzle starter. Shared sample types and seed data live in `shared/binbuddy.ts`. The tRPC router exposes public demo procedures for listing reports, creating a report, and updating a report status. The current Preview experience keeps the app usable without requiring sign-in, while the existing Manus OAuth scaffold remains available for a production authentication pass.

The frontend uses a single BinBuddy application shell with route-aware pages at `/`, `/report`, `/track`, `/locations`, `/guide`, `/eco-points`, `/admin`, and `/login`. Shared navigation, demo-data labeling, responsive behavior, and action feedback live in reusable components. Report submission creates a unique report ID and immediately makes it trackable in the same session. QR actions prefill the selected dustbin in the report form.

The database schema extends the starter users table with reports and dustbins so the in-memory demo procedures can be replaced by managed persistence without changing the product model. Photo upload is represented in the UI with local file metadata and a privacy notice; object-storage wiring is a follow-on deployment step.

## Design direction

### Design movement

Quiet civic utility: a calm operations dashboard inspired by modern public-service tools, with a soft warm canvas, dark navy structure, and fresh green progress signals.

### Core principles

- Put the next useful action within one glance of the dashboard.
- Use green for action and verified progress, not decoration.
- Keep sample data visible so the demo never looks like live campus telemetry.
- Prefer short labels, readable status language, and clear focus states.

### Color philosophy

Deep navy gives the interface operational authority. Leaf green signals care, progress, and positive action. Warm off-white surfaces keep the dense dashboard from feeling clinical. Amber is reserved for review states and coral for attention states.

### Layout paradigm

A left utility rail anchors navigation on larger screens. The main content uses wide asymmetric bands: a compact status header, a prominent action panel, then smaller report and activity modules. On mobile the rail collapses into a top bar and the content stacks into readable cards.

### Signature elements

The BinBuddy leaf-mark appears as a rounded green tile. Small uppercase eyebrow labels create a field-guide tone. Status chips use a colored dot and plain-language label so the same visual vocabulary works for students and staff.

### Interaction philosophy

Every action gives a visible response. Submit buttons validate before mutation. Success states show the generated report ID and the next action. Admin status controls update the timeline instead of silently changing a table cell.

### Animation

Use short opacity and translate transitions for page entry, menu reveal, and action feedback. Avoid looping motion except for a small status pulse on live-looking activity. Respect reduced-motion preferences.

### Typography system

Use a system sans stack with a slightly tighter display weight for headings. Page titles are large and compact. Body copy stays at 14–16px with 1.5 line height. Small metadata uses 11–12px uppercase tracking.

### Brand essence

BinBuddy is a simple campus signal box for students and housekeeping teams. It is clear, practical, and encouraging.

### Brand voice

Headlines are direct: “Keep the campus moving.” CTAs are concrete: “Report a problem” and “Track a report.”

### Wordmark and logo

The mark is a rounded square containing a two-leaf recycling symbol. It is paired with the BinBuddy name in a bold, compact wordmark.

### Signature brand color

BinBuddy green: `#2F8F6B`, used as the primary action color and verified-progress accent.

## Project structure

- `client/src/components/BinBuddyLayout.tsx`: responsive shell, navigation, demo badge, and profile access.
- `client/src/pages/BinBuddy.tsx`: dashboard pages and their interactive states.
- `client/src/lib/binbuddy.ts`: client-facing formatters and shared UI helpers.
- `shared/binbuddy.ts`: common types and seed data.
- `server/routers.ts`: tRPC demo procedures for reports.
- `drizzle/schema.ts`: users, reports, and dustbins schema.
- `public/manus-routes.json`: route manifest for Preview and deployment tooling.
- `docs/SETUP.md` and `docs/DATABASE.md`: local setup, deployment notes, and schema reference.
