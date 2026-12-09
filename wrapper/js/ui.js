const IC = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  locate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s-7-7.6-7-12a7 7 0 0 1 14 0c0 4.4-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>'
};

const CAT_ICON = {
  pothole: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 24h26"/><path d="M8 24c1-4 4-6 8-6s7 2 8 6"/><path d="M11 13l2 3M21 13l-2 3M16 9v4"/></svg>',
  light: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 29V7a3 3 0 0 0-3-3H9"/><path d="M5 4h8v4H5z"/><path d="M6 12l-2 2M12 12l2 2M9 13v3"/></svg>',
  rubbish: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M7 9h18l-2 19H9z"/><path d="M4 9h24M12 9V5h8v4M13 14v9M19 14v9"/></svg>',
  drain: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="5" y="6" width="22" height="20" rx="3"/><path d="M10 6v20M16 6v20M22 6v20"/></svg>',
  tree: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 27h26"/><path d="M6 23l16-6"/><circle cx="24" cy="13" r="5"/><path d="M14 20l-2-4"/></svg>',
  sign: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="5" y="4" width="22" height="12" rx="2"/><path d="M16 16v13M10 10h12"/></svg>',
  graffiti: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="11" y="3" width="10" height="5" rx="1"/><path d="M10 8h12v19H10z"/><path d="M3 18c3-4 5 4 8 0"/></svg>',
  other: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="16" cy="16" r="12"/><path d="M12.5 12.5a3.5 3.5 0 1 1 4.5 3.4c-.6.2-1 .8-1 1.4V19"/><circle cx="16" cy="23" r=".6" fill="currentColor"/></svg>'
};

const STATUS_TEXT = { open: 'Open', progress: 'In progress', fixed: 'Fixed', closed: 'Closed' };
const STATUS_COLOUR = { open: '#d7263d', progress: '#e88a00', fixed: '#1e9e57', closed: '#6b7280' };
const KL = { lat: 3.1579, lon: 101.7116 };

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function qs(name) {
  return new URLSearchParams(location.search).get(name);
}

function catKind(name) {
  const n = (name || '').toLowerCase();
  if (/pothole|lubang|road surface|jalan rosak/.test(n)) return 'pothole';
  if (/light|lampu/.test(n)) return 'light';
  if (/rubbish|refuse|litter|sampah|bin|fly/.test(n)) return 'rubbish';
  if (/drain|longkang|flood|banjir/.test(n)) return 'drain';
  if (/tree|pokok/.test(n)) return 'tree';
  if (/sign|papan/.test(n)) return 'sign';
  if (/graffiti|vandal|conteng/.test(n)) return 'graffiti';
  return 'other';
}

function statusText(s) {
  return t('status.' + s, STATUS_TEXT[s] || s);
}

function pill(status) {
  return `<span class="pill ${status}">${esc(statusText(status))}</span>`;
}

function rng(seed) {
  let s = (seed * 7919) % 2147483647 || 1;
  return () => (s = s * 16807 % 2147483647) / 2147483647;
}

// picture for reports with no photo
function art(kind, seed) {
  const r = rng(seed || 1);
  const o = '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">';
  const grit = (n, c, y0, y1) => { let s = ''; for (let i = 0; i < n; i++) s += `<rect x="${(r() * 400).toFixed(0)}" y="${(y0 + r() * (y1 - y0)).toFixed(0)}" width="${(2 + r() * 4).toFixed(0)}" height="2" fill="${c}" opacity=".5"/>`; return s; };
  let g;
  if (kind === 'pothole') {
    g = `<rect width="400" height="300" fill="#585f6b"/>${grit(90, '#7a818c', 60, 300)}<rect width="400" height="50" fill="#c3c8cf"/><rect y="50" width="400" height="10" fill="#8f96a1"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${i * 100 - 20 + seed * 7 % 40}" y="262" width="56" height="9" fill="#eceff3"/>`).join('')}
      <path d="M95 170c8-38 70-56 120-52s95 20 96 50-46 58-112 58-112-22-104-56z" fill="#3b4049"/><path d="M112 172c6-28 58-42 100-39s80 16 80 38-38 44-94 44-92-16-86-43z" fill="#2a2e35"/>
      <path d="M140 182c10-14 52-20 82-16s48 12 44 24-34 22-70 20-64-14-56-28z" fill="#5f7f9e" opacity=".75"/><path d="M165 178c14-6 40-8 58-4" stroke="#a9c3dc" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>
      <path d="M311 165l30-10 20 8M96 175l-34 6-18 16M200 228l-8 26" stroke="#3b4049" stroke-width="3" fill="none"/>`;
    if (seed >= 20) g += [[64, 196], [338, 204]].map(([x, y]) => `<path d="M${x - 22} ${y + 34}h44l-14-60h-16z" fill="#f26a1b"/><path d="M${x - 15} ${y + 4}h30l-3-12h-24z" fill="#fff"/><rect x="${x - 30}" y="${y + 34}" width="60" height="9" rx="2" fill="#c94f0e"/>`).join('');
    else if (seed >= 14) g = `<rect width="400" height="300" fill="#585f6b"/><g transform="translate(200 175) scale(1.7) translate(-200 -172)">${g}</g>`;
  } else if (kind === 'light') {
    g = `<defs><linearGradient id="dusk${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d3a6b"/><stop offset="1" stop-color="#e9995a"/></linearGradient></defs><rect width="400" height="300" fill="url(#dusk${seed})"/>
      ${[[0, 150, 70], [64, 120, 54], [112, 170, 80], [300, 130, 100]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${230 - y}" fill="#21365c"/>` + Array.from({ length: 6 }, (_, k) => `<rect x="${x + 8 + (k % 2) * (w / 2 - 4)}" y="${y + 12 + Math.floor(k / 2) * 22}" width="10" height="10" fill="${r() > .45 ? '#f5c869' : '#2d4673'}"/>`).join('')).join('')}
      <rect y="226" width="400" height="12" fill="#9aa1ab"/><rect y="238" width="400" height="62" fill="#4a505c"/><rect x="246" y="58" width="11" height="172" fill="#27303c"/>
      <path d="M251 62c0-20-14-24-30-24h-44" stroke="#27303c" stroke-width="9" fill="none"/><path d="M156 34h44l-6 16h-32z" fill="#27303c"/><ellipse cx="178" cy="53" rx="16" ry="5" fill="#636b78"/>`;
  } else if (kind === 'rubbish') {
    g = `<rect width="400" height="300" fill="#dccfb4"/><rect width="400" height="22" fill="#c9b994"/>${[60, 150, 240, 330].map(x => `<rect x="${x}" y="40" width="40" height="70" fill="#b9a67e" opacity=".5"/>`).join('')}
      <rect y="200" width="400" height="100" fill="#9aa1ab"/>${grit(40, '#7d848f', 205, 300)}
      <rect x="40" y="170" width="74" height="60" fill="#c08a4a"/><path d="M40 170l14-14h74l-14 14z" fill="#d6a468"/><path d="M114 170l14-14v60l-14 14z" fill="#a8743a"/>
      <circle cx="170" cy="210" r="44" fill="#2a2e35"/><circle cx="235" cy="220" r="38" fill="#3e6b3d"/><circle cx="292" cy="212" r="42" fill="#2a2e35"/><circle cx="208" cy="176" r="32" fill="#353a43"/><circle cx="262" cy="178" r="28" fill="#2a2e35"/>
      <path d="M200 146l8-12 8 12M256 152l6-10 6 10" stroke="#1d2026" stroke-width="5" fill="none" stroke-linejoin="round"/>`;
  } else if (kind === 'drain') {
    g = `<rect width="400" height="300" fill="#6aa451"/>${grit(60, '#4e8a3a', 0, 70)}<path d="M0 70h400v40H0z" fill="#b5bbc3"/><path d="M0 230h400v70H0z" fill="#b5bbc3"/>
      <path d="M0 110h400l-30 30H30z" fill="#8c939d"/><path d="M30 140h340v90H30z" fill="#79808b"/><path d="M0 230l30-90v90z M400 230l-30-90v90z" fill="#8c939d"/>
      <path d="M30 196c40-8 80 8 120 0s80-10 120 0 60 6 100 0v34H30z" fill="#5c7d95"/>
      ${Array.from({ length: 26 }, () => { const x = (40 + r() * 320).toFixed(0), y = (184 + r() * 40).toFixed(0); return `<ellipse cx="${x}" cy="${y}" rx="${(7 + r() * 6).toFixed(0)}" ry="4" fill="${r() > .5 ? '#7a5a2c' : '#4d7a33'}" transform="rotate(${(r() * 180).toFixed(0)} ${x} ${y})"/>`; }).join('')}`;
  } else if (kind === 'tree') {
    g = `<rect width="400" height="300" fill="#5a616d"/>${grit(70, '#7a818c', 0, 300)}<rect width="400" height="44" fill="#6aa451"/><rect y="44" width="400" height="10" fill="#a3aab4"/>
      ${[0, 1, 2, 3].map(i => `<rect x="${i * 120 - 10}" y="226" width="64" height="9" fill="#eceff3"/>`).join('')}
      <path d="M30 220L300 120" stroke="#6b4423" stroke-width="30" stroke-linecap="round"/><path d="M170 168l-30-50M230 146l10-50" stroke="#6b4423" stroke-width="10" stroke-linecap="round"/>
      ${[[300, 110, 52], [340, 150, 44], [262, 90, 40], [140, 108, 34], [240, 86, 30], [330, 82, 36]].map(([x, y, rr], i) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${i % 2 ? '#3f8a3e' : '#57a54d'}"/>`).join('')}`;
  } else if (kind === 'sign') {
    g = `<rect width="400" height="300" fill="#cfe3f2"/><rect y="200" width="400" height="100" fill="#9aa1ab"/><rect y="190" width="400" height="12" fill="#6aa451"/>
      <path d="M210 300V200c0-20 4-34 18-48" stroke="#8c939d" stroke-width="10" fill="none"/>
      <g transform="rotate(-17 230 110)"><rect x="110" y="60" width="240" height="104" rx="8" fill="#0b4ea2"/><rect x="118" y="68" width="224" height="88" rx="5" fill="none" stroke="#fff" stroke-width="4"/>
      <rect x="138" y="88" width="120" height="13" rx="3" fill="#fff"/><rect x="138" y="114" width="86" height="13" rx="3" fill="#fff"/><path d="M290 96h26l-10-10M316 96l-10 10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  } else if (kind === 'graffiti') {
    g = `<rect width="400" height="300" fill="#c9cbce"/>${[0, 1, 2, 3].map(i => `<rect x="${i * 100}" y="0" width="98" height="300" fill="#d3d5d8"/>`).join('')}<rect y="240" width="400" height="60" fill="#8f96a1"/>
      <path d="M40 150c30-60 70 40 100-20s60 30 90-10" stroke="#e63946" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M190 90c40 10 30 70 80 60s30-60 90-40" stroke="#2a9d8f" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M90 210c20-30 60-20 80-40s50 0 70-20" stroke="#f4a261" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="320" cy="190" r="22" fill="none" stroke="#264653" stroke-width="10"/>`;
  } else {
    g = `<rect width="400" height="300" fill="#e8f3fb"/><g transform="translate(140 90) scale(3.8)" color="#083f88">${CAT_ICON.other.replace(/<\/?svg[^>]*>/g, '')}</g>`;
  }
  return o + g + '</svg>';
}

function photoOrArt(rp, i) {
  const src = rp.photos && rp.photos[i || 0];
  return src ? `<img src="${esc(src)}" alt="" loading="lazy">` : art(catKind(rp.category), (rp.id % 13) + 1);
}

function pinSvg(status, big) {
  const c = STATUS_COLOUR[status] || '#083f88';
  return `<svg class="pin${big ? ' big' : ''}" viewBox="0 0 30 40"><path d="M15 39C15 39 2 23.5 2 14a13 13 0 0 1 26 0c0 9.5-13 25-13 25z" fill="${c}" stroke="#fff" stroke-width="2"/><circle cx="15" cy="14" r="5" fill="#fff"/></svg>`;
}

function pinIcon(status, big) {
  return L.divIcon({ className: '', html: pinSvg(status, big), iconSize: big ? [40, 52] : [30, 40], iconAnchor: big ? [20, 52] : [15, 40], popupAnchor: [0, -38] });
}

function baseMap(el, center, zoom, opts) {
  const o = Object.assign({ zoomControl: true, scrollWheelZoom: false }, opts || {});
  const zoomOn = o.zoomControl;
  o.zoomControl = false;
  const m = L.map(el, o).setView(center, zoom);
  if (zoomOn) L.control.zoom({ position: 'topright' }).addTo(m);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(m);
  return m;
}

function bboxOf(map) {
  const b = map.getBounds();
  return [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()];
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

// "14:12 today", "09:14, Monday", "09:14,  3 Dec 2026", "09:14, Thursday  3 December 2026"
function parsePretty(pp) {
  const s = (pp || '').replace(/\s+/g, ' ').trim();
  let m = s.match(/^(\d{1,2}):(\d{2}),? today/i);
  if (m) { const d = new Date(); d.setHours(+m[1], +m[2], 0, 0); return d; }
  m = s.match(/^(\d{1,2}):(\d{2}), ([a-z]+)$/i);
  if (m) {
    const day = DAYS.indexOf(m[3].slice(0, 3).toLowerCase());
    if (day < 0) return null;
    const d = new Date();
    d.setHours(+m[1], +m[2], 0, 0);
    d.setDate(d.getDate() - ((d.getDay() - day + 7) % 7));
    return d;
  }
  m = s.match(/^(\d{1,2}):(\d{2}), (?:[a-z]+ )?(\d{1,2}) ([a-z]+) (\d{4})/i);
  if (m) {
    const mon = MONTHS.indexOf(m[4].slice(0, 3).toLowerCase());
    if (mon < 0) return null;
    return new Date(+m[5], mon, +m[3], +m[1], +m[2]);
  }
  return null;
}

function ago(pp) {
  const d = parsePretty(pp);
  if (!d) return pp || '';
  const mins = Math.round((Date.now() - d) / 60000);
  if (mins < 60) return t('ago.minutes', mins <= 1 ? 'just now' : mins + ' minutes ago');
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return hrs === 1 ? '1 hour ago' : hrs + ' hours ago';
  const days = Math.round(hrs / 24);
  if (days < 14) return days === 1 ? '1 day ago' : days + ' days ago';
  const weeks = Math.round(days / 7);
  if (days < 60) return weeks + ' weeks ago';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function shortDate(pp) {
  const d = parsePretty(pp);
  if (!d) return pp || '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', ' ');
}

function itemHtml(rp, sel) {
  return `<a class="item${sel ? ' sel' : ''}" href="report.html?id=${rp.id}" data-id="${rp.id}"><div class="thumb">${photoOrArt(rp)}</div><div><h4>${esc(rp.title)}</h4><div class="meta">${pill(rp.status)}<span>${esc(rp.category)}</span><span>${esc(ago(rp.confirmed))}</span></div></div></a>`;
}

function logoHtml() {
  return `<a class="logo" href="index.html"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="5" y="5" width="24" height="24" rx="3" transform="rotate(45 17 17)" fill="#ffc20e" stroke="#0b2447" stroke-width="1.5"/><path d="M17 10v9" stroke="#0b2447" stroke-width="3.4" stroke-linecap="round"/><circle cx="17" cy="24" r="2" fill="#0b2447"/></svg><span>AduanKu<span class="dom">.my</span></span></a>`;
}

function classicUrl(path) {
  return location.protocol + '//' + location.hostname + ':8000' + (path || '/');
}

function initials(name) {
  return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
}

function renderTop(active) {
  const el = document.getElementById('top');
  const lang = currentLang();
  el.outerHTML = `<header class="top" id="site-top"><div class="wrap">${logoHtml()}
    <nav class="nav" id="nav">
      <a href="around.html"${active === 'reports' ? ' class="on"' : ''} data-t="nav.reports">All reports</a>
      <a href="${classicUrl('/faq')}" data-t="nav.help">Help</a>
      <a href="new.html" class="nav-report" data-t="nav.report">Report a problem</a>
      <span class="nav-user" id="nav-user"></span>
    </nav>
    <div class="top-right">
      <div class="lang" role="group" aria-label="Language"><button type="button" class="${lang === 'en' ? 'on' : ''}" data-lang="en">EN</button><button type="button" class="${lang === 'ms' ? 'on' : ''}" data-lang="ms">BM</button></div>
      <span id="top-user"></span>
      <a class="btn btn-sign btn-sm" href="new.html">${IC.plus}<span data-t="nav.report">Report a problem</span></a>
    </div>
    <button class="menu-btn" aria-label="Menu" aria-expanded="false">${IC.menu}</button></div></header>`;
  const top = document.getElementById('site-top');
  top.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  const mb = top.querySelector('.menu-btn');
  mb.addEventListener('click', () => { const open = top.classList.toggle('open'); mb.setAttribute('aria-expanded', open); });
  translatePage(top);
  api.me().then(user => {
    window.currentUser = user;
    const next = encodeURIComponent(location.pathname.split('/').pop() + location.search);
    const html = user
      ? `<span class="user"><span class="avatar">${esc(initials(user.name))}</span><span class="uname">${esc(user.name || t('nav.account', 'My account'))}</span></span><a class="toplink" href="${classicUrl('/my')}" data-t="nav.my">My reports</a><a class="toplink" href="#" data-signout data-t="nav.signout">Sign out</a>`
      : `<a class="toplink" href="signin.html?next=${next}" data-t="nav.signin">Sign in</a>`;
    document.getElementById('top-user').innerHTML = html;
    document.getElementById('nav-user').innerHTML = html;
    translatePage(top);
    top.querySelectorAll('[data-signout]').forEach(a => a.addEventListener('click', async e => {
      e.preventDefault();
      await api.signOut();
      location.reload();
    }));
    document.dispatchEvent(new CustomEvent('user', { detail: user }));
  }).catch(() => {});
}

function renderFoot() {
  const el = document.getElementById('foot');
  if (!el) return;
  el.outerHTML = `<footer class="footer" id="site-foot"><div class="wrap">
    <div>${logoHtml()}<p data-t="foot.about">AduanKu sends your report to the right local council and keeps it public, so everyone can follow what happens next.</p></div>
    <div><h5 data-t="foot.use">Use AduanKu</h5><a href="new.html" data-t="nav.report">Report a problem</a><a href="around.html" data-t="nav.reports">All reports</a><a href="${classicUrl('/my')}" data-t="nav.my">My reports</a></div>
    <div><h5 data-t="foot.help">Help</h5><a href="${classicUrl('/faq')}" data-t="foot.faq">Frequently asked questions</a><a href="${classicUrl('/privacy')}" data-t="foot.privacy">Privacy and cookies</a><a href="${classicUrl('/contact')}" data-t="foot.contact">Contact us</a></div>
    <div><h5 data-t="foot.open">Open source</h5><a href="https://github.com/Sinar/fixmystreet" data-t="foot.code">Code on GitHub</a><a href="http://sinarproject.org/" data-t="foot.sinar">Developed by Sinar Project</a><a href="${classicUrl('/')}" data-t="foot.classic">Classic AduanKu site</a></div>
  </div><div class="footer-base"><div class="wrap"><span>AduanKu, Malaysia</span><span data-t="foot.built">Built on FixMyStreet</span></div></div></footer>`;
  translatePage(document.getElementById('site-foot'));
}

function toast(msg, kind) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.className = 'toast show' + (kind ? ' ' + kind : '');
  el.textContent = msg;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.className = 'toast'; }, 4000);
}

function shrinkPhoto(file, max) {
  max = max || 1600;
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => b ? resolve(b) : reject(new Error('Could not read photo')), 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read photo')); };
    img.src = url;
  });
}

function rememberPlace(lat, lon, name) {
  try { localStorage.setItem('aduanku-place', JSON.stringify({ lat, lon, name })); } catch (e) {}
}

function lastPlace() {
  try { return JSON.parse(localStorage.getItem('aduanku-place')) || null; } catch (e) { return null; }
}
