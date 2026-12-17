'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../lib/useUser';
import { SUBJECTS } from '../../lib/badges';

export default function Ask() {
  const user = useUser();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const row = Object.fromEntries(new FormData(e.target));
    const { data, error } = await supabase.from('questions').insert(row).select('id').single();
    if (error) { setBusy(false); return setMsg(error.message); }
    router.push(`/q/${data.id}`);
  }

  if (!user) return <p><Link href="/login">Sign in</Link> to ask a doubt.</p>;
  return (
    <form onSubmit={submit}>
      <h1>Ask a doubt</h1>
      <select name="subject" aria-label="Subject">{SUBJECTS.map(s => <option key={s}>{s}</option>)}</select>
      <input name="title" placeholder="Your question in one line" aria-label="Title" minLength={5} maxLength={150} required />
      <textarea name="body" placeholder="Details: what you tried, where you are stuck" aria-label="Details" rows={8} maxLength={5000} />
      <button disabled={busy}>Post doubt</button>
      {msg && <p className="error">{msg}</p>}
    </form>
  );
}
