(function () {
  'use strict';

  var MAIL = 'muba884@gmail.com';
  var WA = '918220577908';
  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Sticky header frosted shadow on scroll ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var syncHeaderScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncHeaderScroll();
    window.addEventListener('scroll', syncHeaderScroll, { passive: true });
  }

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

  /* ---------- Scroll-reveal sections & staggered cards ---------- */
  var revealGroups = [
    '.section-head',
    '.feature',
    '.fact',
    '.card',
    '.step',
    '.tech-group',
    '.acc details',
    '.faq details',
    '.contact-copy',
    '.form-card'
  ];
  var revealNodes = Array.prototype.slice.call(
    document.querySelectorAll(revealGroups.join(','))
  );

  if (revealNodes.length > 0) {
    // Assign subtle 0.08s stagger delay among siblings inside the same container.
    revealNodes.forEach(function (el) {
      el.classList.add('reveal');
      if (el.parentElement) {
        var siblings = Array.prototype.filter.call(
          el.parentElement.children,
          function (child) { return child.matches(revealGroups.join(',')); }
        );
        var idx = siblings.indexOf(el);
        if (idx > 0 && siblings.length > 1) {
          var delay = Math.min(idx % 3, 5) * 0.08;
          el.style.transitionDelay = delay.toFixed(2) + 's';
        }
      }
    });

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      revealNodes.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var target = entry.target;
              var delaySec = parseFloat(target.style.transitionDelay) || 0;
              target.classList.add('is-visible');
              observer.unobserve(target);
              window.setTimeout(function () {
                target.style.transitionDelay = '';
                target.style.willChange = 'auto';
              }, Math.round((delaySec + 0.62) * 1000));
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
      );
      revealNodes.forEach(function (el) { observer.observe(el); });
    }
  }

  /* ---------- Minimal desktop-only 3D mouse tilt on hero visual ---------- */
  var heroSection = document.querySelector('.hero');
  var heroCodeWrap = heroSection && heroSection.querySelector('.code-wrap');
  var isDesktopPointer =
    window.matchMedia &&
    window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches;

  if (!prefersReducedMotion && isDesktopPointer && heroSection && heroCodeWrap) {
    var tiltRaf = null;
    var tx = 0;
    var ty = 0;
    var applyHeroTilt = function () {
      tiltRaf = null;
      heroCodeWrap.style.setProperty('--tilt-x', (tx * 2.4).toFixed(2) + 'deg');
      heroCodeWrap.style.setProperty('--tilt-y', (-ty * 2.0).toFixed(2) + 'deg');
      heroCodeWrap.style.setProperty('--shift-x', (tx * 4).toFixed(2) + 'px');
      heroCodeWrap.style.setProperty('--shift-y', (ty * 4).toFixed(2) + 'px');
    };
    heroSection.addEventListener('mousemove', function (e) {
      var rect = heroSection.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      if (tiltRaf === null) { tiltRaf = window.requestAnimationFrame(applyHeroTilt); }
    }, { passive: true });
    heroSection.addEventListener('mouseleave', function () {
      tx = 0;
      ty = 0;
      if (tiltRaf === null) { tiltRaf = window.requestAnimationFrame(applyHeroTilt); }
    }, { passive: true });
  }

  /* ---------- Contact form (Google Sheets Date-Wise Lead Logging) ---------- */
  // =========================================================================
  // Deployment ID (reference only): AKfycbxFjCalBhhvO52bffXRK4QjiNXR3u9ajYTEzzraYcYQRTINuf_8xD93h9o0wIJUJIqV
  // =========================================================================
  const GOOGLE_SHEET_WEBHOOK_URL =
    "https://script.google.com/macros/s/AKfycbxFjCalBhhvO52bffXRK4QjiNXR3u9ajYTEzzraYcYQRTINuf_8xD93h9o0wIJUJIqV/exec";

  var form = document.getElementById('contact-form');
  if (!form) { return; }

  var statusBox = document.getElementById('form-status');
  var sendBtn = document.getElementById('send-btn');
  var sendBtnLabel = sendBtn ? sendBtn.textContent : 'Send inquiry';
  var waLink = document.getElementById('wa-send');
  var gmailLink = document.getElementById('gmail-send');
  var honeypot = document.getElementById('f-website');

  function val(id) {
    var el = document.getElementById(id);
    return el && el.value ? el.value.trim() : '';
  }

  function formatDateYMD(d) {
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function buildMessage() {
    var lines = ["Hi Mubarak, I'd like to discuss a Zoho project.", ''];
    if (val('f-name')) { lines.push('Name: ' + val('f-name')); }
    if (val('f-email')) { lines.push('Email: ' + val('f-email')); }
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
    if (!statusBox) { return; }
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

  refreshLinks();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (honeypot && honeypot.value.trim()) { return; } // honeypot spam protection
    if (statusBox) { statusBox.hidden = true; }
    if (!validate()) { return; }

    var fallback = 'Could not send the form right now. Please use the WhatsApp or Gmail links below the form instead.';

    var now = new Date();
    var payload = {
      date: formatDateYMD(now),
      timestamp: now.toISOString(),
      name: val('f-name'),
      email: val('f-email'),
      phone: val('f-phone'),
      company: val('f-company'),
      service: val('f-service'),
      start: val('f-start'),
      message: val('f-message'),
      source_page: window.location.href
    };

    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.setAttribute('aria-busy', 'true');
      sendBtn.textContent = 'Sending...';
    }

    fetch(GOOGLE_SHEET_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (r && r.type !== 'opaque' && !r.ok) { throw new Error('HTTP ' + r.status); }
      return {};
    }).then(function () {
      showStatus('ok', "Thank you! Your inquiry has been received. I'll get back to you shortly.");
      form.reset();
      refreshLinks();
    }).catch(function () {
      showStatus('err', fallback);
    }).then(function () {
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.removeAttribute('aria-busy');
        sendBtn.textContent = sendBtnLabel;
      }
      if (statusBox) { statusBox.scrollIntoView({ block: 'nearest' }); }
    });
  });
})();
