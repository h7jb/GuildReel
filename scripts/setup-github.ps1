# Preserve the original metadata-only command. This does not create a release.
$ErrorActionPreference = "Stop"
& node (Join-Path $PSScriptRoot "publish-github.mjs") --metadata-only
if ($LASTEXITCODE -ne 0) { throw "GitHub repository setup did not complete." }
