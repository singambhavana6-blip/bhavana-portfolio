/* ==========================================================================
   Bhavana — Personal Portfolio JavaScript (Vanilla ES6+)
   No external frameworks or build tools required.
   ========================================================================== */

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'bhavana-portfolio-theme';
  const RECIPIENT_EMAIL = 'singambhavana6@gmail.com';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cached DOM references
  const html = document.documentElement;
  const header = document.getElementById('site-header');
  const themeToggle = document.getElementById('theme-toggle');
  const menuToggle = document.getElementById('menu-toggle');
  const siteNav = document.getElementById('site-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]:not([hidden])'));
  const profileFrame = document.getElementById('profile-frame');
  const profilePhoto = document.getElementById('profile-photo');
  const resumeBtn = document.getElementById('download-resume-btn');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const repoButtons = Array.from(document.querySelectorAll('.project-repo-btn'));
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const backToTopBtn = document.getElementById('back-to-top');
  const currentYearEl = document.getElementById('current-year');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;

  /* ------------------------------------------------------------------------
     Toast Notification Helper
     ------------------------------------------------------------------------ */
  function showToast(message, duration = 3600) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, duration);
  }

  /* ------------------------------------------------------------------------
     Theme Toggle with localStorage Persistence
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    const validTheme = theme === 'light' ? 'light' : 'dark';
    html.setAttribute('data-theme', validTheme);

    // Update browser chrome theme-color metadata
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', validTheme === 'light' ? '#f5f4fc' : '#06060f');
    }

    if (themeToggle) {
      const isLight = validTheme === 'light';
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark theme' : 'Switch to light theme'
      );
    }
  }

  function initTheme() {
    let initialTheme = 'dark';
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        initialTheme = saved;
      }
    } catch (error) {
      // Ignore storage access errors
    }

    applyTheme(initialTheme);

    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const current = html.getAttribute('data-theme');
        const next = current === 'light' ? 'dark' : 'light';
        applyTheme(next);
        try {
          localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch (error) {
          // Ignore storage write errors
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Responsive Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  function setMobileMenuState(isOpen) {
    if (!menuToggle || !siteNav) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    siteNav.classList.toggle('is-open', isOpen);
  }

  function initMobileMenu() {
    if (!menuToggle || !siteNav) return;

    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuState(!isExpanded);
    });

    // Close menu when clicking any navigation link
    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenuState(false));
    });

    // Close menu when clicking outside
    document.addEventListener('click', (event) => {
      if (!siteNav.classList.contains('is-open')) return;
      if (!siteNav.contains(event.target) && !menuToggle.contains(event.target)) {
        setMobileMenuState(false);
      }
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        setMobileMenuState(false);
        menuToggle.focus();
      }
    });

    // Reset mobile menu state on desktop resize
    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) {
        setMobileMenuState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Sticky Header Scroll Effect & Back-to-Top Button
     ------------------------------------------------------------------------ */
  function handleScrollUI() {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', scrollY > 24);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollY > 420);
    }
  }

  function initScrollUI() {
    handleScrollUI();
    window.addEventListener('scroll', handleScrollUI, { passive: true });

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Active Navigation Highlighting (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initActiveNavObserver() {
    if (!('IntersectionObserver' in window) || sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${activeId}`;
            link.classList.toggle('active', matches);
            if (matches) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      {
        rootMargin: '-38% 0px -52% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* ------------------------------------------------------------------------
     Scroll-Triggered Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initRevealAnimations() {
    const revealElements = Array.from(document.querySelectorAll('.reveal'));
    if (revealElements.length === 0) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Profile Photo Initials Fallback ("B")
     ------------------------------------------------------------------------ */
  function initProfileFallback() {
    if (!profileFrame || !profilePhoto) return;

    const showFallback = () => profileFrame.classList.add('is-fallback');
    const hideFallback = () => profileFrame.classList.remove('is-fallback');

    profilePhoto.addEventListener('error', showFallback);
    profilePhoto.addEventListener('load', () => {
      if (profilePhoto.naturalWidth > 0) {
        hideFallback();
      } else {
        showFallback();
      }
    });

    // Handle images that finished loading (or failing) before JS attached listeners
    if (profilePhoto.complete) {
      if (profilePhoto.naturalWidth === 0) {
        showFallback();
      } else {
        hideFallback();
      }
    }
  }

  /* ------------------------------------------------------------------------
     Resume Download Guard (Checks if assets/resume.pdf exists on HTTP/S)
     ------------------------------------------------------------------------ */
  function initResumeDownload() {
    if (!resumeBtn) return;

    resumeBtn.addEventListener('click', async (event) => {
      // On file:// protocol, let the browser handle the link natively
      if (!window.location.protocol.startsWith('http')) return;

      event.preventDefault();
      const resumeUrl = resumeBtn.getAttribute('href');

      try {
        const response = await fetch(resumeUrl, { method: 'HEAD' });
        if (!response.ok) {
          showToast('Resume PDF is not uploaded yet. Add assets/resume.pdf to enable download.');
          return;
        }

        // Trigger download once file availability is confirmed
        const tempLink = document.createElement('a');
        tempLink.href = resumeUrl;
        tempLink.download = resumeBtn.getAttribute('download') || 'Bhavana-Resume.pdf';
        document.body.appendChild(tempLink);
        tempLink.click();
        tempLink.remove();
        showToast('Downloading Bhavana’s resume...');
      } catch (error) {
        showToast('Could not verify assets/resume.pdf. Please check that the file is uploaded.');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Project GitHub Placeholder Buttons
     ------------------------------------------------------------------------ */
  function initProjectRepoButtons() {
    repoButtons.forEach((button) => {
      const repoUrl = (button.getAttribute('data-repo-url') || '').trim();
      const badge = button.querySelector('.repo-badge');

      // If a real repository URL has been configured, update button label & badge
      if (repoUrl) {
        if (badge) badge.remove();
        button.setAttribute('aria-label', `Open ${button.dataset.projectName} repository on GitHub`);
      }

      button.addEventListener('click', () => {
        const currentUrl = (button.getAttribute('data-repo-url') || '').trim();
        if (currentUrl) {
          window.open(currentUrl, '_blank', 'noopener,noreferrer');
          return;
        }

        const projectName = button.dataset.projectName || 'This project';
        showToast(`${projectName} repository link is coming soon.`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Copy Email Button
     ------------------------------------------------------------------------ */
  function initCopyEmail() {
    if (!copyEmailBtn) return;

    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-copy') || RECIPIENT_EMAIL;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          // Fallback for non-HTTPS contexts
          const tempInput = document.createElement('textarea');
          tempInput.value = email;
          tempInput.setAttribute('readonly', '');
          tempInput.style.position = 'fixed';
          tempInput.style.opacity = '0';
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          tempInput.remove();
        }
        showToast('Email address copied to clipboard.');
      } catch (error) {
        showToast(`Email: ${email}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Contact Form Validation & Prefilled mailto: Launcher
     ------------------------------------------------------------------------ */
  function setFieldError(input, errorEl, message) {
    if (!input || !errorEl) return;
    errorEl.textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validateField(input, errorEl) {
    const value = input.value.trim();
    const fieldName = input.name;

    if (!value) {
      const labels = {
        name: 'Please enter your name.',
        email: 'Please enter your email address.',
        subject: 'Please enter a subject.',
        message: 'Please write a short message.',
      };
      setFieldError(input, errorEl, labels[fieldName] || 'This field is required.');
      return false;
    }

    if (fieldName === 'name' && value.length < 2) {
      setFieldError(input, errorEl, 'Name should be at least 2 characters long.');
      return false;
    }

    if (fieldName === 'email') {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailPattern.test(value)) {
        setFieldError(input, errorEl, 'Please enter a valid email address.');
        return false;
      }
    }

    if (fieldName === 'message' && value.length < 10) {
      setFieldError(input, errorEl, 'Message should be at least 10 characters long.');
      return false;
    }

    setFieldError(input, errorEl, '');
    return true;
  }

  function initContactForm() {
    if (!contactForm) return;

    const fields = [
      {
        input: document.getElementById('visitor-name'),
        error: document.getElementById('name-error'),
      },
      {
        input: document.getElementById('visitor-email'),
        error: document.getElementById('email-error'),
      },
      {
        input: document.getElementById('visitor-subject'),
        error: document.getElementById('subject-error'),
      },
      {
        input: document.getElementById('visitor-message'),
        error: document.getElementById('message-error'),
      },
    ];

    // Live validation cleanup as the visitor edits each field
    fields.forEach(({ input, error }) => {
      if (!input) return;
      input.addEventListener('blur', () => validateField(input, error));
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') {
          validateField(input, error);
        }
      });
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      let firstInvalid = null;
      let isFormValid = true;

      fields.forEach(({ input, error }) => {
        const valid = validateField(input, error);
        if (!valid) {
          isFormValid = false;
          if (!firstInvalid) firstInvalid = input;
        }
      });

      if (!isFormValid) {
        if (formStatus) {
          formStatus.textContent = '';
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = fields[0].input.value.trim();
      const email = fields[1].input.value.trim();
      const subject = fields[2].input.value.trim();
      const message = fields[3].input.value.trim();

      const emailBody = [
        `Hello Bhavana,`,
        ``,
        message,
        ``,
        `---`,
        `From: ${name}`,
        `Reply-to: ${email}`,
      ].join('\n');

      const mailtoUrl =
        `mailto:${RECIPIENT_EMAIL}` +
        `?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(emailBody)}`;

      if (formStatus) {
        formStatus.classList.add('is-info');
        formStatus.textContent =
          `Opening your default email app with your message prefilled for ${RECIPIENT_EMAIL}. Please click Send there to complete your email.`;
      }

      showToast('Opening your email application with prefilled details...');

      // Open default email client via temporary anchor
      const mailLink = document.createElement('a');
      mailLink.href = mailtoUrl;
      mailLink.style.display = 'none';
      document.body.appendChild(mailLink);
      mailLink.click();
      mailLink.remove();
    });
  }

  /* ------------------------------------------------------------------------
     Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  function initCopyrightYear() {
    if (currentYearEl) {
      currentYearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ------------------------------------------------------------------------
     Initialize Application
     ------------------------------------------------------------------------ */
  initTheme();
  initMobileMenu();
  initScrollUI();
  initActiveNavObserver();
  initRevealAnimations();
  initProfileFallback();
  initResumeDownload();
  initProjectRepoButtons();
  initCopyEmail();
  initContactForm();
  initCopyrightYear();
})();
