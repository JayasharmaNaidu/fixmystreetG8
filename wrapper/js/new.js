{
  const last = lastPlace();
  if (!qs('lat') && !last) location.replace('index.html');

  renderTop('');
  translatePage();
  document.getElementById('d1').innerHTML = IC.check.replace('<svg', '<svg width="14" height="14"');
  document.getElementById('n1').outerHTML = IC.lock;
  document.getElementById('send').insertAdjacentHTML('beforeend', IC.arrow);

  const pos = { lat: +(qs('lat') || last.lat), lon: +(qs('lon') || last.lon) };
  const catsEl = document.getElementById('cats');
  const photosEl = document.getElementById('photos');
  const whoEl = document.getElementById('who');
  const formMsg = document.getElementById('form-msg');
  const photos = [];
  let category = '';
  let covered = false;
  let signedIn = null;

  document.getElementById('back').href = 'around.html?lat=' + pos.lat + '&lon=' + pos.lon;

  const map = baseMap('minimap', [pos.lat, pos.lon], 17, { zoomControl: false });
  const pin = L.marker([pos.lat, pos.lon], { icon: L.divIcon({ className: '', html: pinSvg('', true), iconSize: [40, 52], iconAnchor: [20, 52] }), draggable: true }).addTo(map);
  pin.on('dragend', () => {
    const p = pin.getLatLng();
    pos.lat = +p.lat.toFixed(6);
    pos.lon = +p.lng.toFixed(6);
    map.panTo(p);
    loadPlace();
  });

  function loadPlace() {
    const addr = document.getElementById('addr');
    api.closest(pos.lat, pos.lon)
      .then(d => { addr.textContent = d.full_address || d.road || t('new.pinned', 'Pinned location'); })
      .catch(() => { addr.textContent = t('new.pinned', 'Pinned location'); });
    api.categories(pos.lat, pos.lon).then(renderCategories).catch(() => {
      covered = false;
      catsEl.innerHTML = '';
      formMsg.innerHTML = `<div class="msg err">${esc(t('new.catfail', 'Categories could not be loaded. Please refresh the page.'))}</div>`;
    });
  }

  function renderCategories(data) {
    const bodiesEl = document.getElementById('bodies');
    covered = !data.error && data.categories.length > 0;
    if (!covered) {
      catsEl.innerHTML = '';
      bodiesEl.innerHTML = `<p class="small">${esc(t('new.nobody', 'No council covers this spot yet.'))}</p>`;
      formMsg.innerHTML = `<div class="msg err">${esc(data.error || t('new.notcovered', 'AduanKu cannot send reports from this spot yet. Try moving the pin.'))}</div>`;
      return;
    }
    formMsg.innerHTML = '';
    if (!data.categories.includes(category)) category = '';
    catsEl.innerHTML = data.categories.map(c => `<button type="button" class="cat${c === category ? ' on' : ''}" role="radio" aria-checked="${c === category}" data-c="${esc(c)}">${CAT_ICON[catKind(c)]}${esc(c)}</button>`).join('');
    catsEl.querySelectorAll('.cat').forEach(b => b.addEventListener('click', () => {
      category = b.dataset.c;
      catsEl.querySelectorAll('.cat').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
      document.getElementById('err-category').textContent = '';
    }));
    bodiesEl.innerHTML = data.bodies.map(name => `<div class="crest">${esc(initials(name).slice(0, 4))}</div><div><b style="font-family:var(--head)">${esc(name)}</b></div>`).join('');
  }

  function renderPhotos() {
    photosEl.innerHTML = photos.map((p, i) => `<div class="ph-tile"><img src="${p.url}" alt=""><button type="button" class="x" data-i="${i}" aria-label="Remove photo" style="border:0;cursor:pointer">&times;</button></div>`).join('')
      + (photos.length < 3 ? `<label class="drop">${IC.camera}<span>${esc(t('new.addphoto', 'Add a photo'))}</span><span class="small muted" style="font-weight:500">JPG or PNG</span><input type="file" accept="image/*" multiple id="file"></label>` : '');
    photosEl.querySelectorAll('.x').forEach(b => b.addEventListener('click', () => {
      URL.revokeObjectURL(photos[+b.dataset.i].url);
      photos.splice(+b.dataset.i, 1);
      renderPhotos();
    }));
    const input = document.getElementById('file');
    if (input) input.addEventListener('change', async () => {
      const err = document.getElementById('err-photo');
      err.textContent = '';
      for (const f of [...input.files].slice(0, 3 - photos.length)) {
        if (!/^image\//.test(f.type)) { err.textContent = t('new.notimage', 'That file is not a photo.'); continue; }
        try {
          const blob = await shrinkPhoto(f);
          photos.push({ blob, url: URL.createObjectURL(blob) });
        } catch (e) { err.textContent = t('new.badphoto', 'That photo could not be read.'); }
      }
      renderPhotos();
    });
  }

  function renderWho(user) {
    signedIn = user;
    const step3 = document.getElementById('step3');
    step3.style.display = step3.nextElementSibling.style.display = user ? 'none' : '';
    whoEl.innerHTML = user
      ? `<h3>${esc(t('new.you', 'Your details'))}</h3><p class="muted" style="margin-bottom:16px">${user.name ? esc(t('new.signedas', 'You are signed in as')) + ' <b>' + esc(user.name) + '</b>. ' : ''}${esc(t('new.straight', 'Your report goes to the council straight away.'))}</p>
         ${user.name ? '' : `<div class="field"><label class="lbl" for="name">${esc(t('new.name', 'Full name'))}</label><input class="input" id="name" autocomplete="name"><div class="field-err" id="err-name"></div></div>`}
         <label class="check"><input type="checkbox" id="show" checked><span>${esc(t('new.showname', 'Show my name on this report'))}</span></label>`
      : `<h3>${esc(t('new.you', 'Your details'))}</h3><p class="muted">${esc(t('new.youd', 'We email you a link to confirm the report. Your email and phone number are never shown on the site.'))}</p>
        <div class="row2">
          <div class="field"><label class="lbl" for="name">${esc(t('new.name', 'Full name'))}</label><input class="input" id="name" autocomplete="name"><div class="field-err" id="err-name"></div></div>
          <div class="field"><label class="lbl" for="email">${esc(t('new.email', 'Email'))}</label><input class="input" id="email" type="email" autocomplete="email"><div class="field-err" id="err-email"></div></div>
        </div>
        <div class="field"><label class="lbl" for="phone">${esc(t('new.phone', 'Phone (optional)'))}</label><input class="input" id="phone" type="tel" autocomplete="tel" placeholder="${esc(t('new.phoneph', 'For the council to call you if needed'))}"><div class="field-err" id="err-phone"></div></div>
        <label class="check"><input type="checkbox" id="show" checked><span>${esc(t('new.showname', 'Show my name on this report'))}</span></label>`;
  }

  function setErr(field, text) {
    const map = { username: 'email', email: 'email', name: 'name', title: 'title', detail: 'detail', category: 'category', photo: 'photo', phone: 'phone' };
    const key = map[field];
    const el = key && document.getElementById('err-' + key);
    if (el) {
      el.textContent = text;
      const input = document.getElementById(key);
      if (input) input.classList.add('bad');
      return true;
    }
    return false;
  }

  function clearErrs() {
    document.querySelectorAll('.field-err').forEach(e => { e.textContent = ''; });
    document.querySelectorAll('.bad').forEach(e => e.classList.remove('bad'));
    formMsg.innerHTML = '';
  }

  function check() {
    let ok = true;
    const need = (cond, field, text) => { if (!cond) { setErr(field, text); ok = false; } };
    need(category, 'category', t('new.e.cat', 'Choose a category.'));
    need(document.getElementById('title').value.trim(), 'title', t('new.e.title', 'Give the problem a short title.'));
    need(document.getElementById('detail').value.trim(), 'detail', t('new.e.detail', 'Say what is wrong.'));
    if (!signedIn || !signedIn.name) need(document.getElementById('name').value.trim(), 'name', t('new.e.name', 'Enter your name.'));
    if (!signedIn) {
      need(/^\S+@\S+\.\S+$/.test(document.getElementById('email').value.trim()), 'email', t('new.e.email', 'Enter a valid email address.'));
    }
    return ok;
  }

  document.getElementById('form').addEventListener('submit', async e => {
    e.preventDefault();
    clearErrs();
    if (!covered) return;
    if (!check()) {
      const first = document.querySelector('.field-err:not(:empty)');
      if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    const send = document.getElementById('send');
    send.disabled = true;
    send.firstElementChild.textContent = t('new.sending', 'Sending...');
    const fields = {
      lat: pos.lat,
      lon: pos.lon,
      pc: (last && last.name) || '',
      category,
      title: document.getElementById('title').value.trim(),
      detail: document.getElementById('detail').value.trim(),
      may_show_name: document.getElementById('show').checked ? 1 : null
    };
    fields.name = signedIn && signedIn.name ? signedIn.name : document.getElementById('name').value.trim();
    if (!signedIn) {
      fields.email = document.getElementById('email').value.trim();
      fields.phone = document.getElementById('phone').value.trim();
    }
    try {
      const res = await api.sendReport(fields, photos.map(p => p.blob));
      if (res.success && res.report) {
        location.href = 'report.html?id=' + res.report + '&new=1';
        return;
      }
      if (res.success) {
        try { sessionStorage.setItem('aduanku-sent', fields.email || ''); } catch (err) {}
        location.href = 'sent.html';
        return;
      }
      const errors = typeof res.errors === 'object' ? res.errors : { form: res.errors || t('new.e.unknown', 'Something went wrong.') };
      const rest = Object.entries(errors).filter(([k, v]) => !setErr(k, v)).map(([, v]) => v);
      if (rest.length) formMsg.innerHTML = `<div class="msg err">${esc(rest.join(' '))}</div>`;
      const first = document.querySelector('.field-err:not(:empty), #form-msg .msg');
      if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
    } catch (err) {
      formMsg.innerHTML = `<div class="msg err">${esc(t('new.e.down', 'Your report could not be sent. Please try again.'))}</div>`;
      formMsg.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    send.disabled = false;
    send.firstElementChild.textContent = t('new.send', 'Send report');
  });

  renderWho(null);
  document.addEventListener('user', e => { if (e.detail) renderWho(e.detail); });
  renderPhotos();
  loadPlace();
}
