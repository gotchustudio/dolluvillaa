/* ==========================================================================
   DOLLU VILLA — holiday home website
   1 Helpers  2 Smooth scroll  3 Nav & menu  4 Entrance  5 Scroll motion
   6 Stay tabs  7 Lightbox  8 Reservation form (demo)  9 Misc
   ========================================================================== */
(function () {
  'use strict';

  /* 1. HELPERS -------------------------------------------------------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var lenis = null;
  var veil = $('.veil');

  document.documentElement.classList.remove('no-js');
  $('#yr').textContent = new Date().getFullYear();

  function scrollToTarget(target) {
    if (!target) return;
    var offset = target.id === 'home' ? 0 : -60;
    if (lenis) lenis.scrollTo(target, { offset: offset, duration: 1.6 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  /* 2. SMOOTH SCROLL -------------------------------------------------- */
  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    if (typeof window.Lenis !== 'undefined' && !reduce) {
      lenis = new Lenis({ duration: 1.25, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var target = $(id);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    scrollToTarget(target);
    history.replaceState(null, '', id);
  });

  /* 3. NAV & MOBILE MENU ---------------------------------------------- */
  var nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
  function onScrollNav() {
    var y = window.scrollY || window.pageYOffset;
    nav.classList.toggle('is-solid', y > window.innerHeight * 0.55 && !menu.classList.contains('is-open'));
    $('#toTop').classList.toggle('is-on', y > window.innerHeight * 1.2);
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  function openMenu() {
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    nav.classList.add('menu-open'); nav.classList.remove('is-solid');
    document.body.classList.add('is-locked');
    if (lenis) lenis.stop();
    var first = $('.menu__links a', menu); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 500);
  }
  function closeMenu() {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    nav.classList.remove('menu-open');
    document.body.classList.remove('is-locked');
    if (lenis) lenis.start();
    onScrollNav();
  }
  burger.addEventListener('click', function () { menu.classList.contains('is-open') ? closeMenu() : openMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100) closeMenu(); });

  // Active link highlighting
  var links = $$('.nav__links a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['home', 'stay', 'experiences', 'dining', 'gallery', 'about', 'contact'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* 4. ENTRANCE ------------------------------------------------------- */
  var heroVideo = $('.hero__video'), heroImg = $('.hero__img');
  function ready(el) { el && el.classList.add('is-ready'); }
  if (heroImg) {
    if (heroImg.complete && heroImg.naturalWidth) ready(heroImg); else heroImg.addEventListener('load', function () { ready(heroImg); });
  }
  if (heroVideo) {
    heroVideo.addEventListener('loadeddata', function () {
      ready(heroVideo);
      // Lightweight on phones / reduced motion: keep the poster only.
      if (!reduce && window.innerWidth > 700) { var p = heroVideo.play(); if (p && p.catch) p.catch(function () {}); }
    });
  }

  function hideVeil() { if (veil) { veil.style.display = 'none'; } }

  function splitWords(el) {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = '1';
    var walk = function (node, out) {
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { out.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'split-word';
            var i = document.createElement('span'); i.textContent = part; w.appendChild(i); out.appendChild(w);
          });
        } else if (n.nodeType === 1) {
          var c = n.cloneNode(false); walk(n, c); out.appendChild(c);
        }
      });
    };
    var frag = document.createElement('div'); walk(el, frag);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    el.innerHTML = ''; while (frag.firstChild) el.appendChild(frag.firstChild);
    $$('.split-word', el).forEach(function (w) { w.setAttribute('aria-hidden', 'true'); });
  }

  if (!hasGSAP || reduce) {
    hideVeil();
    if (reduce && heroVideo) heroVideo.removeAttribute('autoplay');
  } else {
    // Failsafe: never trap the visitor behind the veil
    setTimeout(hideVeil, 5000);
    gsap.set('.hero__title .line > span', { yPercent: 115 });
    gsap.set(['.hero__eyebrow', '.hero__lede', '.hero__actions', '.hero__foot'], { autoAlpha: 0, y: 24 });
    gsap.set('.nav', { yPercent: -100 });
    gsap.set('.hero__media', { scale: 1.14 });

    var intro = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.2 });
    intro
      .from('.veil__mark span', { yPercent: 110, opacity: 0, duration: 1.1, stagger: 0.15 })
      .to('.veil', { yPercent: -100, duration: 1.3, ease: 'power4.inOut', delay: 0.5, onComplete: hideVeil })
      .to('.hero__media', { scale: 1, duration: 2.6, ease: 'power2.out' }, '-=0.9')
      .to('.hero__title .line > span', { yPercent: 0, duration: 1.4, stagger: 0.12 }, '-=1.6')
      .to('.hero__eyebrow', { autoAlpha: 1, y: 0, duration: 1 }, '-=1.2')
      .to('.hero__lede', { autoAlpha: 1, y: 0, duration: 1 }, '-=0.9')
      .to('.hero__actions', { autoAlpha: 1, y: 0, duration: 1 }, '-=0.8')
      .to('.nav', { yPercent: 0, duration: 1.1 }, '-=1.1')
      .to('.hero__foot', { autoAlpha: 1, y: 0, duration: 1 }, '-=0.8');
  }

  /* 5. SCROLL MOTION -------------------------------------------------- */
  if (hasGSAP && !reduce) {
    // Headline word reveals
    $$('[data-split]').forEach(function (h) {
      splitWords(h);
      gsap.from($$('.split-word > span', h), {
        yPercent: 110, duration: 1.2, ease: 'power3.out', stagger: 0.06,
        scrollTrigger: { trigger: h, start: 'top 88%', once: true }
      });
    });

    // Generic fade-ups
    $$('[data-reveal]').forEach(function (el) {
      gsap.from(el, { y: 36, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    // Cinematic image reveals
    $$('.reveal-img').forEach(function (f) {
      gsap.fromTo(f, { clipPath: 'inset(14% 8% 14% 8%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power3.inOut',
        scrollTrigger: { trigger: f, start: 'top 88%', once: true }
      });
    });

    // Gallery tiles
    gsap.from('.g', { y: 60, autoAlpha: 0, duration: 1.2, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: '.masonry', start: 'top 80%', once: true } });

    // Footer wordmark rising
    gsap.fromTo('.footer__word', { yPercent: 40, opacity: 0.2 }, { yPercent: 12, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    var mm = gsap.matchMedia();

    // Parallax (desktop / tablet only — lighter experience on phones)
    mm.add('(min-width: 861px)', function () {
      $$('[data-parallax]').forEach(function (el) {
        var s = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        var trigger = el.closest('section') || el.parentElement;
        gsap.fromTo(el, { yPercent: -s * 30 }, { yPercent: s * 30, ease: 'none', scrollTrigger: { trigger: trigger, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      gsap.to('.hero__content', { yPercent: -10, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    });

    // Pinned architecture sequence (cross-fade layers + words)
    var layers = $$('.atmos__layer'), words = $$('.atmos__w');
    var setWord = function (i) { words.forEach(function (w, k) { w.classList.toggle('is-on', k === i); }); };
    ScrollTrigger.create({
      trigger: '.atmos', start: 'top top', end: function () { return '+=' + window.innerHeight * (window.innerWidth < 861 ? 2 : 2.6); },
      pin: '.atmos__pin', scrub: true, anticipatePin: 1,
      onUpdate: function (self) {
        var p = self.progress, i = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
        setWord(i);
        layers[0].style.opacity = 1;
        layers[1].style.opacity = Math.min(1, Math.max(0, (p - 0.26) / 0.16));
        layers[2].style.opacity = Math.min(1, Math.max(0, (p - 0.59) / 0.16));
        layers.forEach(function (l, k) { l.style.transform = 'scale(' + (1.12 - Math.min(1, Math.max(0, p - k * 0.3)) * 0.1) + ')'; });
      }
    });

    // Magnetic buttons (pointer devices only)
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      $$('[data-magnetic]').forEach(function (b) {
        var xTo = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3' }), yTo = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3' });
        b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.22); yTo((e.clientY - r.top - r.height / 2) * 0.3); });
        b.addEventListener('mouseleave', function () { xTo(0); yTo(0); });
      });
    }

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  } else {
    // Reduced motion / no GSAP: show first atmosphere layer only, keep content static
    $$('[data-split]').forEach(function (h) { h.style.opacity = 1; });
  }

  /* 6. STAY TABS ------------------------------------------------------ */
  var rooms = [
    { name: 'Overview', desc: 'Dollu Villa is a holiday home on Monastery Road, Dakshinkali. Contact Dollu Villa to confirm stay details.', img: 'room-1', det: 'room-detail-1', art: 'art--room' },
    { name: 'Availability', desc: 'Availability has not been confirmed. Contact Dollu Villa to ask about dates.', img: 'villa-1', det: 'villa-detail-1', art: 'art--jungle' },
    { name: 'Rates', desc: 'Rates have not been confirmed. Contact Dollu Villa for current information.', img: 'family-room-1', det: 'family-detail-1', art: 'art--sun' },
    { name: 'Stay details', desc: 'Facilities and other stay details have not been confirmed. Contact Dollu Villa directly.', img: 'suite-1', det: 'suite-detail-1', art: 'art--stone' }
  ];
  var tabs = $$('.stay__tab'), stage = $('#panel-0');
  var elImg = $('#stayImg'), elImg2 = $('#stayImg2'), elArt = $('#stayArt');

  function setRoom(i, focus) {
    var r = rooms[i];
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.classList.toggle('is-active', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    });
    stage.setAttribute('aria-labelledby', 'tab-' + i);
    if (focus) tabs[i].focus();
    var swap = function () {
      $('#stayName').textContent = r.name;
      $('#stayDesc').textContent = r.desc;
      $('#stayNum').textContent = '0' + (i + 1) + ' / 04';
      $('#stayTag').textContent = r.name;
      elArt.className = 'art stay__art ' + r.art;
      [[elImg, r.img], [elImg2, r.det]].forEach(function (p) {
        p[0].style.display = ''; p[0].dataset.d = ''; p[0].src = 'assets/images/' + p[1] + '.webp'; p[0].alt = 'Illustrative image — not a Dollu Villa photograph';
      });
      $('#stayReserve').dataset.room = r.name;
      $('#stayReserve').parentNode.parentNode.parentNode.querySelector('.stay__main').dataset.caption = 'Illustrative image — not Dollu Villa';
    };
    if (hasGSAP && !reduce) {
      gsap.timeline({ defaults: { duration: 0.45, ease: 'power2.inOut' } })
        .to('.stay__info > *', { autoAlpha: 0, y: 10, stagger: 0.02 }, 0)
        .to('.stay__images', { autoAlpha: 0 }, 0)
        .add(swap)
        .to('.stay__images', { autoAlpha: 1 })
        .to('.stay__info > *', { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.7 }, '<');
    } else swap();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setRoom(i); });
    t.addEventListener('keydown', function (e) {
      var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); setRoom((i + k + tabs.length) % tabs.length, true); }
    });
  });
  $('#stayReserve').addEventListener('click', function () {
    var sel = $('#room'), name = this.dataset.room;
    if (name) { $$('option', sel).forEach(function (o) { if (o.textContent.indexOf(name) === 0) sel.value = o.textContent; }); }
  });

  /* 7. LIGHTBOX ------------------------------------------------------- */
  var lb = $('#lb'), lbImg = $('#lbImg'), lbArt = $('#lbArt'), lbCap = $('#lbCap');
  var items = [], cur = 0, lastFocus = null;
  function refreshItems() { items = $$('[data-lightbox]'); }
  function show(i, dir) {
    cur = (i + items.length) % items.length;
    var el = items[cur], img = $('img', el), art = $('.art', el);
    var apply = function () {
      lbArt.className = 'lb__art art' + (art ? ' ' + art.className.split(' ').filter(function (c) { return c.indexOf('art--') === 0; }).join(' ') : '');
      if (img && img.complete && img.naturalWidth) { lbImg.hidden = false; lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; }
      else { lbImg.hidden = true; lbImg.removeAttribute('src'); lbImg.alt = ''; }
      lbCap.textContent = el.dataset.caption || '';
    };
    if (hasGSAP && !reduce && dir) {
      gsap.timeline().to('.lb__stage', { autoAlpha: 0, x: -40 * dir, duration: 0.3, ease: 'power2.in' })
        .add(apply).set('.lb__stage', { x: 40 * dir }).to('.lb__stage', { autoAlpha: 1, x: 0, duration: 0.6, ease: 'power3.out' });
    } else apply();
  }
  function openLb(i) {
    refreshItems(); lastFocus = document.activeElement;
    show(i, 0);
    lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked'); if (lenis) lenis.stop();
    setTimeout(function () { $('#lbClose').focus(); }, 60);
  }
  function closeLb() {
    if (!lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked'); if (lenis) lenis.start();
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  refreshItems();
  items.forEach(function (el) {
    el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button');
    el.setAttribute('aria-label', 'Open image: ' + (el.dataset.caption || 'gallery image'));
    el.addEventListener('click', function () { refreshItems(); openLb(items.indexOf(el)); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); refreshItems(); openLb(items.indexOf(el)); } });
  });
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', function () { show(cur - 1, -1); });
  $('#lbNext').addEventListener('click', function () { show(cur + 1, 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb__stage')) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') show(cur - 1, -1);
    else if (e.key === 'ArrowRight') show(cur + 1, 1);
    else if (e.key === 'Tab') {
      var f = [$('#lbClose'), $('#lbPrev'), $('#lbNext')], idx = f.indexOf(document.activeElement);
      e.preventDefault(); f[(idx + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  var tx = 0;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); }, { passive: true });

  /* 8. RESERVATION FORM (DEMO) --------------------------------------- */
  var form = $('#resForm'), cin = $('#checkin'), cout = $('#checkout'), status = $('#formStatus');
  var iso = function (d) { var z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
  var today = new Date(); today.setHours(0, 0, 0, 0);
  cin.min = iso(today);
  cout.min = iso(new Date(today.getTime() + 864e5));
  cin.addEventListener('change', function () {
    if (!cin.value) return;
    var next = new Date(new Date(cin.value + 'T00:00:00').getTime() + 864e5);
    cout.min = iso(next);
    if (cout.value && cout.value < cout.min) cout.value = '';
  });

  var guests = 2, gVal = $('#gVal'), gIn = $('#guests');
  function setGuests(n) {
    guests = Math.max(1, Math.min(12, n));
    gVal.textContent = guests + (guests === 1 ? ' guest' : ' guests'); gIn.value = guests;
  }
  $('#gMinus').addEventListener('click', function () { setGuests(guests - 1); });
  $('#gPlus').addEventListener('click', function () { setGuests(guests + 1); });

  function setErr(input, msg) {
    var id = 'e-' + input.id, p = document.getElementById(id), f = input.closest('.field');
    p.textContent = msg || ''; f.classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  var validators = {
    checkin: function () { if (!cin.value) return 'Please choose a check-in date.'; if (cin.value < iso(today)) return 'Check-in cannot be in the past.'; return ''; },
    checkout: function () { if (!cout.value) return 'Please choose a check-out date.'; if (cin.value && cout.value <= cin.value) return 'Check-out must be after check-in.'; return ''; },
    name: function () { var v = $('#name').value.trim(); return v.length < 2 ? 'Please enter the guest name.' : ''; },
    phone: function () { var v = $('#phone').value.trim(); return !/^\+?[0-9 ()\-]{7,20}$/.test(v) ? 'Enter a valid phone number (7–20 digits).' : ''; },
    email: function () { var v = $('#email').value.trim(); return !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 'Enter a valid email address.' : ''; }
  };
  Object.keys(validators).forEach(function (k) {
    var el = document.getElementById(k);
    el.addEventListener('blur', function () { if (el.value || el.dataset.touched) setErr(el, validators[k]()); el.dataset.touched = 1; });
    el.addEventListener('input', function () { if (el.closest('.field').classList.contains('has-error')) setErr(el, validators[k]()); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(validators).forEach(function (k) {
      var el = document.getElementById(k), ok = setErr(el, validators[k]());
      if (!ok && !firstBad) firstBad = el;
    });
    status.className = 'form__status';
    if (firstBad) {
      status.classList.add('is-err');
      status.textContent = 'Please correct the highlighted fields and try again.';
      firstBad.focus();
      return;
    }
    var nights = Math.round((new Date(cout.value) - new Date(cin.value)) / 864e5);
    status.classList.add('is-ok');
    status.innerHTML = '<strong>Demo only — nothing was sent.</strong> Thank you, ' + escapeHtml($('#name').value.trim()) +
      '. Your inquiry for ' + nights + (nights === 1 ? ' night' : ' nights') + ' (' + cin.value + ' → ' + cout.value + ', ' + guests +
      (guests === 1 ? ' guest' : ' guests') + ') looks complete. This is a frontend demonstration: no availability was checked and no reservation exists.';
    status.focus();
    if (hasGSAP && !reduce) gsap.from(status, { y: 14, autoAlpha: 0, duration: 0.8, ease: 'power3.out' });
    form.reset(); setGuests(2);
    $$('.field', form).forEach(function (f) { f.classList.remove('has-error'); });
  });
  function escapeHtml(s) { return s.replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* 9. MISC ----------------------------------------------------------- */
  $('#toTop').addEventListener('click', function () { scrollToTarget($('#home')); });
  $$('a[href="#"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });
})();
