'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/lib/definitions';
import { authenticateUser } from '@/app/actions';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCheck, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

type LoginFormProps = {
  users: User[];
};

export default function LoginForm({ users }: LoginFormProps) {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !pin) return;

    setIsAuthenticating(true);
    setError('');

    try {
      const result = await authenticateUser(selectedUserId, pin);
      
      if (result.success && result.user) {
        localStorage.setItem('userId', result.user.id);
        localStorage.setItem('userName', result.user.name);
        router.push('/');
      } else {
        setError('PIN incorrecto');
        setPin('');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const selectedUser = users.find(u => u.id === selectedUserId);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-lg"
    >
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 mb-4 bg-blue-600/10 px-4 py-2 rounded-full border border-blue-600/20 shadow-lg">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span className="text-blue-400 text-[10px] font-black uppercase tracking-widest">Acceso de Jugadores</span>
        </div>
        <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
          QUE SE <span className="text-blue-600">JUEGA</span>
        </h1>
        <p className="text-gray-500 text-sm font-medium mt-2">Seleccioná tu perfil para continuar</p>
      </div>

      <div className="glass border-white/5 p-10 rounded-[40px] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-600 to-transparent"></div>
        
        <form onSubmit={handleLogin} className="relative z-10 space-y-8">
          {/* User Selection Grid */}
          {!selectedUserId ? (
            <div className="grid grid-cols-2 gap-4">
              {users.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => setSelectedUserId(user.id)}
                  className="group flex flex-col items-center p-6 bg-white/5 border border-white/5 rounded-3xl hover:bg-white/10 hover:border-blue-500/30 transition-all active:scale-95 shadow-lg"
                >
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-xl font-black text-white shadow-xl mb-4 group-hover:scale-110 transition-transform">
                    {user.avatar || user.name[0].toUpperCase()}
                  </div>
                  <span className="text-white font-bold tracking-tight">{user.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div 
                key="pin-entry"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6 text-center"
              >
                <div className="flex flex-col items-center gap-4">
                   <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-black text-white shadow-[0_0_40px_rgba(37,99,235,0.4)]">
                    {selectedUser?.avatar || selectedUser?.name[0].toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{selectedUser?.name}</h3>
                    <button 
                      type="button"
                      onClick={() => { setSelectedUserId(''); setPin(''); setError(''); }}
                      className="text-[10px] uppercase font-black text-blue-400 hover:text-blue-300 tracking-widest mt-1"
                    >
                      Cambiar usuario
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">Ingresá tu PIN</label>
                  <input
                    type="password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="••••"
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-center text-2xl tracking-[1em] text-white focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all"
                    maxLength={4}
                    autoFocus
                    required
                  />
                  {error && (
                    <motion.p 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-[10px] font-bold uppercase tracking-wider"
                    >
                      {error}
                    </motion.p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isAuthenticating || pin.length < 4}
                  className={`w-full group flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:grayscale text-white font-black py-4 rounded-2xl shadow-xl transition-all active:scale-95`}
                >
                  {isAuthenticating ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span className="tracking-widest text-xs">ACCEDER</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </motion.div>
            </AnimatePresence>
          )}
        </form>
      </div>
      
      <p className="text-center mt-8 text-gray-600 text-[10px] font-bold uppercase tracking-[0.2em]">
        Que Se Juega &copy; 2026 • v2.0 Gamer Evolution
      </p>
    </motion.div>
  );
}