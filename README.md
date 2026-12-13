# DevToolkit

A small collection of useful developer utilities that run entirely in your browser.

**Live demo:** Add your GitHub Pages URL here after deployment.

## Tools

- **JSON formatter** — validate, pretty-print, and minify JSON.
- **Text converter** — convert letter case and count words/characters.
- **Base64 converter** — encode and decode UTF-8 text.
- **Password generator** — generate random passwords with selectable character sets.
- **Markdown preview** — preview common Markdown formatting.
- **Color picker** — choose a color and copy its HEX value.

## Run locally

No build step or dependencies are required.

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

For a local development server, you can also run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Privacy

All tools run client-side. Text entered into the tools is not sent to a DevToolkit server. The app uses the browser Clipboard API only when you click a copy button. Google Fonts is loaded from an external provider for typography; remove the `@import` line in `styles.css` if you want the page to make no external font request.

## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a branch: `git checkout -b feature/your-feature`.
3. Make your changes and test in a browser.
4. Commit your work and open a pull request.

Please include a clear description of the change and screenshots for visual updates.

## Roadmap

- [ ] Add unit tests for utility functions
- [ ] Add more date/time and URL tools
- [ ] Improve keyboard accessibility
- [ ] Add automated accessibility checks

## License

MIT. See [LICENSE](LICENSE).
