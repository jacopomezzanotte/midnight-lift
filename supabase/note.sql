-- Regolazioni e note per esercizio: le scrive l'atleta, le vede e modifica anche il coach.
create table if not exists public.exercise_notes (
  client_id uuid not null references public.clients on delete cascade,
  exercise_id text not null,
  exercise_name text,
  settings jsonb not null default '[]'::jsonb,
  rir text,
  note text,
  updated_at timestamptz not null default now(),
  updated_by text,
  primary key (client_id, exercise_id)
);
alter table public.exercise_notes enable row level security;
grant select, insert, update, delete on public.exercise_notes to authenticated;
drop policy if exists xn_client on public.exercise_notes;
create policy xn_client on public.exercise_notes for all to authenticated
  using (client_id = public.my_client_id()) with check (client_id = public.my_client_id());
drop policy if exists xn_coach on public.exercise_notes;
create policy xn_coach on public.exercise_notes for all to authenticated
  using (public.is_coach_of(client_id)) with check (public.is_coach_of(client_id));
select 'ok' as note;
