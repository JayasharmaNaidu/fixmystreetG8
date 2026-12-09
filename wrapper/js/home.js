{
  renderTop('');
  renderFoot();
  translatePage();
  document.getElementById('sicon').outerHTML = IC.search;
  document.getElementById('licon').outerHTML = IC.locate;

  const results = document.getElementById('results');

  function go(lat, lon, name) {
    rememberPlace(lat, lon, name || '');
    location.href = 'around.html?lat=' + lat + '&lon=' + lon + (name ? '&place=' + encodeURIComponent(name) : '');
  }

  function showError(text) {
    results.innerHTML = `<div class="msg err">${esc(text)}</div>`;
  }

  document.getElementById('search').addEventListener('submit', async e => {
    e.preventDefault();
    const q = document.getElementById('q').value.trim();
    if (!q) return showError(t('home.empty', 'Type a street name or area first.'));
    results.innerHTML = `<p class="loading">${esc(t('home.searching', 'Searching...'))}</p>`;
    try {
      const data = await api.lookup(q);
      if (data.latitude) return go(data.latitude, data.longitude, q);
      if (data.locations && data.locations.length) {
        const local = data.locations.filter(l => /Malaysia/.test(l.address));
        const list = (local.length ? local : data.locations).slice(0, 8);
        results.innerHTML = `<div class="suggest"><p>${esc(t('home.pick', 'More than one place matches. Pick one:'))}</p>${list.map((l, i) => `<button type="button" data-i="${i}">${IC.pin}<span>${esc(l.address.replace(/, Malaysia$/, ''))}</span></button>`).join('')}</div>`;
        results.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
          const l = list[+b.dataset.i];
          go(l.lat, l.long, l.address.split(',').slice(0, 2).join(','));
        }));
        return;
      }
      showError(data.error || t('home.none', 'Sorry, we could not find that place. Try a nearby street or area.'));
    } catch (err) {
      showError(t('home.down', 'Search is not working right now. Please try again.'));
    }
  });

  document.getElementById('locate').addEventListener('click', e => {
    e.preventDefault();
    if (!navigator.geolocation) return showError(t('home.nogeo', 'Your browser cannot share its location.'));
    results.innerHTML = `<p class="loading">${esc(t('home.finding', 'Finding where you are...'))}</p>`;
    navigator.geolocation.getCurrentPosition(
      p => go(p.coords.latitude.toFixed(6), p.coords.longitude.toFixed(6), ''),
      () => showError(t('home.geofail', 'We could not get your location. Type a street name instead.')),
      { timeout: 10000 }
    );
  });

  document.querySelectorAll('.quick .chip').forEach(b => b.addEventListener('click', () => go(b.dataset.lat, b.dataset.lon, b.textContent)));

  const wide = window.innerWidth > 900;
  const start = lastPlace() || KL;
  const map = baseMap('map', [start.lat, start.lon], wide ? 14 : 13, { zoomControl: wide });
  if (wide) map.panBy([-260, 0], { animate: false });
  const layer = L.layerGroup().addTo(map);

  async function loadPins() {
    try {
      const pins = (await api.pins(bboxOf(map))).slice(0, 60);
      const reports = await api.reports(pins.map(p => p.id));
      layer.clearLayers();
      reports.forEach(rp => L.marker([rp.lat, rp.lon], { icon: pinIcon(rp.status) })
        .bindPopup(`<div class="popup">${pill(rp.status)}<h4>${esc(rp.title)}</h4><div class="meta"><span>${esc(rp.category)}</span><span>${esc(ago(rp.confirmed))}</span></div><p style="margin-top:8px"><a href="report.html?id=${rp.id}">${esc(t('around.view', 'View report'))}</a></p></div>`, { closeButton: false, minWidth: 220 })
        .addTo(layer));
    } catch (err) {}
  }
  let timer;
  map.on('moveend', () => { clearTimeout(timer); timer = setTimeout(loadPins, 300); });
  loadPins();

  const fmt = n => n.toLocaleString('en-MY');
  Promise.all([api.newSince(7), api.fixedSince(30), api.newSince(365), api.fixedSince(365)]).then(([w, f, y, yf]) => {
    document.getElementById('s-week').textContent = fmt(w.length);
    document.getElementById('s-fixed').textContent = fmt(f.length);
    document.getElementById('s-year').textContent = fmt(y.length + yf.length);
  }).catch(() => {
    ['s-week', 's-fixed', 's-year'].forEach(id => { document.getElementById(id).textContent = '-'; });
  });

  (async () => {
    const box = document.getElementById('recent');
    try {
      const list = await api.newSince(60);
      const ids = list.sort((a, b) => (b.confirmed || '').localeCompare(a.confirmed || '')).slice(0, 4).map(p => p.id);
      const reports = await api.reports(ids);
      if (!reports.length) {
        box.innerHTML = `<div class="empty" style="grid-column:1/-1"><h3>${esc(t('home.noreports', 'No reports yet'))}</h3><p>${esc(t('home.first', 'Be the first to report a problem in your area.'))}</p></div>`;
        return;
      }
      box.innerHTML = reports.map(rp => `<a class="rcard card" href="report.html?id=${rp.id}"><div class="ph">${photoOrArt(rp)}${pill(rp.status)}</div><div class="bd"><h4>${esc(rp.title)}</h4><div class="meta"><span>${esc(rp.category)}</span><span>${esc(ago(rp.confirmed))}</span></div></div></a>`).join('');
    } catch (err) {
      box.innerHTML = `<div class="msg err" style="grid-column:1/-1">${esc(t('home.recentfail', 'Recent reports could not be loaded.'))}</div>`;
    }
  })();
}
