export type User = {
  id: string;
  name: string;
  pin: string; // Stored as plain text for this simple app
  avatar: string;
};

export type GameStatus = 'proposed' | 'selected';

export type Game = {
  id: string;
  url: string;
  title: string;
  image: string;
  description: string;
  reviewSummary?: string; // e.g., "Very Positive"
  reviewCount?: string;   // e.g., "12,345"
  genres?: string[];      // e.g., ["Action", "Indie"]
  addedBy: string; // userId
  votes: string[]; // array of userIds
  status: GameStatus;
  createdAt: string; // ISO date string
};
