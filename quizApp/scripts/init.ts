/**
 * npm run init
 *
 * Borra completamente la base de datos, aplica el schema de Prisma
 * y carga todas las preguntas del directorio data/.
 *
 * Uso:
 *   npm run init            (usa ./data por defecto)
 *   npm run init -- ./data  (directorio personalizado)
 */
import { execSync } from 'child_process';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { resetDatabase } from '../src/lib/dataLoader';

const prisma = new PrismaClient();

async function main() {
  const dataDir = process.argv[2] || './data';
  const absoluteDataDir = path.resolve(process.cwd(), dataDir);

  console.log('→ Recreando esquema (prisma db push)...');
  execSync('npx prisma db push --force-reset', { stdio: 'inherit' });

  console.log(`→ Cargando preguntas desde ${absoluteDataDir}...`);
  const { imported } = await resetDatabase(prisma, absoluteDataDir);

  console.log(`✓ Init completado. ${imported} preguntas cargadas.`);
}

main()
  .catch((e) => {
    console.error('✗ Error en init:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
