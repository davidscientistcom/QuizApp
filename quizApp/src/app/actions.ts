'use server';

import { PrismaClient } from '@prisma/client';
import { cookies } from 'next/headers';

const prisma = new PrismaClient();

export async function loginUser(username: string) {
  let user = await prisma.user.findUnique({
    where: { username },
  });

  if (!user) {
    user = await prisma.user.create({
      data: { username },
    });
  } else if (!user.isActive) {
    throw new Error('Usuario desactivado');
  }

  cookies().set({ name: 'userId', value: user.id.toString(), path: '/' });
  return user;
}

export async function logoutUser() {
  cookies().delete('userId');
}

export async function getSessionUser() {
  const userId = cookies().get('userId')?.value;
  if (!userId) return null;
  return await prisma.user.findUnique({ where: { id: parseInt(userId) } });
}

export async function getTopicsTree() {
  return await prisma.superTopic.findMany({
    include: {
      topics: {
        include: {
          _count: { select: { questions: true } },
        },
        orderBy: { name: 'asc' },
      },
    },
    orderBy: { name: 'asc' },
  });
}

export async function getTopicIdsBySupertopic(supertopicId: number): Promise<number[]> {
  const topics = await prisma.topic.findMany({
    where: { superTopicId: supertopicId },
    select: { id: true },
  });
  return topics.map((t) => t.id);
}

// Spaced repetition & Weighted random selection
export async function getNextQuestion(topicIds?: number[]) {
  const user = await getSessionUser();
  if (!user) throw new Error('No autorizado');

  const where = topicIds && topicIds.length > 0 ? { topicId: { in: topicIds } } : undefined;
  const questions = await prisma.question.findMany({
    where,
    include: {
      progress: {
        where: { userId: user.id },
      },
    },
  });

  if (questions.length === 0) return null;

  // Calculate weights: higher weight = more likely to be picked
  // Weight Formula: baseline 10 + (wrong * 5) - (correct * 2)
  // Ensures heavily failed questions are asked often
  const weightedQuestions = questions.map((q) => {
    const prog = q.progress[0];
    let weight = 10; // Base probability 
    if (prog) {
      weight += prog.wrongCount * 5;
      weight -= prog.correctCount * 2;
    }
    // minimal weight is 1 so it can always randomly appear eventually
    if (weight < 1) weight = 1;

    return { ...q, weight };
  });

  // Weighted random algorithm
  const totalWeight = weightedQuestions.reduce((sum, q) => sum + q.weight, 0);
  let randomVal = Math.random() * totalWeight;

  let selectedQuestion = weightedQuestions[0];
  for (const q of weightedQuestions) {
    randomVal -= q.weight;
    if (randomVal <= 0) {
      selectedQuestion = q;
      break;
    }
  }

  // Shuffle options A, B, C, D
  const distractors = JSON.parse(selectedQuestion.distractors);
  // Pick random distractors if there are more than 3
  const shuffledDistractors = distractors.sort(() => 0.5 - Math.random()).slice(0, 3);
  
  const allOptions = [...shuffledDistractors, selectedQuestion.answer];
  allOptions.sort(() => 0.5 - Math.random()); // Mix correct answer seamlessly

  return {
    id: selectedQuestion.id,
    text: selectedQuestion.text,
    options: allOptions,
    difficulty: selectedQuestion.difficulty,
  };
}

export async function submitAnswer(questionId: number, selectedAnswer: string) {
  const user = await getSessionUser();
  if (!user) throw new Error('No autorizado');

  const question = await prisma.question.findUnique({ where: { id: questionId } });
  if (!question) throw new Error('Pregunta no encontrada');

  const isCorrect = question.answer === selectedAnswer;

  const existingProgress = await prisma.userProgress.findUnique({
    where: {
      userId_questionId: {
        userId: user.id,
        questionId: question.id,
      },
    },
  });

  if (existingProgress) {
    await prisma.userProgress.update({
      where: { id: existingProgress.id },
      data: {
        correctCount: isCorrect ? existingProgress.correctCount + 1 : existingProgress.correctCount,
        wrongCount: !isCorrect ? existingProgress.wrongCount + 1 : existingProgress.wrongCount,
        lastAttemptAt: new Date(),
      },
    });
  } else {
    await prisma.userProgress.create({
      data: {
        userId: user.id,
        questionId: question.id,
        correctCount: isCorrect ? 1 : 0,
        wrongCount: !isCorrect ? 1 : 0,
        lastAttemptAt: new Date(),
      },
    });
  }

  return { isCorrect, correctAnswer: question.answer };
}

export async function getUserStats() {
  const user = await getSessionUser();
  if (!user) throw new Error('No autorizado');

  const progress = await prisma.userProgress.findMany({
    where: { userId: user.id },
    include: {
      question: {
        include: { topic: true }
      }
    }
  });

  return progress;
}

export async function getActiveUsers() {
  return await prisma.user.findMany({
    where: { isActive: true },
    select: { id: true, username: true },
    orderBy: { createdAt: 'desc' }
  });
}
