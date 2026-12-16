# Contributing to Accreta

Thanks for wanting to help.

## Reporting a bug

Open an issue and include:

- your Windows version (for example *Windows 11*),
- the Accreta version (Settings → About),
- what you did, what you expected and what happened instead,
- a screenshot if it's about how something looks.

Please don't attach your `usage.json`; it's your personal history.

## Suggesting a feature

Open an issue describing the problem it solves. Ideas that keep Accreta calm, private and offline fit best.

## Changing the code

1. Fork the repository and create a branch.
2. The screen lives in `ui/index.html`. Open it straight in a browser to work on it with sample data.
3. Run `node tools/sync-ui.js` to copy your changes into the Windows app, then test it (see "Build it yourself" in the README).
4. Open a pull request explaining what changed and why. Screenshots help for visual changes.

By contributing you agree that your work is released under the project's [MIT license](LICENSE).
