const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

const menuToggle = $("menuToggle");
menuToggle?.addEventListener("click", () => document.querySelector(".nav").classList.toggle("open"));

let map;
let markerLayer;

function initMap() {
  if (!window.L) return;
  map = L.map("map", { scrollWheelZoom: false }).setView([18, 8], 2);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    maxZoom: 18
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
  setTimeout(() => map.invalidateSize(), 150);
}

function setConnection(ok, message) {
  $("connectionStatus").textContent = message;
  $("connectionDot").style.background = ok ? "#12ad91" : "#d99b3c";
}

function showCount(id, value) {
  $(id).textContent = Number.isFinite(value) ? value.toLocaleString() : "—";
}

function renderCountries(countries) {
  const list = $("countryList");
  list.innerHTML = "";
  if (!countries.length) {
    list.innerHTML = '<div class="empty-state">No country records yet. Add country records in Supabase to populate this list.</div>';
    return;
  }
  countries.forEach(country => {
    const row = document.createElement("div");
    row.className = "country-item";
    const name = document.createElement("span");
    name.textContent = country.name;
    const code = document.createElement("span");
    code.textContent = country.iso2 || "";
    row.append(name, code);
    list.appendChild(row);
  });
}

function addMarkers(sources) {
  if (!markerLayer) return;
  markerLayer.clearLayers();
  sources.forEach(source => {
    if (typeof source.latitude !== "number" || typeof source.longitude !== "number") return;
    const marker = L.circleMarker([source.latitude, source.longitude], {
      radius: 7, color: "#ffffff", weight: 2, fillColor: "#0aa99a", fillOpacity: .95
    });
    const popup = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = source.name || "Water source";
    popup.appendChild(title);
    if (source.source_type) {
      const type = document.createElement("div");
      type.textContent = source.source_type;
      popup.appendChild(type);
    }
    marker.bindPopup(popup);
    marker.addTo(markerLayer);
  });
}

async function loadDashboard() {
  const cfg = window.FWQ_CONFIG || {};
  const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.startsWith("YOUR_") && !cfg.SUPABASE_ANON_KEY.startsWith("YOUR_");

  if (!configured || !window.supabase) {
    setConnection(false, "Setup required");
    $("countryList").innerHTML = '<div class="empty-state">Connect your Supabase project in <b>config.js</b>. Once configured, country records and map locations will load here.</div>';
    return;
  }

  try {
    const client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);

    const [countriesCount, sourcesCount, resultsCount, countriesData, sourcesData] = await Promise.all([
      client.from("countries").select("*", { count: "exact", head: true }),
      client.from("water_sources").select("*", { count: "exact", head: true }),
      client.from("water_quality_results").select("*", { count: "exact", head: true }).eq("verification_status", "verified"),
      client.from("countries").select("name,iso2").order("name").limit(250),
      client.from("water_sources").select("name,source_type,latitude,longitude").limit(1000)
    ]);

    const errors = [countriesCount, sourcesCount, resultsCount, countriesData, sourcesData].filter(r => r.error);
    if (errors.length) throw errors[0].error;

    showCount("countryCount", countriesCount.count ?? 0);
    showCount("sourceCount", sourcesCount.count ?? 0);
    showCount("resultCount", resultsCount.count ?? 0);
    renderCountries(countriesData.data || []);
    addMarkers(sourcesData.data || []);
    setConnection(true, "Connected");
  } catch (error) {
    console.error("Supabase loading error:", error);
    setConnection(false, "Connection issue");
    $("countryList").innerHTML = '<div class="empty-state">We could not load the database. Check the project URL, public key, table names and Row Level Security policies. See the browser console for technical details.</div>';
  }
}

$("countrySearch").addEventListener("input", async (event) => {
  const term = event.target.value.trim().toLowerCase();
  const cfg = window.FWQ_CONFIG || {};
  if (!window.supabase || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY ||
      cfg.SUPABASE_URL.startsWith("YOUR_") || cfg.SUPABASE_ANON_KEY.startsWith("YOUR_")) return;
  try {
    const client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    let query = client.from("countries").select("name,iso2").order("name").limit(250);
    if (term) query = query.ilike("name", `%${term}%`);
    const { data, error } = await query;
    if (error) throw error;
    renderCountries(data || []);
  } catch (error) {
    console.error(error);
  }
});

initMap();
loadDashboard();
