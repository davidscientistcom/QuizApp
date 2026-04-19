import { redirect } from 'next/navigation';
import { getSessionUser, getUserStats } from '../actions';
import Link from 'next/link';

export default async function StatsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const stats = await getUserStats();

  // Aggregate stats per topic
  const topicStats: Record<string, { correct: number, wrong: number }> = {};
  stats.forEach(st => {
    const topicName = st.question.topic.name;
    if (!topicStats[topicName]) topicStats[topicName] = { correct: 0, wrong: 0 };
    topicStats[topicName].correct += st.correctCount;
    topicStats[topicName].wrong += st.wrongCount;
  });

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center">
      <header className="w-full max-w-4xl flex items-center justify-between py-6 px-4">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">Estadísticas de @{user.username}</h1>
        <Link href="/dashboard" className="text-sm font-medium text-gray-300 hover:text-white transition">Volver Dashboard</Link>
      </header>

      <main className="w-full max-w-4xl px-4 py-8">
        
        {Object.keys(topicStats).length === 0 ? (
          <div className="text-center text-gray-500 py-12">Aún no has practicado ningún tópico.</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {Object.entries(topicStats).map(([topic, res]) => {
              const total = res.correct + res.wrong;
              const ratio = Math.round((res.correct / (total || 1)) * 100);

              return (
                <div key={topic} className="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-xl">
                  <h3 className="text-xl font-semibold mb-6 text-indigo-300">{topic}</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm font-medium text-gray-400">
                      <span>Tasa de Acierto</span>
                      <span className={ratio > 70 ? 'text-green-400' : ratio > 40 ? 'text-yellow-400' : 'text-red-400'}>
                        {ratio}%
                      </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: `${ratio}%` }}></div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div className="bg-gray-900/50 p-4 rounded-lg flex flex-col items-center">
                        <span className="text-2xl font-bold text-green-400">{res.correct}</span>
                        <span className="text-xs text-gray-500 uppercase tracking-wider mt-1">Acertadas</span>
                      </div>
                      <div className="bg-gray-900/50 p-4 rounded-lg flex flex-col items-center">
                        <span className="text-2xl font-bold text-red-400">{res.wrong}</span>
                        <span className="text-xs text-gray-500 uppercase tracking-wider mt-1">Falladas</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
