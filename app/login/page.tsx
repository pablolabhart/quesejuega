import { getUsers } from '@/lib/data';
import LoginForm from '@/components/LoginForm';

export default async function LoginPage() {
  const users = await getUsers();

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <LoginForm users={users} />
    </main>
  );
}