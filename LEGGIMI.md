# Corsi IRC — versione GitHub + Firebase

Questa cartella contiene l'app "Corsi IRC" pronta per essere pubblicata su **GitHub Pages**.
Login e dati passano da **Firebase**, un servizio gratuito di Google:
- ogni istruttore si registra con **email e password** sue;
- la parte di gestione (riepilogo disponibilità, conteggi, compensi, istruttori, statistiche) la vede e la modifica **solo l'amministratore**;
- ogni istruttore vede le disponibilità di tutti ma modifica solo la propria colonna;
- un istruttore entra solo dopo che l'amministratore lo ha **abilitato**.

Ci vogliono circa 30 minuti, una volta sola.

## File

| File | Cosa contiene |
|---|---|
| `index.html` | L'app (generata dalla versione Claude, non modificarla a mano) |
| `config.js` | **Da compilare**: configurazione di Firebase ed email dell'amministratore |
| `shim.js` | Login, collegamento al database, pannello "Accessi" e importazione dati |
| `firestore.rules` | **Da compilare**: regole di sicurezza del database |
| `vendor/` | Librerie Firebase (incluse, così l'app non dipende da altri siti) |

> Non mettere mai su GitHub il file di copia di sicurezza (`corsi-irc-backup-....json`): contiene contatti e compensi. Il file `.gitignore` lo esclude già.

## 1. Scarica i dati dall'app attuale

Apri l'app su Claude, vai in **Istruttori → Copia di sicurezza** e premi **Scarica tutti i dati (JSON)**. Tieni il file sul computer.

## 2. Crea il progetto Firebase

1. Vai su <https://console.firebase.google.com> ed entra con un account Google.
2. **Crea un progetto** (per esempio `corsi-irc`). Google Analytics non serve.
3. Nella pagina del progetto premi l'icona **`</>` (App web)**, dai un nome e registra l'app. Firebase ti mostra un blocco `firebaseConfig = { apiKey: ..., ... }`.
4. Apri `config.js` e copia quei valori al posto di `INCOLLA_QUI`. In `admin` scrivi la tua email.
5. Menu **Build → Authentication → Inizia → Email/password**: attivalo e salva.
6. Menu **Build → Firestore Database → Crea database**: scegli una località in Europa (per esempio `eur3` o `europe-west`) e la **modalità di produzione**.
7. Sempre in Firestore, scheda **Regole**: cancella tutto, incolla il contenuto di `firestore.rules`, sostituisci `la_tua_email@esempio.it` con la tua email **in minuscolo** e premi **Pubblica**.

## 3. Pubblica su GitHub Pages

1. Su <https://github.com> crea un nuovo repository (per esempio `corsi-irc`). Con un account gratuito GitHub Pages funziona solo con repository **pubblici**. Non è un problema: nel codice non ci sono dati, che stanno tutti in Firebase e sono protetti dalle regole.
2. Nel repository: **Add file → Upload files**, trascina tutti i file e la cartella `vendor`, poi **Commit**.
3. **Settings → Pages**: in "Branch" scegli `main` e la cartella `/ (root)`, poi **Save**. Dopo un minuto l'indirizzo sarà del tipo `https://TUONOME.github.io/corsi-irc/`.
4. Torna su Firebase: **Authentication → Impostazioni → Domini autorizzati → Aggiungi dominio** e scrivi `TUONOME.github.io`.

## 4. Primo accesso (amministratore)

1. Apri l'indirizzo dell'app, premi **Registrati** e crea l'account con **la stessa email** scritta in `config.js` e nelle regole.
2. Conferma l'email con il link che ricevi, poi premi **Ho confermato**.
3. In basso a destra premi **Accessi** e, in "Importa una copia di sicurezza", scegli il file JSON del punto 1. Ricarica la pagina: ritrovi istruttori, corsi, disponibilità, storico e tariffe.

## 5. Gli istruttori

1. Mandagli l'indirizzo dell'app: si registrano con nome, email e password.
2. Tu apri **Accessi** e premi **Abilita** accanto al loro nome.
3. Loro premono **Controlla di nuovo** ed entrano: scelgono il proprio nominativo e inseriscono le disponibilità.
4. In **Istruttori → Registrazioni** controlli che ognuno sia collegato al nominativo giusto.

Per togliere l'accesso a qualcuno: **Accessi → Abilitato ✓**.
Chi dimentica la password usa **Password dimenticata?** nella pagina di accesso.

## Differenze rispetto alla versione Claude

- **Email ai corsisti/istruttori**: invece di partire da Gmail, l'email si apre già compilata nel tuo programma di posta (destinatari in copia nascosta). Tu controlli e premi Invia. WhatsApp e "Copia testo" funzionano come prima.
- Tutto il resto (calendario, disponibilità, conteggi, compensi, statistiche, PDF, calendario .ics) è identico.

## Modifiche future

Chiedi le modifiche a Claude sulla versione attuale. Claude rigenera `index.html` con lo script `build.py`: a quel punto basta ricaricare su GitHub **solo `index.html`** (Add file → Upload files, sovrascrive).

## Costi

Il piano gratuito di Firebase (Spark) basta ampiamente per qualche decina di istruttori. GitHub Pages è gratuito.

## Sicurezza
Per la protezione massima segui **SICUREZZA.md** (GitHub privato, Firebase Hosting, regole, App Check, chiave API limitata).

## Accesso, uscita e password
- Ognuno entra con la sua email e la password scelta alla prima registrazione. Dal menu a tendina "Esci" chiude la sessione: per rientrare serve di nuovo la password.
- "Password dimenticata?" nella schermata di accesso manda un link per sceglierne una nuova.
- Per qualsiasi problema di accesso la schermata indica il contatto scritto in `config.js` → `contattoRecupero` (ora: andrea.lepri4@gmail.com).

## Senza connessione (offline)
- Dopo il primo accesso con la rete, l'app si apre anche senza connessione e mostra gli ultimi dati scaricati.
- Le modifiche fatte offline vengono salvate sul dispositivo e inviate da sole quando torna la rete (compare "Connessione tornata: tutto sincronizzato").
- In basso compare una barra gialla "Sei offline" finché manca la rete.
- Con "Computer condiviso" non resta nulla salvato sul dispositivo: offline si vedono solo i dati già aperti e non bisogna chiudere la pagina prima che torni la rete.
- Quando si esce (Esci, 30 minuti di inattività, "Esci da tutti i dispositivi", accesso tolto) la copia locale dei dati viene cancellata.
