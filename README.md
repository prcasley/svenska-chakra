# Svenska Chakra 🇸🇪⚡

A production-grade mobile-first Swedish learning PWA with spaced repetition, 6 context modes, and AI conversational practice via Claude.

## Features

- **Daily Mandatory Lessons** — 10 new phrases per day + spaced repetition review (SM-2 algorithm)
- **Streak System** — Daily streaks with grace days, milestones at 7/30/100 days
- **500+ Phrases** — Sourced from Lexin, Swedish Institute, Folkets Lexikon
- **6 Context Modes** — Gaming, Dating, Directions, Restaurant, Shopping, Emergencies
- **Practice with Chakra** — Deep-links to Claude AI for conversational practice
- **Offline First** — PWA with service worker, works without internet
- **Solo Leveling Theme** — Dark purple UI

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Add to iPhone (Recommended)

1. Open Safari on iPhone
2. Navigate to the app URL
3. Tap the Share button (box with arrow)
4. Scroll down → "Add to Home Screen"
5. Name it "Svenska" → Add

The app will appear as a native-looking icon on your home screen.

## Build & Deploy

See [DEPLOY.md](DEPLOY.md) for full deployment instructions.

```bash
npm run build   # Build for production
npm run deploy  # Deploy to GitHub Pages
```

## Tech Stack

- React 18 + TypeScript
- Vite 5 + vite-plugin-pwa
- React Router v6 (HashRouter for GH Pages)
- SM-2 Spaced Repetition
- Web Speech API (sv-SE TTS)
- localStorage (offline-first, no backend)

## Content Sources

All Swedish phrases are sourced from:
- **Lexin** (lexin.nada.kth.se) — KTH/Stockholm University official dictionary
- **Swedish Institute** (si.se) — Official Swedish phrasebooks
- **Folkets Lexikon** (folkets-lexikon.csc.kth.se) — Open-source Swedish-English dictionary
- **Berlitz / Lonely Planet** Swedish phrasebooks

Phrases marked `verified: false` need native speaker review. View them in Settings.

## Conversational Practice

The app deep-links to Claude AI with pre-filled Swedish practice prompts. Each scenario (café, restaurant, gaming, dating, directions) generates a tailored prompt instructing Claude to:
1. Respond in Swedish first, with English in parentheses
2. Gently correct your mistakes
3. Stay in character for the scenario

## Tests

```bash
npm test          # Run all tests
npm run test:watch  # Watch mode
```

Tests cover: SM-2 algorithm, streak logic, phrase schema validation, dispatch URL building.

## License

Personal use.
