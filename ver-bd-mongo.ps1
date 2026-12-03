# =============================================================================
# Inspector Rápido de MongoDB para Sustentación - RL Sistemas (Octa)
# =============================================================================
$toolsDir = "$env:LOCALAPPDATA\Programs\dev-tools"
$mongoshDir = Get-ChildItem -Path $toolsDir -Directory -Filter "mongosh-*" -ErrorAction SilentlyContinue | Select-Object -First 1
$mongosh = if ($mongoshDir) { Join-Path $mongoshDir.FullName "bin\mongosh.exe" } else { "mongosh.exe" }

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "  INSPECCIÓN EN VIVO DE MONGODB (sistema_gestion_octa)    " -ForegroundColor White
Write-Host "==========================================================" -ForegroundColor Green

$script = @"
print('\n--- 1. COLECCIONES EN LA BASE DE DATOS ---');
printjson(db.getCollectionNames());

print('\n--- 2. CONTEO DE DOCUMENTOS POR COLECCIÓN ---');
printjson({
  users: db.users.countDocuments(),
  categories: db.categories.countDocuments(),
  products: db.products.countDocuments(),
  quotes: db.quotes.countDocuments(),
  database_sequences: db.database_sequences.countDocuments()
});

print('\n--- 3. USUARIO ADMINISTRADOR (Contraseña cifrada con BCrypt) ---');
printjson(db.users.find().toArray());

print('\n--- 4. CATEGORÍAS ---');
printjson(db.categories.find().toArray());

print('\n--- 5. EJEMPLO DE PRODUCTOS (Primeros 3 documentos) ---');
printjson(db.products.find().limit(3).toArray());

print('\n--- 6. COTIZACIONES CON SUBDOCUMENTOS EMBEBIDOS (items) ---');
printjson(db.quotes.find().toArray());
"@

& $mongosh "mongodb://127.0.0.1:27017/sistema_gestion_octa" --quiet --eval $script

Write-Host ""
Write-Host "Abriendo consola interactiva mongosh (escribe 'exit' para salir)..." -ForegroundColor Cyan
& $mongosh "mongodb://127.0.0.1:27017/sistema_gestion_octa"
