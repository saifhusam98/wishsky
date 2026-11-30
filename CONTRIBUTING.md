# Contributing to Amaniyati / Wishsky

Thank you for helping make this a welcoming place for wishes around the world. You can propose translations, accessibility improvements, visual themes, and thoughtful features through a pull request.

## Translation contributions

1. Edit the JSON file for your language in `locales/`. For a new language, add a locale pack and its native name/code to `locales/manifest.json`. English (`locales/en.json`) defines the required keys; translation-only changes should not edit it.
2. Keep every key, use plain text (no HTML), and preserve placeholders such as `{text}` exactly.
3. Keep the meaning warm, respectful, and faithful to the English source. Do not add profanity, slurs, harassment, sexual content, spam, or private information.
4. Run `node scripts/validate-locales.mjs` before opening a pull request.
5. Add a note about your fluency or review source. A fluent speaker must review a new or substantially changed translation before it is merged.

Locale validation rejects malformed JSON, missing or extra keys, unsafe markup, control characters, oversized text, and matches from a small multilingual profanity prefilter. Pull requests are checked with the validator and profanity list from the target branch, not versions supplied by the pull request. The filter is intentionally only a first pass: it can miss abuse and can flag a legitimate word, and it cannot judge whether a translation is accurate. Human review is required.

Translation files are displayed as text, never interpreted as HTML. Proposed changes are not published directly; they go live only after the validation workflow and maintainer review pass. To make that review enforceable on `main`, enable branch protection with pull requests and required code-owner approval in repository settings.

## Privacy and product direction

Wish text and bridge locks are stored in the visitor's browser. A share link contains an encoded copy of the selected wishes and locks; sharing is opt-in. Do not add a public feed, analytics, ads, or third-party translation service without an explicit privacy review.

The current Love Bridge is a personal, shareable illustration—not a global public wall. A worldwide public bridge would need a secure backend, consent controls, moderation, retention/deletion rules, and abuse reporting before launch.

## Local checks

Run the app with `python3 -m http.server 8000`, then open `http://localhost:8000`. Validate locale packs with:

```bash
node scripts/validate-locales.mjs
```

Keep the app usable with keyboard, touch, and reduced-motion preferences. Three.js is pinned and vendored locally; after changing its version, run `npm ci` and `npm run vendor:three`. Run `npm run test:universe` with Chrome installed (set `CHROME_PATH` if needed).
