# 08 — Tech Stack

| Layer             | Technology                                               |
| ----------------- | -------------------------------------------------------- |
| Data ingestion    | Python ≥3.12, `requests`                                 |
| Python packaging  | `uv`, Hatchling, src layout                              |
| Canonical storage | SQLite with FTS5                                         |
| Landing framework | Next.js 16 App Router, static export                     |
| UI runtime        | React 19                                                 |
| Styling           | Tailwind CSS v4, daisyUI 5                               |
| Icons             | `react-icons/pi` (Phosphor)                              |
| Landing language  | TypeScript                                               |
| Unit testing      | pytest for Python, Vitest for TypeScript                 |
| Browser smoke     | Playwright screenshot/static-export scripts              |
| Workspace         | pnpm 12, Node 26, Turborepo                              |
| Formatting/hooks  | Prettier, lint-staged, Husky, commitlint                 |
| CI/deployment     | GitHub Actions, GitHub Pages                             |
| Branding assets   | SVG sources, `rsvg-convert`, ImageMagick synchronization |

## Dependency policy

- Keep the Python dependency surface small; the API client only needs
  `requests` plus pytest for development.
- Do not add a web backend, database server, ORM, or client state library for
  the current feature set.
- Do not add telemetry, analytics, tracking pixels, or remote recommendation
  services.
- Pin dependency versions through lockfiles. Prefer mature releases when
  adding dependencies.
- Product data remains generated content, not a handwritten source file.
