import { redirect } from 'next/navigation';
import { getSessionUser } from './actions';

export default async function Home() {
  const user = await getSessionUser();
  if (user) {
    redirect('/dashboard');
  } else {
    redirect('/login');
  }
}
