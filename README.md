<div align="center">
  <img src="assets/logo.png" width="94" height="94" alt="GuildReel logo">
  <h1>GuildReel</h1>
  <p><strong>Record a Discord bot interaction. Switch roles. Replay it as a test.</strong></p>
  <p>
    <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-b6a4ff?style=flat-square"></a>
    <img alt="Node 22 or later" src="https://img.shields.io/badge/Node.js-22%2B-71d7bf?style=flat-square">
    <img alt="No runtime dependencies" src="https://img.shields.io/badge/runtime_dependencies-0-ffb993?style=flat-square">
    <a href="https://discord.gg/wx2evxe9bg"><img alt="Join our Discord" src="https://img.shields.io/badge/Discord-Join_community-686be8?style=flat-square"></a>
  </p>
  <p><a href="https://h7jb.github.io/GuildReel/"><b>▶ Try GuildReel live</b></a> · <a href="https://github.com/h7jb/GuildReel/raw/refs/heads/main/docs/index.html"><b>Download Studio</b></a> · <a href="docs/handlers.md">Handler API</a> · <a href="README.ar.md">العربية</a> · <a href="https://discord.gg/wx2evxe9bg">Community</a></p>
</div>

Can another member close someone else's support ticket? Try it as **Mina**, **Leo** and **Sam**, then turn those clicks into a repeatable test. GuildReel runs locally with fictional users. The built-in scenarios need no bot token, login or test server.

![Mina opens a ticket, Leo is denied, Sam closes it, and five steps pass on replay](assets/replay.gif)

## Try it in a minute

[Launch Studio in your browser](https://h7jb.github.io/GuildReel/) and start with **Tickets**. To use it offline, download the [standalone HTML file](https://github.com/h7jb/GuildReel/raw/refs/heads/main/docs/index.html) and open it in a modern browser. If the browser shows source, save it as `index.html` first. The interface supports English and Arabic.

1. As **Mina**, click **Open ticket**. Enter a subject and submit.
2. Switch to **Leo** and click **Close ticket**. Look for the private denial in the observer view.
3. Switch to **Sam** and click the same button. The moderator can close the ticket.
4. Click **Replay**. All five responses should match, including the denial.
5. **Export** saves the steps and expected replies as a JSON reel. **Import** opens an existing reel and checks each response.

[Static preview](assets/studio.png) · [Download the source](https://github.com/h7jb/GuildReel/archive/refs/heads/main.zip)

## Run a test on your machine

With Git and Node.js 22 or later, run the following from a terminal. There is no install step.

```sh
git clone https://github.com/h7jb/GuildReel.git
cd GuildReel
node bin/guildreel.js examples/support.json examples/handler.mjs
```

The sample prints `5/5 matched`. Change the response in [examples/handler.mjs](examples/handler.mjs) and run it again to see the first mismatch. A difference returns exit code 1 for CI.

| Scenario | What to try | Fixture |
| --- | --- | --- |
| Support | Open a modal and check who may close a ticket | [Five steps](examples/support.json) |
| Moderation | Compare the same purge command as a member and a moderator | [Three steps](examples/moderation.json) |
| Onboarding | Join, verify membership and leave | [Three steps](examples/welcome.json) |

## Bring your own handler

Studio uses the bundled bot. The Node runner can load a trusted local handler that speaks the [supported interaction subset](docs/handlers.md). A command can look like this inside your handler.

```js
if (i.isChatInputCommand() && i.commandName === 'ticket') {
  return i.reply({
    content: 'Need a hand? Open a private ticket and tell the team what happened.',
    buttons: ['open']
  });
}
```

GuildReel models a small subset of discord.js-style callbacks. It does not host a Discord gateway, emulate every permission, load an entire bot project, or perform real moderation. Custom handler modules run with your local Node permissions. Use synthetic inputs and trusted code.

## Develop

- `npm test` runs the regression suite.
- `npm run demo` plays the sample support flow.
- `npm run build` generates the standalone page from `studio/` and `src/engine.js`.

Want another scenario? [Describe it](https://github.com/h7jb/GuildReel/issues/new?template=scenario.yml) or [join us on Discord](https://discord.gg/wx2evxe9bg). We welcome small test cases and translations.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Community guidelines](CODE_OF_CONDUCT.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)

An independent project by [h7jb](https://github.com/h7jb). GuildReel is not affiliated with or endorsed by Discord.
