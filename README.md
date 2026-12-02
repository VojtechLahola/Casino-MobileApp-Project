# Casino Mobile App

Casino app built with Ionic, Angular, and Capacitor. The games use virtual credits.

## Prerequisites

```bash
Node.js and npm
```

## User accounts (Firebase)

Login and registration use Firebase Authentication (email + password).

1. Create a project at https://console.firebase.google.com.
2. In **Build → Authentication → Sign-in method**, enable **Email/Password**.
3. In **Project settings → Your apps**, add a **Web app** and copy its config.
4. Paste `apiKey`, `authDomain`, `projectId` and `appId` into
   `src/environments/firebase.config.ts`.

### Admin and tester accounts

Roles are assigned by email in `src/app/models/user-role.model.ts`:

| Email                | Role   | Starting credits | Extra                                        |
| -------------------- | ------ | ---------------- | -------------------------------------------- |
| `admin@casino.test`  | admin  | 10 000           | Admin panel in Profile (set balance, clear history) |
| `tester@casino.test` | tester | 10 000           | –                                            |
| any other email      | player | 1 000            | –                                            |

Create these two accounts once, either by registering them in the app or in
**Firebase Console → Authentication → Users → Add user**. Passwords are not
stored in the repository.

Until the config is filled in, the app opens on the login screen and shows a
message that Firebase is not configured.

## Install and run

```bash
npm ci
npm start
```

Open the local URL printed by Angular CLI (normally `http://localhost:4200`).

## Tests and checks

```bash
npm run test:unit    # Vitest unit tests
npm run test:e2e     # Playwright browser test; starts the app automatically
npm test             # Unit and end-to-end tests
npm run check        # Lint, formatting, type checks, and production build
```

If Playwright reports that its browser is not installed, install Chromium once:

```bash
npx playwright install chromium
```

## Production build

```bash
npm run build
```

The web build is written to `www/`. This checkout does not include a configured
Android platform project, so this command builds the web app and does not produce
an APK.
