'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

export default function Login() {
  const router = useRouter();
  const [signup, setSignup] = useState(false);
  const [msg, setMsg] = useState('');

  async function submit(e) {
    e.preventDefault();
    const { name, email, password } = Object.fromEntries(new FormData(e.target));
    const { data, error } = signup
      ? await supabase.auth.signUp({ email, password, options: { data: { name } } })
      : await supabase.auth.signInWithPassword({ email, password });
    if (error) return setMsg(error.message);
    if (!data.session) return setMsg('Check your email to confirm your account, then sign in.');
    router.push('/');
  }

  return (
    <form onSubmit={submit}>
      <h1>{signup ? 'Create account' : 'Sign in'}</h1>
      {signup && <input name="name" placeholder="Your name" aria-label="Your name" maxLength={40} required />}
      <input name="email" type="email" placeholder="Email" aria-label="Email" required />
      <input name="password" type="password" placeholder="Password (6+ characters)" aria-label="Password" minLength={6} required />
      <button>{signup ? 'Create account' : 'Sign in'}</button>
      <button type="button" className="link" onClick={() => { setSignup(!signup); setMsg(''); }}>
        {signup ? 'I already have an account' : 'New here? Create an account'}
      </button>
      {msg && <p className="error">{msg}</p>}
    </form>
  );
}
