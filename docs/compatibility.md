# Local runner

[Home](../README.md) · [Arabic setup](../README.ar.md) · [Report a mismatch](https://github.com/h7jb/GuildReel/issues/new?template=bug.yml)

The local app starts one process in the selected project directory. It supplies mock identifiers and a dummy token, then adapts supported SDK calls to a loopback HTTP and WebSocket server. Save a test copy of your code and remove real secrets first. A project that loads credentials from a config file may still require a dummy value there. The runner never needs a real token.

## Choosing an entry file

- Install your bot’s own SDK in its project. The local runner uses the same Node executable as GuildReel (18.18 minimum). Check your dependencies' required Node version separately. The runner reads simple node, tsx, ts-node and nodemon entry paths from the start script, then main, then conventional names in the project root, src, dist and build. It executes the file directly with Node. Package scripts and custom loaders are not executed.
- Use `.js`, `.cjs`, `.mjs` or erasable TypeScript (`.ts`, `.mts`, `.cts`, Node 22.6+ with native type stripping). Build projects using decorators, path aliases, enums or custom loaders first and select their generated JavaScript.
- Python discovery includes `bot.py`, `main.py`, `app.py`, `run.py` and `src/bot.py`. It prefers `.venv` then `venv` in that folder, then the system interpreter. Use one SDK per environment.
- A relative path entered in **Entry file** overrides discovery. Entry files must resolve within the project folder. If the native folder dialog is unavailable, paste the absolute path instead.

## JavaScript compatibility

The runner configures the installed REST and Gateway clients without forcing a dependency upgrade. The [test matrix](../README.md#compatibility) distinguishes full sample flows from login and message checks. Legacy API v6/v7 responses expose the low 31 permission bits as numbers. Modern responses keep all permission bits as strings. Success in the simulator does not establish whether an old library works with Discord's live service.

For a standalone compatibility check, install a single supported SDK in an isolated test directory with its own package.json, copy [transport-bot.cjs](../integration/transport-bot.cjs) there and run `node integration/transport.mjs /absolute/test/directory`. The check uses a dummy token and fails if the bot cannot reply. Set `PROBE_ENTRY=transport-esm.mjs` with [the ES module fixture](../integration/transport-esm.mjs) and discord.js 14.29.0 to also exercise a separately imported REST client.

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
| Messages | Text, mentions, rich embeds with inline fields and local images, replies, pins, reactions, edits, bot DMs and local attachments | Recent 500 messages per server. Files are held in memory with an 8 MiB file limit and approximately 8 MiB per request, up to 100 files or 32 MiB in total. Older files expire. Remote media is linked. Markdown support is partial. |
| Interactions | Command registration, positional options, buttons, single and multiple selection, text fields, deferred and ephemeral responses | Some option types, autocomplete, context menus and newer component layouts are incomplete |
| Guild | Channels, categories, permissions, roles and hierarchy, timeouts, bans, kicks, profiles, status and basic audit log | Simplified permissions. The local bot has admin privileges. Operator tools can change the server regardless of the acting member. Forum and stage channels use basic text and voice behavior. |
| Process | Start, stop, restart, console, project selection | One trusted process, no cloud hosting or automatic dependency installation for the selected project |

GuildReel injects `DISCORD_TOKEN`, `BOT_TOKEN`, `DISCORD_BOT_TOKEN` and `TOKEN` with a fake value. It sets `GUILD_ID`, `DISCORD_GUILD_ID`, `CLIENT_ID`, `DISCORD_CLIENT_ID` and `CHANNEL_ID`. Use **Server settings**, the channel details icon and member cards to find simulated IDs. Replace hard-coded production IDs in your test copy. Register slash commands at startup to populate suggestions and parse arguments by name. Use `/warn @Leo 3` for a registered user option followed by an integer option.

The desktop simulator supports one-to-one and group chats between virtual members. Bot REST and Gateway traffic excludes these conversations. Inbox counters, notification overrides, saved messages and drafts are browser-only and reset when the page reloads or a new session starts. There is no push service.

The runner keeps live state in memory. Restart reloads your code and retains current members, profiles, bans, roles, audit entries and channels. It clears messages, attachments, DMs, interaction sessions and console output. Changing IDs or the number of members creates a fresh layout. The plus button on the server rail starts a new virtual guild. Exit with Ctrl+C in the terminal. Appearance preferences use browser storage for the current origin and may reset on a different port.

The interface follows Discord’s [appearance options](https://support.discord.com/hc/en-us/articles/207260127-How-to-Change-Discord-Color-Themes-and-Customize-Appearance-Settings), [member role controls](https://support.discord.com/hc/en-us/articles/15946797617431-Members-Page) and [role hierarchy](https://support.discord.com/hc/en-us/articles/214836687-Discord-Roles-and-Permissions). The four base palettes use [published background values](https://slack.green/en/blog/discord-grey-hex-codes). Icons, avatars and simulator controls are local to GuildReel.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Run my bot shows setup instructions | Open the private URL from `npm start`. A hosted or standalone HTML page only runs the demo. |
| Process exited | Inspect the console and verify the entry file and installed SDK. Use a trusted test copy with mock configuration. |
| Bot is online but silent | Check the prefix, ready handler, member permissions and IDs. Some bots ignore the owner, other bots or unconfigured channels. |
| External connections disabled | Replace remote databases, HTTP services and other integrations with test doubles. |
| Unsupported route in console | Reduce it to a minimal command and open an issue with the SDK version and scrubbed logs. |

The adapters depend on SDK internals. A version or feature beyond the tested examples may need changes. Simulated permission results are insufficient for production authorization decisions.
