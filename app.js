const VEHICLES = [
  { id:1, name:'Tesla Model 3', image:'images/tesla.jpg', type:'electric', seats:5, fuel:'Electric', trans:'Automatic', rate:396, status:'available', bookings:12, revenue:16632 },
  { id:2, name:'BMW X5', image:'images/x5.jpg', type:'suv', seats:7, fuel:'Petrol', trans:'Automatic', rate:594, status:'rented', bookings:9, revenue:22572 },
  { id:3, name:'Honda Civic', image:'images/HC.jpg', type:'sedan', seats:5, fuel:'Petrol', trans:'Automatic', rate:214.5, status:'available', bookings:21, revenue:14553 },
  { id:4, name:'Porsche 911', image:'images/911.jpg', type:'luxury', seats:4, fuel:'Petrol', trans:'Automatic', rate:1155, status:'rented', bookings:5, revenue:28875 },
  { id:5, name:'Ford Transit', image:'images/FT.jpg', type:'van', seats:12, fuel:'Diesel', trans:'Manual', rate:462, status:'rented', bookings:7, revenue:12936 },
  { id:6, name:'Toyota Camry', image:'images/TC.jpg', type:'sedan', seats:5, fuel:'Hybrid', trans:'Automatic', rate:264, status:'available', bookings:18, revenue:19008 },
  { id:7, name:'Audi A4', image:'images/a4.jpg', type:'sedan', seats:5, fuel:'Petrol', trans:'Automatic', rate:429, status:'maintenance', bookings:11, revenue:17160 },
  { id:8, name:'Mercedes GLE', image:'images/gle.jpg', type:'suv', seats:7, fuel:'Diesel', trans:'Automatic', rate:726, status:'available', bookings:8, revenue:23232 },
  { id:9, name:'Nissan Leaf', image:'images/NL.jpg', type:'electric', seats:5, fuel:'Electric', trans:'Automatic', rate:297, status:'available', bookings:14, revenue:12474 },
  { id:10, name:'Ferrari 488', image:'images/FR.jpg', type:'luxury', seats:2, fuel:'Petrol', trans:'Automatic', rate:1980, status:'available', bookings:3, revenue:29700 },
  { id:11, name:'VW Transporter', image:'images/VWT.jpg', type:'van', seats:9, fuel:'Diesel', trans:'Manual', rate:363, status:'available', bookings:10, revenue:14520 },
  { id:12, name:'Range Rover', image:'images/RR.jpg', type:'luxury', seats:5, fuel:'Diesel', trans:'Automatic', rate:924, status:'available', bookings:6, revenue:22176 },
];

let BOOKINGS = [
  { id:'BK-001', vehicleId:2, customer:'	Adem Sghaier', start:'2026-04-10', end:'2026-04-14', status:'active', total:2376, location:'Airport T2' },
  { id:'BK-002', vehicleId:4, customer:'Yassine Baccouche', start:'2026-04-12', end:'2026-04-19', status:'active', total:8085, location:'Downtown Office' },
  { id:'BK-003', vehicleId:5, customer:'Motez Ben Salah', start:'2026-04-11', end:'2026-04-17', status:'active', total:2772, location:'Hotel Lobby' },
];

const HISTORY = [
  { id:'BK-H01', vehicle:'Honda Civic', period:'Mar 1–5, 2026', days:4, total:858, rating:5, status:'completed' },
  { id:'BK-H02', vehicle:'Toyota Camry', period:'Feb 14–16, 2026', days:2, total:528, rating:4, status:'completed' },
  { id:'BK-H03', vehicle:'BMW X5', period:'Jan 20–25, 2026', days:5, total:2970, rating:5, status:'completed' },
  { id:'BK-H04', vehicle:'Audi A4', period:'Jan 5–7, 2026', days:2, total:858, rating:4, status:'completed' },
  { id:'BK-H05', vehicle:'Tesla Model 3', period:'Dec 24–28, 2025', days:4, total:1584, rating:5, status:'completed' },
];

const CURRENCY = 'TND';

function formatCurrency(value, decimals = 0) {
  const n = Number(value);
  return `${CURRENCY} ${n.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

let isAdmin = true;
window.sharedComponentsReady = window.sharedComponentsReady || Promise.resolve();

document.addEventListener('DOMContentLoaded', async () => {
  await window.sharedComponentsReady;

  const params = new URLSearchParams(window.location.search);
  globalSearchQuery = params.get('q') ? params.get('q').trim().toLowerCase() : '';
  const searchInput = document.getElementById('global-search');
  if (searchInput && globalSearchQuery) searchInput.value = params.get('q');

  renderVehicleGrid(VEHICLES);
  renderBookings();
  renderHistory();
  renderAdminTable();
  renderReports();
  populateVehicleSelects();
  buildCalendar();
  setDefaultDates();

  document.querySelectorAll('.modal-overlay').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
  });
});

function setDefaultDates() {
  const today = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);
  const fmt = d => d.toISOString().split('T')[0];
  ['calc-start','modal-start'].forEach(id => { const el = document.getElementById(id); if(el) el.value = fmt(today); });
  ['calc-end','modal-end'].forEach(id => { const el = document.getElementById(id); if(el) el.value = fmt(tomorrow); });
}

// ============ NAV ============
function navTo(page) {
  const pageMap = {
    dashboard: 'index.html',
    vehicles: 'browse_vehicles.html',
    bookings: 'myBookings.html',
    history: 'history.html',
    calculator: 'calculator.html',
    admin: 'fleet.html',
    reports: 'reports.html'
  };
  const target = pageMap[page] || 'index.html';
  window.location.href = target;
}

// ============ ROLE TOGGLE ============
function toggleRole() {
  isAdmin = !isAdmin;
  document.body.classList.toggle('is-admin', isAdmin);
  document.getElementById('user-name').textContent = isAdmin ? 'Omar Lassoued' : 'Motez Ben Salah';
  document.getElementById('user-role').textContent = isAdmin ? 'Administrator' : 'Customer';
  document.getElementById('role-btn').textContent = isAdmin ? 'User' : 'Admin';
  const avatar = document.getElementById('user-avatar');
  avatar.className = `avatar ${isAdmin ? 'admin' : 'user'}`;
  avatar.textContent = isAdmin ? 'O' : 'M';
  showToast(`Switched to ${isAdmin ? 'Admin' : 'User'} view`, 'info');
  if (!isAdmin && ['admin','reports'].includes(document.querySelector('.page.active')?.id?.replace('page-',''))) {
    navTo('dashboard');
  }
}

// ============ VEHICLES ============
let activeFilter = 'all';
let currentSort = 'name';
let globalSearchQuery = '';

function renderVehicleGrid(list) {
  const grid = document.getElementById('vehicle-grid');
  if (!list.length) {
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><div class="empty-icon"></div><div class="empty-title">No vehicles found</div></div>`;
    return;
  }
  grid.innerHTML = list.map(v => `
    <div class="vehicle-card" onclick="showVehicleDetail(${v.id})">
      <div class="vehicle-img">
        <img src="${v.image}" alt="${v.name}">
        <span class="vehicle-status-badge status-${v.status}">${v.status}</span>
      </div>
      <div class="vehicle-body">
        <div class="vehicle-name">${v.name}</div>
        <div class="vehicle-type">${v.type}</div>
        <div class="vehicle-specs">
          <div class="spec"><span class="spec-icon"></span>${v.seats} seats</div>
          <div class="spec"><span class="spec-icon"></span>${v.fuel}</div>
          <div class="spec"><span class="spec-icon"></span>${v.trans}</div>
        </div>
        <div class="vehicle-footer">
          <div class="vehicle-price">${formatCurrency(v.rate)}<span>/day</span></div>
          ${v.status === 'available'
            ? `<button class="btn btn-primary btn-sm" onclick="event.stopPropagation();openBookingModalFor(${v.id})">Book Now</button>`
            : `<span class="pill ${v.status==='rented'?'pill-orange':'pill-red'}">${v.status}</span>`}
        </div>
      </div>
    </div>
  `).join('');
}

function filterVehicles(filter, el) {
  activeFilter = filter;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');m
  applyFilters();
}

function sortVehicles(val) {
  currentSort = val;
  applyFilters();
}

function applyFilters() {
  let list = [...VEHICLES];
  if (activeFilter !== 'all') {
    if (activeFilter === 'available') list = list.filter(v => v.status === 'available');
    else list = list.filter(v => v.type === activeFilter);
  }
  if (globalSearchQuery) {
    list = list.filter(v => v.name.toLowerCase().includes(globalSearchQuery) || v.type.toLowerCase().includes(globalSearchQuery));
  }
  if (currentSort === 'price-asc') list.sort((a,b) => a.rate - b.rate);
  else if (currentSort === 'price-desc') list.sort((a,b) => b.rate - a.rate);
  else list.sort((a,b) => a.name.localeCompare(b.name));
  renderVehicleGrid(list);
}

function showVehicleDetail(id) {
  const v = VEHICLES.find(x => x.id === id);
  if (!v) return;
  document.getElementById('detail-title').textContent = v.name;
  document.getElementById('detail-body').innerHTML = `
    <div style="position:relative;width:100%;height:220px;overflow:hidden;border-radius:14px;margin-bottom:20px">
      <img src="${v.image}" alt="${v.name}" style="width:100%;height:100%;object-fit:cover;object-position:center center;">
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
      ${[['Type',v.type],['Daily Rate',formatCurrency(v.rate)],['Seats',v.seats+' seats'],['Fuel',v.fuel],['Transmission',v.trans],['Status',v.status]].map(([k,val])=>`
        <div style="background:var(--bg3);border:1px solid var(--border);border-radius:8px;padding:12px">
          <div style="font-size:11px;color:var(--muted);font-weight:600;letter-spacing:1px;text-transform:uppercase;margin-bottom:4px">${k}</div>
          <div style="font-size:15px;font-weight:500">${val}</div>
        </div>`).join('')}
    </div>
    <div style="background:rgba(232,255,71,.05);border:1px solid rgba(232,255,71,.15);border-radius:8px;padding:14px">
      <div style="font-size:13px;color:var(--muted2)">Total Bookings: <strong style="color:var(--text)">${v.bookings}</strong> &nbsp;|&nbsp; Total Revenue: <strong style="color:var(--accent)">${formatCurrency(v.revenue)}</strong></div>
    </div>
  `;
  const btn = document.getElementById('detail-book-btn');
  if (v.status === 'available') {
    btn.textContent = 'Book Now'; btn.disabled = false;
    btn.onclick = () => { closeModal('detail-modal'); openBookingModalFor(id); };
  } else {
    btn.textContent = 'Not Available'; btn.disabled = true;
  }
  openModal('detail-modal');
}

// ============ BOOKINGS ============
function renderBookings() {
  const tbody = document.getElementById('bookings-tbody');
  if (!tbody) return;
  tbody.innerHTML = BOOKINGS.map(b => {
    const v = VEHICLES.find(x => x.id == b.vehicleId) || { name: 'Unknown' };
    const days = b.start && b.end ? Math.ceil((new Date(b.end) - new Date(b.start)) / 86400000) : '';
    return `<tr>
      <td class="td-mono" style="color:var(--muted)">${b.id}</td>
      <td><strong>${v.name}</strong></td>
      <td style="color:var(--muted2)">${b.start} → ${b.end}</td>
      <td>${days ? days + ' days' : '—'}</td>
      <td class="td-mono" style="color:var(--accent)">${formatCurrency(b.total)}</td>
      <td><span class="pill ${b.status === 'active' ? 'pill-orange' : 'pill-green'}">${b.status}</span></td>
      <td>
        <button class="btn btn-ghost btn-sm" onclick="extendBooking('${b.id}')">Extend</button>
        <button class="btn btn-danger btn-sm" onclick="cancelBooking('${b.id}')">Cancel</button>
      </td>
    </tr>`;
  }).join('');
}

function populateVehicleSelects() {
  const badge = document.getElementById('booking-badge');
  if (badge) badge.textContent = BOOKINGS.length;
  const available = VEHICLES.filter(v => v.status === 'available').sort((a, b) => a.name.localeCompare(b.name));
  ['calc-vehicle','modal-vehicle'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    sel.innerHTML = `<option value="">Choose a vehicle...</option>` +
      available.map(v => `<option value="${v.id}" data-rate="${v.rate}">${v.name} — ${formatCurrency(v.rate)}/day</option>`).join('');
  });
}

function buildCalendar() {
  const strip = document.getElementById('cal-strip');
  const days = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
  const today = new Date();
  strip.innerHTML = Array.from({length:14}, (_,i) => {
    const d = new Date(today); d.setDate(d.getDate() + i);
    const active = i === 0 ? 'active' : '';
    return `<div class="cal-day ${active}" onclick="calSelect(this)">
      <div class="cal-day-name">${days[d.getDay()]}</div>
      <div class="cal-day-num">${d.getDate()}</div>
    </div>`;
  }).join('');
}

function calSelect(el) {
  document.querySelectorAll('.cal-day').forEach(d => d.classList.remove('active'));
  el.classList.add('active');
}

function extendBooking(id) {
  showToast(`Booking ${id} extension requested`, 'info');
}

function cancelBooking(id) {
  BOOKINGS = BOOKINGS.filter(b => b.id !== id);
  renderBookings();
  showToast('Booking cancelled successfully', 'success');
}

// ============ HISTORY ============
function renderHistory() {
  const tbody = document.getElementById('history-tbody');
  if (!tbody) return;
  tbody.innerHTML = HISTORY.map(h => `<tr>
    <td class="td-mono" style="color:var(--muted)">${h.id}</td>
    <td><strong>${h.vehicle}</strong></td>
    <td style="color:var(--muted2)">${h.period}</td>
    <td>${h.days} days</td>
    <td class="td-mono" style="color:var(--accent)">${formatCurrency(h.total)}</td>
    <td>${'⭐'.repeat(h.rating)}</td>
    <td><span class="pill pill-green">${h.status}</span></td>
  </tr>`).join('');
}

function calcUpdate() {
  const vid = document.getElementById('calc-vehicle').value;
  const start = document.getElementById('calc-start').value;
  const end = document.getElementById('calc-end').value;
  const result = document.getElementById('calc-result');
  const empty = document.getElementById('calc-empty');
  if (!vid || !start || !end || end <= start) { result.style.display='none'; empty.style.display='block'; return; }
  const v = VEHICLES.find(x => x.id == vid);
  const days = Math.ceil((new Date(end) - new Date(start)) / 86400000);
  const addonChecks = document.querySelectorAll('#addon-list input:checked');
  const addonPerDay = Array.from(addonChecks).reduce((s,c) => s + +c.value, 0);
  const base = v.rate * days;
  const addons = addonPerDay * days;
  const tax = (base + addons) * 0.1;
  const total = base + addons + tax;
  document.getElementById('calc-rate').textContent = `${formatCurrency(v.rate)}/day`;
  document.getElementById('calc-days').textContent = `${days} day${days>1?'s':''}`;
  document.getElementById('calc-addons').textContent = formatCurrency(addons, 2);
  document.getElementById('calc-tax').textContent = formatCurrency(tax, 2);
  document.getElementById('calc-total').textContent = formatCurrency(total, 2);
  result.style.display='block'; empty.style.display='none';
}

function resetCalc() {
  document.getElementById('calc-vehicle').value = '';
  setDefaultDates();
  document.querySelectorAll('#addon-list input').forEach(c => c.checked = false);
  document.getElementById('calc-result').style.display='none';
  document.getElementById('calc-empty').style.display='block';
}

function bookFromCalc() {
  const vid = document.getElementById('calc-vehicle').value;
  if (!vid) { showToast('Please select a vehicle first', 'error'); return; }
  openBookingModalFor(+vid);
}

// ============ ADMIN ============
function getStatusPill(status) {
  if (status === 'available') return 'pill-green';
  if (status === 'rented') return 'pill-orange';
  if (status === 'maintenance') return 'pill-gray';
  return 'pill-red';
}

function renderAdminTable() {
  document.getElementById('admin-tbody').innerHTML = VEHICLES.map(v => `<tr>
    <td><strong>${v.name}</strong></td>
    <td><span class="pill pill-gray">${v.type}</span></td>
    <td class="td-mono">${formatCurrency(v.rate)}</td>
    <td><span class="pill ${getStatusPill(v.status)}">${v.status}</span></td>
    <td>${v.bookings}</td>
    <td class="td-mono" style="color:var(--accent)">${formatCurrency(v.revenue)}</td>
    <td>
      <div style="display:flex;gap:6px">
        <button class="btn btn-ghost btn-sm" onclick="toggleStatus(${v.id})">Toggle</button>
        <button class="btn btn-danger btn-sm" onclick="removeVehicle(${v.id})">Remove</button>
      </div>
    </td>
  </tr>`).join('');
}

function toggleStatus(id) {
  const v = VEHICLES.find(x => x.id === id);
  if (!v) return;
  if (v.status === 'available') v.status = 'maintenance';
  else if (v.status === 'maintenance') v.status = 'available';
  renderAdminTable();
  applyFilters();
  showToast(`${v.name} status updated to ${v.status}`, 'success');
}

function removeVehicle(id) {
  const idx = VEHICLES.findIndex(x => x.id === id);
  if (idx === -1) return;
  const name = VEHICLES[idx].name;
  VEHICLES.splice(idx, 1);
  renderAdminTable();
  applyFilters();
  showToast(`${name} removed from fleet`, 'info');
}

function addVehicle() {
  const name = document.getElementById('add-name').value.trim();
  const rate = +document.getElementById('add-rate').value;
  const seats = +document.getElementById('add-seats').value;
  if (!name || !rate || !seats) { showToast('Please fill all fields', 'error'); return; }
  const newV = {
    id: Math.max(...VEHICLES.map(x=>x.id)) + 1,
    name, type: document.getElementById('add-type').value,
    seats, fuel: document.getElementById('add-fuel').value,
    trans: document.getElementById('add-trans').value,
    rate, status: 'available', bookings: 0, revenue: 0
  };
  VEHICLES.push(newV);
  renderAdminTable();
  applyFilters();
  populateVehicleSelects();
  document.getElementById('add-name').value = '';
  document.getElementById('add-rate').value = '';
  document.getElementById('add-seats').value = '';
  showToast(`${name} added to fleet!`, 'success');
}

function adminTab(tab, el) {
  document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('admin-fleet').style.display = tab === 'fleet' ? 'block' : 'none';
  document.getElementById('admin-add').style.display = tab === 'add' ? 'block' : 'none';
}

function renderReports() {
  document.getElementById('reports-tbody').innerHTML = VEHICLES.map(v => {
    const util = Math.round((v.bookings / 20) * 100);
    return `<tr>
      <td><strong>${v.name}</strong></td>
      <td>${v.bookings}</td>
      <td>${Math.round(v.bookings * 3.8)}</td>
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="gauge-bar" style="width:80px;height:6px"><div class="gauge-fill" style="width:${Math.min(util,100)}%;background:${util>70?'var(--green)':util>40?'var(--accent2)':'var(--red)'}"></div></div>
          <span class="td-mono" style="font-size:12px">${util}%</span>
        </div>
      </td>
      <td class="td-mono" style="color:var(--accent)">${formatCurrency(v.revenue)}</td>
      <td>${Math.floor(3+Math.random()*2)} / 5</td>
    </tr>`;
  }).join('');
}

// ============ BOOKING MODAL ============
function openBookingModal() {
  populateVehicleSelects();
  setDefaultDates();
  openModal('booking-modal');
}

function openBookingModalFor(vid) {
  populateVehicleSelects();
  const vehicleSelect = document.getElementById('modal-vehicle');
  if (vehicleSelect) vehicleSelect.value = vid;
  setDefaultDates();
  modalCalc();
  openModal('booking-modal');
}

function modalCalc() {
  const vid = document.getElementById('modal-vehicle').value;
  const start = document.getElementById('modal-start').value;
  const end = document.getElementById('modal-end').value;
  if (!vid || !start || !end || end <= start) return;
  const v = VEHICLES.find(x => x.id == vid);
  const days = Math.ceil((new Date(end) - new Date(start)) / 86400000);
  const base = v.rate * days;
  const tax = base * 0.1;
  document.getElementById('mcost-rate').textContent = `${formatCurrency(v.rate)}/day`;
  document.getElementById('mcost-days').textContent = `${days} day${days>1?'s':''}`;
  document.getElementById('mcost-tax').textContent = formatCurrency(tax, 2);
  document.getElementById('mcost-total').textContent = formatCurrency(base+tax, 2);
}

function confirmBooking() {
  const vid = document.getElementById('modal-vehicle').value;
  const customer = document.getElementById('modal-customer').value.trim();
  const start = document.getElementById('modal-start').value;
  const end = document.getElementById('modal-end').value;
  const location = document.getElementById('modal-location').value.trim() || 'Main Office';
  if (!vid || !customer || !start || !end) { showToast('Please fill all required fields', 'error'); return; }
  if (end <= start) { showToast('Return date must be after pickup date', 'error'); return; }
  const v = VEHICLES.find(x => x.id == vid);
  const days = Math.ceil((new Date(end) - new Date(start)) / 86400000);
  const total = Math.round(v.rate * days * 1.1);
  const newId = 'BK-' + String(BOOKINGS.length + 10).padStart(3,'0');
  
  BOOKINGS.push({ id:newId, vehicleId:+vid, customer, start, end, status:'active', total, location });
  v.status = 'rented';
  closeModal('booking-modal');
  renderBookings();
  renderAdminTable();
  applyFilters();
  
  showToast(`Booking ${newId} confirmed for ${customer}!`, 'success');
  
  // Update the text inside the nice popup
  document.getElementById('success-message').textContent = `Your booking (${newId}) has been successfully confirmed for ${customer}.`;
  
  // Show the nice popup
  openModal('success-modal');
  
  document.getElementById('modal-customer').value = '';
  document.getElementById('modal-location').value = '';
}

// ============ MODAL HELPERS ============
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ============ TOAST ============
function showToast(msg, type='info') {
  const icons = { success:'', error:'', info:'' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon"></span><span class="toast-msg">${msg}</span>`;
  document.getElementById('toasts').appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ============ GLOBAL SEARCH ============
function globalSearch(q) {
  const trimmed = q.trim();
  if (!trimmed) {
    globalSearchQuery = '';
    if (window.location.pathname.endsWith('browse_vehicles.html')) applyFilters();
    return;
  }
  if (!window.location.pathname.endsWith('browse_vehicles.html')) {
    const params = new URLSearchParams({ q: trimmed });
    window.location.href = `browse_vehicles.html?${params.toString()}`;
    return;
  }
  globalSearchQuery = trimmed.toLowerCase();
  applyFilters();
}

const SHARED_HTML_FALLBACK = {
  'components/nav.html': `<header class="topbar">
  <div class="topbar-left">
    <a href="index.html" class="topbar-logo">
      <div class="logo-mark">Carthage<span>Wheels</span></div>
      <div class="logo-sub">Vehicle Rental System</div>
    </a>
  </div>

  <div class="topbar-center">
    <div class="topbar-title" id="page-title">Dashboard</div>
    <nav class="top-nav">
      <a class="nav-item" href="index.html">Dashboard</a>
      <a class="nav-item" href="browse_vehicles.html">Browse Vehicles</a>
      <a class="nav-item" href="myBookings.html">My Bookings</a>
      <a class="nav-item" href="history.html">History</a>
      <a class="nav-item" href="calculator.html">Calculator</a>
      <a class="nav-item admin-only" href="fleet.html">Fleet</a>
      <a class="nav-item admin-only" href="reports.html">Reports</a>
    </nav>
    <div class="search-bar">
      <span class="search-icon"></span>
      <input type="text" placeholder="Search vehicles, bookings..." id="global-search" oninput="globalSearch(this.value)">
    </div>
  </div>

  <div class="topbar-actions">
    <button class="btn btn-primary" onclick="openBookingModal()">+ New Booking</button>
    <div class="topbar-user">
      <div class="avatar admin" id="user-avatar">O</div>
      <div class="topbar-user-info">
        <div class="user-name" id="user-name">Omar Lassoued</div>
        <div class="user-role" id="user-role">Administrator</div>
      </div>
      <button class="role-toggle" onclick="toggleRole()" id="role-btn">User</button>
    </div>
  </div>
</header>`
};

async function loadInclude(selector, url) {
  const target = document.querySelector(selector);
  if (!target) return;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to load ${url}`);
    target.innerHTML = await response.text();
  } catch (error) {
    console.warn('Shared include error:', error);
    if (SHARED_HTML_FALLBACK[url]) {
      target.innerHTML = SHARED_HTML_FALLBACK[url];
    }
  }
}

async function loadSharedUI() {
  await Promise.all([
    loadInclude('#shared-nav', 'components/nav.html'),
    loadInclude('#shared-modals', 'components/shared-modals.html')
  ]);
  setPageTitle();
  setActiveNav();
}

function setActiveNav() {
  const currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.top-nav .nav-item').forEach(link => {
    const href = link.getAttribute('href')?.split('/').pop().toLowerCase();
    link.classList.toggle('active', href === currentPage);
  });
}

function setPageTitle() {
  const title = document.body.dataset.pageTitle || '';
  const titleElement = document.getElementById('page-title');
  if (titleElement) titleElement.textContent = title;
}

window.sharedComponentsReady = loadSharedUI();
