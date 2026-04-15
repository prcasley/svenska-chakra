# Deployment Guide

## Prerequisites

- Node.js 18+ and npm
- Git
- GitHub account
- GitHub repository named `svenska-chakra`

## Step 1: Clone and Install

```bash
git clone https://github.com/YOUR_USERNAME/svenska-chakra.git
cd svenska-chakra
npm install
```

## Step 2: Configure Base URL

The `vite.config.ts` has `base: '/svenska-chakra/'`. This matches the GitHub Pages URL format:
`https://YOUR_USERNAME.github.io/svenska-chakra/`

If your repo has a different name, update `base` in `vite.config.ts`.

## Step 3: Build

```bash
npm run build
```

This runs:
1. `tsx scripts/validate-content.ts` — validates all phrases
2. `tsc --noEmit` — TypeScript type check
3. `vite build` — produces `dist/`

## Step 4: Deploy to GitHub Pages

### Option A: Automated (Recommended)

Push to `main` branch — GitHub Actions will build and deploy automatically.

```bash
git add .
git commit -m "feat: initial release"
git push origin main
```

Then go to GitHub repo → Settings → Pages → Source: "GitHub Actions"

### Option B: Manual

```bash
npm run deploy
```

This uses `gh-pages` to push `dist/` to the `gh-pages` branch.
Then enable GitHub Pages from the `gh-pages` branch in repo settings.

## Step 5: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** → **Pages**
3. Under "Source": select **GitHub Actions** (for Option A) or **Deploy from a branch** → `gh-pages` (for Option B)
4. Wait ~2 minutes for deployment

Your app will be live at:
`https://YOUR_USERNAME.github.io/svenska-chakra/`

## Step 6: Install on iPhone

1. Open **Safari** on your iPhone (must be Safari, not Chrome)
2. Navigate to your live URL
3. Tap the **Share button** (square with upward arrow) at the bottom of Safari
4. Scroll down in the share sheet
5. Tap **"Add to Home Screen"**
6. Name it **"Svenska"** (or keep default)
7. Tap **Add**

The app icon appears on your home screen. Tap it to launch in full-screen mode like a native app.

## Troubleshooting

**Build fails at validate-content:**
- A phrase file doesn't have enough phrases
- Run `npx tsx scripts/smoke-test.ts` to see which category is below minimum

**White screen after deploy:**
- Check that `base` in `vite.config.ts` matches your repo name
- Check browser console for 404 errors

**TTS (Swedish voice) not working:**
- iOS: TTS works in Safari. The sv-SE voice may need to be downloaded.
  - iPhone Settings → Accessibility → Spoken Content → Voices → Swedish
- Android: Install Swedish TTS from Google Play if needed

**Service Worker not updating:**
- Open DevTools → Application → Service Workers → Click "Skip Waiting"
- Or: hard refresh with Cmd+Shift+R

## Icon Generation (Optional)

The app uses SVG icons by default. For better iOS compatibility, generate PNG icons:

```bash
npm install sharp --save-dev
node scripts/generate-icons.js
```

Or convert manually using an online tool (search "SVG to PNG converter").

## Environment Variables

No environment variables required — the app is fully client-side with no backend.
