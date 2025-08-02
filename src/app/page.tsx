import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/voice-input');
  return null;
}
