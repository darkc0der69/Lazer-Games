# >_ LAZER Games

### 100 lightweight browser games — arcade, board and two-player, logic, word, cards and toys. No downloads, no accounts, no tracking; scores stay on your device.

![games](https://img.shields.io/badge/games-100-39ff88) ![runs](https://img.shields.io/badge/runs-100%25%20in%20your%20browser-0b3d2e) ![uploads](https://img.shields.io/badge/uploads-none-111111) ![tracking](https://img.shields.io/badge/tracking-none-111111) ![offline](https://img.shields.io/badge/offline-ready-2563eb)

**▶ Use it live: [www.vorhand.co.uk/games](https://www.vorhand.co.uk/games)** · Part of [vorhand.co.uk](https://www.vorhand.co.uk) — Tools, Games, Jewish Tools and About Me in one place.

<!-- Screenshot placeholder: add docs/screenshot.png (phone + desktop) and uncomment:
![LAZER Games screenshot](docs/screenshot.png)
-->

## Why

Most online utilities upload your files to somebody else's server, wrap them in ads and trackers, and break the moment you lose signal. LAZER Games is the opposite: a static site where **everything runs locally in your browser**. Your files, text and results stay on your device. No account, no sign-up, no backend, no cookies, no analytics.

## Features

- Every game labelled 1P/2P, Phone/PC/Phone & PC and input type
- Pass-and-play and same-screen two-player games
- Local scores, favourites and recent games
- Sound with mute, fullscreen, restart and back controls
- Lazy-loaded modules: the hub stays fast on phones
- Installable PWA with an opt-in download-for-offline pack (nothing is cached until you press the button)
- Fast on phones and desktop: lazy-loaded modules, no heavy frameworks, no build step required to run it
- Dark/light themes, favourites ❤️ and recent items stored only in your browser's local storage
- Satisfying lock-click tap sounds with an on/off toggle

## Categories (100 games)

| Category | Count |
|---|---:|
| Arcade | 19 |
| Board & 2P | 21 |
| Logic | 25 |
| Word & Quiz | 15 |
| Cards & Toys | 20 |

Browse a single category or explore all of them from the live site; search forgives typos and understands synonyms.

## Quick start

No dependencies and no build step — it is plain HTML, CSS and JavaScript.

```bash
git clone https://github.com/darkc0der69/lazer-games.git
cd lazer-games
npm start          # serves http://localhost:3000
```

Or deploy the folder as-is to any static host (GitHub Pages, Cloudflare Pages, Netlify): publish the repository root, no build command needed.

Run the smoke check (syntax + counts + referenced files):

```bash
npm test
```

## Privacy

- Files and text are processed on-device; nothing is uploaded.
- No accounts, cookies, ads or analytics. Favourites, scores and settings live in `localStorage` on your device only, with warnings before anything that would clear them.
- Any tool that can optionally use the internet is labelled and only connects when you explicitly tap it.

## Contributing

Contributions are welcome — new games, fixes, translations, accessibility and performance improvements. See [CONTRIBUTING.md](CONTRIBUTING.md). Please keep the rules that make this project what it is: client-side only, no uploads, no tracking, no heavyweight dependencies, and every item genuinely functional with a plain-English description.

Found a bug or have an idea? Use the **Submit feedback / bug / idea** button in the site menu/footer, or open a GitHub issue.

## Licence

Original code in this repository is MIT licensed — see [LICENSE](LICENSE). Third-party texts and data keep their own licences and are **not** covered by the MIT licence; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) for sources, licences and attribution.

> Licence scope: MIT covers the original code in this repository only. Third-party texts, translations and data remain under their own licences and are not relicensed under MIT. See `THIRD-PARTY-NOTICES.md`.
