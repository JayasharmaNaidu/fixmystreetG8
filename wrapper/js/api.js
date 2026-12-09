// Every call to the old FixMyStreet backend goes through here.
// nginx passes /api/... to the old site, so the paths are its own URLs.
const API_BASE = '/api';

const PROGRESS_STATES = ['investigating', 'in progress', 'action scheduled', 'planned'];
const CLOSED_STATES = ['closed', 'duplicate', 'not responsible', 'unable to fix', 'internal referral'];

function statusOf(state, isFixed) {
  if (isFixed || /^fixed/.test(state || '')) return 'fixed';
  if (PROGRESS_STATES.includes(state)) return 'progress';
  if (CLOSED_STATES.includes(state)) return 'closed';
  return 'open';
}

async function getJson(path) {
  const res = await fetch(API_BASE + path, { credentials: 'same-origin', cache: 'no-cache', headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const err = new Error(path + ' returned ' + res.status);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

async function getText(path) {
  const res = await fetch(API_BASE + path, { credentials: 'same-origin', cache: 'no-cache' });
  if (!res.ok) {
    const err = new Error(path + ' returned ' + res.status);
    err.status = res.status;
    throw err;
  }
  return res.text();
}

function formBody(fields) {
  const fd = new FormData();
  Object.entries(fields).forEach(([k, v]) => {
    if (Array.isArray(v)) v.forEach(x => fd.append(k, x));
    else if (v !== undefined && v !== null) fd.append(k, v);
  });
  return fd;
}

function addPhotos(fd, photos) {
  (photos || []).forEach((blob, i) => fd.append(i ? 'photo' + i : 'photo', blob, 'photo' + (i + 1) + '.jpg'));
}

function isoDay(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function htmlDoc(text) {
  return new DOMParser().parseFromString(text, 'text/html');
}

function clean(s) {
  return (s || '').replace(/\s+/g, ' ').trim();
}

function pageErrors(doc) {
  return [...doc.querySelectorAll('.form-error, ul.error li, p.error, div.error')].map(e => clean(e.textContent)).filter(Boolean);
}

// redirect = saved, inbox page = needs email confirm, form again = errors
async function postForm(path, fields, photos) {
  const fd = formBody(fields);
  addPhotos(fd, photos);
  const res = await fetch(API_BASE + path, { method: 'POST', body: fd, credentials: 'same-origin', redirect: 'manual' });
  if (res.type === 'opaqueredirect' || (res.status >= 300 && res.status < 400)) return { ok: true, done: true };
  if (res.status === 400) return { ok: false, errors: [t('err.expired', 'The page timed out. Please try again.')] };
  const doc = htmlDoc(await res.text());
  if (doc.querySelector('.confirmation-header--inbox')) return { ok: true, confirmByEmail: true };
  if (doc.querySelector('.confirmation-header')) return { ok: true, done: true };
  const errors = pageErrors(doc);
  return { ok: false, errors: errors.length ? errors : [t('err.generic', 'Something went wrong. Please try again.')] };
}

function photoUrl(url) {
  return url && url.startsWith('/') ? API_BASE + url : url;
}

function normaliseReport(r) {
  return {
    id: +r.id,
    title: r.title,
    category: r.category,
    detail: r.detail,
    lat: +r.latitude,
    lon: +r.longitude,
    state: r.state,
    stateText: r.state_t,
    status: statusOf(r.state, +r.is_fixed),
    photos: (r.photos || []).map(photoUrl),
    meta: r.meta || '',
    created: r.created_pp || '',
    confirmed: r.confirmed_pp || r.created_pp || ''
  };
}

function readUpdate(li) {
  const meta = li.querySelector('.meta-2:last-of-type');
  const metaText = clean(meta && meta.textContent);
  const strong = meta && meta.querySelector('strong');
  const m = metaText.match(/^(?:Posted|Updated|Dikemas kini|Dihantar) (?:by|oleh) (.+?) (?:at|pada) (.+)$/i);
  const anon = metaText.match(/(?:anonymously|tanpa nama) (?:at|pada) (.+)$/i);
  return {
    text: [...li.querySelectorAll('.update-text > p:not(.meta-2)')].map(p => p.textContent.trim()).filter(Boolean).join('\n\n'),
    photos: [...li.querySelectorAll('.update-img img')].map(img => photoUrl(img.getAttribute('src'))),
    who: strong ? clean(strong.textContent) : m ? m[1] : '',
    council: !!strong,
    when: m ? m[2] : anon ? anon[1] : '',
    meta: metaText
  };
}

const reportCache = new Map();
const placeCache = new Map();

function osmPlace(lat, lon) {
  const key = (+lat).toFixed(4) + ',' + (+lon).toFixed(4);
  if (!placeCache.has(key)) {
    const url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&accept-language=en&lat=' + lat + '&lon=' + lon;
    placeCache.set(key, fetch(url).then(r => (r.ok ? r.json() : {})).then(d => {
      const a = d.address || {};
      const road = a.road || a.pedestrian || a.footway || '';
      return { road, full_address: [road, a.suburb || a.neighbourhood || a.quarter, a.city || a.town || a.state].filter(Boolean).join(', ') };
    }).catch(() => ({ road: '', full_address: '' })));
  }
  return placeCache.get(key);
}

const api = {
  statusOf,
  photoUrl,

  lookup(term) {
    return getJson('/ajax/lookup_location?term=' + encodeURIComponent(term));
  },

  // old lookup needs a Bing key, so fall back to OpenStreetMap
  async closest(lat, lon) {
    const d = await getJson('/ajax/closest?lat=' + lat + '&lon=' + lon).catch(() => ({}));
    if (d.road || d.full_address) return d;
    return osmPlace(lat, lon);
  },

  // pins come as [lat, lon, colour, id, title, size, draggable]
  async pins(bbox) {
    const data = await getJson('/around?ajax=1&bbox=' + bbox.map(n => n.toFixed(6)).join(','));
    return (data.pins || []).map(p => ({ lat: +p[0], lon: +p[1], id: +p[3], title: p[4] }));
  },

  report(id, fresh) {
    if (fresh) reportCache.delete(id);
    if (reportCache.has(id)) return reportCache.get(id);
    const p = getJson('/report/ajax/' + id).then(d => normaliseReport(d.report));
    reportCache.set(id, p);
    p.catch(() => reportCache.delete(id));
    return p;
  },

  async reports(ids) {
    const out = [];
    for (let i = 0; i < ids.length; i += 6) {
      const part = await Promise.all(ids.slice(i, i + 6).map(id => api.report(id).catch(() => null)));
      out.push(...part.filter(Boolean));
    }
    return out;
  },

  async near(lat, lon, km) {
    const dLat = km / 111, dLon = km / (111 * Math.cos(lat * Math.PI / 180));
    const pins = await api.pins([lon - dLon, lat - dLat, lon + dLon, lat + dLat]);
    const dist = p => (p.lat - lat) ** 2 + ((p.lon - lon) * Math.cos(lat * Math.PI / 180)) ** 2;
    return pins.sort((a, b) => dist(a) - dist(b));
  },

  newSince(days) {
    const end = new Date(Date.now() + 86400000), start = new Date(Date.now() - days * 86400000);
    return getJson('/json/problems/new?start_date=' + isoDay(start) + '&end_date=' + isoDay(end));
  },

  fixedSince(days) {
    const end = new Date(Date.now() + 86400000), start = new Date(Date.now() - days * 86400000);
    return getJson('/json/problems/fixed?start_date=' + isoDay(start) + '&end_date=' + isoDay(end));
  },

  async categories(lat, lon) {
    const data = await getJson('/report/new/ajax?latitude=' + lat + '&longitude=' + lon);
    if (data.error) return { error: data.error, categories: [], bodies: [] };
    const cats = Object.keys(data.by_category || {}).sort((a, b) => (a === 'Other') - (b === 'Other') || a.localeCompare(b));
    return { categories: cats, bodies: data.bodies || [] };
  },

  async sendReport(fields, photos) {
    const fd = formBody(fields);
    addPhotos(fd, photos);
    const res = await fetch(API_BASE + '/report/new/mobile', { method: 'POST', body: fd, credentials: 'same-origin' });
    if (!res.ok) throw new Error('Sending failed (' + res.status + ')');
    return res.json();
  },

  // updates and sent time are not in the JSON, so read them from the old page
  async page(id) {
    const doc = htmlDoc(await getText('/report/' + id));
    const sent = clean(doc.querySelector('.council_sent_info') && doc.querySelector('.council_sent_info').textContent);
    const sm = sent.match(/^(?:Sent to|Dihantar kepada) (.+?) (less than a minute|\S+ \S+(?:, \S+ \S+)?) (?:later|kemudian)/i);
    return {
      reporter: clean(doc.querySelector('.report_meta_info') && doc.querySelector('.report_meta_info').textContent),
      sentTo: sm ? sm[1] : '',
      sentAfter: sm ? sm[2] : '',
      sent,
      updates: [...doc.querySelectorAll('.issue-list > li')].map(readUpdate)
    };
  },

  async token(path) {
    const doc = htmlDoc(await getText(path));
    const input = doc.querySelector('input[name="token"]');
    return input ? input.value : '';
  },

  async postUpdate(id, fields, photos) {
    const token = await api.token('/report/' + id);
    return postForm('/report/update', Object.assign({ id, token, submit_update: 1 }, fields), photos);
  },

  async follow(id, email) {
    const token = await api.token('/report/' + id);
    return postForm('/alert/subscribe', { token, id, type: 'updates', rznvy: email || '', alert: 1 });
  },

  async followArea(lat, lon, email) {
    const token = await api.token('/alert/list?latitude=' + lat + '&longitude=' + lon);
    return postForm('/alert/subscribe', { token, type: 'local', feed: 'local:' + lat + ':' + lon, rznvy: email || '', alert: 1 });
  },

  async me() {
    const res = await fetch(API_BASE + '/auth/ajax/check_auth', { credentials: 'same-origin' });
    if (res.status !== 200) return null;
    return res.json();
  },

  async signIn(email, password) {
    const res = await fetch(API_BASE + '/auth/ajax/sign_in', {
      method: 'POST', credentials: 'same-origin',
      body: formBody({ email, password_sign_in: password, remember_me: 1 })
    });
    return res.json();
  },

  async signOut() {
    await fetch(API_BASE + '/auth/ajax/sign_out', { credentials: 'same-origin' });
  }
};
