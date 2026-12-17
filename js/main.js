/**
 * Portfolio — Navigazione accessibile e micro-animazioni progressive
 */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. MENU MOBILE ACCESSIBILE
     ======================================================================== */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');

  if (navToggle && nav) {
    const closeMenu = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Apri menu di navigazione');
      nav.classList.remove('is-open');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      navToggle.setAttribute(
        'aria-label',
        isOpen ? 'Apri menu di navigazione' : 'Chiudi menu di navigazione'
      );
      nav.classList.toggle('is-open', !isOpen);
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });
  }

  /* ========================================================================
     2. HEADER SCROLL STATE & NAVIGAZIONE ATTIVA
     ======================================================================== */
  const header = document.querySelector('[data-header]');
  const navLinks = document.querySelectorAll('.site-nav__link[href^="#"]');

  const updateHeaderOnScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  if ('IntersectionObserver' in window && navLinks.length > 0) {
    const sections = Array.from(navLinks)
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            const isMatch = link.getAttribute('href') === activeId;
            link.classList.toggle('is-active', isMatch);
            if (isMatch) {
              link.setAttribute('aria-current', 'location');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-30% 0px -55% 0px' }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  /* ========================================================================
     3. SCROLL REVEAL PROGRESSIVO (FAIL-SAFE)
     ======================================================================== */
  const revealElements = document.querySelectorAll('[data-reveal]');

  if (revealElements.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal-ready');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const delay = entry.target.dataset.revealDelay;
          if (delay) {
            entry.target.style.setProperty('--reveal-delay', `${delay}ms`);
          }

          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.05 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ========================================================================
     4. LEGGERO PARALLASSE SULLA SCENA ORBITALE (SOLO DESKTOP CON MOUSE)
     ======================================================================== */
  const parallaxScene = document.querySelector('[data-parallax-scene]');
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (parallaxScene && hasFinePointer && !prefersReducedMotion) {
    const layers = parallaxScene.querySelectorAll('[data-parallax]');
    let rafId = null;

    const handleMove = (event) => {
      const rect = parallaxScene.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        layers.forEach((layer) => {
          const strength = Number(layer.dataset.parallax) || 10;
          const x = (relX * strength).toFixed(2);
          const y = (relY * strength).toFixed(2);
          layer.style.translate = `${x}px ${y}px`;
        });
      });
    };

    const handleLeave = () => {
      layers.forEach((layer) => {
        layer.style.transition = 'translate 500ms cubic-bezier(0.22, 1, 0.36, 1)';
        layer.style.translate = '0px 0px';
        window.setTimeout(() => {
          layer.style.transition = '';
        }, 520);
      });
    };

    parallaxScene.addEventListener('pointermove', handleMove);
    parallaxScene.addEventListener('pointerleave', handleLeave);
  }

  /* ========================================================================
     5. TOGGLE ACCESSIBILE SEZIONE "ALTRI PROGETTI"
     ======================================================================== */
  const archiveToggle = document.querySelector('[data-archive-toggle]');
  const archivePanel = document.querySelector('[data-archive-panel]');
  const archiveLabel = document.querySelector('[data-archive-label]');

  if (archiveToggle && archivePanel) {
    let closeTimeoutId = null;

    const openArchive = () => {
      if (closeTimeoutId) {
        clearTimeout(closeTimeoutId);
        closeTimeoutId = null;
      }

      archivePanel.hidden = false;
      archiveToggle.setAttribute('aria-expanded', 'true');
      if (archiveLabel) archiveLabel.textContent = 'Nascondi gli altri progetti';

      // Forza il reflow prima di aggiungere .is-open per attivare la transizione CSS
      void archivePanel.offsetHeight;
      archivePanel.classList.add('is-open');
    };

    const closeArchive = () => {
      archiveToggle.setAttribute('aria-expanded', 'false');
      if (archiveLabel) archiveLabel.textContent = 'Altri progetti';
      archivePanel.classList.remove('is-open');

      if (prefersReducedMotion) {
        archivePanel.hidden = true;
      } else {
        closeTimeoutId = window.setTimeout(() => {
          archivePanel.hidden = true;
        }, 460);
      }
    };

    archiveToggle.addEventListener('click', () => {
      const isExpanded = archiveToggle.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeArchive();
      } else {
        openArchive();
      }
    });
  }
 
  /* ========================================================================
     6. SCROLLYTELLING SEZIONE 4 (WIREFRAME -> MOCKUP -> 6 SCHERMATE)
     ======================================================================== */
  const scrolly = document.querySelector('[data-scrolly]');

  if (scrolly) {
    const desktopQuery = window.matchMedia('(min-width: 960px)');
    const stepButtons = scrolly.querySelectorAll('[data-scrolly-goto]');
    let isActive = false;
    let currentStep = '1';

    const setStep = (step) => {
      if (currentStep === step) return;
      currentStep = step;
      scrolly.dataset.step = step;

      stepButtons.forEach((btn) => {
        if (btn.dataset.scrollyGoto === step) {
          btn.setAttribute('aria-current', 'step');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
    };

    const updateScrollyOnScroll = () => {
      if (!isActive) return;

      const rect = scrolly.getBoundingClientRect();
      const totalScrollable = scrolly.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;

      const progress = Math.min(Math.max(-rect.top / totalScrollable, 0), 1);

      if (progress < 0.34) {
        setStep('1');
      } else if (progress < 0.68) {
        setStep('2');
      } else {
        setStep('3');
      }
    };

    const syncScrollyMode = () => {
      isActive = desktopQuery.matches && !prefersReducedMotion;
      scrolly.classList.toggle('is-scrolly-active', isActive);

      if (isActive) {
        updateScrollyOnScroll();
      } else {
        scrolly.dataset.step = '1';
      }
    };

    // Navigazione diretta cliccando sui pulsanti 01 / 02 / 03 (accessibile da tastiera)
    stepButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isActive) return;

        const targetStep = btn.dataset.scrollyGoto;
        const scrollyTop = scrolly.getBoundingClientRect().top + window.scrollY;
        const totalScrollable = scrolly.offsetHeight - window.innerHeight;
        const targets = { '1': 0.05, '2': 0.5, '3': 0.92 };
        const offset = totalScrollable * (targets[targetStep] ?? 0);

        window.scrollTo({
          top: scrollyTop + offset,
          behavior: 'smooth',
        });
      });
    });

    window.addEventListener('scroll', updateScrollyOnScroll, { passive: true });
    desktopQuery.addEventListener('change', syncScrollyMode);
    syncScrollyMode();
  }
  
  /* ========================================================================
     7. SCROLLYTELLING DUE DIREZIONI (BICOCCAPP -> EVENTIBICOCCA)
     ======================================================================== */
  const directionsScrolly = document.querySelector('[data-directions-scrolly]');

  if (directionsScrolly) {
    const desktopQuery = window.matchMedia('(min-width: 960px)');
    const stepButtons = directionsScrolly.querySelectorAll('[data-directions-goto]');
    let isActive = false;
    let currentStep = '1';

    const setStep = (step) => {
      if (currentStep === step) return;
      currentStep = step;
      directionsScrolly.dataset.step = step;

      stepButtons.forEach((btn) => {
        if (btn.dataset.directionsGoto === step) {
          btn.setAttribute('aria-current', 'step');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
    };

    const updateOnScroll = () => {
      if (!isActive) return;

      const rect = directionsScrolly.getBoundingClientRect();
      const totalScrollable = directionsScrolly.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;

      const progress = Math.min(Math.max(-rect.top / totalScrollable, 0), 1);
      setStep(progress < 0.5 ? '1' : '2');
    };

    const syncMode = () => {
      isActive = desktopQuery.matches && !prefersReducedMotion;
      directionsScrolly.classList.toggle('is-scrolly-active', isActive);

      if (isActive) {
        updateOnScroll();
      } else {
        directionsScrolly.dataset.step = '1';
      }
    };

    stepButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isActive) return;

        const targetStep = btn.dataset.directionsGoto;
        const top = directionsScrolly.getBoundingClientRect().top + window.scrollY;
        const totalScrollable = directionsScrolly.offsetHeight - window.innerHeight;
        const offset = totalScrollable * (targetStep === '1' ? 0.08 : 0.85);

        window.scrollTo({
          top: top + offset,
          behavior: 'smooth',
        });
      });
    });

    window.addEventListener('scroll', updateOnScroll, { passive: true });
    desktopQuery.addEventListener('change', syncMode);
    syncMode();
  }
  
})();