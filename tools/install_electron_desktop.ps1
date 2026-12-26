param(
  [string]$PortableDir = (Join-Path $PSScriptRoot '..\release\我的地理-便携版'),
  [string]$DesktopDir = [Environment]::GetFolderPath('Desktop')
)

$ErrorActionPreference = 'Stop'
$src = (Resolve-Path -LiteralPath $PortableDir).Path
$dest = Join-Path $DesktopDir '我的地理-便携版'
$exe = Join-Path $dest '我的地理.exe'
$shortcutPath = Join-Path $DesktopDir '我的地理.lnk'

if ($src -ne $dest) {
  if (Test-Path -LiteralPath $dest) { Remove-Item -LiteralPath $dest -Recurse -Force }
  Copy-Item -LiteralPath $src -Destination $dest -Recurse -Force
}
if (-not (Test-Path -LiteralPath $exe)) { throw "missing exe: $exe" }

$ws = New-Object -ComObject WScript.Shell
$sc = $ws.CreateShortcut($shortcutPath)
$sc.TargetPath = $exe
$sc.Arguments = '--dsh-plugin-root="' + $dest + '"'
$sc.WorkingDirectory = $dest
$sc.IconLocation = (Join-Path $dest 'assets\ui\app-icon.ico') + ',0'
$sc.WindowStyle = 1
$sc.Description = '我的地理桌面版。拖此快捷方式给 DeepSeek 即可连接 AI：把「' + $dest + '」作为 DSH 插件组合包安装启用（package.json + ai-channel/cordis.patch.yml；--dsh-plugin-root 同此目录）。细节见 连接AI说明-给DeepSeek.txt；确认 http://127.0.0.1:17890/api/status 可访问。'
$sc.Save()

Write-Output "portable: $dest"
Write-Output "shortcut: $shortcutPath"
Write-Output "target:   $($sc.TargetPath)"
Write-Output "args:     $($sc.Arguments)"
Write-Output "icon:     $($sc.IconLocation)"
