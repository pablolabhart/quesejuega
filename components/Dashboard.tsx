'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Game, User } from '@/lib/definitions';
import { addGame } from '@/app/actions';
import GameCard from './GameCard';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Plus, Search, Trophy, ListTodo, Sparkles } from 'lucide-react';

type DashboardProps = {
  initialGames: Game[];
  users: User[];
};

export default function Dashboard({ initialGames, users }: DashboardProps) {
  const [games, setGames] = useState<Game[]>(initialGames);
  const [url, setUrl] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    const userName = localStorage.getItem('userName');
    if (!userId) {
      router.push('/login');
    } else {
      setCurrentUser({ id: userId, name: userName || 'User' });
    }
  }, [router]);

  useEffect(() => {
    setGames(initialGames);
  }, [initialGames]);

  useEffect(() => {
    const interval = setInterval(() => {
        router.refresh();
    }, 3000); 
    return () => clearInterval(interval);
  }, [router]);

  const handleAddGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !currentUser) return;
    
    setIsAdding(true);
    setError('');

    const result = await addGame(url, currentUser.id);
    
    if (result.success) {
      setUrl('');
      router.refresh();
    } else {
      setError(result.message || 'Error al obtener detalles');
    }
    
    setIsAdding(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    router.push('/login');
  };

  if (!currentUser) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <span className="text-gray-400 font-medium">Iniciando sesión...</span>
    </div>
  );

  const proposedGames = games.filter(g => g.status === 'proposed');
  const selectedGames = games.filter(g => g.status === 'selected');

  return (
    <div className="min-h-screen pb-20">
      {/* Header Glassmorphism */}
      <header className="sticky top-0 z-40 glass border-b border-white/5 shadow-2xl backdrop-blur-xl mb-10">
        <div className="max-w-6xl mx-auto px-4 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2 rounded-lg shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-white uppercase italic">
                Que Se <span className="text-blue-500">Juega</span>
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold">
                Gaming Consensus App
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden sm:block text-right">
              <p className="text-xs text-gray-500 font-medium">Bienvenido</p>
              <p className="text-sm text-white font-bold">{currentUser.name}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="group flex items-center gap-2 px-4 py-2 rounded-full hover:bg-white/5 transition-all text-gray-400 hover:text-white border border-transparent hover:border-white/10"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4">
        {/* Modern Search/Add Section */}
        <section className="mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface/50 border border-white/5 p-8 rounded-3xl backdrop-blur-sm relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-blue-600/10 rounded-full blur-[60px] group-hover:bg-blue-600/20 transition-all"></div>
            
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <Plus className="w-6 h-6 text-blue-500" />
                Proponer un Juego
              </h2>
              <p className="text-gray-400 text-sm mb-6">Pegá el link de Steam y nosotros nos encargamos del resto.</p>
              
              <form onSubmit={handleAddGame} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://store.steampowered.com/app/..."
                    className="w-full bg-black/40 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-gray-600"
                    required
                    disabled={isAdding}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isAdding}
                  className={`group px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 active:scale-95 ${isAdding ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isAdding ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>AGREGAR</span>
                      <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                    </>
                  )}
                </button>
              </form>
              {error && (
                <motion.p 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="text-red-400 text-xs mt-3 font-medium bg-red-400/10 border border-red-400/20 px-4 py-2 rounded-lg inline-block"
                >
                  {error}
                </motion.p>
              )}
            </div>
          </motion.div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Column 1: Proposed */}
          <section>
            <div className="flex items-center justify-between mb-8 px-2">
              <div className="flex items-center gap-3">
                <div className="bg-blue-600/10 p-2.5 rounded-xl border border-blue-600/20">
                  <ListTodo className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">Propuestas</h3>
                  <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Votá para avanzar</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-blue-600/20 rounded-full text-blue-400 text-xs font-black border border-blue-600/20">
                {proposedGames.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <AnimatePresence mode="popLayout">
                {proposedGames.length === 0 ? (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-gray-600 italic text-center py-10 border-2 border-dashed border-white/5 rounded-3xl"
                  >
                    No hay propuestas todavía...
                  </motion.p>
                ) : (
                  proposedGames.map((game) => (
                    <motion.div
                      key={game.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                    >
                      <GameCard game={game} currentUserId={currentUser.id} users={users} />
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* Column 2: Selected */}
          <section>
            <div className="flex items-center justify-between mb-8 px-2">
              <div className="flex items-center gap-3">
                <div className="bg-green-600/10 p-2.5 rounded-xl border border-green-600/20">
                  <Trophy className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">¡Se Baja!</h3>
                  <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Consenso alcanzado</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-green-600/20 rounded-full text-green-400 text-xs font-black border border-green-600/20">
                {selectedGames.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <AnimatePresence mode="popLayout">
                {selectedGames.length === 0 ? (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-gray-600 italic text-center py-10 border-2 border-dashed border-white/5 rounded-3xl"
                  >
                    Nada seleccionado todavía.
                  </motion.p>
                ) : (
                  selectedGames.map((game) => (
                    <motion.div
                      key={game.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                    >
                      <GameCard game={game} currentUserId={currentUser.id} users={users} />
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
