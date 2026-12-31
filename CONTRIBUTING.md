# Contributing to Yudoku

Contributions are welcome: bug fixes, features, tests, and documentation.

This guide covers how to work in the repository. To install tools, configure PostgreSQL, YouTube Data API v3, and Google OAuth, follow [SETUP.md](SETUP.md) first.

---

## Ways to contribute

- Report a bug with steps to reproduce
- Suggest or implement a feature
- Improve documentation
- Add or fix tests
- Review an open pull request

If you are unsure whether a change belongs in the project, open an issue before starting a large piece of work.

---

## Before you start

1. Set up the project with [SETUP.md](SETUP.md).
2. Confirm the app runs locally with `bun dev`.
3. Fork the repository if you do not have write access, then clone your fork.

---

## Project structure

```
yudoku/
├── app/                  # Next.js App Router
│   ├── api/              # API routes
│   ├── auth/             # Auth redirect
│   ├── home/             # Signed-in app pages
│   │   └── courses/      # Course pages and video player
│   └── sign-in/          # Sign-in page
├── components/           # Shared components
│   └── ui/               # shadcn/ui primitives
├── lib/                  # Server helpers and utilities
├── prisma/               # Database schema and migrations
├── public/               # Static files
├── tests/                # Vitest suites
├── types/                # TypeScript types
├── auth.ts               # Auth.js configuration
└── proxy.ts              # Auth route protection
```

Use `@/` imports for the project root.

---

## How we work

1. **Branch off `main`**

   ```bash
   git checkout -b feat/your-feature
   git checkout -b fix/the-bug
   ```

2. **Lint and test before you commit**

   ```bash
   bun run lint
   bun run test
   ```

3. **Commit messages** follow conventional commits:

   ```bash
   git commit -m "feat: add course search"
   git commit -m "fix: video not pausing on tab switch"
   ```

   Prefixes: `feat:`, `fix:`, `docs:`, `refactor:`, `style:`, `test:`

---

## Code guidelines

- **TypeScript** — type new code and avoid `any`
- **Tailwind** — use shadcn/ui components as a base
- **React 19 + App Router** — server components by default, client components when needed
- **TanStack React Query** — use it for client-side data fetching
- **Prisma** — schema lives in `prisma/schema.prisma`; create migrations with `bunx prisma migrate dev --name your_migration`
- **Zod** — validate external inputs
- **Auth and ownership** — API routes check the session and resource ownership themselves; keep those checks when you change a route

Treat existing migrations as historical records. Add a new migration for schema changes, and consider existing data and cascade behavior.

---

## Pull requests

1. Push your branch and open a pull request against `main`.
2. Describe what you changed and why.
3. Include screenshots for UI changes.
4. Link related issues, for example `Closes #12`.
5. Keep the pull request focused on one change when you can.

---

## Issues

[Open an issue](../../issues/new) for bugs or feature requests.

For bugs, include:

- Steps to reproduce
- Expected behavior
- Actual behavior
- Browser, OS, and whether you used a playlist or a single video, if the bug is in course import or playback

---

## Documentation

If a change affects setup, commands, environment variables, or contributor workflow, update [SETUP.md](SETUP.md), this file, or [README.md](README.md) in the same pull request.

---

## Be cool

Be respectful. Keep reviews and issues focused on the work.
