# Schede clienti

App per i clienti (segnano carichi e ripetizioni) e pagina coach con i progressi.

- **App cliente:** `index.html` — si apre dal link personale che manda il coach (`?i=...`).
- **Pagina coach:** `coach.html` — clienti, schede, link di invito, progressi.
- **Database:** Supabase. Lo schema e le regole di sicurezza sono in `supabase/schema.sql`.
- **Foto esercizi:** Free Exercise DB (pubblico dominio), in `sp/`.
- **Tieni attivo:** `.github/workflows/keepalive.yml` tocca il database ogni 3 giorni, così il progetto gratuito non va in pausa.
