// ============================================================================
// KONFIGURASI SUPABASE & WEBHOOK N8N
// ============================================================================
const CONFIG = {
  SUPABASE_URL: "https://eqrxhlmlznwvqtfvqxkv.supabase.co",
  SUPABASE_PUBLISHABLE_KEY:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVxcnhobG1sem53dnF0ZnZxeGt2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2MjkzMjQsImV4cCI6MjExMTIwNTMyNH0.w6llBOlsnkhQjYPejJWLrJqeepw_TAoY8BqIK3pgvDQ",
  N8N_AI_CS_WEBHOOK_URL: "/api/ai-cs",
};

// Pemetaan kategori Portofolio -> kata kunci nama layanan di tabel `services` Supabase
const PORTFOLIO_TO_SERVICE_MAP = {
  "Video AI": ["video ai", "produksi video"],
  "Custom Website": ["website", "pembuatan website"],
  "Web App": ["aplikasi", "pembuatan aplikasi", "web app"],
  Automation: ["otomatisasi", "workflow", "n8n", "automation"],
};

// ============================================================================
// DATA PORTOFOLIO (DISESUAIKAN DENGAN 4 KATEGORI LAYANAN)
// ============================================================================
const PORTFOLIO_ITEMS = [
  {
    id: "port-video-ads",
    title: "Iklan Video Produk & Hook Performa (9:16 & 16:9)",
    category: "Video AI",
    summary:
      "Kompilasi iklan pendek berfokus hook 3 detik pertama, visual produk tajam, dan pacing siap untuk TikTok Ads, Reels, maupun katalog promosi.",
    description:
      "Dirancang untuk brand dan UMKM yang membutuhkan variasi kreatif iklan cepat tanpa proses produksi fisik yang memakan banyak waktu. Mendukung penyesuaian rasio vertikal maupun horizontal serta sinkronisasi voiceover.",
    tags: ["AI Video Ads", "Hook & Pacing", "Multi-Ratio"],
    thumbnail:
      "https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=900&q=80",
    mediaUrl: "",
    externalUrl: "https://afhi-portfolio.netlify.app/",
  },
  {
    id: "port-video-3d",
    title: "UGC Talking Head & Visualisasi 3D Produk / Mekanis",
    category: "Video AI",
    summary:
      "Konten explainer natural dan penggambaran struktur komponen atau detail produk secara visual agar mudah dipahami audiens.",
    description:
      "Cocok untuk menjelaskan manfaat produk secara meyakinkan maupun memvisualisasikan cara kerja mekanis dan detail kemasan dengan tampilan bersih.",
    tags: ["UGC Style", "3D Visual", "Explainer"],
    thumbnail:
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80",
    mediaUrl: "",
    externalUrl: "https://afhi-portfolio.netlify.app/",
  },
  {
    id: "port-custom-website",
    title: "Website Agensi & Katalog Layanan Interaktif",
    category: "Custom Website",
    summary:
      "Desain website terang, cepat, dan responsif dengan navigasi rapi, filter portofolio, serta struktur siap SEO untuk bisnis lokal maupun global.",
    description:
      "Dibangun dengan tampilan bersih yang fokus pada kepercayaan klien, kecepatan muat tinggi, dan kemudahan pengelolaan konten layanan.",
    tags: ["Company Profile", "Landing Page", "Responsive UI"],
    thumbnail:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80",
    mediaUrl: "",
    externalUrl: "https://afhi-creative.netlify.app/",
  },
  {
    id: "port-web-app",
    title: "Aplikasi Web Kalkulator Paket & Pencatatan Order",
    category: "Web App",
    summary:
      "Aplikasi berbasis web dengan kalkulator add-on dinamis, estimasi waktu otomatis, serta pencatatan transaksi langsung ke database.",
    description:
      "Memudahkan bisnis jasa maupun operasional internal menghitung rincian biaya secara real-time, menyimpan data pesanan ke Supabase, dan memantau progres proyek.",
    tags: ["Web App", "Supabase DB", "Kalkulator Dinamis"],
    thumbnail:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80",
    mediaUrl: "",
    externalUrl: "https://afhi-creative.netlify.app/",
  },
  {
    id: "port-automation",
    title: "AI Customer Service & Workflow Otomatisasi n8n",
    category: "Automation",
    summary:
      "Asisten layanan pelanggan otomatis berbasis AI yang terhubung ke database katalog serta alur notifikasi dan pemrosesan data via n8n.",
    description:
      "Menjawab pertanyaan calon klien 24/7 berdasarkan data paket terbaru, menjaga konteks percakapan, dan mengotomatiskan alur kerja bisnis tanpa input berulang.",
    tags: ["n8n Workflow", "AI Agent", "API Integration"],
    thumbnail:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
    mediaUrl: "",
    externalUrl: "https://afhi-creative.netlify.app/",
  },
];

const state = {
  currency: "IDR",
  services: [],
  packages: [],
  addons: [],
  activeServiceId: null,
  activePortfolioCategory: "Semua",
  selectedPackage: null,
  addonQuantities: {}, // { [addonId]: quantity }
  aiSessionId: "sess_" + Math.random().toString(36).slice(2, 12),
};

// ============================================================================
// SINKRONISASI KATEGORI PORTOFOLIO -> TAB LAYANAN & PAKET
// ============================================================================
function syncServiceTabByPortfolioCategory(portfolioCategory) {
  if (!portfolioCategory || portfolioCategory === "Semua") return;
  if (!Array.isArray(state.services) || state.services.length === 0) return;

  const keywords = PORTFOLIO_TO_SERVICE_MAP[portfolioCategory] || [
    portfolioCategory.toLowerCase(),
  ];

  const matchedService = state.services.find((srv) => {
    const srvName = String(srv.name || "").toLowerCase();
    const srvSlug = String(srv.slug || "").toLowerCase();
    return keywords.some(
      (kw) => srvName.includes(kw) || srvSlug.includes(kw),
    );
  });

  if (matchedService && matchedService.id !== state.activeServiceId) {
    state.activeServiceId = matchedService.id;
    renderTabs();
    renderPackages();
  }
}

// ============================================================================
// RENDER PORTOFOLIO & MODAL PRATINJAU
// ============================================================================
function renderPortfolioFilters() {
  const filtersEl = document.getElementById("portfolioFilters");
  if (!filtersEl) return;

  const categories = [
    "Semua",
    "Video AI",
    "Custom Website",
    "Web App",
    "Automation",
  ];
  filtersEl.innerHTML = "";

  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tab-btn ${state.activePortfolioCategory === cat ? "active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      state.activePortfolioCategory = cat;
      renderPortfolioFilters();
      renderPortfolioGrid();
      syncServiceTabByPortfolioCategory(cat);
    });
    filtersEl.appendChild(btn);
  });
}

function renderPortfolioGrid() {
  const grid = document.getElementById("portfolioGrid");
  if (!grid) return;

  const items =
    state.activePortfolioCategory === "Semua"
      ? PORTFOLIO_ITEMS
      : PORTFOLIO_ITEMS.filter(
          (item) => item.category === state.activePortfolioCategory,
        );

  if (items.length === 0) {
    grid.innerHTML = `<p class="pkg-audience">Belum ada karya untuk kategori ini.</p>`;
    return;
  }

  grid.innerHTML = "";
  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "portfolio-card";
    const tagsHtml = Array.isArray(item.tags)
      ? item.tags
          .map((t) => `<span class="portfolio-tag">${escapeHtml(t)}</span>`)
          .join("")
      : "";

    card.innerHTML = `
      <div>
        <div class="portfolio-thumb" data-port-id="${escapeHtml(item.id)}">
          <img
            src="${escapeHtml(item.thumbnail)}"
            alt="${escapeHtml(item.title)}"
            loading="lazy"
          />
          <span class="portfolio-play-badge">Lihat Detail</span>
        </div>
        <div class="portfolio-body">
          <span class="portfolio-cat">${escapeHtml(item.category)}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p class="portfolio-summary">${escapeHtml(item.summary)}</p>
          <div class="portfolio-tags">${tagsHtml}</div>
          <div class="portfolio-card-actions">
            <button
              type="button"
              class="btn btn-secondary btn-sm flex-1 detail-port-btn"
              data-port-id="${escapeHtml(item.id)}"
            >
              Pratinjau
            </button>
            <a
              href="#services-section"
              class="btn btn-primary btn-sm flex-1 select-port-pkg-btn"
            >
              Pilih Paket
            </a>
          </div>
        </div>
      </div>
    `;

    card
      .querySelector(".portfolio-thumb")
      .addEventListener("click", () => openPortfolioModal(item));
    card
      .querySelector(".detail-port-btn")
      .addEventListener("click", () => openPortfolioModal(item));
    card
      .querySelector(".select-port-pkg-btn")
      .addEventListener("click", () => {
        syncServiceTabByPortfolioCategory(item.category);
      });

    grid.appendChild(card);
  });
}

function getEmbedUrl(url) {
  if (!url) return "";
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/,
  );
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }
  return url;
}

function openPortfolioModal(item) {
  const modal = document.getElementById("portfolioModal");
  const stage = document.getElementById("portfolioMediaStage");
  const extBtn = document.getElementById("portfolioExternalLink");
  const orderCta = document.getElementById("portfolioOrderCta");

  document.getElementById("portfolioModalCategory").textContent = item.category;
  document.getElementById("portfolioModalTitle").textContent = item.title;
  document.getElementById("portfolioModalDesc").textContent =
    item.description || item.summary;

  orderCta.dataset.category = item.category;

  const tagsEl = document.getElementById("portfolioModalTags");
  tagsEl.innerHTML = Array.isArray(item.tags)
    ? item.tags
        .map((t) => `<span class="portfolio-tag">${escapeHtml(t)}</span>`)
        .join("")
    : "";

  const mediaUrl = String(item.mediaUrl || "").trim();
  if (mediaUrl && /\.(mp4|webm|ogg)(\?.*)?$/i.test(mediaUrl)) {
    stage.innerHTML = `<video src="${escapeHtml(mediaUrl)}" controls playsinline></video>`;
  } else if (
    mediaUrl &&
    (mediaUrl.includes("youtube.com") ||
      mediaUrl.includes("youtu.be") ||
      mediaUrl.includes("drive.google.com"))
  ) {
    const src = mediaUrl.includes("drive.google.com")
      ? mediaUrl.replace("/view", "/preview")
      : getEmbedUrl(mediaUrl);
    stage.innerHTML = `<iframe src="${escapeHtml(src)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  } else {
    stage.innerHTML = `<img src="${escapeHtml(item.thumbnail)}" alt="${escapeHtml(item.title)}" />`;
  }

  if (item.externalUrl) {
    extBtn.href = item.externalUrl;
    extBtn.classList.remove("hidden");
  } else {
    extBtn.classList.add("hidden");
  }

  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
}

function closePortfolioModal() {
  const modal = document.getElementById("portfolioModal");
  const stage = document.getElementById("portfolioMediaStage");
  stage.innerHTML = "";
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
}

// ============================================================================
// FORMATTER MATA UANG
// ============================================================================
function formatMoney(amountIdr, amountUsd) {
  if (state.currency === "USD") {
    const val = Number(amountUsd ?? Math.round((amountIdr || 0) / 15500));
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val);
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amountIdr || 0));
}

function getUnitPrice(item) {
  if (state.currency === "USD") {
    return Number(item.price_usd ?? Math.round((item.price_idr || 0) / 15500));
  }
  return Number(item.price_idr || 0);
}

// ============================================================================
// FETCH KATALOG DARI SUPABASE REST API
// ============================================================================
async function sbFetch(path, options = {}) {
  const url = `${CONFIG.SUPABASE_URL}/rest/v1/${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      apikey: CONFIG.SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${CONFIG.SUPABASE_PUBLISHABLE_KEY}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase error (${res.status}): ${errText}`);
  }
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

async function loadCatalog() {
  const banner = document.getElementById("statusBanner");
  try {
    const [services, packages, addons] = await Promise.all([
      sbFetch("services?is_active=eq.true&order=sort_order.asc"),
      sbFetch("packages?is_active=eq.true&order=sort_order.asc"),
      sbFetch("addons?is_active=eq.true&order=sort_order.asc"),
    ]);

    state.services = services || [];
    state.packages = packages || [];
    state.addons = addons || [];

    if (state.services.length > 0 && !state.activeServiceId) {
      state.activeServiceId = state.services[0].id;
    }

    banner.classList.add("hidden");
    renderTabs();
    renderPackages();

    if (state.activePortfolioCategory !== "Semua") {
      syncServiceTabByPortfolioCategory(state.activePortfolioCategory);
    }
  } catch (err) {
    banner.textContent = `Gagal memuat katalog dari Supabase. Pastikan SUPABASE_PUBLISHABLE_KEY sudah diisi dan RLS aktif. Detail: ${err.message}`;
    banner.classList.remove("hidden");
  }
}

// ============================================================================
// RENDER TABS & KARTU PAKET
// ============================================================================
function renderTabs() {
  const tabsEl = document.getElementById("categoryTabs");
  tabsEl.innerHTML = "";

  state.services.forEach((srv) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tab-btn ${srv.id === state.activeServiceId ? "active" : ""}`;
    btn.textContent = srv.name;
    btn.addEventListener("click", () => {
      state.activeServiceId = srv.id;
      renderTabs();
      renderPackages();
    });
    tabsEl.appendChild(btn);
  });
}

function renderPackages() {
  const grid = document.getElementById("packagesGrid");
  const filtered = state.packages.filter(
    (p) => p.service_id === state.activeServiceId,
  );

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="pkg-audience">Belum ada paket aktif untuk kategori ini.</p>`;
    return;
  }

  grid.innerHTML = "";
  filtered.forEach((pkg) => {
    const deliverables = Array.isArray(pkg.deliverables)
      ? pkg.deliverables
      : [];
    const card = document.createElement("article");
    card.className = `pkg-card ${pkg.is_popular ? "popular" : ""}`;
    card.innerHTML = `
      <div>
        <div class="pkg-top">
          <span class="pkg-tier">${escapeHtml(pkg.tier_name)}</span>
          ${pkg.is_popular ? `<span class="badge-popular">Paling Populer</span>` : ""}
        </div>
        <h3>${escapeHtml(pkg.title)}</h3>
        <p class="pkg-audience">${escapeHtml(pkg.target_audience || "")}</p>
        <div class="pkg-price">${formatMoney(pkg.price_idr, pkg.price_usd)}</div>
        <p class="pkg-meta">Estimasi ${pkg.estimated_days} hari kerja • ${pkg.revision_quota}x revisi minor</p>
        <ul class="pkg-deliverables">
          ${deliverables.map((d) => `<li>${escapeHtml(String(d))}</li>`).join("")}
        </ul>
      </div>
      <button type="button" class="btn btn-primary btn-full select-pkg-btn" data-pkg-id="${pkg.id}">
        Pilih Paket Ini
      </button>
    `;

    card
      .querySelector(".select-pkg-btn")
      .addEventListener("click", () => openCheckout(pkg));
    grid.appendChild(card);
  });
}

// ============================================================================
// MODAL CHECKOUT & KALKULATOR ADD-ON
// ============================================================================
function openCheckout(pkg) {
  state.selectedPackage = pkg;
  state.addonQuantities = {};

  const service = state.services.find((s) => s.id === pkg.service_id);
  document.getElementById("checkoutCategoryLabel").textContent = service
    ? service.name
    : "Layanan";
  document.getElementById("checkoutTitle").textContent =
    `${pkg.tier_name} — ${pkg.title}`;
  document.getElementById("orderFeedback").classList.add("hidden");

  renderAddonsForPackage(pkg.service_id);
  recalculateSummary();

  const modal = document.getElementById("checkoutModal");
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
}

function closeCheckout() {
  const modal = document.getElementById("checkoutModal");
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
}

function renderAddonsForPackage(serviceId) {
  const listEl = document.getElementById("addonsList");
  const catAddons = state.addons.filter((a) => a.service_id === serviceId);

  if (catAddons.length === 0) {
    listEl.innerHTML = `<p class="pkg-audience">Tidak ada opsi add-on tambahan untuk kategori ini.</p>`;
    return;
  }

  listEl.innerHTML = "";
  catAddons.forEach((addon) => {
    const qty = state.addonQuantities[addon.id] || 0;
    const row = document.createElement("div");
    row.className = "addon-item";

    const priceText = formatMoney(addon.price_idr, addon.price_usd);
    const daysText =
      addon.extra_days_per_unit > 0
        ? ` • +${addon.extra_days_per_unit} hari`
        : "";

    let controlHtml = "";
    if (addon.input_type === "toggle") {
      controlHtml = `
        <input type="checkbox" class="addon-toggle" data-addon-id="${addon.id}" ${qty > 0 ? "checked" : ""} />
      `;
    } else {
      controlHtml = `
        <div class="qty-control">
          <button type="button" class="qty-btn qty-dec" data-addon-id="${addon.id}">-</button>
          <span class="qty-val" id="qty_${addon.id}">${qty}</span>
          <button type="button" class="qty-btn qty-inc" data-addon-id="${addon.id}">+</button>
        </div>
      `;
    }

    row.innerHTML = `
      <div class="addon-info">
        <strong>${escapeHtml(addon.name)}</strong>
        <span>${priceText} / ${escapeHtml(addon.unit_label)}${daysText}</span>
      </div>
      ${controlHtml}
    `;

    const toggleInput = row.querySelector(".addon-toggle");
    if (toggleInput) {
      toggleInput.addEventListener("change", (e) => {
        state.addonQuantities[addon.id] = e.target.checked ? 1 : 0;
        recalculateSummary();
      });
    }

    const decBtn = row.querySelector(".qty-dec");
    const incBtn = row.querySelector(".qty-inc");
    if (decBtn && incBtn) {
      decBtn.addEventListener("click", () => {
        const cur = state.addonQuantities[addon.id] || 0;
        if (cur > 0) {
          state.addonQuantities[addon.id] = cur - 1;
          document.getElementById(`qty_${addon.id}`).textContent =
            state.addonQuantities[addon.id];
          recalculateSummary();
        }
      });
      incBtn.addEventListener("click", () => {
        const cur = state.addonQuantities[addon.id] || 0;
        const maxQ = addon.max_quantity || 10;
        if (cur < maxQ) {
          state.addonQuantities[addon.id] = cur + 1;
          document.getElementById(`qty_${addon.id}`).textContent =
            state.addonQuantities[addon.id];
          recalculateSummary();
        }
      });
    }

    listEl.appendChild(row);
  });
}

function calculateTotals() {
  const pkg = state.selectedPackage;
  if (!pkg) {
    return {
      pkgPrice: 0,
      addonsTotal: 0,
      grandTotal: 0,
      totalDays: 0,
      selectedItems: [],
    };
  }

  const pkgPrice = getUnitPrice(pkg);
  let addonsTotal = 0;
  let extraDays = 0;
  const selectedItems = [];

  Object.entries(state.addonQuantities).forEach(([addonId, qty]) => {
    if (!qty || qty <= 0) return;
    const addon = state.addons.find((a) => a.id === addonId);
    if (!addon) return;

    const unitPrice = getUnitPrice(addon);
    const subtotal = unitPrice * qty;
    const daysAdded = (addon.extra_days_per_unit || 0) * qty;

    addonsTotal += subtotal;
    extraDays += daysAdded;
    selectedItems.push({
      addon,
      qty,
      unitPrice,
      subtotal,
      daysAdded,
    });
  });

  return {
    pkgPrice,
    addonsTotal,
    grandTotal: pkgPrice + addonsTotal,
    totalDays: Number(pkg.estimated_days || 0) + extraDays,
    selectedItems,
  };
}

function recalculateSummary() {
  const pkg = state.selectedPackage;
  if (!pkg) return;

  const { pkgPrice, grandTotal, totalDays, selectedItems } = calculateTotals();
  const currCode = state.currency;

  const fmt = (num) =>
    new Intl.NumberFormat(currCode === "USD" ? "en-US" : "id-ID", {
      style: "currency",
      currency: currCode,
      maximumFractionDigits: 0,
    }).format(num);

  document.getElementById("summaryPackageName").textContent =
    `${pkg.tier_name} (${pkg.title})`;
  document.getElementById("summaryPackagePrice").textContent = fmt(pkgPrice);

  const addonsBox = document.getElementById("summaryAddonsContainer");
  if (selectedItems.length === 0) {
    addonsBox.innerHTML = `<span>Tanpa add-on tambahan</span>`;
  } else {
    addonsBox.innerHTML = selectedItems
      .map(
        (item) =>
          `<div class="summary-row"><span>${escapeHtml(item.addon.name)} x${item.qty}</span><span>${fmt(item.subtotal)}</span></div>`,
      )
      .join("");
  }

  document.getElementById("summaryDays").textContent =
    `${totalDays} hari kerja`;
  document.getElementById("summaryGrandTotal").textContent = fmt(grandTotal);
}

// ============================================================================
// SIMPAN PESANAN KE SUPABASE (ORDERS + ORDER_ADDONS)
// ============================================================================
document.getElementById("orderForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const pkg = state.selectedPackage;
  if (!pkg) return;

  const submitBtn = document.getElementById("submitOrderBtn");
  const feedback = document.getElementById("orderFeedback");
  submitBtn.disabled = true;
  submitBtn.textContent = "Menyimpan pesanan...";
  feedback.classList.add("hidden");

  try {
    const { pkgPrice, addonsTotal, grandTotal, totalDays, selectedItems } =
      calculateTotals();
    const orderCode = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;

    const payload = {
      order_code: orderCode,
      package_id: pkg.id,
      client_name: document.getElementById("clientName").value.trim(),
      client_email: document.getElementById("clientEmail").value.trim(),
      client_phone: document.getElementById("clientPhone").value.trim(),
      client_company:
        document.getElementById("clientCompany").value.trim() || null,
      project_brief:
        document.getElementById("projectBrief").value.trim() || null,
      currency: state.currency,
      package_price_amount: Math.round(pkgPrice),
      addons_total_amount: Math.round(addonsTotal),
      grand_total_amount: Math.round(grandTotal),
      estimated_total_days: totalDays,
      status: "pending_payment",
    };

    const createdOrders = await sbFetch("orders", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(payload),
    });

    const createdOrder = Array.isArray(createdOrders)
      ? createdOrders[0]
      : createdOrders;

    if (createdOrder && selectedItems.length > 0) {
      const orderAddonsPayload = selectedItems.map((item) => ({
        order_id: createdOrder.id,
        addon_id: item.addon.id,
        addon_name_snapshot: item.addon.name,
        unit_price_amount: Math.round(item.unitPrice),
        quantity: item.qty,
        subtotal_amount: Math.round(item.subtotal),
        extra_days_snapshot: item.daysAdded,
      }));

      await sbFetch("order_addons", {
        method: "POST",
        body: JSON.stringify(orderAddonsPayload),
      });
    }

    feedback.className = "order-feedback success";
    feedback.innerHTML = `Pesanan berhasil dicatat dengan kode <strong>${escapeHtml(orderCode)}</strong>. Tahap pembayaran otomatis akan terhubung setelah webhook payment gateway &amp; n8n diaktifkan.`;
    feedback.classList.remove("hidden");
    document.getElementById("orderForm").reset();
  } catch (err) {
    feedback.className = "order-feedback error";
    feedback.textContent = `Gagal menyimpan pesanan: ${err.message}`;
    feedback.classList.remove("hidden");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Buat Pesanan Sekarang";
  }
});

// ============================================================================
// WIDGET AI CUSTOMER SERVICE (TERHUBUNG KE WEBHOOK N8N)
// ============================================================================
function toggleAiWidget(forceOpen = null) {
  const panel = document.getElementById("aiWidgetPanel");
  const isHidden = panel.classList.contains("hidden");
  const shouldOpen = forceOpen !== null ? forceOpen : isHidden;
  panel.classList.toggle("hidden", !shouldOpen);
}

function formatChatMarkdown(text) {
  let html = escapeHtml(String(text || ""));

  // Ubah **teks** menjadi <strong>teks</strong>
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  // Ubah tautan https://... menjadi link aktif
  html = html.replace(
    /(https?:\/\/[^\s<]+)/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: underline; word-break: break-all;">$1</a>',
  );

  // Ubah mailto:... atau alamat email biasa menjadi link email aktif
  html = html.replace(
    /(?:mailto:)?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})(?:\?([^\s<]+))?/g,
    (_, email, query) => {
      const href = query
        ? `mailto:${email}?${query}`
        : `mailto:${email}?subject=Referensi%20Foto%20Produk%20%26%20Karakter%20-%20Afhi%20Creative`;
      return `<a href="${href}" style="color: inherit; text-decoration: underline; word-break: break-all;">${email}</a>`;
    },
  );

  // Ubah baris baru \n menjadi <br>
  html = html.replace(/\n/g, "<br>");
  return html;
}

function appendAiMessage(text, sender = "bot") {
  const box = document.getElementById("aiMessages");
  const div = document.createElement("div");
  div.className = `ai-msg ${sender}`;
  if (sender === "bot") {
    div.innerHTML = formatChatMarkdown(text);
  } else {
    div.textContent = text;
  }
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

async function sendAiQuestion(question) {
  const cleanQ = question.trim();
  if (!cleanQ) return;

  appendAiMessage(cleanQ, "user");

  if (!CONFIG.N8N_AI_CS_WEBHOOK_URL) {
    appendAiMessage(
      "Widget AI CS siap dihubungkan ke webhook n8n. Setelah Workflow AI Agent di n8n aktif, masukkan URL webhook-nya ke N8N_AI_CS_WEBHOOK_URL di file app.js.",
      "bot",
    );
    return;
  }

  const thinkingEl = document.createElement("div");
  thinkingEl.className = "ai-msg bot";
  thinkingEl.textContent = "Menyiapkan jawaban...";
  document.getElementById("aiMessages").appendChild(thinkingEl);

  try {
    const res = await fetch(CONFIG.N8N_AI_CS_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: state.aiSessionId,
        message: cleanQ,
        currency: state.currency,
      }),
    });

    const rawText = await res.text();
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${rawText.slice(0, 160)}`);
    }

    const cleanedRaw = rawText.trim().replace(/^=+/, "");

    let data = {};
    if (cleanedRaw) {
      try {
        data = JSON.parse(cleanedRaw);
      } catch {
        data = { reply: cleanedRaw };
      }
    }

    const payload = Array.isArray(data) ? data[0] || {} : data;
    const replyText =
      payload.reply || payload.output || payload.text || payload.message || "";

    thinkingEl.remove();
    appendAiMessage(
      replyText ||
        "Maaf, saya belum dapat memproses pertanyaan tersebut saat ini.",
      "bot",
    );
  } catch (err) {
    console.error("AI CS Webhook Error:", err);
    thinkingEl.remove();
    appendAiMessage(
      "Terjadi gangguan koneksi ke layanan AI. Silakan coba lagi beberapa saat.",
      "bot",
    );
  }
}

// ============================================================================
// EVENT LISTENERS & INISIALISASI
// ============================================================================
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

document.querySelectorAll(".curr-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.currency = btn.dataset.curr;
    document
      .querySelectorAll(".curr-btn")
      .forEach((b) => b.classList.toggle("active", b === btn));
    renderPackages();
    if (state.selectedPackage) {
      renderAddonsForPackage(state.selectedPackage.service_id);
      recalculateSummary();
    }
  });
});

document
  .getElementById("closePortfolioBtn")
  .addEventListener("click", closePortfolioModal);
document.getElementById("portfolioModal").addEventListener("click", (e) => {
  if (e.target.id === "portfolioModal") closePortfolioModal();
});
document.getElementById("portfolioOrderCta").addEventListener("click", (e) => {
  const cat = e.currentTarget.dataset.category;
  if (cat) syncServiceTabByPortfolioCategory(cat);
  closePortfolioModal();
});

document
  .getElementById("closeCheckoutBtn")
  .addEventListener("click", closeCheckout);
document.getElementById("checkoutModal").addEventListener("click", (e) => {
  if (e.target.id === "checkoutModal") closeCheckout();
});

document
  .getElementById("openAiCsBtn")
  .addEventListener("click", () => toggleAiWidget(true));
document
  .getElementById("aiWidgetFab")
  .addEventListener("click", () => toggleAiWidget());
document
  .getElementById("closeAiWidgetBtn")
  .addEventListener("click", () => toggleAiWidget(false));

document.querySelectorAll(".quick-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    toggleAiWidget(true);
    sendAiQuestion(chip.dataset.q);
  });
});

document.getElementById("aiChatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("aiChatInput");
  const q = input.value;
  input.value = "";
  sendAiQuestion(q);
});

document.getElementById("yearSpan").textContent = new Date().getFullYear();
renderPortfolioFilters();
renderPortfolioGrid();
loadCatalog();