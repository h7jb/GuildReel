import { Client, Events } from 'discord.js';
import { REST } from '@discordjs/rest';

const rest = new REST().setToken(process.env.DISCORD_TOKEN);
const app = await rest.get('/users/@me');
if (app.id !== process.env.CLIENT_ID) throw Error('Unexpected bot user');

const bot = new Client({ intents: 1 | 512 | 32768 });
bot.once(Events.ClientReady, () => console.log('Client ready'));
bot.on(Events.MessageCreate, async (message) => {
  if (message.content === '!ping') await message.channel.send('pong');
});
await bot.login();
