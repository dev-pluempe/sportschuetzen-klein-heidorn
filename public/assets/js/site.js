/* Sportschützen Klein Heidorn e. V. – Bedienfunktionen der Website
   Ohne externe Bibliotheken. Alle Inhalte sind auch ohne JavaScript erreichbar. */
(function () {
  'use strict';
  var doc = document;
  var $ = function (sel, root) { return (root || doc).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Kopfbereich: Schatten beim Scrollen ---------- */
  var header = $('[data-header]');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile Navigation ---------- */
  var toggle = $('[data-nav-toggle]');
  var panel = $('[data-nav-panel]');
  if (toggle && panel) {
    var desktop = window.matchMedia('(min-width: 1100px)');
    var setOpen = function (open, returnFocus) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.nav-toggle__label').textContent = open ? 'Schließen' : 'Menü';
      panel.classList.toggle('is-open', open);
      doc.body.classList.toggle('nav-open', open);
      if (open) { var first = panel.querySelector('a'); if (first) first.focus(); }
      else if (returnFocus) toggle.focus();
    };
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setOpen(false, true);
    });
    // Fokus im geöffneten Menü halten
    panel.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || desktop.matches || toggle.getAttribute('aria-expanded') !== 'true') return;
      var items = $$('a, button', panel).concat([toggle]);
      var firstEl = items[0], lastEl = items[items.length - 2];
      if (e.shiftKey && doc.activeElement === firstEl) { e.preventDefault(); toggle.focus(); }
      else if (!e.shiftKey && doc.activeElement === lastEl) { e.preventDefault(); toggle.focus(); }
    });
    var onBp = function () { if (desktop.matches) setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onBp); else desktop.addListener(onBp);
  }

  /* ---------- Dezente Einblend-Animationen ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Unternavigation: aktiven Abschnitt markieren ---------- */
  var subLinks = $$('.subnav a[href^="#"]');
  if (subLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    subLinks.forEach(function (a) { var t = doc.getElementById(a.getAttribute('href').slice(1)); if (t) map[t.id] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          subLinks.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
          map[en.target.id].classList.add('is-active');
          map[en.target.id].setAttribute('aria-current', 'location');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { so.observe(doc.getElementById(id)); });
  }

  /* ---------- Termine: kommende / vergangene immer aktuell einsortieren ----------
     Die Seite wird beim Build vorsortiert. Damit vergangene Termine auch ohne neuen
     Build richtig erscheinen, wird hier anhand des heutigen Datums nachsortiert. */
  var now = Date.now();
  var pastList = $('[data-events-past]');
  $$('[data-events-upcoming]').forEach(function (list) {
    $$('[data-event]', list).forEach(function (item) {
      if (Date.parse(item.getAttribute('data-end')) < now) {
        if (pastList) { pastList.insertBefore(item, pastList.firstChild); } else { item.remove(); }
      }
    });
    var limit = parseInt(list.getAttribute('data-limit') || '0', 10);
    var items = $$('[data-event]', list);
    if (limit) items.forEach(function (it, i) { it.hidden = i >= limit; });
    var empty = list.parentNode.querySelector('[data-events-empty]');
    if (empty) empty.hidden = items.length > 0;
  });
  if (pastList) {
    var pe = $('[data-events-past-empty]');
    if (pe) pe.hidden = $$('[data-event]', pastList).length > 0;
  }

  /* ---------- Galerie: Filter ---------- */
  $$('[data-gallery-filter]').forEach(function (bar) {
    var gallery = bar.parentNode.querySelector('[data-gallery]');
    var status = bar.parentNode.querySelector('[data-gallery-status]');
    var empty = bar.parentNode.querySelector('[data-gallery-empty]');
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) return;
      var f = btn.getAttribute('data-filter');
      $$('[data-filter]', bar).forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      var visible = 0;
      $$('.gallery__item', gallery).forEach(function (it) {
        var show = f === 'alle' || it.getAttribute('data-category') === f;
        it.classList.toggle('is-hidden', !show);
        if (show) visible++;
      });
      if (empty) empty.hidden = visible > 0;
      if (status) status.textContent = visible + (visible === 1 ? ' Bild' : ' Bilder') + ' angezeigt';
    });
  });

  /* ---------- Galerie: Lightbox ---------- */
  var lbLinks = $$('[data-lightbox]');
  if (lbLinks.length) {
    var lb = doc.createElement('div');
    lb.className = 'lightbox';
    lb.hidden = true;
    lb.innerHTML =
      '<div class="lightbox__backdrop" data-lb-close></div>' +
      '<div class="lightbox__dialog" role="dialog" aria-modal="true" aria-label="Bildansicht">' +
      '<figure class="lightbox__figure"><img class="lightbox__img" alt=""><figcaption class="lightbox__caption"></figcaption></figure>' +
      '<p class="lightbox__counter" aria-live="polite"></p>' +
      '<button type="button" class="lightbox__btn lightbox__prev" aria-label="Vorheriges Bild">‹</button>' +
      '<button type="button" class="lightbox__btn lightbox__next" aria-label="Nächstes Bild">›</button>' +
      '<button type="button" class="lightbox__btn lightbox__close" data-lb-close aria-label="Bildansicht schließen">×</button>' +
      '</div>';
    doc.body.appendChild(lb);
    var lbImg = $('.lightbox__img', lb), lbCap = $('.lightbox__caption', lb), lbCount = $('.lightbox__counter', lb);
    var current = [], idx = 0, opener = null, touchX = null;
    var visibleLinks = function (from) {
      var g = from.closest('[data-gallery]');
      return $$('[data-lightbox]', g).filter(function (a) { return !a.closest('.is-hidden'); });
    };
    var show = function (i) {
      idx = (i + current.length) % current.length;
      var a = current[idx];
      var thumb = a.querySelector('img');
      lbImg.src = a.getAttribute('href');
      lbImg.alt = thumb ? thumb.alt : '';
      var cap = a.getAttribute('data-caption') || '';
      var cat = a.getAttribute('data-category-label') || '';
      lbCap.textContent = (cat ? cat + ' · ' : '') + cap;
      lbCount.textContent = 'Bild ' + (idx + 1) + ' von ' + current.length;
      var multi = current.length > 1;
      $('.lightbox__prev', lb).hidden = !multi;
      $('.lightbox__next', lb).hidden = !multi;
    };
    var open = function (a) {
      opener = a; current = visibleLinks(a); show(current.indexOf(a));
      lb.hidden = false; doc.body.classList.add('nav-open');
      $('.lightbox__close', lb).focus();
    };
    var close = function () {
      lb.hidden = true; doc.body.classList.remove('nav-open'); lbImg.removeAttribute('src');
      if (opener) opener.focus();
    };
    lbLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault(); open(a);
      });
    });
    lb.addEventListener('click', function (e) {
      if (e.target.closest('[data-lb-close]')) close();
      else if (e.target.closest('.lightbox__prev')) show(idx - 1);
      else if (e.target.closest('.lightbox__next')) show(idx + 1);
    });
    doc.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'Tab') {
        var f = $$('button:not([hidden])', lb);
        var i = f.indexOf(doc.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    lb.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      touchX = null;
    }, { passive: true });
  }

  /* ---------- Karte erst nach Zustimmung laden (Datenschutz) ---------- */
  $$('[data-map]').forEach(function (box) {
    var btn = $('[data-map-load]', box);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var iframe = doc.createElement('iframe');
      iframe.src = box.getAttribute('data-src');
      iframe.title = box.getAttribute('data-title') || 'Karte';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer';
      var consent = $('[data-map-consent]', box);
      if (consent) consent.remove();
      box.appendChild(iframe);
      iframe.focus();
    });
  });

  /* ---------- Kontaktformular ---------- */
  var form = $('[data-contact-form]');
  if (form) {
    var params = new URLSearchParams(window.location.search);
    var statusBox = $('[data-form-status]', form);
    var submit = $('[data-form-submit]', form);
    var active = form.getAttribute('data-active') === 'true';
    submit.disabled = false;

    var setStatus = function (kind, html) {
      statusBox.hidden = false;
      statusBox.className = 'form__status notice notice--' + kind;
      statusBox.innerHTML = html;
    };
    var betreff = params.get('betreff');
    if (betreff && form.betreff && !form.betreff.value) form.betreff.value = betreff.slice(0, 150);
    if (params.get('status') === 'gesendet') setStatus('success', '<p class="notice__title">Vielen Dank!</p><p>Ihre Nachricht wurde übermittelt. Wir melden uns so bald wie möglich.</p>');
    if (params.get('status') === 'fehler') setStatus('error', '<p class="notice__title">Die Nachricht konnte nicht gesendet werden.</p><p>Bitte prüfen Sie Ihre Angaben oder versuchen Sie es später erneut.</p>');

    var messages = {
      name: 'Bitte geben Sie Ihren Namen an.',
      email: 'Bitte geben Sie eine gültige E-Mail-Adresse an.',
      betreff: 'Bitte geben Sie einen Betreff an.',
      nachricht: 'Bitte schreiben Sie eine Nachricht (mindestens 10 Zeichen).',
      datenschutz: 'Bitte bestätigen Sie den Datenschutzhinweis.'
    };
    var validateField = function (el) {
      var ok = el.checkValidity();
      if (el.type === 'email' && ok) ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
      if (el.tagName === 'TEXTAREA' && ok) ok = el.value.trim().length >= 10;
      if (el.type === 'text' && el.required && ok) ok = el.value.trim().length > 0;
      var err = doc.getElementById(el.id + '-err');
      el.setAttribute('aria-invalid', String(!ok));
      if (err) {
        err.hidden = ok; err.textContent = ok ? '' : messages[el.name] || 'Bitte prüfen Sie diese Angabe.';
        if (!ok) el.setAttribute('aria-describedby', err.id); else el.removeAttribute('aria-describedby');
      }
      return ok;
    };
    var fields = $$('input[required], textarea[required]', form);
    fields.forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value || el.getAttribute('aria-invalid')) validateField(el); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') validateField(el); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstInvalid = null;
      fields.forEach(function (el) { if (!validateField(el) && !firstInvalid) firstInvalid = el; });
      if (firstInvalid) {
        setStatus('error', '<p>Bitte prüfen Sie die markierten Felder.</p>');
        firstInvalid.focus();
        return;
      }

      if (!active) {
        // Kein Versand eingerichtet → ausdrücklich KEINE Erfolgsmeldung
        var mail = form.getAttribute('data-mail');
        var html = '<p class="notice__title">Ihre Nachricht wurde nicht gesendet.</p>' +
          '<p>Der Online-Versand über dieses Formular ist noch nicht eingerichtet. Ihre Eingaben bleiben erhalten.</p>';
        if (mail) {
          var subject = (form.getAttribute('data-prefix') || '') + ' ' + form.betreff.value.trim();
          var body = form.nachricht.value.trim() + '\n\n' + form.name.value.trim() + '\n' + form.email.value.trim();
          var href = 'mailto:' + mail + '?subject=' + encodeURIComponent(subject.trim()) + '&body=' + encodeURIComponent(body);
          html += '<p><a class="btn btn--outline btn--small" href="' + href.replace(/"/g, '&quot;') + '">Stattdessen mit meinem E-Mail-Programm senden</a></p>';
        } else {
          html += '<p>Bitte nutzen Sie vorerst die angegebenen Kontaktmöglichkeiten.</p>';
        }
        setStatus('warn', html);
        statusBox.setAttribute('tabindex', '-1');
        statusBox.focus();
        return;
      }

      submit.disabled = true;
      var label = submit.textContent;
      submit.textContent = 'Wird gesendet …';
      fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (d) { return { status: r.status, data: d }; }); })
        .then(function (res) {
          if (res.data && res.data.ok) {
            form.reset();
            fields.forEach(function (el) { el.removeAttribute('aria-invalid'); });
            setStatus('success', '<p class="notice__title">Vielen Dank!</p><p>Ihre Nachricht wurde übermittelt. Wir melden uns so bald wie möglich.</p>');
          } else {
            var msg = (res.data && res.data.fehler) ? String(res.data.fehler) : 'Bitte versuchen Sie es später erneut.';
            var p = doc.createElement('p'); p.textContent = msg;
            setStatus('error', '<p class="notice__title">Die Nachricht konnte nicht gesendet werden.</p>' + p.outerHTML);
          }
        })
        .catch(function () {
          setStatus('error', '<p class="notice__title">Die Nachricht konnte nicht gesendet werden.</p><p>Es besteht keine Verbindung zum Server. Bitte versuchen Sie es später erneut.</p>');
        })
        .then(function () {
          submit.disabled = false; submit.textContent = label;
          statusBox.setAttribute('tabindex', '-1'); statusBox.focus();
        });
    });
  }
})();
