'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { badge } from '../../lib/badges';

export default function Leaderboard() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    supabase.from('profiles').select('id, name, points').order('points', { ascending: false }).limit(20)
      .then(({ data, error }) => { setRows(data ?? []); setError(error?.message ?? ''); });
  }, []);
  return (
    <>
      <h1>Top helpers</h1>
      {error && <p className="error">{error}</p>}
      {rows === null ? <p>Loading…</p> : (
        <ol>{rows.map(r => <li key={r.id}><strong>{r.name}</strong> · {r.points} points · {badge(r.points)}</li>)}</ol>
      )}
    </>
  );
}
