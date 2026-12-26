const NASA_API_KEY = "DEMO_KEY";
const LAUNCH_PLACEHOLDER = "./assets/images/launch-placeholder.png";
const APOD_PLACEHOLDER = "./assets/images/placeholder.webp";

const PLANET_META = [
  {
    id: "mercury",
    apiName: "Mercury",
    color: "#eab308",
    au: "0.39 AU",
    img: "./assets/images/mercury.png",
    discoveredBy: "Known since antiquity",
    discoveryDate: "Ancient times",
    bodyType: "Planet",
    description:
      "Mercury is the smallest and innermost planet in the Solar System, orbiting the Sun faster than any other planet.",
  },
  {
    id: "venus",
    apiName: "Venus",
    color: "#f97316",
    au: "0.72 AU",
    img: "./assets/images/venus.png",
    discoveredBy: "Known since antiquity",
    discoveryDate: "Ancient times",
    bodyType: "Planet",
    description:
      "Venus is the second planet from the Sun and has a thick, toxic carbon dioxide atmosphere that traps heat in a runaway greenhouse effect.",
  },
  {
    id: "earth",
    apiName: "Earth",
    color: "#3b82f6",
    au: "1.00 AU",
    img: "./assets/images/earth.png",
    discoveredBy: "—",
    discoveryDate: "Ancient times",
    bodyType: "Planet",
    description:
      "Earth is the third planet from the Sun and the only astronomical object known to harbor life, covered mostly by liquid water.",
  },
  {
    id: "mars",
    apiName: "Mars",
    color: "#ef4444",
    au: "1.52 AU",
    img: "./assets/images/mars.png",
    discoveredBy: "Known since antiquity",
    discoveryDate: "Ancient times",
    bodyType: "Planet",
    description:
      'Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System. Named after the Roman god of war, it is often referred to as the "Red Planet" due to its reddish appearance.',
  },
  {
    id: "jupiter",
    apiName: "Jupiter",
    color: "#d97706",
    au: "5.20 AU",
    img: "./assets/images/jupiter.png",
    discoveredBy: "Galileo Galilei",
    discoveryDate: "1610",
    bodyType: "Gas Giant",
    description:
      "Jupiter is the largest planet in the Solar System, a massive gas giant famous for its Great Red Spot and dozens of moons.",
  },
  {
    id: "saturn",
    apiName: "Saturn",
    color: "#eab308",
    au: "9.54 AU",
    img: "./assets/images/saturn.png",
    discoveredBy: "Known since antiquity",
    discoveryDate: "Ancient times",
    bodyType: "Gas Giant",
    description:
      "Saturn is adorned with a dazzling, complex system of icy rings and is the sixth planet from the Sun.",
  },
  {
    id: "uranus",
    apiName: "Uranus",
    color: "#22d3ee",
    au: "19.19 AU",
    img: "./assets/images/uranus.png",
    discoveredBy: "William Herschel",
    discoveryDate: "March 13, 1781",
    bodyType: "Ice Giant",
    description:
      "Uranus is an ice giant with a unique sideways axial tilt that makes it appear to roll along its orbit.",
  },
  {
    id: "neptune",
    apiName: "Neptune",
    color: "#6366f1",
    au: "30.07 AU",
    img: "./assets/images/neptune.png",
    discoveredBy: "Urbain Le Verrier & Johann Galle",
    discoveryDate: "September 23, 1846",
    bodyType: "Ice Giant",
    description:
      "Neptune is the farthest known major planet from the Sun, whipped by supersonic winds and deep blue methane clouds.",
  },
];

const planetsDataMap = new Map();
const FAVORITES_KEY = "cosmos_favorite_planets";

function getFavorites() {
  try {
    return new Set(JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function saveFavorites(set) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...set]));
  } catch {}
}

function getTodayUTC() {
  return new Date().toISOString().split("T")[0];
}

function attachSmartImageFallback(imgEl, basePathWithoutExt) {
  const candidates = [
    `${basePathWithoutExt}.png`,
    `${basePathWithoutExt}.webp`,
    `${basePathWithoutExt}.jpg`,
    `${basePathWithoutExt}.jpeg`,
  ];
  let idx = 0;

  imgEl.addEventListener("error", () => {
    idx += 1;
    if (idx < candidates.length) {
      imgEl.src = candidates[idx];
    } else {
      imgEl.style.opacity = "0.25";
    }
  });
}

function initNavigation() {
  const sections = document.querySelectorAll(".app-section");
  const navLinks = document.querySelectorAll(".nav-link");
  const sidebar = document.getElementById("sidebar");
  const toggleBtn = document.getElementById("sidebar-toggle");

  function showSection(sectionId) {
    sections.forEach((sec) => {
      sec.classList.toggle("hidden", sec.dataset.section !== sectionId);
    });

    navLinks.forEach((link) => {
      const isActive = link.dataset.section === sectionId;
      link.classList.toggle("bg-blue-500/10", isActive);
      link.classList.toggle("text-blue-400", isActive);
      link.classList.toggle("text-slate-300", !isActive);
    });

    sidebar?.classList.remove("open");
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      showSection(link.dataset.section);
    });
  });

  toggleBtn?.addEventListener("click", () => {
    sidebar?.classList.toggle("open");
  });
}

async function loadAPOD(dateStr = "") {
  const loadingEl = document.getElementById("apod-loading");
  const imgEl = document.getElementById("apod-image");
  const videoEl = document.getElementById("apod-video");
  const errorEl = document.getElementById("apod-error");

  loadingEl?.classList.remove("hidden");
  imgEl?.classList.add("hidden");
  videoEl?.classList.add("hidden");
  errorEl?.classList.add("hidden");

  try {
    const url = new URL("https://api.nasa.gov/planetary/apod");
    url.searchParams.set("api_key", NASA_API_KEY);
    if (dateStr) url.searchParams.set("date", dateStr);

    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    document.getElementById("apod-date").textContent = `Astronomy Picture of the Day - ${data.date}`;
    document.getElementById("apod-title").textContent = data.title || "Untitled";
    document.getElementById("apod-date-detail").innerHTML = `<i class="far fa-calendar mr-2"></i>${data.date}`;
    document.getElementById("apod-explanation").textContent = data.explanation || "";
    document.getElementById("apod-copyright").textContent = data.copyright ? `© ${data.copyright}` : "© NASA";
    document.getElementById("apod-date-info").textContent = data.date;
    document.getElementById("apod-media-type").textContent = data.media_type === "video" ? "Video" : "Image";

    if (data.media_type === "video" && videoEl) {
      videoEl.src = data.url;
      videoEl.classList.remove("hidden");
    } else if (imgEl) {
      imgEl.onerror = () => {
        imgEl.onerror = null;
        imgEl.src = APOD_PLACEHOLDER;
      };
      imgEl.src = data.hdurl || data.url || APOD_PLACEHOLDER;
      imgEl.classList.remove("hidden");
    }
  } catch (err) {
    const errorMsg = document.getElementById("apod-error-msg");
    if (errorMsg) errorMsg.textContent = `Error: ${err.message}`;
    document.getElementById("apod-date-info").textContent = "Failed";
    document.getElementById("apod-media-type").textContent = "Unknown";
    errorEl?.classList.remove("hidden");
  } finally {
    loadingEl?.classList.add("hidden");
  }
}

function initAPODControls() {
  const dateInput = document.getElementById("apod-date-input");
  const loadBtn = document.getElementById("load-date-btn");
  const todayBtn = document.getElementById("today-apod-btn");

  const today = getTodayUTC();
  if (dateInput) {
    dateInput.max = today;
    dateInput.value = today;
  }

  loadBtn?.addEventListener("click", () => {
    loadAPOD(dateInput?.value || today);
  });

  todayBtn?.addEventListener("click", () => {
    const now = getTodayUTC();
    if (dateInput) dateInput.value = now;
    loadAPOD(now);
  });
}

async function loadLaunches() {
  const featuredEl = document.getElementById("featured-launch");
  const gridEl = document.getElementById("launches-grid");
  const countEl = document.getElementById("launches-count");
  const countMobileEl = document.getElementById("launches-count-mobile");

  if (gridEl) {
    gridEl.innerHTML = `<p class="text-slate-400 col-span-full">Loading launches...</p>`;
  }

  try {
    const res = await fetch("https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=9");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = data.results || [];

    if (countEl) countEl.textContent = `${list.length} Launches`;
    if (countMobileEl) countMobileEl.textContent = `${list.length}`;

    if (!list.length) {
      if (gridEl) gridEl.innerHTML = `<p class="text-slate-400 col-span-full">No upcoming launches found.</p>`;
      return;
    }

    const first = list[0];
    const firstImg = first.image || LAUNCH_PLACEHOLDER;
    const daysLeft = Math.max(0, Math.ceil((new Date(first.net) - Date.now()) / 86400000));

    if (featuredEl) {
      featuredEl.innerHTML = `
        <div class="bg-slate-800/40 border border-slate-700 rounded-3xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div class="flex items-center gap-2 mb-3">
              <span class="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-semibold">Featured Launch</span>
              <span class="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-semibold">${first.status?.abbrev || "TBD"}</span>
            </div>
            <h3 class="text-2xl lg:text-3xl font-bold mb-2">${first.name}</h3>
            <p class="text-slate-400 text-sm mb-4">${first.launch_service_provider?.name || "Unknown"} • ${first.pad?.location?.name || "TBD"}</p>
            <div class="inline-flex items-center gap-3 px-4 py-2.5 bg-blue-500/15 rounded-xl mb-4">
              <i class="fas fa-clock text-blue-400 text-xl"></i>
              <div>
                <p class="text-xl font-bold text-blue-400">${daysLeft}</p>
                <p class="text-xs text-slate-400">Days Until Launch</p>
              </div>
            </div>
            <p class="text-slate-300 text-sm leading-relaxed">${first.mission?.description || "No mission description available."}</p>
          </div>
          <div class="rounded-2xl overflow-hidden bg-slate-900 min-h-[260px] flex items-center justify-center">
            <img
              src="${firstImg}"
              alt="${first.name}"
              class="w-full h-full object-cover"
              onerror="this.onerror=null;this.src='${LAUNCH_PLACEHOLDER}'"
            />
          </div>
        </div>
      `;
    }

    if (gridEl) {
      gridEl.innerHTML = list
        .slice(1)
        .map((item) => {
          const imgSrc = item.image || LAUNCH_PLACEHOLDER;
          return `
            <article class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden flex flex-col">
              <div class="h-44 bg-slate-900 relative flex items-center justify-center">
                <img
                  src="${imgSrc}"
                  alt="${item.name}"
                  class="w-full h-full object-cover"
                  loading="lazy"
                  onerror="this.onerror=null;this.src='${LAUNCH_PLACEHOLDER}'"
                />
                <span class="absolute top-3 right-3 px-3 py-1 bg-slate-900/80 border border-slate-700 rounded-full text-xs font-semibold">
                  ${item.status?.abbrev || "TBD"}
                </span>
              </div>
              <div class="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h4 class="font-bold text-base mb-1 line-clamp-2">${item.name}</h4>
                  <p class="text-xs text-slate-400 mb-3">${item.launch_service_provider?.name || "Unknown"}</p>
                </div>
                <div class="text-xs text-slate-300 space-y-1 border-t border-slate-700 pt-3">
                  <p><i class="far fa-calendar mr-1.5 text-slate-500"></i>${new Date(item.net).toUTCString()}</p>
                  <p class="truncate"><i class="fas fa-map-marker-alt mr-1.5 text-slate-500"></i>${item.pad?.name || "TBD"}</p>
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    }
  } catch (err) {
    if (countEl) countEl.textContent = "Error";
    if (gridEl) {
      gridEl.innerHTML = `<p class="text-red-400 col-span-full">Failed to load launches: ${err.message}</p>`;
    }
  }
}

function formatVolume(body) {
  if (body?.vol?.volValue && body?.vol?.volExponent != null) {
    return `${body.vol.volValue} × 10^${body.vol.volExponent} km³`;
  }
  return "N/A";
}

function renderPlanetDetails(meta) {
  const body = planetsDataMap.get(meta.apiName.toLowerCase());
  const detailsEl = document.getElementById("planet-details");
  if (!detailsEl) return;

  const favorites = getFavorites();
  const isFav = favorites.has(meta.id);

  const moonsCount = Array.isArray(body?.moons) ? body.moons.length : 0;
  const gravity = body?.gravity != null ? `${body.gravity} m/s²` : "N/A";
  const mass =
    body?.mass?.massValue != null && body?.mass?.massExponent != null
      ? `${body.mass.massValue} × 10^${body.mass.massExponent} kg`
      : "N/A";
  const radius = body?.meanRadius != null ? `${Number(body.meanRadius).toLocaleString()} km` : "N/A";
  const temp = body?.avgTemp != null ? `${(body.avgTemp - 273.15).toFixed(1)} °C` : "N/A";
  const volume = formatVolume(body);
  const discoveredBy = body?.discoveredBy || meta.discoveredBy;
  const discoveryDate = body?.discoveryDate || meta.discoveryDate;

  detailsEl.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div class="lg:col-span-4 flex items-center justify-center bg-slate-900/60 border border-slate-700/70 rounded-2xl p-6 min-h-[240px]">
        <img
          id="planet-detail-img"
          src="${meta.img}"
          alt="${meta.apiName}"
          class="w-44 h-44 object-contain drop-shadow-2xl transition-transform duration-300"
        />
      </div>

      <div class="lg:col-span-5 space-y-3">
        <div class="flex items-start justify-between gap-3">
          <div>
            <span class="text-xs px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 inline-block mb-2">
              Distance: ${meta.au}
            </span>
            <h3 class="text-3xl font-space font-bold" style="color:${meta.color}">${meta.apiName}</h3>
          </div>
          <button
            type="button"
            id="fav-planet-btn"
            aria-label="Favorite planet"
            class="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 hover:border-pink-400/60 flex items-center justify-center cursor-pointer transition-colors"
          >
            <i class="${isFav ? "fas text-pink-400" : "far text-slate-300"} fa-heart"></i>
          </button>
        </div>
        <p class="text-slate-300 text-sm leading-relaxed">${meta.description}</p>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
          <div class="bg-slate-900/60 p-3 rounded-xl">
            <p class="text-slate-400 mb-0.5">Gravity</p>
            <p class="font-semibold text-sm">${gravity}</p>
          </div>
          <div class="bg-slate-900/60 p-3 rounded-xl">
            <p class="text-slate-400 mb-0.5">Moons</p>
            <p class="font-semibold text-sm">${moonsCount}</p>
          </div>
          <div class="bg-slate-900/60 p-3 rounded-xl">
            <p class="text-slate-400 mb-0.5">Mean Radius</p>
            <p class="font-semibold text-sm">${radius}</p>
          </div>
          <div class="bg-slate-900/60 p-3 rounded-xl">
            <p class="text-slate-400 mb-0.5">Avg Temp</p>
            <p class="font-semibold text-sm">${temp}</p>
          </div>
        </div>
      </div>

      <div class="lg:col-span-3 bg-slate-900/60 border border-slate-700/70 rounded-2xl p-5 space-y-3 text-sm">
        <h4 class="font-semibold flex items-center gap-2 text-purple-300">
          <i class="fas fa-compass text-xs"></i>
          Discovery Info
        </h4>
        <div class="flex justify-between gap-2 border-b border-slate-800 pb-2">
          <span class="text-slate-400">Discovered By</span>
          <span class="font-medium text-right">${discoveredBy}</span>
        </div>
        <div class="flex justify-between gap-2 border-b border-slate-800 pb-2">
          <span class="text-slate-400">Discovery Date</span>
          <span class="font-medium text-right">${discoveryDate}</span>
        </div>
        <div class="flex justify-between gap-2 border-b border-slate-800 pb-2">
          <span class="text-slate-400">Body Type</span>
          <span class="font-medium text-right">${meta.bodyType}</span>
        </div>
        <div class="flex justify-between gap-2 border-b border-slate-800 pb-2">
          <span class="text-slate-400">Volume</span>
          <span class="font-medium text-right">${volume}</span>
        </div>
        <div class="flex justify-between gap-2">
          <span class="text-slate-400">Mass</span>
          <span class="font-medium text-right">${mass}</span>
        </div>
      </div>
    </div>
  `;

  const detailImg = document.getElementById("planet-detail-img");
  if (detailImg) {
    attachSmartImageFallback(detailImg, `./assets/images/${meta.id}`);
  }

  document.getElementById("fav-planet-btn")?.addEventListener("click", () => {
    const updated = getFavorites();
    if (updated.has(meta.id)) updated.delete(meta.id);
    else updated.add(meta.id);
    saveFavorites(updated);
    renderPlanetDetails(meta);
  });
}

async function loadPlanets() {
  const gridEl = document.getElementById("planets-grid");
  if (!gridEl) return;

  gridEl.innerHTML = PLANET_META.map(
    (p) => `
      <button
        type="button"
        data-planet-id="${p.id}"
        style="--planet-color:${p.color}"
        class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 text-center hover:scale-105 transition-all cursor-pointer"
      >
        <div class="h-16 flex items-center justify-center mb-2">
          <img
            src="${p.img}"
            alt="${p.apiName}"
            class="w-14 h-14 object-contain"
          />
        </div>
        <h4 class="font-semibold text-sm">${p.apiName}</h4>
        <p class="text-xs text-slate-400">${p.au}</p>
      </button>
    `
  ).join("");

  gridEl.querySelectorAll(".planet-card").forEach((card, idx) => {
    const img = card.querySelector("img");
    if (img) attachSmartImageFallback(img, `./assets/images/${PLANET_META[idx].id}`);

    card.addEventListener("click", () => {
      gridEl.querySelectorAll(".planet-card").forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      renderPlanetDetails(PLANET_META[idx]);
    });
  });

  try {
    const res = await fetch("https://api.le-systeme-solaire.net/rest/bodies/?filter[]=isPlanet,eq,true");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    (data.bodies || []).forEach((b) => {
      planetsDataMap.set((b.englishName || "").toLowerCase(), b);
    });
  } catch (err) {
    console.warn("Planets API fallback:", err.message);
  }

  const marsIndex = PLANET_META.findIndex((p) => p.id === "mars");
  const initialIndex = marsIndex >= 0 ? marsIndex : 0;
  gridEl.querySelectorAll(".planet-card")[initialIndex]?.classList.add("active");
  renderPlanetDetails(PLANET_META[initialIndex]);
}

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initAPODControls();
  loadAPOD(getTodayUTC());
  loadLaunches();
  loadPlanets();
});