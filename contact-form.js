/* ════════════════════════════════════════════
   CONTACT — configuration placeholders

   Fill a value in when the real destination
   exists. While a value stays empty, the matching
   card stays visibly disabled and never navigates
   anywhere.
════════════════════════════════════════════ */
var LINKEDIN_URL = 'https://www.linkedin.com/in/balraj-s-ai/';
var GITHUB_URL = 'https://github.com/Balraj-ai-automations';
var RESUME_URL = 'assets/Balraj-S-Resume.pdf';

/* ── Form delivery endpoint ──
   Create a free form at https://formspree.io (New form → Form → copy the
   endpoint, it looks like https://formspree.io/f/abcdwxyz) and paste it below.
   Formspree emails every submission to the account address and the endpoint is
   public, so it is safe in this file.
   While it is empty, the form falls back to opening the visitor's mail app. */
var CONTACT_ENDPOINT = '';

(function () {
  'use strict';

  /* ── Contact cards ── */
  var CONTACTS = {
    linkedin: LINKEDIN_URL,
    github: GITHUB_URL,
    resume: RESUME_URL
  };

  Object.keys(CONTACTS).forEach(function (key) {
    var url = CONTACTS[key];
    var card = document.querySelector('[data-contact="' + key + '"]');
    if (!card || !url) return;

    var state = card.querySelector('.card-state');
    var open = function () { window.open(url, '_blank', 'noopener'); };

    card.classList.remove('is-disabled');
    card.removeAttribute('aria-disabled');
    card.setAttribute('role', 'link');
    card.setAttribute('tabindex', '0');
    card.addEventListener('click', open);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });

    if (state) {
      state.textContent = key === 'resume' ? 'Download resume' : 'Open profile';
    }
  });

  /* ── Contact form: validation + delivery ── */
  var form = document.getElementById('contact-form');
  if (!form) return;

  var status = document.getElementById('cf-status');
  var RECIPIENT = 'balarajsrinivas03@gmail.com';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    name: function (v) { return v.trim() ? '' : 'Please enter your name.'; },
    email: function (v) {
      if (!v.trim()) return 'Please enter your email address.';
      return EMAIL_RE.test(v.trim()) ? '' : 'Please enter a valid email address.';
    },
    subject: function (v) { return v.trim() ? '' : 'Please add a subject.'; },
    message: function (v) { return v.trim() ? '' : 'Please write a message.'; }
  };

  function field(name) { return form.elements[name]; }
  function errorEl(name) { return form.querySelector('[data-error-for="' + name + '"]'); }

  function showError(name, message) {
    var input = field(name);
    var wrapper = input.closest('.field');
    var el = errorEl(name);
    if (message) {
      wrapper.classList.add('has-error');
      el.textContent = message;
      el.hidden = false;
      input.setAttribute('aria-invalid', 'true');
    } else {
      wrapper.classList.remove('has-error');
      el.textContent = '';
      el.hidden = true;
      input.removeAttribute('aria-invalid');
    }
  }

  function validate() {
    var firstInvalid = null;
    Object.keys(rules).forEach(function (name) {
      var message = rules[name](field(name).value);
      showError(name, message);
      if (message && !firstInvalid) firstInvalid = field(name);
    });
    return firstInvalid;
  }

  /* Clear a field's error as soon as it becomes valid */
  Object.keys(rules).forEach(function (name) {
    field(name).addEventListener('input', function () {
      if (rules[name](field(name).value) === '') showError(name, '');
    });
  });

  function setStatus(message, kind) {
    status.textContent = message;
    status.hidden = false;
    status.classList.toggle('is-error', kind === 'error');
    status.classList.toggle('is-success', kind === 'success');
  }

  /* ── Submit: deliver the message to the inbox, no mail app needed ── */
  var actions = document.getElementById('cf-actions');
  var openBtn = document.getElementById('cf-open');
  var submitBtn = form.querySelector('.form-submit');
  var submitLabel = document.getElementById('cf-submit-label');
  var hint = form.querySelector('.form-hint');
  var sending = false;

  if (hint && CONTACT_ENDPOINT) {
    hint.textContent = 'Messages are delivered straight to my inbox. You will see a confirmation here.';
  }

  function finishSend() {
    sending = false;
    if (submitBtn) submitBtn.disabled = false;
    if (submitLabel) submitLabel.textContent = 'Send Message';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;

    var firstInvalid = validate();
    if (firstInvalid) {
      if (actions) actions.hidden = true;
      setStatus('Please fix the highlighted fields and try again.', 'error');
      firstInvalid.focus();
      return;
    }

    var name = field('name').value.trim();
    var email = field('email').value.trim();
    var subject = field('subject').value.trim();
    var message = field('message').value.trim();

    if (openBtn) {
      openBtn.href = 'mailto:' + RECIPIENT +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\n' + message);
    }

    /* No delivery endpoint yet: hand the finished message to the mail app instead. */
    if (!CONTACT_ENDPOINT) {
      if (actions) actions.hidden = false;
      setStatus('Your message is ready. Your email app should open now — if it did not, tap “Email me directly”.', 'pending');
      if (openBtn) openBtn.click();
      return;
    }

    sending = true;
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending…';
    if (actions) actions.hidden = true;
    setStatus('Sending your message…', 'pending');

    /* Never leave the visitor waiting on a stalled request. */
    var controller = window.AbortController ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 20000) : null;

    fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controller ? controller.signal : undefined,
      body: JSON.stringify({
        name: name,
        email: email,
        subject: subject,
        message: message,
        _subject: 'Portfolio message — ' + subject
      })
    }).then(function (res) {
      return res.json().then(function (data) {
        if (!res.ok) {
          var first = data && data.errors && data.errors[0];
          throw new Error((first && first.message) || 'Request failed');
        }
        return data;
      });
    }).then(function () {
      setStatus('Message sent — thank you! I will reply to ' + email + ' soon.', 'success');
      form.reset();
    }).catch(function () {
      setStatus('The message could not be sent right now. Please email ' + RECIPIENT + ' directly.', 'error');
      if (actions) actions.hidden = false;
    }).then(function () {
      if (timer) clearTimeout(timer);
      finishSend();
    });
  });
})();
