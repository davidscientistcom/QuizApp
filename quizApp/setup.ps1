$ErrorActionPreference = 'Stop'

function CommandExists($name) {
    $command = Get-Command $name -ErrorAction SilentlyContinue
    return $null -ne $command
}

if (-not (CommandExists node)) {
    Write-Host "Node.js no está instalado. Intentando instalar..."
    if (CommandExists winget) {
        winget install --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
    } elseif (CommandExists choco) {
        choco install nodejs-lts -y
    } else {
        throw "No se ha detectado winget ni chocolatey. Instala Node.js manualmente desde https://nodejs.org/."
    }
} else {
    Write-Host "Node.js ya está instalado: $(node -v)"
}

if (-not (CommandExists npm)) {
    throw "npm no está disponible después de instalar Node.js. Comprueba la instalación."
}

Write-Host "Instalando dependencias npm..."
npm install

Write-Host "Aplicando esquema Prisma..."
npx prisma db push

Write-Host "Importando preguntas desde data/..."
npx tsx scripts/seed.ts ./data

Write-Host "Construyendo la aplicación..."
npm run build

Write-Host "Listo. Ejecuta 'npm start' para iniciar el servidor y abre http://localhost:3000"