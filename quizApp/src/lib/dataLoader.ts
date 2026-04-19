import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

export type RawQuestion = {
  id?: string;
  supertopic: string;
  topic: string;
  difficulty: number;
  question: string;
  answer: string;
  distractors: string[];
};

export function buildExternalId(question: RawQuestion): string {
  if (question.id && question.id.trim().length > 0) {
    return question.id.trim();
  }
  return `${question.supertopic}||${question.topic}||${question.question}`;
}

export async function getDataFiles(dataDir: string): Promise<string[]> {
  const absolute = path.resolve(process.cwd(), dataDir);
  if (!fs.existsSync(absolute)) return [];
  const files = await fs.promises.readdir(absolute);
  return files
    .filter((name) => name.toLowerCase().endsWith('.json'))
    .map((name) => path.join(absolute, name));
}

export async function loadQuestionsFromFile(filePath: string): Promise<RawQuestion[]> {
  const fileContent = await fs.promises.readFile(filePath, 'utf-8');
  const data = JSON.parse(fileContent);
  if (!Array.isArray(data)) {
    throw new Error(`Data file must contain an array: ${filePath}`);
  }

  return data.map((item, index) => {
    if (typeof item !== 'object' || item === null) {
      throw new Error(`Invalid question data at index ${index} in ${filePath}`);
    }

    const raw = item as RawQuestion;
    if (!raw.supertopic || !raw.topic || !raw.question || !raw.answer || !raw.distractors) {
      throw new Error(`Missing required fields in question at index ${index} in ${filePath}`);
    }

    if (!Array.isArray(raw.distractors)) {
      throw new Error(`distractors must be an array in question at index ${index} in ${filePath}`);
    }

    return raw;
  });
}

export async function importQuestionsFromDataDir(prisma: PrismaClient, dataDir: string): Promise<{ imported: number; skipped: number }> {
  const files = await getDataFiles(dataDir);
  let imported = 0;
  let skipped = 0;

  for (const file of files) {
    const questions = await loadQuestionsFromFile(file);
    for (const raw of questions) {
      const externalId = buildExternalId(raw);
      const existing = await prisma.question.findUnique({ where: { externalId } });
      if (existing) {
        skipped += 1;
        continue;
      }

      let superTopic = await prisma.superTopic.findUnique({ where: { name: raw.supertopic } });
      if (!superTopic) {
        superTopic = await prisma.superTopic.create({ data: { name: raw.supertopic } });
      }

      let topic = await prisma.topic.findUnique({ where: { name: raw.topic } });
      if (!topic) {
        topic = await prisma.topic.create({ data: { name: raw.topic, superTopicId: superTopic.id } });
      }

      await prisma.question.create({
        data: {
          text: raw.question,
          answer: raw.answer,
          distractors: JSON.stringify(raw.distractors),
          difficulty: raw.difficulty,
          topicId: topic.id,
          externalId,
        },
      });
      imported += 1;
    }
  }

  return { imported, skipped };
}

export async function resetDatabase(prisma: PrismaClient, dataDir: string): Promise<{ imported: number }> {
  await prisma.userProgress.deleteMany();
  await prisma.question.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.superTopic.deleteMany();

  const { imported } = await importQuestionsFromDataDir(prisma, dataDir);
  return { imported };
}
