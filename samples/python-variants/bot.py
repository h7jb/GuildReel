"""Install one of the supported SDKs in a clean virtual environment."""
import importlib
import importlib.util
import os

module = next(name for name in ("discord", "nextcord", "disnake") if importlib.util.find_spec(name))
sdk = importlib.import_module(module)
intents = sdk.Intents.default()
intents.message_content = True
intents.members = True
client = sdk.Client(intents=intents)


@client.event
async def on_ready():
    print("Ready:", client.user.name)


@client.event
async def on_message(message):
    if message.author.bot or not message.guild:
        return
    if message.content == "!ping":
        await message.channel.send("Pong from " + module)
    elif message.content == "!create":
        await message.guild.create_text_channel("created-by-bot")
    elif message.content.startswith("!ban ") and message.author.guild_permissions.ban_members:
        if message.mentions:
            member = message.mentions[0]
            await message.guild.ban(member)
            await message.channel.send("Banned " + member.name)


client.run(os.environ["DISCORD_TOKEN"])
