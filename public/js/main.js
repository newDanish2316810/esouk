// Home page: menu, scroll effects, enquiry form
(function () {
  // Header background after scrolling
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const menuBtn = document.getElementById('menuBtn');
  const links = document.getElementById('navLinks');
  menuBtn.addEventListener('click', () => {
    links.classList.toggle('open');
    nav.classList.toggle('menu-open');
  });
  links.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') { links.classList.remove('open'); nav.classList.remove('menu-open'); }
  });

  // Fade sections in as they scroll into view
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('show'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  document.getElementById('year').textContent = new Date().getFullYear();

  // Form dropdowns from the server
  const serviceSel = document.getElementById('serviceSelect');
  const budgetSel = document.getElementById('budgetSelect');
  api('/api/settings').then((s) => {
    s.services.forEach((x) => serviceSel.insertAdjacentHTML('beforeend', `<option>${esc(x)}</option>`));
    s.budgets.forEach((x) => budgetSel.insertAdjacentHTML('beforeend', `<option>${esc(x)}</option>`));
  });

  // Buttons like "Start my website" pre-select the service
  document.querySelectorAll('[data-service]').forEach((b) =>
    b.addEventListener('click', () => { serviceSel.value = b.dataset.service; })
  );

  // Submit enquiry
  const form = document.getElementById('enquiryForm');
  const err = document.getElementById('formError');
  const btn = document.getElementById('submitBtn');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.textContent = '';
    const data = Object.fromEntries(new FormData(form));
    if (!data.name.trim()) return (err.textContent = 'Please enter your name.');
    if (!/^(\+?91|0)?[6-9]\d{9}$/.test(data.phone.replace(/[\s-]/g, ''))) return (err.textContent = 'Please enter a valid 10-digit mobile number.');
    if (!data.service) return (err.textContent = 'Please choose what you need.');

    btn.disabled = true;
    btn.textContent = 'Sending...';
    try {
      const r = await api('/api/enquiries', { method: 'POST', body: JSON.stringify(data) });
      document.getElementById('refId').textContent = r.reference_id;
      document.getElementById('formFields').hidden = true;
      document.getElementById('thanks').hidden = false;
      form.reset();
    } catch (ex) {
      err.textContent = ex.message;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Send enquiry';
    }
  });

  document.getElementById('againBtn').addEventListener('click', () => {
    document.getElementById('thanks').hidden = true;
    document.getElementById('formFields').hidden = false;
  });
})();
