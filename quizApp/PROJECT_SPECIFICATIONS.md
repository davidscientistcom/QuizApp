# Quiz Trainer App - Especificaciones extraídas

## Resumen de la aplicación
- Proyecto: `projects/quiz_app`
- Tipo: aplicación web de entrenamiento de preguntas (quiz) basada en Next.js.
- Framework: Next.js 14.2.35 con React 18.
- Base de datos: SQLite local gestionada con Prisma 5.22.0.
- Propósito: permitir a usuarios registrarse/acceder, practicar preguntas por tema y ver estadísticas de progreso.

## Dependencias principales
- `next` 14.2.35
- `react` 18
- `react-dom` 18
- `prisma` 5.22.0
- `@prisma/client` 5.22.0
- `typescript` 5
- `tailwindcss` 3.4.1

## Flujo de instalación documentado
1. Instalar Node.js (recomendado: versión 18 LTS o 20 LTS).
2. Ejecutar `npm install` en la carpeta del proyecto.
3. Inicializar la base de datos local con `npx prisma db push`.
4. Alimentar la base de datos usando `npx tsx scripts/seed.ts`.
5. Iniciar la app en desarrollo con `npm run dev`.
6. Abrir el navegador en `http://localhost:3000`.

## Requisitos de runtime y build
- Node.js debe ser compatible con Next 14 y ESLint.
- En este entorno, la versión de Node usada para construir el proyecto debe ser `20.x` para evitar warnings de `eslint-visitor-keys`.
- Se necesita un archivo SQLite válido en `prisma/dev.db` o ejecutar el seed si se parte de cero.

## Comportamiento funcional esperado
- Página de login con opción de crear nuevo usuario o seleccionar usuario existente.
- Dashboard que muestra supertemas y temas disponibles.
- Modo de práctica que selecciona preguntas según peso ponderado por fallo/acierto.
- Estadísticas del usuario con histograma de rendimiento por tema.
- Persistencia de progreso en la tabla `UserProgress`.

## Technical Notes
- El proyecto usa server actions de Next.js (`src/app/actions.ts`) que gestionan usuarios, login, preguntas y estadísticas.
- El seed carga datos desde `questions_linux_mock.json` y crea supertemas, temas y preguntas.
- La base de datos SQLite se define como `file:./dev.db` en `prisma/schema.prisma`.

## Evaluación respecto a la petición original
### Lo que pediste
- Eliminar Docker del proyecto.
- Eliminar imágenes Docker y limpiar deploy anterior.
- Validar el despliegue local desde cero.

### Lo que he cumplido
- Eliminado `Dockerfile`, `docker-compose.yml`, `docker-entrypoint.sh` y `.dockerignore`.
- Eliminadas las imágenes Docker locales `quiz_app-quiz_app` y `quiz_app_test`.
- Rebuild de la aplicación Next.js desde cero en el entorno local.
- Actualizada la documentación para ejecutar la app localmente sin Docker.

### Observaciones adicionales
- Encontré y corregí un fallo en `src/app/login/page.tsx`: `useEffect` no estaba importado.
- La aplicación compila con éxito tras la corrección.
- El despliegue ahora es local y no depende de Docker.

## Añadir preguntas nuevas
- Coloca archivos JSON en `data/`.
- Cada pregunta puede incluir un campo `id` único.
- El sistema importa sólo los registros no existentes según `externalId`.

## Endpoint de reset
- `GET /api/reset` reinicia las preguntas y el progreso:
  - borra `UserProgress`, `Question`, `Topic` y `SuperTopic`
  - recarga todas las preguntas desde `data/`
  - deja la base de datos en estado limpio para volver a arrancar el quiz con el contenido de los JSON
