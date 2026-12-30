/**
 * Formazione - Corsi IRC: NOTIFICHE SUL TELEFONO (gratis, senza piano Blaze).
 *
 * Controlla il database ogni minuto e manda le notifiche con Firebase Cloud Messaging:
 *  - a te (amministratore) quando un istruttore inserisce o cambia le disponibilità;
 *  - agli istruttori quando un corso che li riguarda viene inserito, cambiato, annullato o eliminato;
 *  - ai coordinatori per ogni variazione dei corsi.
 *
 * Va in un NUOVO progetto su https://script.google.com con il tuo account (andrea.lepri4@gmail.com).
 * Istruzioni passo passo: NOTIFICHE.md. Questo file resta solo nel tuo account Google: nessun altro lo vede.
 */

// 1) Incolla qui sotto, al posto di {}, TUTTO il contenuto del file .json della chiave
//    (Console Firebase → Impostazioni progetto → Account di servizio → Genera nuova chiave privata).
var CHIAVE_SERVIZIO = {};

// 2) Email dell'amministratore (come in config.js)
var ADMIN = ['andrea.lepri4@gmail.com'];

// Indirizzo dell'app (si apre toccando la notifica)
var APP = 'https://andrealepri4-spec.github.io/Programmazione-Formazione/';

// ---------------------------------------------------------------------------------------------

/** Da eseguire UNA volta (menu ▶ Esegui): crea il controllo automatico ogni minuto e fa una prova. */
function attiva() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'controlla') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('controlla').timeBased().everyMinutes(1).create();
  var p = PropertiesService.getScriptProperties();
  p.setProperty('avvT', String(Date.now())); p.setProperty('disp', '{}');
  var n = invia(tokensDi(function (d) { return ADMIN.indexOf(d.email) >= 0; }), '✅ Notifiche attive', 'Da adesso ti avviso delle modifiche alle disponibilità.', 'disponibilita', 'prova');
  Logger.log('Controllo automatico attivato. Notifica di prova inviata a ' + n + ' dispositivi (se 0: attiva prima le notifiche nell\'app, ☰ → Impostazioni).');
}
/** Per fermare tutto. */
function disattiva() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'controlla') ScriptApp.deleteTrigger(t); });
  Logger.log('Notifiche fermate.');
}

// Google dà agli account gratuiti 90 minuti al giorno di esecuzione per i controlli automatici.
// Ogni controllo dura circa 1 secondo (circa 25 minuti al giorno). Per sicurezza: se in un giorno
// si superano 60 minuti, fino a mezzanotte si controlla ogni 5 minuti invece che ogni minuto.
function controlla() {
  var t0 = Date.now(), p = PropertiesService.getScriptProperties(), oggi = Utilities.formatDate(new Date(), 'Europe/Rome', 'yyyyMMdd');
  var u = JSON.parse(p.getProperty('uso') || '{}'); if (u.g !== oggi) u = { g: oggi, ms: 0 };
  if (u.ms > 60 * 60000 && new Date().getMinutes() % 5) return;
  var lock = LockService.getScriptLock(); if (!lock.tryLock(1000)) return;
  try { controllaDisp(); controllaCorsi(); } finally {
    lock.releaseLock(); u.ms += Date.now() - t0; p.setProperty('uso', JSON.stringify(u));
  }
}
/** Mostra nel registro quanti minuti di esecuzione sono stati usati oggi (limite Google: 90). */
function consumo() { var u = JSON.parse(PropertiesService.getScriptProperties().getProperty('uso') || '{}'); Logger.log('Oggi: ' + Math.round((u.ms || 0) / 6000) / 10 + ' minuti su 90.'); }

// --- Disponibilità → amministratore -------------------------------------------------------
function controllaDisp() {
  var p = PropertiesService.getScriptProperties();
  var st = JSON.parse(p.getProperty('disp') || '{}'), now = Date.now(), cambi = [];
  var docs = query('disp', 'agg', now - 15 * 60000); // solo i documenti cambiati negli ultimi 15 minuti
  docs.forEach(function (d) {
    var id = d._id; if (/^m_/.test(id)) return;                 // modifiche fatte da te
    if (now - (+d.agg || 0) < 90000) return;                    // sta ancora modificando: aspetto che finisca
    var log = d.log || [], seen = +st[id] || 0, max = seen, add = 0, del = 0;
    log.forEach(function (e) { if (+e.t > seen) { add += (e.add || []).length; del += (e.del || []).length; } if (+e.t > max) max = +e.t; });
    if (max > seen) st[id] = max;
    if (add || del) cambi.push((d.nome || 'Un istruttore') + ': ' + [add ? '+' + add : '', del ? '−' + del : ''].filter(String).join(' '));
  });
  p.setProperty('disp', JSON.stringify(st));
  if (!cambi.length) return;
  invia(tokensDi(function (d) { return ADMIN.indexOf(d.email) >= 0; }),
    cambi.length === 1 ? '📅 Disponibilità aggiornata' : '📅 ' + cambi.length + ' disponibilità aggiornate',
    cambi.join('\n'), 'disponibilita', 'disp');
}

// --- Corsi → istruttori coinvolti e coordinatori --------------------------------------------
function controllaCorsi() {
  var p = PropertiesService.getScriptProperties(), last = +p.getProperty('avvT') || Date.now();
  var a = leggi('avvisi/corsi'); if (!a) return;
  var nuovi = (a.l || []).filter(function (e) { return +e.t > last; });
  if (!nuovi.length) return;
  p.setProperty('avvT', String(Math.max.apply(null, nuovi.map(function (e) { return +e.t; }))));
  var link = leggi('config/link') || {}, ruoli = leggi('config/ruoli') || {}, coord = ruoli.coord || [];
  var push = tutti('push');
  nuovi.forEach(function (e) {
    var dest = {}; // uid → testo
    Object.keys(link).forEach(function (uid) {
      var ist = link[uid]; if (!ist || ist === 'iA') return;
      var k = tipo(e, ist), mio = (e.p || []).indexOf(ist) >= 0;
      if (mio || coord.indexOf(ist) >= 0) dest[uid] = k;
    });
    var q = data(e.data) + ' · ' + (e.turno === 'G' ? 'giornata' : e.turno === 'M' ? 'mattina' : 'pomeriggio') + (e.orario ? ' ' + e.orario : '') + (e.aula ? ' · ' + e.aula : '');
    Object.keys(dest).forEach(function (uid) {
      var d = push[uid]; if (!d || d.mode !== 'push' || ADMIN.indexOf(d.email) >= 0) return;
      invia((d.tokens || []).map(function (t) { return { uid: uid, t: t }; }), dest[uid] + ': ' + (e.nome || e.tipo || 'corso'), q, 'mese', 'corso-' + (e.id || ''));
    });
  });
}
function tipo(e, me) {
  if (e.k === 'del') return '❌ Corso eliminato';
  if (e.st === 'annullato' && /stato/.test(e.c || '')) return '❌ Corso annullato';
  if ((e.a || []).indexOf(me) >= 0) return '🆕 Sei stato inserito in un corso';
  if ((e.r || []).indexOf(me) >= 0) return '➖ Sei stato tolto da un corso';
  if (e.k === 'new') return '🆕 Nuovo corso';
  return '✏️ Corso modificato';
}
function data(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }

// --- Invio con Firebase Cloud Messaging -----------------------------------------------------
function tokensDi(filtro) {
  var out = [], push = tutti('push');
  Object.keys(push).forEach(function (uid) { var d = push[uid]; if (d.mode === 'push' && filtro(d)) (d.tokens || []).forEach(function (t) { out.push({ uid: uid, t: t }); }); });
  return out;
}
function invia(lista, titolo, testo, vista, tag) {
  if (!lista.length) return 0;
  var url = 'https://fcm.googleapis.com/v1/projects/' + CHIAVE_SERVIZIO.project_id + '/messages:send', ok = 0, tok = token();
  var req = lista.map(function (x) {
    return { url: url, method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + tok },
      payload: JSON.stringify({ message: { token: x.t, data: { title: titolo, body: String(testo).slice(0, 900), url: APP + '#' + vista, tag: tag },
        webpush: { headers: { Urgency: 'high', TTL: '86400' } } } }) };
  });
  UrlFetchApp.fetchAll(req).forEach(function (r, i) {
    var c = r.getResponseCode();
    if (c === 200) ok++;
    else if (c === 404 || /UNREGISTERED|INVALID_ARGUMENT/.test(r.getContentText())) togli(lista[i].uid, lista[i].t); // telefono non più valido
  });
  return ok;
}
function togli(uid, t) {
  var d = leggi('push/' + uid); if (!d) return;
  d.tokens = (d.tokens || []).filter(function (x) { return x !== t; });
  UrlFetchApp.fetch(BASE() + '/push/' + uid + '?updateMask.fieldPaths=tokens', { method: 'patch', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + token() }, payload: JSON.stringify({ fields: { tokens: enc(d.tokens) } }) });
}

// --- Accesso al database con la chiave dell'account di servizio ----------------------------
function token() {
  var c = CacheService.getScriptCache(), t = c.get('tok'); if (t) return t;
  if (!CHIAVE_SERVIZIO.private_key) throw new Error('Manca CHIAVE_SERVIZIO: incolla il file .json della chiave (vedi NOTIFICHE.md).');
  var now = Math.floor(Date.now() / 1000), b64 = function (s) { return Utilities.base64EncodeWebSafe(s).replace(/=+$/, ''); };
  var h = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })), cl = b64(JSON.stringify({ iss: CHIAVE_SERVIZIO.client_email, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
    scope: 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore' }));
  var sig = b64(Utilities.computeRsaSha256Signature(h + '.' + cl, CHIAVE_SERVIZIO.private_key));
  var r = JSON.parse(UrlFetchApp.fetch('https://oauth2.googleapis.com/token', { method: 'post', payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: h + '.' + cl + '.' + sig } }).getContentText());
  c.put('tok', r.access_token, 3000); return r.access_token;
}
function BASE() { return 'https://firestore.googleapis.com/v1/projects/' + CHIAVE_SERVIZIO.project_id + '/databases/(default)/documents'; }
function leggi(path) {
  var r = UrlFetchApp.fetch(BASE() + '/' + path, { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + token() } });
  return r.getResponseCode() === 200 ? doc(JSON.parse(r.getContentText())) : null;
}
function tutti(coll) {
  var out = {}, pt = '';
  do {
    var j = JSON.parse(UrlFetchApp.fetch(BASE() + '/' + coll + '?pageSize=300' + (pt ? '&pageToken=' + pt : ''), { headers: { Authorization: 'Bearer ' + token() } }).getContentText());
    (j.documents || []).forEach(function (d) { var o = doc(d); out[o._id] = o; }); pt = j.nextPageToken || '';
  } while (pt);
  return out;
}
function query(coll, campo, dopo) {
  var r = UrlFetchApp.fetch(BASE() + ':runQuery', { method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + token() },
    payload: JSON.stringify({ structuredQuery: { from: [{ collectionId: coll }], where: { fieldFilter: { field: { fieldPath: campo }, op: 'GREATER_THAN', value: { integerValue: String(dopo) } } } } }) });
  return JSON.parse(r.getContentText()).filter(function (x) { return x.document; }).map(function (x) { return doc(x.document); });
}
function doc(d) { var o = val({ mapValue: { fields: d.fields || {} } }); o._id = String(d.name).split('/').pop(); return o; }
function val(v) {
  if ('stringValue' in v) return v.stringValue; if ('integerValue' in v) return +v.integerValue; if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue; if ('nullValue' in v) return null; if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('mapValue' in v) { var f = v.mapValue.fields || {}, k = Object.keys(f); if (k.length === 1 && k[0] === '__a') return val(f.__a); var o = {}; k.forEach(function (x) { o[x] = val(f[x]); }); return o; }
  return null;
}
function enc(a) { return { arrayValue: { values: a.map(function (s) { return { stringValue: s }; }) } }; }
