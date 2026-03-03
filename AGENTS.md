# AGENTS.md

## Cursor Cloud specific instructions

This is a **Pilates Studio Management System** — a single Node.js/Express monolith serving both REST API and static frontend files on port 3000.

### Services

| Service | Command | Port | Notes |
|---------|---------|------|-------|
| Dev server | `npm run dev` | 3000 | Uses nodemon for auto-reload. Client at `/`, admin at `/admin` |

### Key caveats

- **Database**: Uses `sql.js` (pure-JS SQLite). The `pilates.db` file is auto-created and seeded on first startup — no external DB needed.
- **No lint/test suites**: The project has no ESLint config, no test framework, and no automated tests. Lint and test commands are not available.
- **API field naming**: The booking API (`POST /api/bookings`) requires snake_case fields (`customer_name`, `customer_phone`, `customer_email`, `course_id`, `notes`). All fields including `customer_email` must be provided (not `undefined`) or sql.js will throw a bind error.
- **No auth**: There is no authentication on either the client or admin pages.

### Standard commands

See `package.json` scripts and `README.md` for full details. Key commands:
- `npm install` — install dependencies
- `npm run dev` — start dev server with auto-reload (nodemon)
- `npm start` — start server without auto-reload
