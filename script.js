/**
 * Raviteja Tax Consultancy Services - Site Script
 * Handles: header behavior, mobile nav, smooth anchor offset,
 * consultation form validation, and mailto lead handoff.
 */
(function () {
  'use strict';

  // --------------------------------------------------
  // CONFIGURATION
  // Set this to your real receiving email address.
  // The contact form uses this to open the visitor's
  // email client with a pre-filled inquiry (no backend).
  // --------------------------------------------------
  var RECIPIENT_EMAIL = 'ravitejagorjirla@gmail.com';

  // ---------- Helpers ----------
  function qs(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function qsa(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function getHeaderHeight() {
    var header = qs('#site-header');
    return header ? header.offsetHeight : 0;
  }

  function isValidEmail(value) {
    // Pragmatic email check (not over-strict)
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isValidPhone(value) {
    // Allows digits, spaces, +, -, parentheses; requires at least 8 digits
    var digits = value.replace(/\D/g, '');
    return digits.length >= 8 && digits.length <= 15;
  }

  function trim(val) {
    return String(val || '').replace(/\s+/g, ' ').trim();
  }

  // ---------- Header scroll state ----------
  var header = qs('#site-header');
  function updateHeader() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // ---------- Mobile nav ----------
  var toggle = qs('#nav-toggle');
  var nav = qs('#main-nav');

  function openNav() {
    if (!nav || !toggle) return;
    nav.classList.add('open');
    toggle.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove('open');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.contains('open');
      if (isOpen) closeNav(); else openNav();
    });

    // Close when a nav link is clicked
    qsa('a[href^="#"]', nav).forEach(function (link) {
      link.addEventListener('click', function () {
        closeNav();
      });
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeNav();
        toggle.focus();
      }
    });

    // Reset nav state when resizing to desktop
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 760) {
          closeNav();
        }
      }, 100);
    });
  }

  // ---------- Smooth anchor scrolling with header offset ----------
  function scrollToTarget(target) {
    var el = typeof target === 'string' ? qs(target) : target;
    if (!el) return;
    var headerH = getHeaderHeight();
    var top = el.getBoundingClientRect().top + window.scrollY - headerH - 16;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: reduceMotion ? 'auto' : 'smooth'
    });
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var href = link.getAttribute('href');
    if (!href || href === '#') return;
    var target = qs(href);
    if (!target) return;
    e.preventDefault();
    closeNav();
    scrollToTarget(target);
    // Update hash without default jump
    history.pushState(null, '', href);
  });

  // Handle initial hash on load (e.g. page opened with #contact)
  window.addEventListener('load', function () {
    if (window.location.hash) {
      var target = qs(window.location.hash);
      if (target) {
        // Delay slightly so layout is settled
        setTimeout(function () {
          scrollToTarget(target);
        }, 60);
      }
    }
  });

  // ---------- Footer year ----------
  var yearEl = qs('#footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ---------- Consultation form (lead capture) ----------
  var form = qs('#consultation-form');
  var feedback = qs('#form-feedback');
  var submitBtn = qs('#submit-btn');
  var successBox = qs('#form-success');
  var successSummary = qs('#success-summary');
  var sendAnotherBtn = qs('#send-another');

  // Optional: set a form endpoint (e.g. Formspree / Web3Forms) to submit via fetch.
  // When empty, the form falls back to opening the visitor's email client (mailto).
  var FORM_ENDPOINT = ''; // Example: 'https://formspree.io/f/yourFormId'

  function showFeedback(message, type) {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = 'form-feedback show ' + (type || 'info');
  }

  function clearFeedback() {
    if (!feedback) return;
    feedback.textContent = '';
    feedback.className = 'form-feedback';
  }

  function getField(id) {
    return qs('#' + id);
  }

  function getError(id) {
    return qs('#err-' + id);
  }

  function setError(id, message) {
    var field = getField(id);
    var err = getError(id);
    if (field) {
      if (message) field.classList.add('has-error');
      else field.classList.remove('has-error');
    }
    if (err) err.textContent = message || '';
  }

  function clearErrors() {
    ['fullName', 'phone', 'email', 'message'].forEach(function (id) {
      setError(id, '');
    });
    clearFeedback();
  }

  function getFormValues() {
    return {
      fullName: trim(getField('fullName') ? getField('fullName').value : ''),
      phone: trim(getField('phone') ? getField('phone').value : ''),
      email: trim(getField('email') ? getField('email').value : ''),
      service: getField('service') ? getField('service').value : '',
      serviceLabel: (function () {
        var sel = getField('service');
        if (!sel) return '';
        var opt = sel.options[sel.selectedIndex];
        return opt ? trim(opt.textContent) : '';
      })(),
      message: trim(getField('message') ? getField('message').value : '')
    };
  }

  function validate(values) {
    var ok = true;
    clearErrors();

    if (!values.fullName) {
      setError('fullName', 'Please enter your full name.');
      ok = false;
    } else if (values.fullName.length < 2) {
      setError('fullName', 'Please enter a valid name.');
      ok = false;
    }

    if (!values.phone) {
      setError('phone', 'Please enter your phone number.');
      ok = false;
    } else if (!isValidPhone(values.phone)) {
      setError('phone', 'Please enter a valid phone number.');
      ok = false;
    }

    if (!values.email) {
      setError('email', 'Please enter your email address.');
      ok = false;
    } else if (!isValidEmail(values.email)) {
      setError('email', 'Please enter a valid email address (e.g. you@example.com).');
      ok = false;
    }

    if (!values.message) {
      setError('message', 'Please tell us a bit about how we can help.');
      ok = false;
    } else if (values.message.length < 10) {
      setError('message', 'Please add a few more details so we can assist you better.');
      ok = false;
    }

    return ok;
  }

  function setSubmitting(isSubmitting) {
    if (!submitBtn) return;
    submitBtn.disabled = isSubmitting;
    if (isSubmitting) {
      submitBtn.classList.add('is-sending');
    } else {
      submitBtn.classList.remove('is-sending');
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderSummary(values) {
    if (!successSummary) return;
    var rows = [
      { label: 'Name', value: values.fullName },
      { label: 'Phone', value: values.phone },
      { label: 'Email', value: values.email },
      { label: 'Service', value: (values.service && values.serviceLabel !== 'Select a service') ? values.serviceLabel : 'Not specified' },
      { label: 'Message', value: values.message }
    ];

    successSummary.innerHTML = rows.map(function (row) {
      return '<div class="summary-row">' +
        '<span class="summary-label">' + escapeHtml(row.label) + '</span>' +
        '<span class="summary-value">' + escapeHtml(row.value) + '</span>' +
        '</div>';
    }).join('');
  }

  function showSuccess(values) {
    if (form) form.style.display = 'none';
    renderSummary(values);
    if (successBox) {
      successBox.classList.add('show');
      // Move focus for accessibility
      successBox.focus({ preventScroll: false });
    }
  }

  function resetForm() {
    if (form) {
      form.reset();
      form.style.display = '';
    }
    clearErrors();
    if (successSummary) successSummary.innerHTML = '';
    if (successBox) successBox.classList.remove('show');
  }

  function buildMailto(values) {
    var subject = 'Consultation request from ' + values.fullName;
    if (values.service && values.serviceLabel && values.serviceLabel !== 'Select a service') {
      subject += ' - ' + values.serviceLabel;
    }

    var bodyLines = [
      'Hello Raviteja Tax Consultancy Services,',
      '',
      'I would like to request a consultation. Here are my details:',
      '',
      'Name: ' + values.fullName,
      'Phone: ' + values.phone,
      'Email: ' + values.email,
      'Service: ' + ((values.service && values.serviceLabel !== 'Select a service') ? values.serviceLabel : 'Not specified'),
      '',
      'Message:',
      values.message,
      '',
      '---',
      'Sent from the Raviteja Tax Consultancy Services website contact form'
    ];

    var mailto = 'mailto:' + encodeURIComponent(RECIPIENT_EMAIL)
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(bodyLines.join('\n'));

    return mailto;
  }

  function submitViaEndpoint(values) {
    // Generic JSON POST. Works with endpoints that accept JSON (e.g. Formspree).
    return fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        name: values.fullName,
        fullName: values.fullName,
        phone: values.phone,
        email: values.email,
        service: values.serviceLabel || values.service,
        message: values.message,
        _subject: 'Consultation request from ' + values.fullName
      })
    }).then(function (res) {
      if (!res.ok) {
        throw new Error('Request failed');
      }
      return res;
    });
  }

  function submitViaMailto(values) {
    // Open the user's email client with a pre-filled message.
    var mailto = buildMailto(values);
    // Use window.location.href for broad compatibility.
    window.location.href = mailto;
    return Promise.resolve();
  }

  if (form) {
    // Clear field error on input/change
    ['fullName', 'phone', 'email', 'message'].forEach(function (id) {
      var field = getField(id);
      if (!field) return;
      var eventName = field.tagName.toLowerCase() === 'select' ? 'change' : 'input';
      field.addEventListener(eventName, function () {
        if (field.classList.contains('has-error')) {
          // Re-validate just this field lightly
          var values = getFormValues();
          if (id === 'fullName' && trim(values.fullName).length >= 2) setError(id, '');
          if (id === 'phone' && isValidPhone(values.phone)) setError(id, '');
          if (id === 'email' && isValidEmail(values.email)) setError(id, '');
          if (id === 'message' && trim(values.message).length >= 10) setError(id, '');
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearFeedback();

      var values = getFormValues();
      if (!validate(values)) {
        showFeedback('Please fix the highlighted fields and try again.', 'error');
        // Focus the first invalid field
        var firstInvalid = qs('.field-input.has-error', form);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      setSubmitting(true);

      var submitPromise;
      if (FORM_ENDPOINT) {
        submitPromise = submitViaEndpoint(values);
      } else {
        submitPromise = submitViaMailto(values);
      }

      submitPromise
        .then(function () {
          setSubmitting(false);
          showSuccess(values);
        })
        .catch(function () {
          setSubmitting(false);
          // Fallback: if endpoint fails, offer mailto as a backup
          if (FORM_ENDPOINT) {
            showFeedback('Something went wrong while sending your request. You can try again, or email us directly at ' + RECIPIENT_EMAIL + '.', 'error');
          } else {
            showFeedback('We could not open your email client. Please email us directly at ' + RECIPIENT_EMAIL + '.', 'error');
          }
        });
    });
  }

  if (sendAnotherBtn) {
    sendAnotherBtn.addEventListener('click', function () {
      resetForm();
      var first = getField('fullName');
      if (first) first.focus({ preventScroll: false });
      // Scroll form into view a bit if needed
      var wrap = qs('.contact-form-wrap');
      if (wrap) {
        var top = wrap.getBoundingClientRect().top;
        var headerH = getHeaderHeight();
        if (top < headerH + 20 || top > window.innerHeight - 100) {
          scrollToTarget('#contact');
        }
      }
    });
  }

})();
