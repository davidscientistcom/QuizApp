'use client';

import { useState } from 'react';
import Link from 'next/link';

type Topic = {
  id: number;
  name: string;
  _count: { questions: number };
};

type SuperTopic = {
  id: number;
  name: string;
  topics: Topic[];
};

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function SupertopicCard({ st, defaultOpen }: { st: SuperTopic; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const totalQuestions = st.topics.reduce((sum, t) => sum + t._count.questions, 0);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden">
      {/* Header — colapsable */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-800/50"
      >
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-white">{st.name}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {st.topics.length} subtema{st.topics.length !== 1 ? 's' : ''} · {totalQuestions} preguntas
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Link
            href={`/practice?supertopicId=${st.id}`}
            onClick={(e) => e.stopPropagation()}
            className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500 hover:text-slate-950"
          >
            Practicar todo
          </Link>
          <span className="text-slate-500">
            <ChevronIcon open={open} />
          </span>
        </div>
      </button>

      {/* Topics list */}
      {open && (
        <div className="border-t border-slate-800 px-3 pb-3 pt-2">
          <div className="space-y-1">
            {st.topics.map((t) => (
              <Link
                key={t.id}
                href={`/practice?topicId=${t.id}`}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-sm transition hover:bg-slate-800"
              >
                <span className="text-slate-200">{t.name}</span>
                <span className="ml-3 shrink-0 text-xs text-slate-500">{t._count.questions} q</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardClient({ superTopics }: { superTopics: SuperTopic[] }) {
  const totalQuestions = superTopics.reduce(
    (sum, st) => sum + st.topics.reduce((s, t) => s + t._count.questions, 0),
    0
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Hero CTA */}
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-widest text-cyan-400/80">Modo Todo</p>
          <p className="mt-1 text-2xl font-semibold text-white">Repaso completo del temario</p>
          <p className="mt-1 text-sm text-slate-400">
            {superTopics.length} bloques · {totalQuestions} preguntas en total
          </p>
        </div>
        <Link
          href="/practice?topic=all"
          className="inline-flex shrink-0 items-center justify-center rounded-full bg-cyan-500 px-7 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          Practicar todo
        </Link>
      </div>

      {/* Grid of supertopics */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {superTopics.map((st, i) => (
          <SupertopicCard key={st.id} st={st} defaultOpen={i < 2} />
        ))}
      </div>
    </div>
  );
}
