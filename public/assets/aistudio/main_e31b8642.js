(function () {
  'use strict';

  var MAIL = 'muba884@gmail.com';
  var WA = '918220577908';

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) { setOpen(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById('contact-form');
  if (!form) { return; }

  var statusBox = document.getElementById('form-status');
  var sendBtn = document.getElementById('send-btn');
  var waLink = document.getElementById('wa-send');
  var gmailLink = document.getElementById('gmail-send');
  var tsField = document.getElementById('f-ts');
  var sigField = document.getElementById('f-sig');

  function val(id) { return (document.getElementById(id).value || '').trim(); }

  function buildMessage() {
    var lines = ["Hi Mubarak, I'd like to discuss a Zoho project.", ''];
    if (val('f-name')) { lines.push('Name: ' + val('f-name')); }
    if (val('f-company')) { lines.push('Company: ' + val('f-company')); }
    if (val('f-service')) { lines.push('What I need: ' + val('f-service')); }
    if (val('f-start')) { lines.push('Start: ' + val('f-start')); }
    if (val('f-phone')) { lines.push('Phone: ' + val('f-phone')); }
    if (val('f-message')) { lines.push(''); lines.push(val('f-message')); }
    return lines.join('\n');
  }

  function refreshLinks() {
    var msg = buildMessage();
    var name = val('f-name');
    var subject = name ? 'Zoho project enquiry from ' + name : 'Zoho project enquiry';
    if (waLink) { waLink.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
    if (gmailLink) {
      gmailLink.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + MAIL +
        '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(msg);
    }
  }
  form.addEventListener('input', refreshLinks);
  form.addEventListener('change', refreshLinks);

  function showStatus(kind, text) {
    statusBox.hidden = false;
    statusBox.className = 'status status--' + kind;
    statusBox.textContent = text;
  }

  function setError(id, text) {
    var input = document.getElementById('f-' + id);
    var err = document.getElementById('e-' + id);
    if (!input || !err) { return; }
    err.textContent = text || '';
    if (text) { input.setAttribute('aria-invalid', 'true'); } else { input.removeAttribute('aria-invalid'); }
  }

  function validate() {
    var ok = true;
    var first = null;
    function fail(id, text) { setError(id, text); ok = false; if (!first) { first = document.getElementById('f-' + id); } }

    var name = val('f-name');
    var email = val('f-email');
    var phone = val('f-phone');
    var message = val('f-message');

    setError('name', ''); setError('email', ''); setError('phone', ''); setError('message', '');

    if (name.length < 2) { fail('name', 'Please enter your name.'); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { fail('email', 'Please enter a valid email address.'); }
    if (phone && !/^[+\d][\d\s().-]{5,28}$/.test(phone)) { fail('phone', 'Use digits, spaces and + only, for example +91 98765 43210.'); }
    if (message.length < 10) { fail('message', 'Please tell me a little more, at least 10 characters.'); }

    if (first) { first.focus(); }
    return ok;
  }

  function loadToken() {
    if (!window.fetch) { return Promise.resolve(); }
    return fetch('/api/token.php', { method: 'GET', credentials: 'same-origin', cache: 'no-store', headers: { 'Accept': 'application/json' } })
      .then(function (r) { if (!r.ok) { throw new Error('token'); } return r.json(); })
      .then(function (d) { tsField.value = d.ts; sigField.value = d.sig; })
      .catch(function () { tsField.value = ''; sigField.value = ''; });
  }
  loadToken();
  refreshLinks();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statusBox.hidden = true;
    if (!validate()) { return; }

    var fallback = 'I could not send the form from here. Please use the WhatsApp or Gmail links below the form instead.';
    sendBtn.disabled = true;
    sendBtn.setAttribute('aria-busy', 'true');

    var ready = tsField.value ? Promise.resolve() : loadToken();
    ready.then(function () {
      if (!tsField.value) { throw new Error('token'); }
      return fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        credentials: 'same-origin',
        headers: { 'Accept': 'application/json', 'X-Requested-With': 'fetch' }
      });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; });
    }).then(function (res) {
      if (res.ok && res.data && res.data.ok) {
        showStatus('ok', 'Thank you. Your enquiry has been sent and I will reply soon.');
        form.reset();
        refreshLinks();
        window.location.assign('/thank-you.html');
      } else {
        showStatus('err', (res.data && res.data.error) || fallback);
        loadToken();
      }
    }).catch(function () {
      showStatus('err', fallback);
    }).then(function () {
      sendBtn.disabled = false;
      sendBtn.removeAttribute('aria-busy');
      statusBox.scrollIntoView({ block: 'nearest' });
    });
  });
})();
