import { redirect } from 'next/navigation';
import { getSessionUser, getTopicsTree, logoutUser } from '../actions';
import Link from 'next/link';
import DashboardClient from './DashboardClient';

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const superTopics = await getTopicsTree();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">Quiz SOM · SMR</p>
            <h1 className="mt-1 text-2xl font-semibold text-white">Elige qué practicar</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
            <Link
              href="/stats"
              className="rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 transition hover:border-cyan-400 hover:text-white"
            >
              Estadísticas
            </Link>
            <span className="text-slate-500">@{user.username}</span>
            <form
              action={async () => {
                'use server';
                await logoutUser();
                redirect('/login');
              }}
            >
              <button
                type="submit"
                className="rounded-full bg-rose-500/15 px-4 py-2 text-rose-300 transition hover:bg-rose-500/30 hover:text-white"
              >
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>

      <DashboardClient superTopics={superTopics} />
    </div>
  );
}
