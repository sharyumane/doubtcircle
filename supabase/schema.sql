-- DoubtCircle schema. Run once in Supabase: SQL Editor > New query > paste > Run.

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  points int not null default 0
);
create table questions (
  id bigint generated always as identity primary key,
  author_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  subject text not null check (char_length(subject) between 1 and 30),
  title text not null check (char_length(title) between 5 and 150),
  body text not null default '' check (char_length(body) <= 5000),
  accepted_answer_id bigint,
  created_at timestamptz not null default now()
);
create table answers (
  id bigint generated always as identity primary key,
  question_id bigint not null references questions(id) on delete cascade,
  author_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  body text not null check (char_length(body) between 2 and 5000),
  created_at timestamptz not null default now()
);
alter table questions add foreign key (accepted_answer_id) references answers(id) on delete set null;
create table votes (
  answer_id bigint not null references answers(id) on delete cascade,
  user_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  primary key (answer_id, user_id)
);
create table reports (
  id bigint generated always as identity primary key,
  answer_id bigint not null references answers(id) on delete cascade,
  user_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (answer_id, user_id)
);

-- Create a profile whenever someone signs up
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, name)
  values (new.id, left(coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), 'Student'), 40));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- Points are always recalculated from the data, so they cannot drift
create function refresh_points(uid uuid) returns void language sql security definer set search_path = public as $$
  update profiles set points =
      10 * (select count(*) from votes v join answers a on a.id = v.answer_id where a.author_id = uid)
    + 20 * (select count(*) from questions q join answers a on a.id = q.accepted_answer_id
            where a.author_id = uid and q.author_id <> uid)
    +  2 * (select count(*) from questions q join answers a on a.id = q.accepted_answer_id
            where q.author_id = uid and a.author_id <> uid)
  where id = uid;
$$;

create function on_vote() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform refresh_points(a.author_id) from answers a where a.id = coalesce(new.answer_id, old.answer_id);
  return null;
end $$;
create trigger votes_points after insert or delete on votes for each row execute function on_vote();

create function check_accept() returns trigger language plpgsql set search_path = public as $$
begin
  if new.accepted_answer_id is not null and not exists
     (select 1 from answers where id = new.accepted_answer_id and question_id = new.id) then
    raise exception 'That answer belongs to another question';
  end if;
  return new;
end $$;
create trigger questions_check_accept before update of accepted_answer_id on questions
  for each row execute function check_accept();

create function on_accept() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    perform refresh_points(author_id) from answers where id in (old.accepted_answer_id, new.accepted_answer_id);
    perform refresh_points(new.author_id);
  else
    perform refresh_points(old.author_id);
  end if;
  return null;
end $$;
create trigger questions_points after update of accepted_answer_id or delete on questions
  for each row execute function on_accept();

create function on_answer_delete() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform refresh_points(old.author_id);
  return null;
end $$;
create trigger answers_points after delete on answers for each row execute function on_answer_delete();

revoke execute on function refresh_points(uuid) from public, anon, authenticated;

-- Security: what each user is allowed to do
alter table profiles  enable row level security;
alter table questions enable row level security;
alter table answers   enable row level security;
alter table votes     enable row level security;
alter table reports   enable row level security;

revoke all on profiles, questions, answers, votes, reports from anon, authenticated;
grant select on profiles, questions, answers, votes to anon, authenticated;
grant insert (subject, title, body) on questions to authenticated;
grant update (accepted_answer_id) on questions to authenticated;
grant insert (question_id, body) on answers to authenticated;
grant insert (answer_id) on votes to authenticated;
grant delete on votes to authenticated;
grant insert (answer_id) on reports to authenticated;

create policy read_profiles  on profiles  for select using (true);
create policy read_questions on questions for select using (true);
create policy read_answers   on answers   for select using (true);
create policy read_votes     on votes     for select using (true);
create policy ask    on questions for insert to authenticated with check (author_id = auth.uid());
create policy accept on questions for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy reply  on answers   for insert to authenticated with check (author_id = auth.uid());
create policy vote   on votes     for insert to authenticated with check (
  user_id = auth.uid() and not exists (select 1 from answers a where a.id = answer_id and a.author_id = auth.uid()));
create policy unvote on votes     for delete to authenticated using (user_id = auth.uid());
create policy report on reports   for insert to authenticated with check (user_id = auth.uid());
