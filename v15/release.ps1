# Build the standalone game and the three-file offline package.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$html = Join-Path $root '有鸟焉-V1.5.html'
$zip = Join-Path $root '有鸟焉-V1.5-分享包.zip'
node (Join-Path $PSScriptRoot 'build.cjs')
if ($LASTEXITCODE -ne 0) { throw '单文件构建失败' }
$files = @(
  $html
  (Join-Path $PSScriptRoot '试玩说明.txt')
  (Join-Path $PSScriptRoot 'three.LICENSE')
)
Compress-Archive -LiteralPath $files -DestinationPath $zip -CompressionLevel Optimal -Force
Get-FileHash -Algorithm SHA256 -LiteralPath $html,$zip | Format-List Path,Hash
