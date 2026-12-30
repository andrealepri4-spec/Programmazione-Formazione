# Notifiche sul telefono (anche ad app chiusa) — GRATIS

Cosa arriva:
- **a te**: "📅 Disponibilità aggiornata — Valli G.: +2 −1" quando un istruttore inserisce o cambia le disponibilità
  (la notifica parte circa 2 minuti dopo che ha finito di modificare, così non ne arriva una per ogni casella);
- **agli istruttori**: quando un corso che li riguarda viene inserito, cambiato, annullato o eliminato
  ("Sei stato inserito in un corso", "Sei stato tolto", "Corso modificato"…);
- **ai coordinatori**: ogni variazione dei corsi.

Sull'icona dell'app compare il **numero** delle novità non ancora viste (su Android un pallino;
non è possibile mettere un punto esclamativo: i telefoni accettano solo numero o pallino).
Toccando la notifica si apre l'app nella pagina giusta.

**Costi: zero.** Non serve il piano Blaze. Le notifiche usano Firebase Cloud Messaging (gratuito) e uno
script Google gratuito sul tuo account che controlla il database ogni minuto (circa 3.000 letture al giorno,
le letture gratuite sono 50.000 al giorno).
Google concede agli account gratuiti 90 minuti al giorno di esecuzione: ogni controllo dura circa 1 secondo
(circa 25 minuti al giorno). Se un giorno si superassero 60 minuti, lo script controlla ogni 5 minuti fino a mezzanotte.
Per vedere il consumo: nello script scegli la funzione **consumo** → ▶ Esegui.

**iPhone/iPad:** funziona solo con l'app installata sulla schermata Home (☰ → Installa l'app), iOS 16.4 o successivo.
**Android e PC:** funziona da Chrome/Edge, meglio con l'app installata.

---

## Cosa devi fare tu (una volta sola, circa 10 minuti)

### 1. Chiave per le notifiche web (pubblica)
1. Console Firebase → progetto **programmazione-formazione** → ⚙️ **Impostazioni progetto** → scheda **Cloud Messaging**.
2. In fondo, **Configurazione web → Certificati push web** → **Genera coppia di chiavi**.
3. Copia la chiave (lunga, di solito inizia con "B") e **mandala a Claude**: è pubblica, va in `config.js` → `vapidKey`.

### 2. Regole del database
Copia il nuovo `firestore.rules` in Console Firebase → Firestore → **Regole** → **Pubblica**
(aggiunge solo la parte `push`: ognuno può salvare solo il codice del proprio telefono).

### 3. Lo script che manda le notifiche (sul tuo account Google)
1. Console Firebase → ⚙️ **Impostazioni progetto** → scheda **Account di servizio** → **Genera nuova chiave privata** → si scarica un file `.json`.
   **È una chiave segreta: non mandarla a nessuno, nemmeno a Claude.**
2. Vai su https://script.google.com con **andrea.lepri4@gmail.com** → **Nuovo progetto** → chiamalo "Notifiche corsi".
3. Cancella tutto e incolla il contenuto di `email/Notifiche.gs`.
4. Apri il file `.json` con un editor di testo (Blocco note / TextEdit), copia **tutto** (dalla prima `{` all'ultima `}`)
   e incollalo al posto di `{}` nella riga `var CHIAVE_SERVIZIO = {};`
5. 💾 **Salva**. In alto scegli la funzione **attiva** → **▶ Esegui** → autorizza
   (se compare "Google non ha verificato l'app": **Avanzate → Vai a Notifiche corsi**).
6. Nel registro deve comparire "Controllo automatico attivato". Poi **cancella il file .json** dal computer (e dal cestino).
7. Non condividere questo progetto con nessuno. Per fermare tutto: funzione **disattiva** → Esegui.

Se nel registro compare un errore 403 su "fcm": Google Cloud Console → API e servizi → abilita
**Firebase Cloud Messaging API**.

### 4. Attivare le notifiche sul telefono
Ognuno, aprendo l'app, vede in basso "🔔 Notifiche sul telefono → **Attiva**" (oppure ☰ → Impostazioni → Notifiche sul telefono).
Accetta il permesso del telefono e basta. Fallo anche tu sul tuo telefono, poi riesegui **attiva** nello script:
ti arriva "✅ Notifiche attive" come prova.

## Sicurezza
- Ognuno salva solo il codice del proprio telefono (`push/{uid}`), con la propria email: nessuno può ricevere le notifiche di un altro.
- Le notifiche le manda solo il tuo script; la chiave segreta resta nel tuo account Google.
- Quando qualcuno esce dall'app (o viene bloccato) il suo telefono smette di ricevere le notifiche.
- Il testo delle notifiche contiene solo tipo di corso, data, orario, aula e il nome di chi ha cambiato le disponibilità. Mai i casi clinici.
