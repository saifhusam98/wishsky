# Wishsky ✨

**A tiny, beautiful sky for your wishes.** Write down what you hope for, watch each wish become a glowing star, and share your constellation with someone you love.

[**Open Wishsky →**](https://saifhusam98.github.io/wishsky/)

> A calm little corner of the internet. No account, no tracking, no backend — your wishes stay in your browser unless you choose to share them.

## Why Wishsky?

Most to-do lists ask what you need to do. Wishsky gives you a place for what you hope will happen. Add a wish, choose its color, and let it find a place in your sky. Come back later and see how your constellation has grown.

## Features

- 🌌 **A living canvas** — every wish becomes a softly glowing, clickable star.
- 🎨 **Make it yours** — choose a color for every wish.
- 🌈 **Set the mood** — switch between Midnight, Aurora, and Rose skies.
- ✨ **Find your words** — get a gentle writing prompt when you need inspiration.
- 🪄 **Shape your constellation** — drag stars around or rearrange the whole sky.
- 🔎 **Find a wish** — search your constellation as it grows.
- 💾 **Private by default** — wishes are saved locally in your browser; nothing is sent to a server.
- 🔗 **Share your sky** — create a link that carries your constellation with it.
- 🖼️ **Keep a little piece** — download your star map as a PNG.
- 📱 **Works everywhere** — responsive, keyboard-friendly, and built with zero dependencies.

## Try it

Visit [Wishsky](https://saifhusam98.github.io/wishsky/), write a wish, and press **Add to my sky**. Click any star to revisit its wish. Use **Share my sky** to send the constellation to a friend.

## Run locally

No build step, package manager, or API key needed. Open `index.html` in a browser, or serve this folder with any static file server:

```bash
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## Privacy & sharing

Your wishes are stored in `localStorage` on your device. They are never uploaded. A share link contains an encoded copy of the wishes in its URL, so only share it with people you trust. You can remove individual wishes or clear the sky at any time.

## Publish your own Wishsky

1. Fork this repository.
2. As the repository owner, open **Settings → Pages** and set the source to **GitHub Actions**. This one-time setup is required before the workflow can deploy; GitHub's automatic token cannot create the Pages site itself.
3. Push a change to the `main` branch, or run **Deploy Wishsky to GitHub Pages** from the Actions tab.
4. Visit `https://YOUR-USERNAME.github.io/wishsky/`.

## Built with

Just HTML, CSS, and vanilla JavaScript — because a small, hopeful idea should be easy to remix.

## Contributing

Ideas, bug reports, translations, and thoughtful pull requests are welcome. Keep the experience lightweight, private by default, and kind.

## License

MIT. See [LICENSE](LICENSE).
