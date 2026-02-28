# Blueprint: Que Se Juega (Steam Voting App) - v2.1 Cloud Integration

## 1. Overview
"Que Se Juega" is a collaborative web application built with Next.js (App Router) for a group of friends to vote on the next Steam game to play. The **v2.1 Cloud Integration** update moves the data persistence from a local JSON file to **Firebase Firestore**, enabling seamless deployment to platforms like Vercel.

## 2. Implemented Features
- **Cloud Database (Firestore):** 
  - **Scalable:** Replaces `db.json` with a real-time, managed database.
  - **Persistence:** Data survives server restarts and redeploys.
  - **Atomic Updates:** Uses Firestore Transactions for voting to prevent race conditions.
- **Modern "Gamer" UI (v2.0):** 
  - SteamOS-inspired design with glassmorphism and animations.
- **User Experience (UX):**
  - **View on Steam:** Direct link to the Steam Store page.
  - **Categorías (Tags):** Automatic extraction of Steam genres.
- **Animations (Framer Motion):**
  - Fluid column transitions and interactive cards.

## 3. Technical Implementation
- **Framework:** Next.js 16 (App Router).
- **Database:** **Firebase Firestore** via `firebase-admin`.
- **Styling & Icons:** Tailwind CSS 4 + `lucide-react`.
- **Animations:** `framer-motion`.
- **Deployment Ready:** Configured for Vercel using environment variables for sensitive credentials.

## 4. Setup Instructions (Migration)
1.  **Firebase Credentials:** Obtain a Service Account Key (JSON) from the Firebase Console.
2.  **Environment Variables:** Add `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` to your environment (see `.env.example`).
3.  **Seed Data:** Run `node --env-file=.env scripts/seed.js` (or provide a JSON key path) to migrate your existing users and games to the cloud.

## 5. Future Considerations
- Implement real-time Firestore listeners (`onSnapshot`) for instant UI updates without polling.
- Add support for multiple "Vote Groups" or "Rooms".
