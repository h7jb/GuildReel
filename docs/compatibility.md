# Local runner

[Home](../README.md) · [Arabic setup](../README.ar.md) · [Report a mismatch](https://github.com/h7jb/GuildReel/issues/new?template=bug.yml)

The local app starts one process in the selected project directory. It supplies mock identifiers and a dummy token, then adapts supported SDK calls to a loopback HTTP and WebSocket server. Save a test copy of your code and remove real secrets first. A project that loads credentials from a config file may still require a dummy value there. The runner never needs a real token.

## Choosing an entry file

- JavaScript projects need discord.js 14 installed locally. The runner checks a simple `node file.js` start script, `package.json` main and common names such as `index.js`, `index.cjs`, `index.mjs` and `src/index.js`. It launches the file directly. It does not run arbitrary package scripts.
- A simple TypeScript example with erasable syntax was tested on Node 24. Select a `.ts`, `.mts` or `.cts` file if your Node version accepts `--experimental-strip-types`. For decorators, path aliases, enums or custom loaders, build first and select the resulting JavaScript.
- Python discovery includes `bot.py`, `main.py`, `app.py`, `run.py` and `src/bot.py`. It prefers `.venv` then `venv` in that folder, then the system interpreter. Use one SDK per environment.
- A relative path entered in **Entry file** overrides discovery. Entry files must resolve within the project folder. If the native folder dialog is unavailable, paste the absolute path instead.

## Python setup

Use Python 3.12 for the tested examples. From the repository root on Windows, run the following commands in PowerShell.

```powershell
py -3.12 -m venv samples/discordpy/.venv
.\samples\discordpy\.venv\Scripts\python.exe -m pip install -r samples/discordpy/requirements.txt
```

On macOS and Linux, use the following commands.

```sh
python3.12 -m venv samples/discordpy/.venv
samples/discordpy/.venv/bin/python -m pip install -r samples/discordpy/requirements.txt
```

Select `samples/discordpy` and send `!ping`, `!create` or `/ticket`. To test the smaller [alternative SDK sample](../samples/python-variants/bot.py), create its own environment in `samples/python-variants/.venv`. Install one of `py-cord==2.8.1`, `nextcord==3.2.0` or `disnake==2.12.2`. Select `samples/python-variants`. Its commands are `!ping`, `!create` and `!ban @Leo` as Sam.

## Coverage

| Area | Implemented | Limits |
| --- | --- | --- |
| Gateway | Identify, ready, heartbeat, member chunks, guild events, voice state events | One virtual guild. No voice audio, real session resume, sharding or complete intent filtering |
| Messages | Text, mentions, basic embeds, reply references, edit, delete, reactions, basic bot-initiated DMs | Recent 500 messages per server, no uploads, external images or full Markdown |
| Interactions | Command registration, positional options, buttons, single-choice selects, text fields, deferred and ephemeral responses | Some option types, autocomplete, multi-select, context menus and newer component layouts are incomplete |
| Guild | Text, voice and category creation, roles, bans, kicks, member join, nickname and channel overwrites | Simplified permissions. The local bot has admin privileges. Operator tools can change the server regardless of the acting member. |
| Process | Start, stop, restart, console, project selection | One trusted process, no cloud hosting or automatic dependency installation for the selected project |

GuildReel injects `DISCORD_TOKEN`, `BOT_TOKEN`, `DISCORD_BOT_TOKEN` and `TOKEN` with a fake value. It sets `GUILD_ID`, `DISCORD_GUILD_ID`, `CLIENT_ID`, `DISCORD_CLIENT_ID` and `CHANNEL_ID`. Use **Server settings**, the channel details icon and member cards to find simulated IDs. Replace hard-coded production IDs in your test copy. Register slash commands at startup to populate suggestions and parse arguments by name. Use `/warn @Leo 3` for a registered user option followed by an integer option.

The runner keeps live state in memory. Restart reloads your code and retains the current members, bans, roles and channels. It clears messages, DMs, interaction sessions and console output. Changing IDs or the number of members creates a fresh layout. The plus button on the server rail starts a new virtual guild. Exit with Ctrl+C in the terminal.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Run my bot shows setup instructions | Open the private URL from `npm start`. A hosted or standalone HTML page only runs the demo. |
| Process exited | Inspect the console and verify the entry file and installed SDK. Use a trusted test copy with mock configuration. |
| Bot is online but silent | Check the prefix, ready handler, member permissions and IDs. Some bots ignore the owner, other bots or unconfigured channels. |
| External connections disabled | Replace remote databases, HTTP services and other integrations with test doubles. |
| Unsupported route in console | Reduce it to a minimal command and open an issue with the SDK version and scrubbed logs. |

The adapters depend on SDK internals. A version or feature beyond the tested examples may need changes. Simulated permission results are insufficient for production authorization decisions.
