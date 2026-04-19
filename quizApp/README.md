This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Instalación local (español)

Este proyecto se ejecuta localmente sin Docker.

### Requisitos
- Node.js 20.x
- npm
- SQLite (no es necesario instalar en muchos entornos, porque Prisma crea `dev.db` automáticamente)

### Pasos para arrancar
1. Instala dependencias:
```bash
npm install
```
2. Crea la base de datos y aplica el esquema Prisma:
```bash
npx prisma db push
```
3. Carga las preguntas desde `data/`:
```bash
npx tsx scripts/seed.ts ./data
```
4. Construye la aplicación:
```bash
npm run build
```
5. Inicia el servidor de producción:
```bash
npm start
```
6. Abre `http://localhost:3000`.

### Base de datos SQLite
La base de datos SQLite se guarda en:

- `prisma/dev.db`

El datasource Prisma está configurado en `prisma/schema.prisma` así:

```prisma
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}
```

Si no existe `prisma/dev.db`, debes crearla con `npx prisma db push` y después importar preguntas con `npx tsx scripts/seed.ts ./data`.

### Añadir nuevas preguntas
- Coloca tus archivos JSON de preguntas dentro de `data/`.
- Cada pregunta puede incluir un campo `id` único.
- Ejecuta:
```bash
npx tsx scripts/seed.ts ./data
```
- El import será incremental: solo añadirá preguntas nuevas y saltará duplicados.

### Script de instalación desde cero
Puedes usar el script de Linux. El script comprueba si Node.js está instalado y solo instala lo necesario:
```bash
chmod +x setup.sh
./setup.sh
```
Y en Windows PowerShell:
```powershell
.\setup.ps1
```

## Local setup (English)

This project runs locally without Docker.

### Requirements
- Node.js 20.x
- npm
- SQLite (Prisma will create `dev.db` automatically)

### Startup steps
1. Install dependencies:
```bash
npm install
```
2. Create the database and apply the Prisma schema:
```bash
npx prisma db push
```
3. Load questions from `data/`:
```bash
npx tsx scripts/seed.ts ./data
```
4. Build the application:
```bash
npm run build
```
5. Start the production server:
```bash
npm start
```
6. Open `http://localhost:3000`.

### SQLite database location
The SQLite database is expected at:

- `prisma/dev.db`

The Prisma datasource is configured in `prisma/schema.prisma` as:

```prisma
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}
```

If `prisma/dev.db` does not exist, create it with `npx prisma db push` and then import questions with `npx tsx scripts/seed.ts ./data`.

### Adding new questions
- Place your JSON question files inside `data/`.
- Each question may include a unique `id` field.
- Run:
```bash
npx tsx scripts/seed.ts ./data
```
- The import is incremental: it will only add new questions and skip duplicates.

### Bootstrap script
Use the Linux setup script. The script checks whether Node.js is installed and installs what is needed:
```bash
chmod +x setup.sh
./setup.sh
```
And on Windows PowerShell:
```powershell
.\setup.ps1
```

## Reset de preguntas
- Disponible en:
  - `GET /api/reset`
- Este endpoint borra el contenido de preguntas, temas y progreso, y recarga todo desde los archivos JSON en `data/`.

## Reset questions
- Available at:
  - `GET /api/reset`
- This endpoint removes all questions, topics, progress, and reloads everything from the JSON files in `data/`.
