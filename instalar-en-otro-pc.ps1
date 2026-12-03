# =============================================================================
# INSTALADOR AUTOMATICO TODO-EN-UNO PARA OTRO PC (Windows 10 / 11 64-bit)
# RL Sistemas - Rafael Jacome (Sistema de Gestion Moviles Octa)
# =============================================================================
# Que hace este script automaticamente:
#   1. Descarga e instala en %LOCALAPPDATA%\Programs\dev-tools:
#      - Java 21 LTS (Azul Zulu JRE 21, o JDK 21 si falta el JAR compilado)
#      - Apache Maven 3.9.9
#      - Node.js 22.14.0 LTS
#      - MongoDB 7.0.14 Community Server + mongosh 2.3.3
#      - Cloudflare Tunnel (cloudflared) para el link HTTPS del celular
#   2. Configura JAVA_HOME, PATH de usuario y regla de Firewall (puerto 5173)
#   3. Instala dependencias de frontend (npm install) si faltan
#   4. Compila el backend si falta el archivo .jar
#   5. Inicia MongoDB, Backend Java y Frontend React (start-all.ps1)
#   6. Genera el enlace publico HTTPS para el celular (generar-link-celular.ps1)
# =============================================================================

$ErrorActionPreference = "Continue"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$rootDir  = Split-Path -Parent $MyInvocation.MyCommand.Path
$toolsDir = "$env:LOCALAPPDATA\Programs\dev-tools"
$dlDir    = Join-Path $toolsDir "_downloads"
$cfDir    = Join-Path $toolsDir "cloudflared"
$jarPath  = Join-Path $rootDir "backend\target\sistema-gestion-moviles-octa-backend-1.0.0.jar"

Clear-Host
Write-Host "======================================================================" -ForegroundColor Red
Write-Host "   INSTALADOR AUTOMATICO - RL SISTEMAS (GESTION MOVILES OCTA)         " -ForegroundColor White
Write-Host "   Configurando todo para PC y Celular en Windows 10/11               " -ForegroundColor Gray
Write-Host "======================================================================" -ForegroundColor Red
Write-Host ""

# Verificar arquitectura 64-bit e internet
if (-not [Environment]::Is64BitOperatingSystem) {
    Write-Host "ERROR: Este instalador requiere Windows de 64 bits." -ForegroundColor Red
    exit 1
}

Write-Host "[0/6] Verificando conexion a Internet..." -ForegroundColor Yellow
$hasNet = Test-NetConnection -ComputerName "nodejs.org" -Port 443 -InformationLevel Quiet -WarningAction SilentlyContinue
if (-not $hasNet) {
    Write-Host "ERROR: No se detecto conexion a Internet. Conectate a Wi-Fi o cable y vuelve a intentar." -ForegroundColor Red
    exit 1
}
Write-Host "      Conexion a Internet verificada." -ForegroundColor Green

New-Item -ItemType Directory -Force -Path $toolsDir, $dlDir, $cfDir, "$toolsDir\mongodb-data", "$toolsDir\mongodb-logs" | Out-Null

# Funcion auxiliar para descargar con curl.exe y barra de progreso
function Download-Tool {
    param(
        [string]$Label,
        [string]$Url,
        [string]$OutFile
    )
    Write-Host "  -> Descargando $Label ..." -ForegroundColor Cyan
    & curl.exe -fSL -# --retry 3 --connect-timeout 30 -o "$OutFile" "$Url"
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $OutFile) -or (Get-Item $OutFile).Length -lt 100000) {
        Write-Host "  [!] Error descargando $Label desde $Url" -ForegroundColor Red
        return $false
    }
    $mb = [math]::Round((Get-Item $OutFile).Length / 1MB, 1)
    Write-Host "  [OK] $Label descargado ($mb MB)" -ForegroundColor Green
    return $true
}

function Extract-Zip {
    param([string]$ZipPath, [string]$DestDir)
    Write-Host "  -> Extrayendo $(Split-Path -Leaf $ZipPath) ..." -ForegroundColor Gray
    & tar.exe -xf "$ZipPath" -C "$DestDir"
    if ($LASTEXITCODE -ne 0) {
        Expand-Archive -Path "$ZipPath" -DestinationPath "$DestDir" -Force
    }
}

Write-Host ""
Write-Host "[1/6] Instalando herramientas portables en $toolsDir ..." -ForegroundColor Yellow
Write-Host "      (Si alguna ya existe, se omitira automaticamente)" -ForegroundColor Gray
Write-Host ""

# 1.1 Java 21 (Si ya existe el JAR compilado basta JRE 21 ~47MB; si no existe el JAR, instala JDK 21 completo)
$needJdk = -not (Test-Path $jarPath)
$existingJava = Get-ChildItem -Path $toolsDir -Directory -ErrorAction SilentlyContinue | Where-Object {
    ($_.Name -like "jdk-*" -or $_.Name -like "zulu*") -and (Test-Path (Join-Path $_.FullName "bin\java.exe"))
} | Select-Object -First 1

if (-not $existingJava -or ($needJdk -and -not (Test-Path (Join-Path $existingJava.FullName "bin\javac.exe")))) {
    $pkgType = if ($needJdk) { "jdk" } else { "jre" }
    $javaLabel = if ($needJdk) { "Java 21 JDK (Azul Zulu)" } else { "Java 21 JRE (Azul Zulu ~47 MB)" }
    try {
        $meta = Invoke-RestMethod "https://api.azul.com/metadata/v1/zulu/packages/?java_version=21&os=windows&arch=x64&archive_type=zip&java_package_type=$pkgType&javafx_bundled=false&latest=true&release_status=ga" -TimeoutSec 20
        $javaUrl = $meta[0].download_url
    } catch {
        $javaUrl = "https://aka.ms/download-jdk/microsoft-jdk-21-windows-x64.zip"
    }
    $javaZip = Join-Path $dlDir "java21.zip"
    if (-not (Download-Tool -Label $javaLabel -Url $javaUrl -OutFile $javaZip)) {
        Write-Host "  -> Intentando espejo Microsoft OpenJDK 21..." -ForegroundColor Yellow
        if (-not (Download-Tool -Label "Microsoft OpenJDK 21" -Url "https://aka.ms/download-jdk/microsoft-jdk-21-windows-x64.zip" -OutFile $javaZip)) {
            exit 1
        }
    }
    Extract-Zip -ZipPath $javaZip -DestDir $toolsDir
    Remove-Item $javaZip -Force -ErrorAction SilentlyContinue
} else {
    Write-Host "  [OK] Java 21 ya instalado ($($existingJava.Name))" -ForegroundColor Green
}

# 1.2 Apache Maven 3.9.9
$existingMaven = Get-ChildItem -Path $toolsDir -Directory -Filter "apache-maven-*" -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $existingMaven) {
    $mvnZip = Join-Path $dlDir "maven.zip"
    if (Download-Tool -Label "Apache Maven 3.9.9 (~9 MB)" -Url "https://archive.apache.org/dist/maven/maven-3/3.9.9/binaries/apache-maven-3.9.9-bin.zip" -OutFile $mvnZip) {
        Extract-Zip -ZipPath $mvnZip -DestDir $toolsDir
        Remove-Item $mvnZip -Force -ErrorAction SilentlyContinue
    }
} else {
    Write-Host "  [OK] Maven ya instalado ($($existingMaven.Name))" -ForegroundColor Green
}

# 1.3 Node.js 22.14.0 LTS
$existingNode = Get-ChildItem -Path $toolsDir -Directory -Filter "node-*" -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $existingNode) {
    $nodeZip = Join-Path $dlDir "node.zip"
    if (-not (Download-Tool -Label "Node.js 22.14.0 LTS (~33 MB)" -Url "https://nodejs.org/dist/v22.14.0/node-v22.14.0-win-x64.zip" -OutFile $nodeZip)) {
        exit 1
    }
    Extract-Zip -ZipPath $nodeZip -DestDir $toolsDir
    Remove-Item $nodeZip -Force -ErrorAction SilentlyContinue
} else {
    Write-Host "  [OK] Node.js ya instalado ($($existingNode.Name))" -ForegroundColor Green
}

# 1.4 MongoDB 7.0.14 Community Server
$existingMongo = Get-ChildItem -Path $toolsDir -Directory -Filter "mongodb-win*" -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $existingMongo) {
    $mongoZip = Join-Path $dlDir "mongodb.zip"
    Write-Host "  [i] MongoDB pesa ~590 MB; puede tardar unos minutos segun tu velocidad de Internet..." -ForegroundColor Yellow
    if (-not (Download-Tool -Label "MongoDB 7.0.14 Server (~590 MB)" -Url "https://fastdl.mongodb.org/windows/mongodb-windows-x86_64-7.0.14.zip" -OutFile $mongoZip)) {
        exit 1
    }
    Extract-Zip -ZipPath $mongoZip -DestDir $toolsDir
    Remove-Item $mongoZip -Force -ErrorAction SilentlyContinue
} else {
    Write-Host "  [OK] MongoDB ya instalado ($($existingMongo.Name))" -ForegroundColor Green
}

# 1.5 mongosh 2.3.3
$existingMongosh = Get-ChildItem -Path $toolsDir -Directory -Filter "mongosh-*" -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $existingMongosh) {
    $mshZip = Join-Path $dlDir "mongosh.zip"
    if (Download-Tool -Label "MongoDB Shell mongosh 2.3.3 (~43 MB)" -Url "https://downloads.mongodb.com/compass/mongosh-2.3.3-win32-x64.zip" -OutFile $mshZip) {
        Extract-Zip -ZipPath $mshZip -DestDir $toolsDir
        Remove-Item $mshZip -Force -ErrorAction SilentlyContinue
    }
} else {
    Write-Host "  [OK] mongosh ya instalado ($($existingMongosh.Name))" -ForegroundColor Green
}

# 1.6 Cloudflared (Tunel HTTPS publico para celular)
$cfExe = Join-Path $cfDir "cloudflared.exe"
if (-not (Test-Path $cfExe) -or (Get-Item $cfExe).Length -lt 1000000) {
    if (-not (Download-Tool -Label "Cloudflared Tunnel (~53 MB)" -Url "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe" -OutFile $cfExe)) {
        exit 1
    }
} else {
    Write-Host "  [OK] cloudflared ya instalado" -ForegroundColor Green
}

Remove-Item -Recurse -Force $dlDir -ErrorAction SilentlyContinue

# =============================================================================
# [2/6] Configurar JAVA_HOME, PATH de usuario, ExecutionPolicy y Firewall
# =============================================================================
Write-Host ""
Write-Host "[2/6] Configurando variables de entorno y permisos de Windows..." -ForegroundColor Yellow

$jdkDir     = Get-ChildItem -Path $toolsDir -Directory | Where-Object { $_.Name -like "jdk-*" -or $_.Name -like "zulu*" } | Select-Object -First 1
$mavenDir   = Get-ChildItem -Path $toolsDir -Directory -Filter "apache-maven-*" | Select-Object -First 1
$nodeDir    = Get-ChildItem -Path $toolsDir -Directory -Filter "node-*" | Select-Object -First 1
$mongoDir   = Get-ChildItem -Path $toolsDir -Directory -Filter "mongodb-win*" | Select-Object -First 1
$mongoshDir = Get-ChildItem -Path $toolsDir -Directory -Filter "mongosh-*" | Select-Object -First 1

$toAdd = @()
if ($jdkDir) {
    [Environment]::SetEnvironmentVariable("JAVA_HOME", $jdkDir.FullName, "User")
    $env:JAVA_HOME = $jdkDir.FullName
    $toAdd += Join-Path $jdkDir.FullName "bin"
}
if ($mavenDir)   { $toAdd += Join-Path $mavenDir.FullName "bin" }
if ($nodeDir)    { $toAdd += $nodeDir.FullName }
if ($mongoDir)   { $toAdd += Join-Path $mongoDir.FullName "bin" }
if ($mongoshDir) { $toAdd += Join-Path $mongoshDir.FullName "bin" }
$toAdd += $cfDir

$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (-not $userPath) { $userPath = "" }
$existing = $userPath -split ";" | Where-Object { $_ -ne "" }
foreach ($p in $toAdd) {
    if ($existing -notcontains $p) { $existing += $p }
}
[Environment]::SetEnvironmentVariable("Path", ($existing -join ";"), "User")
$env:PATH = ($toAdd -join ";") + ";" + $env:PATH

try {
    Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force -ErrorAction SilentlyContinue
} catch {}

# Abrir puerto 5173 en Firewall (solo si se ejecuta como Administrador)
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if ($isAdmin) {
    if (-not (Get-NetFirewallRule -DisplayName "RL Sistemas Frontend 5173" -ErrorAction SilentlyContinue)) {
        New-NetFirewallRule -DisplayName "RL Sistemas Frontend 5173" -Direction Inbound -Protocol TCP -LocalPort 5173 -Action Allow | Out-Null
        Write-Host "  [OK] Regla de Firewall para Wi-Fi local (puerto 5173) creada." -ForegroundColor Green
    }
} else {
    Write-Host "  [i] Nota: Sin permisos de Administrador (el enlace publico HTTPS funcionara igual sin problema)." -ForegroundColor Gray
}
Write-Host "  [OK] Variables de entorno configuradas." -ForegroundColor Green

# =============================================================================
# [3/6] Verificar dependencias del Frontend (node_modules)
# =============================================================================
Write-Host ""
Write-Host "[3/6] Verificando dependencias del Frontend React..." -ForegroundColor Yellow
$nodeModulesPath = Join-Path $rootDir "frontend\node_modules"
if (-not (Test-Path (Join-Path $nodeModulesPath "vite"))) {
    Write-Host "  -> Instalando librerias de Node.js (npm install)..." -ForegroundColor Cyan
    Push-Location (Join-Path $rootDir "frontend")
    & npm install
    Pop-Location
} else {
    Write-Host "  [OK] Dependencias del frontend listas." -ForegroundColor Green
}

# =============================================================================
# [4/6] Verificar Backend compilado (.jar)
# =============================================================================
Write-Host ""
Write-Host "[4/6] Verificando Backend Java Spring Boot..." -ForegroundColor Yellow
if (-not (Test-Path $jarPath)) {
    Write-Host "  -> Compilando Backend Java con Maven (puede tardar 1-2 minutos la primera vez)..." -ForegroundColor Cyan
    Push-Location (Join-Path $rootDir "backend")
    & mvn clean package -DskipTests
    Pop-Location
    if (-not (Test-Path $jarPath)) {
        Write-Host "  [!] Advertencia: No se genero el JAR, start-all.ps1 usara mvn spring-boot:run." -ForegroundColor Yellow
    }
} else {
    Write-Host "  [OK] Backend compilado listo ($jarPath)." -ForegroundColor Green
}

# =============================================================================
# [5/6] Iniciar MongoDB, Backend Java y Frontend React
# =============================================================================
Write-Host ""
Write-Host "[5/6] Iniciando el sistema (MongoDB + Backend + Frontend)..." -ForegroundColor Yellow
& (Join-Path $rootDir "start-all.ps1")

Write-Host "      Esperando a que los servidores respondan..." -ForegroundColor Gray
$ready = $false
for ($i = 1; $i -le 60; $i++) {
    Start-Sleep -Seconds 2
    $m = Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue
    $b = Get-NetTCPConnection -LocalPort 3001 -State Listen -ErrorAction SilentlyContinue
    $f = Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue
    if ($m -and $b -and $f) {
        try {
            $null = Invoke-RestMethod -Uri "http://127.0.0.1:3001/health" -TimeoutSec 3
            $ready = $true
            break
        } catch {}
    }
}

if (-not $ready) {
    Write-Host "  [!] Los servidores estan tardando un poco mas de lo normal. Revisa las ventanas abiertas." -ForegroundColor Yellow
} else {
    Write-Host "  [OK] Todos los servicios estan activos y respondiendo!" -ForegroundColor Green
}

# =============================================================================
# [6/6] Generar enlace publico HTTPS para el celular
# =============================================================================
Write-Host ""
Write-Host "[6/6] Generando enlace publico HTTPS para el celular..." -ForegroundColor Yellow
& (Join-Path $rootDir "generar-link-celular.ps1")

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Green
Write-Host "   INSTALACION Y CONFIGURACION COMPLETADAS CON EXITO                  " -ForegroundColor White
Write-Host "======================================================================" -ForegroundColor Green
Write-Host "  -> PC Local   : http://localhost:5173" -ForegroundColor Cyan
Write-Host "  -> Usuario    : admin@sistema.com" -ForegroundColor White
Write-Host "  -> Contrasena : admin123" -ForegroundColor White
Write-Host "  -> El enlace HTTPS para el celular se guardo en:" -ForegroundColor Gray
Write-Host "     informacion importante para generar nuevo link.txt" -ForegroundColor Yellow
Write-Host "======================================================================" -ForegroundColor Green

# Abrir el sistema en el navegador y el archivo txt con el enlace del celular
try {
    Start-Process "http://localhost:5173"
    Start-Process "notepad.exe" -ArgumentList "`"$(Join-Path $rootDir 'informacion importante para generar nuevo link.txt')`""
} catch {}
