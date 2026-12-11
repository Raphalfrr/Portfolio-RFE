// Portfolio Raphael Ferreira — script unique, aucun gestionnaire inline (compatible CSP stricte)
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.remove('no-js');

  // Anti-clickjacking : le site refuse d'être affiché dans un cadre d'un autre site
  if (window.top !== window.self && /(^|\.)(github\.io|rfe\.digital)$/.test(location.hostname)) {
    try { window.top.location.replace(location.href); } catch { document.documentElement.hidden = true; }
  }

  // Année du pied de page
  const y = $('#year');
  if (y) y.textContent = String(new Date().getFullYear());

  // Barre de navigation au défilement
  const nav = $('.nav');
  let scrolled = null, ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const s = window.scrollY > 10;
      if (s !== scrolled) { scrolled = s; nav.classList.toggle('scrolled', s); }   // on ne touche le DOM que si l'état change
      ticking = false;
    });
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu mobile
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);       // bloque le défilement derrière le menu
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    if (open) { const first = $('a', menu); if (first) first.focus({ preventScroll: true }); }
  };
  const closeMenu = () => setMenu(false);
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { closeMenu(); burger.focus(); } });
  document.addEventListener('click', e => { if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) closeMenu(); });
  window.matchMedia('(min-width: 961px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

  // Lien actif selon la section visible
  const links = new Map($$('a', menu).map(a => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.classList.remove('active'));
        const a = links.get(en.target.id);
        if (a) a.classList.add('active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

    // Apparition progressive
    const rev = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rev.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(el => rev.observe(el));
  } else {
    $$('.reveal').forEach(el => el.classList.add('in'));
  }

  // Effets 3D (inclinaison) et reflet « liquid glass » qui suit le pointeur
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  // Le calcul est fait une seule fois par image (requestAnimationFrame) et la position de l'élément est mise en cache.
  $$('.glass').forEach(el => {
    let rect = null, px = 0, py = 0, queued = false;
    const tilt = !reduce && fine && el.classList.contains('tilt');
    const max = el.classList.contains('idcard') ? 10 : 6;
    const apply = () => {
      queued = false;
      if (!rect) return;
      const x = (px - rect.left) / rect.width, y = (py - rect.top) / rect.height;
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (tilt) el.style.transform = `perspective(900px) rotateX(${((0.5 - y) * max).toFixed(2)}deg) rotateY(${((x - 0.5) * max).toFixed(2)}deg) translateY(-3px)`;
    };
    el.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return;
      rect = el.getBoundingClientRect();
      if (tilt) el.classList.add('is-tilting');
    });
    el.addEventListener('pointermove', e => {
      if (!rect) return;
      px = e.clientX; py = e.clientY;
      if (!queued) { queued = true; requestAnimationFrame(apply); }
    });
    el.addEventListener('pointerleave', () => {
      rect = null;
      el.classList.remove('is-tilting');
      el.style.transform = '';
    });
  });
  window.addEventListener('scroll', () => { $$('.is-tilting').forEach(el => el.dispatchEvent(new PointerEvent('pointerleave'))); }, { passive: true });

  // Animations CSS en pause quand elles sortent de l'écran
  if ('IntersectionObserver' in window) {
    const pause = new IntersectionObserver(entries => {
      entries.forEach(en => en.target.classList.toggle('off', !en.isIntersecting));
    }, { rootMargin: '100px' });
    $$('.hero, .strip, .ring-stage, .coin-stage').forEach(el => pause.observe(el));
  }

  // Cube 3D : rotation automatique + glisser pour le faire tourner (souris, doigt, clavier)
  const cube = $('#cube'), cw = $('#cube-wrap');
  if (cube && cw) {
    let rx = -22, ry = -35, vx = 0, vy = reduce ? 0 : 0.18, drag = false, px = 0, py = 0, raf = 0;
    const draw = () => { cube.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`; };
    const loop = () => {
      if (!drag) {
        ry += vy; rx += vx;
        vx *= 0.94;                                   // l'inertie verticale s'amortit
        vy += ((reduce ? 0 : 0.18) - vy) * 0.03;      // retour progressif à la vitesse de croisière
        rx += (-22 - rx) * 0.02;                      // revient doucement à son inclinaison
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    cw.addEventListener('pointerdown', e => {
      drag = true; px = e.clientX; py = e.clientY; cw.classList.add('drag');
      cw.setPointerCapture(e.pointerId);
    });
    cw.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - px, dy = e.clientY - py;
      px = e.clientX; py = e.clientY;
      ry += dx * 0.5; rx = Math.max(-80, Math.min(80, rx - dy * 0.5));
      vy = dx * 0.5; vx = -dy * 0.5;
    });
    const end = () => { drag = false; cw.classList.remove('drag'); };
    cw.addEventListener('pointerup', end);
    cw.addEventListener('pointercancel', end);
    cw.tabIndex = 0;
    cw.addEventListener('keydown', e => {
      const k = { ArrowLeft: [0, -30], ArrowRight: [0, 30], ArrowUp: [20, 0], ArrowDown: [-20, 0] }[e.key];
      if (k) { e.preventDefault(); vx = k[0] / 8; vy = k[1] / 8; }
    });
    // Pause quand le cube n'est pas visible (économie de batterie)
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => {
        cancelAnimationFrame(raf);
        if (en.isIntersecting) raf = requestAnimationFrame(loop);
      }).observe(cw);
    } else raf = requestAnimationFrame(loop);
  }

  // Filtres des projets
  const btns = $$('.filters button');
  btns.forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.f;
    btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('#projects .project').forEach(p => {
      p.hidden = !(f === 'all' || p.dataset.cat.split(' ').includes(f));
    });
  }));

  // Adresse e-mail reconstituée côté client (limite la collecte par les robots)
  const m = $('#mail');
  if (m) {
    const addr = `${m.dataset.u}@${m.dataset.d}`;
    const a = document.createElement('a');
    a.href = `mailto:${addr}`;
    a.textContent = addr;
    m.replaceChildren(a);
  }

  // Formulaire de contact : validation + envoi via Web3Forms
  const form = $('#cform'), out = $('#f-out'), btn = $('#f-btn');
  if (!form) return;
  const show = (txt, ok) => { out.textContent = txt; out.className = 'msg ' + (ok ? 'ok' : 'err'); };
  let last = 0;
  const loadedAt = Date.now();
  const clean = v => String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.checkValidity()) { show('Merci de remplir correctement tous les champs (message de 10 caractères minimum).', false); form.reportValidity(); return; }
    if (form.botcheck.checked) return;                     // pot de miel anti-robots
    if (Date.now() - loadedAt < 3000) { show('Merci de patienter un instant avant d\'envoyer.', false); return; }   // envoi trop rapide : robot
    if ((form.message.value.match(/https?:\/\//gi) || []).length > 2) { show('Votre message contient trop de liens.', false); return; }
    if (Date.now() - last < 30000) { show('Merci de patienter quelques secondes avant un nouvel envoi.', false); return; }
    btn.disabled = true;
    show('Envoi en cours…', true);
    try {
      const data = {};
      for (const [k, v] of new FormData(form)) if (k !== 'botcheck') data[k] = clean(v).slice(0, 3000);
      const r = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
        credentials: 'omit',
        referrerPolicy: 'no-referrer'
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.success) { last = Date.now(); form.reset(); show('Merci, votre message a bien été envoyé. Je vous réponds rapidement.', true); }
      else show("L'envoi a échoué. Vous pouvez m'écrire directement par e-mail.", false);
    } catch {
      show("L'envoi est impossible depuis cet aperçu. Vous pouvez m'écrire directement par e-mail.", false);
    } finally {
      btn.disabled = false;
    }
  });
})();
