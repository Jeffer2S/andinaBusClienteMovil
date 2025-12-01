# Script para iniciar el emulador Android y configurar el entorno
# Uso: .\start-emulator.ps1

Write-Host "🚀 AndínoBus - Iniciando Emulador Android" -ForegroundColor Cyan
Write-Host "=========================================`n" -ForegroundColor Cyan

# Configurar variables de entorno
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path = "$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;$env:ANDROID_HOME\tools;$env:ANDROID_HOME\tools\bin;$env:Path"

Write-Host "✅ Variables de entorno configuradas" -ForegroundColor Green
Write-Host "   ANDROID_HOME = $env:ANDROID_HOME`n" -ForegroundColor Gray

# Verificar si adb funciona
Write-Host "🔍 Verificando ADB..." -ForegroundColor Yellow
$adbVersion = & "$env:ANDROID_HOME\platform-tools\adb.exe" version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ ADB funcionando correctamente`n" -ForegroundColor Green
} else {
    Write-Host "❌ Error con ADB`n" -ForegroundColor Red
    exit 1
}

# Listar emuladores disponibles
Write-Host "📱 Emuladores disponibles:" -ForegroundColor Yellow
$avds = & "$env:ANDROID_HOME\emulator\emulator.exe" -list-avds
$avds | ForEach-Object { Write-Host "   - $_" -ForegroundColor Cyan }

# Verificar si ya hay un emulador corriendo
Write-Host "`n🔍 Verificando dispositivos conectados..." -ForegroundColor Yellow
$devices = & "$env:ANDROID_HOME\platform-tools\adb.exe" devices
$deviceLines = $devices -split "`n" | Select-Object -Skip 1 | Where-Object { $_ -match "device" }

if ($deviceLines) {
    Write-Host "✅ Emulador ya está corriendo:`n" -ForegroundColor Green
    $devices -split "`n" | Select-Object -Skip 1 | ForEach-Object { 
        if ($_ -match "device") {
            Write-Host "   $_" -ForegroundColor Cyan
        }
    }
} else {
    Write-Host "⏳ Iniciando emulador Pixel_9..." -ForegroundColor Yellow
    Start-Process -FilePath "$env:ANDROID_HOME\emulator\emulator.exe" -ArgumentList "-avd","Pixel_9" -WindowStyle Normal
    
    Write-Host "⏳ Esperando a que el emulador inicie (esto puede tardar 30-60 segundos)..." -ForegroundColor Yellow
    
    # Esperar hasta que el emulador esté listo
    $maxWait = 120 # 2 minutos
    $waited = 0
    $connected = $false
    
    while ($waited -lt $maxWait -and -not $connected) {
        Start-Sleep -Seconds 5
        $waited += 5
        
        $devices = & "$env:ANDROID_HOME\platform-tools\adb.exe" devices
        if ($devices -match "emulator.*device") {
            $connected = $true
            Write-Host "✅ Emulador conectado!`n" -ForegroundColor Green
            & "$env:ANDROID_HOME\platform-tools\adb.exe" devices
        } else {
            Write-Host "   Esperando... ($waited segundos)" -ForegroundColor Gray
        }
    }
    
    if (-not $connected) {
        Write-Host "⚠️  El emulador está tardando mucho. Por favor verifica la ventana del emulador.`n" -ForegroundColor Yellow
    }
}

Write-Host "`n🎯 Siguiente paso:" -ForegroundColor Cyan
Write-Host "   Ejecuta: npm start" -ForegroundColor White
Write-Host "   Luego presiona 'a' para abrir en Android`n" -ForegroundColor White

Write-Host "💡 Tip: Deja esta terminal abierta mientras desarrollas" -ForegroundColor Yellow
Write-Host "=========================================`n" -ForegroundColor Cyan
