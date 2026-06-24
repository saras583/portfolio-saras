/**
 * Saras S Kumar — Portfolio Scripts
 * GSAP: ScrollTrigger · Page Transitions · Hero Animations · Accordion Cards
 */

/* ─── Wait for GSAP to load ─────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

  // Register GSAP plugins
  gsap.registerPlugin(ScrollTrigger);

  /* ══════════════════════════════════════════════════════════════════
     1. PAGE LOAD — HERO ENTRANCE ANIMATION
     Full staggered sequence: eyebrow → name first → name last →
     sub-text → description → CTA → social links slide from right
  ══════════════════════════════════════════════════════════════════ */
  function initHeroAnimation() {
    const tl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.7 } });

    // Set all hero elements invisible before animation
    gsap.set([
      '#hero-eyebrow',
      '#hero-ruled-line',
      '#hero-name-first',
      '#hero-name-last',
      '#hero-sub',
      '#hero-desc',
      '#hero-ctas',
      '#hero-img',
    ], { opacity: 0, y: 40 });

    gsap.set('.social-pill', { opacity: 0, x: 30 });

    // Sequence
    tl
      .to('#hero-eyebrow', { opacity: 1, y: 0, duration: 0.5 })
      .to('#hero-ruled-line', { opacity: 1, y: 0, duration: 0.5 }, '-=0.2')

      // Split name: first (outline) then last (bold) — 150ms stagger
      .to('#hero-name-first', { opacity: 1, y: 0, duration: 0.7 }, '-=0.1')
      .to('#hero-name-last',  { opacity: 1, y: 0, duration: 0.7 }, '-=0.55')

      // Sub-text, description, CTAs
      .to('#hero-sub',  { opacity: 1, y: 0, duration: 0.6 }, '-=0.3')
      .to('#hero-desc', { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
      .to('#hero-ctas', { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')

      // Profile image: fade in + scale from 0.95→1
      .fromTo('#hero-img',
        { opacity: 0, y: 20, scale: 0.95 },
        { opacity: 1, y: 0,  scale: 1, duration: 0.8, ease: 'power2.out' },
        '-=0.6'
      )

      // Social pills slide in from right
      .to('.social-pill', {
        opacity: 1,
        x: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
      }, '-=0.5');
  }

  initHeroAnimation();

  /* ══════════════════════════════════════════════════════════════════
     2. PAGE TRANSITION — White screen wipe
     When a nav link or anchor link is clicked:
       scaleX 0→1 (origin: left) → hold 100ms → new content appears
       → overlay scaleX 1→0 (origin: right)
  ══════════════════════════════════════════════════════════════════ */
  const overlay = document.getElementById('page-overlay');

  function playTransitionOut(callback) {
    const tl = gsap.timeline({
      onComplete: () => {
        if (callback) callback();
        playTransitionIn();
      }
    });

    tl
      .set(overlay, { transformOrigin: 'left center', scaleX: 0, pointerEvents: 'all' })
      .to(overlay, { scaleX: 1, duration: 0.5, ease: 'power2.inOut' })
      .to({}, { duration: 0.1 }); // 100ms hold
  }

  function playTransitionIn() {
    gsap.set(overlay, { transformOrigin: 'right center' });
    gsap.to(overlay, {
      scaleX: 0,
      duration: 0.5,
      ease: 'power2.inOut',
      onComplete: () => {
        gsap.set(overlay, { pointerEvents: 'none' });
      }
    });
  }

  // Intercept all internal nav links
  document.querySelectorAll('.nav-link-trigger').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel')) return;

      e.preventDefault();
      const targetEl = document.querySelector(href);
      if (!targetEl) return;

      // Close mobile menu if open
      const navLinks = document.getElementById('nav-links');
      const menuToggle = document.getElementById('mobile-menu-toggle');
      if (navLinks.classList.contains('active')) {
        menuToggle.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.style.overflow = '';
      }

      playTransitionOut(() => {
        targetEl.scrollIntoView({ behavior: 'instant' });
      });
    });
  });

  /* ══════════════════════════════════════════════════════════════════
     3. SCROLL TRIGGER — Per-section entrance animations
     For each .gsap-section:
       • Watermark fades in (0 → 0.07 opacity)
       • Section label slides up from y:20 → 0
       • Divider animates width 0 → 100% (scaleX 0 → 1)
       • Heading slides up
       • List items stagger in 80ms apart
  ══════════════════════════════════════════════════════════════════ */
  function initScrollAnimations() {
    document.querySelectorAll('.gsap-section').forEach(section => {

      // Watermark text
      const watermark = section.querySelector('.section-watermark');
      if (watermark) {
        gsap.fromTo(watermark,
          { opacity: 0 },
          {
            opacity: 0.07,
            duration: 1,
            ease: 'power1.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              end: 'bottom 20%',
              toggleActions: 'play none none reverse',
            }
          }
        );
      }

      // Section label slides up
      const label = section.querySelector('.gsap-label');
      if (label) {
        gsap.fromTo(label,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: label,
              start: 'top 88%',
              toggleActions: 'play none none none',
            }
          }
        );
      }

      // Horizontal divider: scaleX 0 → 1
      const divider = section.querySelector('.gsap-divider');
      if (divider) {
        gsap.fromTo(divider,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.8,
            ease: 'power1.out',
            scrollTrigger: {
              trigger: divider,
              start: 'top 90%',
              toggleActions: 'play none none none',
            }
          }
        );
      }

      // Section heading
      const heading = section.querySelector('.gsap-heading');
      if (heading) {
        gsap.fromTo(heading,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: heading,
              start: 'top 88%',
              toggleActions: 'play none none none',
            }
          }
        );
      }

      // List items stagger
      const listItems = section.querySelectorAll('.gsap-list-item');
      if (listItems.length) {
        gsap.fromTo(listItems,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power2.out',
            stagger: 0.08,
            scrollTrigger: {
              trigger: listItems[0],
              start: 'top 88%',
              toggleActions: 'play none none none',
            }
          }
        );
      }

      // Block elements (images, grids tagged .gsap-list)
      const listBlocks = section.querySelectorAll('.gsap-list');
      if (listBlocks.length) {
        gsap.fromTo(listBlocks,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power2.out',
            stagger: 0.1,
            scrollTrigger: {
              trigger: listBlocks[0],
              start: 'top 88%',
              toggleActions: 'play none none none',
            }
          }
        );
      }

    });
  }

  initScrollAnimations();

  /* ══════════════════════════════════════════════════════════════════
     4. SERVICE ACCORDION — GSAP height expand/collapse
     Click row → expand with dark card bg, stagger inner content.
     Only one open at a time.
  ══════════════════════════════════════════════════════════════════ */
  const serviceRows = document.querySelectorAll('.service-row');
  let activeRow = null;
  let activeTimeline = null;

  function closeRow(row) {
    if (!row) return;
    const body = row.querySelector('.service-body');
    const inner = row.querySelector('.service-body-inner');
    const mockups = row.querySelectorAll('.service-mockup-item');

    const tl = gsap.timeline();
    tl
      .to(mockups, { opacity: 0, rotate: -3, y: 10, duration: 0.2, stagger: 0.04, ease: 'power2.in' })
      .to(inner,   { opacity: 0, duration: 0.2, ease: 'power2.in' }, '<')
      .to(body,    { height: 0, duration: 0.4, ease: 'power2.inOut' }, '-=0.1')
      .call(() => {
        row.classList.remove('is-open');
        const header = row.querySelector('.service-row-header');
        if (header) header.setAttribute('aria-expanded', 'false');
      });
  }

  function openRow(row) {
    const body = row.querySelector('.service-body');
    const inner = row.querySelector('.service-body-inner');
    const mockups = row.querySelectorAll('.service-mockup-item');

    // Measure natural height
    gsap.set(body, { height: 'auto' });
    const fullHeight = body.offsetHeight;
    gsap.set(body, { height: 0 });

    row.classList.add('is-open');
    const header = row.querySelector('.service-row-header');
    if (header) header.setAttribute('aria-expanded', 'true');

    // Reset inner
    gsap.set(inner, { opacity: 0 });
    gsap.set(mockups, { opacity: 0, rotate: -3, y: 10 });

    const tl = gsap.timeline();
    tl
      .to(body,  { height: fullHeight, duration: 0.5, ease: 'power2.inOut' })
      .to(inner, { opacity: 1, duration: 0.3, ease: 'power1.out' }, '-=0.15')
      .to(mockups, {
        opacity: 1,
        rotate: 0,
        y: 0,
        duration: 0.45,
        stagger: 0.07,
        ease: 'back.out(1.2)',
      }, '-=0.1');
  }

  serviceRows.forEach(row => {
    const header = row.querySelector('.service-row-header');

    const toggle = () => {
      if (row === activeRow) {
        // Close the already-open row
        closeRow(row);
        activeRow = null;
      } else {
        // Close any open row first
        if (activeRow) closeRow(activeRow);
        openRow(row);
        activeRow = row;
      }
    };

    if (header) {
      header.addEventListener('click', toggle);
      header.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    }
  });

  /* ══════════════════════════════════════════════════════════════════
     5. MOBILE NAV TOGGLE
  ══════════════════════════════════════════════════════════════════ */
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const navLinks   = document.getElementById('nav-links');
  const navLinkEls = document.querySelectorAll('.nav-links a');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      navLinks.classList.toggle('active');
      document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });

    navLinkEls.forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  /* ══════════════════════════════════════════════════════════════════
     6. JARVIS THEME TOGGLE
  ══════════════════════════════════════════════════════════════════ */
  const jarvisToggle = document.getElementById('jarvis-toggle');
  const jarvisText   = document.querySelector('.jarvis-toggle-text');

  if (jarvisToggle) {
    jarvisToggle.addEventListener('click', () => {
      document.body.classList.toggle('jarvis-theme');
      jarvisText.textContent = document.body.classList.contains('jarvis-theme')
        ? 'DEACTIVATE SARAS'
        : 'INITIATE SARAS';
    });
  }

  /* ══════════════════════════════════════════════════════════════════
     7. MOUSE GLOW (JARVIS)
  ══════════════════════════════════════════════════════════════════ */
  const mouseGlow = document.querySelector('.mouse-glow');
  if (mouseGlow) {
    document.addEventListener('mousemove', (e) => {
      if (document.body.classList.contains('jarvis-theme')) {
        mouseGlow.style.left = `${e.clientX}px`;
        mouseGlow.style.top  = `${e.clientY}px`;
      }
    });
  }

  /* ══════════════════════════════════════════════════════════════════
     8. DOG MICRO-INTERACTION
  ══════════════════════════════════════════════════════════════════ */
  const dogWrapper = document.getElementById('dog-wrapper');
  if (dogWrapper) {
    let isTransitioning = false;
    let playTimeout = null;

    function scheduleNextPlay() {
      const delay = 8000 + Math.random() * 4000;
      playTimeout = setTimeout(() => {
        if (!isTransitioning) {
          dogWrapper.classList.add('playing');
          setTimeout(() => {
            dogWrapper.classList.remove('playing');
            scheduleNextPlay();
          }, 3000);
        } else {
          scheduleNextPlay();
        }
      }, delay);
    }
    scheduleNextPlay();

    dogWrapper.addEventListener('click', () => {
      if (['walking','sitting','playing','jumping'].some(c => dogWrapper.classList.contains(c)) || isTransitioning) return;
      dogWrapper.classList.add('jumping');
      setTimeout(() => dogWrapper.classList.remove('jumping'), 1200);
    });

    setTimeout(() => {
      const ctaBtn = document.querySelector('.hero-ctas .btn-ghost');
      if (!ctaBtn) return;

      isTransitioning = true;
      if (playTimeout) clearTimeout(playTimeout);
      dogWrapper.classList.remove('playing', 'jumping');
      dogWrapper.classList.add('facing-left');

      const dogRect = dogWrapper.getBoundingClientRect();
      const ctaRect  = ctaBtn.getBoundingClientRect();
      const deltaX = (ctaRect.right + 15) - dogRect.left;
      const deltaY = (ctaRect.bottom - dogRect.bottom) - 10;

      dogWrapper.classList.add('walking');
      dogWrapper.style.transition = 'transform 4.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      dogWrapper.style.transform  = `translate(${deltaX}px, ${deltaY}px)`;

      setTimeout(() => {
        dogWrapper.classList.remove('walking');
        dogWrapper.classList.add('sitting');

        setTimeout(() => {
          dogWrapper.classList.remove('sitting', 'facing-left');
          dogWrapper.classList.add('walking');
          dogWrapper.style.transition = 'transform 4.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
          dogWrapper.style.transform  = 'translate(0, 0)';

          setTimeout(() => {
            dogWrapper.classList.remove('walking');
            dogWrapper.style.transition = '';
            dogWrapper.style.transform  = '';
            isTransitioning = false;
            scheduleNextPlay();
          }, 4500);
        }, 5000);
      }, 4500);
    }, 15000);
  }

  /* ══════════════════════════════════════════════════════════════════
     9. NAV SCROLL — add shadow when scrolled
  ══════════════════════════════════════════════════════════════════ */
  const siteNav = document.getElementById('site-nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      siteNav.style.boxShadow = '0 2px 20px rgba(0,0,0,0.08)';
    } else {
      siteNav.style.boxShadow = 'none';
    }
  }, { passive: true });

});
