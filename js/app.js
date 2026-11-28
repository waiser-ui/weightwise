/* ==========================================================
   VitaHue - shared script (all pages)
   Pages are chosen with <body data-page="...">
   Data is kept in localStorage (no backend); session in sessionStorage.
   ========================================================== */

/* ---------- Helpers ---------- */
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
};
const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' });

/* ---------- BMI logic ---------- */
const CATS = [
  { max: 18.5, label: 'Underweight', cls: 'info',    tip: 'Consider eating more nutrient-rich food and see a health professional if unsure.' },
  { max: 25,   label: 'Normal',      cls: 'success', tip: 'Great, you are in the healthy range. Keep up your habits.' },
  { max: 30,   label: 'Overweight',  cls: 'warning', tip: 'Small steady changes in food and activity can bring your BMI down.' },
  { max: 999,  label: 'Obese',       cls: 'danger',  tip: 'Please talk to a doctor or dietitian about a safe plan.' }
];
const calcBMI = (kg, cm) => +(kg / ((cm / 100) ** 2)).toFixed(1);
const catOf = (bmi) => CATS.find((c) => bmi < c.max);
const badge = (bmi) => { const c = catOf(bmi); return `<span class="badge text-bg-${c.cls}">${c.label}</span>`; };

/* ---------- Auth (simulated) ---------- */
const DEMO = { username: 'demo', password: 'demo123', name: 'Demo User' };   // hardcoded credentials
const getUsers = () => store.get('bmi_users', []);
const currentUser = () => {
  const u = sessionStorage.getItem('bmi_session');
  return u ? [DEMO, ...getUsers()].find((x) => x.username === u) : null;
};

/* ---------- Records (per user) ---------- */
const recKey = (u) => 'bmi_rec_' + u.username;
function getRecords(u) {
  let r = store.get(recKey(u), null);
  if (r === null) { r = u.username === 'demo' ? seedDemo() : []; store.set(recKey(u), r); }
  return r.sort((a, b) => a.date.localeCompare(b.date));
}
function seedDemo() {                       // sample data so the demo account has a chart
  return [[150,78.2],[120,77.1],[90,75.8],[60,74.9],[30,73.8],[0,72.9]].map(([d, w], i) => {
    const dt = new Date(); dt.setDate(dt.getDate() - d);
    return { id: 's' + i, date: dt.toISOString().slice(0, 10), weight: w, height: 170, bmi: calcBMI(w, 170),
             note: i === 0 ? 'Starting point' : '' };
  });
}

/* ---------- Layout: shared navbar + footer ---------- */
function renderLayout(user, page) {
  const links = [['dashboard','Dashboard','speedometer2'],['calculator','Calculator','calculator'],
                 ['records','Records','table'],['guide','Health Guide','book']];
  $('#navbar').innerHTML = `
  <nav class="navbar navbar-expand-md navbar-dark app-nav sticky-top"><div class="container">
    <a class="navbar-brand brand-font" href="dashboard.html"><i class="bi bi-heart-pulse-fill me-2"></i>Vita<span class="hue">Hue</span></a>
    <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#navMenu" aria-label="Toggle menu"><span class="navbar-toggler-icon"></span></button>
    <div class="collapse navbar-collapse" id="navMenu">
      <ul class="navbar-nav me-auto">
        ${links.map(([p, t, i]) => `<li class="nav-item"><a class="nav-link ${p === page ? 'active' : ''}" href="${p}.html"><i class="bi bi-${i} me-1"></i>${t}</a></li>`).join('')}
      </ul>
      <span class="text-white-50 small me-md-3 my-2 my-md-0">Hi, ${esc(user.name)}</span>
      <button id="logout" class="btn btn-outline-light btn-sm">Log out</button>
    </div></div></nav>`;
  $('#footer').innerHTML = `
  <footer class="footer mt-5 py-4"><div class="container d-flex flex-wrap justify-content-between gap-2">
    <div><strong class="text-white">VitaHue</strong><br>IMS566 Advanced Web Design, Individual Project</div>
    <div>Built with Bootstrap 5 and Chart.js<br>&copy; ${new Date().getFullYear()} All rights reserved.
      BMI is a screening guide, not medical advice.</div>
    <nav aria-label="Footer">${links.map(([p, t]) => `<a class="me-3" href="${p}.html">${t}</a>`).join('')}</nav>
  </div></footer>`;
  $('#logout').onclick = () => { sessionStorage.removeItem('bmi_session'); location.href = 'index.html'; };
}

/* ---------- Page: login / register ---------- */
function showAlert(sel, msg, type = 'danger') {
  const a = $(sel); a.className = `alert alert-${type}`; a.textContent = msg;
}
function initLogin() {
  $('#loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = $('#lUser').value.trim(), p = $('#lPass').value;
    if (!u || !p) return showAlert('#loginAlert', 'Please enter both username and password.');
    const user = [DEMO, ...getUsers()].find((x) => x.username.toLowerCase() === u.toLowerCase() && x.password === p);
    if (!user) { $('#lPass').classList.add('is-invalid'); return showAlert('#loginAlert', 'Invalid username or password. Try again.'); }
    sessionStorage.setItem('bmi_session', user.username);
    location.href = 'dashboard.html';
  });
  $('#regForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#rName').value.trim(), username = $('#rUser').value.trim(), p = $('#rPass').value, p2 = $('#rPass2').value;
    let err = '';
    if (!name) err = 'Please enter your full name.';
    else if (username.length < 3) err = 'Username must be at least 3 characters.';
    else if (p.length < 6) err = 'Password must be at least 6 characters.';
    else if (p !== p2) err = 'Passwords do not match.';
    else if ([DEMO, ...getUsers()].some((x) => x.username.toLowerCase() === username.toLowerCase())) err = 'That username is already taken.';
    if (err) return showAlert('#regAlert', err);
    store.set('bmi_users', [...getUsers(), { name, username, password: p }]);
    e.target.reset();
    bootstrap.Tab.getOrCreateInstance($('#tab-login')).show();
    showAlert('#loginAlert', 'Account created. You can log in now.', 'success');
  });
}

/* ---------- Page: dashboard ---------- */
function initDashboard(user) {
  const recs = getRecords(user);
  if (!recs.length) { $('#dash').classList.add('d-none'); $('#emptyMsg').classList.remove('d-none'); return; }
  const last = recs[recs.length - 1], first = recs[0], diff = +(last.weight - first.weight).toFixed(1);
  const c = catOf(last.bmi);
  $('#sBmi').textContent = last.bmi;
  $('#sCat').textContent = c.label; $('#sCat').className = `badge fs-6 text-bg-${c.cls}`;
  $('#sWt').textContent = last.weight + ' kg';
  $('#sChg').textContent = (diff > 0 ? '+' : '') + diff + ' kg';
  const pos = Math.min(100, Math.max(0, ((last.bmi - 15) / 25) * 100));   // scale runs 15 to 40
  $('#marker').style.left = pos + '%'; $('#markerTxt').textContent = last.bmi;
  new Chart($('#bmiChart'), {
    type: 'line',
    data: {
      labels: recs.map((r) => fmtDate(r.date)),
      datasets: [
        { label: 'BMI', data: recs.map((r) => r.bmi), borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,.2)', fill: true, tension: .3, pointRadius: 5 },
        { label: 'Healthy max (24.9)', data: recs.map(() => 24.9), borderColor: '#f97316', borderDash: [6, 4], pointRadius: 0 },
        { label: 'Healthy min (18.5)', data: recs.map(() => 18.5), borderColor: '#0ea5e9', borderDash: [6, 4], pointRadius: 0 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false,
      scales: { y: { suggestedMin: 16, suggestedMax: 32, title: { display: true, text: 'BMI (kg/m²)' } } } }
  });
}

/* ---------- Page: calculator ---------- */
function initCalculator(user) {
  const recs = getRecords(user);
  $('#cDate').value = new Date().toISOString().slice(0, 10);
  if (recs.length) $('#cHt').value = recs[recs.length - 1].height;      // reuse last height
  $('#bmiForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const date = $('#cDate').value, w = parseFloat($('#cWt').value), h = parseFloat($('#cHt').value);
    const err = !date ? 'Please choose a date.'
      : !(w >= 20 && w <= 300) ? 'Weight must be between 20 and 300 kg.'
      : !(h >= 100 && h <= 250) ? 'Height must be between 100 and 250 cm.' : '';
    const box = $('#calcAlert');
    if (err) { box.textContent = err; box.classList.remove('d-none'); return; }
    box.classList.add('d-none');
    const bmi = calcBMI(w, h), c = catOf(bmi);
    store.set(recKey(user), [...recs, { id: 'r' + Date.now(), date, weight: w, height: h, bmi, note: $('#cNote').value.trim() }]);
    recs.push({ date });                                                // keeps height prefill logic simple
    $('#result').classList.remove('d-none');
    $('#result').innerHTML = `<h2 class="h5">Saved. Your BMI is</h2>
      <div class="stat-value mb-2">${bmi} ${badge(bmi)}</div><p>${c.tip}</p>
      <a class="btn btn-leaf me-2" href="dashboard.html">View dashboard</a><a class="btn btn-outline-secondary" href="records.html">All records</a>`;
    e.target.reset(); $('#cDate').value = date; $('#cHt').value = h;
  });
}

/* ---------- Page: records ---------- */
function initRecords(user) {
  const draw = () => {
    const recs = getRecords(user).slice().reverse();                    // newest first
    $('#recCount').textContent = recs.length + ' record' + (recs.length === 1 ? '' : 's');
    $('#recBody').innerHTML = recs.length ? recs.map((r) => `<tr>
      <td>${fmtDate(r.date)}</td><td>${r.weight}</td><td>${r.height}</td><td class="fw-bold">${r.bmi}</td>
      <td>${badge(r.bmi)}</td><td>${esc(r.note || '-')}</td>
      <td class="text-end"><button class="btn btn-sm btn-outline-danger" data-id="${esc(r.id)}" aria-label="Delete record"><i class="bi bi-trash"></i></button></td></tr>`).join('')
      : '<tr><td colspan="7" class="text-center py-4">No records yet. <a href="calculator.html">Add one</a>.</td></tr>';
  };
  $('#recBody').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b || !confirm('Delete this record?')) return;
    store.set(recKey(user), getRecords(user).filter((r) => r.id !== b.dataset.id));
    draw();
  });
  draw();
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page, user = currentUser();
  if (page === 'login') { if (user) location.replace('dashboard.html'); else initLogin(); return; }
  if (!user) { location.replace('index.html'); return; }                // protect pages
  renderLayout(user, page);
  ({ dashboard: initDashboard, calculator: initCalculator, records: initRecords }[page] || (() => {}))(user);
});
