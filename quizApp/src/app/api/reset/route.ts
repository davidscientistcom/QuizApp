import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { resetDatabase } from '@/lib/dataLoader';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const dataDir = './data';
    const result = await resetDatabase(prisma, dataDir);
    return NextResponse.json({ status: 'ok', imported: result.imported });
  } catch (error) {
    console.error('[reset] error', error);
    return NextResponse.json({ status: 'error', message: (error as Error).message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
