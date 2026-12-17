'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { SUBJECTS } from '../lib/badges';

export default function Home() {
  const [list, setList] = useState(null);
  const [subject, setSubject] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let stale = false;
    let query = supabase.from('questions')
      .select('id, title, subject, accepted_answer_id, profiles(name), answers!answers_question_id_fkey(count)')
      .order('created_at', { ascending: false }).limit(50);
    if (subject) query = query.eq('subject', subject);
    if (search) query = query.ilike('title', `%${search}%`);
    query.then(({ data, error }) => {
      if (stale) return;
      setError(error ? error.message : '');
      setList(data ?? []);
    });
    return () => { stale = true; };
  }, [subject, search]);

  return (
    <>
      <h1>Doubts</h1>
      <div className="row">
        <input placeholder="Search doubts" aria-label="Search doubts" value={search} onChange={e => setSearch(e.target.value)} />
        <select aria-label="Subject" value={subject} onChange={e => setSubject(e.target.value)}>
          <option value="">All subjects</option>
          {SUBJECTS.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      {error && <p className="error">Could not load doubts: {error}</p>}
      {list === null && <p>Loading…</p>}
      {list?.length === 0 && !error && <p>No doubts found. <Link href="/ask">Ask one.</Link></p>}
      {list?.map(q => (
        <Link key={q.id} href={`/q/${q.id}`} className="card">
          <strong>{q.title}</strong>
          <small>{q.subject} · {q.profiles?.name} · {q.answers[0].count} {q.answers[0].count === 1 ? 'answer' : 'answers'}{q.accepted_answer_id ? ' · ✅ Solved' : ''}</small>
        </Link>
      ))}
    </>
  );
}
