# Email automatiche dal tuo Gmail (gratis)

Con questi passaggi gli avvisi dell'app partono da soli da **andrea.lepri4@gmail.com**.
Le email indirizzate a te partono dalla tua **email secondaria** (andrea.lepri1991@gmail.com).
Non serve Firebase a pagamento: usa Google Apps Script, gratuito (limite Google: circa 100 email al giorno per account).

## 1. Script sul Gmail principale (andrea.lepri4@gmail.com)
1. Entra in Gmail con **andrea.lepri4@gmail.com** e apri **https://script.google.com** → **Nuovo progetto**.
2. Cancella il testo che c'è e incolla tutto il contenuto del file `email/Codice.gs`. Dai un nome al progetto (es. "Avvisi Corsi IRC") e salva (💾).
3. ⚙️ **Impostazioni progetto** → in fondo **Proprietà script** → **Aggiungi proprietà**: nome `CHIAVE`, valore una parola segreta lunga inventata da te (almeno 20 caratteri, es. tre parole e dei numeri). Salva.
4. **Esegui il deployment** → **Nuovo deployment** → tipo ⚙️ **Applicazione web**:
   - Esegui come: **Me**
   - Chi può accedere: **Chiunque**
   Premi **Esegui il deployment**, poi **Autorizza accesso** e scegli il tuo account (Google avvisa che l'app non è verificata: **Avanzate → Vai a … (non sicuro)**, perché lo script è tuo).
5. Copia l'**URL dell'applicazione web** (finisce con `/exec`).

## 2. Script sulla email secondaria (andrea.lepri1991@gmail.com)
Ripeti gli stessi passaggi entrando con **andrea.lepri1991@gmail.com** (puoi usare un'altra CHIAVE).

## 3. Nell'app
Apri l'app → ☰ → **Accessi** → sezione **📧 Invio automatico delle email**:
- Indirizzo script e chiave del Gmail principale
- Indirizzo script e chiave dell'email secondaria
Premi **Salva**, poi **Manda una prova a me**: deve arrivarti una email dalla secondaria.

## Sicurezza
- Indirizzo e chiave sono salvati nel database in una zona che può leggere solo l'amministratore.
- Chi non conosce la chiave non può usare lo script. Se pensi che la chiave sia uscita, cambiala nelle Proprietà script e nell'app.
- Lo script invia solo email, una per destinatario; non legge la tua posta.
