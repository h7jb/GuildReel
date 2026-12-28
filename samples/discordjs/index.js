const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  Events
} = require('discord.js');
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildModeration
  ]
});
client.once(Events.ClientReady, async (bot) => {
  await bot.application.commands.set(
    ['ticket', 'ping', 'form'].map((name) => ({ name, description: 'Test ' + name }))
  );
  console.log('Ready: ' + bot.user.username);
});
client.on(Events.GuildMemberAdd, (m) =>
  m.guild.channels.cache.find((c) => c.name === 'general')?.send('Welcome ' + m.user.username)
);
client.on(Events.MessageCreate, async (m) => {
  if (m.author.bot || !m.guild) return;
  if (m.content === '!ping') await m.reply('Pong from discord.js');
  if (m.content === '!file')
    await m.channel.send({
      files: [{ attachment: Buffer.from('GuildReel attachment'), name: 'demo.txt' }]
    });
  if (m.content === '!create')
    await m.guild.channels.create({ name: 'created-by-bot', type: ChannelType.GuildText });
  if (m.content === '!role') {
    const role = await m.guild.roles.create({ name: 'Verified' });
    await m.member.roles.add(role);
    await m.reply('Verified');
  }
  if (m.content.startsWith('!ban ')) {
    if (!m.member.permissions.has(PermissionFlagsBits.BanMembers))
      return m.reply('Permission denied');
    const target = m.mentions.members.first();
    if (target?.bannable) {
      await target.ban();
      await m.reply('Banned ' + target.user.username);
    }
  }
});
const row = (id, label) =>
  new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(id).setLabel(label).setStyle(ButtonStyle.Secondary)
  );
client.on(Events.InteractionCreate, async (i) => {
  if (i.commandName === 'ping') return i.reply('Pong!');
  if (i.commandName === 'form') {
    const field = new TextInputBuilder()
      .setLabel('Subject')
      .setCustomId('subject')
      .setStyle(TextInputStyle.Short);
    return i.showModal(
      new ModalBuilder()
        .setCustomId('ticket-form')
        .setTitle('Contact support')
        .addComponents(new ActionRowBuilder().addComponents(field))
    );
  }
  if (i.isModalSubmit()) return i.reply('Subject: ' + i.fields.getTextInputValue('subject'));
  if (i.commandName === 'ticket')
    return i.reply({ content: 'Support desk', components: [row('open', 'Open ticket')] });
  if (i.customId === 'open') {
    await i.deferReply();
    const channel = await i.guild.channels.create({
      name: 'ticket-' + i.user.username.toLowerCase(),
      type: ChannelType.GuildText,
      permissionOverwrites: [
        { id: i.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: i.user.id, allow: [PermissionFlagsBits.ViewChannel] }
      ]
    });
    await channel.send({ content: 'How can we help?', components: [row('close', 'Close ticket')] });
    return i.editReply('Opened #' + channel.name);
  }
  if (i.customId === 'close' && i.channel.name.startsWith('ticket-')) {
    await i.deferUpdate();
    await i.channel.delete();
  }
});
client.login(process.env.DISCORD_TOKEN);
