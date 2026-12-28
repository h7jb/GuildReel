# Contributing to GuildReel

Start with a small reproducible bot behavior. State which SDK and version produced it. Use fictional names and IDs. Remove tokens, local session URLs and personal data from logs.

1. Fork, branch from `main` and install Node 22+ and the dependencies with `npm ci --ignore-scripts`.
2. Add a regression test to `test/`. Check allowed and denied paths for permission changes.
3. Edit the source files below. Generate both browser pages with `npm run build`.
4. Run `npm test`, `npm run demo` and `git diff --check`. For SDK changes, install the sample dependencies in the [setup guide](docs/compatibility.md) and run `npm run test:bots`.
5. Include the generated pages in the PR. For UI work, check narrow and desktop layouts, both languages, and keyboard operation.

| Path | Responsibility |
| --- | --- |
| `src/guild.js` | Shared guild state, permissions, messages, interactions and demo |
| `src/inbox.js` | Per-member message visibility, notification levels and read state |
| `runtime/protocol.js` | Gateway events and REST routes |
| `runtime/server.js` | Local process lifecycle, picker, session and HTTP controls |
| `runtime/*adapter*` | SDK-specific startup and transport |
| `web/` | Virtual server page |
| `src/engine.js` and `studio/` | Deterministic Reels scenarios and browser recorder |
| `samples/` and `integration/` | Executable SDK projects and integration checks |

Keep the public playground independent of a backend. Escape dynamic content and keep network-capable features in the trusted local process. Discuss large changes or reel schema revisions before starting a PR. Contributions are accepted under the MIT license.

## Maintainer tasks

Update the version in the package manifest, lockfile and `CITATION.cff`. Update the release date and changelog. Run all checks. The release workflow packages the checked source, offline demo and checksums on a version change to `package.json` on main, a matching tag or a manual run. It skips existing releases. The optional `scripts/setup-github.ps1` script updates the upstream description, homepage and topics using an authenticated maintainer session in GitHub CLI.

### Owner fallback

If the automated release did not run, install [GitHub CLI](https://cli.github.com/) and run `node scripts/publish-github.mjs v0.3.0` from the extracted project. Replace the tag with the version on main for a future release. The CLI opens GitHub sign-in on your device if needed. Use the upstream owner account.

The command verifies access, checks the version on main, and downloads the ZIP and offline page from that public commit. It publishes the two assets and checksums, then updates the description, homepage and topics. Existing releases and drafts are skipped. A conflicting tag stops publication. Use `--metadata-only` in place of the tag to skip release creation.
