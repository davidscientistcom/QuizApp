import { redirect } from 'next/navigation';
import { getSessionUser, getTopicsTree, logoutUser } from '../actions';
import Link from 'next/link';

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const superTopics = await getTopicsTree();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">Quiz Trainer</p>
            <h1 className="mt-2 text-4xl font-semibold text-white">Elige qué practicar</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
            <Link href="/stats" className="rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 transition hover:border-cyan-400 hover:text-white">
              Estadísticas
            </Link>
            <span className="text-slate-500">@{user.username}</span>
            <form action={async () => { 'use server'; await logoutUser(); redirect('/login'); }}>
              <button type="submit" className="rounded-full bg-rose-500/15 px-4 py-2 text-rose-300 transition hover:bg-rose-500/30 hover:text-white">
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[2rem] border border-slate-800 bg-slate-900/95 p-8 shadow-2xl shadow-slate-950/20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">Comandos</p>
                <h2 className="mt-3 text-4xl font-semibold text-white">Modo Todo</h2>
                <p className="mt-3 max-w-2xl text-slate-400">Carga todas las preguntas del quiz. Ideal para repasar todo el contenido sin filtrar.</p>
              </div>
              <Link
                href="/practice?topic=all"
                className="inline-flex items-center justify-center rounded-full bg-cyan-500 px-7 py-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                Practicar Todo
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                <p className="text-base font-semibold text-white">Cobertura completa</p>
                <p className="mt-2 text-sm text-slate-400">Todas las preguntas cargadas desde los archivos JSON.</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                <p className="text-base font-semibold text-white">Carga incremental</p>
                <p className="mt-2 text-sm text-slate-400">Al añadir nuevos JSON a <code className="rounded bg-slate-900 px-1 py-0.5 text-xs text-slate-300">data/</code>, se importan automáticamente.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-800 bg-slate-900/95 p-8 shadow-2xl shadow-slate-950/20">
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">Subtemas disponibles</p>
            <h3 className="mt-4 text-3xl font-semibold text-white">Selecciona por tema</h3>
            <div className="mt-8 space-y-5">
              {superTopics.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/80 p-8 text-center text-slate-500">
                  No hay subtemas cargados en la base de datos.
                </div>
              ) : (
                <div className="space-y-5">
                  {superTopics.map((st) => (
                    <div key={st.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                      <div className="mb-4 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-lg font-semibold text-white">{st.name}</p>
                          <p className="text-sm text-slate-500">{st.topics.length} subtema{st.topics.length === 1 ? '' : 's'}</p>
                        </div>
                        <span className="rounded-full bg-slate-900 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-400">Comandos</span>
                      </div>
                      <div className="grid gap-3">
                        {st.topics.map((t) => (
                          <Link
                            key={t.id}
                            href={`/practice?topicId=${t.id}`}
                            className="flex items-center justify-between rounded-3xl border border-slate-800 bg-slate-900/90 px-5 py-4 text-sm text-slate-200 transition hover:border-cyan-500/40 hover:bg-slate-900"
                          >
                            <div>
                              <p className="font-medium text-white">{t.name}</p>
                            </div>
                            <span className="rounded-full bg-cyan-500 px-3 py-1 text-xs font-semibold text-slate-950">Practicar</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
