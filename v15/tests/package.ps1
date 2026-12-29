# Extract only the three verified files in the release. No existing directory is reused.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$source = Split-Path -Parent $PSScriptRoot
$root = Split-Path -Parent $source
$release = Join-Path $root '有鸟焉-V1.5-分享包.zip'
$checks = @{
  '有鸟焉-V1.5.html' = (Join-Path $root '有鸟焉-V1.5.html')
  '试玩说明.txt' = (Join-Path $source '试玩说明.txt')
  'three.LICENSE' = (Join-Path $source 'three.LICENSE')
}
$work = Join-Path $PSScriptRoot ('离线试玩 ' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work -ErrorAction Stop | Out-Null
$written = @()
try {
  $zip = [System.IO.Compression.ZipFile]::OpenRead($release)
  try {
    if ($zip.Entries.Count -ne $checks.Count) { throw '压缩包文件数不正确' }
    foreach ($name in $checks.Keys) {
      $entry = $zip.GetEntry($name)
      if ($null -eq $entry) { throw ('缺少 ' + $name) }
      $dest = Join-Path $work $name
      [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$dest,$false)
      $written += $dest
      $actual = (Get-FileHash -Algorithm SHA256 -LiteralPath $dest).Hash
      $expected = (Get-FileHash -Algorithm SHA256 -LiteralPath $checks[$name]).Hash
      if ($actual -ne $expected) { throw ('解压后校验不通过 ' + $name) }
      Write-Output ($name + ' SHA-256 ' + $actual)
    }
  } finally { $zip.Dispose() }
  node (Join-Path $PSScriptRoot 'packed.cjs') (Join-Path $work '有鸟焉-V1.5.html')
  if ($LASTEXITCODE -ne 0) { throw '解压后离线启动检查未通过' }
} finally {
  foreach ($dest in $written) {
    if ((Split-Path -Parent $dest) -eq $work) { Remove-Item -LiteralPath $dest }
  }
  if ((Split-Path -Parent $work) -eq $PSScriptRoot) { [System.IO.Directory]::Delete($work,$false) }
}
