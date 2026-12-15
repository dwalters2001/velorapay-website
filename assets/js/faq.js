// VeloraPay FAQ assistant: scripted answers only.
// No AI, no tracking, no cookies, no network calls. Answers are fixed and approved.
(function () {
  var PHONE = '0151 440 4450';
  var PHONE_HREF = 'tel:+441514404450';
  var EMAIL = 'hello@velorapay.co.uk';

  // Each answer is a list of parts: a string, or {link, href} for a link.
  var FAQS = [
    { q: 'What is VeloraPay?', k: 'what velorapay about who company software',
      a: [['VeloraPay is payroll payment software for UK employers. You upload the payment file from your payroll software, approve it, and your staff are paid over Faster Payments.']] },
    { q: 'How does it work?', k: 'how work steps process fund upload approve',
      a: [['Four steps: fund your payroll account by bank transfer, upload the payment file from your payroll software, review and approve it with a one-off text code, and payments go out on payday.'],
          ['See ', { link: 'how it works', href: 'how-it-works.html' }, ' for the full walkthrough.']] },
    { q: 'How do I sign up?', k: 'sign up signup join register start onboard open account new client get started apply',
      a: [['Get in touch by email at ', { link: EMAIL, href: 'mailto:' + EMAIL }, ' or call ', { link: PHONE, href: PHONE_HREF }, '.'],
          ['Your payroll account is opened by our payments partner, Equals, after the usual checks on your business and the people behind it. We help you through it.'],
          ['You then decide who in your team can upload files and who can approve them, and each person is invited to set up their sign-in.']] },
    { q: 'How do I contact you?', k: 'contact phone call telephone email talk speak number support help',
      a: [['Email ', { link: EMAIL, href: 'mailto:' + EMAIL }, ' and we’ll reply within one working day, or call us on ', { link: PHONE, href: PHONE_HREF }, '.']] },
    { q: 'What does it cost?', k: 'cost price pricing fee fees charge how much',
      a: [['Our standard fees are \u00a350 to set up your account and \u00a30.40 per payment (ex VAT), with no monthly fee. We invoice you monthly; nothing is taken from your Equals account.'], ['See our ', { link: 'fees page', href: 'fees.html' }, ' for details, or contact us to discuss pricing.']] },
    { q: 'How quickly do payments arrive?', k: 'quick fast speed arrive minutes faster payments time when',
      a: [['Payments are sent over Faster Payments and usually reach the recipient’s bank within minutes, although banks can occasionally hold a payment for their own checks.']] },
    { q: 'Can I schedule payroll for payday?', k: 'schedule payday date future advance automatic',
      a: [['Yes. Approve the file in advance and it goes out automatically on the payday you set, or release it straight away if you choose.']] },
    { q: 'Do I have to change my payroll software?', k: 'payroll software change file export csv bacs sage xero',
      a: [['No. You keep using your existing payroll software and upload the payment file it produces.']] },
    { q: 'What can I pay?', k: 'pay salaries wages contractors bonus expenses who',
      a: [['Salaries, wages, contractor payments, bonuses and expenses: any payroll payment you need to send to UK bank accounts in bulk.']] },
    { q: 'Who holds my money?', k: 'money hold safe safeguard fca regulated equals fscs protected',
      a: [['Your payroll account is provided by Equals Money Plc, our payments partner, under its terms and conditions. VeloraPay provides the software and does not hold your money. VeloraPay Limited is not authorised by the FCA; your payment account and the payments made from it are regulated services provided by Equals Money Plc.'],
          ['The money in payment accounts held with Equals Money Plc is not covered by the Financial Services Compensation Scheme (FSCS). Instead, it is protected via a safeguarding method in accordance with the Payment Services Regulations.']] },
    { q: 'How are payments kept secure?', k: 'secure security approval code text sms two-step sign in audit fraud',
      a: [['Every user has two-step sign-in, and every file is approved with a one-off text code that stops working if the file changes. Payee names and account details are checked, and every action is logged.'],
          ['See ', { link: 'security', href: 'security.html' }, ' for more.']] },
    { q: 'What if there isn’t enough money in the account?', k: 'enough money funds insufficient top up balance',
      a: [['The file isn’t sent. It’s held and you’re told straight away, so you can top up. Once the money arrives, it goes out.']] },
    { q: 'What if a payment fails?', k: 'fail failed failure rejected returned error',
      a: [['You’ll see it in the report with the reason, and the money stays in your payroll account so you can correct the details and pay again.']] },
    { q: 'How do existing clients sign in?', k: 'sign in login log in portal existing client password',
      a: [['Go directly to ', { link: 'employer.velorapay.co.uk', href: 'https://employer.velorapay.co.uk' }, '. Always check you’re on that address before entering your details.']] },
    { q: 'I’ve had a suspicious message', k: 'suspicious scam fraud phishing message call asked code password',
      a: [['VeloraPay will never ask for your password, your authenticator code or an approval text code, and will never ask you to move money to a different account. Don’t act on the message.'],
          ['Contact us straight away at ', { link: EMAIL, href: 'mailto:' + EMAIL }, ' or on ', { link: PHONE, href: PHONE_HREF }, '.']] },
    { q: 'How do I make a complaint?', k: 'complain complaint unhappy problem ombudsman',
      a: [['You can complain directly to Equals or to us. See ', { link: 'how to make a complaint', href: 'complaints.html' }, '.']] }
  ];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function renderParts(parent, parts) {
    parts.forEach(function (p) {
      if (typeof p === 'string') parent.appendChild(document.createTextNode(p));
      else {
        var a = el('a', null, p.link);
        a.href = p.href;
        if (/^https?:/.test(p.href)) a.rel = 'noopener';
        parent.appendChild(a);
      }
    });
  }

  var launcher = el('button', 'faq-launcher', 'Questions?');
  launcher.type = 'button';
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-controls', 'faq-panel');

  var panel = el('div', 'faq-panel');
  panel.id = 'faq-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'VeloraPay questions');
  panel.hidden = true;

  var head = el('div', 'faq-head');
  head.appendChild(el('strong', null, 'Ask VeloraPay'));
  var close = el('button', 'faq-close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close');
  head.appendChild(close);

  var log = el('div', 'faq-log');
  log.setAttribute('aria-live', 'polite');

  var form = el('form', 'faq-form');
  var input = el('input');
  input.type = 'text';
  input.placeholder = 'Type a question…';
  input.setAttribute('aria-label', 'Type a question');
  input.maxLength = 120;
  var send = el('button', null, 'Ask');
  send.type = 'submit';
  form.appendChild(input);
  form.appendChild(send);

  var foot = el('div', 'faq-foot');
  renderParts(foot, ['Call ', { link: PHONE, href: PHONE_HREF }, ' · ', { link: EMAIL, href: 'mailto:' + EMAIL }]);

  panel.appendChild(head);
  panel.appendChild(log);
  panel.appendChild(form);
  panel.appendChild(foot);

  function bubble(cls) { var b = el('div', 'faq-msg ' + cls); log.appendChild(b); return b; }
  function scroll() { log.scrollTop = log.scrollHeight; }

  function chips(list) {
    var wrap = el('div', 'faq-chips');
    list.forEach(function (f) {
      var c = el('button', 'faq-chip', f.q);
      c.type = 'button';
      c.addEventListener('click', function () { ask(f.q, f); });
      wrap.appendChild(c);
    });
    log.appendChild(wrap);
  }

  function answer(f) {
    var b = bubble('faq-bot');
    f.a.forEach(function (para) { var p = el('p'); renderParts(p, para); b.appendChild(p); });
    var more = el('button', 'faq-more', 'More questions');
    more.type = 'button';
    more.addEventListener('click', function () { more.remove(); chips(FAQS); scroll(); });
    log.appendChild(more);
  }

  function match(text) {
    var words = text.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2; });
    var best = null, bestScore = 0;
    FAQS.forEach(function (f) {
      var hay = (f.q + ' ' + f.k).toLowerCase(), score = 0;
      words.forEach(function (w) { if (hay.indexOf(w) !== -1) score++; });
      if (score > bestScore) { best = f; bestScore = score; }
    });
    return best;
  }

  function ask(text, f) {
    var u = bubble('faq-user'); u.textContent = text;
    var found = f || match(text);
    if (found) answer(found);
    else {
      var b = bubble('faq-bot'), p = el('p');
      renderParts(p, ['Sorry, I don’t have an answer for that. Please email ', { link: EMAIL, href: 'mailto:' + EMAIL }, ' or call ', { link: PHONE, href: PHONE_HREF }, ' and the team will help.']);
      b.appendChild(p);
      chips(FAQS.slice(0, 4));
    }
    scroll();
  }

  var started = false;
  function open() {
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    if (!started) {
      started = true;
      var b = bubble('faq-bot'), p = el('p');
      p.textContent = 'Hi! Pick a question below or type your own. I can only answer common questions; for anything else, contact the team.';
      b.appendChild(p);
      chips(FAQS.slice(0, 6));
      var more = el('button', 'faq-more', 'More questions');
      more.type = 'button';
      more.addEventListener('click', function () { more.remove(); chips(FAQS.slice(6)); scroll(); });
      log.appendChild(more);
    }
    input.focus();
  }
  function shut() { panel.hidden = true; launcher.setAttribute('aria-expanded', 'false'); launcher.focus(); }

  launcher.addEventListener('click', function () { panel.hidden ? open() : shut(); });
  close.addEventListener('click', shut);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = input.value.trim();
    if (!t) return;
    input.value = '';
    ask(t);
  });

  document.body.appendChild(panel);
  document.body.appendChild(launcher);
})();
