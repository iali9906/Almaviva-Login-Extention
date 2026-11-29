# Guida all'uso

## 1. Installare l'estensione

1. Scarica/clona questa repository in una cartella locale.
2. Apri Chrome su `chrome://extensions`.
3. Attiva **Modalità sviluppatore** (in alto a destra).
4. Clicca **Carica estensione non pacchettizzata** e seleziona la cartella del progetto.
5. L'icona compare nella barra: fissala con la puntina per averla sempre a portata.

## 2. Preparare l'account Supabase

L'utente deve esistere in **Supabase → Authentication → Users** con email e password.
Se la conferma email è attiva nel progetto, l'account deve essere confermato,
altrimenti il login restituisce `email_not_confirmed`.

## 3. Login

1. Apri una scheda su `https://egy.almaviva-visa.it` e **lasciala aperta**
   (senza una scheda del sito il login mostra un errore).
2. Clicca sull'icona dell'estensione.
3. Compila:
   - **البريد الإلكتروني** — email dell'account Supabase
   - **كلمة مرور الحساب** — password dell'account Supabase
   - **كلمة مرور الإضافة** — password dell'estensione
4. Premi **تسجيل الدخول**.

Se va a buon fine: messaggio verde, la scheda Almaviva si ricarica già autenticata
e nella card in alto parte il countdown della sessione.

## 4. Sessione e refresh

Il badge mostra il tempo residuo del token. Ogni 5 minuti il service worker
rinnova il token tramite Supabase e lo re-inietta nelle schede Almaviva aperte:
non serve rifare il login finché il refresh token resta valido.
Se il refresh token scade o viene revocato, il timer si ferma e occorre rifare il login.

## 5. Saltare il primo step

Sulla pagina di prenotazione con lo stepper, premi
**تخطي الصفحة الأولى (فتح الخطوة 2)**: il secondo step viene sbloccato e selezionato.
Il pulsante si disattiva dopo l'uso e torna attivo automaticamente se ritorni allo step 1.

## 6. Problemi frequenti

| Messaggio | Causa | Soluzione |
|---|---|---|
| `باسورد الإضافة غير صحيح` | Password estensione errata | Controlla `_0xREQ` in `popup.js` |
| `Invalid login credentials` | Email/password Supabase errate | Verifica l'utente in Supabase |
| `افتح موقع egy.almaviva-visa.it في تبويب الأول` | Nessuna scheda Almaviva aperta | Apri il sito e riprova |
| `⚠️ افتح صفحة الحجز اللي فيها الخطوات الأول` | Non sei sulla pagina con lo stepper | Vai alla pagina di prenotazione |
| Il timer non parte | Service worker fermo | Da `chrome://extensions` → **Service worker** per vedere i log, poi ricarica l'estensione |

## 7. Dopo una modifica al codice

Su `chrome://extensions` premi l'icona di ricarica sulla card dell'estensione,
poi ricarica anche la scheda del sito Almaviva.
