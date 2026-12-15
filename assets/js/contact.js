// Contact form pop-up. Any link to hello@velorapay.co.uk opens it instead of the mail app.
// Sends to /api/contact on this site only. No tracking, no cookies.
(function () {
  var EMAIL = 'hello@velorapay.co.uk';
  var PHONE = '0151 440 4450';
  if (typeof HTMLDialogElement === 'undefined') return; // very old browsers keep the plain email link

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text) e.textContent = text;
    return e;
  }

  var dlg = el('dialog', { 'class': 'contact-dialog', 'aria-labelledby': 'contact-title' });
  var close = el('button', { type: 'button', 'class': 'contact-close', 'aria-label': 'Close' }, '×');
  var title = el('h2', { id: 'contact-title' }, 'Get in touch');
  var intro = el('p', { 'class': 'contact-intro' }, 'Send us a message and we’ll reply within one working day.');
  var form = el('form', { novalidate: '' });

  function field(id, label, type, opts) {
    var wrap = el('div', { 'class': 'contact-field' });
    var lab = el('label', { 'for': id }, label);
    if (opts && opts.optional) lab.appendChild(el('span', { 'class': 'contact-optional' }, ' (optional)'));
    var input = type === 'textarea' ? el('textarea', { id: id, name: id, rows: '5', maxlength: '3000' })
                                    : el('input', { id: id, name: id, type: type, maxlength: String(opts && opts.max || 200) });
    if (opts && opts.autocomplete) input.setAttribute('autocomplete', opts.autocomplete);
    if (!(opts && opts.optional)) input.setAttribute('required', '');
    var err = el('p', { 'class': 'contact-error', id: id + '-error', 'aria-live': 'polite' });
    input.setAttribute('aria-describedby', id + '-error');
    wrap.appendChild(lab); wrap.appendChild(input); wrap.appendChild(err);
    form.appendChild(wrap);
    return { input: input, err: err };
  }

  var f = {
    name: field('name', 'Name', 'text', { max: 100, autocomplete: 'name' }),
    email: field('email', 'Email', 'email', { autocomplete: 'email' }),
    phone: field('phone', 'Phone', 'tel', { optional: true, max: 20, autocomplete: 'tel' }),
    message: field('message', 'How can we help?', 'textarea')
  };

  // Hidden spam trap: people never see or fill this in.
  var trap = el('div', { 'class': 'contact-trap', 'aria-hidden': 'true', style: 'position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden' });
  var trapInput = el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' });
  trap.appendChild(trapInput);
  form.appendChild(trap);

  var status = el('p', { 'class': 'contact-status', role: 'status' });
  var submit = el('button', { type: 'submit', 'class': 'btn btn-primary' }, 'Send message');
  var note = el('p', { 'class': 'contact-note' }, 'Or email ' + EMAIL + ' or call ' + PHONE + '. We use your details only to reply to you. See our ');
  var pp = el('a', { href: 'privacy.html' }, 'privacy policy');
  note.appendChild(pp); note.appendChild(document.createTextNode('.'));
  form.appendChild(status); form.appendChild(submit); form.appendChild(note);

  var done = el('div', { 'class': 'contact-done', hidden: '' });
  done.appendChild(el('p', null, 'Thanks, your message has been sent. We’ll reply within one working day.'));
  var doneClose = el('button', { type: 'button', 'class': 'btn btn-primary' }, 'Close');
  done.appendChild(doneClose);

  dlg.appendChild(close); dlg.appendChild(title); dlg.appendChild(intro); dlg.appendChild(form); dlg.appendChild(done);
  document.body.appendChild(dlg);

  var openedAt = 0, lastFocus = null;
  function openDialog() {
    lastFocus = document.activeElement;
    form.hidden = false; intro.hidden = false; done.hidden = true;
    status.textContent = ''; submit.disabled = false; submit.textContent = 'Send message';
    openedAt = Date.now();
    dlg.showModal();
    f.name.input.focus();
  }
  function closeDialog() { dlg.close(); }
  dlg.addEventListener('close', function () { if (lastFocus && lastFocus.focus) lastFocus.focus(); });
  close.addEventListener('click', closeDialog);
  doneClose.addEventListener('click', closeDialog);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDialog(); });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:' + EMAIL + '"]');
    if (!a) return;
    e.preventDefault();
    var faq = document.getElementById('faq-panel');
    if (faq && !faq.hidden) { var x = faq.querySelector('.faq-close'); if (x) x.click(); }
    openDialog();
  });

  function showErrors(errors) {
    var first = null;
    Object.keys(f).forEach(function (k) {
      var msg = errors[k] || '';
      f[k].err.textContent = msg;
      f[k].input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg && !first) first = f[k].input;
    });
    if (first) first.focus();
    return !!first;
  }

  function check() {
    var e = {};
    var v = function (k) { return f[k].input.value.trim(); };
    if (!v('name')) e.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) e.email = 'Please enter a valid email address.';
    if (v('phone') && !/^[+0-9 ()-]{7,20}$/.test(v('phone'))) e.phone = 'Please enter a valid phone number, or leave it blank.';
    if (v('message').length < 5) e.message = 'Please tell us how we can help.';
    return e;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (showErrors(check())) return;
    submit.disabled = true; submit.textContent = 'Sending…'; status.textContent = '';
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: f.name.input.value, email: f.email.input.value, phone: f.phone.input.value,
        message: f.message.input.value, website: trapInput.value, openedAt: openedAt
      })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, body: j }; });
    }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        form.reset(); form.hidden = true; intro.hidden = true; done.hidden = false; doneClose.focus();
      } else if (res.status === 400 && res.body.errors) {
        showErrors(res.body.errors);
        submit.disabled = false; submit.textContent = 'Send message';
      } else { throw new Error('send failed'); }
    }).catch(function () {
      status.textContent = 'Sorry, we couldn’t send your message. Please email ' + EMAIL + ' or call ' + PHONE + '.';
      submit.disabled = false; submit.textContent = 'Send message';
    });
  });
})();
