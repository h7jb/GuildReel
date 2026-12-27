# Contributing to GuildReel

Start with an interaction you can describe in a few clicks. A small reproducible reel helps us verify a fix.

1. Fork the project, clone your fork and create a branch from `main`.
2. Use Node.js 22 or newer. No package installation is needed.
3. Edit the shared model in `src/engine.js` or the interface in `studio/`.
4. Add a failing regression test under `test/`. For a new interaction, check an allowed and a denied path.
5. Run `npm test`, `npm run build`, `npm run demo` and `git diff --check`. Open `docs/index.html` in a browser.
6. Submit your branch with the generated page and a short explanation. For UI changes, include desktop and mobile screenshots with fictional data.

## Good places to start

- Add a fixture that replays a stale confirmation button.
- Make the French or Spanish interface available alongside Arabic and English.
- Propose a self-assignable role scenario with a small example reel.

Keep the built-in simulations deterministic and offline. The checked-in HTML is generated. Edit the source rather than modifying the output directly. Keep user-provided text escaped, avoid external scripts, and never include real account data.

Contributions are accepted under the project's MIT license. Discuss changes to the reel schema before opening a large PR.

## Maintainer release process

Update the version in `package.json`, the Studio guide and the changelog. Run the tests and rebuild the page. The **Release Studio** workflow checks the source and publishes the HTML and a checksum when you push a matching version tag or manually start the workflow from main. Choose a new version for each release. Existing releases are never replaced.
