# Testing a handler

Use Node.js 22+. Start by duplicating [examples/handler.mjs](../examples/handler.mjs) in the same directory. Export one async function that accepts an interaction. Keep production startup and login outside that module.

```sh
node bin/guildreel.js examples/support.json examples/handler.mjs
```

Change the reply text in your copy and rerun the command with the copy's path. Step 1 will fail and display the expected and actual response. Exit code 1 signals a difference or input error. Exit code 0 means every step matched. Re-export intentional changes from Studio or edit the fixture deliberately. Review differences before accepting a new baseline.

## Supported surface

| Field or method | Behavior |
| --- | --- |
| `user.id`, `user.username`, `role` | The selected synthetic actor |
| `id`, `channelId`, `guildId` | Local identifiers, not Discord snowflakes |
| `event` | `interactionCreate`, `guildMemberAdd` or `guildMemberRemove` |
| `isChatInputCommand()`, `commandName` | `ticket` or `purge` |
| `isButton()`, `customId` | `open`, `close`, `confirm`, `cancel`, `verify` |
| `isModalSubmit()`, `fields.getTextInputValue('subject')` | Ticket subject on `submit` |
| `options.getInteger('amount')` | Purge amount from 1 to 100 |
| `memberPermissions.has('ManageMessages')` | True for Sam only |
| `reply(text)` or `reply({content, ephemeral, buttons})` | One reply per step. Buttons are an array of action names |
| `showModal({content})` | One simulated prompt for a ticket subject |

The mock borrows method names from discord.js. The permission string, button arrays, modal shape and join/leave envelope are simplified. Adapt handlers that depend on Discord builders, gateway events, client caches, REST calls or deferred replies. Stub external calls in your own code.

## Record directly in Node

```js
import { createSession, replay } from './src/engine.js';
const session = createSession('moderation');
await session.send('purge', 0, '10');
await session.send('purge', 2, '10');
await session.send('confirm', 2);
const reel = session.snapshot();
console.log(await replay(reel));
```

You can pass a handler as the second argument to either function. Use a fresh instance for each replay if the handler stores state. Each action runs sequentially. Reels record text, response type, ephemeral flag and button order. They do not compare external side effects. The observer can click historical buttons to simulate stale interactions.

Version 1 accepts up to 100 events per reel, 120 characters per input and 256 KiB per imported JSON file. The browser replays imports against the built-in handler. Adding new steps starts a baseline from the current run. Save the original file before extending it.
