# Next.js Team Directory Starter

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fuxderrick%2Fnavii-team-directory)

Deploy the 12-person Fern Studio demo without environment variables. To enable guest workspaces and one-use invitations, follow the Supabase steps below and redeploy.

Run a team directory with Next.js App Router, Navii and optional Supabase Auth, Postgres and Storage. The demo uses fictional people and stores edits and stars in this browser. Reset demo clears them.

[Open the live demo](https://navii-team-directory.vercel.app) · [Try the Design team filter](https://navii-team-directory.vercel.app/?team=Design)

<p>
  <img src="docs/desktop.png" width="71%" alt="Fern Studio directory with a four-column grid of teammates" />
  <img src="docs/mobile.png" width="24%" alt="Mobile directory with two columns, team filter and view controls" />
</p>

Search text, team, tab and view appear in the URL. Check the URL before sharing a search. Stars and local edits stay in your browser.

## Try it locally

Use Node 22.24 or a compatible newer release. Run `npm ci`, then `npm run dev`. Visit http://localhost:3000. Open any demo profile to change the name, role, avatar style or photo. A stable ID keeps the same character when a name changes. Profession adds job artwork to the Classic character. Photos take priority.

## Connect a fresh Supabase project

1. Run [supabase/setup.sql](supabase/setup.sql) once in the Supabase SQL editor. Use an empty project. It creates tables, functions, access policies and a private portraits bucket.
2. Enable anonymous sign-ins under Authentication. No email service is required.
3. Set both variables in `.env.local` and in the deployment settings. Never use a service role key in the browser.

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

4. Restart or rebuild the app. Enter a name to create a guest workspace. The owner can share a one-use invite link that expires after seven days. Anyone with that link can join once. Open it in a different browser profile. Each workspace includes 12 read-only sample teammates stored separately from member accounts. Guest access is tied to browser storage and cannot be recovered if cleared. Use sample data only. Configure abuse protection and review storage limits before public deployment.
5. Sign in as a second user and check that you can edit only your own profile. Try uploading a photo and removing it. Refresh to see teammates' edits.

## Checks

Run `npm test`, `npm run typecheck` and `npm run build`. For a sample build without Supabase, run `node --experimental-strip-types tests/initial-html.mjs` to check that all 12 profiles appear before JavaScript loads. Run `npm start` to serve the build. Run `psql -X -v ON_ERROR_STOP=1 -f tests/access.sql` as an administrator **only in a disposable, empty local PostgreSQL cluster**. It creates mock Auth and Storage schemas and roles, then tests workspace separation, profile permissions and invite redemption.

Stars are device-local. Removing a photo unlinks it. Old uploads remain private in Storage and signed URLs expire after an hour. Plan cleanup and retention before using real staff photos. This starter does not send invitation emails or manage multiple workspaces per account.

The Button component adapts the shadcn/ui Radix button with local CSS. See [licence](components/ui/LICENSE.md).
