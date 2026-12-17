'use client';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { useUser } from '../lib/useUser';

export default function Nav() {
  const user = useUser();
  return (
    <nav>
      <Link href="/" className="brand">DoubtCircle</Link>
      <Link href="/ask">Ask</Link>
      <Link href="/leaderboard">Leaderboard</Link>
      {user
        ? <button className="link" onClick={() => supabase.auth.signOut()}>Sign out</button>
        : <Link href="/login">Sign in</Link>}
    </nav>
  );
}
