{
  renderTop('reports');
  translatePage();

  const cta = document.getElementById('cta');
  cta.insertAdjacentHTML('afterbegin', IC.plus);
  const listEl = document.getElementById('list');
  const chips = document.getElementById('chips');
  const catSel = document.getElementById('cat');
  const sortSel = document.getElementById('sort');
  const countEl = document.getElementById('count');
  const placeEl = document.getElementById('place');

  const last = lastPlace();
  const lat = +(qs('lat') || (last && last.lat) || KL.lat);
  const lon = +(qs('lon') || (last && last.lon) || KL.lon);
  const placeName = qs('place') || (!qs('lat') && last && last.name) || '';
  placeEl.textContent = placeName || t('around.thisarea', 'this area');
  if (!placeName) {
    api.closest(lat, lon).then(d => {
      const name = d.road || (d.full_address || '').split(',')[0];
      if (name) { placeEl.textContent = name; rememberPlace(lat, lon, name); }
    }).catch(() => {});
  }
  rememberPlace(lat, lon, placeName);

  const map = baseMap('map', [lat, lon], 16, { scrollWheelZoom: true });
  const layer = L.layerGroup().addTo(map);
  const markers = new Map();
  const view = { status: 'all', cat: '', sort: 'new', sel: null };
  let reports = [];
  let firstLoad = true;

  function setCta() {
    const c = map.getCenter();
    cta.href = 'new.html?lat=' + c.lat.toFixed(6) + '&lon=' + c.lng.toFixed(6);
  }

  function popupHtml(r) {
    return `<div class="popup">${pill(r.status)}<h4>${esc(r.title)}</h4><div class="meta"><span>${esc(r.category)}</span><span>${esc(ago(r.confirmed))}</span></div><p style="margin-top:8px"><a href="report.html?id=${r.id}">${esc(t('around.view', 'View report'))}</a></p></div>`;
  }

  function filtered() {
    const list = reports.filter(r => (view.status === 'all' || r.status === view.status) && (!view.cat || r.category === view.cat));
    const when = r => { const d = parsePretty(r.confirmed); return d ? d.getTime() : r.id; };
    return list.sort((a, b) => view.sort === 'new' ? when(b) - when(a) : when(a) - when(b));
  }

  function renderChips() {
    const n = s => reports.filter(r => r.status === s).length;
    const opts = [['all', reports.length], ['open', n('open')], ['progress', n('progress')], ['fixed', n('fixed')]];
    if (n('closed')) opts.push(['closed', n('closed')]);
    chips.innerHTML = opts.map(([k, c]) => `<button type="button" class="chip${view.status === k ? ' on' : ''}" data-s="${k}" aria-pressed="${view.status === k}">${esc(k === 'all' ? t('around.all', 'All') : statusText(k))}<b>${c}</b></button>`).join('');
    chips.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { view.status = b.dataset.s; render(); }));
  }

  function renderCats() {
    const cats = [...new Set(reports.map(r => r.category))].sort();
    if (view.cat && !cats.includes(view.cat)) view.cat = '';
    catSel.innerHTML = `<option value="">${esc(t('around.allcats', 'All categories'))}</option>` + cats.map(c => `<option${c === view.cat ? ' selected' : ''}>${esc(c)}</option>`).join('');
  }

  function render() {
    renderChips();
    const list = filtered();
    listEl.innerHTML = list.length
      ? list.map(r => itemHtml(r, r.id === view.sel)).join('')
      : `<div class="empty"><h3>${esc(t('around.none', 'No reports here yet'))}</h3><p>${esc(t('around.none2', 'Move the map, or be the first to report a problem here.'))}</p></div>`;
    countEl.textContent = reports.length === 1 ? t('around.one', '1 report in this area') : reports.length + ' ' + t('around.many', 'reports in this area');
    layer.clearLayers();
    markers.clear();
    list.forEach(r => {
      const m = L.marker([r.lat, r.lon], { icon: pinIcon(r.status, r.id === view.sel), zIndexOffset: r.id === view.sel ? 1000 : 0 })
        .bindPopup(popupHtml(r), { closeButton: false, minWidth: 220, autoPan: false })
        .addTo(layer);
      m.on('click', () => select(r.id, true));
      markers.set(r.id, m);
    });
    listEl.querySelectorAll('.item').forEach(el => {
      el.addEventListener('mouseenter', () => select(+el.dataset.id, false));
    });
  }

  function select(id, scroll) {
    view.sel = id;
    listEl.querySelectorAll('.item').forEach(el => el.classList.toggle('sel', +el.dataset.id === id));
    markers.forEach((m, k) => {
      const r = reports.find(x => x.id === k);
      m.setIcon(pinIcon(r.status, k === id));
      m.setZIndexOffset(k === id ? 1000 : 0);
    });
    const el = listEl.querySelector(`.item[data-id="${id}"]`);
    if (el && scroll) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  async function load() {
    setCta();
    try {
      const pins = (await api.pins(bboxOf(map))).slice(0, 80);
      reports = await api.reports(pins.map(p => p.id));
      renderCats();
      render();
    } catch (err) {
      if (firstLoad) listEl.innerHTML = `<div class="msg err" style="margin:14px">${esc(t('around.fail', 'Reports could not be loaded. Please refresh the page.'))}</div>`;
    }
    firstLoad = false;
  }

  catSel.addEventListener('change', () => { view.cat = catSel.value; render(); });
  sortSel.addEventListener('change', () => { view.sort = sortSel.value; render(); });

  let timer;
  map.on('moveend', () => { clearTimeout(timer); timer = setTimeout(load, 350); });
  load();

  let newPin = null;
  const newIcon = L.divIcon({ className: '', html: pinSvg('', true), iconSize: [40, 52], iconAnchor: [20, 52], popupAnchor: [0, -46] });
  function askNew() {
    const p = newPin.getLatLng();
    newPin.bindPopup(`<div class="popup"><h4>${esc(t('around.here', 'Report a problem at this spot?'))}</h4><p style="margin-top:10px"><a class="btn btn-sign btn-sm" href="new.html?lat=${p.lat.toFixed(6)}&lon=${p.lng.toFixed(6)}">${esc(t('nav.report', 'Report a problem'))}</a></p></div>`, { closeButton: false, autoPan: false }).openPopup();
  }
  map.on('click', e => {
    if (newPin) newPin.setLatLng(e.latlng);
    else {
      newPin = L.marker(e.latlng, { icon: newIcon, draggable: true, zIndexOffset: 2000 }).addTo(map);
      newPin.on('dragend', askNew);
    }
    askNew();
  });

  const alertForm = document.getElementById('alert-form');
  document.getElementById('alert-link').addEventListener('click', e => {
    e.preventDefault();
    alertForm.hidden = !alertForm.hidden;
    if (!alertForm.hidden) document.getElementById('alert-email').focus();
  });
  alertForm.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = document.getElementById('alert-msg');
    const c = map.getCenter();
    msg.innerHTML = `<p class="loading" style="padding:0">${esc(t('around.saving', 'Saving...'))}</p>`;
    try {
      const res = await api.followArea(c.lat.toFixed(6), c.lng.toFixed(6), document.getElementById('alert-email').value.trim());
      msg.innerHTML = res.ok
        ? `<div class="msg ok">${esc(res.confirmByEmail ? t('around.check', 'Nearly done. Check your email and click the link to start the alerts.') : t('around.done', 'Done. You will get an email when a new problem is reported near here.'))}</div>`
        : `<div class="msg err">${esc(res.errors.join(' '))}</div>`;
    } catch (err) {
      msg.innerHTML = `<div class="msg err">${esc(t('around.alertfail', 'That did not work. Please try again.'))}</div>`;
    }
  });
}
