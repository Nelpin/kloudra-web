param(
  [string]$RemoteUrl = "",
  [string]$Branch = "hostinger"
)

$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$deployDir = Join-Path $projectRoot ".deploy-hostinger"
$distDir = Join-Path $projectRoot "dist"

Set-Location $projectRoot

if (-not (Test-Path ".git")) {
  throw "Este proyecto todavia no tiene Git inicializado. Ejecuta: git init"
}

if ([string]::IsNullOrWhiteSpace($RemoteUrl)) {
  $previousErrorActionPreference = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  $remoteOutput = (git remote get-url origin 2>$null)
  $remoteExitCode = $LASTEXITCODE
  $ErrorActionPreference = $previousErrorActionPreference

  if ($remoteExitCode -eq 0) {
    $RemoteUrl = $remoteOutput
  }
}

if ([string]::IsNullOrWhiteSpace($RemoteUrl)) {
  throw "No hay remoto origin configurado. Ejecuta: git remote add origin URL_DEL_REPOSITORIO, o pasa -RemoteUrl."
}

& npm.cmd run build

if (-not (Test-Path $distDir)) {
  throw "No existe la carpeta dist. Revisa la salida de npm.cmd run build."
}

New-Item -ItemType Directory -Force -Path $deployDir | Out-Null

& robocopy $distDir $deployDir /MIR /XD ".git" | Out-Null
if ($LASTEXITCODE -ge 8) {
  throw "Robocopy fallo al copiar dist a .deploy-hostinger. Codigo: $LASTEXITCODE"
}

if (-not (Test-Path (Join-Path $deployDir ".git"))) {
  git -C $deployDir init
}

git -C $deployDir branch -M $Branch

$previousErrorActionPreference = $ErrorActionPreference
$ErrorActionPreference = "Continue"
$existingRemote = (git -C $deployDir remote get-url origin 2>$null)
$existingRemoteExitCode = $LASTEXITCODE
$ErrorActionPreference = $previousErrorActionPreference

if ($existingRemoteExitCode -ne 0) {
  $existingRemote = ""
}
if ([string]::IsNullOrWhiteSpace($existingRemote)) {
  git -C $deployDir remote add origin $RemoteUrl
} elseif ($existingRemote -ne $RemoteUrl) {
  git -C $deployDir remote set-url origin $RemoteUrl
}

git -C $deployDir add -A

$status = git -C $deployDir status --porcelain
if (-not [string]::IsNullOrWhiteSpace($status)) {
  git -C $deployDir commit -m "Deploy Kloudra website"
} else {
  Write-Host "No hay cambios nuevos en el build de despliegue."
}

git -C $deployDir push -f origin $Branch

Write-Host "Deploy enviado a la rama $Branch."
