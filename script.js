/* ===================================================================
   script.js — 3D Portfolio: Three.js Galaxy · GSAP · Magnetic Cursor
   =================================================================== */

// ─── GSAP Plugin Registration ────────────────────────────────────────
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// ─── Footer year ─────────────────────────────────────────────────────
const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ─── Sticky header scroll state ──────────────────────────────────────
const header = document.querySelector('.site-header');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

// ─── Mobile navigation toggle ────────────────────────────────────────
const navToggle  = document.querySelector('#navToggle');
const primaryNav = document.querySelector('#primary-nav');
if (navToggle && primaryNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.classList.toggle('is-active', isOpen);
  });
  primaryNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      primaryNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.classList.remove('is-active');
    });
  });
}

/* ═══════════════════════════════════════════════════════════════════
   THREE.JS IMMERSIVE SPACE
   ═══════════════════════════════════════════════════════════════════ */
(function initThreeSpace() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  // Scene setup
  const scene    = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060b14, 0.05);

  const camera   = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 5.5);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
  renderer.setClearColor(0x000000, 0);

  // ─── 1. The Galaxy Background ────────────────────────────────────────
  const isMobile = window.innerWidth < 768;
  const PARTICLE_COUNT = isMobile ? 1200 : 3000;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors    = new Float32Array(PARTICLE_COUNT * 3);

  const cLime   = new THREE.Color('#d7f760');
  const cCyan   = new THREE.Color('#4af6ff');
  const cOrange = new THREE.Color('#ff8752');
  const cWhite  = new THREE.Color('#c8e0ff');

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    const r     = Math.pow(Math.random(), 0.6) * 15;
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    positions[i3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.35;
    positions[i3 + 2] = r * Math.cos(phi);

    const dist = r / 15;
    let c;
    if (dist < 0.3)      c = cLime.clone().lerp(cCyan, dist / 0.3);
    else if (dist < 0.6) c = cCyan.clone().lerp(cWhite, (dist - 0.3) / 0.3);
    else                 c = cWhite.clone().lerp(cOrange, (dist - 0.6) / 0.4);
    colors[i3]     = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;
  }

  const galaxyGeo = new THREE.BufferGeometry();
  galaxyGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  galaxyGeo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
  const galaxyMat = new THREE.PointsMaterial({
    size: 0.02, vertexColors: true, transparent: true, opacity: 0.8,
    sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const galaxy = new THREE.Points(galaxyGeo, galaxyMat);
  scene.add(galaxy);

  // ─── 2. Central Hero Crystal (The "Quality" Object) ──────────────────────
  const crystalGeo = new THREE.IcosahedronGeometry(1, 0); // Low poly for a diamond look
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x4af6ff,
    metalness: 0.9,
    roughness: 0.1,
    transmission: 0.9,
    thickness: 0.5,
    transparent: true,
    opacity: 0.8,
    emissive: 0x4af6ff,
    emissiveIntensity: 0.2,
  });
  const crystal = new THREE.Mesh(crystalGeo, crystalMat);
  crystal.position.set(2, 0, 0); // Shifted to the right to avoid overlap with hero text
  scene.add(crystal);

  // Add a glow shell around the crystal
  const glowGeo = new THREE.IcosahedronGeometry(1.1, 0);
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x4af6ff,
    wireframe: true,
    transparent: true,
    opacity: 0.15,
  });
  const glow = new THREE.Mesh(glowGeo, glowMat);
  crystal.add(glow);

  // ─── 3. Floating Debris ───────────────────────────────────────────────
  const debris = new THREE.Group();
  const debrisGeoms = [new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.SphereGeometry(0.05, 8, 8)];
  for (let i = 0; i < 40; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: Math.random() > 0.5 ? '#d7f760' : '#4af6ff',
      transparent: true,
      opacity: 0.4
    });
    const mesh = new THREE.Mesh(debrisGeoms[Math.floor(Math.random() * 2)], mat);
    mesh.position.set((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    debris.add(mesh);
  }
  scene.add(debris);

  // ─── Mouse Interaction ──────────────────────────────────────────────
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;

  window.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  // ─── Scroll Journey (GSAP) ───────────────────────────────────────────
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    // Camera movement across sections
    const sections = ['.hero', '#about', '.skills', '#tech-stack', '#experience', '#projects', '.contact'];
    sections.forEach((selector, i) => {
      const targetPos = {
        x: (i % 2 === 0 ? -1 : 1) * (i * 0.5),
        y: -i * 0.2,
        z: 5.5 - (i * 0.2)
      };

      gsap.to(camera.position, {
        x: targetPos.x,
        y: targetPos.y,
        z: targetPos.z,
        scrollTrigger: {
          trigger: selector,
          start: 'top center',
          end: 'bottom center',
          scrub: 1.5,
        }
      });
    });
  }

  // ─── Animate ─────────────────────────────────────────────────────
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    targetX += (mouseX - targetX) * 0.02;
    targetY += (mouseY - targetY) * 0.02;

    // Background galaxy rotation
    galaxy.rotation.y = t * 0.02 + targetX * 0.1;
    galaxy.rotation.x = t * 0.01 + targetY * 0.05;

    // Crystal animation
    crystal.rotation.y = t * 0.3;
    crystal.rotation.z = t * 0.2;
    crystal.position.y = Math.sin(t * 0.5) * 0.2;
    glow.rotation.y = -t * 0.5;

    // Debris drift
    debris.children.forEach((d, i) => {
      d.rotation.x += 0.01;
      d.position.y += Math.sin(t + i) * 0.002;
    });

    // Subtle camera sway based on mouse
    camera.position.x += (targetX * 0.3 - (camera.position.x % 1) * 0.1) * 0.01;
    camera.position.y += (-targetY * 0.3 - (camera.position.y % 1) * 0.1) * 0.01;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }, { passive: true });
})();

/* ═══════════════════════════════════════════════════════════════════
   UI 3D DEPTH PERSPECTIVE
   ═══════════════════════════════════════════════════════════════════ */
(function initUIDepth() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const main = document.querySelector('main');
  const header = document.querySelector('.site-header');
  if (!main || !header) return;

  document.body.style.perspective = '1200px';

  window.addEventListener('mousemove', e => {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;

    // Subtle tilt for the entire content plane
    const rotateY = x * 1.5;
    const rotateX = -y * 1.5;

    gsap.to([main, header], {
      rotateY: rotateY,
      rotateX: rotateX,
      duration: 0.8,
      ease: 'power2.out',
      transformStyle: 'preserve-3d'
    });
  }, { passive: true });
})();

/* ═══════════════════════════════════════════════════════════════════
   MAGNETIC CURSOR
   ═══════════════════════════════════════════════════════════════════ */
(function initMagneticCursor() {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cursorEl = document.getElementById('cursor');
  if (!cursorEl) return;

  const dot  = cursorEl.querySelector('.cursor-dot');
  const ring = cursorEl.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let mouseX = window.innerWidth  / 2;
  let mouseY = window.innerHeight / 2;
  let ringX  = mouseX;
  let ringY  = mouseY;

  // Dot follows mouse instantly
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  }, { passive: true });

  // Ring lerps behind dot
  function lerp(a, b, t) { return a + (b - a) * t; }
  function trackRing() {
    ringX = lerp(ringX, mouseX, 0.11);
    ringY = lerp(ringY, mouseY, 0.11);
    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(trackRing);
  }
  trackRing();

  // Interact state
  const hoverTargets = document.querySelectorAll('a, button, [data-tilt], .tech-pill, .tags span, .photo-socials a');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-hovering'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hovering'));
  });

  document.addEventListener('mousedown', () => ring.classList.add('is-clicking'));
  document.addEventListener('mouseup',   () => ring.classList.remove('is-clicking'));
})();

/* ═══════════════════════════════════════════════════════════════════
   GSAP SCROLL ANIMATIONS
   ═══════════════════════════════════════════════════════════════════ */
(function initScrollAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // ─── Immediately make all .reveal visible so GSAP controls entrances ─
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));

  // ─── GSAP counters ───────────────────────────────────────────────
  document.querySelectorAll('.counter').forEach(el => {
    const target  = parseFloat(el.dataset.target);
    const suffix  = el.dataset.suffix || '';
    const isFloat = String(target).includes('.');
    const obj     = { val: 0 };

    gsap.to(obj, {
      val: target,
      duration: 2,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 82%', once: true },
      onUpdate() {
        el.textContent = (isFloat ? obj.val.toFixed(1) : Math.floor(obj.val)) + suffix;
      },
    });
  });

  // ─── Hero photo parallax on scroll ───────────────────────────────
  gsap.to('.hero-photo-wrap', {
    y: -70,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1.2,
    },
  });

  // ─── Hero panel parallax ────────────────────────────────────────
  gsap.to('.hero-panel', {
    y: -40,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.8,
    },
  });

  // ─── Section headings: 3D flip-in ───────────────────────────────
  gsap.utils.toArray('.section-intro h2, .section-heading h2, .projects-top h2, .contact h2').forEach(el => {
    gsap.fromTo(el,
      { rotateX: 50, opacity: 0, y: 48, transformOrigin: 'bottom center', transformPerspective: 800 },
      {
        rotateX: 0, opacity: 1, y: 0,
        duration: 1.3, ease: 'back.out(1.4)',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      }
    );
  });

  // ─── Eyebrows ────────────────────────────────────────────────────
  gsap.utils.toArray('.eyebrow').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, x: -20 },
      {
        opacity: 1, x: 0, duration: 0.7, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      }
    );
  });

  // ─── Skill cards: staggered Y-axis flip ─────────────────────────
  gsap.fromTo('.skill-card',
    { rotateY: 80, opacity: 0, transformOrigin: 'left center', transformPerspective: 900 },
    {
      rotateY: 0, opacity: 1, duration: 1.0, ease: 'power3.out',
      stagger: { each: 0.1, from: 'start' },
      scrollTrigger: { trigger: '.skill-grid', start: 'top 82%', once: true },
    }
  );

  // ─── Tech pills: cascade pop-in ─────────────────────────────────
  gsap.fromTo('.tech-pill',
    { scale: 0.4, opacity: 0 },
    {
      scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.2)',
      stagger: { each: 0.025, from: 'random' },
      scrollTrigger: { trigger: '.tech-grid', start: 'top 82%', once: true },
    }
  );

  // ─── Project cards: 3D depth entrance ───────────────────────────
  gsap.fromTo('.project-card',
    { rotateY: -22, rotateX: 8, opacity: 0, scale: 0.88,
      transformOrigin: 'left center', transformPerspective: 1000 },
    {
      rotateY: 0, rotateX: 0, opacity: 1, scale: 1,
      duration: 1.2, ease: 'expo.out',
      stagger: 0.18,
      scrollTrigger: { trigger: '.project-grid', start: 'top 82%', once: true },
    }
  );

  // ─── Timeline items: alternate slide-in ──────────────────────────
  gsap.utils.toArray('.timeline-item').forEach((item, i) => {
    gsap.fromTo(item,
      { x: i % 2 === 0 ? -70 : 70, opacity: 0, rotateZ: i % 2 === 0 ? -2 : 2 },
      {
        x: 0, opacity: 1, rotateZ: 0, duration: 0.95, ease: 'power3.out',
        scrollTrigger: { trigger: item, start: 'top 88%', once: true },
      }
    );
  });

  // ─── Stats articles: bounce in ───────────────────────────────────
  gsap.fromTo('.stats-grid article',
    { y: 50, opacity: 0, scale: 0.8 },
    {
      y: 0, opacity: 1, scale: 1, duration: 0.85, ease: 'back.out(2)',
      stagger: 0.14,
      scrollTrigger: { trigger: '.stats-grid', start: 'top 85%', once: true },
    }
  );

  // ─── About body text ────────────────────────────────────────────
  gsap.fromTo('.about-body > p',
    { opacity: 0, y: 28 },
    {
      opacity: 1, y: 0, duration: 0.9, ease: 'power2.out',
      scrollTrigger: { trigger: '.about-body', start: 'top 85%', once: true },
    }
  );

  // ─── Contact orbs scale in ───────────────────────────────────────
  gsap.fromTo('.contact-orb-1',
    { scale: 0, opacity: 0 },
    { scale: 1, opacity: 1, duration: 1.8, ease: 'expo.out',
      scrollTrigger: { trigger: '.contact', start: 'top 80%', once: true } }
  );
  gsap.fromTo('.contact-orb-2',
    { scale: 0, opacity: 0 },
    { scale: 1, opacity: 1, duration: 1.8, delay: 0.25, ease: 'expo.out',
      scrollTrigger: { trigger: '.contact', start: 'top 80%', once: true } }
  );

  // ─── Contact links ───────────────────────────────────────────────
  gsap.fromTo('.contact-links a',
    { opacity: 0, y: 20 },
    {
      opacity: 1, y: 0, duration: 0.6, ease: 'power2.out',
      stagger: 0.1,
      scrollTrigger: { trigger: '.contact-links', start: 'top 85%', once: true },
    }
  );

  // ─── Tech category blocks ────────────────────────────────────────
  gsap.fromTo('.tech-category',
    { opacity: 0, y: 30 },
    {
      opacity: 1, y: 0, duration: 0.6, ease: 'power2.out',
      stagger: 0.07,
      scrollTrigger: { trigger: '.tech-grid', start: 'top 85%', once: true },
    }
  );
})();

/* ═══════════════════════════════════════════════════════════════════
   SCROLL REVEAL — CSS FALLBACK (when GSAP not loaded)
   ═══════════════════════════════════════════════════════════════════ */
(function initScrollReveal() {
  // If GSAP already marked everything visible, skip
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') return;

  const revealEls = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const delay = parseInt(entry.target.dataset.delay || '0', 10);
      setTimeout(() => entry.target.classList.add('visible'), delay);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });

  revealEls.forEach(el => observer.observe(el));
  setTimeout(() => revealEls.forEach(el => el.classList.add('visible')), 4500);
})();

/* ═══════════════════════════════════════════════════════════════════
   ENHANCED 3D CARD TILT WITH MOUSE SPOTLIGHT
   ═══════════════════════════════════════════════════════════════════ */
(function initTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  document.querySelectorAll('[data-tilt]').forEach(card => {
    // Inject spotlight element
    let spotlight = document.createElement('div');
    spotlight.className = 'tilt-spotlight';
    card.appendChild(spotlight);

    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x    = (e.clientX - rect.left) / rect.width  - 0.5;
      const y    = (e.clientY - rect.top)  / rect.height - 0.5;

      // 3D tilt
      card.style.transform = `perspective(900px) rotateX(${-y * 14}deg) rotateY(${x * 14}deg) translateZ(14px)`;

      // Mouse spotlight glow
      const px = ((e.clientX - rect.left) / rect.width)  * 100;
      const py = ((e.clientY - rect.top)  / rect.height) * 100;
      spotlight.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(215,247,96,0.11) 0%, transparent 58%)`;
      spotlight.style.opacity = '1';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform   = '';
      spotlight.style.opacity = '0';
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════════
   HOLOGRAPHIC PHOTO — 3D MOUSE PARALLAX
   ═══════════════════════════════════════════════════════════════════ */
(function initHeroPhotoParallax() {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const photoWrap = document.querySelector('.hero-photo-wrap');
  if (!photoWrap) return;

  const hero = document.querySelector('.hero');
  if (!hero) return;

  hero.addEventListener('mousemove', e => {
    const rect = hero.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const dx   = (e.clientX - cx) / (rect.width  / 2);
    const dy   = (e.clientY - cy) / (rect.height / 2);
    photoWrap.style.transform = `perspective(900px) rotateY(${dx * 10}deg) rotateX(${-dy * 7}deg) translateZ(8px)`;
  });

  hero.addEventListener('mouseleave', () => {
    photoWrap.style.transform = '';
  });
})();

/* ═══════════════════════════════════════════════════════════════════
   H1 HOVER — FLOATING TECH KEYWORD PARTICLES
   ═══════════════════════════════════════════════════════════════════ */
(function initHeroParticles() {
  const heading = document.querySelector('h1');
  if (!heading) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const keywords = ['Playwright', 'TypeScript', 'CI/CD', 'Karate', 'Kafka', 'LLM', 'QA', 'SDET', 'BDD', 'Flutter', 'API', 'DevOps'];
  let interval;

  heading.addEventListener('mouseenter', () => {
    interval = setInterval(() => {
      const span = document.createElement('span');
      span.className    = 'float-particle';
      span.textContent  = keywords[Math.floor(Math.random() * keywords.length)];
      span.style.left   = (Math.random() * 88 + 4) + '%';
      span.style.top    = (Math.random() * 75 + 8) + '%';
      heading.appendChild(span);
      setTimeout(() => span.remove(), 1450);
    }, 180);
  });

  heading.addEventListener('mouseleave', () => clearInterval(interval));
})();

/* ═══════════════════════════════════════════════════════════════════
   TIMELINE PROGRESS LINE
   ═══════════════════════════════════════════════════════════════════ */
(function initTimelineLine() {
  const lineInner = document.getElementById('timelineProgress');
  const timeline  = document.querySelector('.timeline');
  if (!lineInner || !timeline) return;

  function updateLine() {
    const rect     = timeline.getBoundingClientRect();
    const winH     = window.innerHeight;
    const progress = Math.max(0, Math.min(1, (winH - rect.top) / (rect.height + winH * 0.35)));
    lineInner.style.height = (progress * 100) + '%';
  }

  window.addEventListener('scroll', updateLine, { passive: true });
  updateLine();
})();
