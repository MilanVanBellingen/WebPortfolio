/* ================================================================
   PORTFOLIO: MILAN
   main.js
   ================================================================ */

'use strict';

/* ----------------------------------------------------------------
   NAVBAR: scroll behavior + hamburger
   ---------------------------------------------------------------- */
(function initNavbar() {
  const navbar     = document.getElementById('navbar');
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-nav-cta');

  if (!navbar || !hamburger || !mobileMenu) return;

  // Scrolled state
  function onScroll() {
    navbar.classList.toggle('is-scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hamburger toggle
  function openMenu() {
    hamburger.classList.add('is-active');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.classList.add('is-open');
    mobileMenu.removeAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    const isOpen = hamburger.classList.contains('is-active');
    isOpen ? closeMenu() : openMenu();
  });

  // Close on link click
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      closeMenu();
      hamburger.focus();
    }
  });
})();


/* ----------------------------------------------------------------
   SCROLL REVEAL: Intersection Observer
   ---------------------------------------------------------------- */
(function initReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(function (el) {
    observer.observe(el);
  });
})();


/* ----------------------------------------------------------------
   BEFORE / AFTER SLIDER
   ---------------------------------------------------------------- */
(function initBASlider() {
  const slider   = document.getElementById('ba-slider');
  const before   = document.getElementById('ba-before');
  const handle   = document.getElementById('ba-handle');

  if (!slider || !before || !handle) return;

  var isDragging = false;
  var position   = 50; // percent

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function setPosition(pct) {
    position = clamp(pct, 2, 98);
    before.style.clipPath = 'inset(0 ' + (100 - position) + '% 0 0)';
    handle.style.left     = position + '%';
    handle.setAttribute('aria-valuenow', Math.round(position));
  }

  function getPositionFromEvent(e) {
    var rect  = slider.getBoundingClientRect();
    var clientX = e.touches ? e.touches[0].clientX : e.clientX;
    return ((clientX - rect.left) / rect.width) * 100;
  }

  // Mouse
  slider.addEventListener('mousedown', function (e) {
    e.preventDefault();
    isDragging = true;
    setPosition(getPositionFromEvent(e));
  });

  document.addEventListener('mousemove', function (e) {
    if (!isDragging) return;
    setPosition(getPositionFromEvent(e));
  });

  document.addEventListener('mouseup', function () {
    isDragging = false;
  });

  // Touch
  slider.addEventListener('touchstart', function (e) {
    isDragging = true;
    setPosition(getPositionFromEvent(e));
  }, { passive: true });

  document.addEventListener('touchmove', function (e) {
    if (!isDragging) return;
    setPosition(getPositionFromEvent(e));
  }, { passive: true });

  document.addEventListener('touchend', function () {
    isDragging = false;
  });

  // Keyboard accessibility
  handle.addEventListener('keydown', function (e) {
    var step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft')  { e.preventDefault(); setPosition(position - step); }
    if (e.key === 'ArrowRight') { e.preventDefault(); setPosition(position + step); }
    if (e.key === 'Home')       { e.preventDefault(); setPosition(2);  }
    if (e.key === 'End')        { e.preventDefault(); setPosition(98); }
  });

  // Initialize at 50%
  setPosition(50);
})();


/* ----------------------------------------------------------------
   FAQ ACCORDION
   ---------------------------------------------------------------- */
(function initFAQ() {
  var questions = document.querySelectorAll('.faq-question');

  questions.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var answerId = btn.getAttribute('aria-controls');
      var answer   = document.getElementById(answerId);

      if (!answer) return;

      // Close all others
      questions.forEach(function (other) {
        if (other !== btn) {
          other.setAttribute('aria-expanded', 'false');
          var otherId = other.getAttribute('aria-controls');
          var otherAnswer = document.getElementById(otherId);
          if (otherAnswer) otherAnswer.hidden = true;
        }
      });

      // Toggle this one
      if (expanded) {
        btn.setAttribute('aria-expanded', 'false');
        answer.hidden = true;
      } else {
        btn.setAttribute('aria-expanded', 'true');
        answer.hidden = false;
      }
    });
  });
})();


/* ----------------------------------------------------------------
   FORMS: contact + review
   Both forms are sent through FormSubmit (formsubmit.co), a free
   service that forwards form data to an email address, so no
   backend is needed. The very FIRST submission triggers an
   activation email to the address below: click the link in it once,
   after that every message arrives normally.
   ---------------------------------------------------------------- */
var FORM_TO       = 'contact.milanweb@gmail.com';
var FORM_ENDPOINT = 'https://formsubmit.co/ajax/' + FORM_TO;

function isValidEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

// Shows/clears the message under a field (span id = field id + "-error")
function setFieldError(fieldId, message) {
  var input = document.getElementById(fieldId);
  var error = document.getElementById(fieldId + '-error');
  if (!input || !error) return;
  input.classList.toggle('is-invalid', !!message);
  error.textContent = message || '';
}

// rules: [{ id, test(value, element) -> bool, message }]
function validateFields(rules) {
  var valid = true;
  rules.forEach(function (rule) {
    var input = document.getElementById(rule.id);
    var ok    = !!input && rule.test(input.value.trim(), input);
    setFieldError(rule.id, ok ? '' : rule.message);
    if (!ok) valid = false;
  });
  return valid;
}

function liveValidate(rules) {
  rules.forEach(function (rule) {
    var input = document.getElementById(rule.id);
    if (!input) return;
    input.addEventListener('blur', function () {
      if (input.value.trim()) validateFields([rule]);
    });
    input.addEventListener('input', function () { setFieldError(rule.id, ''); });
  });
}

// POST to FormSubmit; resolves on success, rejects otherwise
function sendForm(data) {
  return fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(data)
  }).then(function (res) {
    return res.json().catch(function () { return {}; }).then(function (json) {
      if (!res.ok || String(json.success) !== 'true') throw new Error(json.message || 'send failed');
      return json;
    });
  });
}

function setBusy(btn, busy, label) {
  if (!btn) return;
  if (!btn.dataset.label) btn.dataset.label = btn.textContent.trim();
  btn.disabled    = busy;
  btn.textContent = busy ? label : btn.dataset.label;
}

function showMsg(el, text) {
  if (!el) return;
  if (text) el.textContent = text;
  el.hidden = false;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

(function initContactForm() {
  var form      = document.getElementById('contact-form');
  var submitBtn = document.getElementById('submit-btn');
  var successEl = document.getElementById('form-success');
  var failEl    = document.getElementById('form-fail');
  if (!form) return;

  var rules = [
    { id: 'name',    test: function (v) { return v.length >= 2; },  message: 'Vul je naam in (minimaal 2 tekens).' },
    { id: 'email',   test: isValidEmail,                             message: 'Vul een geldig e-mailadres in.' },
    { id: 'message', test: function (v) { return v.length >= 10; }, message: 'Schrijf een bericht (minimaal 10 tekens).' }
  ];
  liveValidate(rules);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    successEl.hidden = true;
    failEl.hidden    = true;
    if (!validateFields(rules)) return;

    var name    = form.elements.name.value.trim();
    var company = form.elements.company.value.trim();
    var email   = form.elements.email.value.trim();
    var message = form.elements.message.value.trim();
    var subject = 'Websiteaanvraag van ' + name + (company ? ' (' + company + ')' : '');

    setBusy(submitBtn, true, 'Versturen...');
    sendForm({
      _subject: subject,
      _template: 'table',
      _captcha: 'false',
      _honey: form.elements._honey.value,
      _replyto: email,
      Naam: name,
      Bedrijf: company || '-',
      'E-mail': email,
      Bericht: message
    }).then(function () {
      form.reset();
      showMsg(successEl);
    }).catch(function () {
      // Fallback: let the visitor's own mail app send it
      var body   = message + '\n\n--\n' + name + (company ? '\n' + company : '') + '\n' + email;
      var link   = document.createElement('a');
      link.href  = 'mailto:' + FORM_TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      link.textContent = 'open je mailprogramma';
      failEl.textContent = 'Versturen lukte niet. Probeer opnieuw, ';
      failEl.append(link, ' of mail rechtstreeks naar ' + FORM_TO + '.');
      showMsg(failEl);
    }).then(function () {
      setBusy(submitBtn, false);
    });
  });
})();

(function initReviewForm() {
  var toggle    = document.getElementById('review-toggle');
  var form      = document.getElementById('review-form');
  var submitBtn = document.getElementById('review-submit');
  var successEl = document.getElementById('review-success');
  var failEl    = document.getElementById('review-fail');
  if (!toggle || !form) return;

  toggle.addEventListener('click', function () {
    var open = form.hidden;
    form.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) document.getElementById('review-name').focus();
  });

  var rules = [
    { id: 'review-name',    test: function (v) { return v.length >= 2; },  message: 'Vul je naam in (minimaal 2 tekens).' },
    { id: 'review-message', test: function (v) { return v.length >= 10; }, message: 'Schrijf je review (minimaal 10 tekens).' },
    { id: 'review-consent', test: function (v, el) { return el.checked; }, message: 'Vink dit aan, anders kan ik je review niet plaatsen.' }
  ];
  liveValidate(rules);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    successEl.hidden = true;
    failEl.hidden    = true;
    if (!validateFields(rules)) return;

    var name     = form.elements.naam.value.trim();
    var business = form.elements.bedrijf.value.trim();

    setBusy(submitBtn, true, 'Versturen...');
    sendForm({
      _subject: 'Nieuwe review van ' + name,
      _template: 'table',
      _captcha: 'false',
      _honey: form.elements._honey.value,
      Naam: name,
      'Bedrijf & gemeente': business || '-',
      Review: form.elements.review.value.trim(),
      'Toestemming publicatie': 'Ja'
    }).then(function () {
      form.reset();
      showMsg(successEl);
    }).catch(function () {
      showMsg(failEl, 'Versturen lukte niet. Probeer het later opnieuw of mail je review naar ' + FORM_TO + '.');
    }).then(function () {
      setBusy(submitBtn, false);
    });
  });
})();


/* ----------------------------------------------------------------
   FOOTER: dynamic year
   ---------------------------------------------------------------- */
(function setYear() {
  var el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ----------------------------------------------------------------
   SMOOTH SCROLL for anchor links (fallback for older browsers)
   ---------------------------------------------------------------- */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      var navHeight = document.getElementById('navbar')
        ? document.getElementById('navbar').offsetHeight
        : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });
})();
