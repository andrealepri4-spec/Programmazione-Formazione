/* anti-clickjacking: GitHub Pages non invia frame-ancestors */
try{if(window.top!==window.self){document.documentElement.style.display="none";window.top.location=window.self.location.href;}}catch(e){document.documentElement.style.display="none";}
// ============================================================
//  Ponte tra l'app e Firebase: login con email e password,
//  database Firestore, scaricamento file, email tramite il
//  programma di posta. Non serve modificarlo.
// ============================================================
(function () {
  'use strict';
  const C = window.IRC_CONFIG || {};
  const ADMIN = (C.admin || []).map(e => String(e).trim().toLowerCase());
  const css = `
  #fbx{position:fixed;inset:0;z-index:9999;background:#1a1a1a;color:#fff;display:flex;align-items:center;justify-content:center;padding:16px;font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
  #fbx .card{background:#fff;color:#1a1a1a;border-radius:14px;padding:26px 24px;width:100%;max-width:380px;box-shadow:0 10px 40px rgba(0,0,0,.4)}
  #fbx h1{margin:0 0 4px;font-size:22px}#fbx h1 b{color:#c0392b}
  #fbx p{margin:6px 0 14px;color:#555;font-size:14px}
  #fbx label{display:block;font-size:13px;font-weight:600;margin:10px 0 4px}
  #fbx input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #bbb;border-radius:8px;font:inherit;min-height:44px}#fbx input,#fbx select,#fbx textarea,#fbAcc input,#fbAcc select{background:#fff!important;color:#111!important;-webkit-text-fill-color:#111!important;caret-color:#111!important;color-scheme:light!important}#fbx input::placeholder{color:#888!important;-webkit-text-fill-color:#888!important}#fbx input:-webkit-autofill{-webkit-box-shadow:0 0 0 40px #fff inset!important;-webkit-text-fill-color:#111!important}
  #fbx button{width:100%;margin-top:16px;padding:11px;border:0;border-radius:8px;background:#1a1a1a;color:#fff;font:inherit;font-weight:700;cursor:pointer;min-height:44px}
  #fbx button.g{background:#eee;color:#1a1a1a;margin-top:8px}
  #fbx .lnk{background:none;color:#1a1a1a;text-decoration:underline;font-weight:400;padding:4px;margin-top:6px;min-height:0}
  #fbx .err{color:#c0392b;font-size:14px;min-height:1.2em;margin-top:10px}
  #fbx .ok{color:#1e7d32}
  #fbOut{position:fixed;bottom:12px;right:12px;z-index:50;display:flex;gap:6px}
  #fbOut button{border:1px solid #1a1a1a;background:#1a1a1a;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25);border-radius:7px;padding:6px 10px;font:13px system-ui,sans-serif;cursor:pointer}
  #fbAcc{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.5);display:flex;align-items:flex-start;justify-content:center;padding:40px 12px;overflow:auto;font:15px/1.45 system-ui,sans-serif}
  #fbAcc .card{background:#fff;color:#1a1a1a;border-radius:12px;padding:20px;width:100%;max-width:720px}
  #fbAcc table{width:100%;border-collapse:collapse;margin-top:10px}
#fbAccL{overflow-x:auto}#fbAcc td select{font-size:14px;padding:4px;border:1px solid #bbb;border-radius:6px;width:100%;min-width:120px}@media(max-width:600px){#fbAcc td,#fbAcc th{font-size:12px;padding:6px 4px}#fbAcc .card{padding:14px}}#fbAcc td,#fbAcc th{border-bottom:1px solid #ddd;padding:8px 6px;text-align:left;font-size:14px}
  #fbAcc button{border:1px solid #bbb;background:#fff;border-radius:7px;padding:6px 12px;cursor:pointer;font:inherit}
  #fbAcc button.on{background:#1e7d32;color:#fff;border-color:#1e7d32}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const configured = C.firebase && C.firebase.apiKey && !/INCOLLA/.test(C.firebase.apiKey);
  let auth = null, fs = null;
  if (configured) {
    firebase.initializeApp(C.firebase);
    // App Check: solo richieste dalla vostra app (attivo se in config.js c'è la chiave reCAPTCHA)
    if (C.appCheckSiteKey && firebase.appCheck) { try { firebase.appCheck().activate(new firebase.appCheck.ReCaptchaV3Provider(C.appCheckSiteKey), true); } catch (e) { console.warn('App Check', e); } }
    auth = firebase.auth();
    try { auth.languageCode = 'it'; } catch (e) { }
    fs = firebase.firestore();
    try { fs.settings({ ignoreUndefinedProperties: true, merge: true }); } catch (e) { }
  }

  const ERR = {
    'auth/invalid-email': 'Email non valida.',
    'auth/user-not-found': 'Email o password non corrette.',
    'auth/wrong-password': 'Email o password non corrette.',
    'auth/invalid-credential': 'Email o password non corrette.',
    'auth/invalid-login-credentials': 'Email o password non corrette.',
    'auth/email-already-in-use': 'Esiste già un account con questa email: usa "Accedi".',
    'auth/weak-password': 'Password troppo debole: almeno 8 caratteri, con almeno una lettera e un numero.',
    'auth/password-does-not-meet-requirements': 'Password troppo debole: almeno 8 caratteri, con almeno una lettera e un numero.',
    'auth/requires-recent-login': 'Per sicurezza esci e rientra, poi riprova.',
    'auth/too-many-requests': 'Troppi tentativi: riprova tra qualche minuto.',
    'auth/network-request-failed': 'Connessione assente: controlla internet e riprova.'
  };
  const msg = e => ERR[e && e.code] || ('Errore: ' + ((e && (e.code || e.message)) || 'sconosciuto'));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let box = null;
  function screen(html) {
    { const c = document.getElementById('splc'); if (c) c.remove(); }
    if (!box) { box = document.createElement('div'); box.id = 'fbx'; document.body.appendChild(box); }
    box.innerHTML = '<div class="card"><h1>Formazione<br><b>Programmazione</b></h1>' + html + '</div>';
    box.style.display = 'flex';
    return box;
  }
  function hideScreen() { if (box) box.style.display = 'none'; }
  const isAdmin = u => !!u && !!u.email && ADMIN.includes(u.email.toLowerCase());

  function loginScreen(mode) {
    mode = mode || 'in';
    const up = mode === 'up', fg = mode === 'reset';
    const b = screen(
      '<p>' + (up ? 'Crea il tuo account. Dopo la registrazione l\'amministratore deve abilitarti.' : fg ? 'Scrivi la tua email: ti mandiamo il link per scegliere una nuova password.' : 'Accedi con la tua email e la tua password.') + '</p>' +
      '<form id="fbF">' +
      (up ? '<label>Nome e cognome<input id="fbN" autocomplete="name" required></label>' : '') +
      '<label>Email<input id="fbE" type="email" autocomplete="email" required></label>' +
      (fg ? '' : '<label>Password<input id="fbP" type="password" autocomplete="' + (up ? 'new-password' : 'current-password') + '" required minlength="' + (up ? 8 : 6) + '"></label>' + (up ? '<p style="margin:4px 0 0;font-size:12px">Almeno 8 caratteri, con almeno una lettera e un numero.</p>' : '') + '<label style="display:flex;gap:8px;align-items:center;font-weight:400"><input id="fbS" type="checkbox" style="width:auto;min-height:0"> Computer condiviso (esci alla chiusura)</label>') +
      '<button type="submit">' + (up ? 'Crea account' : fg ? 'Invia il link' : 'Accedi') + '</button></form>' +
      '<div class="err" id="fbErr"></div>' +
      (up || fg ? '<button class="lnk" data-m="in">Ho già un account: accedi</button>' : '<button class="lnk" data-m="up">Non hai un account? Registrati</button><button class="lnk" data-m="reset">Password dimenticata?</button>') +
      (C.contattoRecupero ? '<p style="margin:14px 0 0;font-size:13px;color:#555">Problemi di accesso o di password? Scrivi a <b>Andrea Lepri</b>: <a href="mailto:' + esc(C.contattoRecupero) + '">' + esc(C.contattoRecupero) + '</a></p>' : ''));
    b.querySelectorAll('[data-m]').forEach(x => x.onclick = () => loginScreen(x.dataset.m));
    b.querySelector('#fbF').onsubmit = async ev => {
      ev.preventDefault();
      const er = b.querySelector('#fbErr'); er.className = 'err'; er.textContent = '…';
      const email = b.querySelector('#fbE').value.trim();
      try {
        if (fg) { await auth.sendPasswordResetEmail(email); er.className = 'err ok'; er.textContent = 'Fatto: controlla la tua email (anche nello spam).'; return; }
        const pw = b.querySelector('#fbP').value;
        try { localStorage.setItem('irc-condiviso', b.querySelector('#fbS').checked ? '1' : '0'); } catch (e) { }
        try { await auth.setPersistence(b.querySelector('#fbS').checked ? firebase.auth.Auth.Persistence.SESSION : firebase.auth.Auth.Persistence.LOCAL); } catch (e) { }
        if (up) {
          if (!(pw.length >= 8 && /[a-zA-Z]/.test(pw) && /[0-9]/.test(pw))) { er.textContent = ERR['auth/weak-password']; return; }
          const nome = b.querySelector('#fbN').value.trim();
          const cr = await auth.createUserWithEmailAndPassword(email, pw);
          await cr.user.updateProfile({ displayName: nome });
          // prima la mail di verifica: le regole accettano scritture solo da email verificate
          let se = null; try { await cr.user.sendEmailVerification(); } catch (e) { se = e; }
          try { localStorage.setItem('irc-nome-reg', nome); } catch (e) { }
          gate(cr.user, se);
        } else {
          await auth.signInWithEmailAndPassword(email, pw);
        }
      } catch (e) { er.className = 'err'; er.textContent = msg(e); }
    };
  }

  let resolveReady, current = null, started = false;

  // ===== Funzionamento offline =====
  // I dati letti restano salvati sul dispositivo (database locale cifrato dal browser) così l'app si apre anche senza rete;
  // le modifiche fatte offline partono da sole al ritorno della connessione. Su "Computer condiviso" non si salva nulla.
  // All'uscita (Esci, inattività, revoca, accesso tolto) la copia locale viene cancellata.
  let persOn = false, fsUsed = false, wiping = false;
  const shared = () => { try { return localStorage.getItem('irc-condiviso') === '1'; } catch (e) { return false; } };
  async function persist() {
    if (fsUsed) return; fsUsed = true;
    if (shared()) return;
    try { await fs.enablePersistence({ synchronizeTabs: true }); persOn = true; } catch (e) { console.warn('offline non disponibile', e && e.code); }
  }
  async function wipe() { wiping = true; try { await fs.terminate(); } catch (e) { } try { await fs.clearPersistence(); } catch (e) { } }
  async function esci() { wiping = true; try { localStorage.removeItem('irc-casorun'); } catch (e) { } await pushOff(); try { await auth.signOut(); } catch (e) { } await wipe(); location.reload(); }
  const gd = r => navigator.onLine ? r.get().catch(() => r.get({ source: 'cache' })) : r.get({ source: 'cache' });
  function netBar() {
    let b = document.getElementById('fbNet');
    if (navigator.onLine) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'fbNet'; b.style.cssText = 'position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:99998;background:#f4c20d;color:#111;padding:7px 14px;border-radius:999px;font:600 13px/1.3 Ubuntu,system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.45);max-width:94vw;text-align:center;pointer-events:none'; document.body.appendChild(b); }
    b.textContent = shared() ? '📴 Sei offline (computer condiviso): le modifiche partiranno al ritorno della connessione, non chiudere la pagina.' : '📴 Sei offline: vedi gli ultimi dati salvati. Le modifiche partiranno da sole quando torna la connessione.';
  }
  function netMsg(t, bg) {
    const m = document.createElement('div'); m.textContent = t;
    m.style.cssText = 'position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:99998;background:' + (bg || '#1f9d4c') + ';color:#fff;padding:7px 14px;border-radius:999px;font:600 13px/1.3 Ubuntu,system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.45);max-width:94vw;text-align:center';
    document.body.appendChild(m); setTimeout(() => m.remove(), 6000);
  }
  addEventListener('offline', netBar);
  addEventListener('online', () => { netBar(); if (fsUsed && !wiping && started) fs.waitForPendingWrites().then(() => netMsg('✅ Connessione tornata: tutto sincronizzato.')).catch(() => { }); });
  // scrittura: con la rete si aspetta la conferma del server; offline si salva subito in locale e parte dopo
  const wW = p => { if (navigator.onLine) return p; p.catch(e => netMsg('⚠️ Una modifica fatta offline non è stata accettata: ' + msg(e), '#ca102f')); return Promise.resolve(); };
  const ready = new Promise(r => resolveReady = r);

  async function gate(u, sendErr) {
    current = u;
    await persist();
    {
      if (!u.emailVerified) {
        const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const b = screen('<p>Prima di entrare conferma la tua email con il link che ti abbiamo mandato a <b>' + esc(u.email) + '</b>, poi premi "Ho confermato".</p><p style="font-size:13px;line-height:1.4">Non la trovi? Può volerci qualche minuto. Guarda anche in <b>Posta indesiderata / Spam</b> (su iPhone: app Mail → Caselle → Indesiderata) e cerca <b>firebaseapp</b>. Se l\'indirizzo è sbagliato premi Esci e registrati di nuovo.</p><button id="fbV">Ho confermato</button><button class="g" id="fbR">Rimanda il link</button><button class="g" id="fbX">Esci</button><div class="err" id="fbErr"></div>');
        if (sendErr) b.querySelector('#fbErr').textContent = 'Invio non riuscito: ' + msg(sendErr) + ' Premi "Rimanda il link".';
        b.querySelector('#fbV').onclick = async () => { try { await u.reload(); await u.getIdToken(true); } catch (e) { } if (!auth.currentUser || !auth.currentUser.emailVerified) { b.querySelector('#fbErr').textContent = 'La conferma non risulta ancora: apri il link nella mail, poi torna qui e premi di nuovo.'; return; } gate(auth.currentUser); };
        b.querySelector('#fbR').onclick = async () => { const r = b.querySelector('#fbR'); r.disabled = true; setTimeout(() => r.disabled = false, 60000); try { await u.sendEmailVerification(); b.querySelector('#fbErr').textContent = 'Link inviato di nuovo a ' + u.email + '. Controlla anche lo spam. Potrai rimandarlo tra un minuto.'; } catch (e) { b.querySelector('#fbErr').textContent = msg(e); } };
        b.querySelector('#fbX').onclick = () => auth.signOut();
        return;
      }
      if (isAdmin(u)) return enter(u);
      // profilo in utenti/ (per il pannello Accessi): si scrive solo dopo la verifica email
      if (navigator.onLine) try { const ud = fs.doc('utenti/' + u.uid); const x = await ud.get(); if (!x.exists) { let nome = u.displayName || ''; try { nome = nome || localStorage.getItem('irc-nome-reg') || ''; } catch (e) { } await ud.set({ nome, email: String(u.email || '').toLowerCase(), creato: Date.now() }); } } catch (e) { console.warn('utenti', e); }
    }
    let ok = false, stop = false;
    let off = false;
    try { const d = await gd(fs.doc('abilitati/' + u.uid)); ok = d.exists; stop = d.exists && d.data().stop === true; } catch (e) { ok = false; off = !navigator.onLine; }
    if (off) {
      const b = screen('<p>📴 <b>Sei offline</b></p><p>Su questo dispositivo non ci sono ancora dati salvati: per il primo accesso serve la connessione. Poi l\'app si aprirà anche senza rete.</p><button id="fbC">Riprova</button><button class="g" id="fbX">Esci</button>');
      b.querySelector('#fbC').onclick = () => gate(u);
      b.querySelector('#fbX').onclick = () => auth.signOut();
      return;
    }
    if (stop) {
      const b = screen('<p>🔒 <b>Accesso disattivato</b></p><p>Il tuo profilo istruttore non è più attivo, quindi non puoi più usare l\'app.</p><p>Se pensi che sia un errore, contatta il coordinatore della formazione.</p><button class="g" id="fbX">Esci</button>');
      b.querySelector('#fbX').onclick = () => auth.signOut();
      return;
    }
    if (ok) return enter(u);
    if (navigator.onLine) try { const s = await fs.doc('utenti/' + u.uid).get(); if (!s.exists) await fs.doc('utenti/' + u.uid).set({ nome: u.displayName || '', email: (u.email || '').toLowerCase(), creato: Date.now() }); } catch (e) { }
    const b = screen('<p>Ciao ' + esc(u.displayName || u.email) + ', il tuo account è registrato.</p><p>Ora l\'amministratore deve abilitarti. Quando ti avvisa, premi "Controlla di nuovo".</p><button id="fbC">Controlla di nuovo</button><button class="g" id="fbX">Esci</button>');
    b.querySelector('#fbC').onclick = () => gate(u);
    b.querySelector('#fbX').onclick = () => auth.signOut();
  }

  let idleT = null, revU = null;
  function watchIdle() {
    const min = +(C.inattivitaMinuti || 30); if (!min) return;
    const reset = () => { clearTimeout(idleT); idleT = setTimeout(esci, min * 60000); };
    ['pointerdown', 'keydown', 'scroll', 'touchstart', 'visibilitychange'].forEach(ev => addEventListener(ev, reset, { passive: true }));
    reset();
  }
  async function watchRevoke(u) {
    if (revU) revU();
    let t0 = 0; try { t0 = new Date((await u.getIdTokenResult()).authTime).getTime(); } catch (e) { }
    revU = fs.doc('config/sicurezza').onSnapshot(s => { const r = s.exists ? +s.data().revoca || 0 : 0; if (r && t0 && r > t0) esci(); }, () => { });
  }
  // Se l'amministratore toglie l'accesso (o rende la persona non attiva) la sessione si chiude subito
  let accU = null;
  function watchAccess(u) {
    if (accU) accU(); if (isAdmin(u)) return;
    accU = fs.doc('abilitati/' + u.uid).onSnapshot(d => { if (!d.exists || d.data().stop === true) esci(); }, () => { });
  }
  // Chiamata dall'app quando l'amministratore rende un istruttore attivo / non attivo
  window.IRC_ACCESS = async (istrId, on) => {
    if (!current || !isAdmin(current)) return 0;
    const L = (await fs.doc('config/link').get()).data() || {};
    const uids = Object.keys(L).filter(k => L[k] === istrId);
    for (const uid of uids) {
      if (on) await fs.doc('abilitati/' + uid).set({ stop: false, da: Date.now() }, { merge: true });
      else await fs.doc('abilitati/' + uid).set({ stop: true, bloccato: Date.now() }, { merge: true });
    }
    return uids.length;
  };
  // Solo amministratore: email di registrazione per istruttore + configurazione invio automatico
  let admU = [];
  function watchAdmin(u) {
    admU.forEach(f => f()); admU = []; if (!isAdmin(u)) return;
    let users = {}, link = {};
    const calc = () => { const m = {}; for (const [uid, iid] of Object.entries(link)) if (users[uid]) m[iid] = users[uid]; window.IRC_ACCEM = m; };
    admU.push(fs.collection('utenti').onSnapshot(s => { users = {}; s.docs.forEach(d => { const e = String(d.data().email || '').trim(); if (e) users[d.id] = e; }); calc(); }, () => { }));
    admU.push(fs.doc('config/link').onSnapshot(s => { link = s.exists ? { ...s.data() } : {}; calc(); }, () => { }));
    admU.push(fs.doc('privato/mailer').onSnapshot(s => { const d = s.exists ? s.data() : {}; window.IRC_MAILER = { on: !!(d.url && d.key), url: d.url || '', key: d.key || '', url2: d.url2 || '', key2: d.key2 || '' }; }, () => { }));
  }
  function enter(u) {
    hideScreen();
    addTopButtons(u);
    watchIdle(); watchRevoke(u); watchAccess(u); watchAdmin(u); netBar();
    if (!started) { started = true; resolveReady(u); }
  }

  function addTopButtons(u) {
    let t = document.getElementById('fbOut');
    if (!t) { t = document.createElement('div'); t.id = 'fbOut'; document.body.appendChild(t); }
    t.innerHTML = (isAdmin(u) ? '<button id="fbAccB" title="Abilita gli istruttori registrati">Accessi</button><button id="fbRevB" title="Chiude subito tutte le sessioni aperte, compresa la tua">Esci da tutti i dispositivi</button>' : '') + '<button id="fbLogout" title="' + esc(u.email) + '">Esci</button>';
    t.querySelector('#fbLogout').onclick = esci;
    const a = t.querySelector('#fbAccB'); if (a) a.onclick = accessPanel;
    const rv = t.querySelector('#fbRevB'); if (rv) rv.onclick = async () => { if (!confirm('Chiudere tutte le sessioni su tutti i dispositivi? Tutti, tu compreso, dovranno rientrare con la password.')) return; try { await fs.doc('config/sicurezza').set({ revoca: Date.now() + 1000 }); } catch (er) { alert(msg(er)); return; } esci(); };
  }

  // Pannello amministratore: chi si è registrato e chi è abilitato
  function accessPanel() {
    const ov = document.createElement('div'); ov.id = 'fbAcc';
    ov.innerHTML = '<div class="card"><h2 style="margin:0">Accessi</h2><p style="color:#555;margin:6px 0">Chi si registra compare qui. Abilitalo per fargli vedere il calendario e inserire le disponibilità. In <b>Chi è</b> puoi collegare tu l\'account al nominativo giusto (lo abilita anche).</p><div id="fbAccL">Caricamento…</div><h3 style="margin:18px 0 4px">Importa una copia di sicurezza</h3><p style="color:#555;margin:0 0 6px;font-size:14px">Scegli il file JSON scaricato dall\'app (Istruttori → Copia di sicurezza). I documenti con lo stesso nome vengono sovrascritti.</p><input type="file" id="fbImp" accept=".json,application/json"><div id="fbImpO" style="margin-top:6px;font-size:14px"></div><h3 style="margin:18px 0 4px">📧 Invio automatico delle email</h3><p style="color:#555;margin:0 0 6px;font-size:14px">Con questi dati gli avvisi partono da soli dal tuo Gmail, senza aprire il programma di posta. Le email indirizzate a te partono dalla tua email secondaria (secondo script). Istruzioni: file <b>EMAIL-AUTOMATICA.md</b>. Lascia vuoto per usare il programma di posta.</p><div style="display:grid;gap:6px;font-size:14px"><label>Indirizzo script (Gmail principale)<input id="fbMu" placeholder="https://script.google.com/macros/s/…/exec" style="width:100%"></label><label>Chiave segreta<input id="fbMk" type="password" autocomplete="off" style="width:100%"></label><label>Indirizzo script (email secondaria, per le email a te)<input id="fbMu2" placeholder="https://script.google.com/macros/s/…/exec" style="width:100%"></label><label>Chiave segreta (secondaria)<input id="fbMk2" type="password" autocomplete="off" style="width:100%"></label></div><div style="margin-top:6px"><button id="fbMs">Salva</button> <button id="fbMt" class="g">Manda una prova a me</button></div><div id="fbMo" style="margin-top:6px;font-size:14px"></div><button id="fbAccC" style="margin-top:14px">Chiudi</button></div>';
    { const M = window.IRC_MAILER || {}; ov.querySelector('#fbMu').value = M.url || ''; ov.querySelector('#fbMk').value = M.key || ''; ov.querySelector('#fbMu2').value = M.url2 || ''; ov.querySelector('#fbMk2').value = M.key2 || ''; }
    document.body.appendChild(ov);
    let users = [], ab = {}, ist = [], link = {};
    const draw = () => {
      const l = ov.querySelector('#fbAccL');
      if (!users.length) { l.textContent = 'Nessuno si è ancora registrato.'; return; }
      l.innerHTML = '<table><thead><tr><th>Account</th><th>Chi è</th><th></th></tr></thead><tbody>' + users.sort((a, b) => (a.nome || '').localeCompare(b.nome || '')).map(x =>
        '<tr><td>' + esc(x.nome) + '<br><small style="color:#666;word-break:break-all">' + esc(x.email) + '</small></td><td><select data-lk="' + esc(x.id) + '" style="max-width:100%"><option value="">— non collegato —</option>' + ist.map(i => { const other = Object.keys(link).find(u => link[u] === i.id && u !== x.id); return '<option value="' + esc(i.id) + '"' + (link[x.id] === i.id ? ' selected' : '') + '>' + esc(i.nome) + ' (' + esc(i.sigla || '') + ')' + (other ? ' · già collegato' : '') + '</option>'; }).join('') + '</select></td><td><button data-ab="' + esc(x.id) + '" class="' + (ab[x.id] ? 'on' : '') + '">' + (ab[x.id] === 2 ? '🔒 Bloccato (non attivo)' : ab[x.id] ? 'Abilitato ✓' : 'Abilita') + '</button></td></tr>').join('') + '</tbody></table>';
    };
    const u1 = fs.collection('utenti').onSnapshot(s => { users = s.docs.map(d => ({ id: d.id, ...d.data() })); draw(); }, e => ov.querySelector('#fbAccL').textContent = msg(e));
    const u2 = fs.collection('abilitati').onSnapshot(s => { ab = {}; s.docs.forEach(d => ab[d.id] = d.data().stop === true ? 2 : 1); draw(); }, () => { });
    const u3 = fs.collection('istruttori').onSnapshot(s => { ist = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(i => i.attivo !== false).sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''))); draw(); }, () => { });
    const u4 = fs.doc('config/link').onSnapshot(s => { link = s.exists ? { ...s.data() } : {}; draw(); }, () => { });
    ov.onchange = async e => {
      const sl = e.target.closest('[data-lk]'); if (!sl) return;
      const uid = sl.dataset.lk, iid = sl.value, i = ist.find(x => x.id === iid);
      const other = iid && Object.keys(link).find(u => link[u] === iid && u !== uid);
      if (other && !confirm('Questo nominativo è già collegato a un altro account. Spostarlo su questo?')) { draw(); return; }
      const L = { ...link }; for (const u of Object.keys(L)) if (u === uid || (iid && L[u] === iid)) delete L[u]; if (iid) L[uid] = iid;
      try {
        await fs.doc('config/link').set(L);
        if (iid) {
          const r = fs.doc('reg/' + uid); const x = await r.get(); const cur = x.exists ? x.data() : {};
          await r.set({ ...cur, istr: iid, nome: (i && i.nome) || cur.nome || '', agg: Date.now() });
          if (!ab[uid]) await fs.doc('abilitati/' + uid).set({ da: Date.now() });
        }
      } catch (er) { alert(msg(er)); draw(); }
    };
    ov.querySelector('#fbImp').onchange = async ev => {
      const f = ev.target.files[0], o = ov.querySelector('#fbImpO'); if (!f) return;
      try {
        const j = JSON.parse(await f.text()); const raw = j.docs || {}; const docs = {};
        // Gli account della versione Claude non esistono qui: niente registrazioni né collegamenti vecchi;
        // le disponibilità salvate dagli istruttori con il loro account vanno nella colonna dell'istruttore (m_<id>).
        const link = (raw['config/link'] || {});
        for (const k of Object.keys(raw)) {
          const [c, id] = k.split('/'); if (!id || k.split('/').length !== 2) continue;
          if (c === 'reg' || c === 'utenti' || c === 'abilitati' || k === 'config/link' || k === 'config/sicurezza') continue;
          if (c === 'disp' && !id.startsWith('m_')) {
            const d = raw[k] || {}; const ist = link[id] || '';
            if (!ist) continue; const t = 'disp/m_' + ist; const cur = docs[t] || raw[t] || { istr: ist, nome: d.nome || '' };
            const m = { ...cur }; for (const y of Object.keys(d)) if (/^y\d{4}$/.test(y)) m[y] = Array.from(new Set([...(cur[y] || []), ...(d[y] || [])]));
            m.agg = Math.max(+cur.agg || 0, +d.agg || 0); delete m.log; docs[t] = m; continue;
          }
          if (!docs[k]) docs[k] = raw[k];
        }
        const keys = Object.keys(docs);
        if (!keys.length) { o.textContent = 'Il file non contiene dati.'; return; }
        if (!confirm('Importare ' + keys.length + ' documenti?')) return;
        for (let i = 0; i < keys.length; i += 400) { const b = fs.batch(); keys.slice(i, i + 400).forEach(k => b.set(fs.doc(k), enc(docs[k]))); await b.commit(); o.textContent = 'Importati ' + Math.min(i + 400, keys.length) + ' di ' + keys.length + '…'; }
        o.textContent = 'Importazione completata: ' + keys.length + ' documenti.';
      } catch (er) { o.textContent = 'Importazione non riuscita: ' + msg(er); }
    };
    ov.onclick = async e => {
      if (e.target === ov || e.target.id === 'fbAccC') { u1(); u2(); u3(); u4(); ov.remove(); return; }
      if (e.target.id === 'fbMs' || e.target.id === 'fbMt') {
        const o = ov.querySelector('#fbMo'); const v = id => ov.querySelector(id).value.trim();
        const d = { url: v('#fbMu'), key: v('#fbMk'), url2: v('#fbMu2'), key2: v('#fbMk2') };
        const okU = u => !u || /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u);
        if (!okU(d.url) || !okU(d.url2)) { o.textContent = 'L\'indirizzo deve essere del tipo https://script.google.com/macros/s/…/exec'; return; }
        try { await fs.doc('privato/mailer').set(d); window.IRC_MAILER = { on: !!(d.url && d.key), ...d }; } catch (er) { o.textContent = msg(er); return; }
        if (e.target.id === 'fbMs') { o.textContent = d.url ? 'Salvato ✓ Da ora le email partono da sole.' : 'Salvato: le email si aprono nel programma di posta.'; return; }
        if (!d.url) { o.textContent = 'Prima inserisci indirizzo e chiave.'; return; }
        o.textContent = 'Invio della prova…';
        try { await mail.callTool('Gmail', 'send_message', { to: [ADMIN[0]], subject: '[Corsi IRC] Prova invio automatico', body: 'Se leggi questa email, l\'invio automatico funziona.', htmlBody: '<p>Se leggi questa email, l\'invio automatico funziona.</p>' }); o.textContent = 'Prova inviata a ' + ADMIN[0] + ': controlla la posta.'; }
        catch (er) { o.textContent = 'Prova non riuscita (' + (er.code || er.message) + '): controlla indirizzo e chiave.'; }
        return;
      }
      const b = e.target.closest('[data-ab]'); if (!b) return;
      const id = b.dataset.ab;
      try { if (ab[id]) { if (confirm('Togliere l\'accesso a questa persona?')) await fs.doc('abilitati/' + id).delete(); } else await fs.doc('abilitati/' + id).set({ da: Date.now() }); } catch (er) { alert(msg(er)); }
    };
  }

  // Firestore non accetta tabelle dentro tabelle (array di array) né valori "undefined":
  // in scrittura le tabelle interne diventano {__a:[...]}, in lettura tornano com'erano.
  const isPlain = v => v && typeof v === 'object' && !Array.isArray(v) && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);
  function enc(v) {
    if (Array.isArray(v)) return v.filter(x => x !== undefined).map(x => Array.isArray(x) ? { __a: enc(x) } : enc(x));
    if (isPlain(v)) { const o = {}; for (const [k, x] of Object.entries(v)) { if (x === undefined || k === '') continue; o[k] = enc(x); } return o; }
    if (typeof v === 'number' && !isFinite(v)) return null;
    return v;
  }
  function dec(v) {
    if (Array.isArray(v)) return v.map(dec);
    if (isPlain(v)) { const ks = Object.keys(v); if (ks.length === 1 && ks[0] === '__a' && Array.isArray(v.__a)) return dec(v.__a); const o = {}; for (const k of ks) o[k] = dec(v[k]); return o; }
    return v;
  }
  const wSnap = s => ({ get exists() { return s.exists; }, id: s.id, ref: s.ref, data: () => { const d = s.data(); return d === undefined ? undefined : dec(d); } });
  const wQuery = q => { const docs = q.docs.map(wSnap); return { docs, size: q.size, empty: q.empty, forEach: f => docs.forEach(f) }; };
  const wSub = (ref, wrap, a, b, c) => typeof a === 'function' ? ref.onSnapshot(x => a(wrap(x)), b) : ref.onSnapshot(a, x => b(wrap(x)), c);
  const wDoc = r => ({ id: r.id, path: r.path, _r: r,
    set: (d, o) => wW(o ? r.set(enc(d), o) : r.set(enc(d))), update: d => wW(r.update(enc(d))), delete: () => wW(r.delete()),
    get: o => (o ? r.get(o) : gd(r)).then(wSnap), onSnapshot: (a, b, c) => wSub(r, wSnap, a, b, c) });
  const wCol = c => ({ id: c.id, path: c.path, doc: id => wDoc(id === undefined ? c.doc() : c.doc(id)),
    get: o => (o ? c.get(o) : gd(c)).then(wQuery), onSnapshot: (a, b, c2) => wSub(c, wQuery, a, b, c2) });
  const wdb = { doc: p => wDoc(fs.doc(p)), collection: p => wCol(fs.collection(p)) };
  // Tutti leggono tutto ciò che le regole permettono; le regole del database fanno il resto
  function dbFor(u) { return wdb; }

  function download({ filename, data }) {
    const ext = String(filename).split('.').pop().toLowerCase();
    const type = { pdf: 'application/pdf', ics: 'text/calendar', json: 'application/json', csv: 'text/csv' }[ext] || 'application/octet-stream';
    const blob = data instanceof Blob ? data : new Blob([data], { type });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // Le email si aprono nel programma di posta, con i destinatari in copia nascosta
  // Se l'amministratore ha collegato il proprio Gmail (Google Apps Script, vedi EMAIL-AUTOMATICA.md)
  // le email partono da sole: quelle per l'amministratore dal secondo script (email secondaria).
  async function relay(url, key, to, a) {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key, to, subject: a.subject || '', body: a.body || '', htmlBody: a.htmlBody || '' }) });
    let j = null; try { j = await r.json(); } catch (e) { }
    if (!j || !j.ok) throw Object.assign(new Error('invio'), { code: (j && j.err) ? 'mailer_' + j.err : 'upstream_error' });
    return j;
  }
  const mail = {
    async callTool(server, tool, args) {
      const M = window.IRC_MAILER;
      if (M && M.on) {
        const me = new Set([...ADMIN, String(C.contattoRecupero || '').toLowerCase()].filter(Boolean));
        const list = (args.to || []).map(x => String(x).trim()).filter(Boolean);
        const mine = list.filter(x => me.has(x.toLowerCase())), others = list.filter(x => !me.has(x.toLowerCase()));
        if (others.length) await relay(M.url, M.key, others, args);
        if (mine.length) await relay(M.url2 || M.url, M.url2 ? M.key2 : M.key, mine, args);
        return { ok: true };
      }
      const to = (args.to || []).join(',');
      const url = 'mailto:?bcc=' + encodeURIComponent(to) + '&subject=' + encodeURIComponent(args.subject || '') + '&body=' + encodeURIComponent(args.body || '');
      location.href = url;
      return { ok: true };
    }
  };

  window.claude = {
    async use(name) {
      const u = await ready;
      if (name === 'db') return dbFor(u);
      if (name === 'user') return {
        isOwner: async () => isAdmin(u),
        canEdit: async () => true,
        id: async () => u.uid,
        profiles: async ids => {
          const out = {};
          await Promise.all(ids.map(async id => { try { const s = await fs.doc('utenti/' + id).get(); if (s.exists) out[id] = { name: (s.data().nome || '') + (s.data().email ? ' · ' + s.data().email : '') }; } catch (e) { } }));
          return out;
        }
      };
      if (name === 'downloads') return { save: async o => download(o) };
      if (name === 'mcp') return mail;
      throw Object.assign(new Error('non disponibile'), { code: 'unavailable' });
    }
  };

  // ===== Installa l'app (PC, Android, iPhone/iPad) =====
  let instEvt = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEvt = e; });
  addEventListener('appinstalled', () => { instEvt = null; });
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
  function instBox(html) {
    const o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
    o.innerHTML = '<div style="background:#fff;color:#111;max-width:460px;width:100%;border-radius:16px;padding:20px 22px;font:16px/1.45 Ubuntu,system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.4)"><h2 style="margin:0 0 10px;font-size:20px">⬇️ Installa l\'app</h2>' + html + '<button style="margin-top:14px;width:100%;min-height:44px;border:0;border-radius:10px;background:#ca102f;color:#fff;font:inherit;font-weight:700">Chiudi</button></div>';
    o.onclick = e => { if (e.target === o || e.target.tagName === 'BUTTON') o.remove(); };
    document.body.appendChild(o);
  }
  async function installa() {
    if (standalone()) return instBox('<p>L\'app è già installata e la stai usando come app. 👍</p>');
    if (instEvt) { instEvt.prompt(); try { await instEvt.userChoice; } catch (e) { } instEvt = null; return; }
    if (isIOS()) return instBox('<p><b>iPhone e iPad</b> (con <b>Safari</b>):</p><ol style="padding-left:20px;margin:6px 0"><li>tocca il pulsante <b>Condividi</b> <span style="font-size:20px">⎋</span> (il quadrato con la freccia in su), in basso o in alto;</li><li>scorri e scegli <b>Aggiungi alla schermata Home</b>;</li><li>tocca <b>Aggiungi</b>.</li></ol><p>L\'icona <b>Formazione</b> comparirà tra le tue app. Se usi Chrome su iPhone, apri prima questa pagina in Safari.</p>');
    if (/android/i.test(navigator.userAgent)) return instBox('<p><b>Android</b> (con <b>Chrome</b>):</p><ol style="padding-left:20px;margin:6px 0"><li>tocca il menu <b>⋮</b> in alto a destra;</li><li>scegli <b>Installa app</b> oppure <b>Aggiungi a schermata Home</b>;</li><li>conferma con <b>Installa</b>.</li></ol>');
    instBox('<p><b>Computer</b> (con <b>Chrome</b> o <b>Edge</b>):</p><ol style="padding-left:20px;margin:6px 0"><li>nella barra dell\'indirizzo, a destra, clicca l\'icona <b>Installa</b> (un monitor con la freccia);</li><li>oppure apri il menu <b>⋮</b> / <b>…</b> → <b>Trasmetti, salva e condividi</b> → <b>Installa pagina come app</b> (Chrome) o <b>App</b> → <b>Installa questo sito come app</b> (Edge);</li><li>conferma con <b>Installa</b>.</li></ol><p>Con <b>Safari su Mac</b>: menu <b>File</b> → <b>Aggiungi al Dock</b>.</p>');
  }
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-act="inst"]'); if (!a) return; e.preventDefault(); installa(); }, true);
  const showInst = () => { const a = document.querySelector('[data-act="inst"]'); if (a) a.hidden = standalone(); };
  new MutationObserver(showInst).observe(document.documentElement, { childList: true, subtree: true }); addEventListener('load', showInst);

  // ===== Notifiche sul telefono anche ad app chiusa (Firebase Cloud Messaging, gratuito) =====
  // Qui si salva solo il "codice telefono" in push/{uid}; le notifiche le manda lo script Google dell'amministratore.
  const pushOk = () => !!(configured && C.vapidKey && firebase.messaging && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window);
  async function pushSave(mode, add, del) {
    const u = auth && auth.currentUser; if (!u) throw new Error('non collegato');
    const ref = fs.doc('push/' + u.uid);
    let old = []; try { const d = await ref.get(); if (d.exists) old = d.data().tokens || []; } catch (e) { }
    let tokens = old.filter(t => t !== add && t !== del); if (add) tokens.push(add); tokens = tokens.slice(-5);
    await ref.set({ mode, tokens, email: String(u.email || '').toLowerCase(), agg: Date.now() });
  }
  // finché in config.js non c'è vapidKey le notifiche restano nascoste nell'app
  if (C.vapidKey) window.IRC_PUSH = {
    supported: pushOk,
    ios: () => isIOS(), standalone: () => standalone(),
    state: () => !pushOk() ? (isIOS() && !standalone() ? 'ios' : 'no') : (localStorage.getItem('irc-push') === 'push' && Notification.permission === 'granted' ? 'on' : Notification.permission === 'denied' ? 'denied' : 'off'),
    async enable() {
      if (!pushOk()) return isIOS() && !standalone() ? 'ios' : 'unsupported';
      if (!navigator.onLine) return 'offline';
      const p = await Notification.requestPermission(); if (p !== 'granted') return 'denied';
      const reg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
      const token = await firebase.messaging().getToken({ vapidKey: C.vapidKey, serviceWorkerRegistration: reg });
      if (!token) return 'error';
      const prev = localStorage.getItem('irc-push-tok');
      await pushSave('push', token, prev && prev !== token ? prev : null);
      localStorage.setItem('irc-push', 'push'); localStorage.setItem('irc-push-tok', token); return 'on';
    },
    async disable() {
      const tok = localStorage.getItem('irc-push-tok');
      try { await pushSave('push', null, tok); } catch (e) { }
      try { await firebase.messaging().deleteToken(); } catch (e) { }
      localStorage.setItem('irc-push', 'off'); localStorage.removeItem('irc-push-tok');
      return 'off';
    },
    badge(n) { try { if (!navigator.setAppBadge) return; n > 0 ? navigator.setAppBadge(n) : navigator.clearAppBadge(); caches.open('irc-badge').then(c => c.put('n', new Response(String(n > 0 ? n : 0)))).catch(() => { }); } catch (e) { } }
  };
  // all'uscita il telefono smette di ricevere le notifiche di quell'account
  async function pushOff() { try { if (localStorage.getItem('irc-push') === 'push' && navigator.onLine) await Promise.race([window.IRC_PUSH.disable(), new Promise(r => setTimeout(r, 3000))]); localStorage.removeItem('irc-push'); } catch (e) { } try { navigator.clearAppBadge && navigator.clearAppBadge(); } catch (e) { } }
  // se il permesso c'è già, rinnova il codice del telefono ad ogni apertura (cambia ogni tanto)
  ready.then(() => setTimeout(() => { try { if (pushOk() && navigator.onLine && localStorage.getItem('irc-push') === 'push' && Notification.permission === 'granted') window.IRC_PUSH.enable().catch(() => { }); } catch (e) { } }, 8000));

  function boot() {
    if (!configured) { screen('<p>L\'app non è ancora collegata a Firebase.</p><p>Apri il file <b>config.js</b> e incolla la configurazione del tuo progetto Firebase, come spiegato in LEGGIMI.md.</p>'); return; }
    auth.onAuthStateChanged(u => { if (u) { if (!wiping) gate(u); return; } try { localStorage.removeItem('irc-casorun'); } catch (e) { } if (wiping) return; if (fsUsed) { wipe().then(() => location.reload()); return; } if (started) location.reload(); else loginScreen('in'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
