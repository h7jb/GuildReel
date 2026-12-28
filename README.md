<div align="center">
  <a href="https://h7jb.github.io/GuildReel/"><img src="assets/cover.svg" width="100%" alt="GuildReel · Test Discord bots locally. Only Mina and moderator Sam can see Mina’s ticket."></a>
  <p>
    <a href="https://h7jb.github.io/GuildReel/"><strong>Open the demo</strong></a> &nbsp; · &nbsp;
    <a href="https://github.com/h7jb/GuildReel/releases/latest"><strong>Download</strong></a> &nbsp; · &nbsp;
    <a href="docs/compatibility.md">SDK guide</a> &nbsp; · &nbsp;
    <a href="https://discord.gg/m7MMCe62QM">Community</a> &nbsp; · &nbsp;
    <a href="README.ar.md" lang="ar">العربية</a>
  </p>
  <p>
    <a href="https://github.com/h7jb/GuildReel/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/h7jb/GuildReel?label=release&amp;color=2685ee"></a>
    <a href="#quick-start"><img alt="Node.js 18.18 or later" src="https://img.shields.io/badge/Node.js-18.18%2B-247858"></a>
    <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-56728c"></a>
    <a href="https://discord.gg/m7MMCe62QM"><img alt="Join the GuildReel server" src="https://img.shields.io/badge/Discord-Join%20GuildReel-4365aa"></a>
  </p>
</div>

# GuildReel

Run a JavaScript or Python Discord bot against a **local virtual server**. Switch members and check who can see a private channel. GuildReel supplies a test token and simulates supported REST requests and Gateway events on your computer.

| I want to… | Start here |
| --- | --- |
| Try a bot without installing anything | [Browser demo](https://h7jb.github.io/GuildReel/) with a built-in ticket bot |
| Run my own bot | [Local runner](#quick-start) with your installed SDK |
| Catch a regression in CI | [Reels](#replay-a-test-in-ci) with JSON fixtures and a compatible handler |

## Try a private ticket

1. Open the [demo](https://h7jb.github.io/GuildReel/) as **Mina**. Choose **Support Center** and click **Open ticket**.
2. Follow the link to `#ticket-mina`. Click your account at the bottom of the sidebar and switch to **Leo**. The channel should disappear.
3. Switch to **Sam**, the moderator. Open the ticket, close it and check `#ticket-logs`.

<details>
<summary>Watch the recorded ticket scenario in Reels</summary>

[![Mina opens a ticket, Leo is denied access and Sam closes it](assets/replay.gif)](https://h7jb.github.io/GuildReel/reels.html)

</details>

## Quick start

**Windows** — Install [Node.js 24](https://nodejs.org/), [download the ZIP](https://github.com/h7jb/GuildReel/releases/latest/download/GuildReel.zip), extract it, and open **Start-GuildReel.cmd**. The first run installs the runner dependency. Keep the terminal open while you test.

**From a terminal** — The runner needs Node.js 18.18 or newer. Use an active LTS release that satisfies your bot's dependencies.

```sh
git clone https://github.com/h7jb/GuildReel.git
cd GuildReel
npm ci --ignore-scripts
npm start
```

### Run your bot

1. Click **Run my bot → Browse**. Choose a trusted project folder with its dependencies already installed. You can also paste an absolute path.
2. If needed, enter a relative entry file such as `src/index.js` or `bot.py`. Open **Server settings** to change the name, member count, bot name and IDs.
3. Confirm the project is trusted and click **Start bot**. Wait for **Online** and check your bot’s startup log in **Console**.
4. Send one of your bot’s commands. Click a member on the right and choose **Act as** to test another user. Change code in your editor and click **Restart** to reload it.

> [!IMPORTANT]
> Run a trusted test copy with production tokens, secrets and private data removed. Bot code has your local file permissions. Connection guards are best effort. Never share the local session URL. Read the [security notes](SECURITY.md).

### Run a sample bot

Run these commands from the GuildReel directory. Keep the SDK installed inside the sample’s folder.

| Sample | Install | Select under **Run my bot** |
| --- | --- | --- |
| [discord.js](samples/discordjs/index.js) | `npm ci --prefix samples/discordjs --ignore-scripts` | `samples/discordjs` |
| [discord.py](samples/discordpy/bot.py) | [Create a virtual environment](docs/compatibility.md#python-setup) | `samples/discordpy` |

With the JavaScript sample, try `!ping`, `!create`, `!role` and `/form`. Run `/ticket`, press **Open ticket**, and visit **#ticket-mina**. Switch to Leo to check the channel is hidden. As Sam, send `!ban @Leo`. Open **Moderation** to undo the ban and bring Leo back.

## What you can test

| Area | Try this |
| --- | --- |
| Permissions | Assign the **Support Team** role from a member's profile in the demo and check access to a private ticket and its log. |
| Interactions | Exercise slash commands, buttons, select menus, modals, deferred replies and private responses. |
| Messages | Reply, react, pin, edit and search. Use **+ → Create Embed** for a preview with fields and local images. |
| Direct messages | Switch between virtual members to test individual and group chats. Select the app alone to test bot DMs. |
| Notifications | Test timed mutes and overrides per server, category or channel. Open **Inbox** for mentions, unread messages and bookmarks. |
| Appearance | Switch between English and Arabic. Adjust font size, density and theme, or create a three-color gradient. |

GuildReel simulates one server with up to 1,000 virtual members plus the bot. One operator can switch to any member. Member-only conversations stay outside the bot's simulated API. Use fictional data throughout.

## Compatibility

| Library | Version exercised | Verified with the included samples |
| --- | --- | --- |
| discord.js | 14.29.0 | Gateway, messages, channel creation, ban, private ticket and close, deferred reply, role assignment, file, modal |
| discord.js | 11.6.4, 12.5.3, 13.17.1, 14.11.0, 15.0.0-dev.1798070534-0dd570ad2 | Login, ready event, receive a guild message and send a reply |
| Eris, Oceanic.js | 0.17.2, 1.16.0 | Login, ready event, receive a guild message and send a reply |
| discord.py | 2.7.1 | Gateway, messages, channel creation, ban, slash command, ticket button and channel visibility |
| Pycord · Nextcord · Disnake | 2.8.1 · 3.2.0 · 2.12.2 | Gateway, messages, channel creation and ban |

Support is partial. Voice state changes are simulated without audio. External services, complete permission and intent checks, multiple guilds and full Discord API coverage are outside this release. See [configuration and known limits](docs/compatibility.md) before using a production-sized project.

## Replay a test in CI

[Reels](https://h7jb.github.io/GuildReel/reels.html) records scripted support, moderation and welcome scenarios. Export a fixture, then compare its expected responses with a [handler](docs/handlers.md).

```sh
node bin/guildreel.js examples/support.json examples/handler.mjs
```

The included fixture reports `5/5 matched`. A mismatch exits with code `1`. Reels runs separately from the local bot process.

## Contribute

Run `npm run build` after editing the web sources, then `npm test`. With both main sample environments installed, `npm run test:bots` checks the SDK clients against the local server.

[Contribution guide](CONTRIBUTING.md) · [Report a bug](https://github.com/h7jb/GuildReel/issues/new?template=bug.yml) · [Suggest a scenario](https://github.com/h7jb/GuildReel/issues/new?template=scenario.yml) · [Code of conduct](CODE_OF_CONDUCT.md) · [Changelog](CHANGELOG.md)

## Project and license

Created by [h7jb](https://github.com/h7jb) and maintained at [h7jb/GuildReel](https://github.com/h7jb/GuildReel). See the [first public implementation](https://github.com/h7jb/GuildReel/commit/853d792fec3914c9d651045a6dfe0c4e1e4cc00a), [citation metadata](CITATION.cff) and [release history](https://github.com/h7jb/GuildReel/releases). Join the [GuildReel community](https://discord.gg/m7MMCe62QM) for help.

© 2026 h7jb and GuildReel contributors. Distributed under the [MIT license](LICENSE). GuildReel is an independent project. Discord has no affiliation with it and has not endorsed it.
