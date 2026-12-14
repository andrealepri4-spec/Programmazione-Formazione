/**
 * Formazione - Corsi IRC: invio automatico degli avvisi dal tuo Gmail.
 * Si incolla in https://script.google.com (Nuovo progetto) mentre sei
 * entrato con l'account Gmail da cui vuoi far partire le email.
 * Prima di pubblicare scrivi qui sotto, tra gli apici, una parola segreta lunga
 * (la stessa che metti nell'app, campo "Chiave segreta").
 */
var CHIAVE = 'scrivi-qui-la-tua-parola-segreta';

function doPost(e) {
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, err: 'formato' }); }
  if (!CHIAVE || CHIAVE === 'scrivi-qui-la-tua-parola-segreta' || d.key !== CHIAVE) return out({ ok: false, err: 'chiave' });
  var to = (d.to || []).map(String).filter(function (x) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x); });
  if (!to.length) return out({ ok: false, err: 'destinatari' });
  if (to.length > 60) return out({ ok: false, err: 'troppi' });
  // una email per persona: nessuno vede gli indirizzi degli altri
  to.forEach(function (t) {
    var o = { name: 'Formazione - Corsi IRC' };
    if (d.htmlBody) o.htmlBody = d.htmlBody;
    MailApp.sendEmail(t, String(d.subject || '').slice(0, 200), String(d.body || ''), o);
  });
  return out({ ok: true, inviati: to.length, rimaste: MailApp.getRemainingDailyQuota() });
}
function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
