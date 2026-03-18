/* =========================================================
   Portfolio site JavaScript (vanilla only)

   What to customize:
   - PROJECTS array (replace with yours)
   - Your links in index.html

   Explorer features:
   - Pandas-like query bar (sort / filter / groupby)
   - Clickable column headers generate queries
   - Clickable example queries
   - Table view with grouped rendering
   - Click row to open modal detail panel (voting happens inside modal)

   Featured projects:
   - Dynamically driven by upvotes from the project detail modal
   - Top 3 most-upvoted projects shown as 1st/2nd/3rd place podium
   - Votes persisted in localStorage (one vote per project per visitor)
   ========================================================= */

const VOTES_STORAGE_KEY = "portfolio-project-votes";
/** Which project IDs this visitor has upvoted (one vote per project per browser). */
const USER_VOTES_STORAGE_KEY = "portfolio-user-votes";
/** One-time migration: set to true after resetVotesToZero() runs. */
const VOTES_MIGRATION_KEY = "portfolio-votes-migrated-v2";

// ---------------------------
// Seed data (replace with yours)
// Each project must have a stable unique `id` for vote persistence.
// ---------------------------
const PROJECTS = [
  {
    id: "evsi-pipeline",
    project: "Applied Decision Science for AB Testing",
    category: "Research",
    year: 2025,
    impact: "Enabled early experiment stoppage; quantified information gain vs delayed deployment cost.",
    description:
      "Designed a regression-based Expected Value of Sample Information (EVSI) pipeline to evaluate A/B tests using Bayesian decision theory. Simulated 5,000 Monte Carlo runs per configuration across tiny effect sizes (\u0394 as small as 0.0001) to model posterior updates and marginal user impact, clarifying when more data is no longer worth waiting for.",
    links: { repo: "", demo: "", writeup: "" },
  },
  {
    id: "inventory-forecasting",
    project: "Inventory Forecasting",
    category: "Forecasting",
    year: 2025,
    impact: "Benchmarked multiple models and selected best per SKU; achieved SMAPE as low as 25.82% on SKUs.",
    description:
      "Built an end-to-end inventory forecasting pipeline that preprocesses customer-uploaded data, benchmarks time-series models (ARIMA, Prophet, LSTM), and selects the optimal model per SKU. Tuned an LSTM with a dynamic learning rate and deployed the workflow on Google Cloud Platform using Docker for scalability.",
    links: { repo: "", demo: "", writeup: "" },
  },
  {
    id: "energy-forecasting",
    project: "Energy & Solar Power Forecasting",
    category: "Forecasting",
    year: 2025,
    impact: "Average SMAPE 11.66% (demand) and 16.49% (solar), beating SARIMAX and Prophet baselines.",
    description:
      "Built an LSTM-based forecasting model in PyTorch to predict building energy demand and solar generation. Integrated Open-Meteo weather forecasts with historical solar power generation to engineer weather-based features and tuned architecture/hyperparameters to reduce error (MAPE as low as 11.88% for energy demand).",
    links: { repo: "", demo: "", writeup: "" },
  },
  {
    id: "berkeley-data-team",
    project: "Program Impact Analysis (Survey Data + Tableau Dashboards)",
    category: "Analytics",
    year: 2025,
    impact: "Enabled leadership to track trends and outcomes with interactive dashboards.",
    description:
      "Cleaned and compiled multi-year survey data, aligning current cohort responses with first-year baselines to support program impact analysis. Built interactive Tableau dashboards to communicate key findings and trends to program leadership and non-technical stakeholders.",
    links: { repo: "", demo: "", writeup: "" },
  },
  {
    id: "java-game",
    project: "Procedural World Generation in Java",
    category: "Algorithms",
    year: 2024,
    impact: "Procedurally generated worlds with pathfinding; robust save/load support.",
    description:
      "Designed procedurally generated 2D tiled worlds using seed-based randomness. Implemented custom data structures (priority queue and disjoint sets) to construct a connected graph of rooms, added player movement + pathfinding using Dijkstra's algorithm, and supported saving/loading game state via file I/O.",
    links: { repo: "", demo: "", writeup: "" },
  },
];

// ---------------------------
// Vote persistence (localStorage)
// Votes: { [projectId]: number }. New projects default to 0.
// One-time migration: wipe old vote data, reset all to 0, then persist future votes.
// ---------------------------

/** Wipes existing vote data and reinitializes all projects to 0. Run once on migration. */
function resetVotesToZero() {
  const zeros = {};
  for (const p of PROJECTS) {
    zeros[p.id] = 0;
  }
  saveVotes(zeros);
  try {
    localStorage.removeItem(USER_VOTES_STORAGE_KEY);
    localStorage.setItem(VOTES_MIGRATION_KEY, "1");
  } catch (_) {
    /* ignore */
  }
}

function initializeVotes() {
  // One-time migration: reset all votes to 0 if not yet migrated.
  try {
    if (!localStorage.getItem(VOTES_MIGRATION_KEY)) {
      resetVotesToZero();
    }
  } catch (_) {
    /* ignore */
  }

  let stored = {};
  try {
    const raw = localStorage.getItem(VOTES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") stored = parsed;
    }
  } catch (_) {
    /* ignore */
  }
  const validIds = new Set(PROJECTS.map((p) => p.id));
  const cleaned = {};
  let hadStale = false;
  for (const id of Object.keys(stored)) {
    if (validIds.has(id) && typeof stored[id] === "number" && stored[id] >= 0) {
      cleaned[id] = Math.floor(stored[id]);
    } else {
      hadStale = true;
    }
  }
  for (const p of PROJECTS) {
    if (!(p.id in cleaned)) cleaned[p.id] = 0;
  }
  if (hadStale || Object.keys(cleaned).length !== Object.keys(stored).length) {
    saveVotes(cleaned);
  }
  return cleaned;
}

function getVotes() {
  return initializeVotes();
}

function saveVotes(votes) {
  try {
    localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(votes));
  } catch (_) {
    /* ignore */
  }
}

/** Merge PROJECTS with persisted vote counts. New projects get votes = 0. */
function getProjectsWithVotes() {
  const votes = getVotes();
  return PROJECTS.map((p) => ({
    ...p,
    votes: votes[p.id] ?? 0,
  }));
}

/**
 * Top 3 projects by vote count.
 * Tie-break: higher year first, then alphabetical by project name.
 */
function getRankedProjects() {
  const projects = getProjectsWithVotes();
  const sorted = [...projects].sort((a, b) => {
    if (b.votes !== a.votes) return b.votes - a.votes;
    if (b.year !== a.year) return b.year - a.year;
    return String(a.project).localeCompare(String(b.project));
  });
  return sorted.slice(0, 3);
}

/** Returns whether this visitor has already upvoted the given project. */
function hasUserVoted(projectId) {
  try {
    const raw = localStorage.getItem(USER_VOTES_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && parsed[projectId] === true;
  } catch (_) {
    return false;
  }
}

function upvoteProject(projectId) {
  if (hasUserVoted(projectId)) return;
  const userVotes = {};
  try {
    const raw = localStorage.getItem(USER_VOTES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") Object.assign(userVotes, parsed);
    }
  } catch (_) {
    /* ignore */
  }
  userVotes[projectId] = true;
  try {
    localStorage.setItem(USER_VOTES_STORAGE_KEY, JSON.stringify(userVotes));
  } catch (_) {
    /* ignore */
  }
  const votes = getVotes();
  votes[projectId] = (votes[projectId] ?? 0) + 1;
  saveVotes(votes);
  renderFeaturedProjects();
  renderModalVoteSection(projectId);
}

const EXPERIENCE = [
  {
    role: "Data Consultant",
    org: "Intuit",
    date: "Aug 2025 – Dec 2025",
    desc: "Bayesian A/B testing pipeline using EVSI",
  },
  {
    role: "Data Science Intern",
    org: "FeatureBox AI",
    date: "May 2025 – Aug 2025",
    desc: "End-to-end inventory forecasting using SARIMAX, Prophet, LSTM",
  },
  {
    role: "Data Science Intern",
    org: "Intertie Incorporated",
    date: "Jan 2025 – May 2025",
    desc: "LSTM forecasting for energy demand & solar generation in PyTorch",
  },
  {
    role: "Data Analyst",
    org: "UC Berkeley Data Team",
    date: "Mar 2025 – Present",
    desc: "Data cleaning and creating Tableau dashboards",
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

// ---------------------------
// DOM refs
// ---------------------------
const els = {
  yearNow: $("#yearNow"),
  featuredGrid: $("#featuredGrid"),

  queryInput: $("#queryInput"),
  queryRun: $("#queryRun"),
  queryError: $("#queryError"),
  queryCounter: $("#queryCounter"),
  queryReset: $("#queryReset"),

  tableView: $("#tableView"),
  tableBody: $("#tableBody"),
  resultMeta: $("#resultMeta"),

  modalBackdrop: $("#modalBackdrop"),
  modalClose: $("#modalClose"),
  modalProject: $("#modalProject"),
  modalMeta: $("#modalMeta"),
  modalDescription: $("#modalDescription"),
  modalImpact: $("#modalImpact"),
  modalLinks: $("#modalLinks"),
  modalVoteSection: $("#modalVoteSection"),

  themeToggle: $("#themeToggle"),
  iconSun: null,
  iconMoon: null,

  sidebar: $("#sidebar"),
  navToggle: $("#navToggle"),
  sidebarOverlay: $("#sidebarOverlay"),

  experienceTimeline: $("#experienceTimeline"),

  labCanvas: $("#labCanvas"),
  labShuffle: $("#labShuffle"),
  labReset: $("#labReset"),
};

// ---------------------------
// Query engine
// ---------------------------
const VALID_COLUMNS = ["project", "category", "year"];
let queryCounter = 0;

function parseQuery(raw) {
  const q = raw.trim();
  if (!q) return { type: "all" };

  // df.sort("column", ascending=True/False)
  const sortRe = /^df\.sort\(\s*["'](\w+)["']\s*(?:,\s*ascending\s*=\s*(True|False))?\s*\)$/i;
  const sortMatch = q.match(sortRe);
  if (sortMatch) {
    const col = sortMatch[1];
    const asc = sortMatch[2] ? sortMatch[2].toLowerCase() === "true" : true;
    if (!VALID_COLUMNS.includes(col)) {
      return { type: "error", message: `Unknown column "${col}". Valid: ${VALID_COLUMNS.join(", ")}` };
    }
    return { type: "sort", column: col, ascending: asc };
  }

  // df.groupby("column").count()
  const groupRe = /^df\.groupby\(\s*["'](\w+)["']\s*\)\.count\(\s*\)$/i;
  const groupMatch = q.match(groupRe);
  if (groupMatch) {
    const col = groupMatch[1];
    if (!VALID_COLUMNS.includes(col)) {
      return { type: "error", message: `Unknown column "${col}". Valid: ${VALID_COLUMNS.join(", ")}` };
    }
    return { type: "groupby", column: col };
  }

  // df[df["column"] == value]
  const filterRe = /^df\[\s*df\[\s*["'](\w+)["']\s*\]\s*==\s*(.+?)\s*\]$/;
  const filterMatch = q.match(filterRe);
  if (filterMatch) {
    const col = filterMatch[1];
    let val = filterMatch[2].trim();
    if (!VALID_COLUMNS.includes(col)) {
      return { type: "error", message: `Unknown column "${col}". Valid: ${VALID_COLUMNS.join(", ")}` };
    }
    const strMatch = val.match(/^["'](.*)["']$/);
    if (strMatch) {
      val = strMatch[1];
    } else if (/^-?\d+$/.test(val)) {
      val = parseInt(val, 10);
    } else {
      return { type: "error", message: `Invalid value: ${val}. Use quotes for strings or plain numbers.` };
    }
    return { type: "filter", column: col, value: val };
  }

  return {
    type: "error",
    message: 'Unrecognized query. Try df.sort("year"), df.groupby("category").count(), or df[df["project"] == "Project Name"]',
  };
}

function applyQuery(query, data) {
  let projects = [...data];
  let groups = null;

  switch (query.type) {
    case "all":
      projects.sort((a, b) => b.year - a.year);
      break;

    case "sort":
      projects.sort((a, b) => {
        const av = a[query.column];
        const bv = b[query.column];
        const cmp =
          typeof av === "number" && typeof bv === "number"
            ? av - bv
            : String(av ?? "").localeCompare(String(bv ?? ""));
        return query.ascending ? cmp : -cmp;
      });
      break;

    case "groupby": {
      const buckets = new Map();
      for (const p of projects) {
        const key = String(p[query.column] ?? "");
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(p);
      }
      const keys = Array.from(buckets.keys()).sort((a, b) => a.localeCompare(b));
      groups = keys.map((k) => ({ key: k, label: k, items: buckets.get(k) }));
      break;
    }

    case "filter":
      projects = projects.filter((p) => {
        const v = p[query.column];
        if (typeof query.value === "number") return v === query.value;
        return String(v) === String(query.value);
      });
      projects.sort((a, b) => b.year - a.year);
      break;
  }

  return { projects, groups };
}

// ---------------------------
// Rendering
// ---------------------------
function renderResults({ projects, groups }, query) {
  const total = groups
    ? groups.reduce((s, g) => s + g.items.length, 0)
    : projects.length;

  let meta = `${total} project${total === 1 ? "" : "s"}`;
  if (query.type === "sort") meta += ` \u00b7 sorted by ${query.column} (${query.ascending ? "asc" : "desc"})`;
  if (query.type === "groupby") meta += ` \u00b7 grouped by ${query.column}`;
  if (query.type === "filter") {
    const displayVal = typeof query.value === "string" ? `"${query.value}"` : query.value;
    meta += ` \u00b7 ${query.column} == ${displayVal}`;
  }
  els.resultMeta.textContent = meta;

  els.tableView.classList.remove("is-hidden");

  if (total === 0) {
    els.tableBody.innerHTML = "";
    return;
  }

  if (groups) {
    renderGroupedTable(groups, query);
  } else {
    renderFlatTable(projects);
  }
}

function renderFlatTable(projects) {
  els.tableBody.innerHTML = "";
  for (const p of projects) {
    els.tableBody.appendChild(makeRow(p));
  }
}

function renderGroupedTable(groups, query) {
  els.tableBody.innerHTML = "";
  for (const group of groups) {
    const gh = document.createElement("div");
    gh.className = "group-header";
    gh.innerHTML = `
      <div class="group-title">${escapeHtml(query.column)} == "${escapeHtml(group.label)}"</div>
      <div class="group-count">${group.items.length} row${group.items.length === 1 ? "" : "s"}</div>
    `;
    els.tableBody.appendChild(gh);
    for (const p of group.items) {
      els.tableBody.appendChild(makeRow(p));
    }
  }
}

function makeRow(p) {
  const row = document.createElement("div");
  row.className = "row is-clickable";
  row.role = "row";
  row.tabIndex = 0;
  row.setAttribute("aria-label", `Open project details: ${p.project}`);
  row.addEventListener("click", () => openModal(p));
  row.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") openModal(p);
  });
  row.innerHTML = `
    ${cellHtml("Project", `<strong>${escapeHtml(p.project)}</strong>`)}
    ${cellHtml("Category", escapeHtml(p.category))}
    ${cellHtml("Year", escapeHtml(p.year))}
  `;
  return row;
}

// ---------------------------
// Query bar interactions
// ---------------------------
function executeQuery(skipCounter = false) {
  const raw = els.queryInput.value;
  const parsed = parseQuery(raw);

  if (parsed.type === "error") {
    els.queryError.textContent = parsed.message;
    els.queryError.classList.remove("is-hidden");
    return;
  }

  els.queryError.classList.add("is-hidden");
  if (!skipCounter) {
    queryCounter++;
    if (els.queryCounter) els.queryCounter.textContent = queryCounter;
  }
  const result = applyQuery(parsed, getProjectsWithVotes());
  renderResults(result, parsed);
}

function initQueryBar() {
  if (!els.queryRun) return;

  els.queryRun.addEventListener("click", executeQuery);
  els.queryInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") executeQuery();
  });

  els.queryReset?.addEventListener("click", () => {
    els.queryInput.value = "";
    els.queryError.classList.add("is-hidden");
    queryCounter = 0;
    executeQuery();
  });

  // Example buttons inside the query bar
  $all(".query-example").forEach((btn) => {
    btn.addEventListener("click", () => {
      els.queryInput.value = btn.dataset.query;
      els.queryInput.focus();
      executeQuery();
    });
  });

}

function initTableHeaderSorting() {
  $all(".th.is-sortable").forEach((btn) => {
    btn.addEventListener("click", () => {
      const field = btn.getAttribute("data-sort");
      if (!field) return;

      let asc = false;
      const current = els.queryInput.value.trim();
      const m = current.match(/^df\.sort\(\s*["'](\w+)["']\s*,\s*ascending\s*=\s*(True|False)\s*\)$/i);
      if (m && m[1] === field) {
        asc = m[2].toLowerCase() !== "true";
      }

      els.queryInput.value = `df.sort("${field}", ascending=${asc ? "True" : "False"})`;
      executeQuery();
    });
  });
}

function initKeyboardShortcuts() {
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !isTypingInInput(e.target)) {
      e.preventDefault();
      if (els.queryInput) els.queryInput.focus();
    }
    if (e.key === "Escape") {
      closeModal();
    }
  });
}

function isTypingInInput(target) {
  if (!target) return false;
  const tag = (target.tagName || "").toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}

// ---------------------------
// Experience timeline
// ---------------------------
function renderTimeline() {
  const container = els.experienceTimeline;
  if (!container) return;
  container.innerHTML = "";

  for (const e of EXPERIENCE) {
    const item = document.createElement("div");
    item.className = "tl-item";
    item.innerHTML = `
      <div class="tl-role">${escapeHtml(e.role)}</div>
      <div class="tl-org">${escapeHtml(e.org)}</div>
      <div class="tl-date">${escapeHtml(e.date)}</div>
      ${e.desc ? `<div class="tl-desc">${escapeHtml(e.desc)}</div>` : ""}
    `;
    container.appendChild(item);
  }
}

// ---------------------------
// Initialization
// ---------------------------
function init() {
  els.yearNow.textContent = new Date().getFullYear();

  initTheme();
  initSidebar();
  renderTimeline();
  renderFeaturedProjects();
  initQueryBar();
  initKeyboardShortcuts();
  initTableHeaderSorting();
  initTechLab();

  executeQuery();
  animateStats();
}

// ---------------------------
// Sidebar (vertical nav + mobile drawer)
// ---------------------------
function initSidebar() {
  const { sidebar, navToggle, sidebarOverlay } = els;
  if (!sidebar || !navToggle) return;

  function openSidebar() {
    sidebar?.classList.add("is-open");
    sidebarOverlay?.classList.add("is-visible");
    navToggle?.setAttribute("aria-label", "Close menu");
    navToggle?.setAttribute("aria-expanded", "true");
  }

  function closeSidebar() {
    sidebar?.classList.remove("is-open");
    sidebarOverlay?.classList.remove("is-visible");
    navToggle?.setAttribute("aria-label", "Open menu");
    navToggle?.setAttribute("aria-expanded", "false");
  }

  function toggleSidebar() {
    if (sidebar?.classList.contains("is-open")) closeSidebar();
    else openSidebar();
  }

  navToggle.addEventListener("click", toggleSidebar);
  sidebarOverlay?.addEventListener("click", closeSidebar);

  $all(".sidebar-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.matchMedia("(max-width: 900px)").matches) closeSidebar();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar?.classList.contains("is-open")) closeSidebar();
  });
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
// Featured section (dynamic podium from votes)
// ---------------------------
function renderFeaturedProjects() {
  const ranked = getRankedProjects();
  const labels = ["1st Place", "2nd Place", "3rd Place"];

  els.featuredGrid.innerHTML = "";
  ranked.forEach((p, i) => {
    const rank = i + 1;
    const card = document.createElement("article");
    card.className = `featured-card podium-${rank}`;
    card.tabIndex = 0;
    card.role = "button";
    card.setAttribute("aria-label", `Open project details: ${p.project}`);
    card.addEventListener("click", () => openModal(p));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") openModal(p);
    });

    card.innerHTML = `
      <span class="podium-label">${labels[i]}</span>
      <h3>${escapeHtml(p.project)}</h3>
      <p class="podium-meta">${escapeHtml(p.category)} \u00b7 ${escapeHtml(p.year)} \u00b7 <strong>${p.votes ?? 0}</strong> votes</p>
      <p class="muted podium-impact">${escapeHtml(p.impact)}</p>
      <div class="actions">
        <button class="button subtle" type="button">View details</button>
      </div>
    `;

    els.featuredGrid.appendChild(card);
  });
}

// ---------------------------
// Modal
// ---------------------------
let lastFocusedEl = null;
let currentModalProjectId = null;

function openModal(project) {
  lastFocusedEl = document.activeElement;
  currentModalProjectId = project.id;

  els.modalProject.textContent = project.project;
  els.modalMeta.textContent = `${project.category} \u00b7 ${project.year}`;
  els.modalDescription.textContent = project.description;
  els.modalImpact.textContent = project.impact;

  const links = project.links || {};
  const linkItems = [];
  if (links.repo) linkItems.push(linkButton("Repository", links.repo));
  if (links.demo) linkItems.push(linkButton("Live demo", links.demo));
  if (links.writeup) linkItems.push(linkButton("Write-up", links.writeup));
  // Fallback when no links available (e.g. NDA, internal projects)
  if (!linkItems.length) linkItems.push(`<span class="muted">N/A -- likely due to NDA or other restrictions :(</span>`);
  els.modalLinks.innerHTML = linkItems.join("");

  renderModalVoteSection(project.id);

  els.modalBackdrop.classList.remove("is-hidden");
  els.modalBackdrop.addEventListener("click", onBackdropClick);
  els.modalClose.addEventListener("click", closeModal);
  els.modalClose.focus();
}

/** Renders vote count and Upvote button in the modal. Call after openModal or after upvote. */
function renderModalVoteSection(projectId) {
  if (!els.modalVoteSection || currentModalProjectId !== projectId) return;
  const votes = getVotes();
  const voteCount = votes[projectId] ?? 0;
  const voted = hasUserVoted(projectId);
  const p = PROJECTS.find((x) => x.id === projectId);
  const label = p ? p.project : "Project";

  els.modalVoteSection.innerHTML = `
    <h4>Vote</h4>
    <div class="modal-vote">
      <span class="modal-vote-count">${voteCount} vote${voteCount === 1 ? "" : "s"}</span>
      <button type="button" class="button modal-upvote-btn ${voted ? "is-voted" : ""}" ${voted ? "disabled" : ""}
        data-project-id="${escapeAttr(projectId)}"
        aria-label="${voted ? `Already voted for ${escapeAttr(label)}` : `Upvote ${escapeAttr(label)}`}">
        <span class="upvote-icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>
          </svg>
        </span>
        ${voted ? "Voted" : "Upvote"}
      </button>
    </div>
  `;

  const btn = els.modalVoteSection.querySelector(".modal-upvote-btn");
  if (btn && !voted) {
    btn.addEventListener("click", () => {
      upvoteProject(projectId);
      els.modalVoteSection?.classList.add("vote-success");
      setTimeout(() => els.modalVoteSection?.classList.remove("vote-success"), 400);
    });
  }
}

function onBackdropClick(e) {
  if (e.target === els.modalBackdrop) closeModal();
}

function closeModal() {
  if (els.modalBackdrop.classList.contains("is-hidden")) return;
  els.modalBackdrop.classList.add("is-hidden");
  els.modalBackdrop.removeEventListener("click", onBackdropClick);
  els.modalClose.removeEventListener("click", closeModal);
  currentModalProjectId = null;
  if (lastFocusedEl && typeof lastFocusedEl.focus === "function") lastFocusedEl.focus();
}

function linkButton(label, url) {
  const safeUrl = escapeAttr(url);
  return `<a href="${safeUrl}" target="_blank" rel="noreferrer">${escapeHtml(label)} \u2197</a>`;
}

// ---------------------------
// Animated stats
// ---------------------------
function animateStats() {
  const projects = PROJECTS.length;
  const years = uniq(PROJECTS.map((p) => p.year));
  const yearsCovered = years.length;

  const targets = {
    projects,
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

  const toolNames = uniq(preferred)
    .filter((t) => Boolean(LOCAL_LOGO_OVERRIDES[String(t)]) || Boolean(TOOL_TO_CDN_SLUG[String(t)]))
    .slice(0, 16);

  const palette = [
    { bg: "rgba(124, 92, 255, 0.4)", stroke: "rgba(124, 92, 255, 0.52)", text: "rgba(255,255,255,0.92)" },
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

  els.labShuffle?.addEventListener("click", () => sim.shuffle());
  els.labReset?.addEventListener("click", () => sim.reset());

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
    damping: 0.985,
    bounce: 0.86,
    repel: 0.08,
    settle: 0.98,
    textSize: 0,
    tokenR: 45,
    iconScale: 0.7,
  };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    stateSim.w = Math.max(260, Math.floor(rect.width));
    stateSim.h = Math.max(240, Math.floor(rect.height));
    canvas.width = Math.floor(stateSim.w * dpr);
    canvas.height = Math.floor(stateSim.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (const b of stateSim.bodies) {
      b.x = clamp(b.x, b.r + 8, stateSim.w - b.r - 8);
      b.y = clamp(b.y, b.r + 8, stateSim.h - b.r - 8);
    }
  }

  function makeBodies() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, rect.width);
    const h = Math.max(240, rect.height);

    stateSim.bodies = tools.map((t, i) => ({
      name: t.name,
      color: t.color,
      logoUrl: t.logoUrl || null,
      logoImg: null,
      logoOk: null,
      r: params.tokenR,
      x: w * 0.2 + ((i * 37) % (w * 0.6)),
      y: h * 0.25 + ((i * 53) % (h * 0.5)),
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
    }));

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
    const p = stateSim.pointer;
    const px = p.x;
    const py = p.y;
    p.vx = (px - p.lastX) / Math.max(1, dt);
    p.vy = (py - p.lastY) / Math.max(1, dt);
    p.lastX = px;
    p.lastY = py;

    for (const b of stateSim.bodies) {
      if (p.dragging === b) continue;

      b.vx *= params.damping;
      b.vy *= params.damping;
      b.vy += 0.1 * dt;

      b.x += b.vx * dt;
      b.y += b.vy * dt;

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

      if (Math.hypot(b.vx, b.vy) < 0.08) {
        b.vx *= params.settle;
        b.vy *= params.settle;
      }
    }

    for (let i = 0; i < stateSim.bodies.length; i++) {
      for (let j = i + 1; j < stateSim.bodies.length; j++) {
        resolveCircleCollision(stateSim.bodies[i], stateSim.bodies[j], params.repel);
      }
    }

    if (p.dragging) {
      const b = p.dragging;
      const targetX = p.x + p.offsetX;
      const targetY = p.y + p.offsetY;
      b.vx = (targetX - b.x) * 0.18;
      b.vy = (targetY - b.y) * 0.18;
      b.x = lerp(b.x, targetX, 0.35);
      b.y = lerp(b.y, targetY, 0.35);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, stateSim.w, stateSim.h);
    drawGrid(ctx, stateSim.w, stateSim.h);
    for (const b of stateSim.bodies) {
      drawToken(ctx, b);
    }
  }

  function drawToken(ctx2, b) {
    const { bg, stroke, text } = b.color;
    const x = b.x;
    const y = b.y;
    const r = b.r;

    ctx2.save();
    ctx2.globalAlpha = 0.55;
    ctx2.beginPath();
    ctx2.ellipse(x, y + r * 0.58, r * 0.82, r * 0.34, 0, 0, Math.PI * 2);
    ctx2.fillStyle = "rgba(0,0,0,0.26)";
    ctx2.fill();
    ctx2.restore();

    ctx2.beginPath();
    ctx2.arc(x, y, r, 0, Math.PI * 2);
    ctx2.fillStyle = bg;
    ctx2.fill();
    ctx2.lineWidth = 1.5;
    ctx2.strokeStyle = stroke;
    ctx2.stroke();

    ctx2.beginPath();
    ctx2.arc(x - r * 0.22, y - r * 0.22, r * 0.42, 0, Math.PI * 2);
    ctx2.fillStyle = "rgba(255,255,255,0.07)";
    ctx2.fill();

    if (b.logoImg) {
      const size = r * params.iconScale * 2;
      ctx2.save();
      ctx2.globalAlpha = 0.95;
      ctx2.drawImage(b.logoImg, x - size / 2, y - size / 2, size, size);
      ctx2.restore();
    } else {
      const label = shortenLabel(b.name);
      ctx2.fillStyle = text;
      ctx2.font = `800 ${params.textSize}px "JetBrains Mono", system-ui, sans-serif`;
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
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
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

    if (p.dragging) {
      p.dragging.vx = clamp(p.vx * 0.45, -12, 12);
      p.dragging.vy = clamp(p.vy * 0.45, -12, 12);
    }
    p.dragging = null;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });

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

  a.x -= nx * overlap * 0.5;
  a.y -= ny * overlap * 0.5;
  b.x += nx * overlap * 0.5;
  b.y += ny * overlap * 0.5;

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
    TensorFlow: "TF",
    JavaScript: "JS",
    TypeScript: "TS",
  };
  if (aliases[s]) return aliases[s];
  if (s.length <= 9) return s;
  const t = s.split(/\s+/)[0];
  if (t.length <= 9) return t;
  return s.slice(0, 8) + "\u2026";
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
  return s.slice(0, n - 1).trimEnd() + "\u2026";
}

function capitalize(s) {
  const v = String(s || "");
  return v ? v[0].toUpperCase() + v.slice(1) : v;
}

function escapeHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(s) {
  return escapeHtml(s);
}

// ---------------------------
// Boot
// ---------------------------
document.addEventListener("DOMContentLoaded", init);
