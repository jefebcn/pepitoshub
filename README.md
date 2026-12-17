# Pepitos Lead Hub

Web app privata di **Pepitos Eyewear** per trovare attività da contattare
(Google Places), gestirle come un CRM, mandare il primo contatto via email uno a
uno, registrare i consensi e sincronizzare con Brevo **solo** chi ha dato il
consenso. Funziona da computer e da telefono e si installa come app (PWA).

- Specifica completa, convenzioni e stato del lavoro: [`CLAUDE.md`](CLAUDE.md)
- Stack: Next.js 16, TypeScript, Tailwind 4, shadcn/ui, Supabase, Vercel

---

## 1. Requisiti

- Node.js 20.9 o più recente (consigliato 22) e npm
- Un account [Supabase](https://supabase.com) (piano gratuito)
- Un account [Vercel](https://vercel.com) collegato a GitHub
- Facoltativo: [Supabase CLI](https://supabase.com/docs/guides/cli) (`npx supabase`)

## 2. Installazione in locale

```bash
git clone https://github.com/jefebcn/pepitoshub.git
cd pepitoshub
npm install
cp .env.example .env.local   # poi inserisci i valori (sezione 3)
npm run dev                  # http://localhost:3000
```

## 3. Variabili d'ambiente

Le chiavi **non** stanno mai nel codice: vanno in `.env.local` (sviluppo) e
nelle variabili di Vercel (produzione). Elenco completo in
[`.env.example`](.env.example).

| Variabile | Dove si trova | Serve da |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | Sprint 0 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys (`sb_publishable_…`; nei progetti vecchi usa `NEXT_PUBLIC_SUPABASE_ANON_KEY`) | Sprint 0 |
| `GOOGLE_PLACES_API_KEY` | Google Cloud Console | Sprint 1 |
| `BREVO_API_KEY`, `BREVO_WEBHOOK_SECRET` | Brevo → SMTP & API | Sprint 3–4 |
| `SUPABASE_SECRET_KEY` | Supabase → API Keys (`sb_secret_…`), solo lato server | Sprint 3–4 |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Meta for Developers | Sprint 4 |

Le variabili con prefisso `NEXT_PUBLIC_` finiscono nel browser: sono pensate
per esserlo (la chiave publishable è protetta dalle regole RLS). Tutte le
altre restano sul server.

## 4. Configurare Supabase (una volta)

1. **Crea il progetto** su supabase.com (regione UE, es. Frankfurt).
2. **Applica la migrazione** `supabase/migrations/20261217000000_init.sql`.
   Due modi:
   - dalla dashboard: **SQL Editor** → incolla il file → Run;
   - con la CLI:
     ```bash
     npx supabase link --project-ref <ref-del-progetto>
     npx supabase db push
     ```
3. **Authentication → Sign In / Providers**:
   - **Email** attivo;
   - **Allow new users to sign up: OFF**. L'Hub è solo su invito: chi non è
     stato invitato non può entrare.
4. **Authentication → URL Configuration**:
   - **Site URL**: l'indirizzo di produzione (es. `https://pepitos-lead-hub.vercel.app`);
   - **Redirect URLs**: `https://<dominio>/auth/confirm` e
     `http://localhost:3000/auth/confirm`.
5. **Authentication → Emails → Templates**: incolla
   - in **Magic Link** il contenuto di `supabase/templates/magic_link.html`;
   - in **Invite user** il contenuto di `supabase/templates/invite.html`.

   Questi modelli contengono sia il **link** sia il **codice a 6 cifre**. Il
   codice serve per l'app installata su iPhone: lì il link si aprirebbe in
   Safari, mentre il codice si inserisce direttamente nell'app.
6. **Invita il primo utente**: Authentication → Users → **Invite user**. Il
   primo utente creato diventa **admin**, gli altri **operatori** (il ruolo si
   cambia poi da SQL o, più avanti, da Impostazioni).
7. Facoltativo ma consigliato per l'uso reale: **Authentication → Emails →
   SMTP Settings** con un mittente Pepitos (es. via Brevo SMTP). L'SMTP di prova
   di Supabase invia pochissime email all'ora.

## 5. Deploy su Vercel

1. Vercel → **Add New → Project** → importa `jefebcn/pepitoshub`.
2. Framework: Next.js (rilevato da solo). Nessuna impostazione di build da
   cambiare.
3. **Environment Variables**: aggiungi `NEXT_PUBLIC_SUPABASE_URL` e
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Production, Preview, Development).
4. **Deploy**. Ogni push su `main` pubblica in produzione; ogni altro ramo crea
   un'anteprima.
5. Torna in Supabase e metti l'URL di Vercel in **Site URL** e **Redirect URLs**
   (sezione 4, punto 4).

Nota: il piano Hobby di Vercel è per uso non commerciale. Per l'uso aziendale
di Pepitos valuta il piano Pro.

## 6. Installare l'app sul telefono

- **iPhone (Safari)**: apri il sito → Condividi → **Aggiungi alla schermata Home**.
- **Android (Chrome)**: apri il sito → menu ⋮ → **Installa app**.

Al primo accesso dall'app installata usa il **codice** che arriva via email.

## 7. Comandi

```bash
npm run dev        # sviluppo
npm run lint       # controllo del codice
npm run typecheck  # controllo dei tipi
npm run build      # build di produzione
npm start          # avvia la build
```

## 8. Struttura

```
app/          pagine (App Router); (app)/ = sezioni protette
components/   componenti condivisi e shadcn/ui
lib/          Supabase, letture dati, costanti
proxy.ts      protezione delle pagine (tutto tranne /login)
supabase/     migrazioni SQL, modelli email, config CLI
public/icons  icone PWA
```

Dettagli in [`CLAUDE.md`](CLAUDE.md).
