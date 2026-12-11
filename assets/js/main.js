// Portfolio Raphael Ferreira — script unique, aucun gestionnaire inline (compatible CSP stricte)
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.remove('no-js');

  // Année du pied de page
  const y = $('#year');
  if (y) y.textContent = String(new Date().getFullYear());

  // Barre de navigation au défilement
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu mobile
  const burger = $('#burger'), menu = $('#menu');
  const closeMenu = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', menu).forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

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
  $$('.glass').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (!reduce && fine && el.classList.contains('tilt')) {
        const max = el.classList.contains('idcard') ? 10 : 6;
        el.classList.add('is-tilting');
        el.style.transform = `perspective(900px) rotateX(${((0.5 - y) * max).toFixed(2)}deg) rotateY(${((x - 0.5) * max).toFixed(2)}deg) translateY(-3px)`;
      }
    });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-tilting');
      el.style.transform = '';
    });
  });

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
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.checkValidity()) { show('Merci de remplir correctement tous les champs (message de 10 caractères minimum).', false); form.reportValidity(); return; }
    if (form.botcheck.checked) return;                     // pot de miel anti-robots
    if (Date.now() - last < 30000) { show('Merci de patienter quelques secondes avant un nouvel envoi.', false); return; }
    btn.disabled = true;
    show('Envoi en cours…', true);
    try {
      const data = Object.fromEntries(new FormData(form));
      delete data.botcheck;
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
