/* =========================================================
   Portfolio site JavaScript (vanilla only)

   What to customize:
   - PROJECTS array (8–10 seed projects below)
   - Featured selection (set featured: true)
   - Your links in index.html (Resume/GitHub/LinkedIn/Email)

   Explorer features:
   - Search (global)
   - Filters (category/type/year/tech)
   - Sorting (year/impact/title + clickable column sorts)
   - Grouping (category/type/tech/year)
   - Table ↔ cards toggle
   - Click row/card to open modal detail panel
   - Empty state
   - Quick filters (chips in hero)
   ========================================================= */

// ---------------------------
// Seed data (replace with yours)
// ---------------------------
const PROJECTS = [
  {
    id: "evsi-pipeline",
    title: "EVSI Pipeline for A/B Tests (Bayesian Decision Theory)",
    category: "Experimentation",
    type: "Data",
    year: 2025,
    tech: ["Python", "Bayesian", "Monte Carlo", "Regression"],
    impact: "Enabled early experiment stoppage; quantified information gain vs delayed deployment cost.",
    impactScore: 10,
    description:
      "Designed a regression-based Expected Value of Sample Information (EVSI) pipeline to evaluate A/B tests using Bayesian decision theory. Simulated 5,000 Monte Carlo runs per configuration across tiny effect sizes (Δ as small as 0.0001) to model posterior updates and marginal user impact, clarifying when more data is no longer worth waiting for.",
    links: { repo: "", demo: "", writeup: "" },
    featured: true,
  },
  {
    id: "inventory-forecasting",
    title: "Inventory Forecasting Pipeline (ARIMA/Prophet/LSTM per SKU)",
    category: "Forecasting",
    type: "Data",
    year: 2025,
    tech: ["Python", "ARIMA", "Prophet", "LSTM", "Docker", "GCP"],
    impact: "Benchmarked multiple models and selected best per SKU; achieved SMAPE as low as 25.82% on SKUs.",
    impactScore: 9,
    description:
      "Built an end-to-end inventory forecasting pipeline that preprocesses customer-uploaded data, benchmarks time-series models (ARIMA, Prophet, LSTM), and selects the optimal model per SKU. Tuned an LSTM with a dynamic learning rate and deployed the workflow on Google Cloud Platform using Docker for scalability.",
    links: { repo: "", demo: "", writeup: "" },
    featured: true,
  },
  {
    id: "energy-forecasting",
    title: "Energy Demand + Solar Generation Forecasting (PyTorch LSTM)",
    category: "Forecasting",
    type: "Data",
    year: 2025,
    tech: ["PyTorch", "Python", "LSTM", "Open-Meteo", "Feature Engineering"],
    impact: "Average SMAPE 11.66% (demand) and 16.49% (solar), beating SARIMAX and Prophet baselines.",
    impactScore: 9,
    description:
      "Built an LSTM-based forecasting model in PyTorch to predict building energy demand and solar generation. Integrated Open-Meteo weather forecasts with historical solar power generation to engineer weather-based features and tuned architecture/hyperparameters to reduce error (MAPE as low as 11.88% for energy demand).",
    links: { repo: "", demo: "", writeup: "" },
    featured: true,
  },
  {
    id: "berkeley-data-team",
    title: "Program Impact Analysis (Survey Data + Tableau Dashboards)",
    category: "Analytics",
    type: "Data",
    year: 2025,
    tech: ["Python", "Data Cleaning", "Tableau", "Storytelling"],
    impact: "Enabled leadership to track trends and outcomes with interactive dashboards.",
    impactScore: 7,
    description:
      "Cleaned and compiled multi-year survey data, aligning current cohort responses with first-year baselines to support program impact analysis. Built interactive Tableau dashboards to communicate key findings and trends to program leadership and non-technical stakeholders.",
    links: { repo: "", demo: "", writeup: "" },
    featured: false,
  },
  {
    id: "java-game",
    title: "Procedural Java Game (Graph + Pathfinding + Save/Load)",
    category: "Algorithms",
    type: "Tooling",
    year: 2024,
    tech: ["Java", "Dijkstra", "Data Structures", "Procedural Generation"],
    impact: "Procedurally generated worlds with pathfinding; robust save/load support.",
    impactScore: 7,
    description:
      "Designed procedurally generated 2D tiled worlds using seed-based randomness. Implemented custom data structures (priority queue and disjoint sets) to construct a connected graph of rooms, added player movement + pathfinding using Dijkstra’s algorithm, and supported saving/loading game state via file I/O.",
    links: { repo: "", demo: "", writeup: "" },
    featured: false,
  },
  {
    id: "experiment-sim",
    title: "Experiment Simulation Harness (Monte Carlo)",
    category: "Experimentation",
    type: "Data",
    year: 2025,
    tech: ["Python", "Simulation", "Statistics"],
    impact: "Stress-tested decision thresholds across effect sizes and sample sizes.",
    impactScore: 6,
    description:
      "A reusable Monte Carlo harness for exploring A/B test behavior under small effects, noisy metrics, and different stopping rules. Built to make experimentation tradeoffs tangible and auditable.",
    links: { repo: "", demo: "", writeup: "" },
    featured: false,
  },
  {
    id: "time-series-benchmark",
    title: "Time-Series Model Benchmarking (ARIMA vs Prophet vs LSTM)",
    category: "Forecasting",
    type: "Data",
    year: 2025,
    tech: ["Python", "ARIMA", "Prophet", "LSTM", "Evaluation"],
    impact: "Standardized evaluation across models; made model selection faster and repeatable.",
    impactScore: 6,
    description:
      "Built a benchmarking layer to compare classical and neural time-series approaches with consistent preprocessing and metrics (SMAPE/MAPE), making results easy to compare across SKUs and datasets.",
    links: { repo: "", demo: "", writeup: "" },
    featured: false,
  },
  {
    id: "data-cleaning-toolkit",
    title: "Survey Data Cleaning Toolkit",
    category: "Analytics",
    type: "Tooling",
    year: 2025,
    tech: ["Python", "Pandas", "Validation"],
    impact: "Reduced time spent reconciling cohorts and inconsistent responses.",
    impactScore: 5,
    description:
      "Reusable helpers for cleaning and aligning multi-year survey data: schema normalization, cohort matching, and consistent output tables for dashboards and analysis.",
    links: { repo: "", demo: "", writeup: "" },
    featured: false,
  },
  {
    id: "portfolio-site",
    title: "Portfolio Site + Dataframe-Style Project Explorer",
    category: "Personal",
    type: "Web",
    year: 2026,
    tech: ["HTML", "CSS", "JavaScript"],
    impact: "Recruiter-friendly browsing with search/filter/sort/group + detail modal.",
    impactScore: 6,
    description:
      "A clean, modern portfolio centered around a project explorer that feels like a lightweight data tool. Built with vanilla HTML/CSS/JS, including table and card views, grouping headers, and fast keyword search.",
    links: { repo: "https://github.com/hoogof", demo: "", writeup: "" },
    featured: false,
  },
];

// ---------------------------
// Utilities
// ---------------------------
function $(sel, root = document) {
  return root.querySelector(sel);
}

function $all(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

function uniq(arr) {
  return Array.from(new Set(arr)).sort((a, b) => String(a).localeCompare(String(b)));
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function normalize(str) {
  return String(str ?? "").toLowerCase();
}

function projectSearchBlob(p) {
  return [
    p.title,
    p.category,
    p.type,
    p.year,
    p.impact,
    p.description,
    ...(p.tech || []),
  ]
    .map((x) => normalize(x))
    .join(" | ");
}

function sortBySpec(spec) {
  // spec like: "year-desc", "title-asc"
  const [field, dir] = spec.split("-");
  const sign = dir === "asc" ? 1 : -1;
  return (a, b) => {
    const av = a[field];
    const bv = b[field];
    if (typeof av === "number" && typeof bv === "number") return (av - bv) * sign;
    return String(av ?? "").localeCompare(String(bv ?? "")) * sign;
  };
}

function stableGroupKey(value) {
  const v = value ?? "";
  return String(v);
}

// ---------------------------
// State
// ---------------------------
const state = {
  search: "",
  category: "All",
  type: "All",
  year: "All",
  tech: "All",
  sortSpec: "year-desc",
  groupBy: "",
  view: "table", // table | cards
  // for column header sorting in table:
  columnSort: { field: null, dir: "desc" },
};

// ---------------------------
// DOM refs
// ---------------------------
const els = {
  yearNow: $("#yearNow"),
  featuredGrid: $("#featuredGrid"),

  searchInput: $("#searchInput"),
  filterCategory: $("#filterCategory"),
  filterType: $("#filterType"),
  filterYear: $("#filterYear"),
  filterTech: $("#filterTech"),
  sortBy: $("#sortBy"),
  groupBy: $("#groupBy"),
  clearFilters: $("#clearFilters"),

  viewTable: $("#viewTable"),
  viewCards: $("#viewCards"),
  tableView: $("#tableView"),
  cardView: $("#cardView"),

  tableBody: $("#tableBody"),
  cardsGrid: $("#cardsGrid"),
  resultMeta: $("#resultMeta"),
  emptyState: $("#emptyState"),
  emptyClear: $("#emptyClear"),

  modalBackdrop: $("#modalBackdrop"),
  modalClose: $("#modalClose"),
  modalTitle: $("#modalTitle"),
  modalMeta: $("#modalMeta"),
  modalDescription: $("#modalDescription"),
  modalTech: $("#modalTech"),
  modalImpact: $("#modalImpact"),
  modalLinks: $("#modalLinks"),

  themeToggle: $("#themeToggle"),
  iconSun: null,
  iconMoon: null,

  // Skills / lab
  labCanvas: $("#labCanvas"),
  labShuffle: $("#labShuffle"),
  labReset: $("#labReset"),
};

// ---------------------------
// Initialization
// ---------------------------
function init() {
  els.yearNow.textContent = new Date().getFullYear();

  initTheme();
  renderFeatured();
  initExplorerControls();
  initQuickFilters();
  initKeyboardShortcuts();
  initTableHeaderSorting();
  initTechLab();

  // Initial render
  renderExplorer();
  animateStats();
}

// ---------------------------
// Theme toggle (dark default)
// ---------------------------
function initTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "light") document.documentElement.setAttribute("data-theme", "light");

  if (els.themeToggle) {
    els.iconSun = els.themeToggle.querySelector(".icon-sun");
    els.iconMoon = els.themeToggle.querySelector(".icon-moon");
    updateThemeIcons();

    els.themeToggle.addEventListener("click", () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      if (isLight) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("theme", "dark");
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem("theme", "light");
      }
      updateThemeIcons();
    });
  }
}

function updateThemeIcons() {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  if (els.iconSun) els.iconSun.hidden = isLight;
  if (els.iconMoon) els.iconMoon.hidden = !isLight;
}

// ---------------------------
// Featured section
// ---------------------------
function renderFeatured() {
  const featured = PROJECTS.filter((p) => p.featured).slice(0, 3);

  els.featuredGrid.innerHTML = "";
  for (const p of featured) {
    const card = document.createElement("article");
    card.className = "featured-card";
    card.tabIndex = 0;
    card.role = "button";
    card.setAttribute("aria-label", `Open project details: ${p.title}`);
    card.addEventListener("click", () => openModal(p));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") openModal(p);
    });

    card.innerHTML = `
      <h3>${escapeHtml(p.title)}</h3>
      <p class="meta">${escapeHtml(p.category)} · ${escapeHtml(p.type)} · ${escapeHtml(p.year)}</p>
      <p class="muted">${escapeHtml(p.description)}</p>
      <div class="tag-row">${p.tech.slice(0, 4).map((t) => pillHtml(t)).join("")}</div>
      <div class="actions">
        <button class="button subtle" type="button">View details</button>
      </div>
    `;

    els.featuredGrid.appendChild(card);
  }
}

// ---------------------------
// Explorer controls (filters + select options)
// ---------------------------
function initExplorerControls() {
  // Populate filter option lists from data
  const categories = uniq(PROJECTS.map((p) => p.category));
  const types = uniq(PROJECTS.map((p) => p.type));
  const years = uniq(PROJECTS.map((p) => p.year)).sort((a, b) => b - a);
  const techs = uniq(PROJECTS.flatMap((p) => p.tech || []));

  fillSelect(els.filterCategory, ["All", ...categories]);
  fillSelect(els.filterType, ["All", ...types]);
  fillSelect(els.filterYear, ["All", ...years.map(String)]);
  fillSelect(els.filterTech, ["All", ...techs]);

  // Wire inputs → state
  els.searchInput.addEventListener("input", () => {
    state.search = els.searchInput.value;
    renderExplorer();
  });
  els.filterCategory.addEventListener("change", () => {
    state.category = els.filterCategory.value;
    renderExplorer();
  });
  els.filterType.addEventListener("change", () => {
    state.type = els.filterType.value;
    renderExplorer();
  });
  els.filterYear.addEventListener("change", () => {
    state.year = els.filterYear.value;
    renderExplorer();
  });
  els.filterTech.addEventListener("change", () => {
    state.tech = els.filterTech.value;
    renderExplorer();
  });
  els.sortBy.addEventListener("change", () => {
    state.sortSpec = els.sortBy.value;
    // reset column sort to avoid “two sources of truth”
    state.columnSort = { field: null, dir: "desc" };
    renderExplorer();
  });
  els.groupBy.addEventListener("change", () => {
    state.groupBy = els.groupBy.value;
    renderExplorer();
  });

  // View toggle
  els.viewTable.addEventListener("click", () => setView("table"));
  els.viewCards.addEventListener("click", () => setView("cards"));

  // Clear
  els.clearFilters.addEventListener("click", clearAll);
  els.emptyClear.addEventListener("click", clearAll);
}

function fillSelect(selectEl, values) {
  selectEl.innerHTML = values
    .map((v) => `<option value="${escapeAttr(v)}">${escapeHtml(v)}</option>`)
    .join("");
}

function setView(view) {
  state.view = view;
  const tableOn = view === "table";
  els.tableView.classList.toggle("is-hidden", !tableOn);
  els.cardView.classList.toggle("is-hidden", tableOn);
  els.viewTable.classList.toggle("is-active", tableOn);
  els.viewCards.classList.toggle("is-active", !tableOn);
  els.viewTable.setAttribute("aria-selected", String(tableOn));
  els.viewCards.setAttribute("aria-selected", String(!tableOn));
  renderExplorer();
}

function clearAll() {
  state.search = "";
  state.category = "All";
  state.type = "All";
  state.year = "All";
  state.tech = "All";
  state.sortSpec = "year-desc";
  state.groupBy = "";
  state.columnSort = { field: null, dir: "desc" };

  els.searchInput.value = "";
  els.filterCategory.value = "All";
  els.filterType.value = "All";
  els.filterYear.value = "All";
  els.filterTech.value = "All";
  els.sortBy.value = "year-desc";
  els.groupBy.value = "";

  renderExplorer();
}

// ---------------------------
// Quick filter chips (hero)
// ---------------------------
function initQuickFilters() {
  $all("[data-quick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const field = btn.getAttribute("data-quick");
      const value = btn.getAttribute("data-value");
      if (!field || !value) return;

      // Map chip fields to controls:
      if (field === "category") {
        state.category = value;
        els.filterCategory.value = value;
      } else if (field === "type") {
        state.type = value;
        els.filterType.value = value;
      } else if (field === "tech") {
        state.tech = value;
        els.filterTech.value = value;
      }

      // Scroll to explorer + re-render
      $("#explorer").scrollIntoView({ behavior: "smooth", block: "start" });
      renderExplorer();
    });
  });
}

// ---------------------------
// Keyboard shortcuts
// ---------------------------
function initKeyboardShortcuts() {
  document.addEventListener("keydown", (e) => {
    // Focus search with "/"
    if (e.key === "/" && !isTypingInInput(e.target)) {
      e.preventDefault();
      els.searchInput.focus();
    }

    // Close modal with Escape
    if (e.key === "Escape") {
      closeModal();
    }
  });
}

function isTypingInInput(target) {
  const el = target;
  if (!el) return false;
  const tag = (el.tagName || "").toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable;
}

// ---------------------------
// Table header sorting (click columns)
// ---------------------------
function initTableHeaderSorting() {
  $all(".th.is-sortable").forEach((btn) => {
    btn.addEventListener("click", () => {
      const field = btn.getAttribute("data-sort");
      if (!field) return;

      const isSame = state.columnSort.field === field;
      const dir = isSame && state.columnSort.dir === "desc" ? "asc" : "desc";
      state.columnSort = { field, dir };

      // Keep select sort consistent-ish by setting a close equivalent
      if (field === "year") els.sortBy.value = dir === "desc" ? "year-desc" : "year-asc";
      if (field === "title") els.sortBy.value = "title-asc";
      if (field === "impactScore") els.sortBy.value = "impact-desc";

      renderExplorer();
    });
  });
}

// ---------------------------
// Explorer render pipeline
// ---------------------------
function getFilteredProjects() {
  const q = normalize(state.search.trim());

  return PROJECTS.filter((p) => {
    if (state.category !== "All" && p.category !== state.category) return false;
    if (state.type !== "All" && p.type !== state.type) return false;
    if (state.year !== "All" && String(p.year) !== String(state.year)) return false;
    if (state.tech !== "All" && !(p.tech || []).includes(state.tech)) return false;
    if (q) return projectSearchBlob(p).includes(q);
    return true;
  });
}

function getSortedProjects(projects) {
  const sorted = [...projects];

  // Primary: dropdown sort
  sorted.sort(sortBySpec(state.sortSpec));

  // If user clicked a column header, override with that (table feel)
  if (state.columnSort.field) {
    const { field, dir } = state.columnSort;
    const sign = dir === "asc" ? 1 : -1;
    sorted.sort((a, b) => {
      const av = a[field];
      const bv = b[field];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * sign;
      return String(av ?? "").localeCompare(String(bv ?? "")) * sign;
    });
  }

  return sorted;
}

function groupProjects(projects) {
  const g = state.groupBy;
  if (!g) return [{ key: "", label: "", items: projects }];

  const buckets = new Map();
  for (const p of projects) {
    let key;
    if (g === "tech") {
      // For “group by tech”, pick the first tech as a primary group.
      // (Simple + predictable; keeps grouping lightweight.)
      key = stableGroupKey((p.tech || [])[0] || "Other");
    } else {
      key = stableGroupKey(p[g]);
    }
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(p);
  }

  const keys = Array.from(buckets.keys()).sort((a, b) => a.localeCompare(b));
  return keys.map((k) => ({ key: k, label: k, items: buckets.get(k) }));
}

function renderExplorer() {
  const filtered = getFilteredProjects();
  const sorted = getSortedProjects(filtered);
  const groups = groupProjects(sorted);

  // Meta line
  const activeFilters = [];
  if (state.category !== "All") activeFilters.push(`Category: ${state.category}`);
  if (state.type !== "All") activeFilters.push(`Type: ${state.type}`);
  if (state.year !== "All") activeFilters.push(`Year: ${state.year}`);
  if (state.tech !== "All") activeFilters.push(`Tech: ${state.tech}`);
  if (state.search.trim()) activeFilters.push(`Search: “${state.search.trim()}”`);

  els.resultMeta.textContent =
    `${sorted.length} project${sorted.length === 1 ? "" : "s"}` +
    (activeFilters.length ? ` · ${activeFilters.join(" · ")}` : "");

  // Empty state
  const isEmpty = sorted.length === 0;
  els.emptyState.classList.toggle("is-hidden", !isEmpty);
  els.tableView.classList.toggle("is-hidden", isEmpty || state.view !== "table");
  els.cardView.classList.toggle("is-hidden", isEmpty || state.view !== "cards");

  // Render chosen view
  if (!isEmpty) {
    if (state.view === "table") renderTable(groups);
    else renderCards(groups);
  } else {
    els.tableBody.innerHTML = "";
    els.cardsGrid.innerHTML = "";
  }
}

function renderTable(groups) {
  els.tableBody.innerHTML = "";

  for (const group of groups) {
    if (state.groupBy) {
      const gh = document.createElement("div");
      gh.className = "group-header";
      gh.innerHTML = `
        <div class="group-title">Grouped by ${escapeHtml(capitalize(state.groupBy))}: ${escapeHtml(group.label)}</div>
        <div class="group-count">${group.items.length}</div>
      `;
      els.tableBody.appendChild(gh);
    }

    for (const p of group.items) {
      const row = document.createElement("div");
      row.className = "row is-clickable";
      row.role = "row";
      row.tabIndex = 0;
      row.setAttribute("aria-label", `Open project details: ${p.title}`);

      row.addEventListener("click", () => openModal(p));
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") openModal(p);
      });

      row.innerHTML = `
        ${cellHtml("Project", `<strong>${escapeHtml(p.title)}</strong>`)}
        ${cellHtml("Category", escapeHtml(p.category))}
        ${cellHtml("Type", escapeHtml(p.type))}
        ${cellHtml("Year", escapeHtml(p.year))}
        ${cellHtml("Impact", escapeHtml(p.impactScore))}
        ${cellHtml("Tech", (p.tech || []).slice(0, 4).map((t) => pillHtml(t, true)).join(""))}
      `;

      els.tableBody.appendChild(row);
    }
  }
}

function renderCards(groups) {
  els.cardsGrid.innerHTML = "";

  for (const group of groups) {
    if (state.groupBy) {
      const gh = document.createElement("div");
      gh.className = "group-header";
      gh.innerHTML = `
        <div class="group-title">Grouped by ${escapeHtml(capitalize(state.groupBy))}: ${escapeHtml(group.label)}</div>
        <div class="group-count">${group.items.length}</div>
      `;
      els.cardsGrid.appendChild(gh);
    }

    for (const p of group.items) {
      const card = document.createElement("article");
      card.className = "proj-card";
      card.tabIndex = 0;
      card.role = "button";
      card.setAttribute("aria-label", `Open project details: ${p.title}`);
      card.addEventListener("click", () => openModal(p));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") openModal(p);
      });

      card.innerHTML = `
        <h3>${escapeHtml(p.title)}</h3>
        <p class="meta">${escapeHtml(p.category)} · ${escapeHtml(p.type)} · ${escapeHtml(p.year)} · Impact ${escapeHtml(p.impactScore)}</p>
        <p class="desc">${escapeHtml(shorten(p.description, 140))}</p>
        <div class="tag-row">${(p.tech || []).slice(0, 5).map((t) => pillHtml(t, true)).join("")}</div>
      `;

      els.cardsGrid.appendChild(card);
    }
  }
}

// ---------------------------
// Modal
// ---------------------------
let lastFocusedEl = null;

function openModal(project) {
  lastFocusedEl = document.activeElement;

  els.modalTitle.textContent = project.title;
  els.modalMeta.textContent = `${project.category} · ${project.type} · ${project.year} · Impact ${project.impactScore}`;
  els.modalDescription.textContent = project.description;
  els.modalImpact.textContent = project.impact;

  els.modalTech.innerHTML = (project.tech || []).map((t) => `<span class="pill is-bright">${escapeHtml(t)}</span>`).join("");

  const links = project.links || {};
  const linkItems = [];
  if (links.repo) linkItems.push(linkButton("Repository", links.repo));
  if (links.demo) linkItems.push(linkButton("Live demo", links.demo));
  if (links.writeup) linkItems.push(linkButton("Write-up", links.writeup));
  if (!linkItems.length) linkItems.push(`<span class="muted">No public links for this project.</span>`);
  els.modalLinks.innerHTML = linkItems.join("");

  els.modalBackdrop.classList.remove("is-hidden");

  // Click outside closes
  els.modalBackdrop.addEventListener("click", onBackdropClick);
  els.modalClose.addEventListener("click", closeModal);

  // Focus close button for accessibility
  els.modalClose.focus();
}

function onBackdropClick(e) {
  if (e.target === els.modalBackdrop) closeModal();
}

function closeModal() {
  if (els.modalBackdrop.classList.contains("is-hidden")) return;
  els.modalBackdrop.classList.add("is-hidden");
  els.modalBackdrop.removeEventListener("click", onBackdropClick);
  els.modalClose.removeEventListener("click", closeModal);
  if (lastFocusedEl && typeof lastFocusedEl.focus === "function") lastFocusedEl.focus();
}

function linkButton(label, url) {
  const safeUrl = escapeAttr(url);
  return `<a href="${safeUrl}" target="_blank" rel="noreferrer">${escapeHtml(label)} ↗</a>`;
}

// ---------------------------
// Animated stats
// ---------------------------
function animateStats() {
  const projects = PROJECTS.length;
  const techCount = uniq(PROJECTS.flatMap((p) => p.tech || [])).length;
  const years = uniq(PROJECTS.map((p) => p.year));
  const yearsCovered = years.length;

  const targets = {
    projects,
    tech: techCount,
    years: yearsCovered,
  };

  const nodes = $all("[data-stat]");
  const start = performance.now();
  const duration = 700;

  function tick(now) {
    const t = clamp((now - start) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);

    for (const n of nodes) {
      const key = n.getAttribute("data-stat");
      const target = targets[key];
      if (typeof target !== "number") continue;
      n.textContent = String(Math.round(target * eased));
    }

    if (t < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

// ---------------------------
// Physics tech lab (canvas)
// ---------------------------
function initTechLab() {
  if (!els.labCanvas) return;

  const canvas = els.labCanvas;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));

  // Colored brand icons: external CDN + local overrides.
  // Local SVGs go in assets/logos/ — add entries below for tools not on Simple Icons.
  const ASSETS_LOGOS_PATH = "assets/logos";

  const LOCAL_LOGO_OVERRIDES = {
    Java: "java.svg",
    SQL: "sql.svg",
    Tableau: "tableau.svg",
  };

  const COLORED_ICON_CDN_BASE = "https://cdn.simpleicons.org";

  const TOOL_TO_CDN_SLUG = {
    Python: "python",
    Pandas: "pandas",
    NumPy: "numpy",
    PyTorch: "pytorch",
    TensorFlow: "tensorflow",
    Git: "git",
    Docker: "docker",
    R: "r",
    "scikit-learn": "scikitlearn",
    GCP: "googlecloud",
    Plotly: "plotly",
  };

  // Pick a curated set of tools (logo-backed) so the lab is visually rich and recognizable,
  // then fall back to whatever appears in your project tech stacks.
  const preferred = [
    "Python",
    "Pandas",
    "NumPy",
    "PyTorch",
    "TensorFlow",
    "scikit-learn",
    "SQL",
    "Docker",
    "Git",
    "Java",
    "R",
    "Tableau",
    "Plotly",
    "Google Cloud",
  ];

  const fromProjects = uniq(PROJECTS.flatMap((p) => p.tech || []));

  const toolNames = uniq([...preferred, ...fromProjects])
    .filter((t) => Boolean(LOCAL_LOGO_OVERRIDES[String(t)]) || Boolean(TOOL_TO_CDN_SLUG[String(t)]))
    .slice(0, 16);

  // Minimal palette for token chrome (used behind the SVG)
  const palette = [
    { bg: "rgba(124, 92, 255, 0.4)", stroke: "rgba(124, 92, 255, 0.52)", text: "rgba(255,255,255,0.92)" },
    // { bg: "rgba(41, 211, 255, 0.16)", stroke: "rgba(41, 211, 255, 0.48)", text: "rgba(255,255,255,0.92)" },
    // { bg: "rgba(255, 255, 255, 0.08)", stroke: "rgba(255, 255, 255, 0.18)", text: "rgba(255,255,255,0.90)" },
  ];

  function getLogoUrl(toolName) {
    const local = LOCAL_LOGO_OVERRIDES[String(toolName)];
    if (local) return `${ASSETS_LOGOS_PATH}/${local}`;
    const slug = TOOL_TO_CDN_SLUG[String(toolName)];
    if (slug) return `${COLORED_ICON_CDN_BASE}/${slug}`;
    return null;
  }

  const sim = createPhysicsSim({
    canvas,
    ctx,
    dpr,
    tools: toolNames.map((name, i) => ({
      name,
      color: palette[i % palette.length],
      logoUrl: getLogoUrl(name),
    })),
  });

  // Controls
  els.labShuffle?.addEventListener("click", () => sim.shuffle());
  els.labReset?.addEventListener("click", () => sim.reset());

  // Resize
  const ro = new ResizeObserver(() => sim.resize());
  ro.observe(canvas);

  sim.start();
}

function createPhysicsSim({ canvas, ctx, dpr, tools }) {
  const stateSim = {
    w: 0,
    h: 0,
    running: false,
    lastT: performance.now(),
    bodies: [],
    pointer: {
      down: false,
      id: null,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      lastX: 0,
      lastY: 0,
      dragging: null,
      offsetX: 0,
      offsetY: 0,
    },
  };

  const params = {
    // “feel”
    damping: 0.985,
    bounce: 0.86,
    repel: 0.08, // soft separation force
    settle: 0.98, // extra damping when slow
    textSize: 0,
    // Standardized token + icon sizing
    tokenR: 45,
    iconScale: .7, // icon size relative to token radius
  };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    stateSim.w = Math.max(260, Math.floor(rect.width));
    stateSim.h = Math.max(240, Math.floor(rect.height));
    canvas.width = Math.floor(stateSim.w * dpr);
    canvas.height = Math.floor(stateSim.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Keep bodies inside bounds after resize
    for (const b of stateSim.bodies) {
      b.x = clamp(b.x, b.r + 8, stateSim.w - b.r - 8);
      b.y = clamp(b.y, b.r + 8, stateSim.h - b.r - 8);
    }
  }

  function makeBodies() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, rect.width);
    const h = Math.max(240, rect.height);

    stateSim.bodies = tools.map((t, i) => {
      return {
        name: t.name,
        color: t.color,
        logoUrl: t.logoUrl || null,
        logoImg: null,
        logoOk: null, // null=loading/not attempted, true=loaded, false=failed
        r: params.tokenR,
        x: w * 0.2 + (i * 37) % (w * 0.6),
        y: h * 0.25 + ((i * 53) % (h * 0.5)),
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
      };
    });

    // Kick off logo preloads (non-blocking). If fetch fails, we fall back to label token.
    for (const b of stateSim.bodies) {
      if (!b.logoUrl || b.logoOk !== null) continue;
      b.logoOk = null;
      preloadSvgAsImage(b.logoUrl)
        .then((img) => {
          b.logoImg = img;
          b.logoOk = true;
        })
        .catch(() => {
          b.logoImg = null;
          b.logoOk = false;
        });
    }
  }

  function reset() {
    makeBodies();
    resize();
  }

  function shuffle() {
    const pad = 10;
    for (const b of stateSim.bodies) {
      b.x = pad + b.r + Math.random() * (stateSim.w - 2 * (pad + b.r));
      b.y = pad + b.r + Math.random() * (stateSim.h - 2 * (pad + b.r));
      b.vx = (Math.random() - 0.5) * 2.2;
      b.vy = (Math.random() - 0.5) * 2.2;
    }
  }

  function start() {
    if (stateSim.running) return;
    stateSim.running = true;
    resize();
    if (!stateSim.bodies.length) reset();
    requestAnimationFrame(loop);
  }

  function stop() {
    stateSim.running = false;
  }

  function loop(t) {
    if (!stateSim.running) return;
    const dt = clamp((t - stateSim.lastT) / 16.6667, 0.5, 1.6);
    stateSim.lastT = t;

    step(dt);
    draw();

    requestAnimationFrame(loop);
  }

  function step(dt) {
    // Pointer velocity estimate (for “toss”)
    const p = stateSim.pointer;
    const px = p.x;
    const py = p.y;
    p.vx = (px - p.lastX) / Math.max(1, dt);
    p.vy = (py - p.lastY) / Math.max(1, dt);
    p.lastX = px;
    p.lastY = py;

    // Integrate
    for (const b of stateSim.bodies) {
      if (p.dragging === b) continue;

      b.vx *= params.damping;
      b.vy *= params.damping;

      // Tiny “float” so the canvas doesn't feel static
      b.vy += 0.02 * dt;

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Walls
      const pad = 8;
      if (b.x < b.r + pad) {
        b.x = b.r + pad;
        b.vx = Math.abs(b.vx) * params.bounce;
      } else if (b.x > stateSim.w - b.r - pad) {
        b.x = stateSim.w - b.r - pad;
        b.vx = -Math.abs(b.vx) * params.bounce;
      }
      if (b.y < b.r + pad) {
        b.y = b.r + pad;
        b.vy = Math.abs(b.vy) * params.bounce;
      } else if (b.y > stateSim.h - b.r - pad) {
        b.y = stateSim.h - b.r - pad;
        b.vy = -Math.abs(b.vy) * params.bounce;
      }

      // Settle slightly when slow
      if (Math.hypot(b.vx, b.vy) < 0.08) {
        b.vx *= params.settle;
        b.vy *= params.settle;
      }
    }

    // Collisions (pairwise; small N)
    for (let i = 0; i < stateSim.bodies.length; i++) {
      for (let j = i + 1; j < stateSim.bodies.length; j++) {
        const a = stateSim.bodies[i];
        const b = stateSim.bodies[j];
        resolveCircleCollision(a, b, params.repel);
      }
    }

    // Dragging
    if (p.dragging) {
      const b = p.dragging;
      const targetX = p.x + p.offsetX;
      const targetY = p.y + p.offsetY;
      // Smoothly pull body toward pointer (spring-ish)
      b.vx = (targetX - b.x) * 0.18;
      b.vy = (targetY - b.y) * 0.18;
      b.x = lerp(b.x, targetX, 0.35);
      b.y = lerp(b.y, targetY, 0.35);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, stateSim.w, stateSim.h);

    // Subtle grid for “data-tool” vibe
    drawGrid(ctx, stateSim.w, stateSim.h);

    // Bodies
    for (const b of stateSim.bodies) {
      drawToken(ctx, b);
    }
  }

  function drawToken(ctx2, b) {
    const { bg, stroke, text } = b.color;
    const x = b.x;
    const y = b.y;
    const r = b.r;

    // shadow
    ctx2.save();
    ctx2.globalAlpha = 0.55;
    ctx2.beginPath();
    ctx2.ellipse(x, y + r * 0.58, r * 0.82, r * 0.34, 0, 0, Math.PI * 2);
    ctx2.fillStyle = "rgba(0,0,0,0.26)";
    ctx2.fill();
    ctx2.restore();

    // token
    ctx2.beginPath();
    ctx2.arc(x, y, r, 0, Math.PI * 2);
    ctx2.fillStyle = bg;
    ctx2.fill();
    ctx2.lineWidth = 1.5;
    ctx2.strokeStyle = stroke;
    ctx2.stroke();

    // inner highlight
    ctx2.beginPath();
    ctx2.arc(x - r * 0.22, y - r * 0.22, r * 0.42, 0, Math.PI * 2);
    ctx2.fillStyle = "rgba(255,255,255,0.07)";
    ctx2.fill();

    // If logo loaded, draw it; otherwise fall back to text label
    if (b.logoImg) {
      const size = r * params.iconScale * 2;
      ctx2.save();
      // Slightly crisp on low-contrast logos
      ctx2.globalAlpha = 0.95;
      ctx2.drawImage(b.logoImg, x - size / 2, y - size / 2, size, size);
      ctx2.restore();
    } else {
      const label = shortenLabel(b.name);
      ctx2.fillStyle = text;
      ctx2.font = `800 ${params.textSize}px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial`;
      ctx2.textAlign = "center";
      ctx2.textBaseline = "middle";
      ctx2.fillText(label, x, y);
    }
  }

  function hitTest(x, y) {
    for (let i = stateSim.bodies.length - 1; i >= 0; i--) {
      const b = stateSim.bodies[i];
      if (Math.hypot(x - b.x, y - b.y) <= b.r) return b;
    }
    return null;
  }

  function pointerPosFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left),
      y: (e.clientY - rect.top),
    };
  }

  function onPointerDown(e) {
    canvas.setPointerCapture?.(e.pointerId);
    const pos = pointerPosFromEvent(e);
    stateSim.pointer.down = true;
    stateSim.pointer.id = e.pointerId;
    stateSim.pointer.x = pos.x;
    stateSim.pointer.y = pos.y;
    stateSim.pointer.lastX = pos.x;
    stateSim.pointer.lastY = pos.y;

    const b = hitTest(pos.x, pos.y);
    if (b) {
      // bring to front
      stateSim.bodies = stateSim.bodies.filter((x) => x !== b);
      stateSim.bodies.push(b);

      stateSim.pointer.dragging = b;
      stateSim.pointer.offsetX = b.x - pos.x;
      stateSim.pointer.offsetY = b.y - pos.y;
    }
  }

  function onPointerMove(e) {
    if (!stateSim.pointer.down) return;
    if (stateSim.pointer.id !== e.pointerId) return;
    const pos = pointerPosFromEvent(e);
    stateSim.pointer.x = pos.x;
    stateSim.pointer.y = pos.y;
  }

  function onPointerUp(e) {
    if (stateSim.pointer.id !== e.pointerId) return;
    const p = stateSim.pointer;
    p.down = false;
    p.id = null;

    // “toss”
    if (p.dragging) {
      p.dragging.vx = clamp(p.vx * 0.08, -3.2, 3.2);
      p.dragging.vy = clamp(p.vy * 0.08, -3.2, 3.2);
    }
    p.dragging = null;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });

  // Initialize
  reset();

  return { start, stop, resize, reset, shuffle };
}

async function preloadSvgAsImage(url) {
  const isLocal = !url.startsWith("http");
  const absoluteUrl = isLocal ? new URL(url, window.location.href).href : url;

  if (isLocal) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load local SVG"));
      img.src = absoluteUrl;
    });
  }

  const res = await fetch(absoluteUrl, { mode: "cors", cache: "force-cache" });
  if (!res.ok) throw new Error(`Failed to load SVG: ${res.status}`);
  let svgText = await res.text();
  svgText = svgText.replace(/<\?xml[^?]*\?>\s*/i, "");

  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image decode failed"));
    img.src = svgDataUrl;
  });
}

function resolveCircleCollision(a, b, repel) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  const minDist = a.r + b.r + 1.2;
  if (dist === 0 || dist >= minDist) return;

  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;

  // Separate positions
  a.x -= nx * overlap * 0.5;
  a.y -= ny * overlap * 0.5;
  b.x += nx * overlap * 0.5;
  b.y += ny * overlap * 0.5;

  // Soft velocity push apart
  const push = overlap * repel;
  a.vx -= nx * push;
  a.vy -= ny * push;
  b.vx += nx * push;
  b.vy += ny * push;
}

function drawGrid(ctx, w, h) {
  const step = 28;
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1;
  for (let x = 0.5; x <= w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0.5; y <= h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
}

function shortenLabel(name) {
  const s = String(name || "").trim();
  const aliases = {
    "Node.js": "Node",
    "scikit-learn": "sklearn",
    "TensorFlow": "TF",
    "JavaScript": "JS",
    "TypeScript": "TS",
  };
  if (aliases[s]) return aliases[s];
  if (s.length <= 9) return s;
  // Prefer first token
  const t = s.split(/\s+/)[0];
  if (t.length <= 9) return t;
  return s.slice(0, 8) + "…";
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// ---------------------------
// Helpers for markup
// ---------------------------
function cellHtml(label, inner) {
  return `<div class="cell" role="cell" data-label="${escapeAttr(label)}">${inner}</div>`;
}

function pillHtml(text, bright = false) {
  return `<span class="pill${bright ? " is-bright" : ""}">${escapeHtml(text)}</span>`;
}

function shorten(text, n) {
  const s = String(text ?? "");
  if (s.length <= n) return s;
  return s.slice(0, n - 1).trimEnd() + "…";
}

function capitalize(s) {
  const v = String(s || "");
  return v ? v[0].toUpperCase() + v.slice(1) : v;
}

// Very small escaping helpers (avoid accidental HTML injection)
function escapeHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(s) {
  // Keep it simple; reuse HTML escaping
  return escapeHtml(s);
}

// ---------------------------
// Boot
// ---------------------------
document.addEventListener("DOMContentLoaded", init);

