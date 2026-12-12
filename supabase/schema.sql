-- Schede clienti: database e regole di sicurezza
-- Da eseguire una volta nel SQL Editor di Supabase.

-- Coach (il primo account che si registra dalla pagina coach diventa coach)
create table if not exists public.coaches (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

-- Clienti e la loro scheda (in formato JSON esportato da "Schede clienti")
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references auth.users on delete cascade,
  name text not null,
  plan jsonb,
  plan_updated_at timestamptz,
  created_at timestamptz not null default now()
);

-- Link di invito: chi apre il link viene collegato al cliente
create table if not exists public.invites (
  token text primary key,
  client_id uuid not null references public.clients on delete cascade,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

-- Dispositivi collegati a un cliente (un cliente può usare più telefoni)
create table if not exists public.client_links (
  user_id uuid primary key references auth.users on delete cascade,
  client_id uuid not null references public.clients on delete cascade,
  created_at timestamptz not null default now()
);

-- Allenamenti e serie registrate
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients on delete cascade,
  day int,
  day_label text,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  note text
);

create table if not exists public.set_logs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions on delete cascade,
  client_id uuid not null references public.clients on delete cascade,
  exercise_id text not null,
  exercise_name text,
  set_index int not null,
  kg numeric,
  reps int,
  created_at timestamptz not null default now()
);

create index if not exists set_logs_client_ex on public.set_logs (client_id, exercise_id, created_at desc);
create index if not exists sessions_client on public.sessions (client_id, started_at desc);

-- Funzioni di supporto (security definer: leggono le tabelle senza passare dalle regole)
create or replace function public.my_client_id() returns uuid
language sql stable security definer set search_path = public as $$
  select client_id from public.client_links where user_id = auth.uid()
$$;

create or replace function public.is_coach() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.coaches where user_id = auth.uid())
$$;

create or replace function public.is_coach_of(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.clients where id = cid and coach_id = auth.uid())
$$;

-- Il primo account che lo chiede diventa coach; dopo, nessun altro.
create or replace function public.become_coach() returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return false; end if;
  if coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then return false; end if;
  if exists (select 1 from public.coaches where user_id = auth.uid()) then return true; end if;
  if exists (select 1 from public.coaches) then return false; end if;
  insert into public.coaches (user_id) values (auth.uid());
  return true;
end $$;

-- Il cliente apre il link: il suo dispositivo viene collegato alla scheda.
create or replace function public.claim_invite(t text) returns uuid
language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select client_id into cid from public.invites where token = t;
  if cid is null then raise exception 'invalid invite'; end if;
  insert into public.client_links (user_id, client_id) values (auth.uid(), cid)
    on conflict (user_id) do update set client_id = excluded.client_id;
  update public.invites set last_used_at = now() where token = t;
  return cid;
end $$;

revoke all on function public.become_coach() from public, anon;
revoke all on function public.claim_invite(text) from public, anon;
grant execute on function public.my_client_id(), public.is_coach(), public.is_coach_of(uuid), public.become_coach(), public.claim_invite(text) to authenticated;

-- Accesso dell'app alle tabelle (le regole qui sotto decidono cosa vede chi)
grant select, insert, update, delete on public.coaches, public.clients, public.invites, public.client_links, public.sessions, public.set_logs to authenticated;

alter table public.coaches enable row level security;
alter table public.clients enable row level security;
alter table public.invites enable row level security;
alter table public.client_links enable row level security;
alter table public.sessions enable row level security;
alter table public.set_logs enable row level security;

drop policy if exists coaches_self on public.coaches;
create policy coaches_self on public.coaches for select to authenticated using (user_id = auth.uid());

drop policy if exists clients_coach on public.clients;
create policy clients_coach on public.clients for all to authenticated
  using (coach_id = auth.uid()) with check (coach_id = auth.uid() and public.is_coach());
drop policy if exists clients_self on public.clients;
create policy clients_self on public.clients for select to authenticated using (id = public.my_client_id());

drop policy if exists invites_coach on public.invites;
create policy invites_coach on public.invites for all to authenticated
  using (public.is_coach_of(client_id)) with check (public.is_coach_of(client_id));

drop policy if exists links_coach on public.client_links;
create policy links_coach on public.client_links for select to authenticated using (public.is_coach_of(client_id));
drop policy if exists links_coach_del on public.client_links;
create policy links_coach_del on public.client_links for delete to authenticated using (public.is_coach_of(client_id));
drop policy if exists links_self on public.client_links;
create policy links_self on public.client_links for select to authenticated using (user_id = auth.uid());

drop policy if exists sessions_client on public.sessions;
create policy sessions_client on public.sessions for all to authenticated
  using (client_id = public.my_client_id()) with check (client_id = public.my_client_id());
drop policy if exists sessions_coach on public.sessions;
create policy sessions_coach on public.sessions for select to authenticated using (public.is_coach_of(client_id));
drop policy if exists sessions_coach_del on public.sessions;
create policy sessions_coach_del on public.sessions for delete to authenticated using (public.is_coach_of(client_id));

drop policy if exists sets_client on public.set_logs;
create policy sets_client on public.set_logs for all to authenticated
  using (client_id = public.my_client_id()) with check (client_id = public.my_client_id());
drop policy if exists sets_coach on public.set_logs;
create policy sets_coach on public.set_logs for select to authenticated using (public.is_coach_of(client_id));

-- Per evitare la pausa del progetto gratuito: una funzione leggerissima da chiamare ogni pochi giorni.
create or replace function public.ping() returns int language sql stable as $$ select 1 $$;
grant execute on function public.ping() to anon, authenticated;

-- Scheda completa del programma (gruppi, piano dei giorni, ordine), modificata dal coach in planner.html
alter table public.clients add column if not exists editor jsonb;
