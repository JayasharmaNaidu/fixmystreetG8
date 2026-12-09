{
  renderTop('');
  renderFoot();
  translatePage();

  const next = qs('next') || '';
  const back = /^[a-z]+\.html(\?[^\s]*)?$/i.test(next) ? next : 'index.html';
  document.getElementById('by-email').href = classicUrl('/auth');

  document.addEventListener('user', e => { if (e.detail) location.replace(back); });

  document.getElementById('form').addEventListener('submit', async e => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const msg = document.getElementById('msg');
    document.getElementById('err-email').textContent = '';
    document.getElementById('err-password').textContent = '';
    msg.innerHTML = '';
    let ok = true;
    if (!/^\S+@\S+\.\S+$/.test(email)) { document.getElementById('err-email').textContent = t('new.e.email', 'Enter a valid email address.'); ok = false; }
    if (!password) { document.getElementById('err-password').textContent = t('signin.e.pw', 'Enter your password.'); ok = false; }
    if (!ok) return;
    const btn = document.getElementById('go');
    btn.disabled = true;
    try {
      const res = await api.signIn(email, password);
      if (res.error) {
        msg.innerHTML = `<div class="msg err" style="margin:0 0 16px">${esc(t('signin.e.wrong', 'That email and password do not match. Please try again.'))}</div>`;
      } else {
        location.replace(back);
        return;
      }
    } catch (err) {
      msg.innerHTML = `<div class="msg err" style="margin:0 0 16px">${esc(t('signin.e.down', 'Sign in is not working right now. Please try again.'))}</div>`;
    }
    btn.disabled = false;
  });
}
