// ============================================================
//  CONFIGURAZIONE — da compilare una sola volta (vedi LEGGIMI.md)
// ============================================================
window.IRC_CONFIG = {
  // 1) Incolla qui l'oggetto "firebaseConfig" che Firebase ti mostra
  //    in Impostazioni progetto → Le tue app → App web.
  firebase: {
    apiKey: "INCOLLA_QUI",
    authDomain: "INCOLLA_QUI.firebaseapp.com",
    projectId: "INCOLLA_QUI",
    storageBucket: "INCOLLA_QUI.appspot.com",
    messagingSenderId: "INCOLLA_QUI",
    appId: "INCOLLA_QUI"
  },
  // 2) Email dell'amministratore (la tua). Deve essere uguale a quella
  //    scritta in firestore.rules. Puoi metterne più di una.
  admin: ["LA_TUA_EMAIL@esempio.it"],
  // 3) Sicurezza (vedi SICUREZZA.md)
  //    Chiave del sito reCAPTCHA v3 per App Check (lascia "" finché non la crei)
  appCheckSiteKey: "",
  //    Uscita automatica dopo questi minuti senza usare l'app (0 = mai)
  inattivitaMinuti: 30,
  // 4) A chi scrivere per problemi di accesso o password dimenticata
  contattoRecupero: "andrea.lepri4@gmail.com"
};
