// ============================================================
//  CONFIGURAZIONE — da compilare una sola volta (vedi LEGGIMI.md)
// ============================================================
window.IRC_CONFIG = {
  // 1) Incolla qui l'oggetto "firebaseConfig" che Firebase ti mostra
  //    in Impostazioni progetto → Le tue app → App web.
  firebase: {
    apiKey: "AIzaSyBktKfSzo-4zu8BTxvK7T7-iiidvIOws70",
    authDomain: "programmazione-formazione.firebaseapp.com",
    projectId: "programmazione-formazione",
    storageBucket: "programmazione-formazione.firebasestorage.app",
    messagingSenderId: "1008500347217",
    appId: "1:1008500347217:web:80198552fb525b1b470370",
    measurementId: "G-XSWY098LYZ"
  },
  // 2) Email dell'amministratore (la tua). Deve essere uguale a quella
  //    scritta in firestore.rules. Puoi metterne più di una.
  admin: ["andrea.lepri4@gmail.com"],
  // 3) Sicurezza (vedi SICUREZZA.md)
  //    Chiave del sito reCAPTCHA v3 per App Check (lascia "" finché non la crei)
  appCheckSiteKey: "",
  //    Uscita automatica dopo questi minuti senza usare l'app (0 = mai)
  inattivitaMinuti: 30,
  //    Notifiche sul telefono: chiave "Certificati push web" (Impostazioni progetto → Cloud Messaging).
  //    È pubblica. Lascia "" finché non la crei (vedi NOTIFICHE.md)
  vapidKey: "BDjE6Afj4wvCdi1OIqvWKcEXqlyUBSbE-zVH_ucU9rA_oE1_6IfIvBgkGZ81X5gJRaBGRDAYcTQUnEWRLgJ19WY",
  // 4) A chi scrivere per problemi di accesso o password dimenticata
  contattoRecupero: "andrea.lepri4@gmail.com"
};
