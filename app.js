const cardsContainer = document.getElementById("cards");
const categoryFilter = document.getElementById("categoryFilter");
const locationFilter = document.getElementById("locationFilter");
const customerFilter = document.getElementById("customerFilter");
const transactionTypeFilter = document.getElementById("transactionTypeFilter");
const dateFromInput = document.getElementById("dateFrom");
const dateToInput = document.getElementById("dateTo");
const amountMinInput = document.getElementById("amountMin");
const amountMaxInput = document.getElementById("amountMax");
const amountMinValue = document.getElementById("amountMinValue");
const amountMaxValue = document.getElementById("amountMaxValue");
const activeFiltersContainer = document.getElementById("activeFilters");
const themeToggle = document.getElementById("themeToggle");
const themeLabel = document.getElementById("themeLabel");
const currentViewLabel = document.getElementById("currentViewLabel");
const resetFiltersButton = document.getElementById("resetFilters");
const datasetSize = document.getElementById("datasetSize");
const timelineChart = document.getElementById("timelineChart");
const timelineSubtitle = document.getElementById("timelineSubtitle");
const timelineBack = document.getElementById("timelineBack");
const mapChart = document.getElementById("mapChart");
const channelChart = document.getElementById("channelChart");
const areaChart = document.getElementById("areaChart");
const gaugeChart = document.getElementById("gaugeChart");
const heatmapChart = document.getElementById("heatmapChart");
const treemapChart = document.getElementById("treemapChart");
const funnelChart = document.getElementById("funnelChart");
const waterfallChart = document.getElementById("waterfallChart");
const radarChart = document.getElementById("radarChart");
const locationChart = document.getElementById("locationChart");
const occupationChart = document.getElementById("occupationChart");
const ageChart = document.getElementById("ageChart");
const typeChart = document.getElementById("typeChart");
const detailsTable = document.getElementById("detailsTable");
const tooltip = document.getElementById("tooltip");
const zoomInButton = document.getElementById("zoomIn");
const zoomOutButton = document.getElementById("zoomOut");
const zoomResetButton = document.getElementById("zoomReset");
const sortAmountButton = document.getElementById("sortAmount");
const sortDateButton = document.getElementById("sortDate");
const navChips = Array.from(document.querySelectorAll(".nav-chip"));
const dashboardSections = Array.from(document.querySelectorAll("[data-section]"));

const THEME_KEY = "transact_dashboard_theme";
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const chartColors = ["var(--brand)", "var(--navy)", "var(--gold)", "var(--rose)", "var(--teal)", "var(--sky)"];
let renderQueued = false;

const CITY_COORDINATES = {
  Albuquerque: { lat: 35.0844, lon: -106.6504 }, Atlanta: { lat: 33.749, lon: -84.388 }, Austin: { lat: 30.2672, lon: -97.7431 },
  Baltimore: { lat: 39.2904, lon: -76.6122 }, Boston: { lat: 42.3601, lon: -71.0589 }, Charlotte: { lat: 35.2271, lon: -80.8431 },
  Chicago: { lat: 41.8781, lon: -87.6298 }, "Colorado Springs": { lat: 38.8339, lon: -104.8214 }, Columbus: { lat: 39.9612, lon: -82.9988 },
  Dallas: { lat: 32.7767, lon: -96.797 }, Denver: { lat: 39.7392, lon: -104.9903 }, Detroit: { lat: 42.3314, lon: -83.0458 },
  "El Paso": { lat: 31.7619, lon: -106.485 }, "Fort Worth": { lat: 32.7555, lon: -97.3308 }, Fresno: { lat: 36.7378, lon: -119.7871 },
  Houston: { lat: 29.7604, lon: -95.3698 }, Indianapolis: { lat: 39.7684, lon: -86.1581 }, Jacksonville: { lat: 30.3322, lon: -81.6557 },
  "Kansas City": { lat: 39.0997, lon: -94.5786 }, "Las Vegas": { lat: 36.1699, lon: -115.1398 }, "Los Angeles": { lat: 34.0522, lon: -118.2437 },
  Louisville: { lat: 38.2527, lon: -85.7585 }, Memphis: { lat: 35.1495, lon: -90.049 }, Mesa: { lat: 33.4152, lon: -111.8315 },
  Miami: { lat: 25.7617, lon: -80.1918 }, Milwaukee: { lat: 43.0389, lon: -87.9065 }, Nashville: { lat: 36.1627, lon: -86.7816 },
  "New York": { lat: 40.7128, lon: -74.006 }, "Oklahoma City": { lat: 35.4676, lon: -97.5164 }, Omaha: { lat: 41.2565, lon: -95.9345 },
  Philadelphia: { lat: 39.9526, lon: -75.1652 }, Phoenix: { lat: 33.4484, lon: -112.074 }, Portland: { lat: 45.5152, lon: -122.6784 },
  Raleigh: { lat: 35.7796, lon: -78.6382 }, Sacramento: { lat: 38.5816, lon: -121.4944 }, "San Antonio": { lat: 29.4241, lon: -98.4936 },
  "San Diego": { lat: 32.7157, lon: -117.1611 }, "San Francisco": { lat: 37.7749, lon: -122.4194 }, "San Jose": { lat: 37.3382, lon: -121.8863 },
  Seattle: { lat: 47.6062, lon: -122.3321 }, Tucson: { lat: 32.2226, lon: -110.9747 }, "Virginia Beach": { lat: 36.8529, lon: -75.978 },
  Washington: { lat: 38.9072, lon: -77.0369 }
};

const state = {
  rawRows: [],
  filteredRows: [],
  meta: null,
  theme: localStorage.getItem(THEME_KEY) || "light",
  mapZoom: 1,
  tableSort: "date",
  currentView: "overview",
  slicers: {
    dateFrom: "",
    dateTo: "",
    category: "All",
    location: "All",
    customer: "All",
    transactionType: "All",
    amountMin: 0,
    amountMax: 0
  },
  crossFilters: {
    month: null,
    dayKey: null,
    channel: null,
    occupation: null,
    ageGroup: null,
    location: null,
    transactionType: null
  },
  timelineMode: "month"
};

const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Number.isFinite(value) ? value : 0);
const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    Number.isFinite(value) ? value : 0
  );
const formatDecimal = (value) =>
  new Intl.NumberFormat("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(
    Number.isFinite(value) ? value : 0
  );

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function ageGroupLabel(age) {
  if (age <= 25) return "18-25";
  if (age <= 35) return "26-35";
  if (age <= 50) return "36-50";
  return "51+";
}

async function fetchDataset() {
  const response = await fetch("/api/dashboard");
  if (!response.ok) throw new Error("Failed to load dashboard data");
  return response.json();
}

function setTheme(theme) {
  state.theme = theme;
  document.body.classList.toggle("dark-theme", theme === "dark");
  themeLabel.textContent = theme === "dark" ? "Dark" : "Light";
  themeToggle.textContent = theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
  localStorage.setItem(THEME_KEY, theme);
}

function toggleTheme() {
  setTheme(state.theme === "dark" ? "light" : "dark");
  renderDashboard();
}

function setTooltip(content, event) {
  tooltip.innerHTML = content;
  tooltip.classList.remove("hidden");
  tooltip.style.left = `${event.clientX + 16}px`;
  tooltip.style.top = `${event.clientY + 16}px`;
}

function hideTooltip() {
  tooltip.classList.add("hidden");
}

function bindTooltip(element, contentBuilder) {
  element.addEventListener("mousemove", (event) => setTooltip(contentBuilder(), event));
  element.addEventListener("mouseleave", hideTooltip);
}

function groupRows(rows, keyGetter, valueGetter = () => 1) {
  const map = new Map();
  rows.forEach((row) => {
    const key = keyGetter(row);
    map.set(key, (map.get(key) || 0) + valueGetter(row));
  });
  return map;
}

function topEntries(map, limit, formatter = formatNumber) {
  return Array.from(map.entries())
    .map(([label, value]) => ({ label, value, valueLabel: formatter(value) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

function buildMonthSeries(rows) {
  return Array.from({ length: 12 }, (_, month) => {
    const monthRows = rows.filter((row) => row.month === month);
    const debitAmount = monthRows
      .filter((row) => row.transactionType === "Debit")
      .reduce((sum, row) => sum + row.amount, 0);
    const creditAmount = monthRows
      .filter((row) => row.transactionType === "Credit")
      .reduce((sum, row) => sum + row.amount, 0);
    return {
      key: month,
      label: monthNames[month],
      debit: monthRows.filter((row) => row.transactionType === "Debit").length,
      credit: monthRows.filter((row) => row.transactionType === "Credit").length,
      total: monthRows.length,
      debitAmount,
      creditAmount
    };
  });
}

function buildDaySeries(rows, selectedMonth) {
  const inMonth = rows.filter((row) => row.month === selectedMonth);
  const maxDay = Math.max(1, ...inMonth.map((row) => row.day || 1));

  return Array.from({ length: maxDay }, (_, index) => {
    const day = index + 1;
    const dayRows = inMonth.filter((row) => row.day === day);
    return {
      key: dayRows[0] ? dayRows[0].dayKey : `${String(day).padStart(2, "0")}`,
      label: String(day),
      debit: dayRows.filter((row) => row.transactionType === "Debit").length,
      credit: dayRows.filter((row) => row.transactionType === "Credit").length,
      total: dayRows.length
    };
  });
}

function getForecastPoints(series) {
  const lastThree = series.slice(-3);
  const average = lastThree.reduce((sum, item) => sum + item.total, 0) / Math.max(lastThree.length, 1);
  return [
    { label: "F+1", total: average },
    { label: "F+2", total: average * 1.04 },
    { label: "F+3", total: average * 1.08 }
  ];
}

function resetCrossFilters() {
  state.crossFilters = {
    month: null,
    dayKey: null,
    channel: null,
    occupation: null,
    ageGroup: null,
    location: null,
    transactionType: null
  };
  state.timelineMode = "month";
}

function applyFilters() {
  const { dateFrom, dateTo, category, location, customer, transactionType, amountMin, amountMax } = state.slicers;
  const { month, dayKey, channel, occupation, ageGroup } = state.crossFilters;
  const locationCrossFilter = state.crossFilters.location;
  const typeCrossFilter = state.crossFilters.transactionType;

  state.filteredRows = state.rawRows.filter((row) => {
    if (dateFrom && row.dateIso && row.dateIso < dateFrom) return false;
    if (dateTo && row.dateIso && row.dateIso > dateTo) return false;
    if (category !== "All" && row.category !== category) return false;
    if (location !== "All" && row.location !== location) return false;
    if (customer !== "All" && row.accountId !== customer) return false;
    if (transactionType !== "All" && row.transactionType !== transactionType) return false;
    if (row.amount < amountMin || row.amount > amountMax) return false;
    if (locationCrossFilter && row.location !== locationCrossFilter) return false;
    if (channel && row.channel !== channel) return false;
    if (occupation && row.occupation !== occupation) return false;
    if (typeCrossFilter && row.transactionType !== typeCrossFilter) return false;
    if (ageGroup && ageGroupLabel(row.age) !== ageGroup) return false;
    if (month !== null && row.month !== month) return false;
    if (state.timelineMode === "day" && dayKey && row.dayKey !== dayKey) return false;
    return true;
  });
}

function summarizeRows(rows) {
  const totalTransactions = rows.length;
  const totalAmount = rows.reduce((sum, row) => sum + row.amount, 0);
  const avgAmount = totalTransactions ? totalAmount / totalTransactions : 0;
  const avgBalance = totalTransactions ? rows.reduce((sum, row) => sum + row.balance, 0) / totalTransactions : 0;
  const uniqueAccounts = new Set(rows.map((row) => row.accountId)).size;
  const digital = rows.filter((row) => row.channel === "Online").length;
  const highValue = rows.filter((row) => row.amount >= avgAmount).length;
  const highBalance = rows.filter((row) => row.balance >= avgBalance).length;
  const avgDuration = totalTransactions ? rows.reduce((sum, row) => sum + row.duration, 0) / totalTransactions : 0;

  return [
    { label: "Total Transactions", value: totalTransactions, subtext: "Live filtered rows", badge: "Volume" },
    { label: "Unique Accounts", value: uniqueAccounts, subtext: "Distinct customer accounts", badge: "Customers" },
    { label: "Total Amount", value: totalAmount, currency: true, subtext: "Gross transaction movement", badge: "Value" },
    { label: "Avg Amount", value: avgAmount, currency: true, subtext: "Average transaction value", badge: "Avg" },
    { label: "Avg Balance", value: avgBalance, currency: true, subtext: "Mean portfolio balance", badge: "Balance" },
    { label: "Digital Transactions", value: digital, subtext: "Online channel share", badge: "Digital" },
    { label: "High Value Txns", value: highValue, subtext: "Amount above filtered average", badge: "Premium" },
    { label: "Avg Duration", value: avgDuration, subtext: `${highBalance} high-balance rows`, badge: "Speed", decimal: true }
  ];
}

function renderCards(rows) {
  cardsContainer.innerHTML = summarizeRows(rows)
    .map(
      (card) => `
        <article class="card">
          <div class="card-header">
            <div class="card-label">${escapeHtml(card.label)}</div>
            <span class="kpi-pill">${escapeHtml(card.badge)}</span>
          </div>
          <div class="card-value">${
            card.currency ? formatCurrency(card.value) : card.decimal ? `${formatDecimal(card.value)} sec` : formatNumber(card.value)
          }</div>
          <div class="card-subtext">${escapeHtml(card.subtext)}</div>
        </article>
      `
    )
    .join("");
}

function renderActiveFilters() {
  const chips = [];
  const { dateFrom, dateTo, category, location, customer, transactionType, amountMin, amountMax } = state.slicers;
  const { month, dayKey, channel, occupation, ageGroup } = state.crossFilters;
  const locationCrossFilter = state.crossFilters.location;
  const typeCrossFilter = state.crossFilters.transactionType;

  if (dateFrom) chips.push(`From: ${dateFrom}`);
  if (dateTo) chips.push(`To: ${dateTo}`);
  if (category !== "All") chips.push(`Category: ${category}`);
  if (location !== "All") chips.push(`Region: ${location}`);
  if (customer !== "All") chips.push(`Customer: ${customer}`);
  if (transactionType !== "All") chips.push(`Type Filter: ${transactionType}`);
  if (locationCrossFilter) chips.push(`Map Location: ${locationCrossFilter}`);
  if (channel) chips.push(`Channel: ${channel}`);
  if (occupation) chips.push(`Occupation: ${occupation}`);
  if (typeCrossFilter) chips.push(`Type Chart: ${typeCrossFilter}`);
  if (ageGroup) chips.push(`Age: ${ageGroup}`);
  if (month !== null && state.timelineMode === "month") chips.push(`Month: ${monthNames[month]}`);
  if (dayKey && state.timelineMode === "day") chips.push(`Day: ${dayKey}`);
  chips.push(`Amount: ${formatCurrency(amountMin)} to ${formatCurrency(amountMax)}`);

  activeFiltersContainer.innerHTML = chips.map((chip) => `<span class="filter-chip">${escapeHtml(chip)}</span>`).join("");
}

function renderTimeline(rows) {
  const series =
    state.timelineMode === "day" && state.crossFilters.month !== null
      ? buildDaySeries(rows, state.crossFilters.month)
      : buildMonthSeries(rows);
  const maxValue = Math.max(1, ...series.map((item) => Math.max(item.debit, item.credit)));
  const forecastPoints = state.timelineMode === "month" ? getForecastPoints(series) : [];

  timelineSubtitle.textContent =
    state.timelineMode === "day" && state.crossFilters.month !== null
      ? `${monthNames[state.crossFilters.month]} day-wise drill-down`
      : "Monthly view with forward-looking forecast";
  timelineBack.classList.toggle("hidden", state.timelineMode !== "day");

  timelineChart.innerHTML = [
    ...series.map((item) => {
      const isActive =
        (state.timelineMode === "month" && state.crossFilters.month === item.key) ||
        (state.timelineMode === "day" && state.crossFilters.dayKey === item.key);
      const debitHeight = Math.max(6, (item.debit / maxValue) * 180);
      const creditHeight = Math.max(6, (item.credit / maxValue) * 180);
      return `
        <div class="bar-group ${isActive ? "active" : ""}" data-key="${item.key}">
          <div class="bar-total">${formatNumber(item.total || item.debit + item.credit)}</div>
          <div class="metric-bar" style="height:${debitHeight}px; background:var(--brand)"></div>
          <div class="metric-bar" style="height:${creditHeight}px; background:var(--navy)"></div>
          <div class="bar-label">${escapeHtml(item.label)}</div>
        </div>
      `;
    }),
    ...forecastPoints.map(
      (item) => `
        <div class="bar-group forecast-group">
          <div class="bar-total">${formatNumber(item.total)}</div>
          <div class="forecast-marker"></div>
          <div class="bar-label">${escapeHtml(item.label)}</div>
        </div>
      `
    )
  ].join("");

  timelineChart.querySelectorAll(".bar-group[data-key]").forEach((element, index) => {
    const item = series[index];
    bindTooltip(
      element,
      () =>
        `<strong>${escapeHtml(item.label)}</strong><br/>Debit: ${formatNumber(item.debit)}<br/>Credit: ${formatNumber(
          item.credit
        )}<br/>Total: ${formatNumber(item.total || item.debit + item.credit)}`
    );
    element.addEventListener("click", () => {
      if (state.timelineMode === "month") {
        state.crossFilters.month = item.key;
        state.crossFilters.dayKey = null;
        state.timelineMode = "day";
      } else {
        state.crossFilters.dayKey = state.crossFilters.dayKey === item.key ? null : item.key;
      }
      renderDashboard();
    });
  });
}

function renderAreaChart(rows) {
  const series = buildMonthSeries(rows);
  const width = 760;
  const height = 260;
  const padding = 32;
  const values = series.map((item) => item.debitAmount + item.creditAmount);
  const max = Math.max(1, ...values);
  const points = values.map((value, index) => {
    const x = padding + (index * (width - padding * 2)) / (series.length - 1);
    const y = height - padding - (value / max) * (height - padding * 2);
    return { x, y, value, label: series[index].label };
  });
  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  areaChart.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      <path d="${areaPath}" fill="color-mix(in srgb, var(--sky) 32%, transparent)"></path>
      <path d="${linePath}" fill="none" stroke="var(--navy)" stroke-width="4"></path>
      ${points
        .map(
          (point) =>
            `<circle cx="${point.x}" cy="${point.y}" r="5" fill="var(--brand)" data-point="${escapeHtml(point.label)}"></circle>`
        )
        .join("")}
      ${points
        .map(
          (point) =>
            `<text class="axis-label" x="${point.x}" y="${height - 10}" text-anchor="middle">${escapeHtml(point.label)}</text>`
        )
        .join("")}
    </svg>
  `;

  areaChart.querySelectorAll("[data-point]").forEach((element, index) => {
    const point = points[index];
    bindTooltip(
      element,
      () => `<strong>${escapeHtml(point.label)}</strong><br/>Transaction Value: ${formatCurrency(point.value)}`
    );
  });
}

function renderGauge(rows) {
  const avgBalance = rows.length ? rows.reduce((sum, row) => sum + row.balance, 0) / rows.length : 0;
  const maxBalance = state.meta.amountRange.max * 10 || 10000;
  const score = Math.min(100, (avgBalance / maxBalance) * 100);
  const circumference = 2 * Math.PI * 70;
  const arc = circumference * 0.75;
  const dash = (score / 100) * arc;

  gaugeChart.innerHTML = `
    <svg viewBox="0 0 220 180">
      <circle cx="110" cy="110" r="70" fill="none" stroke="color-mix(in srgb, var(--ink) 10%, transparent)" stroke-width="18"
        stroke-dasharray="${arc} ${circumference}" stroke-dashoffset="${circumference * 0.625}" />
      <circle cx="110" cy="110" r="70" fill="none" stroke="var(--brand)" stroke-width="18"
        stroke-dasharray="${dash} ${circumference}" stroke-dashoffset="${circumference * 0.625}" />
      <text x="110" y="100" text-anchor="middle" font-size="34" font-weight="800" fill="var(--ink)">${formatNumber(score)}%</text>
      <text x="110" y="126" text-anchor="middle" font-size="13" fill="var(--muted)">Balance Health</text>
      <text x="110" y="150" text-anchor="middle" font-size="15" font-weight="700" fill="var(--navy)">${formatCurrency(avgBalance)}</text>
    </svg>
  `;
}

function renderChannelDonut(rows) {
  const entries = topEntries(groupRows(rows, (row) => row.channel), 6);
  const total = entries.reduce((sum, item) => sum + item.value, 0) || 1;
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  channelChart.innerHTML = `
    <div class="donut-wrap">
      <svg class="donut-svg" viewBox="0 0 220 220" preserveAspectRatio="xMidYMid meet">
        ${entries
          .map((item, index) => {
            const fraction = item.value / total;
            const dash = fraction * circumference;
            const active = state.crossFilters.channel === item.label;
            const muted = state.crossFilters.channel && !active;
            const markup = `<circle class="segment ${muted ? "muted" : ""}" data-label="${escapeHtml(item.label)}" cx="110" cy="110" r="${radius}" stroke="${chartColors[index % chartColors.length]}" stroke-dasharray="${dash} ${circumference - dash}" stroke-dashoffset="${-offset}"></circle>`;
            offset += dash;
            return markup;
          })
          .join("")}
      </svg>
      <div class="donut-core">
        <span>Filtered Volume</span>
        <strong>${formatNumber(total)}</strong>
      </div>
    </div>
    <div class="legend">
      ${entries
        .map(
          (item, index) =>
            `<button type="button" data-label="${escapeHtml(item.label)}"><i class="legend-dot" style="background:${chartColors[index % chartColors.length]}"></i>${escapeHtml(item.label)} (${formatNumber(item.value)})</button>`
        )
        .join("")}
    </div>
  `;

  channelChart.querySelectorAll("[data-label]").forEach((element) => {
    const label = element.getAttribute("data-label");
    const entry = entries.find((item) => item.label === label);
    bindTooltip(
      element,
      () =>
        `<strong>${escapeHtml(label)}</strong><br/>Transactions: ${formatNumber(entry?.value || 0)}<br/>Share: ${(
          (((entry?.value || 0) / total) * 100) || 0
        ).toFixed(1)}%`
    );
    element.addEventListener("click", () => {
      state.crossFilters.channel = state.crossFilters.channel === label ? null : label;
      renderDashboard();
    });
  });
}

function renderMap(rows) {
  const locationData = topEntries(groupRows(rows, (row) => row.location), 12);
  const maxValue = Math.max(1, ...locationData.map((item) => item.value));
  const latMin = 24;
  const latMax = 49;
  const lonMin = -125;
  const lonMax = -67;

  mapChart.innerHTML = `
    <div class="map-surface">
      <div class="map-zoom-layer" style="transform: scale(${state.mapZoom})">
        <div class="map-grid"></div>
        <div class="map-outline"></div>
        ${locationData
          .map((item) => {
            const point = CITY_COORDINATES[item.label];
            if (!point) return "";
            const left = ((point.lon - lonMin) / (lonMax - lonMin)) * 100;
            const top = (1 - (point.lat - latMin) / (latMax - latMin)) * 100;
            const size = 16 + (item.value / maxValue) * 28;
            return `
              <button class="bubble ${state.crossFilters.location === item.label ? "active" : ""}" data-location="${escapeHtml(
                item.label
              )}" type="button" style="left:calc(${left}% - ${size / 2}px); top:calc(${top}% - ${size / 2}px); width:${size}px; height:${size}px"></button>
              <div class="bubble-label" style="left:${left}%; top:${top}%">${escapeHtml(item.label)}</div>
            `;
          })
          .join("")}
      </div>
    </div>
  `;

  mapChart.querySelectorAll(".bubble").forEach((element) => {
    const label = element.getAttribute("data-location");
    const entry = locationData.find((item) => item.label === label);
    bindTooltip(element, () => `<strong>${escapeHtml(label)}</strong><br/>Transactions: ${formatNumber(entry?.value || 0)}`);
    element.addEventListener("click", () => {
      state.crossFilters.location = state.crossFilters.location === label ? null : label;
      renderDashboard();
    });
  });
}

function renderHeatmap(rows) {
  const channels = ["Online", "ATM", "Branch"];
  const series = buildMonthSeries(rows);
  heatmapChart.innerHTML = channels
    .map((channel, rowIndex) => {
      const counts = series.map((month) =>
        rows.filter((row) => row.month === month.key && row.channel === channel).length
      );
      const max = Math.max(1, ...counts);
      return `
        <div class="heat-row">
          <div class="heat-label">${escapeHtml(channel)}</div>
          ${counts
            .map((value, index) => {
              const intensity = value / max;
              return `<button class="heat-cell ${state.crossFilters.channel === channel && state.crossFilters.month === index ? "active" : ""}" type="button" data-channel="${escapeHtml(
                channel
              )}" data-month="${index}" style="background:color-mix(in srgb, ${chartColors[rowIndex]} ${Math.max(12, intensity * 100)}%, transparent)"></button>`;
            })
            .join("")}
        </div>
      `;
    })
    .join("");

  heatmapChart.querySelectorAll(".heat-cell").forEach((element) => {
    const channel = element.getAttribute("data-channel");
    const month = Number(element.getAttribute("data-month"));
    const value = rows.filter((row) => row.channel === channel && row.month === month).length;
    bindTooltip(element, () => `<strong>${escapeHtml(channel)} - ${monthNames[month]}</strong><br/>Transactions: ${formatNumber(value)}`);
    element.addEventListener("click", () => {
      state.crossFilters.channel = channel;
      state.crossFilters.month = month;
      state.timelineMode = "month";
      renderDashboard();
    });
  });
}

function renderTreemap(rows) {
  const entries = topEntries(groupRows(rows, (row) => row.location), 8);
  const total = entries.reduce((sum, item) => sum + item.value, 0) || 1;

  treemapChart.innerHTML = entries
    .map((item, index) => {
      const ratio = Math.max(0.8, (item.value / total) * 5);
      return `
        <button class="treemap-tile" type="button" data-location="${escapeHtml(item.label)}"
          style="grid-column: span ${Math.min(2, Math.max(1, Math.round(ratio)))}; background:linear-gradient(135deg, ${chartColors[index % chartColors.length]}, color-mix(in srgb, ${chartColors[index % chartColors.length]} 78%, #ffffff 22%))">
          <span>${escapeHtml(item.label)}</span>
          <strong>${formatNumber(item.value)}</strong>
        </button>
      `;
    })
    .join("");

  treemapChart.querySelectorAll(".treemap-tile").forEach((element) => {
    const label = element.getAttribute("data-location");
    const entry = entries.find((item) => item.label === label);
    bindTooltip(element, () => `<strong>${escapeHtml(label)}</strong><br/>Transactions: ${formatNumber(entry?.value || 0)}`);
    element.addEventListener("click", () => {
      state.crossFilters.location = state.crossFilters.location === label ? null : label;
      renderDashboard();
    });
  });
}

function renderFunnel(rows) {
  const avgAmount = rows.length ? rows.reduce((sum, row) => sum + row.amount, 0) / rows.length : 0;
  const steps = [
    { label: "All Transactions", value: rows.length },
    { label: "High Value", value: rows.filter((row) => row.amount >= avgAmount).length },
    { label: "Digital Channel", value: rows.filter((row) => row.channel === "Online").length },
    { label: "Repeat Accounts", value: rows.filter((row, index, source) => source.findIndex((item) => item.accountId === row.accountId) !== index).length },
    { label: "High Balance", value: rows.filter((row) => row.balance >= rows.reduce((sum, item) => sum + item.balance, 0) / Math.max(rows.length, 1)).length }
  ];
  const max = Math.max(1, ...steps.map((item) => item.value));

  funnelChart.innerHTML = steps
    .map((step, index) => {
      const width = 100 - index * 12;
      return `<div class="funnel-step" style="width:${width}%; background:${chartColors[index % chartColors.length]}"><span>${escapeHtml(step.label)}</span><span>${formatNumber(step.value)}</span></div>`;
    })
    .join("");
}

function renderWaterfall(rows) {
  const series = buildMonthSeries(rows).map((item) => ({
    label: item.label,
    value: item.creditAmount - item.debitAmount
  }));
  const max = Math.max(1, ...series.map((item) => Math.abs(item.value)));

  waterfallChart.innerHTML = series
    .map(
      (item) => `
        <div class="waterfall-bar-wrap">
          <div class="waterfall-bar ${item.value < 0 ? "negative" : ""}" style="height:${Math.max(8, (Math.abs(item.value) / max) * 180)}px; background:${
            item.value < 0 ? "var(--rose)" : "var(--teal)"
          }"></div>
          <div class="waterfall-label">${escapeHtml(item.label)}</div>
        </div>
      `
    )
    .join("");

  waterfallChart.querySelectorAll(".waterfall-bar-wrap").forEach((element, index) => {
    const item = series[index];
    bindTooltip(element, () => `<strong>${escapeHtml(item.label)}</strong><br/>Net Flow: ${formatCurrency(item.value)}`);
  });
}

function renderRadar(rows) {
  const channels = ["Online", "ATM", "Branch"];
  const metrics = channels.map((channel) => {
    const channelRows = rows.filter((row) => row.channel === channel);
    return {
      channel,
      txns: channelRows.length,
      avgAmount: channelRows.length ? channelRows.reduce((sum, row) => sum + row.amount, 0) / channelRows.length : 0,
      avgBalance: channelRows.length ? channelRows.reduce((sum, row) => sum + row.balance, 0) / channelRows.length : 0,
      avgDuration: channelRows.length ? channelRows.reduce((sum, row) => sum + row.duration, 0) / channelRows.length : 0
    };
  });

  const maxTxn = Math.max(1, ...metrics.map((item) => item.txns));
  const maxAmount = Math.max(1, ...metrics.map((item) => item.avgAmount));
  const maxBalance = Math.max(1, ...metrics.map((item) => item.avgBalance));
  const maxDuration = Math.max(1, ...metrics.map((item) => item.avgDuration));

  const vectors = [
    { x: 150, y: 26, label: "Transactions" },
    { x: 274, y: 122, label: "Avg Amount" },
    { x: 228, y: 274, label: "Avg Balance" },
    { x: 72, y: 274, label: "Duration" },
    { x: 26, y: 122, label: "Activity" }
  ];
  const center = { x: 150, y: 150 };

  const polygons = metrics
    .map((metric, index) => {
      const values = [
        metric.txns / maxTxn,
        metric.avgAmount / maxAmount,
        metric.avgBalance / maxBalance,
        metric.avgDuration / maxDuration,
        metric.txns / maxTxn
      ];
      const points = vectors
        .map((vector, pointIndex) => {
          const scale = values[pointIndex];
          return `${center.x + (vector.x - center.x) * scale},${center.y + (vector.y - center.y) * scale}`;
        })
        .join(" ");
      return `<polygon points="${points}" fill="${chartColors[index]}" fill-opacity="0.18" stroke="${chartColors[index]}" stroke-width="2"></polygon>`;
    })
    .join("");

  radarChart.innerHTML = `
    <svg viewBox="0 0 300 300">
      <polygon points="150,26 274,122 228,274 72,274 26,122" fill="none" stroke="color-mix(in srgb, var(--ink) 16%, transparent)" stroke-width="1.5"></polygon>
      <polygon points="150,58 244,130 212,240 88,240 56,130" fill="none" stroke="color-mix(in srgb, var(--ink) 10%, transparent)" stroke-width="1"></polygon>
      ${vectors.map((vector) => `<text class="axis-label" x="${vector.x}" y="${vector.y}" text-anchor="middle">${escapeHtml(vector.label)}</text>`).join("")}
      ${polygons}
    </svg>
    <div class="legend">
      ${metrics
        .map((item, index) => `<span><i class="legend-dot" style="background:${chartColors[index]}"></i>${escapeHtml(item.channel)}</span>`)
        .join("")}
    </div>
  `;
}

function renderListChart(target, items, options) {
  const maxValue = Math.max(1, ...items.map((item) => item.value));
  target.innerHTML = items.length
    ? items
        .map(
          (item) => `
            <div class="chart-item ${options.activeValue === item.label ? "active" : ""}" data-label="${escapeHtml(item.label)}">
              <div class="row-label">${escapeHtml(item.label)}</div>
              <div class="row-track">
                <div class="row-fill" style="width:${(item.value / maxValue) * 100}%; background:${options.color}"></div>
              </div>
              <div class="row-value">${escapeHtml(item.valueLabel || formatNumber(item.value))}</div>
            </div>
          `
        )
        .join("")
    : `<div class="empty-state">No data available for the current filters.</div>`;

  target.querySelectorAll(".chart-item").forEach((element, index) => {
    const item = items[index];
    bindTooltip(
      element,
      () => `<strong>${escapeHtml(item.label)}</strong><br/>${escapeHtml(options.tooltipLabel)}: ${escapeHtml(item.valueLabel)}`
    );
    element.addEventListener("click", () => {
      options.onSelect(item.label);
      renderDashboard();
    });
  });
}

function renderTable(rows) {
  const sortedRows = [...rows].sort((a, b) => {
    if (state.tableSort === "amount") return b.amount - a.amount;
    return (b.dateMs || 0) - (a.dateMs || 0);
  });

  detailsTable.innerHTML = sortedRows.slice(0, 18)
    .map(
      (row) => `
        <tr>
          <td>${escapeHtml(row.transactionId)}</td>
          <td>${escapeHtml(row.accountId)}</td>
          <td>${escapeHtml(row.dateLabel)}</td>
          <td>${escapeHtml(row.transactionType)}</td>
          <td>${escapeHtml(row.category)}</td>
          <td>${escapeHtml(row.location)}</td>
          <td>${formatCurrency(row.amount)}</td>
          <td>${formatCurrency(row.balance)}</td>
          <td>${escapeHtml(row.occupation)}</td>
        </tr>
      `
    )
    .join("");

  if (!rows.length) {
    detailsTable.innerHTML = `<tr><td class="empty-state" colspan="9">No transactions match the selected filters.</td></tr>`;
  }
}

function populateSlicers() {
  categoryFilter.innerHTML = ["All", ...state.meta.categories]
    .map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`)
    .join("");
  locationFilter.innerHTML = ["All", ...state.meta.locations]
    .map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`)
    .join("");
  customerFilter.innerHTML = ["All", ...state.meta.accounts]
    .map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`)
    .join("");
  transactionTypeFilter.innerHTML = ["All", ...state.meta.transactionTypes]
    .map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`)
    .join("");

  dateFromInput.min = state.meta.dateRange.min;
  dateFromInput.max = state.meta.dateRange.max;
  dateToInput.min = state.meta.dateRange.min;
  dateToInput.max = state.meta.dateRange.max;
  state.slicers.dateFrom = state.meta.dateRange.min;
  state.slicers.dateTo = state.meta.dateRange.max;

  const min = Math.floor(state.meta.amountRange.min);
  const max = Math.ceil(state.meta.amountRange.max);
  amountMinInput.min = String(min);
  amountMinInput.max = String(max);
  amountMaxInput.min = String(min);
  amountMaxInput.max = String(max);
  amountMinInput.value = String(min);
  amountMaxInput.value = String(max);
  state.slicers.amountMin = min;
  state.slicers.amountMax = max;
}

function syncControls() {
  categoryFilter.value = state.slicers.category;
  locationFilter.value = state.slicers.location;
  customerFilter.value = state.slicers.customer;
  transactionTypeFilter.value = state.slicers.transactionType;
  dateFromInput.value = state.slicers.dateFrom;
  dateToInput.value = state.slicers.dateTo;
  amountMinInput.value = String(state.slicers.amountMin);
  amountMaxInput.value = String(state.slicers.amountMax);
  amountMinValue.textContent = formatCurrency(state.slicers.amountMin);
  amountMaxValue.textContent = formatCurrency(state.slicers.amountMax);
}

function renderControlCenter() {
  navChips.forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.view === state.currentView);
    chip.setAttribute("aria-pressed", chip.dataset.view === state.currentView ? "true" : "false");
  });

  if (currentViewLabel) {
    currentViewLabel.textContent = state.currentView.charAt(0).toUpperCase() + state.currentView.slice(1);
  }

  dashboardSections.forEach((section) => {
    const views = (section.dataset.section || "").split(" ").filter(Boolean);
    const shouldShow = state.currentView === "overview" || views.includes(state.currentView);
    section.classList.toggle("is-hidden", !shouldShow);
  });
}

function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  window.requestAnimationFrame(() => {
    renderQueued = false;
    renderDashboard();
  });
}

function renderDashboard() {
  applyFilters();
  const rows = state.filteredRows;
  datasetSize.textContent = `${formatNumber(rows.length)} rows`;
  syncControls();
  renderControlCenter();
  renderActiveFilters();
  renderCards(rows);
  renderTimeline(rows);
  renderAreaChart(rows);
  renderGauge(rows);
  renderChannelDonut(rows);
  renderMap(rows);
  renderHeatmap(rows);
  renderTreemap(rows);
  renderFunnel(rows);
  renderWaterfall(rows);
  renderRadar(rows);

  renderListChart(locationChart, topEntries(groupRows(rows, (row) => row.location), 8), {
    color: "var(--sky)",
    activeValue: state.crossFilters.location,
    tooltipLabel: "Transactions",
    onSelect: (label) => {
      state.crossFilters.location = state.crossFilters.location === label ? null : label;
    }
  });

  renderListChart(occupationChart, topEntries(groupRows(rows, (row) => row.occupation), 6), {
    color: "var(--navy)",
    activeValue: state.crossFilters.occupation,
    tooltipLabel: "Transactions",
    onSelect: (label) => {
      state.crossFilters.occupation = state.crossFilters.occupation === label ? null : label;
    }
  });

  renderListChart(
    ageChart,
    ["18-25", "26-35", "36-50", "51+"].map((label) => ({
      label,
      value: rows.filter((row) => ageGroupLabel(row.age) === label).length,
      valueLabel: formatNumber(rows.filter((row) => ageGroupLabel(row.age) === label).length)
    })),
    {
      color: "var(--rose)",
      activeValue: state.crossFilters.ageGroup,
      tooltipLabel: "Transactions",
      onSelect: (label) => {
        state.crossFilters.ageGroup = state.crossFilters.ageGroup === label ? null : label;
      }
    }
  );

  renderListChart(
    typeChart,
    topEntries(groupRows(rows, (row) => row.transactionType, (row) => row.amount), 4, formatCurrency),
    {
      color: "var(--gold)",
      activeValue: state.crossFilters.transactionType,
      tooltipLabel: "Amount",
      onSelect: (label) => {
        state.crossFilters.transactionType = state.crossFilters.transactionType === label ? null : label;
      }
    }
  );

  renderTable(rows);
}

function resetAllFilters() {
  state.slicers = {
    dateFrom: state.meta.dateRange.min,
    dateTo: state.meta.dateRange.max,
    category: "All",
    location: "All",
    customer: "All",
    transactionType: "All",
    amountMin: Math.floor(state.meta.amountRange.min),
    amountMax: Math.ceil(state.meta.amountRange.max)
  };
  state.mapZoom = 1;
  state.tableSort = "date";
  resetCrossFilters();
  renderDashboard();
}

function attachEvents() {
  themeToggle.addEventListener("click", toggleTheme);
  resetFiltersButton.addEventListener("click", resetAllFilters);
  navChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      state.currentView = chip.dataset.view || "overview";
      scheduleRender();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  categoryFilter.addEventListener("change", (event) => {
    state.slicers.category = event.target.value;
    resetCrossFilters();
    scheduleRender();
  });
  locationFilter.addEventListener("change", (event) => {
    state.slicers.location = event.target.value;
    resetCrossFilters();
    scheduleRender();
  });
  customerFilter.addEventListener("change", (event) => {
    state.slicers.customer = event.target.value;
    scheduleRender();
  });
  transactionTypeFilter.addEventListener("change", (event) => {
    state.slicers.transactionType = event.target.value;
    scheduleRender();
  });
  dateFromInput.addEventListener("change", (event) => {
    state.slicers.dateFrom = event.target.value;
    if (state.slicers.dateTo < state.slicers.dateFrom) state.slicers.dateTo = state.slicers.dateFrom;
    resetCrossFilters();
    scheduleRender();
  });
  dateToInput.addEventListener("change", (event) => {
    state.slicers.dateTo = event.target.value;
    if (state.slicers.dateTo < state.slicers.dateFrom) state.slicers.dateFrom = state.slicers.dateTo;
    resetCrossFilters();
    scheduleRender();
  });

  amountMinInput.addEventListener("input", (event) => {
    state.slicers.amountMin = Math.min(Number(event.target.value), state.slicers.amountMax);
    scheduleRender();
  });
  amountMaxInput.addEventListener("input", (event) => {
    state.slicers.amountMax = Math.max(Number(event.target.value), state.slicers.amountMin);
    scheduleRender();
  });

  timelineBack.addEventListener("click", () => {
    state.timelineMode = "month";
    state.crossFilters.dayKey = null;
    scheduleRender();
  });

  zoomInButton.addEventListener("click", () => {
    state.mapZoom = Math.min(2.2, state.mapZoom + 0.2);
    scheduleRender();
  });
  zoomOutButton.addEventListener("click", () => {
    state.mapZoom = Math.max(1, state.mapZoom - 0.2);
    scheduleRender();
  });
  zoomResetButton.addEventListener("click", () => {
    state.mapZoom = 1;
    scheduleRender();
  });

  sortAmountButton.addEventListener("click", () => {
    state.tableSort = "amount";
    scheduleRender();
  });
  sortDateButton.addEventListener("click", () => {
    state.tableSort = "date";
    scheduleRender();
  });
}

async function bootstrap() {
  setTheme(state.theme);
  const payload = await fetchDataset();
  state.rawRows = payload.rows;
  state.meta = payload.meta;
  populateSlicers();
  attachEvents();
  resetAllFilters();
}

bootstrap().catch((error) => {
  console.error(error);
  document.body.innerHTML = `<div class="empty-state">Unable to load the dashboard data. Please check the CSV path and restart the server.</div>`;
});
