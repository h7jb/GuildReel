<div align="center">
  <img src="assets/logo.svg" width="76" height="76" alt="GuildReel">
  <h1>GuildReel</h1>
  <p><strong>Run your Discord bot in a virtual server on your computer.</strong></p>
  <p>
    <a href="https://github.com/h7jb/GuildReel/actions/workflows/ci.yml"><img src="https://github.com/h7jb/GuildReel/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
    <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-2997df"></a>
    <img alt="Node 22 or later" src="https://img.shields.io/badge/Node.js-22%2B-2c9266">
    <a href="https://discord.gg/wx2evxe9bg"><img alt="Join our Discord" src="https://img.shields.io/badge/Discord-Community-2878bb"></a>
  </p>
  <p><a href="https://h7jb.github.io/GuildReel/"><b>Try the demo</b></a> · <a href="https://github.com/h7jb/GuildReel/archive/refs/heads/main.zip"><b>Download the runner</b></a> · <a href="README.ar.md">العربية</a> · <a href="docs/compatibility.md">SDK support</a> · <a href="https://discord.gg/wx2evxe9bg">Community</a></p>
</div>

Can Leo see Mina’s private ticket? Start a bot, open a ticket, then switch members to find out. GuildReel runs your code in a local process and routes supported SDK requests to a simulated REST API and WebSocket Gateway. No Discord client, real server, or Discord token is needed.

[![GuildReel with a test server, member switcher and support ticket panel](assets/studio.png)](https://h7jb.github.io/GuildReel/)

## Quick start

**Windows** — Install [Node.js 24 LTS](https://nodejs.org/), [download the ZIP](https://github.com/h7jb/GuildReel/archive/refs/heads/main.zip), extract it, and open **Start-GuildReel.cmd**. The first run installs the runner dependency. Keep the terminal open while you test.

**From a terminal** — Use Node.js 22 or newer.

```sh
git clone https://github.com/h7jb/GuildReel.git
cd GuildReel
npm ci --ignore-scripts
npm start
```

1. Click **Run my bot → Browse**. Choose a trusted project folder with its dependencies already installed. You can also paste an absolute path.
2. If needed, enter a relative entry file such as `src/index.js` or `bot.py`. Open **Server settings** to change the name, member count, bot name and IDs.
3. Confirm the project is trusted and click **Start bot**. Wait for **Online** and check your bot’s startup log in **Console**.
4. Send one of your bot’s commands. Click a member on the right and choose **Act as** to test another user. Change code in your editor and click **Restart** to reload it.

> [!IMPORTANT]
> Run a trusted test copy with production tokens, secrets and private data removed. Bot code has your local file permissions. Connection guards are best effort. Never share the local session URL. Read the [security notes](SECURITY.md).

## Try a real sample

Run these commands from the GuildReel directory. Keep the SDK installed inside the sample’s folder.

| Sample | Install | Select under **Run my bot** |
| --- | --- | --- |
| [discord.js](samples/discordjs/index.js) | `npm ci --prefix samples/discordjs --ignore-scripts` | `samples/discordjs` |
| [discord.py](samples/discordpy/bot.py) | [Create a virtual environment](docs/compatibility.md#python-setup) | `samples/discordpy` |

With the JavaScript sample, try `!ping`, `!create`, `!role` and `/form`. Run `/ticket`, press **Open ticket**, and visit **#ticket-mina**. Switch to Leo to check the channel is hidden. As Sam, send `!ban @Leo`. Open **Moderation** to undo the ban and bring Leo back.

## Which version should I use?

| Mode | What you can do |
| --- | --- |
| [Browser demo](https://h7jb.github.io/GuildReel/) | Test the included ticket bot, try `/ping` and `/ban @Leo`, create channels and switch members. Project execution requires the local runner. |
| [Local runner](#quick-start) | Launch one trusted project in a virtual guild with 1–1,000 simulated people plus the bot. Test messages, commands, roles, channel changes, moderation, buttons, basic forms and private responses. |
| [Reels](https://h7jb.github.io/GuildReel/reels.html) | Record and replay the three built-in scenarios, export JSON and compare a compatible [handler](docs/handlers.md) in CI. |

<details>
<summary>Watch a ticket change hands in the demo</summary>

![Mina opens a private ticket, Leo loses access and Sam answers and closes it](assets/replay.gif)

</details>

## Compatibility

| Library | Version exercised | Verified with the included samples |
| --- | --- | --- |
| discord.js | 14.29.0 | Gateway, messages, channel creation, ban, private ticket and close, deferred reply, role assignment, modal |
| discord.py | 2.7.1 | Gateway, messages, channel creation, ban, slash command, ticket button and channel visibility |
| Pycord · Nextcord · Disnake | 2.8.1 · 3.2.0 · 2.12.2 | Gateway, messages, channel creation and ban |

Support is partial. Voice state changes are simulated without audio. File uploads, external services, complete permission and intent checks, multiple guilds, all SDKs and full Discord API coverage are outside this release. See [configuration and known limits](docs/compatibility.md) before using a production-sized project.

## Development

```sh
npm test
npm run build
npm run demo
```

With both main sample environments installed, `npm run test:bots` launches their actual SDK clients, sends events and checks server state. For a small regression test, run `node bin/guildreel.js examples/support.json examples/handler.mjs` and look for `5/5 matched`.

[Contributing](CONTRIBUTING.md) · [Report a mismatch](https://github.com/h7jb/GuildReel/issues/new?template=bug.yml) · [Security](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)

An independent project by [h7jb](https://github.com/h7jb). GuildReel is not affiliated with or endorsed by Discord.
