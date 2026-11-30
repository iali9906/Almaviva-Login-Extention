# Guida all'uso

## Prerequisiti

1. **Dispositivo collegato su Supabase.** La chiave del dispositivo dell'account
   deve esistere su Supabase, collegata dal [BOT](https://github.com/iali9906/Almaviva-BOT)
   ("Collega Dispositivo") o importata con il suo script. Supportati entrambi i
   formati di riga: `pkcs8` + `device_id`, oppure `privateJwk` + `deviceId`.
2. **Server Render attivo.** [Almaviva-Login-Server](https://github.com/iali9906/Almaviva-Login-Server)
   deployato, con le variabili `SUPABASE_URL` e `SUPABASE_KEY` (chiave secret/service
   role). Con il flusso dal browser **non serve** `PROXY_URL`.
3. **Estensione installata** e portale `egy.almaviva-visa.it` aperto in una scheda.

## Login passo passo

1. Apri `egy.almaviva-visa.it` in una scheda del browser.
2. Clicca sull'icona dell'estensione per aprire il popup.
3. Inserisci:
   - **Email** e **password** dell'account Almaviva;
   - **password dell'estensione** (`mahmoud`, vedi README).
4. Premi il pulsante di login. L'estensione:
   - chiede a Render di firmare (`/sign-device`);
   - fa il login IAM verso Almaviva **dal tuo browser**;
   - se Almaviva risponde con una challenge, la fa firmare a Render
     (`/sign-challenge`) e completa;
   - salva i token e li inietta nel portale, ricaricando la pagina.
5. Il timer nel popup mostra la sessione attiva; i token si rinnovano da soli ogni
   5 minuti.

## Saltare la prima pagina (🔓)

Sulla pagina di prenotazione con gli step, premi **"Salta la prima pagina"**. Apre
lo Step 2 del wizard. Se torni allo Step 1 o alla home, il pulsante si riattiva da
solo.

## Errori comuni

| Messaggio | Causa | Rimedio |
|-----------|-------|---------|
| `بيانات الدخول غير صحيحة` (401) | email/password Almaviva errate | ricontrolla le credenziali |
| `الحساب مرتبط بجهاز آخر` (403) | account legato a un altro dispositivo | ricollega il dispositivo dal BOT |
| `توقيع الجهاز فشل` 404 | nessuna chiave su Supabase per l'account | collega il dispositivo dal BOT |
| `السيرفر لا يستجيب` | server Render spento/non raggiungibile | su Render free si spegne dopo ~15 min: riprova, si riavvia |
| `افتح موقع egy.almaviva-visa.it` | nessuna scheda del portale aperta | apri il portale prima del login |
| `باسورد الإضافة غير صحيح` | password dell'estensione errata | è quella in `popup.js` → `_0xREQ` |

## Note di sicurezza

- La **chiave privata** del dispositivo resta su Render (Supabase); il browser non la
  vede mai: riceve solo i token e le firme già calcolate.
- La **password dell'estensione** è solo una barriera locale nel popup, non una
  protezione crittografica. Non è la password dell'account Almaviva.
- Le chiamate ad Almaviva usano gli header di spoofing come il BOT; l'IP reale resta
  quello del tuo browser.
