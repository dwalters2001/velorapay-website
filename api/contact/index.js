// POST /api/contact: sends a website enquiry to hello@ via Azure Communication Services Email.
// App settings (set in the Azure portal, never in the repo):
//   ACS_ENDPOINT    e.g. https://<resource>.uk.communication.azure.com
//   ACS_ACCESS_KEY  the resource's primary key
//   CONTACT_FROM    e.g. DoNotReply@notify.velorapay.co.uk (a verified sender)
//   CONTACT_TO      hello@velorapay.co.uk
const crypto = require('crypto');

const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '');
const EMAIL_RE = /^[^\s@<>()",;]+@[^\s@<>()",;]+\.[^\s@<>()",;]{2,}$/;
const PHONE_RE = /^[+0-9 ()-]{7,20}$/;

function reply(context, status, body) {
  context.res = { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body };
}

async function sendEmail({ endpoint, key, from, to, subject, text, replyTo }) {
  const url = new URL('/emails:send?api-version=2023-03-31', endpoint);
  const body = JSON.stringify({
    senderAddress: from,
    content: { subject, plainText: text },
    recipients: { to: [{ address: to }] },
    replyTo: [replyTo]
  });
  const date = new Date().toUTCString();
  const hash = crypto.createHash('sha256').update(body, 'utf8').digest('base64');
  const toSign = `POST\n${url.pathname}${url.search}\n${date};${url.host};${hash}`;
  const sig = crypto.createHmac('sha256', Buffer.from(key, 'base64')).update(toSign, 'utf8').digest('base64');
  const r = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-ms-date': date,
      'x-ms-content-sha256': hash,
      'Authorization': `HMAC-SHA256 SignedHeaders=x-ms-date;host;x-ms-content-sha256&Signature=${sig}`
    },
    body
  });
  if (r.status !== 202) throw new Error('ACS answered ' + r.status);
}

module.exports = async function (context, req) {
  const b = req.body && typeof req.body === 'object' ? req.body : {};

  // Spam traps: a hidden field people never fill in, and forms sent within 3 seconds of opening.
  if (clean(b.website, 200)) return reply(context, 200, { ok: true });
  const opened = Number(b.openedAt);
  if (opened && Date.now() - opened < 3000) return reply(context, 200, { ok: true });

  const name = clean(b.name, 100);
  const email = clean(b.email, 200);
  const phone = clean(b.phone, 20);
  const message = clean(b.message, 3000);

  const errors = {};
  if (!name) errors.name = 'Please enter your name.';
  if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';
  if (phone && !PHONE_RE.test(phone)) errors.phone = 'Please enter a valid phone number, or leave it blank.';
  if (message.length < 5) errors.message = 'Please tell us how we can help.';
  if (Object.keys(errors).length) return reply(context, 400, { ok: false, errors });

  const env = process.env;
  if (!env.ACS_ENDPOINT || !env.ACS_ACCESS_KEY || !env.CONTACT_FROM || !env.CONTACT_TO) {
    context.log.error('Contact form is not configured');
    return reply(context, 503, { ok: false });
  }

  const text = [
    'New enquiry from the VeloraPay website',
    '',
    'Name:  ' + name,
    'Email: ' + email,
    'Phone: ' + (phone || '(not given)'),
    '',
    message,
    '',
    '--',
    'Reply to this email to answer ' + name + ' directly.'
  ].join('\n');

  try {
    await sendEmail({
      endpoint: env.ACS_ENDPOINT, key: env.ACS_ACCESS_KEY, from: env.CONTACT_FROM, to: env.CONTACT_TO,
      subject: 'Website enquiry: ' + name.replace(/[\r\n]/g, ' '),
      text, replyTo: { address: email, displayName: name.replace(/[\r\n"]/g, ' ') }
    });
    return reply(context, 200, { ok: true });
  } catch (e) {
    context.log.error('Contact form send failed: ' + e.message); // no personal data logged
    return reply(context, 502, { ok: false });
  }
};
