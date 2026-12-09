# RetroVault

La tua libreria personale di software retro — retrogaming e retrocomputing —
sincronizzata con il tuo account, come fa Steam: installi l'app su qualsiasi
PC, accedi, e ritrovi subito tutto quello che hai salvato, con i link sorgente
pronti per riscaricare e reinstallare.

## Cosa fa (v0.1)

- **Account**: registrazione e login, la libreria è agganciata al tuo account
- **Libreria sincronizzata**: ogni voce è una scheda con titolo, sistema
  (Amiga, C64, DOS, SNES…), versione, tag, URL sorgente e note di installazione
- **Ricerca e filtri**: cerca per nome, tag o versione; filtra per sistema
- **Apri sorgente**: un click e si apre la pagina del download nel browser
- **Multi-dispositivo**: stessa libreria su tutti i PC dove accedi

## Stack

- [Tauri 2](https://v2.tauri.app/) (Rust) per l'app desktop
- React + TypeScript + Vite per l'interfaccia
- [Supabase](https://supabase.com/) per autenticazione e database
  (PostgreSQL con Row Level Security: ognuno vede solo le proprie voci)

## Setup

### 1. Prerequisiti

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://rustup.rs/)
- Prerequisiti Tauri per il tuo OS:
  [guida ufficiale](https://v2.tauri.app/start/prerequisites/)
  (su Linux/Debian: `libwebkit2gtk-4.1-dev`, `build-essential`, ecc.)

### 2. Crea il progetto Supabase (gratis)

1. Crea un nuovo progetto su [supabase.com](https://supabase.com)
2. Apri **SQL Editor** ed esegui il contenuto di `supabase/schema.sql`
3. Da **Settings → API** copia `Project URL` e `anon public key`

### 3. Configura l'app

```bash
npm install
cp .env.example .env
```

Poi modifica `.env` con i valori di Supabase:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=la-tua-anon-key
```

### 4. Avvia in sviluppo

```bash
npm run tauri dev
```

### 5. Build di rilascio

Su Windows, il modo più semplice è doppio clic su **`build-installer.bat`**:
prepara l'ambiente, installa le dipendenze, compila e apre la cartella con
l'installer pronto.

In alternativa, da terminale:

```bash
npm run tauri build
```

L'installer `.msi` si trova in `src-tauri/target/release/bundle/msi/`.

> Nota: chi **installa** il `.msi` non ha bisogno di Node, Rust né degli SDK:
> il pacchetto è autonomo (WebView2 incluso, scaricato automaticamente se
> assente). Questi prerequisiti servono solo su chi **compila**.
>
> Consiglio: carica ogni nuovo `.msi` in una release su GitHub (sezione
> Releases), così puoi reinstallare l'app su qualsiasi PC direttamente dal
> sito, senza ricompilare.

## Struttura

```
src/                  interfaccia React (login, libreria, form voci)
src-tauri/            shell desktop Tauri (Rust)
supabase/schema.sql   tabelle + politiche di sicurezza (RLS)
```

## Prossimi passi (roadmap)

- Import/export della libreria in JSON e CSV
- Campi per percorsi di installazione e avvio con l'emulatore giusto
- Backup allegati (solo link/metadata, mai file protetti da copyright)
- Statistiche: cosa hai installato dove e quando

## Note legali

RetroVault salva **link e metadati**: non distribuisce ROM, immagini disco o
software coperto da copyright. Ogni utente è responsabile dei contenuti che
scarica dalle sorgenti che aggiunge.
