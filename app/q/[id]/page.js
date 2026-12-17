'use client';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../lib/useUser';
import { badge } from '../../../lib/badges';

export default function Question() {
  const { id } = useParams();
  const user = useUser();
  const [q, setQ] = useState(undefined);
  const [answers, setAnswers] = useState([]);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const [question, replies] = await Promise.all([
      supabase.from('questions').select('*, profiles(name)').eq('id', id).maybeSingle(),
      supabase.from('answers').select('*, profiles!answers_author_id_fkey(name, points), votes(user_id)').eq('question_id', id).order('created_at'),
    ]);
    setQ(question.data);
    setAnswers(replies.data ?? []);
    const error = question.error || replies.error;
    if (error) setMsg(error.message);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function run(request, success = '') {
    const { error } = await request;
    setMsg(error ? error.message : success);
    await load();
    return !error;
  }

  async function reply(e) {
    e.preventDefault();
    const form = e.target;
    const ok = await run(supabase.from('answers').insert({ question_id: Number(id), body: form.body.value }));
    if (ok) form.reset();
  }

  if (q === undefined) return <p>Loading…</p>;
  if (q === null) return <p>Doubt not found. {msg}</p>;
  const mine = user?.id === q.author_id;
  const sorted = [...answers].sort((a, b) =>
    (b.id === q.accepted_answer_id) - (a.id === q.accepted_answer_id) || b.votes.length - a.votes.length);

  return (
    <>
      <h1>{q.title}</h1>
      <small>{q.subject} · asked by {q.profiles?.name}</small>
      <p className="body">{q.body}</p>
      <h2>{answers.length} {answers.length === 1 ? 'answer' : 'answers'}</h2>
      {msg && <p className="error" role="status">{msg}</p>}
      {sorted.map(a => {
        const voted = a.votes.some(v => v.user_id === user?.id);
        const accepted = a.id === q.accepted_answer_id;
        return (
          <article key={a.id} className={accepted ? 'card accepted' : 'card'}>
            {accepted && <strong>✅ Accepted answer</strong>}
            <p className="body">{a.body}</p>
            <small>{a.profiles?.name} · {badge(a.profiles?.points ?? 0)} · {a.profiles?.points} points</small>
            <div className="row">
              <button disabled={!user || user.id === a.author_id} aria-pressed={voted}
                onClick={() => run(voted
                  ? supabase.from('votes').delete().match({ answer_id: a.id, user_id: user.id })
                  : supabase.from('votes').insert({ answer_id: a.id }))}>
                ▲ {a.votes.length}
              </button>
              {mine && <button onClick={() => run(supabase.from('questions')
                .update({ accepted_answer_id: accepted ? null : a.id }).eq('id', q.id))}>
                {accepted ? 'Undo accept' : 'Accept'}
              </button>}
              {user && user.id !== a.author_id && <button className="link"
                onClick={() => run(supabase.from('reports').insert({ answer_id: a.id }), 'Reported. Thank you.')}>Report</button>}
            </div>
          </article>
        );
      })}
      {user ? (
        <form onSubmit={reply}>
          <textarea name="body" rows={5} placeholder="Explain your answer" aria-label="Your answer" minLength={2} maxLength={5000} required />
          <button>Post answer</button>
        </form>
      ) : <p><Link href="/login">Sign in</Link> to answer.</p>}
    </>
  );
}
