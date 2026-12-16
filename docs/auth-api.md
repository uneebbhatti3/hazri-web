# Integrate authentication with the Hazri API

Authentication runs on the Hazri API (hazri-api, NestJS + better-auth 1.7.30). Build the frontend side of it. Nothing about auth lives in this frontend except the UI and the better-auth client.

## What the API provides

- Sign-up with **name, email and password**.
- Sign-in with **email and password**.
- Sign-up and sign-in with **Google** (one flow does both: a new Google user is created, an existing one is signed in).
- **Cookie sessions**. The API sets an HttpOnly session cookie, so the frontend never stores or reads a token.
- After **any** new user is created (password or Google), the API sends a welcome email through Resend. The frontend does nothing for this.

Not built (don't build UI for them yet): email verification, password reset, account linking UI, roles.

## API URLs

| Environment | Frontend origin            | API base URL (`NEXT_PUBLIC_API_URL`) |
| ----------- | -------------------------- | ------------------------------------ |
| Local       | `http://localhost:3000`    | `http://localhost:8000`              |
| Staging     | `https://staging.hazri.io` | `https://api.staging.hazri.io`       |
| Production  | `https://hazri.io`         | `https://api.hazri.io`               |

The auth routes are at `<API>/api/auth/*`. Other API routes are at `<API>/v1/*`.

The API only accepts auth requests from the frontend origins in this table (its `CORS_ORIGINS`). Every `callbackURL` you pass must be on one of these origins.

## Use the better-auth client

Install the same major/minor version as the API:

```bash
npm install better-auth@1.7.30
```

Create one client, for example `lib/auth-client.ts`:

```ts
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL, // the API, not this app
});
```

The client sends cookies (`credentials: 'include'`) by default.

### Email and password sign-up

```ts
const { data, error } = await authClient.signUp.email({
  name, // required
  email, // required
  password, // 8 to 128 characters
});
```

A successful sign-up also signs the user in (the session cookie is set), so redirect straight to the app.

### Email and password sign-in

```ts
const { data, error } = await authClient.signIn.email({ email, password });
```

### Google (sign-up and sign-in, the same button)

```ts
await authClient.signIn.social({
  provider: "google",
  callbackURL: `${window.location.origin}/dashboard`, // where the user lands after success
  errorCallbackURL: `${window.location.origin}/login`, // where the user lands on failure (?error=<code>)
});
```

This redirects the browser to Google. Google returns to the API (`<API>/api/auth/callback/google`), and the API redirects to `callbackURL`. Never link to or fetch the callback URL yourself: it only works as the end of this flow, and opening it directly gives `state_not_found`.

### Session

```ts
// React components
const { data: session, isPending } = authClient.useSession();
// session?.user: { id, name, email, emailVerified, image, createdAt, updatedAt }

// Anywhere else
const { data } = await authClient.getSession();
```

### Sign-out

```ts
await authClient.signOut();
```

## Errors

Failed calls return `error` with `status`, `code` and `message`. Show a message based on `code`:

| `code`                                                          | Show                                      |
| --------------------------------------------------------------- | ----------------------------------------- |
| `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL` / `USER_ALREADY_EXISTS` | An account with this email already exists |
| `INVALID_EMAIL_OR_PASSWORD`                                     | Incorrect email or password               |
| `PASSWORD_TOO_SHORT` / `PASSWORD_TOO_LONG`                      | Password must be 8 to 128 characters      |
| `INVALID_EMAIL`                                                 | Enter a valid email                       |

Other codes: show a generic error. Google failures arrive as `?error=<code>` on `errorCallbackURL`.

A user who signed up with Google has no password. Email/password sign-in for that account returns `INVALID_EMAIL_OR_PASSWORD`. Point them to the Google button.

## Calling other API routes

- Every `/v1/*` route needs a session, except the public ones (`POST /v1/contact`, `GET /health`). Without a session the API answers **401**.
- From the browser, send cookies: `fetch(`${API}/v1/...`, { credentials: 'include' })`.
- From server code (server components, route handlers, middleware) the browser's cookies are not sent automatically. Forward the incoming `cookie` header:

```ts
import { headers } from "next/headers";

const res = await fetch(
  `${process.env.NEXT_PUBLIC_API_URL}/api/auth/get-session`,
  {
    headers: { cookie: (await headers()).get("cookie") ?? "" },
    cache: "no-store",
  },
);
const session = await res.json(); // null when signed out, otherwise { session, user }
```

Use this to protect pages on the server: no session, redirect to `/login`.

## Cookies and domains

The session cookie is set by the API host. This works because the frontend and API are on the same site:

- Locally: `localhost:3000` and `localhost:8000`. Cookies ignore the port.
- In production: `hazri.io` and `api.hazri.io`.

Do not run the frontend on `127.0.0.1` while the API is on `localhost` (or the other way round): the cookie won't be shared.

## What to build

1. `lib/auth-client.ts` as above, with `NEXT_PUBLIC_API_URL` in the env files and env example.
2. A sign-up page: name, email, password, a "Continue with Google" button, inline errors from the table above.
3. A login page: email, password, a "Continue with Google" button, errors (including `?error=` from Google).
4. Server-side protection for the app pages using the `get-session` call above, and a sign-out action.

Use the project's existing UI components and form patterns. Don't add features beyond this list.
