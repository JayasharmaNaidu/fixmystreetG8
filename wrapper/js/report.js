{
  renderTop('reports');
  renderFoot();
  translatePage();

  const $ = id => document.getElementById(id);
  const id = parseInt(qs('id'), 10);
  if (!id) location.replace('around.html');

  let user = null;
  let upPhotos = [];
  let mapDone = false;

  $('crumb-id').textContent = t('report.report', 'Report') + ' ' + id;
  $('ref').textContent = 'AK-' + id;
  $('follow').insertAdjacentHTML('afterbegin', IC.bell);
  $('abuse').href = classicUrl('/contact?id=' + id);

  if (qs('new')) {
    $('flash').innerHTML = `<div class="msg ok flash">${esc(t('report.thanks', 'Thank you. Your report is live and has been sent to the council.'))}</div>`;
  }

  function fullPhoto(url) {
    return url.replace(/\.(jpe?g|png|gif)(\?|$)/, '.full.$1$2');
  }

  function paras(text) {
    return (text || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('');
  }

  function longDate(pp) {
    const d = parsePretty(pp);
    if (!d) return pp || '';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });
  }

  function reporterName(meta) {
    const m = (meta || '').match(/ by (.+?) at \d/);
    return m ? m[1] : '';
  }

  function colourFor(name) {
    const cols = ['#7c8aa0', '#3d7a8c', '#8c6a3d', '#5b6fb0', '#8a4f7d', '#4f8a5b'];
    let h = 0;
    for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 997;
    return cols[h % cols.length];
  }

  function renderHead(rp) {
    document.title = rp.title + ' | AduanKu';
    const extra = (rp.status === 'progress' || rp.status === 'closed') && rp.stateText && rp.stateText !== statusText(rp.status) ? `<span>${esc(rp.stateText)}</span>` : '';
    $('head-meta').innerHTML = pill(rp.status) + `<span>${esc(rp.category)}</span>` + extra;
    $('title').textContent = rp.title;
    const who = reporterName(rp.meta);
    $('byline').textContent = who
      ? t('report.by', 'Reported by') + ' ' + who + ', ' + longDate(rp.confirmed)
      : t('report.anon', 'Reported anonymously') + ', ' + longDate(rp.confirmed);
  }

  function renderGallery(rp) {
    const g = $('gallery');
    const ph = rp.photos.slice(0, 3);
    g.className = 'gallery' + (ph.length === 2 ? ' two' : ph.length < 2 ? ' one' : '');
    g.innerHTML = ph.length
      ? ph.map((src, i) => `<div><a href="${esc(fullPhoto(src))}" target="_blank" rel="noopener"><img src="${esc(i ? src : fullPhoto(src))}" alt="${esc(t('report.photo', 'Photo of the problem'))}"></a></div>`).join('')
      : `<div>${art(catKind(rp.category), (rp.id % 13) + 1)}</div>`;
    if (!ph.length) g.style.height = '260px';
  }

  function renderTrack(rp, pg) {
    const fixed = rp.status === 'fixed';
    const closed = rp.status === 'closed';
    const council = pg.updates.filter(u => u.council && u.when);
    const lastCouncil = council.length ? council[council.length - 1].when : '';
    const lastAny = pg.updates.length ? pg.updates[pg.updates.length - 1].when : '';
    const steps = [
      { cls: 'done', label: t('track.reported', 'Reported'), sub: shortDate(rp.confirmed) },
      pg.sentTo
        ? { cls: 'done', label: t('track.sent', 'Sent to council'), sub: pg.sentAfter + ' ' + t('track.later', 'later') }
        : { cls: rp.status === 'open' ? 'now' : 'done', label: t('track.sent', 'Sent to council'), sub: t('track.waiting', 'Waiting') },
      closed
        ? { cls: 'done', label: rp.stateText, sub: lastCouncil ? shortDate(lastCouncil) : '' }
        : rp.status === 'progress'
          ? { cls: 'now', label: rp.stateText || t('status.progress', 'In progress'), sub: lastCouncil ? shortDate(lastCouncil) : '' }
          : { cls: fixed ? 'done' : '', label: t('status.progress', 'In progress'), sub: fixed ? '' : t('track.notyet', 'Not yet') },
      { cls: fixed ? 'done' : '', label: t('status.fixed', 'Fixed'), sub: fixed ? shortDate(lastAny || rp.confirmed) : closed ? t('track.closed', 'Closed') : t('track.notyet', 'Not yet') }
    ];
    $('track').innerHTML = steps.map(s => `<div class="tk ${s.cls}"><i>${s.cls === 'done' ? IC.check : ''}</i><b>${esc(s.label)}</b>${esc(s.sub)}</div>`).join('');
  }

  function renderFacts(rp, pg) {
    const last = pg.updates.length ? pg.updates[pg.updates.length - 1].when : rp.confirmed;
    $('desc').innerHTML = paras(rp.detail);
    $('facts').innerHTML = `<div><small>${esc(t('report.category', 'Category'))}</small><span>${esc(rp.category)}</span></div>
      <div><small>${esc(t('report.sentto', 'Sent to'))}</small><span>${esc(pg.sentTo || t('report.notsent', 'Not sent yet'))}</span></div>
      <div><small>${esc(t('report.last', 'Last update'))}</small><span>${esc(ago(last))}</span></div>`;
  }

  function updateHtml(u) {
    const name = u.who || t('report.anonymous', 'Anonymous');
    const dot = u.council
      ? `<div class="dot council">${esc(initials(name).slice(0, 2))}</div>`
      : `<div class="dot" style="background:${colourFor(name)}">${esc(u.who ? initials(name) : '?')}</div>`;
    const photos = u.photos && u.photos.length
      ? `<div class="up-photos">${u.photos.map(src => `<a href="${esc(fullPhoto(src))}" target="_blank" rel="noopener"><img src="${esc(src)}" alt=""></a>`).join('')}</div>`
      : '';
    const body = paras(u.text) || `<p class="state-note">${esc(u.meta)}</p>`;
    return `<div class="up">${dot}
      <div class="up-head"><b>${esc(name)}</b>${u.council ? `<span class="tag">${esc(t('report.council', 'Council'))}</span>` : ''}<span>${esc(shortDate(u.when))}</span></div>
      <div class="up-body${u.council ? ' council' : ''}">${body}${photos}</div></div>`;
  }

  function renderUpdates(rp, pg) {
    const first = {
      who: reporterName(rp.meta),
      text: rp.photos.length
        ? t('report.firstp', 'Reported this problem with') + ' ' + rp.photos.length + ' ' + (rp.photos.length === 1 ? t('report.photo1', 'photo') : t('report.photos', 'photos')) + '.'
        : t('report.first', 'Reported this problem.'),
      when: rp.confirmed,
      photos: []
    };
    const list = pg.updates.slice().reverse().concat(first);
    $('updates').innerHTML = list.map(updateHtml).join('');
    const n = pg.updates.length;
    $('up-count').textContent = n === 1 ? t('report.one', '1 update') : n + ' ' + t('report.many', 'updates');
  }

  function renderMap(rp) {
    if (mapDone) return;
    mapDone = true;
    const map = baseMap('minimap', [rp.lat, rp.lon], 17, { zoomControl: false });
    L.marker([rp.lat, rp.lon], { icon: pinIcon(rp.status, true) }).addTo(map);
    const around = 'around.html?lat=' + rp.lat + '&lon=' + rp.lon;
    $('crumb').href = around;
    $('addr2').innerHTML = `<a href="${around}">${esc(t('report.seemap', 'See other reports on the map'))}</a>`;
    api.closest(rp.lat, rp.lon).then(d => {
      const road = d.road || '';
      $('addr').textContent = d.full_address || road || rp.lat.toFixed(5) + ', ' + rp.lon.toFixed(5);
      if (road) $('crumb').textContent = t('report.near', 'Reports near') + ' ' + road;
    }).catch(() => { $('addr').textContent = rp.lat.toFixed(5) + ', ' + rp.lon.toFixed(5); });
  }

  function renderNear(rp) {
    api.near(rp.lat, rp.lon, 2)
      .then(pins => api.reports(pins.filter(p => p.id !== id).slice(0, 4).map(p => p.id)))
      .then(list => {
        $('near').innerHTML = list.length ? list.map(r => itemHtml(r)).join('') : `<p class="empty" style="padding:16px 10px">${esc(t('report.nonear', 'No other problems nearby.'))}</p>`;
      })
      .catch(() => { $('near').innerHTML = `<p class="empty" style="padding:16px 10px">${esc(t('report.nonear', 'No other problems nearby.'))}</p>`; });
  }

  function notFound(err) {
    const gone = err && err.status === 410;
    $('page').innerHTML = `<div class="finish"><h1>${esc(gone ? t('report.gone', 'This report has been removed') : t('report.missing', 'We could not find that report'))}</h1>
      <p>${esc(t('report.missingd', 'Check the link, or look for the problem on the map.'))}</p>
      <div class="actions"><a class="btn btn-navy" href="around.html">${esc(t('nav.reports', 'All reports'))}</a></div></div>`;
  }

  let loadNo = 0;
  async function load(fresh) {
    const mine = ++loadNo;
    try {
      const [rp, pg] = await Promise.all([api.report(id, fresh), api.page(id)]);
      if (mine !== loadNo) return rp;
      renderHead(rp);
      renderGallery(rp);
      renderTrack(rp, pg);
      renderFacts(rp, pg);
      renderUpdates(rp, pg);
      renderMap(rp);
      return rp;
    } catch (err) {
      notFound(err);
      return null;
    }
  }

  function renderUpPhotos() {
    const box = $('up-photos');
    box.innerHTML = upPhotos.map((p, i) => `<div class="ph-tile"><img src="${p.url}" alt=""><button type="button" class="x" data-i="${i}" aria-label="Remove photo" style="border:0;cursor:pointer">&times;</button></div>`).join('')
      + (upPhotos.length < 3 ? `<label class="drop" style="aspect-ratio:auto;min-height:72px;flex-direction:row">${IC.camera}<span>${esc(t('report.addphoto', 'Add a photo'))}</span><input type="file" accept="image/*" multiple id="up-file"></label>` : '');
    box.querySelectorAll('.x').forEach(b => b.addEventListener('click', () => {
      URL.revokeObjectURL(upPhotos[+b.dataset.i].url);
      upPhotos.splice(+b.dataset.i, 1);
      renderUpPhotos();
    }));
    const input = $('up-file');
    if (input) input.addEventListener('change', async () => {
      for (const f of [...input.files].slice(0, 3 - upPhotos.length)) {
        if (!/^image\//.test(f.type)) continue;
        try {
          const blob = await shrinkPhoto(f);
          upPhotos.push({ blob, url: URL.createObjectURL(blob) });
        } catch (e) { toast(t('new.badphoto', 'That photo could not be read.'), 'err'); }
      }
      renderUpPhotos();
    });
  }

  function renderWho() {
    $('up-who').innerHTML = user && user.name
      ? `<p class="small muted" style="margin-top:12px">${esc(t('report.postingas', 'Posting as'))} <b>${esc(user.name)}</b></p>`
      : user
      ? `<div class="field" style="margin-top:16px"><label class="lbl" for="up-name">${esc(t('new.name', 'Full name'))}</label><input class="input" id="up-name" autocomplete="name"><div class="field-err" id="err-name"></div></div>`
      : `<div class="row2" style="margin-top:16px">
          <div class="field"><label class="lbl" for="up-name">${esc(t('new.name', 'Full name'))}</label><input class="input" id="up-name" autocomplete="name"><div class="field-err" id="err-name"></div></div>
          <div class="field"><label class="lbl" for="up-email">${esc(t('new.email', 'Email'))}</label><input class="input" id="up-email" type="email" autocomplete="email"><div class="field-err" id="err-email"></div></div>
        </div>
        <label class="check"><input type="checkbox" id="up-show" checked><span>${esc(t('new.showname', 'Show my name on this report'))}</span></label>`;
    $('follow-email-row').style.display = user ? 'none' : '';
  }

  function fieldErr(key, text) {
    const el = $('err-' + key);
    if (el) el.textContent = text;
  }

  $('up-form').addEventListener('submit', async e => {
    e.preventDefault();
    document.querySelectorAll('#up-form .field-err').forEach(x => { x.textContent = ''; });
    $('up-msg').innerHTML = '';
    const text = $('up-text').value.trim();
    let ok = true;
    if (!text) { fieldErr('update', t('report.e.text', 'Write your update first.')); ok = false; }
    const fields = { update: text, fixed: $('up-fixed').checked ? 1 : null, add_alert: 1, may_show_name: 1 };
    fields.name = user && user.name ? user.name : $('up-name').value.trim();
    if (!fields.name) { fieldErr('name', t('new.e.name', 'Enter your name.')); ok = false; }
    if (!user) {
      fields.username = $('up-email').value.trim();
      if (!$('up-show').checked) delete fields.may_show_name;
      if (!/^\S+@\S+\.\S+$/.test(fields.username)) { fieldErr('email', t('new.e.email', 'Enter a valid email address.')); ok = false; }
    }
    if (!ok) return;
    const btn = $('up-send');
    btn.disabled = true;
    try {
      const res = await api.postUpdate(id, fields, upPhotos.map(p => p.blob));
      if (!res.ok) {
        $('up-msg').innerHTML = `<div class="msg err">${esc(res.errors.join(' '))}</div>`;
      } else {
        $('up-text').value = '';
        $('up-fixed').checked = false;
        upPhotos.forEach(p => URL.revokeObjectURL(p.url));
        upPhotos = [];
        renderUpPhotos();
        if (res.confirmByEmail) {
          $('up-msg').innerHTML = `<div class="msg info">${esc(t('report.checkmail', 'Nearly done. Check your email and click the link to publish your update.'))}</div>`;
        } else {
          toast(t('report.posted', 'Your update is posted.'));
          await load(true);
        }
      }
    } catch (err) {
      $('up-msg').innerHTML = `<div class="msg err">${esc(t('report.e.post', 'Your update could not be sent. Please try again.'))}</div>`;
    }
    btn.disabled = false;
  });

  $('follow-form').addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('follow-msg');
    msg.innerHTML = '';
    const email = $('follow-email').value.trim();
    if (!user && !/^\S+@\S+\.\S+$/.test(email)) {
      msg.innerHTML = `<div class="msg err" style="margin:0 0 12px">${esc(t('new.e.email', 'Enter a valid email address.'))}</div>`;
      return;
    }
    $('follow').disabled = true;
    try {
      const res = await api.follow(id, email);
      msg.innerHTML = res.ok
        ? `<div class="msg ok" style="margin:0 0 12px">${esc(res.confirmByEmail ? t('report.followcheck', 'Nearly done. Check your email and click the link to start the alerts.') : t('report.followdone', 'Done. We will email you when this report is updated.'))}</div>`
        : `<div class="msg err" style="margin:0 0 12px">${esc(res.errors.join(' '))}</div>`;
    } catch (err) {
      msg.innerHTML = `<div class="msg err" style="margin:0 0 12px">${esc(t('around.alertfail', 'That did not work. Please try again.'))}</div>`;
    }
    $('follow').disabled = false;
  });

  $('share').addEventListener('click', async e => {
    e.preventDefault();
    const url = location.href.replace(/[?&]new=1/, '');
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); } catch (err) {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast(t('report.copied', 'Link copied.'));
    } catch (err) {
      prompt(t('report.copy', 'Copy this link'), url);
    }
  });

  document.addEventListener('user', e => {
    user = e.detail;
    renderWho();
  });

  renderWho();
  renderUpPhotos();
  load(false).then(rp => { if (rp) renderNear(rp); });
}
