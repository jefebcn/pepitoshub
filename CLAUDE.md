# CLAUDE.md — Pepitos Lead Hub

Guida per chi lavora su questo codice (persone e agenti). Leggila tutta prima
di iniziare. Aggiorna **«Stato e prossimi passi»** alla fine di ogni sessione.

@AGENTS.md

---

## 1. Il progetto

**PEPITOS LEAD HUB** è una web app privata per **Pepitos Eyewear** (occhiali,
San Marino, pepitoseyewear.com).

Serve a:

- **trovare** attività da contattare con Google Places: scuole beach volley,
  padel, running club, surf/kite/vela, scuole sci, negozi MTB,
  streetwear/concept store, profumerie, abbigliamento bambino, ottiche;
- **gestirle come un CRM** (stati, storico, note);
- mandare il **primo contatto via email UNO A UNO**;
- **registrare i consensi**;
- **sincronizzare con Brevo SOLO chi ha dato il consenso**, in due liste:
  **«Rivenditori»** e **«Privati»**.

Deve funzionare benissimo **da computer e da telefono** ed essere
**installabile come PWA**.

Il codice verrà **ceduto a Pepitos**: niente chiavi nel codice, tutto
documentato (README.md per installare, questo file per sviluppare).

## 2. Regola legale che guida il prodotto

- Senza **consenso registrato** un contatto **NON entra nelle liste Brevo** e il
  pulsante **WhatsApp è disattivato**.
- Il primo contatto è sempre un'**email singola**, inviata dalla **scheda del
  contatto**: **mai invii di massa** a chi non ha dato il consenso.
- Ogni consenso si salva con **canale, data, fonte e prova**; anche la
  **revoca** (disiscrizione da Brevo via webhook) va registrata.

Come è applicata nel database (migrazione iniziale):

- `consents` non si cancella mai (nessuna policy DELETE) e un consenso
  registrato non si modifica: si può solo revocare una volta
  (`revoked_at` + `revoca_fonte`), trigger `consents_guard_update`.
- Un lead non può passare a `consenso_dato` o `in_lista` senza almeno un
  consenso attivo (trigger `leads_guard_consent`).
- Un lead con consensi non si può eliminare (FK `on delete restrict`).
- Ogni nuovo lead e ogni cambio di stato scrive in `lead_events`
  (trigger `leads_log_event`).

Qualsiasi nuova funzione che tocca liste, invii o WhatsApp **deve** controllare
il consenso attivo per quel canale lato server, non solo nascondere il pulsante.

## 3. Stack

- **Next.js 16** (App Router, Turbopack) + **TypeScript** strict
- **Tailwind CSS 4** + **shadcn/ui** (stile `radix-nova`, componenti in
  `components/ui`) + **lucide-react** per tutte le icone
- **TanStack Table** (installato, si usa dallo Sprint 1)
- **Supabase**: Postgres, Auth con magic link + codice, RLS, migrazioni in
  `supabase/migrations`
- **Vercel** per il deploy
- Più avanti: Google Places API (New) Text Search, Brevo API + webhook,
  Supabase Edge Functions + cron, WhatsApp Cloud API

### Note su Next.js 16 (diverso da quello che potresti ricordare)

- Il «middleware» si chiama **proxy**: file `proxy.ts` nella radice, funzione
  `proxy()`. Gira sul runtime Node.js.
- `cacheComponents` è **disattivato** di proposito in `next.config.ts`: ogni
  pagina legge la sessione a ogni richiesta, il prerender statico non serve.
- `PageProps<"/percorso">` e `LayoutProps<"/">` sono tipi globali generati da
  `next typegen` (lo fa `next dev`/`next build`; per `tsc` da solo usa
  `npm run typecheck`).
- Documentazione della versione installata: `node_modules/next/dist/docs/`.

## 4. Percorso di un contatto (enum `lead_stato`)

```
trovato → arricchito → da_contattare → contattato → interessato | non_interessato
        → consenso_dato → in_lista → rivenditore
```

Etichette e colori dei chip: `lib/constants.ts` (`LEAD_STATI`),
componente `components/status-chip.tsx`.

## 5. Sezioni e schermate

1. **Home** (`/`): numeri del giorno (nuovi questa settimana, da contattare,
   risposte, consensi), coda «Da contattare oggi» con un'azione rapida per riga,
   ricerche Google usate nel mese su 5.000 gratuite, iscritti alle liste Brevo,
   ultime attività.
2. **Contatti** (`/contatti`): tabella con ricerca e filtri (settore, paese,
   stato, consenso), selezione multipla con azioni di gruppo (cambia stato,
   esporta), export CSV. Su mobile: schede una sotto l'altra e filtri a chip
   scorrevoli.
3. **Scheda contatto**: su desktop pannello laterale sopra la tabella, su mobile
   pagina intera. Dati, stato, linea Pepitos consigliata, pulsanti Scrivi email /
   Chiama / Apri sito / Instagram / WhatsApp (disattivato senza consenso), box
   consenso con «Registra consenso», storico (timeline) e note. Su mobile barra
   fissa in basso con l'azione principale.
4. **Ricerca** (`/ricerca`): settore + paese + regione/città + parole in più,
   anteprima del testo inviato a Google, contatore delle ricerche del mese,
   risultati con checkbox (chi è già nell'Hub escluso in automatico tramite
   `place_id`), pulsante «Importa N nuovi», elenco delle ricerche recenti.
5. **Modelli email** (`/modelli`): elenco per settore e lingua, editor di oggetto
   e testo con variabili `{nome_attività}` `{città}` `{linea_pepitos}`
   `{link_rivenditore}`, anteprima con firma Pepitos.
6. **Liste e DEM** (`/liste`): due card Rivenditori e Privati collegate a Brevo
   (iscritti, da dove entrano, ultima sincronizzazione, «Apri campagne in Brevo»,
   «Sincronizza ora») e il registro consensi esportabile. Le DEM si disegnano e
   si inviano dentro Brevo: l'Hub decide solo chi entra in quale lista.
7. **Impostazioni** (`/impostazioni`): mittente, firma con logo, utenti e ruoli,
   settori e linee prodotto, stato delle chiavi API, registro consensi.

Riferimento visivo: la tela «Pepitos Lead Hub – schermate». Seguila il più
possibile.

## 6. Database

Migrazione iniziale: `supabase/migrations/20261217000000_init.sql`.

| Tabella | Contenuto |
|---|---|
| `profiles` | `id` = `auth.users.id`, `nome`, `email`, `ruolo` (`admin` \| `operatore`) |
| `sectors` | `nome`, `linea_prodotto`, `lingua` |
| `searches` | `query`, `settore_id`, `paese`, `zona`, `risultati`, `importati`, `autore_id`, `created_at` |
| `leads` | `place_id` UNIQUE, `nome`, `indirizzo`, `citta`, `paese`, `telefono`, `sito`, `email`, `instagram`, `sector_id`, `linea_prodotto`, `stato`, `rating`, `fonte`, `created_at`, `updated_at` |
| `lead_events` | `lead_id`, `tipo` (`trovato` \| `email_inviata` \| `risposta` \| `nota` \| `cambio_stato` \| `consenso`), `testo`, `autore_id`, `created_at` |
| `consents` | `lead_id`, `canale` (`email` \| `whatsapp` \| `sms`), `list_id`, `granted_at`, `fonte`, `prova`, `revoked_at`, `revoca_fonte`, `autore_id` |
| `email_templates` | `sector_id`, `lingua`, `oggetto`, `corpo` |
| `lists` | `nome`, `brevo_list_id`, `iscritti`, `ultima_sync` |

Aggiunte rispetto alla specifica originale (motivate):
`profiles.email` (elenco utenti), `searches.autore_id`, `consents.list_id`
(in quale lista Brevo porta il consenso), `consents.revoca_fonte`,
`consents.autore_id`, `updated_at` su sectors/lists/profiles/email_templates.

**Regole RLS**: ogni tabella è accessibile solo agli utenti presenti in
`profiles` (`public.is_member()`); solo l'admin (`public.is_admin()`) gestisce
utenti e impostazioni (`sectors`, `lists`, ruoli in `profiles`). Eliminare lead,
ricerche ed eventi è riservato all'admin. `anon` non vede nulla.

**Profili**: il trigger `on_auth_user_created` crea il profilo quando un utente
viene creato in `auth.users`. Il **primo** utente diventa `admin`, gli altri
`operatore`. Solo un admin cambia i ruoli (trigger `profiles_guard_role`).

**Accesso solo su invito**: le registrazioni libere sono disattivate in
Supabase e il login usa `shouldCreateUser: false`. I nuovi utenti si invitano
dalla dashboard Supabase (in seguito da Impostazioni).

**Seed**: 10 settori con la linea consigliata (Sport, Ski, Icon, Kids, Vision)
e le due liste Rivenditori e Privati.

I tipi TypeScript sono in `lib/supabase/database.types.ts`, scritti a mano.
Quando cambi lo schema aggiornali o rigenerali:
`npx supabase gen types typescript --project-id <ref> > lib/supabase/database.types.ts`.

Ogni modifica allo schema = **nuova migrazione** con timestamp
(`supabase/migrations/AAAAMMGGhhmmss_nome.sql`): mai modificare una migrazione già
applicata.

## 7. UI e stile (colori di pepitoseyewear.com)

- Nero `#212121` per testi e menu laterale, sfondo `#F4F4F4`, superfici bianche,
  grigio secondario `#5F646B`, bordi `#D5D8DD` / `#ECEEF1`.
- Accento giallo fluo `#E3FF00` per pulsanti principali, badge e logo, **SEMPRE
  con testo `#212121` sopra** (anche nel tema scuro).
- Font **Arimo** (Google Fonts, via `next/font`) per tutto.
- Chip degli stati (sfondo / testo): nuovo `#EEF0F3`/`#4B5563`, contattato
  `#E7F0FE`/`#1D4ED8`, interessato `#FFF4E0`/`#92400E`, consenso
  `#E6F4EA`/`#166534`, non interessato `#FDECEC`/`#B91C1C`, rivenditore
  `#EFEAFE`/`#5B21B6`. Varianti scure in `app/globals.css`.
- Desktop: menu laterale scuro (logo, Home, Contatti con badge «da contattare»,
  Ricerca, Modelli email, Liste e DEM, Impostazioni, utente in basso).
  Mobile: barra in basso con 4 voci (Home, Contatti, Ricerca, Altro).
- Testo minimo 16 px su mobile, pulsanti alti almeno 44 px, card con bordi
  arrotondati di 14 px (`rounded-xl`), tema chiaro e scuro, salvataggio immediato
  con toast breve (`sonner`, 2,5 s), nessuna emoji come icona (usa lucide-react).

Dove vive lo stile:

- Token colore e tema: `app/globals.css` (`:root` e `.dark`). Usa le classi
  Tailwind dei token (`bg-card`, `text-muted-foreground`, `border-border`,
  `border-border-subtle`, `bg-pepitos-yellow`, `text-pepitos-black`, ecc.), mai
  colori esadecimali sparsi nei componenti.
- I chip usano l'utility `chip` + le variabili `--chip-*`.
- Le dimensioni mobile sono già nei componenti base: `Button` (h-11 su mobile,
  h-9 da `md`), `Input` (h-11 / h-9, testo 16 px). Eccezione voluta: chip e
  badge possono stare a 13–14 px.
- Spazi sicuri iPhone: utility `pb-safe` / `pt-safe`.

## 8. Struttura delle cartelle

```
app/
  (app)/                 sezioni protette, con il layout a menu
    layout.tsx           guscio: menu laterale + barra mobile, controllo profilo
    page.tsx             Home
    contatti/ ricerca/ modelli/ liste/ impostazioni/
  auth/confirm/route.ts  arrivo dal link email (token_hash o code)
  auth/signout/route.ts  uscita (POST)
  login/                 pagina di accesso (link + codice)
  manifest.ts            manifest PWA
  icon.png apple-icon.png
components/
  ui/                    componenti shadcn (si possono modificare)
  layout/                menu laterale, barra in basso, voci di menu
  *.tsx                  componenti condivisi (page-header, empty-state, ...)
lib/
  supabase/              client browser, client server, proxy, tipi DB
  data/                  letture lato server (sessione, statistiche)
  constants.ts env.ts format.ts integrations.ts
proxy.ts                 protegge tutto tranne /login e /auth/*
supabase/
  migrations/            SQL versionato
  templates/             modelli email di Supabase Auth (italiano)
  config.jsonc           configurazione Supabase CLI
public/icons/            icone PWA
```

## 9. Convenzioni di codice

- **Lingua**: interfaccia, commenti, nomi di tabelle/colonne in **italiano**;
  nomi tecnici del framework in inglese. Testi rivolti all'utente brevi e chiari.
- **Server first**: le pagine sono Server Components che leggono con
  `lib/supabase/server.ts`. `"use client"` solo dove serve interazione.
- Le scritture vanno in **Server Actions** o Route Handlers, mai dal client con
  chiavi privilegiate. La `service_role` key (quando servirà per Brevo/webhook)
  si usa solo lato server ed è in una variabile senza `NEXT_PUBLIC_`.
- Non fidarti dell'interfaccia per la sicurezza: le regole stanno in RLS e
  trigger. Ogni nuova tabella nasce con RLS attivo e policy esplicite.
- Le chiamate a servizi esterni (Google, Brevo, WhatsApp) passano da un modulo
  in `lib/` dedicato, lato server, che legge la chiave da `process.env`.
- Import con alias `@/`. Componenti in PascalCase, file in kebab-case.
- Niente `any`; tipi del DB da `lib/supabase/database.types.ts`.
- Feedback: dopo ogni salvataggio un `toast` breve, niente pulsanti «Salva» dove
  si può salvare subito.
- Accessibilità: ogni icona senza testo ha `aria-label`; focus visibile;
  controlli touch alti almeno 44 px.
- Prima di ogni commit: `npm run lint` e `npm run build` devono passare.
- Mai segreti in commit: solo `.env.example` (senza valori) è versionato.

### Comandi

```bash
npm run dev        # sviluppo su http://localhost:3000
npm run lint       # ESLint
npm run typecheck  # tipi delle rotte + tsc
npm run build      # build di produzione
```

## 10. Piano degli sprint

- **Sprint 0 — basi** (fatto): app, documentazione, login magic link, proxy,
  migrazione con RLS e seed, layout responsive, tema chiaro/scuro, manifest PWA.
- **Sprint 1** — Ricerca con Google Places (Text Search, API New) + tabella
  Contatti (TanStack Table, filtri, selezione multipla, export CSV).
- **Sprint 2** — Scheda contatto + arricchimento automatico di email/Instagram
  dai siti.
- **Sprint 3** — Modelli email + invio uno a uno via Brevo dal mittente Pepitos.
- **Sprint 4** — Consensi, modulo «Diventa Rivenditore» con doppio consenso,
  sincronizzazione liste, webhook disiscrizioni.
- **Sprint 5** — Home con numeri reali, PWA completa, export, manuale d'uso.

## 11. Stato e prossimi passi

_Aggiornato: 17 dicembre 2026, fine Sprint 0._

**Fatto**

- App Next.js 16 + TypeScript + Tailwind 4 + shadcn/ui + lucide-react; TanStack
  Table installato.
- Login con email: link magico **e** codice a 6 cifre (il codice serve alla
  PWA su iPhone, dove il link si aprirebbe in Safari e non nell'app).
  `proxy.ts` protegge tutto tranne `/login` e `/auth/*`; senza variabili
  Supabase rimanda a `/login`, che spiega cosa manca.
- Migrazione iniziale con tabelle, enum, indici (anche trigram sul nome),
  trigger `updated_at`, profilo automatico, storico automatico, regole legali,
  RLS e seed. Provata su Postgres locale (PGlite): RLS, ruoli, blocco
  `in_lista` senza consenso, consenso immodificabile, revoca unica.
- Layout: menu laterale scuro su desktop, barra in basso + foglio «Altro» su
  mobile, barra superiore mobile. Tema chiaro/scuro/sistema.
- Pagine: Home (numeri e contatore ricerche già letti dal DB, coda e attività
  vuote), Contatti, Ricerca (settori dal DB), Modelli email, Liste e DEM (card
  dal DB), Impostazioni (utenti, settori, stato chiavi API). Stati vuoti con
  etichetta dello sprint in cui arriva la funzione.
- PWA: manifest, icone segnaposto (quadrato `#E3FF00` con «P» `#212121`),
  icona Apple, colori della barra di stato.
- Modelli email di Supabase Auth in italiano in `supabase/templates/`.
- Vercel: progetto `pepitos-lead-hub` (team «jefebcn's projects»), collegato al
  repo, ramo di produzione `main`. Produzione: https://pepitos-lead-hub.vercel.app
  (pubblica, risponde; senza variabili Supabase mostra solo /login con l'avviso).

**Da fare fuori dal codice (una volta)**

- Creare il progetto Supabase di Pepitos, applicare la migrazione, disattivare
  le registrazioni libere, impostare Site URL e Redirect URLs, incollare i
  modelli email, invitare il primo utente (diventa admin). Passi in README.md.
- Impostare in Vercel `NEXT_PUBLIC_SUPABASE_URL` e
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, poi ripubblicare (Redeploy).
- In Supabase usare `https://pepitos-lead-hub.vercel.app` come Site URL e
  `https://pepitos-lead-hub.vercel.app/auth/confirm` tra i Redirect URLs.

**Prossimi passi (Sprint 1)**

- `lib/google-places.ts` lato server con `GOOGLE_PLACES_API_KEY`; Server Action
  di ricerca che salva in `searches` e restituisce i risultati, escludendo i
  `place_id` già presenti.
- Import dei risultati selezionati in `leads` (stato `trovato`, linea dal
  settore).
- Tabella Contatti con TanStack Table, filtri da URL (`searchParams`), schede
  su mobile, azioni di gruppo, export CSV.
- Rigenerare `database.types.ts` dal progetto vero.

**Note aperte**

- Nessun service worker ancora: l'installazione funziona (Android e iOS), il
  funzionamento offline arriva nello Sprint 5.
- Le funzioni Vercel girano in `iad1` (USA): quando Supabase sarà in UE,
  impostare la regione `fra1` (Vercel → Settings → Functions) per ridurre la
  latenza.
- Vercel Hobby è solo per uso non commerciale: valutare il piano Pro per
  Pepitos.
