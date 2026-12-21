// Brakarz+ - skrypt wysyłający szacunek e-mailem z Twojego konta Google.
// Autor aplikacji: Radosław Tkaczyk

// 1. Zmień to hasło na własne, długie i losowe. To samo wpiszesz w aplikacji.
const TOKEN = 'ZMIEN-NA-WLASNE-LOSOWE-HASLO';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.token !== TOKEN) return odp({ ok: false, error: 'token' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.to)) return odp({ ok: false, error: 'adres' });
    const zalaczniki = (d.files || []).map(f =>
      Utilities.newBlob(Utilities.base64Decode(f.base64), f.mime, f.name));
    MailApp.sendEmail({ to: d.to, subject: d.subject, body: d.body, attachments: zalaczniki });
    return odp({ ok: true });
  } catch (err) {
    return odp({ ok: false, error: String(err) });
  }
}

function odp(obiekt) {
  return ContentService.createTextOutput(JSON.stringify(obiekt))
    .setMimeType(ContentService.MimeType.JSON);
}

// Uruchom tę funkcję RAZ z edytora, żeby przyznać skryptowi prawo wysyłania poczty.
function autoryzacja() {
  Logger.log('Pozostały limit wiadomości na dziś: ' + MailApp.getRemainingDailyQuota());
}
