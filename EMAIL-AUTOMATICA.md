# Email automatiche dal tuo Gmail (gratis)

Con questi passaggi gli avvisi dell'app partono da soli da **andrea.lepri4@gmail.com**.
Le email indirizzate a te partono dalla tua **email secondaria** (andrea.lepri1991@gmail.com).
Non serve Firebase a pagamento: usa Google Apps Script, gratuito (limite Google: circa 100 email al giorno per account).

## 1. Script sul Gmail principale (andrea.lepri4@gmail.com)
1. Entra in Gmail con **andrea.lepri4@gmail.com** e apri **https://script.google.com** → **Nuovo progetto**.
2. Cancella il testo che c'è e incolla tutto il contenuto del file `email/Codice.gs`. Dai un nome al progetto (es. "Avvisi Corsi IRC").
3. In alto nel codice trovi `var CHIAVE = 'scrivi-qui-la-tua-parola-segreta';`: sostituisci il testo tra gli apici con una parola segreta lunga inventata da te (almeno 20 caratteri, es. tre parole e dei numeri). Salva (💾).
4. **Esegui il deployment** → **Nuovo deployment** (sempre "Nuovo", anche se cambi il codice in seguito: aggiornare un deployment esistente può continuare a usare il codice vecchio) → tipo ⚙️ **Applicazione web**:
   - Esegui come: **Me**
   - Chi può accedere: **Chiunque**
   Premi **Esegui il deployment**, poi **Autorizza accesso** e scegli il tuo account (Google avvisa che l'app non è verificata: **Avanzate → Vai a … (non sicuro)**, perché lo script è tuo).
5. Copia l'**URL dell'applicazione web**: inizia con `https://script.google.com/macros/s/` e finisce con `/exec`. Ogni nuovo deployment ha un URL diverso: nell'app va sempre l'ultimo.

## 2. Script sulla email secondaria (andrea.lepri1991@gmail.com)
Ripeti gli stessi passaggi entrando con **andrea.lepri1991@gmail.com** (puoi usare un'altra chiave).

## 3. Nell'app
Apri l'app → ☰ → **Accessi** → sezione **📧 Invio automatico delle email**:
- Indirizzo script e chiave del Gmail principale
- Indirizzo script e chiave dell'email secondaria

Nei campi "Indirizzo script" va solo l'URL `https://script.google.com/macros/s/…/exec`, **mai un indirizzo email**. La chiave deve essere identica a quella scritta nel codice.
Premi **Salva**, poi **Manda una prova a me**: deve arrivarti una email dalla secondaria.

## Sicurezza
- Indirizzo e chiave sono salvati nel database in una zona che può leggere solo l'amministratore.
- Chi non conosce la chiave non può usare lo script. Se pensi che la chiave sia uscita, cambiala nel codice, fai un Nuovo deployment e aggiorna URL e chiave nell'app.
- Lo script invia solo email, una per destinatario; non legge la tua posta.
