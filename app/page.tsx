import { getGames, getUsers } from '@/lib/data';
import Dashboard from '@/components/Dashboard';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const games = await getGames();
  const users = await getUsers();

  return (
    <div className="min-h-screen">
      <Dashboard initialGames={games} users={users} />
    </div>
  );
}