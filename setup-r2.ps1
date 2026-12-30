# Run from Windows PowerShell with Node.js LTS installed.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Get-Command npx.cmd -ErrorAction SilentlyContinue)) { throw 'Install Node.js LTS, reopen PowerShell and retry.' }
& npx.cmd --yes wrangler@4 login
if ($LASTEXITCODE -ne 0) { throw 'Cloudflare login did not finish.' }
& npx.cmd --yes wrangler@4 r2 bucket create cadence-books
if ($LASTEXITCODE -ne 0) { throw 'Check R2 activation, account selection, or whether cadence-books already exists. No existing bucket has been deleted.' }
Write-Output 'Bucket created. Continue with the Pages project and BOOKS_KEY steps in README.md.'
