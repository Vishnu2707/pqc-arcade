# PQC Arcade (static)

A free, browser-only course on post-quantum cryptography. No server, no database. It builds to plain HTML, CSS and JS, so it can be hosted on GitHub Pages, Vercel, Netlify or any static host.

- **Learn**: 8 modules, 22 animated step-by-step lessons, from Caesar ciphers to ML-KEM, ML-DSA, SLH-DSA, hybrid TLS and migration. Each lesson ends with a short quiz.
- **Challenges**: 12 puzzles (crack a cipher, find a period, solve CVP, round LWE noise, order a KEM exchange, triage with Mosca and more). Each one issues a badge.
- **Sandbox**: real FIPS 203/204/205 algorithms running in the browser via `@noble/post-quantum`, plus an X25519 + ML-KEM-768 hybrid demo and a hash avalanche lab.
- **Blogs**: explainers and research logs.
- XP, levels, day streaks, dark and light mode, and UI in English, Spanish, French, German, Portuguese and Hindi. Lesson text is English for now.

## Run locally

```sh
cd arcade-web
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

## Progress and sign-in

Learning needs no account. Progress is saved in the browser (localStorage).

Badges are issued to a GitHub or Google sign-in so the name on the badge is real and badges follow the learner across devices. If a learner earns a badge while signed out, it waits and is issued after they sign in. When sign-in is configured, progress also syncs to Firestore.

If the Firebase variables are not set, the site still works and badges are issued locally, marked "no sign-in" on the verify page.

### Sign-in setup (Firebase)

1. Create a project at https://console.firebase.google.com and add a Web app. Copy its config.
2. Authentication > Sign-in method: enable **Google**, and enable **GitHub**. For GitHub, create an OAuth app at https://github.com/settings/developers with the callback URL Firebase shows you, then paste its client ID and secret into Firebase.
3. Authentication > Settings > Authorized domains: add your site domain (for example `vishnu2707.github.io` or your Vercel domain).
4. Firestore Database: create it in production mode and publish the rules in `firestore.rules`.
5. Copy `.env.example` to `.env` and fill in the values, or set them as variables in your host:

| Variable | Where it comes from |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase web app config |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase web app config |
| `VITE_FIREBASE_PROJECT_ID` | Firebase web app config |
| `VITE_FIREBASE_APP_ID` | Firebase web app config |
| `VITE_PUBLIC_URL` | Public site URL, used in badge share links |

These values are public by design (they ship in the browser bundle). Access is controlled by the Firestore rules and authorized domains.

## Badges and LinkedIn

Each earned badge can be:

- downloaded as a 1200 x 1200 PNG,
- added to a LinkedIn profile under Licenses and certifications (pre-filled name, issuer, date, credential ID and URL),
- shared as a post with a verify link (`#/badge/<record>`).

The verify page shows what the link encodes: badge, name, date, credential ID and sign-in provider. It is a learning record, not a formal certification.

## Deploy

**GitHub Pages**: the workflow `.github/workflows/arcade-web-pages.yml` builds `arcade-web/` on every push to `main` that touches it. In the repo settings, set Pages > Source to "GitHub Actions". Add the Firebase values under Settings > Secrets and variables > Actions > Variables.

**Vercel**: import the repo, set the root directory to `arcade-web`, and add the same environment variables. `vercel.json` sets the build command and output folder.

Routing uses the URL hash and a relative base, so the same build works at a domain root or a sub-path.

## Blogs feed and daily rebuild

The Blogs page mixes a curated list (`src/content/curated.ts`) with a live feed. The live feed is built, not fetched in the browser: `scripts/fetch-feeds.mjs` runs before every build (`prebuild`), reads the RSS and Atom feeds in `scripts/feeds.config.mjs`, keeps post-quantum items, and writes `src/content/feed.generated.json` (not committed). A failed feed is skipped. If every feed fails, the page shows the curated list only.

To keep the feed fresh, `.github/workflows/daily-rebuild.yml` calls a Vercel deploy hook once a day. It commits nothing. To set it up:

1. In Vercel, open the project, then Settings > Git > Deploy Hooks. Create a hook for the `main` branch and copy its URL.
2. In GitHub, open the repo, then Settings > Secrets and variables > Actions. Add a repository secret named `VERCEL_DEPLOY_HOOK_URL` with that URL.
3. Run the workflow once from the Actions tab to check it.

Without the secret the workflow does nothing and exits cleanly.

`npm run check:links` checks every curated article, image and video (HTTP 200 after redirects, title match, YouTube oEmbed). `FEEDS_OFFLINE=1 npm run build` builds without touching the network.

## Adding content

- Lessons: `src/content/m1.ts` to `m8.ts`. Each step picks a scene (`src/scenes/`) and passes props to it.
- Challenges: `src/content/challenges.ts`. Badges: `src/content/badges.ts`.
- Blog posts: `src/content/blogs.ts`.
- UI strings: `src/i18n/`. Missing keys fall back to English.

## Accuracy

Sizes and parameters follow FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA). FN-DSA (FIPS 206) and HQC are described as in progress. Timelines follow NIST IR 8547, UK NCSC guidance and CNSA 2.0. Corrections are welcome as issues or pull requests.
