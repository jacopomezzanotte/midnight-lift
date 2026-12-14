-- Cliente di prova con 3 settimane di allenamenti finti (23 nov – 13 dic 2026).
-- Per toglierlo: delete from public.clients where name = 'Demo · Luca Bianchi';
do $$
declare cid uuid; coach uuid; d jsonb; it jsonb; w int; sid uuid; base numeric; st timestamptz; k int; h int; kgv numeric; rp int; nsets int; dd int;
begin
  select user_id into coach from public.coaches limit 1;
  delete from public.clients where name = 'Demo · Luca Bianchi';
  insert into public.clients (coach_id, name, plan, editor, plan_updated_at)
    select coach, 'Demo · Luca Bianchi', plan, editor, now() from public.clients where name = 'Giulia Mariani' limit 1
    returning id into cid;
  update public.clients set editor = jsonb_set(jsonb_set(editor, '{id}', to_jsonb(cid::text)), '{name}', '"Demo · Luca Bianchi"'),
    plan = jsonb_set(plan, '{name}', '"Demo · Luca Bianchi"') where id = cid;
  insert into public.invites (token, client_id) values (md5(random()::text || clock_timestamp()::text), cid);

  for w in 0..2 loop
    for d in select * from jsonb_array_elements((select plan from public.clients where id = cid) -> 'days') loop
      dd := (d->>'d')::int;
      if w = 1 and dd = 4 then continue; end if;            -- seconda settimana: saltato il venerdì
      st := (date '2026-11-23' + (w*7 + dd)) + time '18:15';
      insert into public.sessions (client_id, day, day_label, started_at, finished_at, note)
        values (cid, dd, d->>'label', st, st + interval '72 minutes',
                case when w = 2 and dd = 0 then 'Ottima energia, ho dormito bene' when w = 2 and dd = 4 then 'Un po'' stanco, gambe pesanti' end)
        returning id into sid;
      for it in select * from jsonb_array_elements(d->'items') loop
        h := abs(hashtext(it->>'id')) % 4;
        base := 10 + (abs(hashtext(it->>'id' || 'b')) % 8) * 5 + case when (it->>'multi')::boolean then 25 else 0 end;
        nsets := (it->>'sets')::int + case when h = 1 and w = 2 then 1 else 0 end;   -- alcuni aggiungono una serie
        for k in 0..nsets-1 loop
          kgv := base; rp := 8 - k/2;
          if h = 0 then kgv := base + 2.5*w;                  -- progressione di carico
          elsif h = 1 then rp := 8 - k/2 + w;                 -- progressione di ripetizioni
          elsif h = 3 and w = 2 then rp := 6 - k/2;           -- settimana storta
          end if;
          insert into public.set_logs (session_id, client_id, exercise_id, exercise_name, set_index, kg, reps, created_at)
            values (sid, cid, it->>'id', it->>'name', k, kgv, greatest(rp, 3), st + make_interval(mins => k*3));
        end loop;
      end loop;
    end loop;
  end loop;

  -- regolazioni e note scritte dall'atleta
  insert into public.exercise_notes (client_id, exercise_id, exercise_name, settings, rir, note, updated_at, updated_by)
  select cid, i->>'id', i->>'name', x.settings, x.rir, x.note, timestamptz '2026-12-09 19:30+01', 'atleta'
  from (select (plan->'days'->0->'items') as items from public.clients where id = cid) p,
       lateral (values (0, '[{"k":"Sedile","v":"4"},{"k":"Schienale","v":"2"}]'::jsonb, '2', 'Ottima sensazione'),
                       (2, '[{"k":"Supporto gambe","v":"3"}]'::jsonb, null, 'Fastidio · al ginocchio sinistro nelle ultime ripetizioni'),
                       (5, '[{"k":"Presa","v":"Larga"},{"k":"Sedile","v":"6"}]'::jsonb, '1', null)) as x(n, settings, rir, note),
       lateral (select p.items->x.n as i) q
  where i is not null;
end $$;

select name, (select count(*) from public.sessions s where s.client_id = c.id) as allenamenti,
       (select count(*) from public.set_logs l where l.client_id = c.id) as serie
from public.clients c where name = 'Demo · Luca Bianchi';
