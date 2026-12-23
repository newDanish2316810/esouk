// Admin dashboard
(function () {
  let key = sessionStorage.getItem('esoukAdminKey') || '';
  let filter = '';
  let statuses = [];

  const $ = (id) => document.getElementById(id);
  const adminApi = (path, opt = {}) => api('/api/admin' + path, { ...opt, headers: { 'x-admin-key': key } });

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
  }

  // Times are stored in UTC; show them in Indian time
  function ist(utc) {
    return new Date(utc.replace(' ', 'T') + 'Z').toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
  }

  async function login(pwd) {
    key = pwd;
    await adminApi('/check');
    sessionStorage.setItem('esoukAdminKey', key);
    $('loginBox').hidden = true;
    $('dash').hidden = false;
    $('logoutBtn').hidden = false;
    loadAll();
  }

  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('loginError').textContent = '';
    try { await login($('pwd').value); } catch (ex) { $('loginError').textContent = ex.message; }
  });

  $('logoutBtn').addEventListener('click', () => {
    sessionStorage.removeItem('esoukAdminKey');
    location.reload();
  });

  async function loadStats() {
    const s = await adminApi('/stats');
    const count = (st) => Number((s.byStatus.find((x) => x.status === st) || {}).n || 0);
    $('stats').innerHTML = `
      <div class="stat"><b>${s.today}</b><span>Today</span></div>
      <div class="stat"><b>${count('New')}</b><span>New</span></div>
      <div class="stat"><b>${count('In discussion')}</b><span>In discussion</span></div>
      <div class="stat"><b>${count('Converted')}</b><span>Converted</span></div>
      <div class="stat"><b>${s.total}</b><span>Total</span></div>`;
  }

  function renderFilters() {
    $('filters').innerHTML = ['', ...statuses]
      .map((s) => `<button class="chip ${s === filter ? 'active' : ''}" data-f="${esc(s)}">${s ? esc(s) : 'All'}</button>`)
      .join('');
  }

  async function loadList() {
    const q = filter ? '?status=' + encodeURIComponent(filter) : '';
    const r = await adminApi('/enquiries' + q);
    statuses = r.statuses;
    renderFilters();
    if (!r.enquiries.length) { $('list').innerHTML = '<div class="empty">No enquiries yet.</div>'; return; }
    $('list').innerHTML = r.enquiries.map((e) => `
      <div class="enq" data-id="${e.id}">
        <div class="enq-head">
          <div><h3>${esc(e.name)} ${e.business_name ? '&middot; ' + esc(e.business_name) : ''}</h3>
          <small>${esc(e.reference_id)} &middot; ${ist(e.created_at)}</small></div>
          <span class="badge ${esc(e.status.replace(/\s/g, ''))}">${esc(e.status)}</span>
        </div>
        <div class="enq-meta">
          <a href="tel:+91${esc(e.phone)}">📞 ${esc(e.phone)}</a>
          ${e.email ? `<a href="mailto:${esc(e.email)}">✉ ${esc(e.email)}</a>` : ''}
          <span><b>Needs:</b> ${esc(e.service)}</span>
          ${e.budget ? `<span><b>Budget:</b> ${esc(e.budget)}</span>` : ''}
        </div>
        ${e.message ? `<div class="enq-msg">${esc(e.message)}</div>` : ''}
        <div class="enq-actions">
          <select class="st">${statuses.map((s) => `<option ${s === e.status ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
          <input class="note" placeholder="Note (e.g. called, send quote Monday)" value="${esc(e.admin_note || '')}" maxlength="500">
          <button class="save">Save</button>
          <a class="wa-link" target="_blank" rel="noopener" href="https://wa.me/91${esc(e.phone)}">WhatsApp</a>
          <button class="del">Delete</button>
        </div>
      </div>`).join('');
  }

  function loadAll() {
    Promise.all([loadStats(), loadList()]).catch((ex) => {
      if (ex.status === 401) { sessionStorage.removeItem('esoukAdminKey'); location.reload(); }
      else toast(ex.message);
    });
  }

  $('filters').addEventListener('click', (e) => {
    if (!e.target.dataset || e.target.dataset.f === undefined) return;
    filter = e.target.dataset.f;
    loadList().catch((ex) => toast(ex.message));
  });

  $('list').addEventListener('click', async (e) => {
    const card = e.target.closest('.enq');
    if (!card) return;
    const id = card.dataset.id;
    try {
      if (e.target.classList.contains('save')) {
        await adminApi('/enquiries/' + id, {
          method: 'PATCH',
          body: JSON.stringify({ status: card.querySelector('.st').value, admin_note: card.querySelector('.note').value }),
        });
        toast('Saved');
        loadAll();
      } else if (e.target.classList.contains('del')) {
        if (!confirm('Delete this enquiry? This cannot be undone.')) return;
        await adminApi('/enquiries/' + id, { method: 'DELETE' });
        toast('Deleted');
        loadAll();
      }
    } catch (ex) { toast(ex.message); }
  });

  // Auto-login if the password is remembered for this browser tab
  if (key) login(key).catch(() => { sessionStorage.removeItem('esoukAdminKey'); key = ''; });
})();
