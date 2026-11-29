# Almaviva Login Extension

Estensione Chrome (Manifest V3) che gestisce il login e la sessione per il portale
appuntamenti visti **https://egy.almaviva-visa.it**.

L'autenticazione avviene **direttamente su Supabase Auth**: non esiste più alcun
backend intermedio su Render.

## Cosa fa

1. **Login** — dal popup inserisci email, password e la password dell'estensione.
   L'estensione chiama `POST {SUPABASE_URL}/auth/v1/token?grant_type=password` e
   ottiene `access_token` / `refresh_token`.
2. **Iniezione sessione** — i token vengono scritti nel `sessionStorage` della
   scheda aperta su `egy.almaviva-visa.it` (chiavi `access_token`, `id_token`,
   `expires_at`, `id_token_claims_obj`, ecc.) e la pagina viene ricaricata, così
   il sito risulta autenticato.
3. **Refresh automatico** — un `chrome.alarms` ogni **5 minuti** chiama
   `POST {SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, aggiorna lo
   storage locale e re-inietta i token in tutte le schede Almaviva aperte.
   Se Supabase risponde 400/401/403/410 i token vengono cancellati e l'alarm fermato.
4. **Salta step 1** — il pulsante "تخطي الصفحة الأولى" sblocca via DOM il secondo
   step dello stepper Angular (`mat-step-header`) della pagina di prenotazione.
5. **Content script** — nasconde il pulsante "افحص الأماكن المتاحة" dopo il login e
   rileva il ritorno allo step 1 per riabilitare il pulsante di skip.

## File

| File | Ruolo |
|---|---|
| `manifest.json` | Manifest V3: permessi `activeTab`, `scripting`, `storage`, `alarms` |
| `popup.html` / `popup.js` | UI (arabo, RTL), login Supabase, timer sessione, skip step |
| `background.js` | Service worker: alarm di refresh ogni 5 min e re-iniezione token |
| `content.js` | Script sul sito Almaviva: nasconde il pulsante e monitora gli step |

## Configurazione

I valori Supabase sono in cima a `popup.js` e `background.js`:

```js
const SUPABASE_URL = 'https://qednghicjqpwrmniffaj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_...';
```

Va usata **solo la publishable (anon) key**. La `SUPABASE_SECRET_KEY` non deve
mai finire in un'estensione: il codice è leggibile da chiunque la installi e
quella chiave bypassa le Row Level Security.

La password dell'estensione è la costante `_0xREQ` in `popup.js`.

## Installazione

Vedi [GUIDA.md](GUIDA.md).

## Note di sicurezza

- Email e password dell'utente vengono salvate in chiaro in `chrome.storage.local`
  per comodità di compilazione: lo storage è leggibile da chi ha accesso al profilo Chrome.
- Abilita le Row Level Security su tutte le tabelle del progetto Supabase.
- `host_permissions` include `http://*/*` e `https://*/*`: restringilo se non serve.
