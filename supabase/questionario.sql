-- Questionario iniziale: il coach lo manda con un link, il cliente lo compila senza account.
create table if not exists public.questionnaires (
  id uuid primary key default gen_random_uuid(),
  token text unique not null,
  client_id uuid not null references public.clients on delete cascade,
  answers jsonb,
  created_at timestamptz not null default now(),
  submitted_at timestamptz
);
create index if not exists questionnaires_client on public.questionnaires (client_id, created_at desc);

alter table public.questionnaires enable row level security;
grant select, insert, update, delete on public.questionnaires to authenticated;
drop policy if exists q_coach on public.questionnaires;
create policy q_coach on public.questionnaires for all to authenticated
  using (public.is_coach_of(client_id)) with check (public.is_coach_of(client_id));

-- Il cliente apre il link: vede solo il proprio nome e se l'ha già compilato.
create or replace function public.get_questionnaire(t text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('name', c.name, 'submitted', q.submitted_at is not null, 'answers', q.answers)
  from public.questionnaires q join public.clients c on c.id = q.client_id
  where q.token = t
$$;

-- Il cliente invia le risposte (si può reinviare finché il coach non crea un nuovo link).
create or replace function public.submit_questionnaire(t text, a jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if a is null or jsonb_typeof(a) <> 'object' or length(a::text) > 20000 then return false; end if;
  update public.questionnaires set answers = a, submitted_at = now() where token = t;
  return found;
end $$;

grant execute on function public.get_questionnaire(text), public.submit_questionnaire(text, jsonb) to anon, authenticated;

select 'ok' as questionario;
