'use server';

import { revalidatePath } from 'next/cache';
import { Game, User } from '@/lib/definitions';
import { getUsers } from '@/lib/data';
import { db } from '@/lib/firebase-admin';
import * as cheerio from 'cheerio';
import crypto from 'crypto';
import admin from 'firebase-admin';

export async function authenticateUser(userId: string, pin: string): Promise<{ success: boolean; user?: User }> {
  const users = await getUsers();
  const user = users.find((u) => u.id === userId && u.pin === pin);
  
  if (user) {
    const { pin: _, ...safeUser } = user;
    return { success: true, user: safeUser as User };
  }
  
  return { success: false };
}

const REVIEW_TRANSLATIONS: Record<string, string> = {
  'Overwhelmingly Positive': 'Extremadamente positivas',
  'Very Positive': 'Muy positivas',
  'Positive': 'Positivas',
  'Mostly Positive': 'Mayormente positivas',
  'Mixed': 'Variadas',
  'Mostly Negative': 'Mayormente negativas',
  'Negative': 'Negativas',
  'Very Negative': 'Muy negativas',
  'Overwhelmingly Negative': 'Extremadamente negativas',
  'No Reviews': 'Sin reseñas'
};

function translateReview(summary: string): string {
  for (const [en, es] of Object.entries(REVIEW_TRANSLATIONS)) {
    if (summary.includes(en)) return es;
  }
  return summary;
}

export async function addGame(url: string, userId: string): Promise<{ success: boolean; message?: string }> {
  if (!url.startsWith('https://store.steampowered.com/app/')) {
    return { success: false, message: 'Link de Steam inválido.' };
  }

  try {
    const response = await fetch(url);
    const html = await response.text();
    const $ = cheerio.load(html);

    let title = $('meta[property="og:title"]').attr('content') || $('title').text() || 'Juego desconocido';
    title = title.replace(/ on Steam$/, '').replace(/^Save \d+% on /, '').replace(/ on Steam$/, '');
    
    const image = $('meta[property="og:image"]').attr('content') || '';
    const description = $('meta[property="og:description"]').attr('content') || '';

    let reviewSummary = $('.game_review_summary').first().text().trim() || 'No Reviews';
    let reviewCount = '';
    const reviewRow = $('.user_reviews_summary_row').filter((i, el) => {
      return $(el).find('.subtitle').text().includes('All Reviews');
    });

    if (reviewRow.length > 0) {
      reviewSummary = reviewRow.find('.game_review_summary').text().trim();
      const countText = reviewRow.find('.responsive_reviewdesc').text().trim();
      const match = countText.match(/([\d,]+)/);
      if (match) reviewCount = match[1];
    } else {
       const countEl = $('meta[itemprop="reviewCount"]');
       if (countEl.length) {
         reviewCount = countEl.attr('content') || '';
       }
    }

    reviewSummary = translateReview(reviewSummary);

    const genres: string[] = [];
    $('.app_tag').each((i, el) => {
      const tag = $(el).text().trim();
      if (tag && tag !== '+' && genres.length < 3) {
        genres.push(tag);
      }
    });

    const gameId = crypto.randomUUID();
    const newGame: Game = {
      id: gameId,
      url,
      title,
      image,
      description,
      reviewSummary,
      reviewCount,
      genres,
      addedBy: userId,
      votes: [],
      status: 'proposed',
      createdAt: new Date().toISOString(),
    };

    // Save to Firestore
    await db.collection('games').doc(gameId).set(newGame);

    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Failed to add game:', error);
    return { success: false, message: 'Error al obtener detalles del juego' };
  }
}

export async function deleteGame(gameId: string, userId: string): Promise<{ success: boolean; message?: string }> {
  try {
    const gameDoc = await db.collection('games').doc(gameId).get();
    
    if (!gameDoc.exists) {
      return { success: false, message: 'Juego no encontrado' };
    }

    const gameData = gameDoc.data() as Game;
    if (gameData.addedBy !== userId) {
      return { success: false, message: 'No tenés permiso para borrar este juego' };
    }

    await db.collection('games').doc(gameId).delete();
    
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('[SERVER] Internal error in deleteGame:', error);
    return { success: false, message: 'Error interno del servidor al borrar' };
  }
}

export async function toggleVote(gameId: string, userId: string): Promise<{ success: boolean }> {
  try {
    const gameRef = db.collection('games').doc(gameId);
    
    await db.runTransaction(async (transaction) => {
      const gameDoc = await transaction.get(gameRef);
      if (!gameDoc.exists) return;

      const game = gameDoc.data() as Game;
      const votes = game.votes || [];
      const hasVoted = votes.includes(userId);

      const newVotes = hasVoted
        ? votes.filter((id) => id !== userId)
        : [...votes, userId];

      const newStatus = newVotes.length >= 2 ? 'selected' : 'proposed';

      transaction.update(gameRef, { 
        votes: newVotes,
        status: newStatus 
      });
    });

    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error in toggleVote:', error);
    return { success: false };
  }
}
