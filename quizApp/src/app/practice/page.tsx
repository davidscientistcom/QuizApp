import { redirect } from 'next/navigation';
import { getSessionUser, getTopicIdsBySupertopic } from '../actions';
import PracticeClient from './PracticeClient';
import Link from 'next/link';

export default async function PracticePage({
  searchParams,
}: {
  searchParams: { topicId?: string; topic?: string; supertopicId?: string };
}) {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  let topicIds: number[] | undefined;
  let label = 'Todas las preguntas';

  if (searchParams.topic === 'all') {
    // All questions — topicIds stays undefined
  } else if (searchParams.supertopicId) {
    const sid = parseInt(searchParams.supertopicId);
    topicIds = await getTopicIdsBySupertopic(sid);
    label = 'Tema completo';
    if (topicIds.length === 0) redirect('/dashboard');
  } else if (searchParams.topicId) {
    const tid = parseInt(searchParams.topicId);
    if (!tid) redirect('/dashboard');
    topicIds = [tid];
    label = 'Subtema';
  } else {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="w-full flex flex-col gap-4 border-b border-slate-800 bg-slate-900/95 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">Entrenamiento Activo</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">{label}</h1>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center rounded-full bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
        >
          Abandonar
        </Link>
      </header>

      <main className="flex-1 px-4 py-8">
        <PracticeClient topicIds={topicIds} />
      </main>
    </div>
  );
}
