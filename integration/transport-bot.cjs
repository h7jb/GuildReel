// One public-API smoke test for each JS client family.
const config = require('./package.json').dependencies;
const token = process.env.DISCORD_TOKEN;
const ready = () => console.log('Client ready');
const intents = 1 | 512 | 32768;
if (config['discord.js']) {
  const sdk = require('discord.js');
  const client = new sdk.Client({ intents });
  client.once(sdk.Events?.ClientReady || 'ready', ready);
  client.on(parseInt(sdk.version) < 13 ? 'message' : 'messageCreate', async (m) => {
    if (m.content === '!ping') await m.channel.send('pong');
  });
  client.login(token);
} else if (config.eris) {
  const Eris = require('eris');
  const client = new Eris.Client('Bot ' + token, { intents });
  client.once('ready', ready);
  client.on('messageCreate', async (m) => {
    if (m.content === '!ping') await client.createMessage(m.channel.id, 'pong');
  });
  client.connect();
} else {
  const { Client } = require('oceanic.js');
  const client = new Client({ auth: 'Bot ' + token, gateway: { intents } });
  client.once('ready', ready);
  client.on('messageCreate', async (m) => {
    if (m.content === '!ping')
      await client.rest.channels.createMessage(m.channelID, { content: 'pong' });
  });
  client.connect();
}
