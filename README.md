# Casino Mobile App

Casino app built with Ionic, Angular, and Capacitor. The games use virtual credits.

## Prerequisites

```bash
Node.js and npm
```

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
