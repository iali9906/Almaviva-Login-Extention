# Almaviva Login Extension

Estensione Chrome (Manifest V3) che fa il **login firmato con device binding** sul
portale prenotazioni Almaviva (`egy.almaviva-visa.it`) e inietta i token nel sito,
così non devi passare dalla schermata di accesso ufficiale.

Il login firmato richiede la chiave privata del dispositivo. Per non metterla nel
browser, l'estensione lavora insieme a due componenti:

```
Estensione (Chrome)  ──►  Almaviva-Login-Server (Render)   firma soltanto, legge la chiave da Supabase
       │                         ▲
       │  le chiamate ad Almaviva partono da QUI (IP dell'utente)
       ▼
egyiam / egyapi.almaviva-visa.it
```

- Il **server** ([Almaviva-Login-Server](https://github.com/iali9906/Almaviva-Login-Server))
  legge la chiave del dispositivo da Supabase e **firma soltanto** (`/sign-device`,
  `/sign-challenge`). La chiave privata non lascia mai il server.
- Le **chiamate ad Almaviva** (challenge IAM, refresh token) partono dal **browser**,
  cioè dal tuo IP, con gli header di spoofing `X-Forwarded-For` / `X-Originating-IP`
  come il [BOT](https://github.com/iali9906/Almaviva-BOT). Questo evita il WAF di
  Almaviva, che chiude le connessioni dagli IP dei datacenter (errore `curl (56)`).
- La chiave viene collegata in precedenza dal BOT ("Collega Dispositivo") o dal suo
  script di import, e salvata su Supabase.

## Cosa fa

1. **Login** (pulsante principale): firma su Render, poi fa il login IAM dal browser,
   salva i token e li inietta in `sessionStorage` del portale nel formato atteso,
   ricaricando la pagina. Sei loggato senza usare la schermata ufficiale.
2. **Refresh automatico**: ogni 5 minuti rinnova i token dal browser
   (`grant_type=refresh_token`) e li reinietta nel portale.
3. **Salta la prima pagina** (🔓): sblocca e apre lo Step 2 del wizard di prenotazione.
4. **Nasconde il pulsante "controlla posti disponibili"** e, se torni allo Step 1 o
   alla home, riattiva il pulsante di skip.

Non fa check appuntamenti, booking o checkout automatici: quella parte resta nel BOT.
L'estensione ti logga e manipola la UI del portale.

## Installazione

1. `chrome://extensions` → attiva **Modalità sviluppatore**.
2. **Carica estensione non pacchettizzata** → seleziona questa cartella.
3. Apri `egy.almaviva-visa.it` in una scheda, poi apri il popup dell'estensione.

Dopo ogni aggiornamento del codice, torna su `chrome://extensions` e premi
**Ricarica** sull'estensione.

## Configurazione

| Dove | Cosa |
|------|------|
| `almaviva.js` → `_SRV` | URL del server Render (default `https://almaviva-login-server.onrender.com`) |
| `almaviva.js` → `_KEY` | va valorizzata **solo** se su Render è impostata `CLIENT_API_KEY` (deve combaciare) |
| `popup.js` → `_0xREQ` | password dell'estensione (vedi sotto) |

### Password dell'estensione

La password che il popup chiede prima del login e dello skip è **hardcoded** in
`popup.js`, riga 2:

```js
const _0xREQ = 'mahmoud';
```

Per cambiarla, modifica quel valore e ricarica l'estensione.

## File

| File | Ruolo |
|------|-------|
| `popup.html` / `popup.js` | interfaccia del popup, login, pulsante skip, timer sessione |
| `background.js` | service worker: refresh automatico dei token ogni 5 min |
| `almaviva.js` | login e refresh dal browser + firma su Render + IP spoofing (condiviso da popup e background) |
| `content.js` | gira sul portale: nasconde il pulsante di controllo posti e sorveglia il wizard |
| `manifest.json` | permessi e registrazione dei file |

Guida d'uso passo passo: [GUIDA.md](GUIDA.md).
