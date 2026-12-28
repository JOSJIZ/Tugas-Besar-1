// ============ HAK AKSES DAN NAMA MENU ============
// Daftar ini menentukan menu yang tersedia untuk setiap peran.
const ROLES = {
  super_admin: {
    n: "Super Administrator",
    d: "Akses seluruh modul",
    v: ["dash", "users", "master", "orders", "monitor", "qc", "report"]
  },
  admin: {
    n: "Administrator",
    d: "Kelola data & pengguna",
    v: ["dash", "master", "orders", "monitor", "qc", "report"]
  },
  production_manager: {
    n: "Production Manager",
    d: "Awasi aktivitas produksi",
    v: ["dash", "orders", "monitor", "report"]
  },
  production_operator: {
    n: "Production Operator",
    d: "Catat perkembangan produksi",
    v: ["dash", "monitor"]
  },
  qc: {
    n: "Quality Control",
    d: "Periksa kualitas produk",
    v: ["dash", "qc", "report"]
  }
};

// Di sinilah seluruh tampilan web dirakit secara dinamis lewat JavaScript (SPA sederhana).
// Endpoint API, alur autentikasi, dan struktur data backend tetap utuh tanpa perubahan.
// ============ LABEL HALAMAN DAN STATE APLIKASI ============
// Label dibagikan ke navigasi, judul, dan deskripsi halaman.
const VN = {
  dash: "Dashboard",
  users: "Kelola Pengguna",
  master: "Data Master",
  orders: "Perintah Produksi",
  monitor: "Monitoring Produksi",
  qc: "Quality Control",
  report: "Laporan Produksi"
};

let S = { products: [], machines: [], operators: [], orders: [] },
    user = null,
    activeUser = null,
    view = "dash",
    editingUserId = null;

// ============ TOGGLE TEMA DAN PENYIMPANAN LOCALSTORAGE ============
// Pilihan tema tersimpan di browser (localStorage) dan diterapkan di seluruh tampilan SPA.
const THEME_KEY = "mayora-theme";
function applyTheme(theme) {
  const selected = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = selected;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", selected === "light" ? "#f8f2ea" : "#12090c");
  try { localStorage.setItem(THEME_KEY, selected); } catch (_) { /* Tema tetap berlaku selama halaman ini terbuka. */ }
}
try { applyTheme(localStorage.getItem(THEME_KEY) || "dark"); } catch (_) { applyTheme("dark"); }

// ============ IKON NAVIGASI DAN METRIK ============
// SVG inline menjaga ikon tetap konsisten tanpa menambah dependensi.
const NAV_ICONS = {
  dash: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/></svg>`,
  users: `<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  master: `<svg viewBox="0 0 24 24"><path d="M12 2 3 7l9 5 9-5-9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>`,
  orders: `<svg viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1.2"/><path d="M9 12h6M9 16h4"/></svg>`,
  monitor: `<svg viewBox="0 0 24 24"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>`,
  qc: `<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>`,
  report: `<svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="M8 17v-6M13 17V8M18 17v-4"/></svg>`
};

const STAT_ICONS = {
  orders: `<svg viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1.2"/><path d="M9 12h6M9 16h4"/></svg>`,
  running: `<svg viewBox="0 0 24 24"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>`,
  units: `<svg viewBox="0 0 24 24"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>`,
  qc: `<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>`
};

// ============ SAPAAN, FORMAT TEMA, DAN AKSESIBILITAS ============
// Sapaan mengikuti waktu lokal perangkat pengguna.
const greeting = () => {
  const h = new Date().getHours();
  return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam";
};
const $ = s => document.querySelector(s);
const prefersReducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const themeToggleMarkup = () => {
  const dark = document.documentElement.dataset.theme === "dark";
  return `<span class="theme-symbol">${dark ? "☼" : "☾"}</span><span class="theme-label">Mode ${dark ? "terang" : "gelap"}</span>`;
};

function bindThemeToggle(selector) {
  const btn = $(selector);
  if (!btn) return;
  btn.onclick = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    btn.innerHTML = themeToggleMarkup();
  };
}

// ============ ANIMASI NAVIGASI DAN METRIK ============
// Menggerakkan indikator pill aktif pada sidebar secara mulus.
function positionNavPill(instant = false) {
  const list = $(".nav-list");
  const pill = $(".nav-pill");
  const active = $(".nav.on");
  if (!list || !pill || !active) return;
  if (instant) pill.style.transition = "none";
  pill.style.height = `${active.offsetHeight}px`;
  pill.style.transform = `translate3d(0, ${active.offsetTop}px, 0)`;
  pill.style.opacity = "1";
  if (instant) {
    void pill.offsetHeight;
    pill.style.transition = "";
  }
}

window.addEventListener("resize", () => positionNavPill(true));

// Memicu efek transisi blur-to-sharp saat pindah halaman menu.
function triggerViewReveal() {
  const c = $("#c");
  if (!c || prefersReducedMotion()) return;
  c.classList.remove("view-entering");
  void c.offsetWidth;
  c.classList.add("view-entering");
}

// Animasi count-up halus untuk angka metrik utama & progress ring.
function animateMetrics(scope) {
  if (!scope) return;
  const targets = scope.querySelectorAll("[data-count]");
  const reduced = prefersReducedMotion();

  targets.forEach(el => {
    const end = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    if (reduced || !Number.isFinite(end) || end === 0) {
      el.textContent = `${end.toLocaleString("id-ID")}${suffix}`;
      return;
    }
    const duration = 560;
    const startTime = performance.now();
    const step = now => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(end * eased);
      el.textContent = `${val.toLocaleString("id-ID")}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  scope.querySelectorAll("[data-ring-pct]").forEach(circle => {
    const r = Number(circle.getAttribute("r") || 52);
    const circum = 2 * Math.PI * r;
    const targetPct = Math.max(0, Math.min(100, Number(circle.dataset.ringPct || 0)));
    circle.style.strokeDasharray = `${circum}`;
    if (reduced) {
      circle.style.strokeDashoffset = `${circum * (1 - targetPct / 100)}`;
      return;
    }
    circle.style.strokeDashoffset = `${circum}`;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        circle.style.strokeDashoffset = `${circum * (1 - targetPct / 100)}`;
      });
    });
  });
}

// Bar mini dekoratif yang dihitung dari progres order nyata (tanpa angka fiktif).
function sparkBars(values) {
  const safe = values.length ? values.slice(-6) : [0, 0, 0, 0, 0, 0];
  while (safe.length < 6) safe.unshift(0);
  const max = Math.max(1, ...safe);
  return `<div class="stat-spark" aria-hidden="true">${safe.map((v, i) => {
    const h = Math.max(20, Math.round((v / max) * 100));
    return `<i style="height:${h}%;animation-delay:${(i * 45) + 120}ms"></i>`;
  }).join("")}</div>`;
}

// ============ KOMUNIKASI API DAN DATA BERSAMA ============
// Helper ini memakai endpoint yang sudah disediakan backend.
const api = async (path, method = "GET", body = null) => {
  const response = await fetch(`${window.MAYORA_API}/${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Permintaan ke server gagal");
  return data;
};

async function update(work, render) {
  try {
    await work();
    S = await api("state");
    render();
    return true;
  } catch (error) {
    toast(error.message || "Permintaan ke server gagal");
    return false;
  }
}

const esc = t => String(t).replace(/[&<>"]/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;"
}[c]));

const SL = {
  Pending: "Pending",
  InProgress: "In Progress",
  QC: "Quality Check",
  Completed: "Completed"
};

const badge = s => `<span class="badge ${s}">${SL[s]}</span>`;

const pct = (a, b) => b ? Math.min(100, Math.round(a / b * 100)) : 0;

const bar = (a, b) => `<div class="bar"><i style="width:${pct(a, b)}%"></i></div><small>${a}/${b} (${pct(a, b)}%)</small>`;

// ============ NOTIFIKASI DAN AUTENTIKASI ============
// Menampilkan pesan singkat pada wadah notifikasi yang disiapkan view PHP.
function toast(m) {
  const t = $("#toast");
  t.textContent = m;
  t.style.display = "block";
  clearTimeout(toast.h);
  toast.h = setTimeout(() => t.style.display = "none", 2400);
}

function login() {
  $("#root").innerHTML = `
    <div class="login">
      <div class="login-theme-wrap">
        <button id="loginThemeToggle" class="theme-toggle" type="button" aria-label="Ganti tema">${themeToggleMarkup()}</button>
      </div>
      <div class="lcard">
        <div class="logo">MAY<span>O</span>RA</div>
        <div class="sub">Manufacturing Production Monitoring System</div>
        <form id="loginForm">
          <label>Username<input id="username" autocomplete="username" required></label>
          <label>Password<input id="password" type="password" autocomplete="current-password" required></label>
          <button class="btn" style="width:100%;margin-top:8px">Masuk</button>
        </form>
      </div>
    </div>
  `;

  bindThemeToggle("#loginThemeToggle");

  $("#loginForm").onsubmit = async event => {
    event.preventDefault();
    try {
      const result = await fetch(`${window.MAYORA_API.replace(/\/api$/, "")}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: $("#username").value, password: $("#password").value })
      }).then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Login gagal");
        return data;
      });
      activeUser = result.user || null;
      user = result.user.role;
      view = "dash";
      shell();
    } catch (error) {
      toast(error.message);
    }
  };
}

// ============ ROUTER TAMPILAN DAN HEADBAR ============
// Memilih fungsi render sesuai menu aktif.
const renderView = () => {
  const handlers = { dash, users, master, orders, monitor, qc, report };
  if (handlers[view]) handlers[view]();
};

const headerSubtitle = v => v === "dash"
  ? "Pantau ringkasan dan aktivitas produksi hari ini."
  : `Kelola ${VN[v].toLowerCase()} dengan informasi produksi terkini.`;

// ============ SIDEBAR, PROFIL, SAPAAN, DAN HEADBAR ============
// Merender kerangka aplikasi secara persisten agar transisi sidebar & konten tetap mulus.
// Bagian ini juga membangun navigasi dan memakai fallback peran bila profil tidak tersedia.
async function shell() {
  try {
    S = await api("state");
  } catch (error) {
    toast(error.message || "Tidak dapat terhubung ke server");
    return;
  }

  const r = ROLES[user] || ROLES.admin;
  $("#root").innerHTML = `
    <div class="app">
      <aside>
        <div class="logo">MAY<span>O</span>RA</div>
        <div class="aside-brand-sub">Production Monitoring</div>
        <div class="profile"><div class="avatar">${esc((String(activeUser?.full_name || r.n)).trim().slice(0, 1).toUpperCase())}</div><div class="profile-copy"><small>Pengguna aktif</small><b>${esc(String(activeUser?.full_name || r.n))}</b><span>${esc(activeUser?.department || r.n)}</span></div></div>
        <div class="nav-label">MENU UTAMA</div>
        <div class="nav-list">
          <div class="nav-pill" aria-hidden="true"></div>
          ${r.v.map(v => `<button class="nav ${v === view ? "on" : ""}" data-v="${v}"><span class="nav-icon" aria-hidden="true">${NAV_ICONS[v]}</span><span>${VN[v]}</span><span class="nav-arrow" aria-hidden="true">›</span></button>`).join("")}
        </div>
        <div class="who">
          <div class="who-brand"><span class="status-dot"></span>Sistem produksi aktif</div>
          <button id="out">Keluar dari akun <span aria-hidden="true">↗</span></button>
        </div>
      </aside>
      <main>
        <div class="top">
          <div>
            <div class="welcome">${greeting()}, <b>${esc(String(activeUser?.full_name || r.n))}</b></div>
            <h2>${VN[view]}</h2>
            <p>${headerSubtitle(view)}</p>
          </div>
          <div class="top-actions"><button id="themeToggle" class="theme-toggle" type="button" aria-label="Ganti tema">${themeToggleMarkup()}</button><div id="act"></div></div>
        </div>
        <div id="c"></div>
      </main>
    </div>
  `;

  document.querySelectorAll(".nav").forEach(b => b.onclick = () => {
    switchView(b.dataset.v);
  });

  bindThemeToggle("#themeToggle");

  $("#out").onclick = async () => {
    await fetch(`${window.MAYORA_API.replace(/\/api$/, "")}/auth/logout`, { method: "POST" }).catch(() => {});
    user = null;
    activeUser = null;
    login();
  };

  positionNavPill(true);
  triggerViewReveal();
  renderView();
  if (view === "dash") animateMetrics($("#c"));
}

// ============ PERPINDAHAN MENU TANPA MUAT ULANG SIDEBAR ============
// Perpindahan tab menu tanpa membangun ulang sidebar sehingga indikator pill meluncur halus.
async function switchView(nextView) {
  if (!VN[nextView]) return;
  view = nextView;

  document.querySelectorAll(".nav").forEach(btn => {
    btn.classList.toggle("on", btn.dataset.v === view);
  });
  positionNavPill(false);

  const r = ROLES[user] || ROLES.admin;
  const welcomeEl = $(".top .welcome");
  const titleEl = $(".top h2");
  const descEl = $(".top p");
  const actEl = $("#act");
  if (welcomeEl) welcomeEl.innerHTML = `${greeting()}, <b>${esc(String(activeUser?.full_name || r.n))}</b>`;
  if (titleEl) titleEl.textContent = VN[view];
  if (descEl) descEl.textContent = headerSubtitle(view);
  if (actEl) actEl.innerHTML = "";

  try {
    S = await api("state");
  } catch (error) {
    toast(error.message || "Tidak dapat terhubung ke server");
    return;
  }

  triggerViewReveal();
  renderView();
  if (view === "dash") animateMetrics($("#c"));
}

// ============ RENDER KELOLA PENGGUNA ============
// Menampilkan data pengguna dan formulir sesuai hak akses yang tersedia.
async function users() {
  let data;
  try {
    data = await api("users");
  } catch (error) {
    toast(error.message);
    return;
  }

  const editingUser = editingUserId
    ? data.users.find(u => u.id === editingUserId)
    : null;

  $("#c").innerHTML = `
    ${editingUser ? `
      <div class="card">
        <h3>Edit Pengguna: ${esc(editingUser.full_name)}</h3>
        <form id="editUserForm" class="employee-form">
          <label>ID Pengguna<input name="employee_id" value="${esc(editingUser.employee_id || "")}" required></label>
          <label>Nama Lengkap<input name="full_name" value="${esc(editingUser.full_name)}" required></label>
          <label>Username<input name="username" value="${esc(editingUser.username)}" minlength="3" maxlength="50" required></label>
          <label>Tanggal Lahir<input name="date_of_birth" type="date" value="${esc(editingUser.date_of_birth || "")}" required></label>
          <label>Bidang Pekerjaan
            <select name="role" required>
              ${["production_operator", "production_manager", "qc", "admin"].map(role =>
                `<option value="${role}" ${editingUser.role === role ? "selected" : ""}>${esc(ROLES[role].n)}</option>`
              ).join("")}
            </select>
          </label>
          <label>Departemen/Divisi<input name="department" value="${esc(editingUser.department || "")}"></label>
          <label>No. Telepon<input name="phone" value="${esc(editingUser.phone || "")}"></label>
          <label>Email<input name="email" type="email" value="${esc(editingUser.email || "")}"></label>
          <label>Alamat<textarea name="address" rows="2">${esc(editingUser.address || "")}</textarea></label>
          <button class="btn" type="submit">Simpan Perubahan</button>
          <button class="btn g" id="cancelEditUser" type="button">Batal</button>
        </form>
      </div>
    ` : ""}
    <div class="card">
      <h3>Tambah Pengguna Pekerja</h3>
      <form id="userForm" class="employee-form">
        <label>ID Pengguna<input name="employee_id" placeholder="EMP-1001" required></label>
        <label>Nama Lengkap<input name="full_name" required></label>
        <label>Username<input name="username" minlength="3" maxlength="50" required></label>
        <label>Tanggal Lahir / Password<input name="date_of_birth" type="date" required></label>
        <label>Bidang Pekerjaan
          <select name="role" required>
            <option value="production_operator">Production Operator</option>
            <option value="production_manager">Production Manager</option>
            <option value="qc">Quality Control</option>
            <option value="admin">Administrator</option>
          </select>
        </label>
        <label>Departemen/Divisi<input name="department" placeholder="Produksi"></label>
        <label>No. Telepon<input name="phone" placeholder="08xxxxxxxxxx"></label>
        <label>Email<input name="email" type="email" placeholder="nama@mayora.co"></label>
        <label>Alamat<textarea name="address" rows="2"></textarea></label>
        <button class="btn">Tambah Pengguna</button>
      </form>
      <p style="font-size:12px;color:var(--mu);margin:12px 0 0">Password awal otomatis menggunakan tanggal lahir dengan format YYYY-MM-DD.</p>
    </div>
    <div class="card">
      <div class="card-head">
        <h3>Data Pengguna</h3>
        <span class="card-count">${data.users.length} akun</span>
      </div>
      <div class="scroll">
        <table>
          <tr>
            <th>ID</th>
            <th>Nama</th>
            <th>Username</th>
            <th>Tanggal Lahir</th>
            <th>Password</th>
            <th>Bidang Pekerjaan</th>
            <th>Departemen</th>
            <th>Kontak</th>
            <th>Alamat</th>
            <th>Aksi</th>
          </tr>
          ${data.users.map(u => `
            <tr>
              <td>${esc(u.employee_id || "-")}</td>
              <td>${esc(u.full_name)}</td>
              <td>${esc(u.username)}</td>
              <td>${esc(u.date_of_birth || "-")}</td>
              <td>
                <span class="password-value" data-password-id="${u.id}">••••••••</span>
                <button class="btn s" data-show-password="${u.id}" data-password="${esc(u.password_plain || "")}">Lihat</button>
                ${u.role !== "super_admin" ? `<button class="btn s" data-change-password="${u.id}">Ubah</button>` : ""}
              </td>
              <td>${esc(ROLES[u.role]?.n || u.role)}</td>
              <td>${esc(u.department || "-")}</td>
              <td>${esc(u.phone || "-")}<br>${esc(u.email || "-")}</td>
              <td>${esc(u.address || "-")}</td>
              <td>
                ${u.role !== "super_admin"
                  ? `<button class="btn s" data-edit-user="${u.id}">Edit</button>
                     <button class="btn s g" data-delete-user="${u.id}">Hapus</button>`
                  : "Dilindungi"}
              </td>
            </tr>
          `).join("") || `<tr><td colspan="10" class="empty">Belum ada pengguna.</td></tr>`}
        </table>
      </div>
    </div>
  `;

  $("#userForm").onsubmit = async event => {
    event.preventDefault();
    const f = event.currentTarget;
    const payload = Object.fromEntries(new FormData(f).entries());
    try {
      await api("users", "POST", payload);
      toast("Pengguna berhasil ditambahkan");
      users();
    } catch (error) {
      toast(error.message);
    }
  };

  document.querySelectorAll("[data-delete-user]").forEach(button => {
    button.onclick = async () => {
      if (!confirm("Hapus pengguna ini?")) return;
      try {
        await api(`users/${button.dataset.deleteUser}`, "DELETE");
        toast("Pengguna berhasil dihapus");
        users();
      } catch (error) {
        toast(error.message);
      }
    };
  });

  document.querySelectorAll("[data-edit-user]").forEach(button => {
    button.onclick = () => {
      editingUserId = +button.dataset.editUser;
      users();
    };
  });

  if ($("#cancelEditUser")) $("#cancelEditUser").onclick = () => {
    editingUserId = null;
    users();
  };

  if ($("#editUserForm")) $("#editUserForm").onsubmit = async event => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      await api(`users/${editingUserId}`, "PUT", payload);
      editingUserId = null;
      toast("Data pengguna berhasil diperbarui");
      users();
    } catch (error) {
      toast(error.message);
    }
  };

  document.querySelectorAll("[data-show-password]").forEach(button => {
    button.onclick = () => {
      const value = document.querySelector(`[data-password-id="${button.dataset.showPassword}"]`);
      if (value.textContent === "••••••••") {
        value.textContent = button.dataset.password || "(belum tersedia)";
        button.textContent = "Sembunyikan";
      } else {
        value.textContent = "••••••••";
        button.textContent = "Lihat";
      }
    };
  });

  document.querySelectorAll("[data-change-password]").forEach(button => {
    button.onclick = async () => {
      const password = prompt("Masukkan password baru (minimal 6 karakter):");
      if (password === null) return;
      try {
        await api(`users/${button.dataset.changePassword}/password`, "PUT", { password });
        toast("Password pengguna berhasil diubah");
        users();
      } catch (error) {
        toast(error.message);
      }
    };
  });
}

// ============ RENDER DASHBOARD DAN KARTU METRIK ============
// Merangkum progres produksi, status mesin, dan metrik dari state API.
function dash() {
  const o = S.orders,
        sum = k => o.reduce((a, x) => a + x[k], 0);
  const cnt = s => o.filter(x => x.status === s).length;
  const totalProduced = sum("produced");
  const totalTarget = sum("target");
  const overallPct = pct(totalProduced, totalTarget);
  const qcPct = pct(sum("pass"), sum("inspected"));
  const qcWaiting = o.reduce((acc, x) => acc + Math.max(0, x.produced - x.inspected), 0);
  const runningMachines = S.machines.filter(m => o.some(x => x.machine === m.name && x.status === "InProgress")).length;
  const producedSpark = o.map(x => pct(x.produced, x.target));
  const passSpark = o.map(x => pct(x.pass, x.inspected));

  $("#c").innerHTML = `
    <div class="dash-hero">
      <div class="hero-card">
        <div>
          <div class="hero-eyebrow"><span class="hero-eyebrow-dot"></span>Ringkasan Produksi Live</div>
          <h3 class="hero-title">Capaian target produksi <em>periode ini</em></h3>
          <p class="hero-desc">${totalTarget > 0 ? `${totalProduced.toLocaleString("id-ID")} dari ${totalTarget.toLocaleString("id-ID")} unit telah diproduksi di seluruh perintah aktif.` : "Belum ada target produksi aktif. Tambahkan perintah produksi untuk mulai memantau progres."}</p>
          <div class="hero-meta-row">
            <span class="hero-pill">Berjalan <strong>${cnt("InProgress")}</strong></span>
            <span class="hero-pill">Selesai <strong>${cnt("Completed")}</strong></span>
            <span class="hero-pill">Antrean QC <strong>${qcWaiting}</strong></span>
          </div>
        </div>
        <div class="ring-wrap" aria-label="Progres keseluruhan ${overallPct} persen">
          <svg viewBox="0 0 124 124">
            <circle class="ring-track" cx="62" cy="62" r="52"></circle>
            <circle class="ring-fill" cx="62" cy="62" r="52" data-ring-pct="${overallPct}"></circle>
          </svg>
          <div class="ring-center">
            <span class="ring-value" data-count="${overallPct}" data-suffix="%">${overallPct}%</span>
            <span class="ring-label">Target</span>
          </div>
        </div>
      </div>
      <div class="snapshot-card">
        <div class="snapshot-head">
          <div class="snapshot-num">${runningMachines}</div>
          <div class="snapshot-title-group">
            <b>Mesin Beroperasi</b>
            <small>dari ${S.machines.length} mesin terdaftar</small>
          </div>
        </div>
        <div class="snapshot-list">
          ${S.machines.slice(0, 4).map(m => {
            const a = o.find(x => x.machine === m.name && x.status === "InProgress");
            return `
              <div class="snapshot-item">
                <span class="snapshot-item-name">${esc(m.name)}</span>
                ${a ? `<span class="badge InProgress">Aktif</span>` : `<span class="badge Pending">Idle</span>`}
              </div>
            `;
          }).join("") || `<div class="empty" style="padding:12px">Belum ada data mesin.</div>`}
        </div>
      </div>
    </div>
    <div class="grid">
      <div class="stat">
        <div class="stat-top">
          <span class="stat-icon" aria-hidden="true">${STAT_ICONS.orders}</span>
          <span class="stat-chip">${cnt("Pending")} Pending</span>
        </div>
        <div class="stat-body">
          <small>Total Perintah</small>
          <b data-count="${o.length}">${o.length}</b>
        </div>
        ${sparkBars(producedSpark)}
      </div>
      <div class="stat">
        <div class="stat-top">
          <span class="stat-icon" aria-hidden="true">${STAT_ICONS.running}</span>
          <span class="stat-chip">${cnt("QC")} QC</span>
        </div>
        <div class="stat-body">
          <small>Sedang Berjalan</small>
          <b data-count="${cnt("InProgress")}">${cnt("InProgress")}</b>
        </div>
        ${sparkBars(o.map(x => x.status === "InProgress" ? Math.max(30, pct(x.produced, x.target)) : 12))}
      </div>
      <div class="stat">
        <div class="stat-top">
          <span class="stat-icon" aria-hidden="true">${STAT_ICONS.units}</span>
          <span class="stat-chip">${overallPct}% Target</span>
        </div>
        <div class="stat-body">
          <small>Unit Diproduksi</small>
          <b data-count="${totalProduced}">${totalProduced}</b>
        </div>
        ${sparkBars(o.map(x => x.produced))}
      </div>
      <div class="stat stat--featured">
        <div class="stat-top">
          <span class="stat-icon" aria-hidden="true">${STAT_ICONS.qc}</span>
          <span class="stat-chip">${sum("pass")} Lolos</span>
        </div>
        <div class="stat-body">
          <small>Tingkat Lolos QC</small>
          <b data-count="${qcPct}" data-suffix="%">${qcPct}%</b>
        </div>
        ${sparkBars(passSpark)}
      </div>
    </div>
    <div class="card">
      <div class="card-head">
        <h3>Progres Produksi</h3>
        <span class="card-count">${o.length} perintah</span>
      </div>
      <div class="scroll">
        <table>
          <tr>
            <th>No</th>
            <th>Produk</th>
            <th>Mesin</th>
            <th>Progres</th>
            <th>Status</th>
          </tr>
          ${o.map(x => `
            <tr>
              <td>${x.id}</td>
              <td>${esc(x.product)}</td>
              <td>${esc(x.machine)}</td>
              <td>${bar(x.produced, x.target)}</td>
              <td>${badge(x.status)}</td>
            </tr>
          `).join("") || `<tr><td colspan="5" class="empty">Belum ada perintah produksi.</td></tr>`}
        </table>
      </div>
    </div>
    <div class="card">
      <div class="card-head">
        <h3>Penggunaan Mesin</h3>
        <span class="card-count">${S.machines.length} mesin</span>
      </div>
      <div class="scroll">
        <table>
          <tr>
            <th>Mesin</th>
            <th>Kondisi</th>
          </tr>
          ${S.machines.map(m => {
            const a = o.find(x => x.machine === m.name && x.status === "InProgress");
            return `
              <tr>
                <td>${esc(m.name)}</td>
                <td>${a ? `<span class="badge InProgress">Berjalan · ${a.id}</span>` : `<span class="badge Pending">Idle</span>`}</td>
              </tr>
            `;
          }).join("") || `<tr><td colspan="2" class="empty">Belum ada mesin terdaftar.</td></tr>`}
        </table>
      </div>
    </div>
  `;
}

// ============ RENDER DATA MASTER DAN PERINTAH ============
// Bagian ini menyusun tampilan data referensi dan daftar order produksi.
function master() {
  const block = (t, k) => `
    <div class="card">
      <div class="card-head">
        <h3>${t}</h3>
        <span class="card-count">${S[k].length} item</span>
      </div>
      <form data-k="${k}">
        <label>Nama<input required name="n" placeholder="Masukkan nama baru"></label>
        <button class="btn">Tambah</button>
      </form>
      <div class="scroll" style="margin-top:14px">
        <table>
          ${S[k].map(x => `
            <tr>
              <td>${esc(x.name)}</td>
              <td style="text-align:right">
                <button class="btn s g" data-d="${k}:${x.id}">Hapus</button>
              </td>
            </tr>
          `).join("") || `<tr><td class="empty">Belum ada data.</td></tr>`}
        </table>
      </div>
    </div>
  `;

  $("#c").innerHTML = block("Data Produk", "products") +
                      block("Data Mesin Produksi", "machines") +
                      block("Data Operator", "operators");

  document.querySelectorAll("form[data-k]").forEach(f => f.onsubmit = e => {
    e.preventDefault();
    update(() => api(`master/${f.dataset.k}`, "POST", { name: f.n.value.trim() }), master)
      .then(ok => { if (ok) toast("Data ditambahkan"); });
  });

  document.querySelectorAll("[data-d]").forEach(b => b.onclick = () => {
    const [k, id] = b.dataset.d.split(":");
    update(() => api(`master/${k}/${id}`, "DELETE"), master);
  });
}

function orders() {
  const opt = a => a.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join("");
  const can = ["super_admin", "admin", "production_manager"].includes(user);

  $("#c").innerHTML = (can ? `
    <div class="card">
      <h3>Buat Perintah Produksi</h3>
      <form id="f">
        <label>Produk<select name="p" required>${opt(S.products)}</select></label>
        <label>Target (unit)<input type="number" min="1" name="t" required></label>
        <label>Mesin<select name="m" required>${opt(S.machines)}</select></label>
        <label>Operator<select name="o" required>${opt(S.operators)}</select></label>
        <label>Jadwal selesai<input type="date" name="d" required></label>
        <button class="btn">Buat Order</button>
      </form>
    </div>
  ` : "") + `
    <div class="card">
      <div class="card-head">
        <h3>Daftar Perintah</h3>
        <span class="card-count">${S.orders.length} order</span>
      </div>
      <div class="scroll">
        <table>
          <tr>
            <th>No</th>
            <th>Produk</th>
            <th>Target</th>
            <th>Mesin</th>
            <th>Operator</th>
            <th>Jadwal</th>
            <th>Status</th>
          </tr>
          ${S.orders.map(x => `
            <tr>
              <td>${x.id}</td>
              <td>${esc(x.product)}</td>
              <td>${x.target}</td>
              <td>${esc(x.machine)}</td>
              <td>${esc(x.operator)}</td>
              <td>${x.due}</td>
              <td>${badge(x.status)}</td>
            </tr>
          `).join("") || `<tr><td colspan="7" class="empty">Belum ada order.</td></tr>`}
        </table>
      </div>
    </div>
  `;

  const f = $("#f");
  if (f) f.onsubmit = e => {
    e.preventDefault();
    update(() => api("orders", "POST", {
      product_id: +f.p.value,
      target: +f.t.value,
      machine_id: +f.m.value,
      operator_id: +f.o.value,
      due: f.d.value
    }), orders).then(ok => { if (ok) toast("Perintah produksi dibuat (Pending)"); });
  };
}

// ============ RENDER TABEL MONITORING PRODUKSI ============
// Tabel menampilkan progres order dan aksi produksi sesuai peran.
function monitor() {
  const can = ["super_admin", "admin", "production_operator"].includes(user);

  $("#c").innerHTML = `
    <div class="card">
      <div class="card-head">
        <h3>Aktivitas Produksi</h3>
        <span class="card-count">${S.orders.length} aktivitas</span>
      </div>
      <div class="scroll">
        <table>
          <tr>
            <th>No</th>
            <th>Produk</th>
            <th>Mesin</th>
            <th>Hasil vs Target</th>
            <th>Status</th>
            ${can ? "<th>Aksi</th>" : ""}
          </tr>
          ${S.orders.map(x => `
            <tr>
              <td>${x.id}</td>
              <td>${esc(x.product)}</td>
              <td>${esc(x.machine)}</td>
              <td>${bar(x.produced, x.target)}</td>
              <td>${badge(x.status)}</td>
              ${can ? `
                <td>
                  ${x.status === "Pending"
                    ? `<button class="btn s" data-s="${x._id}">Mulai</button>`
                    : x.status === "InProgress"
                      ? `<div class="mini"><input type="number" min="1" placeholder="+unit" id="u${x.id}"><button class="btn s" data-a="${x._id}">Catat</button></div>`
                      : "—"
                  }
                </td>
              ` : ""}
            </tr>
          `).join("") || `<tr><td colspan="6" class="empty">Belum ada aktivitas.</td></tr>`}
        </table>
      </div>
    </div>
  `;

  document.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
    const o = S.orders.find(x => x._id === +b.dataset.s);
    update(() => api(`orders/${o._id}/start`, "POST"), monitor)
      .then(ok => { if (ok) toast(o.id + " dimulai"); });
  });

  document.querySelectorAll("[data-a]").forEach(b => b.onclick = () => {
    const o = S.orders.find(x => x._id === +b.dataset.a),
          n = +$("#u" + o.id).value;
    if (!(n > 0)) return toast("Isi jumlah unit");
    update(() => api(`orders/${o._id}/production`, "POST", { quantity: n }), monitor)
      .then(ok => { if (ok) toast("Hasil produksi dicatat"); });
  });
}

// ============ RENDER TABEL QUALITY CONTROL ============
// Daftar pemeriksaan menghitung antrean dari data produksi yang tersedia.
function qc() {
  const can = ["super_admin", "admin", "qc"].includes(user);
  const wait = x => x.produced - x.inspected;
  const rows = S.orders.filter(x => x.status !== "Pending");

  $("#c").innerHTML = `
    <div class="card">
      <div class="card-head">
        <h3>Pemeriksaan Kualitas</h3>
        <span class="card-count">${rows.length} order</span>
      </div>
      <div class="scroll">
        <table>
          <tr>
            <th>No</th>
            <th>Produk</th>
            <th>Diproduksi</th>
            <th>Diperiksa</th>
            <th>Lolos</th>
            <th>Gagal</th>
            ${can ? "<th>Periksa</th>" : ""}
          </tr>
          ${rows.map(x => `
            <tr>
              <td>${x.id}</td>
              <td>${esc(x.product)}</td>
              <td>${x.produced}</td>
              <td>${x.inspected}</td>
              <td>${x.pass}</td>
              <td>${x.fail}</td>
              ${can ? `
                <td>
                  ${wait(x) > 0
                    ? `<div class="mini"><input type="number" min="1" max="${wait(x)}" placeholder="diperiksa" id="i${x.id}"><input type="number" min="0" placeholder="gagal" id="g${x.id}"><button class="btn s" data-q="${x._id}">Simpan</button></div>`
                    : "Tidak ada antrean"
                  }
                </td>
              ` : ""}
            </tr>
          `).join("") || `<tr><td colspan="7" class="empty">Belum ada produk untuk diperiksa.</td></tr>`}
        </table>
      </div>
    </div>
  `;

  document.querySelectorAll("[data-q]").forEach(b => b.onclick = () => {
    const o = S.orders.find(x => x._id === +b.dataset.q);
    const i = +$("#i" + o.id).value,
          g = +($("#g" + o.id).value || 0);
    if (!(i > 0) || g < 0 || g > i || i > wait(o)) return toast("Jumlah tidak valid");
    update(() => api(`orders/${o._id}/inspections`, "POST", { inspected: i, failed: g }), qc)
      .then(ok => { if (ok) toast("Hasil QC disimpan"); });
  });
}

// ============ RENDER LAPORAN PRODUKSI ============
// Ringkasan laporan disusun dari state produksi yang diterima dari API.
function report() {
  const canReset = ["super_admin"].includes(user);
  $("#c").innerHTML = `
    <div class="card">
      <div class="card-head">
        <h3>Ringkasan Hasil Produksi</h3>
        <span class="card-count">${S.orders.length} laporan</span>
      </div>
      <div class="scroll">
        <table>
          <tr>
            <th>No</th>
            <th>Produk</th>
            <th>Target</th>
            <th>Diproduksi</th>
            <th>Lolos QC</th>
            <th>Gagal QC</th>
            <th>% Lolos</th>
            <th>Status</th>
          </tr>
          ${S.orders.map(x => `
            <tr>
              <td>${x.id}</td>
              <td>${esc(x.product)}</td>
              <td>${x.target}</td>
              <td>${x.produced}</td>
              <td>${x.pass}</td>
              <td>${x.fail}</td>
              <td>${pct(x.pass, x.inspected)}%</td>
              <td>${badge(x.status)}</td>
            </tr>
          `).join("") || `<tr><td colspan="8" class="empty">Belum ada data.</td></tr>`}
        </table>
      </div>
      ${canReset ? `
        <p style="margin-top:14px;margin-bottom:0">
          <button class="btn g" id="rs">Reset data contoh</button>
        </p>
      ` : ""}
    </div>
  `;

  if ($("#rs")) $("#rs").onclick = () => {
    update(() => api("reset", "POST"), report)
      .then(ok => { if (ok) toast("Data contoh dipulihkan"); });
  };
}

// ============ PEMERIKSAAN SESI DAN PEMUATAN AWAL ============
// Memulihkan sesi aktif sebelum menampilkan dashboard atau halaman login.
async function boot() {
  try {
    const response = await fetch(`${window.MAYORA_API.replace(/\/api$/, "")}/auth/me`);
    const data = await response.json();
    if (!response.ok) throw new Error();
    activeUser = data.user || null;
    user = data.user.role;
    view = "dash";
    await shell();
  } catch {
    login();
  }
}

boot();
