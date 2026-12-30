# Expo to SwiftUI

A Swift and SwiftUI study guide for React Native and Expo developers.

48 pages: the Swift language from zero (next to TypeScript), then every common React Native component, hook and Expo module next to its SwiftUI equivalent. Each page has side-by-side code, an interactive iPhone preview drawn in HTML/CSS, a "Try it" exercise and a quiz. It ends with a cheat sheet and two complete practice apps.

Unofficial. Not affiliated with Expo, Meta or Apple.

## Run it locally

```bash
node tools/serve.js
```

Then open http://localhost:4317.

## Check the content

Every Swift snippet is compiled with the same settings as a new Xcode 27 iOS app (Swift 5 mode, main-actor isolation by default, iOS 27 SDK). This needs a Mac with Xcode 27.

```bash
node tools/check.js --all
```

Check one file or one page:

```bash
node tools/check.js content/inputs.js slider
```

## Build and deploy

```bash
node tools/build.js
```

This writes a standalone site to `dist/`. Vercel (`vercel.json`) and Netlify (`netlify.toml`) are set up to run this build and publish `dist/`, so connecting the repository is enough.

## Project layout

- `index.html`: layout, styles and the iOS preview kit
- `app.js`: router, page renderer, previews, progress
- `icons.js`: SF Symbol-style icons for the previews
- `content/*.js`: the pages (`SCHEMA.md` explains the format)
- `tools/`: checker, local server and build script
