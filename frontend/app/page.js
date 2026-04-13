import { redirect } from 'next/navigation';

export default function Home() {
  // Secara otomatis melempar user dari root (/) ke /dashboard
  redirect('/dashboard');
}
