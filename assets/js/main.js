/**
 * ESPAI SALUT — JavaScript principal
 * espaisalutrubi.es
 * Versió: 1.0 | Juny 2026
 */

'use strict';

// Idioma de la pàgina (ca per defecte, es a /es/)
const IS_ES = document.documentElement.lang === 'es';
const L = (ca, es) => (IS_ES ? es : ca);

/* ================================================
   UTILITATS
   ================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ================================================
   HEADER SCROLL
   ================================================ */
function initHeader() {
  const header = $('.site-header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ================================================
   NAVEGACIÓ MÒBIL
   ================================================ */
function initMobileNav() {
  const toggle = $('.nav-toggle');
  const menu   = $('.mobile-menu');
  if (!toggle || !menu) return;

  const open  = () => {
    toggle.classList.add('active');
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    toggle.classList.remove('active');
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  toggle.addEventListener('click', () => {
    toggle.classList.contains('active') ? close() : open();
  });

  // Tancar en clicar fora
  document.addEventListener('click', (e) => {
    if (menu.classList.contains('open') && !menu.contains(e.target) && !toggle.contains(e.target)) {
      close();
    }
  });

  // Tancar en ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) close();
  });

  // Tancar en clicar un link del menú
  $$('a', menu).forEach(a => a.addEventListener('click', close));
}

/* ================================================
   FAQ ACORDIÓ
   ================================================ */
function initFAQ() {
  $$('.faq-item').forEach(item => {
    const btn    = $('.faq-question', item);
    const answer = $('.faq-answer', item);
    if (!btn || !answer) return;

    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', answer.id || '');

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Tancar tots els altres
      $$('.faq-item.open').forEach(other => {
        if (other !== item) {
          other.classList.remove('open');
          $('.faq-question', other)?.setAttribute('aria-expanded', 'false');
        }
      });

      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });
}

/* ================================================
   CAROUSEL
   ================================================ */
function initCarousel(carouselEl) {
  if (!carouselEl) return;

  const track    = $('.carousel__track', carouselEl);
  const slides   = $$('.carousel__slide', carouselEl);
  const prevBtn  = $('.carousel__btn--prev', carouselEl);
  const nextBtn  = $('.carousel__btn--next', carouselEl);
  const dotsWrap = $('.carousel__dots', carouselEl);

  if (!track || slides.length === 0) return;

  let current    = 0;
  const total    = slides.length;
  let autoTimer  = null;
  let isTouch    = false;
  let startX     = 0;

  // Crear dots
  if (dotsWrap) {
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'carousel__dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', L(`Imatge ${i + 1}`, `Imagen ${i + 1}`));
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });
  }

  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    if (dotsWrap) {
      $$('.carousel__dot', dotsWrap).forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { clearAuto(); goTo(current - 1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { clearAuto(); goTo(current + 1); startAuto(); });

  // Autoplay
  function startAuto() {
    clearAuto();
    autoTimer = setInterval(() => goTo(current + 1), 4500);
  }

  function clearAuto() {
    if (autoTimer) clearInterval(autoTimer);
  }

  // Touch/swipe
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; isTouch = true; }, { passive: true });
  track.addEventListener('touchend', e => {
    if (!isTouch) return;
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      clearAuto();
      goTo(current + (diff > 0 ? 1 : -1));
      startAuto();
    }
    isTouch = false;
  });

  // Pause on hover
  carouselEl.addEventListener('mouseenter', clearAuto);
  carouselEl.addEventListener('mouseleave', startAuto);

  startAuto();
}

function initAllCarousels() {
  $$('.carousel').forEach(initCarousel);
}

/* ================================================
   FORMULARI DE CONTACTE — validació + honeypot
   ================================================ */
function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;

  const honeypot  = form.querySelector('.form-honeypot input');
  const msgOk     = $('#form-success');

  // Compatibilitat: missatge d'èxit si la URL porta ?enviat=1
  if (window.location.search.includes('enviat=1') && msgOk) {
    msgOk.style.display = 'block';
    msgOk.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    // Netejar el paràmetre de la URL sense recarregar
    history.replaceState(null, '', window.location.pathname);
  }

  function showError(input, msg) {
    input.classList.add('error');
    const errEl = input.parentElement.querySelector('.form-error');
    if (errEl) { errEl.textContent = msg; errEl.classList.add('visible'); }
  }

  function clearError(input) {
    input.classList.remove('error');
    const errEl = input.parentElement.querySelector('.form-error');
    if (errEl) { errEl.textContent = ''; errEl.classList.remove('visible'); }
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePhone(phone) {
    return /^[+]?[\d\s\-().]{7,20}$/.test(phone);
  }

  // Validació en temps real
  $$('[required]', form).forEach(field => {
    field.addEventListener('blur', () => {
      if (!field.value.trim()) {
        showError(field, L('Camp obligatori', 'Campo obligatorio'));
      } else if (field.type === 'email' && !validateEmail(field.value)) {
        showError(field, L('Adreça electrònica no vàlida', 'Correo electrónico no válido'));
      } else if (field.name === 'telefon' && !validatePhone(field.value)) {
        showError(field, L('Telèfon no vàlid', 'Teléfono no válido'));
      } else {
        clearError(field);
      }
    });
    field.addEventListener('input', () => clearError(field));
  });

  form.addEventListener('submit', (e) => {
    // Honeypot check — si té valor, és un bot
    if (honeypot && honeypot.value) { e.preventDefault(); return; }

    let valid = true;
    $$('[required]', form).forEach(field => {
      if (!field.value.trim()) {
        showError(field, L('Camp obligatori', 'Campo obligatorio'));
        valid = false;
      } else if (field.type === 'email' && !validateEmail(field.value)) {
        showError(field, L('Adreça electrònica no vàlida', 'Correo electrónico no válido'));
        valid = false;
      }
    });

    const consent = form.querySelector('[name="consentiment"]');
    if (consent && !consent.checked) {
      showError(consent, L('Has d\'acceptar la política de privacitat per enviar el formulari', 'Debes aceptar la política de privacidad para enviar el formulario'));
      valid = false;
    }

    if (!valid) { e.preventDefault(); return; }

    // Validació OK → enviament a Google Forms (en segon pla) i missatge a la pàgina
    e.preventDefault();
    const submitBtn = form.querySelector('[type="submit"]');
    const btnText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = L('Enviant…', 'Enviando…');
    }
    const msgErr = $('#form-error');
    const val = (n) => { const f = form.querySelector('[name="' + n + '"]'); if (!f) return ''; if (f.tagName === 'SELECT') { const o = f.options[f.selectedIndex]; return o && o.value ? o.text.trim() : ''; } return f.value.trim(); };
    const G = {
      'entry.830151343':  [val('nom'), val('cognoms')].filter(Boolean).join(' '),
      'entry.2113352090': val('email'),
      'entry.127997661':  val('telefon'),
      'entry.2146950288': val('motiu'),
      'entry.1058517094': val('modalitat'),
      'entry.1636993921': val('missatge'),
      'entry.122715493':  L('Sí, acceptada (web CA) ', 'Sí, aceptada (web ES) ') + new Date().toLocaleString('es-ES')
    };
    const body = new URLSearchParams(G);
    fetch(form.action, { method: 'POST', mode: 'no-cors', body: body })
      .then(() => {
        form.reset();
        form.style.display = 'none';
        if (msgErr) msgErr.style.display = 'none';
        if (msgOk) { msgOk.style.display = 'block'; msgOk.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        if (typeof gtag === 'function') gtag('event', 'generate_lead', { form: 'contacte' });
      })
      .catch(() => {
        if (msgErr) { msgErr.style.display = 'block'; msgErr.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = btnText; }
      });
  });
}

/* ================================================
   COOKIE CONSENT — conforme AEPD
   ================================================ */
const COOKIE_KEY = 'espaisalut_cookie_consent';

function getCookieConsent() {
  try { return JSON.parse(localStorage.getItem(COOKIE_KEY)); } catch { return null; }
}

function setCookieConsent(prefs) {
  localStorage.setItem(COOKIE_KEY, JSON.stringify({ ...prefs, date: new Date().toISOString() }));
}

const GA_ID = 'G-9KCBYRQ59H';

function loadGA4() {
  if (window._ga4Loaded) return;
  window._ga4Loaded = true;
  const s = document.createElement('script');
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  s.async = true;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { anonymize_ip: true });
}

function applyCookiePrefs(prefs) {
  if (prefs.analytics) {
    loadGA4();
  }
}

function initCookieBanner() {
  const banner      = $('#cookie-banner');
  const modal       = $('#cookie-modal');
  if (!banner) return;

  const consent = getCookieConsent();
  if (!consent) {
    setTimeout(() => banner.classList.add('visible'), 1200);
  } else {
    applyCookiePrefs(consent);
  }

  // Acceptar tot
  $('#cookie-accept-all')?.addEventListener('click', () => {
    const prefs = { necessary: true, analytics: true, marketing: false };
    setCookieConsent(prefs);
    applyCookiePrefs(prefs);
    banner.classList.remove('visible');
  });

  // Rebutjar opcionals
  $('#cookie-reject')?.addEventListener('click', () => {
    const prefs = { necessary: true, analytics: false, marketing: false };
    setCookieConsent(prefs);
    banner.classList.remove('visible');
  });

  // Configurar
  $('#cookie-configure')?.addEventListener('click', () => {
    if (modal) { modal.classList.add('open'); banner.classList.remove('visible'); }
  });

  // Tancar modal
  $('#cookie-modal-close')?.addEventListener('click', () => modal?.classList.remove('open'));

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  // Guardar preferències del modal
  $('#cookie-save-prefs')?.addEventListener('click', () => {
    const analytics = !!$('#cookie-toggle-analytics')?.checked;
    const marketing = !!$('#cookie-toggle-marketing')?.checked;
    const prefs = { necessary: true, analytics, marketing };
    setCookieConsent(prefs);
    applyCookiePrefs(prefs);
    modal?.classList.remove('open');
  });
}

/* ================================================
   LINK DE WHATSAPP AMB MISSATGE PRE-EMPLENAT
   ================================================ */
function initWhatsApp() {
  const WA_NUMBER = '34644467353';
  $$('[data-whatsapp]').forEach(el => {
    const msg     = el.dataset.whatsapp || L('Hola, m\'agradaria demanar informació sobre els serveis d\'Espai Salut.', 'Hola, me gustaría pedir información sobre los servicios de Espai Salut.');
    const encoded = encodeURIComponent(msg);
    el.href       = `https://wa.me/${WA_NUMBER}?text=${encoded}`;
    el.target     = '_blank';
    el.rel        = 'noopener noreferrer';
  });
}

/* ================================================
   MESURA DE CONTACTES (només amb cookies analítiques acceptades)
   ================================================ */
function initContactTracking() {
  document.addEventListener('click', e => {
    if (typeof window.gtag !== 'function') return;
    const link = e.target.closest('a');
    if (!link) return;
    const name = link.matches('[data-whatsapp]') ? 'contact_whatsapp'
      : (link.getAttribute('href') || '').startsWith('tel:') ? 'contact_phone' : null;
    if (name) window.gtag('event', name, { page_path: location.pathname, transport_type: 'beacon' });
  });
}

/* ================================================
   MAPA: només es carrega quan l'usuari ho demana
   ================================================ */
function initMap() {
  $$('[data-map-src]').forEach(link => {
    link.setAttribute('role', 'button');
    link.addEventListener('click', e => {
      e.preventDefault();
      const frame = document.createElement('iframe');
      frame.src = link.dataset.mapSrc;
      frame.title = link.dataset.mapTitle;
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'no-referrer-when-downgrade';
      const box = link.parentElement;
      box.classList.remove('map-embed--ask');
      box.replaceChildren(frame);
      frame.focus();
    });
    link.addEventListener('keydown', e => {
      if (e.key === ' ') { e.preventDefault(); link.click(); }
    });
  });
}

/* ================================================
   ANIMACIÓ EN SCROLL (Intersection Observer)
   ================================================ */
function initScrollAnimations() {
  if (!('IntersectionObserver' in window)) return;

  const elements = $$('[data-animate]');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-fade-in-up');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}

/* ================================================
   DROPDOWN NAVEGACIÓ (click-based, accessible)
   ================================================ */
function initDropdowns() {
  $$('.nav-dropdown').forEach(dropdown => {
    const trigger = $('.nav-dropdown__trigger', dropdown);
    const menu    = $('.nav-dropdown__menu', dropdown);
    if (!trigger || !menu) return;

    const open = () => {
      dropdown.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      dropdown.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
    };
    const toggle = () => dropdown.classList.contains('open') ? close() : open();

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle();
    });

    // Tancar en clicar fora
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target)) close();
    });

    // Tancar en ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });

    // Tancar en clicar un link del menú
    $$('a', menu).forEach(a => a.addEventListener('click', close));
  });
}

/* ================================================
   SMOOTH SCROLL PER A ANCRES INTERNES
   ================================================ */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.getElementById(link.getAttribute('href').slice(1));
      if (!target) return;
      e.preventDefault();
      const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 72;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - offset - 16,
        behavior: 'smooth'
      });
    });
  });
}

/* ================================================
   ACTIVE NAV LINK
   ================================================ */
function initActiveNav() {
  const path = window.location.pathname;
  $$('.nav-link, .mobile-nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (href && path.endsWith(href) && href !== '/') {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* ================================================
   INICIALITZACIÓ GLOBAL
   ================================================ */
function initAll() {
  initHeader();
  initMobileNav();
  initDropdowns();
  initAllCarousels();
  initFAQ();
  initScrollAnimations();
  initSmoothScroll();
  initActiveNav();
  initContactForm();
  initCookieBanner();
  initWhatsApp();
  initContactTracking();
  initMap();
}

// Funciona tant amb defer com sense
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAll);
} else {
  initAll();
}
