/**
 * Prado Global — Apps Script email relay
 *
 * 1. Create a Google Apps Script project.
 * 2. Paste this file and set SEND_SECRET below to a long random value.
 * 3. Deploy → New deployment → Web app.
 *    Execute as: Me   |   Who has access: Anyone
 * 4. Copy the web app URL into the Cloudflare secret EMAIL_WEBHOOK_URL.
 * 5. Put the same value in the Cloudflare secret EMAIL_API_SECRET.
 *
 * The secret is sent in the JSON body, so it is not exposed in the URL/logs.
 */

var SEND_SECRET = 'REPLACE_WITH_A_LONG_RANDOM_SECRET';

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents || '{}');
    if (!SEND_SECRET || body.token !== SEND_SECRET) {
      return respond(false, 'Unauthorized');
    }

    var recipients = (body.to || [])
      .map(function (value) { return String(value).trim().toLowerCase(); })
      .filter(function (value, index, all) {
        return /.+@.+\..+/.test(value) && all.indexOf(value) === index;
      })
      .slice(0, 20);

    if (!recipients.length) return respond(false, 'No recipients');

    MailApp.sendEmail({
      to: recipients.join(','),
      subject: String(body.subject || 'Prado Global').slice(0, 200),
      htmlBody: String(body.html || ''),
      name: 'Prado Global'
    });

    return respond(true, 'Sent');
  } catch (err) {
    return respond(false, String(err && err.message ? err.message : err));
  }
}

function respond(ok, message) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: !!ok, message: message }))
    .setMimeType(ContentService.MimeType.JSON);
}

/* Optional local test from the Apps Script editor. */
function testEmail() {
  var result = doPost({
    postData: {
      contents: JSON.stringify({
        token: SEND_SECRET,
        to: ['admin@esitesz.com'],
        subject: 'Apps Script relay test',
        html: '<p>If you received this, the relay is working.</p>'
      })
    }
  });
  Logger.log(result.getContents());
}
