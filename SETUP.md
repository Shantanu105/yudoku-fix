# Setup Guide

This guide walks through running Yudoku locally: install tools, create a PostgreSQL database, add environment variables, enable YouTube Data API v3, create Google OAuth credentials, apply the database schema, and start the app.

## 1. Prerequisites

Install these before cloning the repo:

- [Bun](https://bun.sh/)
- [Git](https://git-scm.com/)
- [PostgreSQL](https://www.postgresql.org/) on your machine, **or** a hosted [Supabase](https://supabase.com/) PostgreSQL database
- A Google account, used to create a [Google Cloud](https://console.cloud.google.com/) project

You will create two Google credentials in the same Cloud project:

- A **YouTube Data API v3** API key, stored as `YOUTUBE_API_KEY`
- A **Google OAuth 2.0 Web client**, stored as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`

---

## 2. Clone and install

```bash
git clone https://github.com/<your-username>/yudoku.git
cd yudoku
bun install
```

If you forked the repository, clone your fork instead of the original URL.

---

## 3. Set up the database

Yudoku’s Prisma schema uses two connection strings:

- `DATABASE_URL` — used by Prisma Client at runtime
- `DIRECT_URL` — used by the Prisma CLI for migrations

Choose **Option A** for local PostgreSQL, or **Option B** for Supabase.

### Option A: Local PostgreSQL

A local PostgreSQL install usually has no connection pooler, so `DATABASE_URL` and `DIRECT_URL` can be the same string.

1. Make sure PostgreSQL is installed and running.
2. Create an empty database:

   ```bash
   createdb yudoku
   ```

   Or inside `psql`:

   ```sql
   CREATE DATABASE yudoku;
   ```

3. Use a connection string like this, with your username, password, port, and database name:

   ```env
   DATABASE_URL="postgresql://postgres:your_password@localhost:5432/yudoku?sslmode=disable"
   DIRECT_URL="postgresql://postgres:your_password@localhost:5432/yudoku?sslmode=disable"
   ```

   Yudoku’s `lib/prisma.ts` adds `sslmode=require` when `sslmode` is missing. Default local PostgreSQL installs usually do not use TLS, so set `sslmode=disable` for local development. If your local server does use TLS, set `sslmode=require` instead.

   If the password contains characters such as `@`, `#`, `/`, `?`, `%`, `:`, `&`, or `+`, URL-encode them (`@` → `%40`, `#` → `%23`).

### Option B: Supabase (hosted PostgreSQL)

Follow these steps to connect Yudoku to a hosted Supabase PostgreSQL database.

1. **Create a Supabase project**
   - Sign in or create an account at [supabase.com](https://supabase.com/).
   - Click **New project**. Choose your organization if prompted.
   - Enter a **Name**, for example `yudoku`.
   - Create a strong **Database Password** and save it immediately. You will need it for both connection strings.
     - Prefer alphanumeric characters. If the password includes special characters such as `@`, `#`, `/`, `?`, `%`, `:`, `&`, or `+`, URL-encode them in both connection URLs (`@` → `%40`, `#` → `%23`, `/` → `%2F`).
   - Pick a **Region** close to you, or close to your deployment region.
   - Click **Create new project** and wait for provisioning to finish.

2. **Open the connection string dialog**
   - Inside the new Supabase project dashboard, click the **Connect** button in the top bar.
   - Open the **Connection string** tab. Select **URI**, or choose **ORMs → Prisma** to view both URLs side by side.

3. **Get `DATABASE_URL` (Transaction pooler, port `6543`)**
   - Select **Transaction pooler**. This uses port `6543`.
   - Copy the URI, replace `[YOUR-PASSWORD]` with your database password (URL-encoded if it has special characters), and make sure `?pgbouncer=true` is appended at the end:

     ```env
     DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
     ```

   - Check these details before saving:
     - Copy the exact hostname shown in your Supabase dashboard. For some projects or regions it may be `aws-0-...` or `aws-1-...`.
     - The pooler username includes your project ref: `postgres.[PROJECT-REF]`.
     - `?pgbouncer=true` is required so Prisma disables prepared statements, which transaction pooling mode does not support.
     - Yudoku’s `lib/prisma.ts` automatically adds `sslmode=require` if it is missing, and `connection_limit=1` when `pgbouncer=true` is present.

4. **Get `DIRECT_URL` (Session pooler or direct connection, port `5432`)**
   - Prisma migrations need a persistent session connection on port `5432`. They hang or fail on the transaction pooler on port `6543`.
   - Choose one of the two port-`5432` options from the **Connect** dialog:
     - **Session pooler**, recommended for most networks and IPv4:

       ```env
       DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
       ```

     - **Direct connection**, which requires IPv6 or Supabase’s IPv4 add-on:

       ```env
       DIRECT_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
       ```

   - Check these details before saving:
     - Use port `5432` for `DIRECT_URL`. Port `6543` is only for `DATABASE_URL`.
     - Leave `?pgbouncer=true` off `DIRECT_URL`.
     - Replace `[YOUR-PASSWORD]` with your URL-encoded database password.

5. **Save both URLs in `.env`**
   - Create `.env` in the project root if it does not exist yet, and add both database URLs. Prisma only needs these two variables to migrate. Add the remaining variables in step 7.
   - `prisma/schema.prisma` is already configured with:

     ```prisma
     datasource db {
       provider  = "postgresql"
       url       = env("DATABASE_URL")
       directUrl = env("DIRECT_URL")
     }
     ```

   - The database lines in `.env` should look like this:

     ```env
     DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
     DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
     ```

6. **Run the Prisma migrations and generate the client**
   - On a fresh Supabase database, apply the committed migrations with `migrate deploy`:

     ```bash
     bunx prisma migrate deploy
     bunx prisma generate
     ```

   - Which Prisma command to use:
     - `bunx prisma migrate deploy` applies existing migrations in `prisma/migrations/`. Use this for a fresh hosted or Supabase database, and for production.
     - `bunx prisma migrate dev --name your_migration` is for development, after you edit `prisma/schema.prisma` and want to create a new migration.
     - `bunx prisma db push` syncs the schema without recording migration history. Use it only for throwaway prototypes, not for shared branches.

7. **Verify the schema in Supabase**
   - Open the Supabase dashboard **Table Editor**, or run `bunx prisma studio` locally.
   - You should see the Yudoku tables: `User`, `Account`, `Session`, `VerificationToken`, `Authenticator`, `Course`, `Video`, `Chapter`, `ChapterProgress`, `VideoProgress`, `Bookmark`, `WatchLater`, `Certificate`, `UserActivity`, and `Note`.

#### Supabase troubleshooting

- **Migration hangs or fails with prepared statement errors:** Confirm `DIRECT_URL` uses port `5432` and does not include `?pgbouncer=true`.
- **`Can't reach database server` on `db.[PROJECT-REF].supabase.co:5432`:** Your network likely does not support IPv6. Switch `DIRECT_URL` to the Session pooler URI (`...pooler.supabase.com:5432/postgres`).
- **Authentication failed or URL parsing error:** Check that you replaced `[YOUR-PASSWORD]` correctly and URL-encoded any special characters in the password.
- **Prisma CLI says `DATABASE_URL` or `DIRECT_URL` is missing:** Confirm `.env` is in the project root, next to `package.json`. If Prisma does not load `.env` automatically, export the variables in your shell before running the Prisma command.

---

## 4. Create a Google Cloud project

YouTube import and Google sign-in both use Google Cloud. One project can hold both credentials.

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Click the project selector in the top bar.
3. Click **New Project**.
4. Name it something like `Yudoku Local`, then click **Create**.
5. Select the new project in the top dropdown before continuing.

---

## 5. Enable YouTube Data API v3

Yudoku uses this API to read playlist and video metadata when you create a course.

1. With the project selected, open **APIs & Services → Library**.
2. Search for **YouTube Data API v3**.
3. Open it and click **Enable**.
4. Go to **APIs & Services → Credentials**.
5. Click **Create credentials → API key**.
6. Copy the key. You will put it in `.env` as `YOUTUBE_API_KEY`.
7. Restrict the key before using it beyond a quick local test:
   - Open the new API key.
   - Under **API restrictions**, choose **Restrict key** and select **YouTube Data API v3**.
   - Under **Application restrictions**, you can leave the key unrestricted for local development. For a deployed app, restrict it to the servers or IPs that call the API.
   - Click **Save**.

Keep the key private. Do not commit it, and do not put it in client-side code.

---

## 6. Create Google OAuth credentials

Yudoku uses Auth.js (NextAuth v5) with the Google provider. Sign-in needs a Web application OAuth client.

### Configure the consent screen

Google currently labels this **Google Auth Platform**. Older consoles show **APIs & Services → OAuth consent screen**.

1. Open **Google Auth Platform**, or **APIs & Services → OAuth consent screen**.
2. If prompted, click **Get Started**.
3. Set the app name to `Yudoku` (or any name you want on the Google sign-in screen) and choose your support email.
4. Set the audience to **External**, unless only people in your Google Workspace organization should sign in.
5. Add a developer contact email and save.
6. While the app is in **Testing**, only listed test users can sign in. Open **Audience → Test users**, add your Google email, and save.

For local development, the required consent-screen fields are enough. A public production app also needs a homepage, privacy policy, and terms of service, and may need Google verification.

### Create the OAuth client

1. Open **Google Auth Platform → Clients**, or **APIs & Services → Credentials → Create credentials → OAuth client ID**.
2. Set **Application type** to **Web application**.
3. Name it something like `Yudoku Web Client`.
4. Under **Authorized JavaScript origins**, add:
   - Development: `http://localhost:3000`
   - Production: `https://your-production-domain.com`
5. Under **Authorized redirect URIs**, add the Auth.js callback URL exactly:
   - Development: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://your-production-domain.com/api/auth/callback/google`
6. Click **Create**.
7. Copy the **Client ID** and **Client Secret**. Google shows the full secret only at creation time. You can download the JSON as a backup; never commit it.

The redirect URI must match exactly: no trailing slash, `http` vs `https`, `localhost` vs `127.0.0.1`, and port `3000`.

---

## 7. Configure `.env`

Create a `.env` file in the project root, next to `package.json`. `.env*` is already gitignored.

Generate a session secret with one of these:

```bash
openssl rand -base64 32
```

```bash
bunx auth secret --raw
```

On Windows PowerShell:

```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

Then fill in `.env`:

```env
DATABASE_URL="your-database-connection-string"
DIRECT_URL="your-direct-database-connection-string"

AUTH_SECRET="your-generated-random-secret"
AUTH_URL="http://localhost:3000"

GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"

YOUTUBE_API_KEY="your-youtube-data-api-v3-key"
```

### Environment variable notes

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Runtime PostgreSQL connection |
| `DIRECT_URL` | Yes | Prisma migrations |
| `AUTH_SECRET` | Yes | Signs Auth.js session cookies. `NEXTAUTH_SECRET` also works. |
| `AUTH_URL` | Local: recommended | Canonical app URL. `NEXTAUTH_URL` also works. Use `http://localhost:3000` in development. |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Yes | Google OAuth client secret |
| `YOUTUBE_API_KEY` | Yes | YouTube Data API v3 key |
| `NEXT_PUBLIC_GITHUB_REPO_URL` | No | Overrides the landing-page GitHub link |

`auth.ts` reads `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` directly. Use those exact names. `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` will not sign you in with the current code.

Restart `bun dev` after changing `.env`.

---

## 8. Apply the database schema

**Local PostgreSQL:**

```bash
bunx prisma migrate dev
bunx prisma generate
```

**Fresh Supabase database:**

If you already ran the commands in Option B, skip this. Otherwise apply the committed migrations:

```bash
bunx prisma migrate deploy
bunx prisma generate
```

Then confirm the tables in the Supabase **Table Editor**, or with `bunx prisma studio`. The expected table list is in Option B.

Use `bunx prisma migrate dev --name your_migration` later if you change `prisma/schema.prisma` during development.

Optional: run `bunx prisma studio` to confirm the tables exist.

`bun dev` and `bun run build` already generate the Prisma Client, but generating it here makes schema problems show up before the app starts.

---

## 9. Run the app

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verify setup

1. Open [http://localhost:3000/sign-in](http://localhost:3000/sign-in). `/auth` redirects there.
2. Click **Continue with Google** and choose a test user if the consent screen is still in Testing.
3. After sign-in you should land on `/home`.
4. Create a course from a public playlist URL, or from a single video whose description contains timestamps.
5. If import fails, check `YOUTUBE_API_KEY` and confirm YouTube Data API v3 is enabled on the same Google Cloud project.

---

## 10. Useful scripts

| Command | Description |
| --- | --- |
| `bun dev` | Generate Prisma Client and start the Next.js dev server |
| `bun run build` | Generate Prisma Client and build for production |
| `bun start` | Start the production server |
| `bun run lint` | Run ESLint |
| `bun run test` | Run Vitest tests |
| `bun run test:perf-refactor` | Run the `tests/perf-refactor` suite |

---

## Troubleshooting

| Issue | Likely cause | Fix |
| --- | --- | --- |
| `Error 400: redirect_uri_mismatch` | Callback URL in Google Cloud does not match the running app | Add `http://localhost:3000/api/auth/callback/google` with no trailing slash. Open the app at `localhost:3000`, not `127.0.0.1:3000`. |
| `Access blocked: <app> has not completed the Google verification process` | The OAuth app is in Testing and your email is not a test user | Add your Google email under **Audience → Test users**, then try again. |
| `invalid_client` after clicking sign-in | Wrong or missing Google credentials, or `AUTH_GOOGLE_*` names in `.env` | Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, remove extra spaces, and restart `bun dev`. |
| `MissingSecret` or session errors | Session secret is missing | Set `AUTH_SECRET` or `NEXTAUTH_SECRET`, then restart `bun dev`. |
| Redirected back to `/sign-in` after login in production | Session cookie is `secure` in production, or the public URL is wrong | Serve production over HTTPS. If you set `AUTH_URL` or `NEXTAUTH_URL`, use the canonical `https://` origin with no trailing slash. |
| Sign-in succeeds, then a Prisma or database error appears | Database is down, or migrations were not applied | Check `DATABASE_URL` and `DIRECT_URL`, then rerun the Prisma commands in step 8. |
| Local Prisma error about SSL | `sslmode` is missing, so the app requires TLS | Add `?sslmode=disable` to local connection strings, unless your local PostgreSQL uses TLS. |
| Course import fails | YouTube API key missing, API not enabled, or key restricted incorrectly | Enable YouTube Data API v3, set `YOUTUBE_API_KEY`, and allow that API on the key. |
| Single-video import fails | The video description has no timestamps | Use a video with chapter timestamps in the description, or import a playlist instead. |
| Supabase migration hangs or reports prepared-statement errors | `DIRECT_URL` is using the transaction pooler | Use port `5432` for `DIRECT_URL` and omit `?pgbouncer=true`. |
| `Can't reach database server` on `db.[PROJECT-REF].supabase.co:5432` | The network likely has no IPv6 | Switch `DIRECT_URL` to the Session pooler URI on port `5432`. |
| Prisma says `DATABASE_URL` or `DIRECT_URL` is missing | `.env` is not in the project root, or the shell did not load it | Put `.env` next to `package.json`. If needed, export the variables in the shell before running Prisma. |
| Database authentication failed | Password was not copied, or special characters were not URL-encoded | Recheck the password in both connection strings. |

---

## Security

- Never commit `.env` or downloaded Google OAuth JSON files.
- If a client secret, API key, or session secret is exposed, rotate it in Google Cloud or `.env` and restart or redeploy.
- Use separate OAuth clients, or at least separate redirect URIs, for local development and production.
