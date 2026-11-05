(() => {
  'use strict';
  document.documentElement.classList.add('js-ready');
  const dialog = document.getElementById('site-menu');
  const openers = [...document.querySelectorAll('[data-navigation-open]')];
  let returnFocus = null;
  function closeNavigation() { if (dialog && dialog.open) dialog.close(); }
  if (dialog && typeof dialog.showModal === 'function') {
    openers.forEach(opener => opener.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      returnFocus = opener;
      dialog.showModal();
      document.body.classList.add('nav-open');
      openers.forEach(item => item.setAttribute('aria-expanded', 'true'));
    }));
    dialog.querySelector('[data-navigation-close]').addEventListener('click', closeNavigation);
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const focusable = [...dialog.querySelectorAll('a[href], button:not([disabled])')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('nav-open');
      openers.forEach(item => item.setAttribute('aria-expanded', 'false'));
      if (returnFocus) returnFocus.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', event => {
      if (event.target.closest('a') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) closeNavigation();
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeNavigation();
      }
    });
  }

  const journey = document.querySelector('.journey-nav');
  const toggle = document.querySelector('[data-journey-toggle]');
  const journeyLinks = [...document.querySelectorAll('[data-journey-stage]')];
  const stages = journeyLinks.map(link => document.getElementById(link.dataset.journeyStage)).filter(Boolean);
  const stageLabel = document.querySelector('[data-current-stage]');
  const header = document.querySelector('.header');
  const topLink = document.querySelector('[data-back-top]');
  const progress = document.querySelector('.scroll-progress');
  const sectionLinks = [...document.querySelectorAll('[data-section-link]')];
  const sections = sectionLinks.map(link => document.getElementById(link.dataset.sectionLink)).filter(Boolean);
  const compact = window.matchMedia('(max-width: 800px)');
  function collapseJourney(restoreFocus = false) {
    if (!journey || !toggle) return;
    journey.classList.remove('is-expanded');
    toggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }
  if (journey && toggle) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      journey.classList.toggle('is-expanded', open);
    });
    journeyLinks.forEach(link => link.addEventListener('click', () => collapseJourney()));
    document.addEventListener('click', event => {
      if (!journey.contains(event.target)) collapseJourney();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        event.preventDefault(); collapseJourney(true);
      }
    });
    compact.addEventListener('change', () => collapseJourney());
  }

  let scheduled = false;
  function syncReadingPosition() {
    scheduled = false;
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const journeyVisible = journey && journey.getBoundingClientRect().top <= headerHeight + 2;
    // Include the anchor's breathing space so a stage is active immediately on arrival.
    const readingLine = headerHeight + (journeyVisible ? journey.getBoundingClientRect().height : 0) + 64;
    let currentStage = stages[0];
    stages.forEach(stage => { if (stage.getBoundingClientRect().top <= readingLine) currentStage = stage; });
    journeyLinks.forEach(link => {
      const current = currentStage && link.dataset.journeyStage === currentStage.id;
      if (current) {
        link.setAttribute('aria-current', 'location');
        if (stageLabel) stageLabel.textContent = link.querySelector('strong').textContent;
      } else link.removeAttribute('aria-current');
    });
    let currentSection = null;
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= headerHeight + 100 && rect.bottom > headerHeight + 100) currentSection = section;
    });
    sectionLinks.forEach(link => {
      if (currentSection && link.dataset.sectionLink === currentSection.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (topLink) topLink.classList.toggle('is-visible', window.scrollY > window.innerHeight);
    if (progress) {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${distance > 0 ? Math.min(100, window.scrollY / distance * 100) : 0}%`;
    }
  }
  function scheduleSync() {
    if (!scheduled) { scheduled = true; window.requestAnimationFrame(syncReadingPosition); }
  }
  window.addEventListener('scroll', scheduleSync, { passive: true });
  window.addEventListener('resize', scheduleSync, { passive: true });
  window.addEventListener('hashchange', scheduleSync);
  window.addEventListener('load', scheduleSync);
  syncReadingPosition();
})();
