import { PrismaClient } from '@prisma/client';
import path from 'path';
import { importQuestionsFromDataDir } from '../src/lib/dataLoader';

const prisma = new PrismaClient();

async function main() {
  const dataDir = process.argv[2] || './data';
  const absoluteDataDir = path.resolve(process.cwd(), dataDir);

  const { imported, skipped } = await importQuestionsFromDataDir(prisma, absoluteDataDir);
  console.log(`Ingesta completada correctamente. Imported: ${imported}, skipped: ${skipped}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
