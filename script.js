/**
 * Raviteja Tax Consultancy Services - Site Script
 * Handles: header behavior, mobile nav, smooth anchor offset,
 * consultation form validation, and WhatsApp lead handoff.
 */
(function () {
  'use strict';

  // --------------------------------------------------
  // CONFIGURATION
  // WhatsApp number to receive consultation requests (country code + number, no + or spaces).
  // The contact form opens WhatsApp with a pre-filled message.
  // --------------------------------------------------
  var WHATSAPP_NUMBER = '919391308157';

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

  // ---------- Hero background slideshow ----------
  var heroSlides = qsa('.hero-slide');
  var heroDots = qsa('.hero-dot');
  if (heroSlides.length > 1) {
    var heroIndex = 0;
    var reduceMotionHero = window.matchMedia('(prefers-reduced-motion: reduce)');

    function showHeroSlide(next) {
      heroSlides[heroIndex].classList.remove('is-active');
      if (heroDots[heroIndex]) heroDots[heroIndex].classList.remove('is-active');
      heroIndex = next;
      heroSlides[heroIndex].classList.add('is-active');
      if (heroDots[heroIndex]) heroDots[heroIndex].classList.add('is-active');
    }

    function startHeroSlideshow() {
      return window.setInterval(function () {
        var next = (heroIndex + 1) % heroSlides.length;
        showHeroSlide(next);
      }, 2000);
    }

    var heroTimer = startHeroSlideshow();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        window.clearInterval(heroTimer);
        heroTimer = null;
      } else if (!heroTimer) {
        heroTimer = startHeroSlideshow();
      }
    });
  }

  // ---------- Due dates slider ----------
  var dueTrack = qs('#due-track');
  var dueViewport = qs('.due-slider-viewport');
  var dueSlides = qsa('.due-slide');
  var dueDotsWrap = qs('#due-dots');
  if (dueTrack && dueViewport && dueSlides.length > 0 && dueDotsWrap) {
    var dueIndex = 0;
    var dueTimer = null;

    function getDueVisibleCount() {
      var w = window.innerWidth;
      if (w <= 700) return 1;
      if (w <= 1100) return 2;
      return 3;
    }

    function getDueMaxIndex() {
      return Math.max(0, dueSlides.length - getDueVisibleCount());
    }

    function buildDueDots() {
      var max = getDueMaxIndex();
      dueDotsWrap.innerHTML = '';
      for (var i = 0; i <= max; i++) {
        (function (idx) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'due-dot' + (idx === dueIndex ? ' is-active' : '');
          btn.setAttribute('aria-label', 'Show due dates group ' + (idx + 1));
          btn.addEventListener('click', function () {
            dueIndex = idx;
            updateDueSlider();
          });
          dueDotsWrap.appendChild(btn);
        })(i);
      }
    }

    function renderDueDots() {
      var dots = qsa('.due-dot', dueDotsWrap);
      dots.forEach(function (dot, idx) {
        dot.classList.toggle('is-active', idx === dueIndex);
      });
    }

    function updateDueSlider() {
      var max = getDueMaxIndex();
      if (dueIndex > max) dueIndex = 0;
      var slideWidth = dueSlides[0].getBoundingClientRect().width;
      var gap = 20;
      var offset = dueIndex * (slideWidth + gap);
      dueTrack.style.transform = 'translateX(-' + offset + 'px)';
      renderDueDots();
    }

    function nextDueSlide() {
      var max = getDueMaxIndex();
      dueIndex = dueIndex >= max ? 0 : dueIndex + 1;
      updateDueSlider();
    }

    function rebuildDueSlider() {
      var max = getDueMaxIndex();
      if (dueIndex > max) dueIndex = max;
      buildDueDots();
      updateDueSlider();
    }

    buildDueDots();
    updateDueSlider();
    dueTimer = window.setInterval(nextDueSlide, 2000);

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        window.clearInterval(dueTimer);
        dueTimer = null;
      } else if (!dueTimer) {
        dueTimer = window.setInterval(nextDueSlide, 2000);
      }
    });

    var resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(rebuildDueSlider, 120);
    });
  }

  // ---------- Reviews slider ----------
  var reviewSlides = qsa('.review-slide');
  var reviewDots = qsa('.review-dot');
  if (reviewSlides.length > 1) {
    var reviewIndex = 0;
    var reduceMotionReviews = window.matchMedia('(prefers-reduced-motion: reduce)');

    function showReviewSlide(next) {
      reviewSlides[reviewIndex].classList.remove('is-active');
      if (reviewDots[reviewIndex]) reviewDots[reviewIndex].classList.remove('is-active');
      reviewIndex = next;
      reviewSlides[reviewIndex].classList.add('is-active');
      if (reviewDots[reviewIndex]) reviewDots[reviewIndex].classList.add('is-active');
    }

    function startReviewSlider() {
      return window.setInterval(function () {
        var next = (reviewIndex + 1) % reviewSlides.length;
        showReviewSlide(next);
      }, 2000);
    }

    reviewDots.forEach(function (dot, idx) {
      dot.addEventListener('click', function () {
        if (idx === reviewIndex) return;
        showReviewSlide(idx);
      });
    });

    var reviewTimer = startReviewSlider();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        window.clearInterval(reviewTimer);
        reviewTimer = null;
      } else if (!reviewTimer) {
        reviewTimer = startReviewSlider();
      }
    });
  }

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

  function buildWhatsAppMessage(values) {
    var lines = [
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
      'Sent from the Raviteja Tax Consultancy Services website'
    ];
    return lines.join('\n');
  }

  function submitViaWhatsApp(values) {
    var message = buildWhatsAppMessage(values);
    var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
    window.open(url, '_blank', 'noopener');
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

      var submitPromise = submitViaWhatsApp(values);

      submitPromise
        .then(function () {
          setSubmitting(false);
          showSuccess(values);
        })
        .catch(function () {
          setSubmitting(false);
          showFeedback('We could not open WhatsApp. Please message us directly on WhatsApp at +91 93913 08157.', 'error');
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
