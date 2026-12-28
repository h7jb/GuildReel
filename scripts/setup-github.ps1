# Optional owner task. Requires a GitHub CLI session with administration access.
$ErrorActionPreference = "Stop"
$topics = @(
  "discord", "discord-bot", "discordjs", "discord-py", "pycord",
  "nextcord", "disnake", "discord-simulator", "bot-testing", "mock-server",
  "developer-tools", "javascript", "python", "nodejs", "testing"
)
$arguments = @(
  "repo", "edit", "h7jb/GuildReel",
  "--homepage", "https://h7jb.github.io/GuildReel/",
  "--description", "Test local Discord bots in a virtual server with members, channels, roles, private tickets and moderation."
)
foreach ($topic in $topics) {
  $arguments += @("--add-topic", $topic)
}
& gh @arguments
if ($LASTEXITCODE -ne 0) { throw "Could not update repository metadata. Check gh auth status and repository admin rights." }
