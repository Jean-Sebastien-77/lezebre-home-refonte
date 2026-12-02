/* leZèbre · home (refonte 2026-11). Aucune dépendance. */
(() => {
  'use strict';
  window.__lz = true;

  const d = document;
  const root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const desktop = matchMedia('(min-width: 1024px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Année ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Thème ---------- */
  const themeBtn = $('[data-theme-toggle]');
  const themeMeta = $('meta[name="theme-color"]');
  const syncTheme = () => {
    const dark = root.getAttribute('data-theme') === 'dark';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(dark));
      themeBtn.setAttribute('aria-label', dark ? 'Passer au thème clair' : 'Passer au thème sombre');
    }
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#010727' : '#F7F6F2');
  };
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('lz-theme', next); } catch (e) { /* stockage indisponible */ }
      syncTheme();
    });
  }
  syncTheme();

  /* ---------- Titres découpés mot à mot ---------- */
  const split = (el) => {
    el.setAttribute('aria-label', el.textContent.replace(/[ \n\t]+/g, ' ').trim());
    const frag = d.createDocumentFragment();
    let i = 0;
    Array.from(el.childNodes).forEach((node) => {
      if (node.nodeType === 3) {
        node.textContent.split(/([ \n\t]+)/).forEach((part) => {
          if (!part) return;
          if (/^[ \n\t]+$/.test(part)) { frag.append(' '); return; }
          const w = d.createElement('span');
          const wi = d.createElement('span');
          w.className = 'w';
          wi.className = 'wi';
          wi.style.setProperty('--wi', i++);
          wi.textContent = part;
          w.setAttribute('aria-hidden', 'true');
          w.append(wi);
          frag.append(w);
        });
      } else if (node.nodeType === 1 && node.tagName === 'BR') {
        frag.append(node);
      } else if (node.nodeType === 1) {
        node.classList.add('pop');
        node.style.setProperty('--wi', i++);
        node.setAttribute('aria-hidden', 'true');
        frag.append(node);
      }
    });
    el.textContent = '';
    el.append(frag);
  };
  $$('[data-split]').forEach(split);

  /* ---------- Apparitions ---------- */
  const startReveals = () => {
    const targets = $$('[data-reveal], [data-split]');
    if (!('IntersectionObserver' in window)) { targets.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((el) => io.observe(el));
  };

  /* ---------- Compteurs ---------- */
  const counters = $$('[data-count]');
  const formatCount = (value, decimals) => value.toLocaleString('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const runCounter = (el) => {
    const end = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (reduce.matches) { el.textContent = formatCount(end, decimals); return; }
    const t0 = performance.now();
    const dur = 1500;
    const tick = (now) => {
      const t = clamp((now - t0) / dur);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = formatCount(end * eased, decimals);
      if (t < 1) requestAnimationFrame(tick); else el.textContent = formatCount(end, decimals);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        cio.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  }

  /* ---------- En-tête : masquage au défilement, méga-menus ---------- */
  const header = $('[data-header]');
  const megaButtons = $$('[data-mega]');
  let openMega = null;
  let megaTimer = 0;

  const closeMega = (focusBack) => {
    if (!openMega) return;
    const { btn, panel } = openMega;
    btn.setAttribute('aria-expanded', 'false');
    panel.classList.remove('is-open');
    const done = panel;
    setTimeout(() => { if (!done.classList.contains('is-open')) done.hidden = true; }, 260);
    if (focusBack) btn.focus();
    openMega = null;
  };
  const showMega = (btn) => {
    const panel = d.getElementById(btn.dataset.mega);
    if (!panel || (openMega && openMega.btn === btn)) return;
    closeMega(false);
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => requestAnimationFrame(() => { if (openMega && openMega.btn === btn) panel.classList.add('is-open'); }));
    openMega = { btn, panel };
  };
  megaButtons.forEach((btn) => {
    btn.addEventListener('click', () => { if (openMega && openMega.btn === btn) closeMega(false); else showMega(btn); });
    btn.addEventListener('pointerenter', () => { if (!fine.matches) return; clearTimeout(megaTimer); megaTimer = setTimeout(() => showMega(btn), 90); });
  });
  if (header) {
    header.addEventListener('pointerleave', () => { if (!fine.matches) return; clearTimeout(megaTimer); megaTimer = setTimeout(() => closeMega(false), 220); });
    header.addEventListener('pointerenter', () => clearTimeout(megaTimer));
    header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
    header.addEventListener('focusout', (e) => { if (openMega && !header.contains(e.relatedTarget)) closeMega(false); });
  }
  d.addEventListener('pointerdown', (e) => {
    if (header && !header.contains(e.target)) { clearTimeout(megaTimer); if (openMega) closeMega(false); }
  });

  /* ---------- Menu mobile ---------- */
  const burger = $('[data-burger]');
  const mmenu = $('#menu-mobile');
  const setMenu = (open) => {
    if (!burger || !mmenu) return;
    burger.setAttribute('aria-expanded', String(open));
    $('.sr-only', burger).textContent = open ? 'Fermer le menu' : 'Ouvrir le menu';
    root.classList.toggle('menu-open', open);
    $$('main, .footer, .chat').forEach((el) => { el.inert = open; });
    if (open) {
      mmenu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => { if (burger.getAttribute('aria-expanded') === 'true') mmenu.classList.add('is-open'); }));
      if (header) header.classList.remove('is-hidden');
    } else {
      mmenu.classList.remove('is-open');
      setTimeout(() => { if (!mmenu.classList.contains('is-open')) mmenu.hidden = true; }, 320);
    }
  };
  if (burger) burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  if (mmenu) mmenu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  desktop.addEventListener('change', (e) => { if (e.matches) setMenu(false); else closeMega(false); });
  d.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    clearTimeout(megaTimer);
    if (openMega) closeMega(true);
    if (burger && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
  });

  /* ---------- Défilement : progression, parallaxes, galerie épinglée ---------- */
  const scrubs = $$('[data-scrub]');
  const chat = $('.chat');
  const footer = $('.footer');
  const hs = $('[data-hscroll]');
  const hsTrack = hs && $('.adv__track', hs);
  const hsView = hs && $('.adv__viewport', hs);
  const hsBar = hs && $('.adv__bar i', hs);
  const hsCount = hs && $('[data-hcount]', hs);
  const hsTotal = hsTrack ? hsTrack.children.length : 0;
  const hsPin = hs && $('.adv__pin', hs);
  const hsHead = hs && $('.adv__head', hs);
  // Épinglée à toutes les largeurs dès qu'on défile à la souris ou au pavé ; au doigt, on garde le carrousel.
  const pinQuery = matchMedia('(min-height: 540px) and (hover: hover) and (pointer: fine)');
  let pinned = false;
  let pinDist = 0;
  let pinScroll = 0;
  let lastY = window.scrollY;
  let ticking = false;

  const setGallery = (p) => {
    if (hsBar) hsBar.style.transform = `scaleX(${Math.max(1 / hsTotal, p).toFixed(4)})`;
    if (hsCount) hsCount.textContent = String(Math.min(hsTotal, Math.floor(p * (hsTotal - 0.001)) + 1)).padStart(2, '0');
  };

  const measureGallery = () => {
    if (!hs) return;
    const want = pinQuery.matches && !reduce.matches;
    hs.classList.toggle('is-pinned', want);
    hsTrack.style.transform = '';
    hs.style.height = '';
    pinned = false;
    if (want) {
      const pad = parseFloat(getComputedStyle(hsView).paddingLeft) || 0;
      pinDist = Math.max(0, Math.round(hsTrack.scrollWidth + pad * 2 - hsView.clientWidth));
      // Le titre et les cartes doivent tenir dans l'écran, sinon on revient au carrousel.
      const pinStyle = getComputedStyle(hsPin);
      const headStyle = getComputedStyle(hsHead);
      const needed = parseFloat(pinStyle.paddingTop) + hsHead.offsetHeight + parseFloat(headStyle.marginBottom) + hsTrack.offsetHeight;
      const fits = needed <= hsPin.clientHeight - 12;
      pinScroll = Math.round(pinDist * 0.75);
      if (pinDist > 40 && fits) {
        hs.style.height = `calc(100vh + ${pinScroll}px + var(--r))`;
        pinned = true;
      } else {
        hs.classList.remove('is-pinned');
      }
    }
  };

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = Math.max(1, root.scrollHeight - vh);
    root.style.setProperty('--scroll', clamp(y / max).toFixed(4));

    if (header) {
      header.classList.toggle('is-scrolled', y > 12);
      const menuOpen = root.classList.contains('menu-open') || !!openMega || header.contains(d.activeElement);
      if (!menuOpen) {
        if (y > lastY + 6 && y > 320) header.classList.add('is-hidden');
        else if (y < lastY - 6 || y <= 320) header.classList.remove('is-hidden');
      }
    }
    lastY = y;

    scrubs.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) return;
      el.style.setProperty('--p', clamp((vh - r.top) / (vh + r.height)).toFixed(4));
    });

    let inGallery = false;
    if (pinned) {
      const r = hs.getBoundingClientRect();
      // Galerie figée à l'écran : la bulle de chat se retire pour ne couvrir aucun texte de carte.
      inGallery = r.top < vh * 0.4 && r.bottom > vh * 0.9;
      const p = clamp(-r.top / pinScroll);
      hsTrack.style.transform = `translate3d(${(-p * pinDist).toFixed(1)}px,0,0)`;
      setGallery(p);
    }

    if (chat) {
      const nearFooter = footer ? footer.getBoundingClientRect().top < vh - 40 : false;
      chat.classList.toggle('is-on', y > vh * 0.7 && !nearFooter && !inGallery && !root.classList.contains('menu-open'));
    }
  };
  const requestUpdate = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', requestUpdate, { passive: true });

  if (hsView) {
    hsView.addEventListener('scroll', () => {
      if (pinned) return;
      const max = hsView.scrollWidth - hsView.clientWidth;
      setGallery(max > 0 ? clamp(hsView.scrollLeft / max) : 0);
    }, { passive: true });
  }

  let resizeTimer = 0;
  const onResize = () => { measureGallery(); update(); };
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(onResize, 120); });
  pinQuery.addEventListener('change', onResize);
  reduce.addEventListener('change', onResize);
  window.addEventListener('load', onResize);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(onResize);
  onResize();

  /* ---------- Bandeau de logos ---------- */
  $$('[data-logo]').forEach((img) => {
    const fit = () => {
      if (!img.naturalWidth) return;
      const ratio = img.naturalWidth / img.naturalHeight;
      img.style.setProperty('--h', `${(Math.min(3.1, Math.max(1.45, Math.sqrt(8.4 / ratio)))).toFixed(3)}rem`);
    };
    if (img.complete) fit(); else img.addEventListener('load', fit, { once: true });
  });
  $$('[data-marquee]').forEach((box) => {
    if (reduce.matches) return;
    const track = $('.marquee__track', box);
    Array.from(track.children).forEach((li) => {
      const clone = li.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      const img = $('img', clone);
      if (img) { img.alt = ''; img.loading = 'eager'; img.addEventListener('load', () => { const r = img.naturalWidth / img.naturalHeight; img.style.setProperty('--h', `${Math.min(3.1, Math.max(1.45, Math.sqrt(8.4 / r))).toFixed(3)}rem`); }, { once: true }); if (img.complete && img.naturalWidth) { const r = img.naturalWidth / img.naturalHeight; img.style.setProperty('--h', `${Math.min(3.1, Math.max(1.45, Math.sqrt(8.4 / r))).toFixed(3)}rem`); } }
      track.append(clone);
    });
    box.classList.add('is-live');
  });

  /* ---------- Vidéos : chargées à l'approche, en pause hors écran ---------- */
  const isWebKitOnly = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|OPR|Android/.test(navigator.userAgent);
  const saveData = navigator.connection && navigator.connection.saveData;
  // Vidéos des offres : à la souris, la scène s'anime au survol de la carte (le zèbre entre) et revient au début
  // quand on la quitte ; au doigt, elles rejoignent les vidéos qui jouent dès qu'elles sont à l'écran.
  $$('video[data-hover]').forEach((v) => {
    if (!fine.matches) { v.setAttribute('data-autoplay', ''); return; }
    const card = v.closest('a') || v;
    const fetchIt = () => { if (!v.src) { v.preload = 'auto'; v.src = v.dataset.src; v.load(); } };
    const play = () => {
      if (reduce.matches) return;
      fetchIt();
      const playing = v.play();
      if (playing && playing.catch) playing.catch(() => {});
    };
    const stop = () => { v.pause(); if (v.readyState > 0) v.currentTime = 0; };
    card.addEventListener('pointerenter', play);
    card.addEventListener('focus', play);
    card.addEventListener('pointerleave', stop);
    card.addEventListener('blur', stop);
    // téléchargée à l'approche de la section, pour que le survol réponde tout de suite
    if (!reduce.matches && !saveData && 'IntersectionObserver' in window) {
      const near = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { fetchIt(); near.disconnect(); } }, { rootMargin: '400px 0px' });
      near.observe(v);
    }
  });
  const videos = $$('video[data-autoplay]');
  if (!reduce.matches && !saveData && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const v = entry.target;
        if (entry.isIntersecting && !reduce.matches) {
          if (!v.src) {
            v.src = v.dataset.src || (isWebKitOnly && v.dataset.mov ? v.dataset.mov : v.dataset.webm);
            v.load();
          }
          const playing = v.play();
          if (playing && playing.catch) playing.catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { rootMargin: '200px 0px' });
    videos.forEach((v) => vio.observe(v));
    reduce.addEventListener('change', () => { if (reduce.matches) videos.forEach((v) => v.pause()); });
  }

  /* ---------- FAQ : ouverture animée ---------- */
  $$('.qa').forEach((qa) => {
    const summary = $('summary', qa);
    const body = $('.qa__body', qa);
    summary.addEventListener('click', (e) => {
      if (reduce.matches || !body.animate) return;
      e.preventDefault();
      if (qa.dataset.busy) return;
      qa.dataset.busy = '1';
      const opts = { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' };
      if (qa.open) {
        const h = body.offsetHeight;
        qa.classList.add('is-closing');
        body.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }], opts).onfinish = () => {
          qa.open = false;
          qa.classList.remove('is-closing');
          delete qa.dataset.busy;
        };
      } else {
        qa.open = true;
        const h = body.offsetHeight;
        body.animate([{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }], opts).onfinish = () => { delete qa.dataset.busy; };
      }
    });
  });

  /* ---------- Dépôt de contrat (maquette : rien n'est envoyé) ---------- */
  $$('[data-drop]').forEach((drop) => {
    const input = $('input[type="file"]', drop);
    const main = $('[data-drop-main]', drop);
    const sub = $('[data-drop-sub]', drop);
    const okTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    main.setAttribute('aria-live', 'polite');
    const take = (file) => {
      if (!file) return;
      if (!okTypes.includes(file.type)) {
        drop.classList.remove('has-file');
        main.textContent = 'Format non pris en charge';
        sub.textContent = 'Choisissez un PDF, un JPG ou un PNG';
        return;
      }
      drop.classList.add('has-file');
      main.textContent = file.name;
      sub.textContent = 'Fichier prêt. Cliquez pour en choisir un autre';
    };
    input.addEventListener('change', () => take(input.files[0]));
    ['dragenter', 'dragover'].forEach((type) => drop.addEventListener(type, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((type) => drop.addEventListener(type, (e) => { e.preventDefault(); if (type === 'drop' || !drop.contains(e.relatedTarget)) drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', (e) => {
      const file = e.dataTransfer && e.dataTransfer.files[0];
      if (file && okTypes.includes(file.type)) {
        try { const dt = new DataTransfer(); dt.items.add(file); input.files = dt.files; } catch (err) { /* navigateur sans DataTransfer constructible */ }
      }
      take(file);
    });
  });

  /* ---------- Boutons : la robe de zèbre part du point d'entrée du curseur et se referme vers le point de sortie ---------- */
  $$('.btn').forEach((el) => {
    const aim = (e) => {
      const r = el.getBoundingClientRect();
      // point ramené dans le bouton : un curseur parti loin ne doit pas vider le fond au prochain focus clavier
      el.style.setProperty('--x', `${Math.min(r.width, Math.max(0, e.clientX - r.left)).toFixed(0)}px`);
      el.style.setProperty('--y', `${Math.min(r.height, Math.max(0, e.clientY - r.top)).toFixed(0)}px`);
    };
    el.addEventListener('pointerenter', aim);
    el.addEventListener('pointerleave', aim);
  });

  /* ---------- Boutons aimantés (souris seulement) ---------- */
  $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      if (!fine.matches || reduce.matches) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18;
      const y = (e.clientY - r.top - r.height / 2) * 0.3;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  /* ---------- Départ ---------- */
  const start = () => { root.classList.add('is-ready'); startReveals(); update(); };
  if (reduce.matches) start(); else setTimeout(start, 780);
})();
