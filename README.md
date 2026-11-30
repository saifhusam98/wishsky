# أمنيتي · Wishsky ✨

**A little universe for wishes, in your language.** Give your hopes a celestial form, explore galaxies, and leave a promise on a starlit Love Bridge.

[**Open أمنيتي →**](https://saifhusam98.github.io/wishsky/)

> أمنيتي (Amaniyati, “my wish”) is private by default. No account, tracking, or backend: wishes and locks stay in your browser unless you choose to share a link.

## A sky for everyone

Wishsky is the repository and English brand; **أمنيتي** is its Arabic name. The interface starts with ten language packs—English, Arabic, Spanish, French, German, Portuguese, Simplified Chinese, Hindi, Turkish, and Japanese—with automatic browser-language selection, right-to-left support, and English fallback. Add more languages through reviewed contributions by submitting a locale pack and updating `locales/manifest.json`.

## Features

- 🌌 **Wish sky and 3D universe** — turn wishes into stars, moons, suns, planets, ringed planets, or ice planets. Explore three galaxies in Three.js, orbit and zoom with touch or mouse, and select wishes in the scene or list.
- 🔒 **Love Bridge** — explore a spacious starlit bridge, place colorful locks, and select them to revisit your promises.
- 🌈 **Personal sky** — choose Midnight, Aurora, or Rose; search wishes; get a writing prompt.
- 🌍 **Ten starting languages** — switch languages from the app; community members can propose more.
- 🔗 **Share by choice** — a share link carries an encoded copy of all current wishes and locks.
- 💾 **Private by default** — saved locally; nothing is sent to a server.
- 🖼️ **Keep a little piece** — download the star map as a PNG.
- 📱 **Accessible and lightweight** — responsive, keyboard-friendly wish lists and controls, and reduced-motion support. If WebGL is unavailable, the sky and wish lists remain usable.

## Try it

Visit [أمنيتي](https://saifhusam98.github.io/wishsky/), choose a language, and add a wish or a lock. Choose a wish's shape and galaxy before adding it. Open **Universe** to explore that galaxy; drag to orbit, use the wheel or pinch to zoom, and select a wish to focus on it. Select a lock on the bridge or in the list to read its promise.

## Run locally

The app includes a pinned, locally hosted copy of Three.js; no build step, external CDN, or API key is needed. Serve this folder with a static file server (opening `index.html` directly does not load modules and locale files reliably):

```bash
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

For development, run `npm ci` to install the pinned packages. `npm run check:locales` validates translations; `npm run test:universe` runs browser tests with Google Chrome at `/usr/bin/google-chrome`, or set `CHROME_PATH` to its executable. Run `npm run vendor:three` after updating Three.js to refresh the locally served files and license.

## Privacy, sharing, and the Love Bridge

Wishes and locks are stored in `localStorage` on your device. They are never uploaded. A share link contains an encoded copy in its URL; anyone with that link can read the included content, so only share what feels right. The current Love Bridge is a **personal, shareable illustration**, not a global public wall. A worldwide community bridge needs a consent-based backend, moderation, abuse reporting, and deletion controls before it can safely launch.

## Community translations

Anyone can propose a locale change in `locales/` through a pull request. A read-only GitHub Actions check uses the target branch's trusted validator to validate JSON, manifest entries, key parity, unsafe markup, text length, and a small multilingual profanity prefilter. That filter is not exhaustive and cannot verify meaning: a fluent speaker must review changes before merge. See [CONTRIBUTING.md](CONTRIBUTING.md); repository maintainers should require code-owner approval on `main`.

## Ethical ways to support the project

The current app has no payments. If the community grows, sustainable options include voluntary GitHub Sponsors donations, optional premium visual themes, and printable keepsake cards. Core wishes should remain free; private wishes should never be sold, used for ad targeting, or exposed on a public feed without explicit consent.

## Publish on GitHub Pages

1. As the repository owner, open **Settings → Pages** and set the source to **GitHub Actions**. This one-time setup is required; the workflow token cannot create a Pages site.
2. Push a change to the `main` branch, or run **Deploy Wishsky to GitHub Pages** from the Actions tab.
3. Visit `https://YOUR-USERNAME.github.io/wishsky/`.

## Built with

HTML, CSS, JavaScript, and [Three.js](https://threejs.org/) (MIT license; see `vendor/three/LICENSE`).

## Contributing

Ideas, bug reports, translations, and thoughtful pull requests are welcome. Keep the experience lightweight, private by default, and kind. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).
