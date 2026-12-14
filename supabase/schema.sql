-- Cosmo Radar: schema storico giornaliero su Supabase.
-- Da incollare una volta sola in Supabase -> SQL Editor -> New query -> Run.
-- Le tabelle hanno RLS attiva e nessuna policy: la chiave pubblica non vede nulla,
-- legge e scrive solo la chiave segreta lato server (SUPABASE_SECRET_KEY).

create table if not exists public.google_giorni (
  data date primary key,
  click integer not null default 0,
  impressioni integer not null default 0,
  ctr double precision,
  posizione double precision,
  aggiornato_il timestamptz not null default now()
);

create table if not exists public.bing_giorni (
  data date primary key,
  click integer not null default 0,
  impressioni integer not null default 0,
  aggiornato_il timestamptz not null default now()
);

create table if not exists public.letture (
  id bigint generated always as identity primary key,
  motore text not null,
  esito text not null,
  dettaglio text,
  creato_il timestamptz not null default now()
);

alter table public.google_giorni enable row level security;
alter table public.bing_giorni enable row level security;
alter table public.letture enable row level security;
