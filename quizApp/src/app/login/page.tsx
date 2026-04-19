'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginUser, getActiveUsers } from '../actions';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [users, setUsers] = useState<{id: number, username: string}[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const router = useRouter();

  useEffect(() => {
    getActiveUsers()
      .then(setUsers)
      .catch(console.error)
      .finally(() => setLoadingUsers(false));
  }, []);

  const handleLogin = async (e?: React.FormEvent, selectedUser?: string) => {
    if (e) e.preventDefault();
    const targetUser = selectedUser || username;
    if (!targetUser.trim()) return;
    
    try {
      await loginUser(targetUser);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError((err as Error).message || 'Error occurred');
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-900 text-white">
      <div className="w-full max-w-md rounded-xl bg-gray-800 p-8 shadow-2xl">
        <h1 className="mb-2 text-3xl font-bold tracking-tight text-center">Quiz Trainer</h1>
        <p className="mb-6 text-sm text-gray-400 text-center">Entrena tu conocimiento mediante repetición dinámica</p>
        
        {error && <div className="mb-4 rounded bg-red-500/20 p-3 text-red-300 text-sm">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Nombre de Usuario a Registrar/Acceder</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-md border border-gray-700 bg-gray-900 px-4 py-2 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Introduce tu nombre (ej. deivit)"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none"
          >
            Acceder
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-700">
          <h2 className="text-sm font-medium text-gray-400 mb-4 text-center">O selecciona un usuario existente:</h2>
          {loadingUsers ? (
            <p className="text-sm text-center text-gray-500">Cargando...</p>
          ) : users.length === 0 ? (
            <p className="text-sm text-center text-gray-500">Ningún usuario todavía.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {users.map(u => (
                <button
                  key={u.id}
                  onClick={() => handleLogin(undefined, u.username)}
                  className="px-3 py-2 bg-gray-900 border border-gray-600 rounded-lg hover:border-blue-500 hover:bg-gray-700 transition"
                >
                  <span className="text-sm font-medium text-gray-200">@{u.username}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
