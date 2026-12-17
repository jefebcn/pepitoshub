-- =============================================================================
-- PEPITOS LEAD HUB — migrazione iniziale (Sprint 0)
-- Tabelle, enum, indici, trigger updated_at, regole RLS e seed dei settori.
--
-- Regola d'accesso: ogni tabella è leggibile/scrivibile solo da utenti presenti
-- in public.profiles. Solo l'admin gestisce utenti e impostazioni (settori,
-- liste). Le registrazioni libere vanno disattivate in Supabase: gli utenti
-- entrano solo su invito (vedi README.md).
-- =============================================================================

create extension if not exists pg_trgm with schema extensions;

-- -----------------------------------------------------------------------------
-- Enum
-- -----------------------------------------------------------------------------

create type public.ruolo_utente as enum ('admin', 'operatore');

-- Percorso di un contatto, in ordine.
create type public.lead_stato as enum (
  'trovato',
  'arricchito',
  'da_contattare',
  'contattato',
  'interessato',
  'non_interessato',
  'consenso_dato',
  'in_lista',
  'rivenditore'
);

create type public.evento_tipo as enum (
  'trovato',
  'email_inviata',
  'risposta',
  'nota',
  'cambio_stato',
  'consenso'
);

create type public.consenso_canale as enum ('email', 'whatsapp', 'sms');

-- -----------------------------------------------------------------------------
-- Funzioni di servizio
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles — un profilo per ogni utente di auth.users
-- -----------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text,
  email text,
  ruolo public.ruolo_utente not null default 'operatore',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'Utenti dell''Hub. Creato in automatico dal trigger on_auth_user_created.';

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper usati dalle regole RLS. SECURITY DEFINER evita la ricorsione delle
-- policy quando si legge profiles dall'interno di una policy.
create or replace function public.is_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid());
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and ruolo = 'admin'
  );
$$;

revoke execute on function public.is_member() from public, anon;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_member() to authenticated;
grant execute on function public.is_admin() to authenticated;

-- Profilo automatico: il primo utente diventa admin, gli altri operatori.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, nome, ruolo)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'nome', split_part(new.email, '@', 1)),
    case
      when exists (select 1 from public.profiles) then 'operatore'::public.ruolo_utente
      else 'admin'::public.ruolo_utente
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Solo un admin può cambiare il ruolo (anche il proprio).
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.ruolo is distinct from old.ruolo
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Solo un admin può cambiare il ruolo di un utente';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

-- Utenti creati prima di questa migrazione: crea il loro profilo.
insert into public.profiles (id, email, nome, ruolo)
select
  u.id,
  u.email,
  split_part(u.email, '@', 1),
  case when row_number() over (order by u.created_at) = 1
       then 'admin'::public.ruolo_utente
       else 'operatore'::public.ruolo_utente end
from auth.users u
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- sectors — settori di attività e linea Pepitos consigliata
-- -----------------------------------------------------------------------------

create table public.sectors (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  linea_prodotto text not null,
  lingua text not null default 'it',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger sectors_updated_at
  before update on public.sectors
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- lists — liste Brevo (Rivenditori, Privati)
-- -----------------------------------------------------------------------------

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  brevo_list_id integer unique,
  iscritti integer not null default 0 check (iscritti >= 0),
  ultima_sync timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger lists_updated_at
  before update on public.lists
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- searches — ricerche fatte su Google Places
-- -----------------------------------------------------------------------------

create table public.searches (
  id uuid primary key default gen_random_uuid(),
  query text not null,
  settore_id uuid references public.sectors (id) on delete set null,
  paese text,
  zona text,
  risultati integer not null default 0 check (risultati >= 0),
  importati integer not null default 0 check (importati >= 0),
  autore_id uuid references public.profiles (id) on delete set null
    default auth.uid(),
  created_at timestamptz not null default now()
);

create index searches_created_at_idx on public.searches (created_at desc);

-- -----------------------------------------------------------------------------
-- leads — le attività da contattare
-- -----------------------------------------------------------------------------

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  place_id text unique,
  nome text not null,
  indirizzo text,
  citta text,
  paese text,
  telefono text,
  sito text,
  email text,
  instagram text,
  sector_id uuid references public.sectors (id) on delete set null,
  linea_prodotto text,
  stato public.lead_stato not null default 'trovato',
  rating numeric(2, 1) check (rating between 0 and 5),
  fonte text not null default 'google_places',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.leads.place_id is
  'ID Google Places: impedisce di importare due volte la stessa attività.';

create index leads_stato_idx on public.leads (stato);
create index leads_sector_idx on public.leads (sector_id);
create index leads_paese_idx on public.leads (paese);
create index leads_created_at_idx on public.leads (created_at desc);
create index leads_email_idx on public.leads (lower(email));
create index leads_nome_trgm_idx on public.leads
  using gin (nome extensions.gin_trgm_ops);

create trigger leads_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- lead_events — storico (timeline) di ogni contatto
-- -----------------------------------------------------------------------------

create table public.lead_events (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  tipo public.evento_tipo not null,
  testo text,
  autore_id uuid references public.profiles (id) on delete set null
    default auth.uid(),
  created_at timestamptz not null default now()
);

create index lead_events_lead_idx on public.lead_events (lead_id, created_at desc);
create index lead_events_created_at_idx on public.lead_events (created_at desc);
create index lead_events_tipo_idx on public.lead_events (tipo, created_at desc);

-- -----------------------------------------------------------------------------
-- consents — registro consensi (con prova) e revoche
-- -----------------------------------------------------------------------------

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete restrict,
  canale public.consenso_canale not null,
  list_id uuid references public.lists (id) on delete set null,
  granted_at timestamptz not null default now(),
  fonte text not null,
  prova text not null,
  revoked_at timestamptz,
  revoca_fonte text,
  autore_id uuid references public.profiles (id) on delete set null
    default auth.uid(),
  created_at timestamptz not null default now(),
  constraint consents_revoca_dopo_consenso
    check (revoked_at is null or revoked_at >= granted_at)
);

comment on table public.consents is
  'Registro legale: un consenso non si cancella mai, si revoca (revoked_at).';
comment on column public.consents.fonte is
  'Da dove arriva il consenso, es. modulo Diventa Rivenditore, email di risposta.';
comment on column public.consents.prova is
  'Prova del consenso: IP + user agent del modulo, ID messaggio, link, ecc.';

-- Un consenso registrato non si modifica: si può solo revocare, una volta.
create or replace function public.guard_consent_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (new.lead_id, new.canale, new.list_id, new.granted_at, new.fonte, new.prova,
      new.autore_id, new.created_at)
     is distinct from
     (old.lead_id, old.canale, old.list_id, old.granted_at, old.fonte, old.prova,
      old.autore_id, old.created_at) then
    raise exception 'Un consenso registrato non si modifica: registra una revoca o un nuovo consenso';
  end if;
  if old.revoked_at is not null then
    raise exception 'Questo consenso è già stato revocato';
  end if;
  return new;
end;
$$;

create trigger consents_guard_update
  before update on public.consents
  for each row execute function public.guard_consent_update();

create index consents_lead_idx on public.consents (lead_id);
create index consents_attivi_idx on public.consents (lead_id, canale)
  where revoked_at is null;

-- -----------------------------------------------------------------------------
-- email_templates — modelli per il primo contatto
-- -----------------------------------------------------------------------------

create table public.email_templates (
  id uuid primary key default gen_random_uuid(),
  sector_id uuid references public.sectors (id) on delete set null,
  lingua text not null default 'it',
  oggetto text not null,
  corpo text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index email_templates_sector_idx on public.email_templates (sector_id, lingua);

create trigger email_templates_updated_at
  before update on public.email_templates
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Regole sui contatti
-- -----------------------------------------------------------------------------

-- Ogni nuovo contatto e ogni cambio di stato finiscono nello storico.
create or replace function public.log_lead_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.lead_events (lead_id, tipo, testo, autore_id)
    values (new.id, 'trovato', 'Fonte: ' || new.fonte, auth.uid());
  elsif new.stato is distinct from old.stato then
    insert into public.lead_events (lead_id, tipo, testo, autore_id)
    values (new.id, 'cambio_stato', old.stato || ' → ' || new.stato, auth.uid());
  end if;
  return new;
end;
$$;

create trigger leads_log_event
  after insert or update of stato on public.leads
  for each row execute function public.log_lead_event();

-- REGOLA LEGALE: senza un consenso attivo un contatto non può passare a
-- «consenso_dato» o «in_lista» (e quindi non entra nelle liste Brevo).
create or replace function public.guard_lead_consent()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.stato in ('consenso_dato', 'in_lista')
     and not exists (
       select 1 from public.consents c
       where c.lead_id = new.id and c.revoked_at is null
     ) then
    raise exception 'Il contatto % non ha un consenso attivo registrato', new.id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger leads_guard_consent
  before insert or update of stato on public.leads
  for each row execute function public.guard_lead_consent();

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.sectors enable row level security;
alter table public.lists enable row level security;
alter table public.searches enable row level security;
alter table public.leads enable row level security;
alter table public.lead_events enable row level security;
alter table public.consents enable row level security;
alter table public.email_templates enable row level security;

-- profiles: tutti i membri vedono il team; ognuno modifica il proprio nome;
-- solo l'admin modifica gli altri e rimuove utenti. Nessun insert dal client:
-- i profili nascono dal trigger.
create policy "profiles: lettura membri" on public.profiles
  for select to authenticated using (public.is_member());
create policy "profiles: modifica il proprio" on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles: admin modifica" on public.profiles
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "profiles: admin elimina" on public.profiles
  for delete to authenticated using (public.is_admin() and id <> auth.uid());

-- sectors e lists sono impostazioni: lettura membri, scrittura solo admin.
create policy "sectors: lettura membri" on public.sectors
  for select to authenticated using (public.is_member());
create policy "sectors: scrittura admin" on public.sectors
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "lists: lettura membri" on public.lists
  for select to authenticated using (public.is_member());
create policy "lists: scrittura admin" on public.lists
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- searches, leads, email_templates: lavoro quotidiano di tutti i membri.
-- Eliminare contatti e ricerche è riservato all'admin.
create policy "searches: lettura membri" on public.searches
  for select to authenticated using (public.is_member());
create policy "searches: inserimento membri" on public.searches
  for insert to authenticated with check (public.is_member());
create policy "searches: modifica membri" on public.searches
  for update to authenticated
  using (public.is_member()) with check (public.is_member());
create policy "searches: eliminazione admin" on public.searches
  for delete to authenticated using (public.is_admin());

create policy "leads: lettura membri" on public.leads
  for select to authenticated using (public.is_member());
create policy "leads: inserimento membri" on public.leads
  for insert to authenticated with check (public.is_member());
create policy "leads: modifica membri" on public.leads
  for update to authenticated
  using (public.is_member()) with check (public.is_member());
create policy "leads: eliminazione admin" on public.leads
  for delete to authenticated using (public.is_admin());

create policy "email_templates: lettura membri" on public.email_templates
  for select to authenticated using (public.is_member());
create policy "email_templates: inserimento membri" on public.email_templates
  for insert to authenticated with check (public.is_member());
create policy "email_templates: modifica membri" on public.email_templates
  for update to authenticated
  using (public.is_member()) with check (public.is_member());
create policy "email_templates: eliminazione membri" on public.email_templates
  for delete to authenticated using (public.is_member());

-- lead_events: lo storico non si riscrive. Solo l'admin può eliminare.
create policy "lead_events: lettura membri" on public.lead_events
  for select to authenticated using (public.is_member());
create policy "lead_events: inserimento membri" on public.lead_events
  for insert to authenticated with check (public.is_member());
create policy "lead_events: eliminazione admin" on public.lead_events
  for delete to authenticated using (public.is_admin());

-- consents: registro legale. Si inserisce e si revoca (update), mai si cancella.
create policy "consents: lettura membri" on public.consents
  for select to authenticated using (public.is_member());
create policy "consents: inserimento membri" on public.consents
  for insert to authenticated with check (public.is_member());
create policy "consents: revoca membri" on public.consents
  for update to authenticated
  using (public.is_member()) with check (public.is_member());

-- Il ruolo anon non vede nulla: nessuna policy per anon su nessuna tabella.

-- -----------------------------------------------------------------------------
-- Seed
-- -----------------------------------------------------------------------------

insert into public.sectors (nome, linea_prodotto, lingua) values
  ('Scuole beach volley',          'Sport',  'it'),
  ('Padel',                        'Sport',  'it'),
  ('Running club',                 'Sport',  'it'),
  ('Surf, kite e vela',            'Sport',  'it'),
  ('Scuole sci',                   'Ski',    'it'),
  ('Negozi MTB',                   'Sport',  'it'),
  ('Streetwear e concept store',   'Icon',   'it'),
  ('Profumerie',                   'Icon',   'it'),
  ('Abbigliamento bambino',        'Kids',   'it'),
  ('Ottiche',                      'Vision', 'it')
on conflict (nome) do nothing;

insert into public.lists (nome) values
  ('Rivenditori'),
  ('Privati')
on conflict (nome) do nothing;
