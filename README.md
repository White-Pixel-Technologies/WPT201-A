# WPT 201 - A

WPT 201 - A is a privacy-focused personal expense management application built with Expo, React Native and TypeScript.

Supported devices: iPhone with iOS 16.4 or later (iPhone only, no iPad layout). Android phones and tablets with Android 9 or later. Web: latest two versions of Chrome, Edge, Safari and Firefox.

# WPT 201 - A

WPT 201 - A is a privacy-focused personal expense management application built with Expo, React Native and TypeScript.

## Prerequisites

- Node.js LTS
- Git
- Visual Studio Code or another code editor
- Expo Go for testing on a compatible Android device

## Main Branch Protection Rules

To maintain code quality and protect the main branch, the following rules must be followed:

1. Never push code directly to the main branch.
2. Every code change must be submitted through a Pull Request (PR).
3. Every Pull Request must receive one approving review from someone in another team before merging.
4. Pull Requests must not be merged if any required status check is failing.
5. All changes must be reviewed and approved before they are merged into the main branch.

## Getting Started

### 1. Clone the Repository

```bash

git clone https://github.com/joshitha29-08/WPT201-A.git
cd WPT201-A

```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create your local environment file.

**Windows:**

```powershell
Copy-Item .env.example .env
```

**Mac/Linux:**

```bash
cp .env.example .env
```

Configure these variables in your `.env` file:

- `EXPO_PUBLIC_SUPABASE_URL` — Your Supabase Project URL.
- `EXPO_PUBLIC_SUPABASE_KEY` — Your Supabase Key.
- `EXPO_PUBLIC_WEB_URL` — Your application website URL.

Never commit `.env` or expose secret keys.

**How to get the real values:** message the Echo team lead privately (never on Planka, GitHub or the group chat). Echo sends the Project URL and the public (publishable) key only. The secret (service role) key is never shared and never goes in the app.

## Running the Application

### Web

```bash
npm run web
```

Open the URL printed in the terminal. The default Expo web URL is usually:

`http://localhost:8081`

### Android

1. Install Expo Go on your compatible Android device.
2. Connect your computer and phone to the same Wi-Fi network.
3. Run:

```bash
npm start
```

4. Scan the terminal QR code using Expo Go.
5. Wait for the application to load.

If the default port is busy, use the port displayed by Expo.

## Development Checks

Run these checks before submitting changes:

```bash
npm run typecheck
npm test -- --runInBand
npm run lint
npm run format:check
```

To format project files:

```bash
npm run format
```

## Project Structure

| Folder           | Responsibility                                 |
| ---------------- | ---------------------------------------------- |
| `src/app`        | Expo Router screens and navigation             |
| `src/components` | Shared UI components                           |
| `src/constants`  | App constants                                  |
| `src/data`       | Data access and backend integration            |
| `src/features`   | Feature-specific functionality                 |
| `src/hooks`      | Shared React hooks                             |
| `src/i18n`       | Localization resources                         |
| `src/lib`        | Shared helpers, session and routing            |
| `src/theme`      | Colours, typography, spacing and radius tokens |
| `src/types`      | TypeScript types                               |
| `src/__tests__`  | Tests                                          |
| `supabase`       | Database scripts and configuration             |
| `plugins`        | Expo plugins                                   |
| `docs`           | Project documentation                          |
| `.github`        | Repository workflows and templates             |

## Theme System

WPT 201 - A supports three theme modes:

- **System:** follows the operating system or browser appearance.
- **Light:** forces the light theme.
- **Dark:** forces the dark theme.

Theme preferences are persisted locally using AsyncStorage.

Shared text should use the `AppText` component from `src/components/AppText.tsx`. Use the design tokens in `src/theme` instead of hardcoding colours, typography, spacing or corner radii in screens.

See `src/theme/README.md` for implementation guidance.

The current palette is provisional until the official Design Pack v1.0 is available for verification.

## Supabase Configuration

WPT 201 - A uses Supabase for backend and database functionality.

### Getting Access

1. Request access to the WPT 201 - A Supabase project from the project administrator.
2. Open the Supabase Dashboard.
3. Locate the project's API settings.
4. Obtain the approved Project URL and public client key.
5. Add them to your local `.env` file.

### Environment Variables

Use the variable names defined in `.env.example`:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_KEY`
- `EXPO_PUBLIC_WEB_URL`

### Security Guidelines

- Never commit `.env`.
- Never expose Supabase Secret Keys or `service_role` keys in client code.
- Keep `.env.example` limited to placeholder values.
- Use only the approved public client key in the application.

## Cloudflare Pages Setup

WPT 201 - A web application is hosted using Cloudflare Pages.

### Deployment Details

- Project Name: wpt201a
- Hosting Platform: Cloudflare Pages
- GitHub Repository: WPT201-A
- Production Branch: main
- Build Command: `npx expo export -p web`
- Build Output Directory: `dist`
- Website URL: https://wpt201a.pages.dev

### Deployment Process

1. The GitHub repository is connected to Cloudflare Pages.
2. The main branch is selected as the production branch.
3. Cloudflare automatically builds the application using the configured build command.
4. The generated files from the dist folder are deployed to the website.
5. Whenever changes are merged into the main branch, a new deployment is triggered.

### Fonts on Cloudflare Pages

Cloudflare Pages does not upload any folder named `node_modules`. So every font the app uses (Inter and the two icon fonts, Feather and MaterialCommunityIcons) is copied into `assets/fonts` and loaded in `src/app/_layout.tsx`. If you add a new icon set, copy its `.ttf` file into `assets/fonts` and add it to `useFonts` too, or its icons will be blank on the live site.

### Application Routes

- `/verify` – Used for email verification.
- `/reset-password` – Used for password recovery.

### Notes

- The Cloudflare URL is used as the fixed web address during development.
- The `/verify` route has been checked.
- The `/reset-password` route has been tested successfully.
- Final production hosting will be decided by WPT.
- Custom SMTP configuration will be handled by WPT before the beta release.
- No paid hosting or custom SMTP configuration is required at this stage.

## Documentation

Each major project folder contains a README describing its responsibility.

Project-specific requirements, architecture decisions and handover information belong in `docs`.

Deployment verification: Testing automatic Cloudflare Pages deployment after repository rename.
