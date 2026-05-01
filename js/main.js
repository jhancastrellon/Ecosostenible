/* EcoSostenible Consulting S.A.S. — main.js */
'use strict';

/* ── Nav scroll ─────────────────────────────────────── */
const nav    = document.querySelector('.nav');
const btt    = document.querySelector('.btt');
const burger = document.querySelector('.nav__burger');
const drawer = document.querySelector('.nav__drawer');

function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle('stuck', y > 36);
  btt.classList.toggle('show', y > 320);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll(); // run once on load

/* ── Hamburger ──────────────────────────────────────── */
burger.addEventListener('click', () => {
  const open = drawer.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});

function closeDrawer() {
  drawer.classList.remove('open');
  burger.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}
drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDrawer));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

/* ── Scroll-reveal ──────────────────────────────────── */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('on'); revealObs.unobserve(e.target); }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -32px 0px' });
document.querySelectorAll('[data-reveal]').forEach(el => revealObs.observe(el));

/* ── Count-up animation ─────────────────────────────── */
function countUp(el, target, suffix, duration) {
  const start = performance.now();
  const isFloat = String(target).includes('.');
  function frame(now) {
    const p = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 4);
    const val = isFloat ? (ease * target).toFixed(1) : Math.round(ease * target);
    el.textContent = Number(val).toLocaleString('es-CO') + suffix;
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
const countObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    countUp(el, parseFloat(el.dataset.count), el.dataset.suffix || '', 1800);
    countObs.unobserve(el);
  });
}, { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach(el => countObs.observe(el));

/* ── Smooth scroll for anchor links ─────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const id = link.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;
    const top = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── Back to top ────────────────────────────────────── */
btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ── Parallax orbs (desktop only) ───────────────────── */
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const orbs = document.querySelectorAll('.hero__orb');
  window.addEventListener('mousemove', e => {
    const rx = (e.clientX / window.innerWidth  - .5);
    const ry = (e.clientY / window.innerHeight - .5);
    orbs.forEach((orb, i) => {
      const f = (i + 1) * 10;
      orb.style.transform = `translate(${rx * f}px, ${ry * f}px)`;
    });
  }, { passive: true });
}

/* ── Legal modals ───────────────────────────────────── */
const modalMap = { privacy: 'modal-privacy', terms: 'modal-terms', cookies: 'modal-cookies' };

function openModal(key) {
  const el = document.getElementById(modalMap[key]);
  if (!el) return;
  el.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  el.querySelector('.modal__close').focus();
}

function closeModal(el) {
  el.setAttribute('hidden', '');
  document.body.style.overflow = '';
}

document.querySelectorAll('[data-modal]').forEach(trigger => {
  trigger.addEventListener('click', () => openModal(trigger.dataset.modal));
});

document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) closeModal(modal);
  });
  modal.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(modal); });
});

/* ── Contact form ────────────────────────────────────── */
const form  = document.querySelector('.contact-form');
const toast = document.querySelector('.toast');
let toastTimer;

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn  = form.querySelector('.form-submit');
    const orig = btn.textContent;

    // Basic validation
    const req = form.querySelectorAll('[required]');
    let valid = true;
    req.forEach(f => {
      f.style.borderColor = '';
      if (!f.value.trim()) { f.style.borderColor = '#e53e3e'; valid = false; }
    });
    if (!valid) { showToast('Por favor complete los campos requeridos.'); return; }

    btn.disabled = true;
    btn.textContent = 'Enviando…';
    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = orig;
      form.reset();
      showToast('✓  Mensaje enviado. Le contactaremos en menos de 24 horas.');
    }, 1400);
  });
}
