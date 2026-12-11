# PQC Arcade

A free, browser-only course on post-quantum cryptography, live at https://pqcarcade.com. There is no server and no database. It builds to plain HTML, CSS and JS, so any static host works.

- **Learn**: 14 modules and 53 interactive lessons. The first two modules give the context in plain words: what cryptography is, security basics, shared and public keys, and where cryptography runs in the web, payments, phones, power grids, healthcare and transport. Then the course goes from Caesar ciphers to ML-KEM internals, hybrid TLS, IKEv2, implementation attacks, migration planning and QKD. Lessons use live network schematics (packets you can inspect, harvest and replay), a lattice explorer, an LWE noise cloud and a Shor vs Grover view. Each lesson ends with a quiz, and most have "Go deeper" maths panels and a source list.
- **Challenges**: 12 multi-task labs. Tasks include quizzes, calculations, ordering, matching, finding the weak link, spotting bugs in code, and running real ML-KEM and ML-DSA in the browser to watch tampering fail. A lab badge is issued only when every task is passed.
- **Sandbox**: 11 tools. KEM, signature and hybrid labs on FIPS 203, 204 and 205, a hash avalanche lab, a 2D lattice playground, an LWE toy, Lamport and Merkle signatures, a TLS handshake size builder, a benchmark bench, a Mosca calculator and an X.509 certificate inspector. Crypto runs in a Web Worker using `@noble/post-quantum`, which has not been independently audited.
- **Blogs**: curated articles and talks, a live feed rebuilt daily, and our own field notes.
- XP, levels, streaks, light and dark mode, a command palette search, and UI in English, Spanish, French, German, Portuguese and Hindi. Lesson text is English.

## Run locally

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

`npm run dev` skips the network feed fetch. `npm run build` fetches it first.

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

**Vercel**: import the repo and add the Firebase variables. `vercel.json` sets the build command (`npm run build`) and the output folder (`dist`).

Routing uses the URL hash and a relative base, so the same build also works on GitHub Pages, Netlify or a sub-path.

`vercel.json` also sets security headers: a Content Security Policy, `nosniff`, `frame-ancestors 'none'`, a strict referrer policy and HSTS. The policy allows Firebase sign-in from `*.firebaseapp.com` and `*.web.app`. If your Firebase auth domain is a custom domain, add it to `frame-src`. Other hosts do not read `vercel.json`, so set equivalent headers there.

## Blogs feed and daily rebuild

The Blogs page mixes a curated list (`src/content/curated.ts`) with a live feed. The live feed is built, not fetched in the browser: `scripts/fetch-feeds.mjs` runs before every build (`prebuild`), reads the RSS and Atom feeds in `scripts/feeds.config.mjs`, keeps post-quantum items, and writes `src/content/feed.generated.json` (not committed). A failed feed is skipped. If every feed fails, the page shows the curated list only.

To keep the feed fresh, `.github/workflows/daily-rebuild.yml` calls a Vercel deploy hook once a day. It commits nothing. To set it up:

1. In Vercel, open the project, then Settings > Git > Deploy Hooks. Create a hook for the `main` branch and copy its URL.
2. In GitHub, open the repo, then Settings > Secrets and variables > Actions. Add a repository secret named `VERCEL_DEPLOY_HOOK_URL` with that URL.
3. Run the workflow once from the Actions tab to check it.

Without the secret the workflow does nothing and exits cleanly.

`npm run check:links` checks every curated article, image and video (HTTP 200 after redirects, title match, YouTube oEmbed). `FEEDS_OFFLINE=1 npm run build` builds without touching the network.

## Adding content

- Lessons: `src/content/m1.ts` to `m13.ts`, listed in `curriculum.ts`. Each step picks a scene and passes props to it. Older isometric scenes live in `src/scenes/`, the interactive schematic scenes in `src/scenes/v2/`.
- Labs: `src/content/labs.ts`. Task views are in `src/labs/`. Badges: `src/content/badges.ts`.
- Sandbox tools: `src/content/tools.ts` and `src/sandbox/`.
- Curated articles and videos: `src/content/curated.ts`. Run `npm run check:links` after editing it.
- Field notes: `src/content/blogs.ts`.
- UI strings: `src/i18n/`. Add every new key to all six files.

## Accuracy

Sizes and parameters follow FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA). FN-DSA (FIPS 206) and HQC are described as in progress. Timelines follow NIST IR 8547, UK NCSC guidance, the EU coordinated roadmap and CNSA 2.0. Each lesson lists its sources. Corrections are welcome as issues or pull requests.
