const WEATHER_KEY = "itinerary-weather:";
const FX_KEY = "itinerary-fx-rates";

const itinerary = window.ITINERARY;
let rates = { ...itinerary.fx.rates, ...readStoredRates() };

function validRates(input) {
  return Object.fromEntries(
    Object.keys(itinerary.fx.rates)
      .map((currency) => [currency, Number(input?.[currency])])
      .filter(([, rate]) => Number.isFinite(rate) && rate > 0)
  );
}

function readStoredRates() {
  try {
    return validRates(JSON.parse(localStorage.getItem(FX_KEY))?.rates);
  } catch {
    return {};
  }
}

function mapsUrl(query) {
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
}

function formatDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatEuro(amount, currency) {
  const euros = amount / rates[currency];
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: euros < 10 ? 2 : 0,
  }).format(euros);
}

function formatLocal(amount, currency) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency,
    currencyDisplay: "code",
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  }).format(amount);
}

// All legs stay within UTC+7, so local times can be subtracted directly.
function formatDuration(option) {
  const start = Date.parse(`${option.date}T${option.depart}Z`);
  const end = Date.parse(`${option.arriveDate}T${option.arrive}Z`);
  const minutes = (end - start) / 60000;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
}

function renderOption(option, id) {
  const overnight = option.arriveDate !== option.date ? " +1" : "";
  return `<div class="option">
    <button class="option-toggle" type="button" aria-expanded="false" aria-controls="${id}">
      <span class="option-top">
        <span class="option-mode">${option.mode} ${option.service || option.operator}</span>
        <span class="option-price" data-amount="${option.price}" data-currency="${option.currency}">${formatEuro(option.price, option.currency)}</span>
      </span>
      <span class="option-bottom">
        <span>${option.depart}–${option.arrive}${overnight} (${formatDuration(option)})</span>
        <span>${formatDay(option.date)}</span>
      </span>
    </button>
    <div class="option-details" id="${id}" inert>
      <div class="option-details-clip"><div class="option-details-body">
      <dl>
        <dt>Operator</dt><dd>${option.operator}</dd>
        <dt>Departs</dt><dd>${formatDay(option.date)}, ${option.depart}</dd>
        <dt>Arrives</dt><dd>${formatDay(option.arriveDate)}, ${option.arrive}</dd>
        <dt>Local price</dt><dd>${formatLocal(option.price, option.currency)}</dd>
      </dl>
      ${option.note ? `<p class="option-note">${option.note}</p>` : ""}
      <a class="option-link" href="${option.url}" target="_blank" rel="noopener noreferrer">Open ${new URL(option.url).hostname.replace("www.", "")}</a>
      </div></div>
    </div>
  </div>`;
}

function formatDay(iso) {
  return new Date(`${iso}T00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function weatherKind(code) {
  if (code === 0) return "sun";
  if (code <= 3) return "cloud";
  if (code <= 48) return "fog";
  if (code <= 67 || (code >= 80 && code <= 82)) return "rain";
  if (code <= 77 || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "cloud";
}

function weatherLabel(kind) {
  return {
    sun: "Clear",
    cloud: "Cloudy",
    fog: "Fog",
    rain: "Rain",
    snow: "Snow",
    storm: "Thunderstorm",
  }[kind];
}

function weatherIcon(kind) {
  const icons = {
    sun: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="12" fill="#f5b400"/><g stroke="#f5b400" stroke-width="3" stroke-linecap="round"><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13 13l6 6M45 45l6 6M13 51l6-6M45 19l6-6"/></g></svg>',
    cloud: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="28" r="10" fill="#f5b400"/><path d="M22 46h24a10 10 0 0 0 0-20 13 13 0 0 0-25 3A9 9 0 0 0 22 46z" fill="#9aa7b5"/></svg>',
    fog: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 30h28a9 9 0 0 0 0-18 12 12 0 0 0-23 3A8 8 0 0 0 18 30z" fill="#9aa7b5"/><g stroke="#7d8b99" stroke-width="3" stroke-linecap="round"><path d="M14 40h36M18 48h28"/></g></svg>',
    rain: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 34h26a10 10 0 0 0 0-20 13 13 0 0 0-25 3A9 9 0 0 0 20 34z" fill="#7d8b99"/><g stroke="#3b82c4" stroke-width="3" stroke-linecap="round"><path d="M24 42v8M32 40v10M40 42v8"/></g></svg>',
    snow: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 34h26a10 10 0 0 0 0-20 13 13 0 0 0-25 3A9 9 0 0 0 20 34z" fill="#9aa7b5"/><g fill="#6aa6d8"><circle cx="24" cy="46" r="2.5"/><circle cx="32" cy="50" r="2.5"/><circle cx="40" cy="46" r="2.5"/></g></svg>',
    storm: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 32h26a10 10 0 0 0 0-20 13 13 0 0 0-25 3A9 9 0 0 0 20 32z" fill="#5c6b7a"/><path d="M30 34l-6 12h8l-4 12 14-16h-8l6-8z" fill="#f5b400"/></svg>',
  };
  return icons[kind] || icons.cloud;
}

function localTime(timezone) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timezone,
  }).format(new Date());
}

function renderWeather(panel, destination, payload, status) {
  const current = payload.current;
  const kind = weatherKind(current.weather_code);
  const days = payload.daily.time.slice(0, 3).map((date, index) => {
    const dayKind = weatherKind(payload.daily.weather_code[index]);
    return `<div class="forecast-day">${weatherIcon(dayKind)}<div>${formatDate(date)}</div><div>${Math.round(payload.daily.temperature_2m_max[index])}° / ${Math.round(payload.daily.temperature_2m_min[index])}°</div></div>`;
  });
  panel.innerHTML = `
    <div class="weather-now">
      ${weatherIcon(kind)}
      <div>
        <strong>${Math.round(current.temperature_2m)}°C · ${weatherLabel(kind)}</strong>
        <div class="weather-meta">Local time ${localTime(destination.timezone)}</div>
        <div class="weather-meta">Wind ${Math.round(current.wind_speed_10m)} km/h</div>
      </div>
    </div>
    <div class="forecast">${days.join("")}</div>
    <div class="weather-status">${status}</div>
  `;
}

async function fetchWeather(destination) {
  const params = new URLSearchParams({
    latitude: String(destination.lat),
    longitude: String(destination.lon),
    current: "temperature_2m,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: destination.timezone,
    forecast_days: "3",
  });
  const response = await fetch("https://api.open-meteo.com/v1/forecast?" + params.toString());
  if (!response.ok) throw new Error("Weather request failed");
  return response.json();
}

async function toggleWeather(button, destination) {
  const panel = document.getElementById("weather-" + destination.id);
  const open = panel.hasAttribute("hidden");
  document.querySelectorAll(".weather").forEach((node) => node.setAttribute("hidden", ""));
  document.querySelectorAll(".destination-toggle").forEach((node) => node.setAttribute("aria-expanded", "false"));
  if (!open) return;

  panel.removeAttribute("hidden");
  button.setAttribute("aria-expanded", "true");

  const cacheKey = WEATHER_KEY + destination.id;
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    try {
      renderWeather(panel, destination, JSON.parse(cached), "Showing cached weather while refreshing…");
    } catch {
      panel.innerHTML = '<div class="weather-status">Loading weather…</div>';
    }
  } else {
    panel.innerHTML = '<div class="weather-status">Loading weather…</div>';
  }

  try {
    const fresh = await fetchWeather(destination);
    localStorage.setItem(cacheKey, JSON.stringify(fresh));
    renderWeather(panel, destination, fresh, "Updated just now");
  } catch {
    const status = panel.querySelector(".weather-status");
    if (cached && status) {
      status.textContent = "Offline: showing saved weather";
    } else {
      panel.innerHTML = '<div class="weather-status">Weather unavailable right now.</div>';
    }
  }
}

function render() {
  const root = document.getElementById("itinerary");
  root.innerHTML = itinerary.destinations
    .map((destination, index) => {
      const sights = destination.sights
        .map((sight) => `<li><a href="${mapsUrl(sight.query)}" target="_blank" rel="noopener noreferrer">${sight.name}</a></li>`)
        .join("");
      const travel =
        index < itinerary.destinations.length - 1
          ? `<section class="leg" aria-label="Travel to ${itinerary.destinations[index + 1].name}">
              <div class="leg-line" aria-hidden="true"></div>
              <div class="options">
                ${destination.travel
                  .map((option, n) => renderOption(option, `option-${destination.id}-${n}`))
                  .join("")}
              </div>
            </section>`
          : "";
      return `<article class="destination">
        <button class="destination-toggle" type="button" aria-expanded="false" data-id="${destination.id}">
          <h2>${destination.name}</h2>
          <p class="dates">${destination.dates}</p>
        </button>
        ${sights ? `<ul class="sights">${sights}</ul>` : ""}
        <div class="weather" id="weather-${destination.id}" hidden></div>
      </article>${travel}`;
    })
    .join("");

  root.querySelectorAll(".destination-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const destination = itinerary.destinations.find((item) => item.id === button.dataset.id);
      toggleWeather(button, destination);
    });
  });

  root.querySelectorAll(".option-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!open));
      document.getElementById(button.getAttribute("aria-controls")).inert = open;
    });
  });
}

function refreshPrices() {
  document.querySelectorAll(".option-price").forEach((node) => {
    node.textContent = formatEuro(Number(node.dataset.amount), node.dataset.currency);
  });
}

async function refreshRates() {
  try {
    const response = await fetch(itinerary.fx.source);
    if (!response.ok) throw new Error("FX request failed");
    const rows = await response.json();
    const fresh = validRates(Object.fromEntries(rows.map((row) => [row.quote, row.rate])));
    rates = { ...rates, ...fresh };
    localStorage.setItem(FX_KEY, JSON.stringify({ rates, date: rows[0]?.date }));
    refreshPrices();
  } catch {
    // Offline or API failure: keep the stored or build-time rates.
  }
}

render();
refreshRates();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
