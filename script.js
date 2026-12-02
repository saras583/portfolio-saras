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
    let walkTarget = null; // 'cta' | 'origin' | null
    let playTimeout = null;
    let walkTimeout = null;

    const states = ['walking', 'sitting', 'playing', 'jumping'];
    function setDogState(state) {
      states.forEach(s => {
        if (s === state) {
          dogWrapper.classList.add(s);
        } else {
          dogWrapper.classList.remove(s);
        }
      });
    }

    function scheduleNextPlay() {
      if (isTransitioning || walkTarget !== null) return;

      const delay = 8000 + Math.random() * 4000;
      playTimeout = setTimeout(() => {
        if (isTransitioning || walkTarget !== null) return;

        setDogState('playing');

        // Let the play animation run for 3 seconds
        setTimeout(() => {
          if (!isTransitioning && walkTarget === null) {
            setDogState(null); // Clear playing state
            scheduleNextPlay(); // Schedule next play
          }
        }, 3000);
      }, delay);
    }
    scheduleNextPlay();

    dogWrapper.addEventListener('click', () => {
      // Guard click interactions while walking or sitting at CTA
      if (isTransitioning || walkTarget !== null) return;
      
      // Prevent clicking while already jumping or playing
      if (dogWrapper.classList.contains('jumping') || dogWrapper.classList.contains('playing')) return;

      setDogState('jumping');
      setTimeout(() => {
        if (!isTransitioning && walkTarget === null) {
          setDogState(null);
        }
      }, 1200);
    });

    function getWalkDeltas() {
      // Temporarily clear translate & transitions to measure original baseline position
      const prevTransform = dogWrapper.style.transform;
      const prevTransition = dogWrapper.style.transition;
      
      dogWrapper.style.transition = 'none';
      dogWrapper.style.transform = 'none';
      
      // Force reflow to get actual un-translated layout bounds
      const dogRect = dogWrapper.getBoundingClientRect();
      
      // Restore previous transform state (without transition to avoid jumpy UI feedback)
      dogWrapper.style.transform = prevTransform;
      dogWrapper.offsetHeight; // force layout
      dogWrapper.style.transition = prevTransition;

      const ctaBtn = document.querySelector('.hero-ctas .btn-ghost');
      if (!ctaBtn) return { x: 0, y: 0 };
      
      const ctaRect = ctaBtn.getBoundingClientRect();
      
      // Calculate delta offsets relative to baseline original position
      const deltaX = (ctaRect.right + 15) - dogRect.left;
      const deltaY = (ctaRect.bottom - dogRect.bottom) - 10;
      
      return { x: deltaX, y: deltaY };
    }

    function adjustTranslation() {
      if (walkTarget === 'cta') {
        const deltas = getWalkDeltas();
        dogWrapper.style.transition = 'none';
        dogWrapper.style.transform = `translate(${deltas.x}px, ${deltas.y}px)`;
      } else if (walkTarget === 'origin') {
        dogWrapper.style.transition = 'none';
        dogWrapper.style.transform = 'translate(0px, 0px)';
      }
    }

    window.addEventListener('resize', adjustTranslation);
    window.addEventListener('scroll', adjustTranslation, { passive: true });

    // Intro walk sequence
    walkTimeout = setTimeout(() => {
      const ctaBtn = document.querySelector('.hero-ctas .btn-ghost');
      if (!ctaBtn) return;

      isTransitioning = true;
      walkTarget = 'cta';
      if (playTimeout) clearTimeout(playTimeout);

      setDogState('walking');
      dogWrapper.classList.add('facing-left');

      const deltas = getWalkDeltas();
      dogWrapper.style.transition = 'transform 4.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      dogWrapper.style.transform  = `translate(${deltas.x}px, ${deltas.y}px)`;

      // Step 2: Arrive at CTA and sit
      setTimeout(() => {
        if (walkTarget !== 'cta') return; // safety check
        
        setDogState('sitting');

        // Step 3: Sit for 5 seconds, then walk back
        setTimeout(() => {
          if (walkTarget !== 'cta') return;

          walkTarget = 'origin';
          setDogState('walking');
          dogWrapper.classList.remove('facing-left'); // Face right

          dogWrapper.style.transition = 'transform 4.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
          dogWrapper.style.transform  = 'translate(0px, 0px)';

          // Step 4: Arrive back at origin
          setTimeout(() => {
            if (walkTarget !== 'origin') return;

            walkTarget = null;
            isTransitioning = false;
            setDogState(null);

            scheduleNextPlay();
          }, 4500);
        }, 5000);
      }, 4500);
    }, 15000);
  }

  /* ══════════════════════════════════════════════════════════════════
     10. LIVE GITHUB ACTIVITY
  ══════════════════════════════════════════════════════════════════ */
  async function initGitHubActivity() {
    const loadingEl   = document.getElementById('github-loading');
    const errorEl     = document.getElementById('github-error');
    const reposEl     = document.getElementById('github-repos');
    const profileEl   = document.getElementById('github-profile-stats');

    if (!loadingEl || !errorEl || !reposEl) return;

    try {
      // Load profile data and the first page of repos together, then page
      // through the remaining public repos so the total star count is accurate.
      const [profileRes, firstReposRes] = await Promise.all([
        fetch('https://api.github.com/users/saras583'),
        fetch('https://api.github.com/users/saras583/repos?sort=pushed&per_page=100&page=1')
      ]);

      if (!profileRes.ok || !firstReposRes.ok) {
        throw new Error('GitHub API request failed');
      }

      const [profile, firstRepos] = await Promise.all([
        profileRes.json(),
        firstReposRes.json()
      ]);
      const repos = Array.isArray(firstRepos) ? [...firstRepos] : [];

      for (let page = 2; Array.isArray(firstRepos) && firstRepos.length === 100; page++) {
        const reposRes = await fetch(`https://api.github.com/users/saras583/repos?sort=pushed&per_page=100&page=${page}`);
        if (!reposRes.ok) throw new Error('Could not load all GitHub repositories');
        const nextRepos = await reposRes.json();
        if (!Array.isArray(nextRepos) || nextRepos.length === 0) break;
        repos.push(...nextRepos);
        if (nextRepos.length < 100) break;
      }

      // ─── Profile Stats ────────────────────────────────────────────
      if (profileEl) {
        document.getElementById('github-avatar').src = profile.avatar_url;
        document.getElementById('github-name').textContent = profile.name || profile.login;
        document.getElementById('github-bio').textContent  = profile.bio || 'Flutter & Supabase Developer';
        document.getElementById('stat-repos-val').textContent     = Number(profile.public_repos || 0).toLocaleString('en-US');
        document.getElementById('stat-followers-val').textContent = Number(profile.followers || 0).toLocaleString('en-US');
        document.getElementById('stat-following-val').textContent = Number(profile.following || 0).toLocaleString('en-US');

        // Calculate total stars across repos
        const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
        document.getElementById('stat-stars-val').textContent = totalStars.toLocaleString('en-US');

        profileEl.classList.remove('hidden');

        // Animate profile stats chips
        gsap.fromTo('.github-stat-chip',
          { opacity: 0, y: 20 },
          {
            opacity: 1, y: 0, duration: 0.5, stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: { trigger: profileEl, start: 'top 88%' }
          }
        );
      }

      // ─── Repo Cards ───────────────────────────────────────────────
      let nonForks    = repos.filter(repo => !repo.fork);
      let targetRepos = nonForks.length > 0 ? nonForks : repos;
      const selectedRepos = targetRepos.slice(0, 4);

      if (selectedRepos.length === 0) throw new Error('No repositories found');

      let html = '';
      selectedRepos.forEach(repo => {
        const description = repo.description || 'No description provided.';
        const dateOptions = { month: 'short', day: 'numeric', year: 'numeric' };
        const pushedDate  = new Date(repo.pushed_at).toLocaleDateString('en-US', dateOptions);
        const lang        = repo.language || 'Markdown';
        const stars       = repo.stargazers_count || 0;

        html += `
          <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="github-card">
            <div class="github-card-header">
              <h3 class="github-card-title">${repo.name}</h3>
              <span class="github-card-arrow">↗</span>
            </div>
            <p class="github-card-desc">${description}</p>
            <div class="github-card-footer">
              <span class="github-card-lang">
                <span class="github-card-lang-dot"></span>
                <span>${lang}</span>
              </span>
              ${stars > 0 ? `<span class="github-card-stars">⭐ ${stars}</span>` : ''}
              <span class="github-card-date">Updated ${pushedDate}</span>
            </div>
          </a>
        `;
      });

      reposEl.innerHTML = html;
      loadingEl.classList.add('hidden');
      reposEl.classList.remove('hidden');

      // Animate cards when scrolled into view
      gsap.fromTo('#github-repos .github-card',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: reposEl,
            start: 'top 88%',
            toggleActions: 'play none none none',
          }
        }
      );

    } catch (error) {
      console.error('Error fetching GitHub data:', error);
      loadingEl.classList.add('hidden');
      errorEl.classList.remove('hidden');
    }
  }

  initGitHubActivity();

  /* ══════════════════════════════════════════════════════════════════
     11. LATEST YOUTUBE VIDEOS & CHANNEL SYNC
  ══════════════════════════════════════════════════════════════════ */
  async function initYouTubeVideos() {
    const loadingEl  = document.getElementById('videos-loading');
    const fallbackEl = document.getElementById('videos-fallback');
    const gridEl     = document.getElementById('videos-grid');

    const modalEl    = document.getElementById('video-modal');
    const backdropEl = document.getElementById('video-modal-backdrop');
    const closeBtn   = document.getElementById('video-modal-close');
    const iframeEl   = document.getElementById('video-modal-iframe');
    const titleEl    = document.getElementById('video-modal-title');
    const externalEl = document.getElementById('video-modal-external');

    if (!loadingEl || !fallbackEl || !gridEl) return;

    const CHANNEL_ID = 'UCAbWkauVHJ2yN6f3YI3KoTg';
    const CACHE_KEY  = 'saras_yt_longform_v3';
    const CACHE_TTL  = 30 * 60 * 1000; // 30 minutes

    function escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text || '';
      return div.innerHTML;
    }

    function extractVideoId(item) {
      if (item.videoId) return item.videoId;
      const guidMatch = String(item.guid || '').match(/yt:video:([a-zA-Z0-9_-]+)/);
      if (guidMatch) return guidMatch[1];
      const urlMatch = String(item.link || item.url || '').match(/(?:v=|\/shorts\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
      return urlMatch ? urlMatch[1] : '';
    }

    function formatUploadDate(dateStr) {
      if (!dateStr) return 'Recent upload';
      if (/ago$/i.test(dateStr.trim())) return dateStr.trim();
      const parsed = new Date(dateStr.replace(' ', 'T') + (dateStr.includes('T') ? '' : 'Z'));
      if (Number.isNaN(parsed.getTime())) return dateStr;
      return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    function openVideoModal(video) {
      if (!modalEl || !iframeEl) {
        window.open(video.url, '_blank', 'noopener,noreferrer');
        return;
      }
      titleEl.textContent = video.title;
      externalEl.href = video.url;
      iframeEl.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.videoId)}?autoplay=1&rel=0`;
      modalEl.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }

    function closeVideoModal() {
      if (!modalEl || !iframeEl) return;
      modalEl.classList.add('hidden');
      iframeEl.src = '';
      document.body.style.overflow = '';
    }

    if (closeBtn) closeBtn.addEventListener('click', closeVideoModal);
    if (backdropEl) backdropEl.addEventListener('click', closeVideoModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalEl && !modalEl.classList.contains('hidden')) {
        closeVideoModal();
      }
    });

    function updateChannelStats(stats) {
      if (!stats) return;
      const subsEl = document.getElementById('yt-stat-subs');
      const vidsEl = document.getElementById('yt-stat-videos');
      const viewsEl = document.getElementById('yt-stat-views');
      if (subsEl && Number.isFinite(stats.subscribers)) subsEl.textContent = stats.subscribers.toLocaleString('en-US');
      if (vidsEl && Number.isFinite(stats.videos)) vidsEl.textContent = stats.videos.toLocaleString('en-US');
      if (viewsEl && Number.isFinite(stats.views)) viewsEl.textContent = stats.views.toLocaleString('en-US');
    }

    function renderVideos(videos) {
      gridEl.innerHTML = '';
      videos.forEach(video => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'video-card';
        card.setAttribute('aria-label', `Play ${video.title}`);
        card.innerHTML = `
          <div class="video-thumb-wrap">
            <img src="${escapeHtml(video.thumbnail)}" alt="${escapeHtml(video.title)}" class="video-thumb" loading="lazy" />
            <span class="video-play-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </span>
            ${video.duration ? `<span class="video-duration">${escapeHtml(video.duration)}</span>` : ''}
          </div>
          <div class="video-card-body">
            <div>
              <span class="video-date">${escapeHtml(formatUploadDate(video.publishedAt))}</span>
              <h3 class="video-title">${escapeHtml(video.title)}</h3>
            </div>
            <span class="video-watch-cue">Play video &rarr;</span>
          </div>
        `;
        card.addEventListener('click', () => openVideoModal(video));
        gridEl.appendChild(card);
      });

      loadingEl.classList.add('hidden');
      fallbackEl.classList.add('hidden');
      gridEl.classList.remove('hidden');

      if (typeof gsap !== 'undefined') {
        gsap.fromTo('#videos-grid .video-card',
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.01,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: gridEl,
              start: 'top 88%',
              toggleActions: 'play none none none',
            }
          }
        );
      }
    }

    async function fetchWithTimeout(url, timeoutMs = 6000) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, { signal: controller.signal });
        return res;
      } finally {
        clearTimeout(timer);
      }
    }

    async function loadLiveFeed() {
      // 1. Optional serverless API endpoint (returns full long-form archive on Vercel/Netlify)
      if (window.location.protocol !== 'file:') {
        try {
          const apiRes = await fetchWithTimeout('/api/youtube', 15000);
          if (apiRes.ok) {
            const data = await apiRes.json();
            if (Array.isArray(data.videos) && data.videos.length > 0) {
              return data;
            }
          }
        } catch (_) {
          // Static host without /api/youtube — continue to archive + RSS merge
        }
      }

      // 2. Static host fallback: combine synced long-form archive + latest non-Short RSS uploads
      let archiveVideos = [];
      try {
        const archiveRes = await fetchWithTimeout('data/videos.json', 5000);
        if (archiveRes.ok) {
          const archiveData = await archiveRes.json();
          if (Array.isArray(archiveData.videos)) {
            archiveVideos = archiveData.videos;
          }
        }
      } catch (_) {
        // Ignore archive fetch errors if unavailable
      }

      let rssVideos = [];
      try {
        const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
        const rssRes = await fetchWithTimeout(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`, 7000);
        if (rssRes.ok) {
          const rssData = await rssRes.json();
          if (rssData.status === 'ok' && Array.isArray(rssData.items)) {
            rssVideos = rssData.items
              .filter(item => !String(item.link || '').includes('/shorts/'))
              .map(item => {
                const videoId = extractVideoId(item);
                return {
                  videoId,
                  title: item.title || 'Untitled Video',
                  publishedAt: item.pubDate || '',
                  thumbnail: item.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
                  url: item.link || `https://www.youtube.com/watch?v=${videoId}`,
                  duration: '',
                };
              })
              .filter(v => v.videoId);
          }
        }
      } catch (_) {
        // If RSS fails, archiveVideos still covers the full long-form catalog
      }

      const seen = new Set();
      const merged = [];
      for (const video of [...rssVideos, ...archiveVideos]) {
        if (!video.videoId || seen.has(video.videoId)) continue;
        seen.add(video.videoId);
        // Preserve duration from archive if the RSS entry lacked it
        const archiveMatch = archiveVideos.find(a => a.videoId === video.videoId);
        merged.push(archiveMatch ? { ...video, duration: video.duration || archiveMatch.duration } : video);
      }

      if (merged.length === 0) throw new Error('No long-form YouTube videos available');
      return { source: 'archive-rss-merged', stats: null, videos: merged };
    }

    try {
      const cachedRaw = localStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && Array.isArray(cached.videos) && cached.videos.length > 0 && (Date.now() - cached.savedAt) < CACHE_TTL) {
          updateChannelStats(cached.stats);
          renderVideos(cached.videos);
          return;
        }
      }
    } catch (_) {
      // Ignore storage read errors
    }

    try {
      const payload = await loadLiveFeed();
      updateChannelStats(payload.stats);
      renderVideos(payload.videos);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ ...payload, savedAt: Date.now() }));
      } catch (_) {
        // Ignore quota/storage errors
      }
    } catch (error) {
      console.error('Error fetching YouTube videos:', error);
      loadingEl.classList.add('hidden');
      fallbackEl.classList.remove('hidden');
    }
  }

  initYouTubeVideos();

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
