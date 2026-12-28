import os
import discord
from discord.ext import commands

intents = discord.Intents.default()
intents.message_content = True
intents.members = True
bot = commands.Bot(command_prefix="!", intents=intents)


@bot.event
async def on_ready():
    await bot.tree.sync()
    print("Ready:", bot.user.name)


@bot.command()
async def ping(ctx):
    await ctx.reply("Pong from discord.py")


@bot.command()
async def create(ctx):
    await ctx.guild.create_text_channel("created-by-bot")


@bot.command()
@commands.has_permissions(ban_members=True)
async def ban(ctx, member: discord.Member):
    if member.id not in (ctx.guild.owner_id, bot.user.id):
        await member.ban()
        await ctx.send("Banned " + member.name)


class Desk(discord.ui.View):
    @discord.ui.button(label="Open ticket", custom_id="open")
    async def open_ticket(self, interaction, button):
        guild = interaction.guild
        channel = await guild.create_text_channel(
            "ticket-" + interaction.user.name.lower(),
            overwrites={
                guild.default_role: discord.PermissionOverwrite(view_channel=False),
                interaction.user: discord.PermissionOverwrite(view_channel=True),
            },
        )
        await channel.send("How can we help?")
        await interaction.response.send_message("Opened #" + channel.name)


@bot.tree.command(name="ticket", description="Open a support ticket")
async def ticket(interaction: discord.Interaction):
    await interaction.response.send_message("Support desk", view=Desk())


bot.run(os.environ["DISCORD_TOKEN"])
