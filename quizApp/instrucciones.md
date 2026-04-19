# Guía de Instalación y Arranque: Quiz Trainer App

Esta aplicación utiliza **Next.js 14**, **Prisma** y **SQLite**. A continuación, se detallan los pasos para arrancar el proyecto desde cero en cualquier sistema operativo.

---

## 1. Instalación de Prerrequisitos (Node.js)

Para que el proyecto funcione, necesitas instalar **Node.js** (recomendable la versión 18 LTS o 20 LTS). 

### 🐧 Linux (Ubuntu/Debian)
Abre la terminal y ejecuta:
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 🍎 macOS
Se recomienda usar [Homebrew](https://brew.sh/):
```bash
brew install node@18
```

### 🪟 Windows
1. Descarga el instalador oficial desde [Nodejs.org](https://nodejs.org/).
2. Recomendable seleccionar la versión **LTS** (Actual).
3. Sigue los pasos del instalador (deja marcada la opción que dice "Install necessary tools" si aparece).

**Comprobación:** Para asegurarte de que lo tienes instalado, abre una terminal y escribe:
```bash
node -v
npm -v
```

---

## 2. Iniciar el Proyecto

Con Node.js instalado, abre tu terminal y navega hasta la raíz de este proyecto (la carpeta `quiz_app`).
Ejemplo: `cd /ruta/hacia/quiz_app`

### Paso 2.1: Instalar Dependencias
Ejecuta el siguiente comando para descargar todos los paquetes necesarios de JavaScript:
```bash
npm install
```

### Paso 2.2: Inicializar la Base de Datos
Esta aplicación usa SQLite (una base de datos local ligera). Crea las tablas mediante este comando:
```bash
npx prisma db push
```

### Paso 2.3: Alimentar la Base de Datos (Seed)
Para tener preguntas con las que practicar (el archivo `questions_linux_mock.json`), ejecuta la ingesta:
```bash
npx tsx scripts/seed.ts
```
*(Si todo sale bien, la terminal te indicará: "Ingesta completada correctamente.")*

---

## 3. Arrancar el Servidor

Para levantar la aplicación, ejecuta este comando en tu terminal:
```bash
npm run dev
```

Verás un mensaje diciendo que el servidor está listo (*Ready in...*).

---

## 4. Usar la Aplicación

Abre tu navegador de confianza (Chrome, Firefox, Safari, Edge) y ve a la siguiente URL:
👉 **http://localhost:3000** 
*(Si el puerto 3000 estuviera ocupado, la terminal normalmente te asignará el `3001` o te avisará).*

¡Listo! Crea un usuario o selecciona uno activo de la lista y empieza a practicar.
