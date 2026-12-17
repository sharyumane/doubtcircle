# DoubtCircle

Students post doubts, others answer, helpers earn points and badges.

## Setup (free, about 15 minutes)

1. Install Node.js 20.9 or newer.
2. Create a free project at supabase.com.
3. In Supabase, open SQL Editor, paste all of `supabase/schema.sql`, and Run (once).
4. Copy `.env.example` to `.env.local`. Fill in the Project URL and the publishable (anon) key from your project's API settings. Never use the secret / service_role key.
5. For easy testing, turn off "Confirm email" under Authentication > Sign In / Providers > Email. Turn it back on before real users join.
6. In this folder run `npm install`, then `npm run dev`, and open http://localhost:3000

## Put it online

1. Push this folder to a GitHub repository.
2. On vercel.com choose "Add New Project" and import the repository.
3. Add the two variables from `.env.local` in the project's Environment Variables, then Deploy.
4. In Supabase, under Authentication > URL Configuration, set Site URL to your Vercel address.

## Try it

Make two accounts (use a private window for the second). Ask with one, answer with the other,
then upvote and accept. The helper should have 30 points; the asker 2.

## Moderation

Reports appear in the `reports` table in Supabase's Table Editor. Delete the bad answer from `answers`.

## Not built yet

Photo uploads, Google sign-in, password reset, editing or deleting your own posts.
