'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Game, User } from '@/lib/definitions';
import { toggleVote, deleteGame } from '@/app/actions';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, ExternalLink, ThumbsUp, ThumbsDown, Users } from 'lucide-react';

type GameCardProps = {
  game: Game;
  currentUserId: string;
  users: User[];
};

export default function GameCard({ game, currentUserId, users }: GameCardProps) {
  const [isVoting, setIsVoting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  
  const hasVoted = game.votes.includes(currentUserId);
  const isSelected = game.status === 'selected';
  const isOwner = game.addedBy === currentUserId;

  const handleVote = async () => {
    if (isVoting) return;
    setIsVoting(true);
    try {
      await toggleVote(game.id, currentUserId);
      router.refresh();
    } catch (err) {
      console.error('Error al votar:', err);
    } finally {
      setIsVoting(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDeleting) return;
    
    const confirmación = window.confirm(`¿Estás seguro de que querés borrar "${game.title}"?`);
    if (!confirmación) return;
    
    setIsDeleting(true);
    try {
      const result = await deleteGame(game.id, currentUserId);
      if (result.success) {
        router.refresh();
      } else {
        alert(result.message || 'Error al borrar');
        setIsDeleting(false);
      }
    } catch (err) {
      console.error('Error en handleDelete:', err);
      alert('Error de conexión');
      setIsDeleting(false);
    }
  };

  const voters = game.votes.map(voteId => users.find(u => u.id === voteId)).filter(Boolean) as User[];

  const getReviewColor = (summary?: string) => {
    if (!summary) return 'text-gray-400';
    const s = summary.toLowerCase();
    if (s.includes('positiva')) return 'text-blue-400';
    if (s.includes('negativa')) return 'text-red-400';
    if (s.includes('variadas')) return 'text-yellow-400';
    return 'text-gray-300';
  };

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className={`group relative flex flex-col h-full rounded-2xl border transition-all duration-500 overflow-hidden ${
        isSelected 
          ? 'bg-green-600/5 border-green-500/30 shadow-[0_20px_50px_rgba(34,197,94,0.1)]' 
          : 'bg-surface border-white/5 hover:border-white/20 shadow-2xl'
      }`}
    >
      {/* Botón Borrar (Solo para el dueño) */}
      {isOwner && (
        <button
          type="button"
          onClick={handleDelete}
          disabled={isDeleting}
          className="absolute top-3 right-3 z-30 p-2 bg-red-600/80 hover:bg-red-600 text-white rounded-xl shadow-lg backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all active:scale-95 disabled:opacity-50"
          title="Borrar Juego"
        >
          {isDeleting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
        </button>
      )}

      {/* Imagen con Gradiente */}
      <div className="relative h-44 w-full overflow-hidden bg-black/40">
        {game.image ? (
          <Image
            src={game.image}
            alt={game.title}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-700 opacity-80 group-hover:opacity-100"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-700 font-bold uppercase tracking-tighter italic">Sin Imagen</div>
        )}
        
        {/* Overlay Superior con Botón Steam */}
        <div className="absolute top-3 left-3 z-20">
          <a 
            href={game.url} 
            target="_blank" 
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2 px-3 py-1.5 bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/10 rounded-lg text-[10px] font-bold text-white uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
          >
            <ExternalLink className="w-3 h-3 text-blue-400" />
            Steam Store
          </a>
        </div>

        {/* Review Badge Overlay (Bottom) */}
        {game.reviewSummary && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent px-4 pb-3 pt-10 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
               <span className={`text-[10px] font-black uppercase tracking-wider ${getReviewColor(game.reviewSummary)}`}>
                {game.reviewSummary}
              </span>
            </div>
            {game.reviewCount && <span className="text-[10px] text-gray-400 font-mono font-bold">({game.reviewCount})</span>}
          </div>
        )}
      </div>
      
      {/* Contenido */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-lg font-black leading-tight text-white mb-2 line-clamp-1 group-hover:text-blue-400 transition-colors" title={game.title}>
          {game.title}
        </h3>
        
        {/* Categorías */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {game.genres && game.genres.length > 0 ? (
            game.genres.map((tag) => (
              <span key={tag} className="px-2 py-0.5 bg-white/5 border border-white/5 rounded text-[9px] text-gray-400 font-bold uppercase tracking-tighter">
                {tag}
              </span>
            ))
          ) : (
            <span className="text-[9px] text-gray-600 font-bold uppercase">Sin tags</span>
          )}
        </div>

        <p className="text-gray-500 text-xs mb-6 line-clamp-2 h-8 leading-relaxed font-medium">
          {game.description}
        </p>
        
        <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
          {/* Votantes */}
          <div className="flex items-center">
             <div className="flex -space-x-2 mr-3">
                {voters.slice(0, 3).map((voter) => (
                  <div 
                    key={voter.id} 
                    className="w-7 h-7 rounded-full bg-gradient-to-tr from-gray-700 to-gray-800 border-2 border-surface flex items-center justify-center text-[9px] font-black text-white uppercase shadow-lg"
                    title={voter.name}
                  >
                    {voter.avatar || voter.name[0]}
                  </div>
                ))}
                {voters.length > 3 && (
                  <div className="w-7 h-7 rounded-full bg-blue-600 border-2 border-surface flex items-center justify-center text-[9px] font-black text-white shadow-lg">
                    +{voters.length - 3}
                  </div>
                )}
             </div>
             {voters.length > 0 ? (
               <div className="flex flex-col">
                  <span className="text-[9px] font-black text-blue-400 uppercase leading-none">{voters.length} Votos</span>
                  <span className="text-[8px] text-gray-600 uppercase font-bold tracking-tighter">Acumulados</span>
               </div>
             ) : (
               <span className="text-[9px] text-gray-600 font-bold uppercase italic">Sin votos</span>
             )}
          </div>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleVote();
            }}
            disabled={isVoting}
            className={`relative overflow-hidden px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl group/btn ${
              hasVoted
                ? 'bg-red-600/10 border border-red-500/50 text-red-500 hover:bg-red-600 hover:text-white'
                : 'bg-blue-600 text-white hover:bg-blue-500 hover:shadow-blue-500/20'
            } ${isVoting ? 'opacity-50 cursor-wait' : 'active:scale-90'}`}
          >
            <div className="flex items-center gap-2">
              {isVoting ? (
                 <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              ) : hasVoted ? (
                <>
                  <ThumbsDown className="w-3 h-3" />
                  <span>Quitar</span>
                </>
              ) : (
                <>
                  <ThumbsUp className="w-3 h-3" />
                  <span>Votar</span>
                </>
              )}
            </div>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
