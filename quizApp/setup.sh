#!/usr/bin/env bash
set -euo pipefail

check_command() {
  command -v "$1" >/dev/null 2>&1
}

install_node_linux() {
  if check_command apt-get; then
    echo "Instalando Node.js 20 con apt..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
    return
  fi

  if check_command yum; then
    echo "Instalando Node.js 20 con yum..."
    curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
    sudo yum install -y nodejs
    return
  fi

  if check_command dnf; then
    echo "Instalando Node.js 20 con dnf..."
    curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
    sudo dnf install -y nodejs
    return
  fi

  if check_command pacman; then
    echo "Instalando Node.js 20 con pacman..."
    sudo pacman -Sy --noconfirm nodejs npm
    return
  fi

  echo "No se ha detectado un gestor de paquetes compatible. Instala Node.js manualmente." >&2
  exit 1
}

if ! check_command node; then
  echo "Node.js no está instalado. Instalando..."
  install_node_linux
else
  echo "Node.js ya está instalado: $(node -v)"
fi

if ! check_command npm; then
  echo "npm no está instalado o no es accesible." >&2
  exit 1
fi

echo "Instalando dependencias npm..."
npm install

echo "Aplicando esquema Prisma..."
npx prisma db push

echo "Importando preguntas desde data/..."
npx tsx scripts/seed.ts ./data

echo "Construyendo la aplicación..."
npm run build

echo "Lista. Ejecuta npm start y abre http://localhost:3000"
