// script.js

// --- Helpers ---
const qs = (sel) => document.querySelector(sel);
const qsa = (sel) => Array.from(document.querySelectorAll(sel));

// --- NAV TOGGLE (mobile) ---
const navToggle = qs('#nav-toggle');
const navLinks = qs('#nav-links');
navToggle?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Close mobile nav when a link clicked
qsa('.nav-link').forEach(a => {
  a.addEventListener('click', (e) => {
    // smooth scroll for same-page links
    const href = a.getAttribute('href');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      navLinks.classList.remove('open');
    }
  });
});

// HERO register button scrolls to form
const heroRegister = qs('#hero-register');
heroRegister?.addEventListener('click', () => {
  qs('#contact')?.scrollIntoView({ behavior: 'smooth' });
});

// --- FORM HANDLING & VALIDATION ---
const form = qs('#reg-form');
const modal = qs('#modal');
const modalMsg = qs('#modal-msg');
const modalClose = qs('#modal-close');
const modalOk = qs('#modal-ok');

const STORAGE_KEY = 'techfest_registrations_v1';

function loadRegistrations(){
  const raw = localStorage.getItem(STORAGE_KEY);
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}
function saveRegistrations(list){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function validateEmail(e){
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

form?.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const name = qs('#name').value.trim();
  const email = qs('#email').value.trim();
  const dept = qs('#dept').value.trim();
  const eventSel = qs('#event-select').value.trim();

  // basic validation
  if (!name || !email || !dept || !eventSel) {
    showModal('Please fill all fields.');
    return;
  }
  if (!validateEmail(email)) {
    showModal('Please enter a valid email address.');
    return;
  }

  // build record
  const record = {
    id: Date.now(),
    name,
    email,
    dept,
    event: eventSel,
    date: new Date().toISOString()
  };

  // save locally (client-side)
  const list = loadRegistrations();
  list.push(record);
  saveRegistrations(list);

  // show success
  showModal(Thanks ${name}! You are registered for ${eventSel}.);
  form.reset();
});

// --- MODAL FUNCTIONS ---
function showModal(message){
  modalMsg.textContent = message;
  modal.setAttribute('aria-hidden', 'false');
}
function hideModal(){
  modal.setAttribute('aria-hidden', 'true');
}
modalClose?.addEventListener('click', hideModal);
modalOk?.addEventListener('click', hideModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) hideModal();
});

// --- EXPORT CSV (admin) ---
function toCSV(arr) {
  if (!arr || arr.length === 0) return '';
  const header = Object.keys(arr[0]);
  const rows = arr.map(r => header.map(h => "${String(r[h] ?? '').replace(/"/g, '""')}").join(','));
  return [header.join(','), ...rows].join('\n');
}

const exportBtn = qs('#admin-export');
exportBtn?.addEventListener('click', (e) => {
  e.preventDefault();
  const data = loadRegistrations();
  if (!data || data.length === 0) {
    showModal('No registrations found to export.');
    return;
  }
  const csv = toCSV(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = techfest_registrations_${new Date().toISOString().slice(0,10)}.csv;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// --- Small UX: press Escape to close modal ---
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hideModal();
});