# Load the local credential for this process only. Never echo it or send it to an arbitrary URL.
$ErrorActionPreference = 'Stop'
$api = $env:EXPERZ_API
$token = $env:EXPERZ_TOKEN
try {
  $env:EXPERZ_API = 'https://experz-inbox.dannyphan190.workers.dev'
  $path = Join-Path $PSScriptRoot '..\.experz\queue.env'
  if (!(Test-Path -LiteralPath $path)) { throw 'Missing local queue credential. Use the public form to submit a link.' }
  $env:EXPERZ_TOKEN = (Get-Content -LiteralPath $path -First 1).Split('=',2)[1]
  if (!$args.Length) { $args = @('queue') }
  if ($args[0] -notin 'request','queue') { throw 'Use request or queue.' }
  python (Join-Path $PSScriptRoot 'experz.py') @args
  if ($LASTEXITCODE -ne 0) { throw 'Queue command failed.' }
} finally {
  $env:EXPERZ_API = $api
  $env:EXPERZ_TOKEN = $token
}
