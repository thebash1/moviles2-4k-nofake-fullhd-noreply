# =============================================================================
# Script de inicio automático - Sistema de Gestión Móviles Octa (RL Sistemas)
# Inicia MongoDB local (27017), Backend Java (3001) y Frontend React (5173)
# =============================================================================

$ErrorActionPreference = "Continue"
$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$toolsDir = "$env:LOCALAPPDATA\Programs\dev-tools"

# Detectar dinámicamente las carpetas de herramientas instaladas en dev-tools
$jdkDir     = Get-ChildItem -Path $toolsDir -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "jdk-*" -or $_.Name -like "zulu*" } | Select-Object -First 1
$mavenDir   = Get-ChildItem -Path $toolsDir -Directory -Filter "apache-maven-*" -ErrorAction SilentlyContinue | Select-Object -First 1
$nodeDir    = Get-ChildItem -Path $toolsDir -Directory -Filter "node-*" -ErrorAction SilentlyContinue | Select-Object -First 1
$mongoDir   = Get-ChildItem -Path $toolsDir -Directory -Filter "mongodb-win*" -ErrorAction SilentlyContinue | Select-Object -First 1
$mongoshDir = Get-ChildItem -Path $toolsDir -Directory -Filter "mongosh-*" -ErrorAction SilentlyContinue | Select-Object -First 1
$cfDir      = Join-Path $toolsDir "cloudflared"

$extraPaths = @()
if ($jdkDir) {
    $env:JAVA_HOME = $jdkDir.FullName
    $extraPaths += Join-Path $jdkDir.FullName "bin"
}
if ($mavenDir)   { $extraPaths += Join-Path $mavenDir.FullName "bin" }
if ($nodeDir)    { $extraPaths += $nodeDir.FullName }
if ($mongoDir)   { $extraPaths += Join-Path $mongoDir.FullName "bin" }
if ($mongoshDir) { $extraPaths += Join-Path $mongoshDir.FullName "bin" }
if (Test-Path $cfDir) { $extraPaths += $cfDir }

if ($extraPaths.Count -gt 0) {
    $env:PATH = ($extraPaths -join ";") + ";" + $env:PATH
}

Write-Host "==========================================================" -ForegroundColor Red
Write-Host "  RL SISTEMAS - RAFAEL JACOME (SISTEMA GESTION OCTA)      " -ForegroundColor White
Write-Host "  Arquitectura: React SPA/PWA + Java Spring Boot + MongoDB" -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Red

# 1. Verificar / Iniciar MongoDB en 127.0.0.1:27017
$mongoListening = Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue
if (-not $mongoListening) {
    Write-Host "[1/3] Iniciando servidor MongoDB en 127.0.0.1:27017..." -ForegroundColor Yellow
    $mongoData = "$toolsDir\mongodb-data"
    $mongoLog  = "$toolsDir\mongodb-logs"
    New-Item -ItemType Directory -Force -Path $mongoData, $mongoLog | Out-Null
    $mongodExe = if ($mongoDir) { Join-Path $mongoDir.FullName "bin\mongod.exe" } else { "mongod.exe" }
    Start-Process -FilePath $mongodExe -ArgumentList "--dbpath `"$mongoData`" --logpath `"$mongoLog\mongod.log`" --bind_ip 127.0.0.1 --port 27017" -WindowStyle Hidden
    Start-Sleep -Seconds 3
} else {
    Write-Host "[1/3] MongoDB ya se encuentra activo en el puerto 27017." -ForegroundColor Green
}

# 2. Verificar / Iniciar Backend Java Spring Boot en 3001
$backendListening = Get-NetTCPConnection -LocalPort 3001 -State Listen -ErrorAction SilentlyContinue
if (-not $backendListening) {
    $jarPath = Join-Path $rootDir "backend\target\sistema-gestion-moviles-octa-backend-1.0.0.jar"
    if (Test-Path $jarPath) {
        Write-Host "[2/3] Iniciando Backend Java Spring Boot (JAR) en http://localhost:3001 ..." -ForegroundColor Yellow
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='$env:JAVA_HOME'; `$env:PATH='$env:PATH'; Set-Location '$rootDir\backend'; java -jar '$jarPath'"
    } else {
        Write-Host "[2/3] Iniciando Backend Java Spring Boot (Maven) en http://localhost:3001 ..." -ForegroundColor Yellow
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='$env:JAVA_HOME'; `$env:PATH='$env:PATH'; Set-Location '$rootDir\backend'; mvn spring-boot:run"
    }
} else {
    Write-Host "[2/3] Backend Java ya se encuentra activo en el puerto 3001." -ForegroundColor Green
}

# 3. Verificar / Iniciar Frontend React + Vite en 5173
$frontendListening = Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue
if (-not $frontendListening) {
    Write-Host "[3/3] Iniciando Frontend React SPA/PWA en http://localhost:5173 ..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PATH='$env:PATH'; Set-Location '$rootDir\frontend'; npm run dev"
} else {
    Write-Host "[3/3] Frontend React ya se encuentra activo en el puerto 5173." -ForegroundColor Green
}

Write-Host ""
Write-Host "Servicios lanzados correctamente:" -ForegroundColor Green
Write-Host "  -> Frontend SPA/PWA : http://localhost:5173" -ForegroundColor Cyan
Write-Host "  -> Backend API Java : http://localhost:3001" -ForegroundColor Cyan
Write-Host "  -> Swagger OpenAPI  : http://localhost:3001/swagger-ui.html" -ForegroundColor Cyan
Write-Host "  -> Usuario Demo     : admin@sistema.com / admin123" -ForegroundColor White
Write-Host ""
Write-Host "Para acceder desde el celular con HTTPS (4G/5G/Wi-Fi), ejecuta:" -ForegroundColor Yellow
Write-Host "  -> generar-link-celular.bat" -ForegroundColor Cyan
