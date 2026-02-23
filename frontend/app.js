const state = {
  search: "",
  sortBy: "createdAt",
  order: "desc",
  tag: ""
};

const refs = {
  form: document.getElementById("shortenForm"),
  urlInput: document.getElementById("urlInput"),
  tagsInput: document.getElementById("tagsInput"),
  shortenBtn: document.getElementById("shortenBtn"),
  searchInput: document.getElementById("searchInput"),
  tagFilter: document.getElementById("tagFilter"),
  sortBy: document.getElementById("sortBy"),
  sortOrder: document.getElementById("sortOrder"),
  tableBody: document.getElementById("tableBody"),
  tableLoader: document.getElementById("tableLoader"),
  activityList: document.getElementById("activityList"),
  activityLoader: document.getElementById("activityLoader"),
  toastContainer: document.getElementById("toastContainer"),
  themeToggle: document.getElementById("themeToggle")
};

const API = {
  urls: "/api/urls",
  activities: "/api/activities"
};

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type === "error" ? "toast-error" : "toast-success"}`;
  toast.textContent = message;
  refs.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function setButtonLoading(loading) {
  refs.shortenBtn.disabled = loading;
  refs.shortenBtn.querySelector(".btn-label").classList.toggle("hidden", loading);
  refs.shortenBtn.querySelector(".btn-loader").classList.toggle("hidden", !loading);
}

function setTableLoading(loading) {
  refs.tableLoader.classList.toggle("hidden", !loading);
}

function setActivityLoading(loading) {
  refs.activityLoader.classList.toggle("hidden", !loading);
}

function validateHttpUrl(input) {
  try {
    const parsed = new URL(input);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json"
    },
    ...options
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || "Request failed");
  }

  if (response.status === 204) return null;
  return response.json();
}

function buildQuery() {
  const params = new URLSearchParams();
  if (state.search) params.set("search", state.search);
  if (state.sortBy) params.set("sortBy", state.sortBy);
  if (state.order) params.set("order", state.order);
  if (state.tag) params.set("tag", state.tag);
  return params.toString();
}

function formatDate(value) {
  return new Date(value).toLocaleString();
}

function renderTags(tags = []) {
  if (!tags.length) return "-";
  return tags.map((tag) => `<span class="badge">${tag}</span>`).join(" ");
}

function rowActionButton(label, className, attrs = "") {
  return `<button class="rounded-lg border px-2 py-1 text-xs font-semibold transition hover:-translate-y-0.5 ${className}" ${attrs}>${label}</button>`;
}

function renderRows(urls) {
  if (!urls.length) {
    refs.tableBody.innerHTML = `<tr><td colspan="7" class="px-3 py-6 text-center text-slate-500">No links found</td></tr>`;
    return;
  }

  refs.tableBody.innerHTML = urls
    .map(
      (row) => `
      <tr>
        <td class="px-3 py-3"><a class="font-semibold text-brand-600 hover:underline" href="${row.shortUrl}" target="_blank" rel="noreferrer">${row.shortCode}</a></td>
        <td class="truncate-cell px-3 py-3" title="${row.originalUrl}">${row.originalUrl}</td>
        <td class="px-3 py-3">${row.clickCount}</td>
        <td class="px-3 py-3">${formatDate(row.createdAt)}</td>
        <td class="px-3 py-3">${renderTags(row.tags)}</td>
        <td class="px-3 py-3">
          <img src="${row.qrCodeDataUrl}" alt="QR" class="h-12 w-12 rounded border border-slate-200 dark:border-slate-700" />
          <a href="${row.qrCodeDataUrl}" download="${row.shortCode}.png" class="mt-1 inline-block text-xs text-brand-600 hover:underline">Download</a>
        </td>
        <td class="px-3 py-3">
          <div class="flex flex-wrap gap-1">
            ${rowActionButton("Copy", "border-slate-300 hover:border-brand-500", `data-action="copy" data-link="${row.shortUrl}"`)}
            ${rowActionButton("Open", "border-slate-300 hover:border-brand-500", `data-action="open" data-link="${row.shortUrl}"`)}
            ${rowActionButton("Delete", "border-rose-300 text-rose-600 hover:border-rose-500", `data-action="delete" data-id="${row.id}"`)}
          </div>
        </td>
      </tr>`
    )
    .join("");
}

function mapActivityType(type) {
  if (type === "LINK_CREATED") return { label: "Link created", color: "bg-emerald-500" };
  if (type === "LINK_DELETED") return { label: "Link deleted", color: "bg-rose-500" };
  return { label: "Link clicked", color: "bg-sky-500" };
}

function renderActivities(items) {
  if (!items.length) {
    refs.activityList.innerHTML = `<li class="text-sm text-slate-500">No activity yet.</li>`;
    return;
  }

  refs.activityList.innerHTML = items
    .map((item) => {
      const typeMeta = mapActivityType(item.type);
      return `
      <li class="flex gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
        <span class="timeline-dot ${typeMeta.color}"></span>
        <div class="min-w-0">
          <p class="text-sm font-semibold">${typeMeta.label} <span class="text-brand-600">${item.shortCode}</span></p>
          <p class="truncate text-xs text-slate-600 dark:text-slate-400" title="${item.originalUrl}">${item.originalUrl}</p>
          <p class="text-xs text-slate-500">${formatDate(item.createdAt)}</p>
        </div>
      </li>`;
    })
    .join("");
}

function refreshTagFilter(urls) {
  const tags = [...new Set(urls.flatMap((row) => row.tags || []))].sort();
  const options = ["<option value=\"\">All tags</option>"]
    .concat(tags.map((tag) => `<option value="${tag}">${tag}</option>`))
    .join("");
  refs.tagFilter.innerHTML = options;
  refs.tagFilter.value = state.tag;
}

async function loadUrls() {
  setTableLoading(true);
  try {
    const query = buildQuery();
    const urls = await apiRequest(`${API.urls}${query ? `?${query}` : ""}`);
    renderRows(urls);
    refreshTagFilter(urls);
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setTableLoading(false);
  }
}

async function loadActivities() {
  setActivityLoading(true);
  try {
    const activities = await apiRequest(`${API.activities}?limit=40`);
    renderActivities(activities);
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setActivityLoading(false);
  }
}

async function handleCreate(event) {
  event.preventDefault();

  const originalUrl = refs.urlInput.value.trim();
  const tagsInput = refs.tagsInput.value.trim();

  if (!validateHttpUrl(originalUrl)) {
    showToast("Enter a valid URL starting with http or https", "error");
    return;
  }

  setButtonLoading(true);
  try {
    await apiRequest(API.urls, {
      method: "POST",
      body: JSON.stringify({
        originalUrl,
        tags: tagsInput
      })
    });

    refs.form.reset();
    showToast("Short URL created");
    await Promise.all([loadUrls(), loadActivities()]);
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setButtonLoading(false);
  }
}

async function handleTableClick(event) {
  const target = event.target.closest("button[data-action]");
  if (!target) return;

  const action = target.getAttribute("data-action");
  const link = target.getAttribute("data-link");

  if (action === "copy") {
    await navigator.clipboard.writeText(link);
    showToast("Copied to clipboard");
    return;
  }

  if (action === "open") {
    window.open(link, "_blank", "noopener");
    return;
  }

  if (action === "delete") {
    const id = target.getAttribute("data-id");
    if (!id) return;
    const confirmed = window.confirm("Delete this short URL?");
    if (!confirmed) return;

    try {
      await apiRequest(`${API.urls}/${id}`, { method: "DELETE" });
      showToast("URL deleted");
      await Promise.all([loadUrls(), loadActivities()]);
    } catch (error) {
      showToast(error.message, "error");
    }
  }
}

function initializeTheme() {
  const saved = localStorage.getItem("theme");
  const dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
}

function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("theme", dark ? "dark" : "light");
}

function attachEvents() {
  refs.form.addEventListener("submit", handleCreate);
  refs.tableBody.addEventListener("click", handleTableClick);
  refs.themeToggle.addEventListener("click", toggleTheme);

  refs.searchInput.addEventListener("input", (event) => {
    state.search = event.target.value.trim();
    loadUrls();
  });

  refs.tagFilter.addEventListener("change", (event) => {
    state.tag = event.target.value;
    loadUrls();
  });

  refs.sortBy.addEventListener("change", (event) => {
    state.sortBy = event.target.value;
    loadUrls();
  });

  refs.sortOrder.addEventListener("change", (event) => {
    state.order = event.target.value;
    loadUrls();
  });
}

async function bootstrap() {
  initializeTheme();
  attachEvents();
  await Promise.all([loadUrls(), loadActivities()]);
}

bootstrap();
