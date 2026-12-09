// Screen text in Bahasa Melayu. The English text is in the HTML (data-t) and in the t() calls.
// Add a key here to translate it. missingStrings() in the browser console lists what is left on a page.
const MS = {
  'nav.reports': 'Semua aduan',
  'nav.alerts': 'Makluman tempatan',
  'nav.help': 'Bantuan',
  'nav.report': 'Buat aduan',
  'nav.signin': 'Log masuk',
  'nav.signout': 'Log keluar',
  'nav.my': 'Aduan saya'
};

const LANG_KEY = 'aduanku-lang';

function currentLang() {
  try { return localStorage.getItem(LANG_KEY) === 'ms' ? 'ms' : 'en'; } catch (e) { return 'en'; }
}

function setLang(lang) {
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  location.reload();
}

function t(key, english) {
  return currentLang() === 'ms' && MS[key] ? MS[key] : english;
}

function translatePage(root) {
  document.documentElement.lang = currentLang() === 'ms' ? 'ms' : 'en';
  if (currentLang() !== 'ms') return;
  (root || document).querySelectorAll('[data-t]').forEach(el => {
    const v = MS[el.dataset.t];
    if (v) el.textContent = v;
  });
  (root || document).querySelectorAll('[data-t-placeholder]').forEach(el => {
    const v = MS[el.dataset.tPlaceholder];
    if (v) el.placeholder = v;
  });
}

function missingStrings() {
  const keys = new Set();
  document.querySelectorAll('[data-t]').forEach(el => { if (!MS[el.dataset.t]) keys.add(el.dataset.t + ' = ' + el.textContent.trim()); });
  document.querySelectorAll('[data-t-placeholder]').forEach(el => { if (!MS[el.dataset.tPlaceholder]) keys.add(el.dataset.tPlaceholder + ' = ' + el.placeholder); });
  console.log([...keys].join('\n'));
  return keys.size;
}
