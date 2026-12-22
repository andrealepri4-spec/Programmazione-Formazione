# Protezione massima – cosa fare (una volta sola)

Il codice è già pronto. Questi passaggi li puoi fare solo tu, perché servono il tuo account Google, Firebase e GitHub.

## Chi può fare cosa
- **Amministratore (solo tu):** la tua email è scritta in `config.js` e in `firestore.rules`. Nessun altro può diventarlo dall'app.
- **Coordinatori e istruttori:** vedono solo le proprie pagine. Tutto il resto lo bloccano le regole del database, non solo l'app.
- **Compensi, tariffe, pagamenti, contatti e storico completo:** sono nella sezione `privato` e li leggi e scrivi solo tu.

## 1. GitHub
1. Crea il repository come **Privato** (Settings → General → Danger Zone → Change visibility → Private).
2. **Non** attivare GitHub Pages: l'app va pubblicata su Firebase Hosting (punto 4).
3. Attiva la verifica in due passaggi sul tuo account GitHub: Settings → Password and authentication → Two-factor authentication.
4. Non caricare mai file `.json` di backup: sono già esclusi.

## 2. Firebase – Accesso (Authentication)
1. Authentication → Metodo di accesso: lascia attivo **solo Email/Password**.
2. Authentication → Impostazioni → **Domini autorizzati**: lascia solo il dominio dell'app (es. `nome-progetto.web.app`) e `localhost`. Togli tutti gli altri.
3. Authentication → Impostazioni → **Protezione dall'enumerazione delle email**: attivala.
4. Authentication → Impostazioni → **Criteri password**: almeno 8 caratteri, con lettere e numeri, in modalità "Richiedi". Questa voce compare dopo il passaggio a Identity Platform, che è gratuito fino a 50.000 utenti al mese.
5. **Verifica in due passaggi per te:** Authentication → Impostazioni → Autenticazione a più fattori → TOTP (app tipo Google Authenticator). Scrivimi quando l'hai attivata e aggiungo nell'app la schermata per il codice.

## 3. Firebase – Database
1. Firestore Database → **Regole**: incolla il contenuto di `firestore.rules`. Prima sostituisci `la_tua_email@esempio.it` con la tua email in minuscolo, poi premi **Pubblica**.
2. In `config.js` scrivi la stessa email in `admin`.

## 4. Pubblicazione su Firebase Hosting
1. Installa gli strumenti: `npm install -g firebase-tools`, poi `firebase login`.
2. Nella cartella dell'app: `firebase use --add` (scegli il progetto), poi `firebase deploy`.
3. Il file `firebase.json` aggiunge le intestazioni di sicurezza:
   - HTTPS obbligatorio;
   - la pagina non si può incorporare in altri siti;
   - non può caricare codice esterno;
   - nessun accesso a fotocamera, microfono o posizione.

## 5. App Check (solo la vostra app può usare il database)
1. Vai su https://www.google.com/recaptcha/admin e crea una chiave **reCAPTCHA v3** per il dominio dell'app.
2. In Firebase → App Check → registra l'app web con quella chiave. Copia la *chiave del sito* in `config.js` → `appCheckSiteKey`.
3. Scarica https://www.gstatic.com/firebasejs/10.14.1/firebase-app-check-compat.js e mettilo nella cartella `vendor/`.
4. Dopo qualche giorno di prova, in App Check → Firestore premi **Applica** (enforce).

## 6. Chiave API (limitata al vostro sito)
Google Cloud Console → API e servizi → Credenziali → la chiave "Browser key". Imposta:
- **Restrizioni applicazione → Referrer HTTP:** `https://nome-progetto.web.app/*` e `https://nome-progetto.firebaseapp.com/*`.
- **Restrizioni API:** Identity Toolkit, Token Service, Cloud Firestore e Firebase App Check.

## 7. Controllo costi e copie
- Lascia il piano **Spark** (gratuito). Se passi a Blaze, imposta un **avviso di budget**, per esempio 5 €.
- Fai ogni mese la copia dall'app: Istruttori → Copia di sicurezza. Conservala offline.

## Già attivo nell'app
- Registrazione con password di almeno 8 caratteri con lettere e numeri.
- **Email confermata obbligatoria** per tutti prima di entrare.
- Nessun accesso finché non abiliti la persona dal pannello **Accessi**.
- **Uscita automatica** dopo 30 minuti di inattività (si cambia in `config.js` → `inattivitaMinuti`).
- Casella **"Computer condiviso"** al login: si esce chiudendo il browser.
- Pulsante **"Esci da tutti i dispositivi"**, solo per te: chiude subito ogni sessione aperta, per esempio se qualcuno perde il telefono. Le regole del database rifiutano le sessioni vecchie.
- Ognuno può modificare solo le proprie disponibilità e la propria registrazione, e solo nei campi previsti.
- **Protezioni della pagina anche su GitHub Pages** (che non legge `firebase.json`): regole di sicurezza dei contenuti (CSP) scritte dentro la pagina, nessun indirizzo completo passato ad altri siti, e blocco se qualcuno prova a inserire l'app dentro un altro sito.

## Telefono e computer
L'app si installa con il logo del centro:
- **iPhone:** Safari → Condividi → "Aggiungi a schermata Home".
- **Android:** Chrome → menu ⋮ → "Installa app".
- **Computer:** Chrome o Edge → icona "Installa" nella barra degli indirizzi.

Consiglio a tutti di tenere il blocco schermo attivo (PIN, impronta o volto) sul dispositivo.

## Dati salvati sul dispositivo (offline)
- Per funzionare offline l'app tiene una copia dei dati che l'utente può già vedere (le regole del database non cambiano: ognuno ha in copia solo ciò che può leggere).
- La copia viene cancellata a ogni uscita; con "Computer condiviso" non viene proprio creata.
- Se l'amministratore toglie l'accesso a una persona mentre è offline, la sessione si chiude e la copia si cancella appena il dispositivo torna in rete.
