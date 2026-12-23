/* =====================================================
   Dad's Corner - JavaScript
   ===================================================== */

(function () {
  'use strict';

  /* ---- Mobile Nav Toggle ---- */
  const toggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (toggle && navLinks) {
    toggle.addEventListener('click', function () {
      const expanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', String(!expanded));
      navLinks.classList.toggle('open', !expanded);
    });

    // Close nav when a link is clicked (mobile)
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        toggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('open');
      });
    });

    // Close nav when clicking outside
    document.addEventListener('click', function (e) {
      if (!toggle.contains(e.target) && !navLinks.contains(e.target)) {
        toggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('open');
      }
    });
  }

  /* ---- Contact Form ---- */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const btn = form.querySelector('.form-submit');
      const success = document.getElementById('form-success');
      const originalText = btn.textContent;

      // Client-side validation: highlight empty required fields
      let valid = true;
      form.querySelectorAll('[required]').forEach(function (field) {
        if (!field.value.trim()) {
          field.style.borderColor = '#e53e3e';
          valid = false;
        } else {
          field.style.borderColor = '';
        }
      });

      if (!valid) return;

      // Validate email format
      const emailField = form.querySelector('[type="email"]');
      if (emailField && emailField.value.trim()) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(emailField.value.trim())) {
          emailField.style.borderColor = '#e53e3e';
          return;
        }
      }

      btn.textContent = 'Sending…';
      btn.disabled = true;

      const previousError = document.getElementById('form-error');
      if (previousError) previousError.remove();

      function showSuccess() {
        form.reset();
        btn.textContent = originalText;
        btn.disabled = false;
        if (success) {
          success.style.display = 'block';
          setTimeout(function () { success.style.display = 'none'; }, 6000);
        }
      }

      function showError(msg) {
        btn.textContent = originalText;
        btn.disabled = false;
        var err = document.getElementById('form-error');
        if (!err) {
          err = document.createElement('p');
          err.id = 'form-error';
          err.setAttribute('role', 'alert');
          err.style.cssText = 'color:#e53e3e;margin-top:.75rem;font-size:.9rem;';
          form.appendChild(err);
        }
        err.textContent = msg || 'Something went wrong. Please try again.';
      }

      fetch(form.getAttribute('action'), {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form)
      })
        .then(function (res) {
          if (res.ok) {
            showSuccess();
          } else {
            return res.json().catch(function () { return {}; }).then(function (data) {
              showError(data.error);
            });
          }
        })
        .catch(function () {
          showError('Could not reach the server. Please check your connection and try again.');
        });
    });
  }

  /* ---- Smooth scroll for anchor links ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.getElementById(this.getAttribute('href').slice(1));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---- Fade-in on scroll ---- */
  if ('IntersectionObserver' in window) {
    const style = document.createElement('style');
    style.textContent = '.fade-in{opacity:0;transform:translateY(20px);transition:opacity .5s ease,transform .5s ease}.fade-in.visible{opacity:1;transform:none}';
    document.head.appendChild(style);

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.card, .post-card').forEach(function (el) {
      el.classList.add('fade-in');
      observer.observe(el);
    });
  }
}());
