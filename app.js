// ── CONFIG ────────────────────────────────────────────────────────────────────
const SHEET_ID = '1JoA1cfEfqJK0m5MQKyTOJD-KN9rdWWRB6Qn87z2mQj8';
const GID = '452931896';
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${GID}`;

// ── STATE ─────────────────────────────────────────────────────────────────────
let allKos = [];
let filtered = [];
let priceMin = 0, priceMax = 99999999;

// ── FETCH DATA ────────────────────────────────────────────────────────────────
async function loadData() {
  try {
    const res = await fetch(CSV_URL);
    const csv = await res.text();
    allKos = parseCSV(csv);
    populateAreaFilter();
    updateStats();
    applyFilters();
  } catch (e) {
    console.error('Gagal fetch dari Google Sheets, pakai fallback data:', e);
    allKos = FALLBACK_DATA;
    populateAreaFilter();
    updateStats();
    applyFilters();
  }
}

// ── CSV PARSER ────────────────────────────────────────────────────────────────
function parseCSV(csv) {
  const lines = csv.split('\n');
  const result = [];
  // row 0 = header, row 1 = empty, rows 2+ = data
  for (let i = 2; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    if (!cols[0] || cols[0].trim() === '') continue;
    const hargaRaw = cols[2] ? cols[2].replace(/[^\d]/g, '') : '0';
    const nilaiRaw = cols[22] ? cols[22].replace('%', '').trim() : '0';
    result.push({
      nama:   cols[0]?.trim()  || '',
      alamat: cols[1]?.trim()  || '',
      harga:  parseInt(hargaRaw) || 0,
      tipe:   cols[7]?.trim()  || '',
      foto:   cols[8]?.trim()  || '',
      hp:     cols[9]?.trim()  || '',
      area:   cols[10]?.trim() || '',
      skor:   parseInt(cols[20]?.trim()) || 0,
      nilai:  parseInt(cols[21]?.trim()) || 0,
      pct:    parseFloat(nilaiRaw) || 0,
      rating: cols[23]?.trim() || '',
      note:   cols[24]?.trim() || '',
    });
  }
  return result;
}

function parseCSVLine(line) {
  const result = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') { inQ = !inQ; continue; }
    if (c === ',' && !inQ) { result.push(cur); cur = ''; continue; }
    cur += c;
  }
  result.push(cur);
  return result;
}

// ── FALLBACK DATA ─────────────────────────────────────────────────────────────
// Used if Google Sheets CSV fetch fails (e.g. offline or sheet not published)
const FALLBACK_DATA = [
  { nama: "Kost Danau Laut Tawar",         alamat: "Jl. D. Laut Tawar Blok A No.65",       harga: 1800000, tipe: "Putri",  foto: "-",  hp: "wa.me/6281320417147",  area: "Benhil, Tanah Abang",           skor: 6, nilai: 28, pct: 96.55, rating: "⭐⭐⭐⭐", note: "Jauh dr kantor" },
  { nama: "Kost Jepiioo Cikoko",           alamat: "Kost Jepiioo",                          harga: 2000000, tipe: "Campur", foto: "",   hp: "wa.me/6281281006018",  area: "Cikoko, Pancoran",              skor: 8, nilai: 27, pct: 93.10, rating: "⭐⭐⭐⭐", note: "Kulkasnya Kecil" },
  { nama: "Kos Tebet Timur Dalam IX No. 15",alamat: "Jl. Tebet Timur Dalam IX No.15",       harga: 2000000, tipe: "Putri",  foto: "",   hp: "wa.me/6287788771956",  area: "Tebet",                         skor: 6, nilai: 23, pct: 79.31, rating: "⭐⭐⭐⭐", note: "Area luar kamarnya kureng" },
  { nama: "Kos Putri Tebet Barat X A No. 56",alamat:"Kost putri",                           harga: 1850000, tipe: "Putri",  foto: "",   hp: "wa.me/628129037022",   area: "Tebet",                         skor: 3, nilai: 15, pct: 51.72, rating: "⭐⭐",    note: "" },
  { nama: "Lima Sembilan Kost",             alamat: "Lima Sembilan Kost by iThree Project",  harga: 1850000, tipe: "Campur", foto: "",   hp: "wa.me/628111856713",   area: "Setiabudi",                     skor: 6, nilai: 20, pct: 68.97, rating: "⭐⭐⭐",  note: "Kamarnya kecil" },
  { nama: "Skandinaliving",                 alamat: "Dapur Machane",                         harga: 1850000, tipe: "Putri",  foto: "",   hp: "wa.me/628562984141",   area: "Tebet",                         skor: 3, nilai: 17, pct: 58.62, rating: "⭐⭐⭐",  note: "" },
  { nama: "Casa Bendita",                   alamat: "Casa Bendita | Kost Tebet",             harga: 1900000, tipe: "Campur", foto: "",   hp: "wa.me/628161130945",   area: "Tebet",                         skor: 3, nilai: 13, pct: 44.83, rating: "⭐⭐",    note: "" },
  { nama: "Kost Bagus",                     alamat: "Kos Putri Bagus",                       harga: 1750000, tipe: "Putri",  foto: "",   hp: "wa.me/6282192665924",  area: "Cawang, Jatinegara",            skor: 4, nilai: 20, pct: 68.97, rating: "⭐⭐⭐",  note: "Jauh" },
  { nama: "Yura Kost Tebet",               alamat: "Tebet Timur Dalam I L No.253",          harga: 1900000, tipe: "Putri",  foto: "",   hp: "wa.me/6285759299488",  area: "Tebet",                         skor: 3, nilai: 14, pct: 48.28, rating: "⭐⭐",    note: "" },
  { nama: "Kos Comfy Tebet Timur",         alamat: "Jalan Tebet Timur II D No.16",          harga: 1900000, tipe: "Putri",  foto: "",   hp: "wa.me/6281261914845",  area: "Tebet",                         skor: 3, nilai: 18, pct: 62.07, rating: "⭐⭐⭐",  note: "" },
  { nama: "Kos Junto",                     alamat: "Kos Tebet Timur Dalam III D No.3A",     harga: 2000000, tipe: "Campur", foto: "",   hp: "wa.me/6281295997676",  area: "Tebet",                         skor: 6, nilai: 16, pct: 55.17, rating: "⭐⭐⭐",  note: "Kosnya boleh ngerokok :(" },
  { nama: "Kolintang House",               alamat: "Jl. Tebet Barat II No.25",              harga: 2000000, tipe: "Putri",  foto: "",   hp: "wa.me/628129122688",   area: "Tebet",                         skor: 5, nilai: 23, pct: 79.31, rating: "⭐⭐⭐⭐", note: "" },
  { nama: "Kost Sulis",                    alamat: "Sulis Kost",                             harga: 2200000, tipe: "Campur", foto: "",   hp: "wa.me/6281299487324",  area: "Tebet",                         skor: 6, nilai: 15, pct: 51.72, rating: "⭐⭐",    note: "Ga ada air panas" },
  { nama: "Kos Lontar Sebelas",            alamat: "KOS WANITA LONTAR SEBELAS",             harga: 2100000, tipe: "Putri",  foto: "-",  hp: "wa.me/6285883660188",  area: "Setiabudi",                     skor: 4, nilai: 15, pct: 51.72, rating: "⭐⭐",    note: "Kawasannya aga kampung dan rame" },
  { nama: "Kos Karbela Selatan No. 14",   alamat: "Jl. Karbela Sel. No.14",               harga: 2300000, tipe: "Campur", foto: "",   hp: "wa.me/628568193588",   area: "Setiabudi",                     skor: 7, nilai: 18, pct: 62.07, rating: "⭐⭐⭐",  note: "Ga ada yg jendela keluar" },
  { nama: "Kos Muslimah Puti Tebet",      alamat: "Jalan Tebet Barat Dalam II No.20",      harga: 2300000, tipe: "Putri",  foto: "",   hp: "http://wa.me/6281510538676", area: "Tebet",                    skor: 7, nilai: 23, pct: 79.31, rating: "⭐⭐⭐⭐", note: "Termasuk Listrik (100k)" },
  { nama: "Kos Akila I Setiabudi",        alamat: "Kost Akila",                             harga: 2400000, tipe: "Campur", foto: "",   hp: "wa.me/6281211625758",  area: "Setiabudi",                     skor: 7, nilai: 21, pct: 72.41, rating: "⭐⭐⭐",  note: "Ga ada meja" },
  { nama: "Kost Isah",                    alamat: "Kost Isah",                              harga: 2400000, tipe: "Putri",  foto: "",   hp: "wa.me/6281282784034",  area: "Kuningan, Setiabudi",           skor: 6, nilai: 18, pct: 62.07, rating: "⭐⭐⭐",  note: "Kawasannya aga kampung" },
  { nama: "Roomah Akasia Setiabudi",      alamat: "Roomah Akasia",                          harga: 2350000, tipe: "Campur", foto: "",   hp: "wa.me/6281286943888",  area: "Guntur, Setiabudi",             skor: 7, nilai: 19, pct: 65.52, rating: "⭐⭐⭐",  note: "Kamarnya kecil <9 m2" },
  { nama: "Kos Eyang Sri Tebet",          alamat: "Jl. Tebet Tim. IV E No.2",              harga: 2500000, tipe: "Putri",  foto: "",   hp: "wa.me/6281808461334",  area: "Tebet",                         skor: 6, nilai: 22, pct: 75.86, rating: "⭐⭐⭐",  note: "" },
  { nama: "Kost GRHA 97 Setiabudi",       alamat: "GRHA 97",                                harga: 2700000, tipe: "Campur", foto: "",   hp: "wa.me/628158797077",   area: "Kuningan, Setiabudi",           skor: 6, nilai: 20, pct: 68.97, rating: "⭐⭐⭐",  note: "Jendelanya kecil" },
  { nama: "Kos Puri",                     alamat: "Kost Putri Puri Tebet",                  harga: 2700000, tipe: "Putri",  foto: "",   hp: "wa.me/628161900040",   area: "Tebet",                         skor: 5, nilai: 17, pct: 58.62, rating: "⭐⭐⭐",  note: "2,7 dan ga ada air panas" },
  { nama: "Kos De Living",                alamat: "Jl. Tebet Utara I A No.46",             harga: 2500000, tipe: "Putri",  foto: "",   hp: "wa.me/6281627464674",  area: "Tebet",                         skor: 5, nilai: 16, pct: 55.17, rating: "⭐⭐⭐",  note: "Ga termasuk listrik ato laundri" },
  { nama: "Kos Gemilang Tebet",           alamat: "Jl. Tebet Timur Dalam VIII D No.3",     harga: 2500000, tipe: "Putri",  foto: "",   hp: "wa.me/6281311022857",  area: "Tebet",                         skor: 4, nilai: 16, pct: 55.17, rating: "⭐⭐⭐",  note: "Ga ada dapur" },
  { nama: "Nuwo Singgah Tebet",           alamat: "Nuwo Singgah Tebet",                     harga: 3000000, tipe: "Campur", foto: "",   hp: "wa.me/6289602577017",  area: "Tebet",                         skor: 4, nilai: 13, pct: 44.83, rating: "⭐⭐",    note: "" },
];

// ── POPULATE AREA FILTER ──────────────────────────────────────────────────────
function populateAreaFilter() {
  const sel = document.getElementById('areaFilter');
  // Remove old options except the first ("Semua Area")
  while (sel.options.length > 1) sel.remove(1);

  const areas = [...new Set(allKos.map(k => k.area))].filter(Boolean).sort();
  areas.forEach(a => {
    const opt = document.createElement('option');
    opt.value = a;
    opt.textContent = a;
    sel.appendChild(opt);
  });
}

// ── STATS ─────────────────────────────────────────────────────────────────────
function updateStats() {
  const total = allKos.length;
  const tebet = allKos.filter(k => k.area?.toLowerCase().includes('tebet')).length;
  const seti  = allKos.filter(k => k.area?.toLowerCase().includes('setiabudi')).length;
  const avg   = allKos.reduce((s, k) => s + k.harga, 0) / (total || 1);

  document.getElementById('statTotal').textContent    = total;
  document.getElementById('statTebet').textContent    = tebet;
  document.getElementById('statSetiabudi').textContent = seti;
  document.getElementById('statAvgPrice').textContent  = formatPrice(Math.round(avg));
}

// ── FILTERS ───────────────────────────────────────────────────────────────────
function selectChip(el) {
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  priceMin = parseInt(el.dataset.min);
  priceMax = parseInt(el.dataset.max);
  applyFilters();
}

function applyFilters() {
  const q    = document.getElementById('searchInput').value.toLowerCase();
  const area = document.getElementById('areaFilter').value;
  const type = document.getElementById('typeFilter').value;
  const sort = document.getElementById('sortFilter').value;

  filtered = allKos.filter(k => {
    const matchQ     = !q || k.nama.toLowerCase().includes(q) || k.alamat.toLowerCase().includes(q) || k.area.toLowerCase().includes(q);
    const matchArea  = !area || k.area === area;
    const matchType  = !type || k.tipe === type;
    const matchPrice = k.harga >= priceMin && k.harga <= priceMax;
    return matchQ && matchArea && matchType && matchPrice;
  });

  if (sort === 'rating')      filtered.sort((a, b) => b.pct - a.pct);
  else if (sort === 'price_asc')  filtered.sort((a, b) => a.harga - b.harga);
  else if (sort === 'price_desc') filtered.sort((a, b) => b.harga - a.harga);
  else if (sort === 'name')       filtered.sort((a, b) => a.nama.localeCompare(b.nama));

  document.getElementById('resultsInfo').textContent =
    `Menampilkan ${filtered.length} dari ${allKos.length} kos`;

  renderGrid();
}

// ── RENDER GRID ───────────────────────────────────────────────────────────────
function renderGrid() {
  const grid = document.getElementById('kosGrid');
  grid.innerHTML = '';

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty"><h3>Tidak ditemukan 😔</h3><p>Coba ubah filter atau kata kunci pencarian.</p></div>`;
    return;
  }

  filtered.forEach((k, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.animationDelay = `${Math.min(i * 30, 200)}ms`;

    const typeBadge = `badge-${(k.tipe || '').toLowerCase()}`;
    const hasWa = k.hp && k.hp.includes('wa.me');
    const waLink = hasWa ? (k.hp.startsWith('http') ? k.hp : 'https://' + k.hp) : null;

    card.innerHTML = `
      <div class="card-header">
        <div class="card-name">${k.nama}</div>
        <div class="rating">${k.rating || '—'}</div>
      </div>
      <div class="card-area">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M6 1C4.07 1 2.5 2.57 2.5 4.5C2.5 7.25 6 11 6 11C6 11 9.5 7.25 9.5 4.5C9.5 2.57 7.93 1 6 1ZM6 6C5.17 6 4.5 5.33 4.5 4.5C4.5 3.67 5.17 3 6 3C6.83 3 7.5 3.67 7.5 4.5C7.5 5.33 6.83 6 6 6Z" fill="currentColor"/>
        </svg>
        ${k.area || '—'}
      </div>
      <div class="card-price-row">
        <span class="price-main">${formatPrice(k.harga)}</span>
        <span class="price-label">/ bulan</span>
      </div>
      <div class="score-row">
        <div class="score-bar-bg">
          <div class="score-bar-fill" style="width:${k.pct || 0}%"></div>
        </div>
        <span class="score-pct">${k.pct ? k.pct.toFixed(0) : 0}%</span>
      </div>
      <div class="card-meta">
        <span class="badge ${typeBadge}">${k.tipe || '—'}</span>
        ${k.skor ? `<span class="badge badge-skor">Skor ${k.skor}</span>` : ''}
      </div>
      ${k.note && k.note !== '-' ? `<div class="card-note">${k.note}</div>` : ''}
      <div class="card-actions">
        ${waLink
          ? `<a href="${waLink}" target="_blank" class="btn-small btn-wa">
               <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5.5" stroke="currentColor"/><path d="M4 6.5C4.5 7.5 5.5 8 6.5 7.5L7.5 7L8 8L7 8.5C5.5 9 3.5 8 2.5 6C1.5 4 2 2 3.5 1.5L4.5 1L5 2L4.5 3C4 3.5 3.5 5.5 4 6.5Z" fill="currentColor"/></svg>
               WhatsApp
             </a>`
          : `<span class="btn-small btn-detail" style="cursor:default;opacity:0.4">Tidak ada WA</span>`
        }
        <button class="btn-small btn-detail" onclick="showDetail(${allKos.indexOf(k)})">Detail</button>
      </div>
    `;

    grid.appendChild(card);
  });
}

// ── DETAIL MODAL ──────────────────────────────────────────────────────────────
function showDetail(idx) {
  const k = allKos[idx];
  document.getElementById('detailTitle').textContent = k.nama;

  const waLink = k.hp && k.hp.includes('wa.me')
    ? (k.hp.startsWith('http') ? k.hp : 'https://' + k.hp)
    : null;

  const fotoHtml = k.foto && k.foto !== '-' && k.foto.startsWith('http')
    ? `<a href="${k.foto}" target="_blank" class="detail-link">${k.foto.length > 50 ? k.foto.slice(0, 50) + '…' : k.foto}</a>`
    : (k.foto && k.foto !== '-' ? `<span>${k.foto}</span>` : '<span style="color:var(--text-dim)">Tidak ada</span>');

  document.getElementById('detailBody').innerHTML = `
    <div class="detail-grid">
      <div class="detail-item">
        <div class="detail-item-label">Alamat</div>
        <div class="detail-item-val">${k.alamat || '—'}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-label">Area</div>
        <div class="detail-item-val">${k.area || '—'}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-label">Harga / Bulan</div>
        <div class="detail-item-val" style="color:var(--accent)">${formatPrice(k.harga)}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-label">Tipe</div>
        <div class="detail-item-val">${k.tipe || '—'}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-label">Rating</div>
        <div class="detail-item-val">${k.rating || '—'}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-label">Nilai</div>
        <div class="detail-item-val">${k.nilai || 0} / 29 (${k.pct ? k.pct.toFixed(1) : 0}%)</div>
      </div>
      <div class="detail-item" style="grid-column:1/-1">
        <div class="detail-item-label">Kontak</div>
        <div class="detail-item-val">
          ${waLink ? `<a href="${waLink}" target="_blank" class="detail-link">${k.hp}</a>` : (k.hp || '—')}
        </div>
      </div>
      <div class="detail-item" style="grid-column:1/-1">
        <div class="detail-item-label">Foto / Video</div>
        <div class="detail-item-val">${fotoHtml}</div>
      </div>
      ${k.note && k.note !== '-' ? `
      <div class="detail-item" style="grid-column:1/-1">
        <div class="detail-item-label">Catatan</div>
        <div class="detail-item-val" style="font-style:italic;color:var(--text-muted)">${k.note}</div>
      </div>` : ''}
    </div>
  `;

  document.getElementById('detailOverlay').classList.add('open');
}

function closeDetailModal() {
  document.getElementById('detailOverlay').classList.remove('open');
}

// ── ADD MODAL ─────────────────────────────────────────────────────────────────
function openAddModal() {
  document.getElementById('addOverlay').classList.add('open');
}

function closeAddModal() {
  document.getElementById('addOverlay').classList.remove('open');
}

function addKos() {
  const nama   = document.getElementById('f_nama').value.trim();
  const alamat = document.getElementById('f_alamat').value.trim();
  const harga  = parseInt(document.getElementById('f_harga').value) || 0;
  const tipe   = document.getElementById('f_tipe').value;
  const area   = document.getElementById('f_area').value.trim();
  const hp     = document.getElementById('f_hp').value.trim();
  const foto   = document.getElementById('f_foto').value.trim();
  const note   = document.getElementById('f_note').value.trim();

  if (!nama || !alamat || !harga) {
    showToast('Nama, alamat, dan harga wajib diisi!', 'error');
    return;
  }

  const newKos = { nama, alamat, harga, tipe, area, hp, foto, note, skor: 0, nilai: 0, pct: 0, rating: '—' };
  allKos.unshift(newKos);

  // Clear form fields
  ['f_nama', 'f_alamat', 'f_harga', 'f_area', 'f_hp', 'f_foto', 'f_note'].forEach(id => {
    document.getElementById(id).value = '';
  });

  closeAddModal();
  populateAreaFilter();
  updateStats();
  applyFilters();
  showToast('Kos berhasil ditambahkan!');
}

// ── HELPERS ───────────────────────────────────────────────────────────────────
function formatPrice(n) {
  if (!n) return '—';
  if (n >= 1000000) return 'Rp' + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 2).replace('.00', '') + 'jt';
  return 'Rp' + n.toLocaleString('id-ID');
}

function closeModalIfOutside(e, id) {
  if (e.target === document.getElementById(id)) {
    document.getElementById(id).classList.remove('open');
  }
}

function showToast(msg, type) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  if (type === 'error') {
    t.style.background = 'var(--red)';
    t.style.color = '#2a0a0a';
  } else {
    t.style.background = 'var(--green)';
    t.style.color = '#0f2616';
  }
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ── INIT ──────────────────────────────────────────────────────────────────────
loadData();
