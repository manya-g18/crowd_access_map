const API = "http://localhost:3001";
const mapCenter = [12.9260, 77.5048];

const map = L.map("map").setView(mapCenter, 14);
const lightTiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 });
const darkTiles = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png", { maxZoom: 19 });
lightTiles.addTo(map);
let darkMode = false;

let allPlaces = [];
let placeMarkers = new Map();
let currentPlace = null;
let userLocation = null;
let routingControl = null;
let movingMarker = null;
let animTimer = null;
let autoFollow = true;


const iconByCategory = {
  Hospital: L.icon({ iconUrl: "https://img.icons8.com/fluency/48/000000/hospital-2.png", iconSize: [30, 30] }),
  Park: L.icon({ iconUrl: "https://img.icons8.com/fluency/48/000000/park.png", iconSize: [30, 30] }),
  Restaurant: L.icon({ iconUrl: "https://img.icons8.com/fluency/48/000000/restaurant.png", iconSize: [30, 30] }),
  School: L.icon({ iconUrl: "https://img.icons8.com/fluency/48/000000/school.png", iconSize: [30, 30] }),
  Market: L.icon({ iconUrl: "https://img.icons8.com/fluency/48/000000/shop.png", iconSize: [30, 30] }),
  default: L.icon({ iconUrl: "https://img.icons8.com/fluency/48/000000/marker.png", iconSize: [26, 34] })
};

const carIcon = L.icon({ iconUrl: "https://img.icons8.com/color/48/car.png", iconSize: [36, 36], iconAnchor: [18, 18] });

function crowdColor(level) {
  if (!level) return "#2b7bff";
  const s = level.toLowerCase();
  if (s === "low") return "green";
  if (s === "medium") return "orange";
  return "red";
}

async function loadPlaces() {
  try {
    const res = await fetch(API + "/places");
    const data = await res.json();
    allPlaces = data;
    renderPlacesList(allPlaces);
    addMarkers(allPlaces);
  } catch (e) {
    console.error(e);
  }
}

function addMarkers(list) {
  placeMarkers.forEach(m => map.removeLayer(m));
  placeMarkers.clear();
  list.forEach(p => {
    const icon = iconByCategory[p.category] || iconByCategory["default"];
    const marker = L.marker([p.lat, p.lng], { icon }).addTo(map);
    marker.bindPopup(popupHtml(p));
    marker.on("click", () => {
      showPlaceDetails(p);
      marker.openPopup();
    });
    placeMarkers.set(p.id, marker);
  });
}

function popupHtml(p) {
  return `<div style="min-width:200px">
      <b>${p.name}</b><br/>
      <small>${p.category}</small><br/>
      <small>${p.address}</small><br/>
      <strong>Rating:</strong> ${Number(p.avg_rating).toFixed(1)} ⭐
      <div style="margin-top:6px">
        <button onclick="startNavFromPopup(${p.id})" style="background:${getAccent()};color:#fff;border:none;padding:6px;border-radius:6px;cursor:pointer">Directions</button>
      </div>
    </div>`;
}

let selectedRating = 0;
function showPlaceDetails(p){
  currentPlace = p;

  document.getElementById("place-details").hidden = false;
  document.getElementById("place-name").innerText = p.name;
  document.getElementById("place-category").innerText = p.category;
  document.getElementById("place-hours").innerText = p.opening_hours || "";
  document.getElementById("place-address").innerText = p.address;
  document.getElementById("navigation-box").innerHTML = `
    <button id="startNavBtn"
        style="
          width: 100%;
          padding: 12px;
          background: #1a73e8;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
          margin-top: 15px;
        ">
        🚗 Start Navigation
    </button>
`;
document.getElementById("startNavBtn").onclick = () => {
    startNavigationTo(p.lat, p.lng);
};


  // ⭐ RENDER STATIC AVG RATING
  document.getElementById("place-rating-stars").innerHTML =
    "★".repeat(Math.round(p.avg_rating)) + "☆".repeat(5 - Math.round(p.avg_rating));

  document.getElementById("place-rating-value").innerText =
    `(${Number(p.avg_rating).toFixed(1)})`;

  // ⭐ CROWD UPDATE
  document.getElementById("place-crowd").innerHTML =
    p.crowd_level ?
    `<span style="color:${crowdColor(p.crowd_level)}">● ${p.crowd_level.toUpperCase()}</span>`
    : "● No data";

  // LOAD REVIEWS + CROWD
  loadReviews(p.id);
  loadCrowdPrediction(p.id);

  // ⭐⭐⭐ ADD STAR SELECTOR HANDLER HERE
  

  document.querySelectorAll("#rating-stars span").forEach(star => {
    star.addEventListener("mouseover", function () {
      let val = this.getAttribute("data-value");
      document.querySelectorAll("#rating-stars span").forEach(s => {
        s.classList.toggle("hovered", s.getAttribute("data-value") <= val);
      });
    });

    star.addEventListener("mouseout", function () {
      document.querySelectorAll("#rating-stars span").forEach(s => s.classList.remove("hovered"));
    });

    star.addEventListener("click", function () {
      selectedRating = this.getAttribute("data-value");
      document.querySelectorAll("#rating-stars span").forEach(s => {
        s.classList.toggle("selected", s.getAttribute("data-value") <= selectedRating);
      });
    });
  });
}



function submitCrowd(level) {
  if (!currentPlace) return;

  fetch(`${API}/crowd/${currentPlace.id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ level })
  });

  alert("Crowd updated");
}

async function loadCrowdPrediction(id){
  const res = await fetch(`${API}/predict/${id}`);
  const data = await res.json();
  document.getElementById("crowd-prediction").innerHTML =
    `<small>Expected crowd: 
       <span style="color:${crowdColor(data.prediction)}">
         ${data.prediction.toUpperCase()}
       </span> at ${data.hour}:00
     </small>`;
}


function renderPlacesList(list) {
  const box = document.getElementById("places-list");
  box.innerHTML = "";
  list.forEach(p => {
    const div = document.createElement("div");
    div.className = "place";
    div.innerHTML = `<div><b>${p.name}</b><div class="meta">${p.category} • ${p.address}</div></div>
                     <div style="text-align:right"><span style="color:${crowdColor(p.crowd_level)}">●</span></div>`;
    div.onclick = () => {
    map.setView([p.lat, p.lng], 17);
    showPlaceDetails(p);
};

    box.appendChild(div);
  });
}

document.getElementById("search").addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase();
  const filtered = allPlaces.filter(p => (p.name + " " + p.category + " " + p.address).toLowerCase().includes(q));
  renderPlacesList(filtered);
  addMarkers(filtered);
});

window.filterCategory = function (cat) {
  if (cat === "All") { renderPlacesList(allPlaces); addMarkers(allPlaces); return; }
  const f = allPlaces.filter(p => p.category === cat);
  renderPlacesList(f); addMarkers(f);
};


document.getElementById("submitRatingBtn").addEventListener("click", async () => {
  if (!currentPlace) { alert("Select place"); return; }
  if (selectedRating <= 0) { alert("Choose stars"); return; }
  try {
    await fetch(`${API}/ratings/${currentPlace.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating: selectedRating, review: document.getElementById("reviewText").value || "" })
    });
    alert("Thanks! Rating submitted");
    loadPlaces();
  } catch (e) { console.error(e); alert("Failed"); }
});

async function loadReviews(placeId) {
  try {
    const res = await fetch(`${API}/ratings/${placeId}`);
    if (!res.ok) { document.getElementById("reviews").innerHTML = "<i>No reviews endpoint</i>"; return; }
    const data = await res.json();
    const box = document.getElementById("reviews"); box.innerHTML = "";
    data.forEach(r => {
      const el = document.createElement("div"); el.className = "review";
      el.innerHTML = `<b>${r.reviewer || "User"}</b> <small>${new Date(r.created_at).toLocaleString()}</small><div>${"★".repeat(r.rating)}</div><div>${r.review || ""}</div>`;
      box.appendChild(el);
    });
  } catch (e) {
    document.getElementById("reviews").innerHTML = "<i>Reviews not available</i>";
  }
}

document.getElementById("submitReview").addEventListener("click", async () => {
  if (!currentPlace) return alert("Select place");
  const reviewer = document.getElementById("reviewName").value || "Anonymous";
  const review = document.getElementById("reviewText").value || "";
  try {
    await fetch(`${API}/ratings/${currentPlace.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating: selectedRating || 5, review, reviewer })
    });
    alert("Review posted"); loadReviews(currentPlace.id); loadPlaces();
  } catch (e) { console.error(e); alert("Failed to submit"); }
});

function clearRoute() {
  if (routingControl) { map.removeControl(routingControl); routingControl = null; }
  if (movingMarker) { map.removeLayer(movingMarker); movingMarker = null; }
  if (animTimer) { clearInterval(animTimer); animTimer = null; }
}

async function startNavigationTo(destLat, destLng) {
  if (!userLocation) { alert("Waiting for your location..."); return; }
  clearRoute();
  const travelMode = document.getElementById("travelMode").value;
  routingControl = L.Routing.control({
    waypoints: [L.latLng(userLocation.lat, userLocation.lng), L.latLng(destLat, destLng)],
    router: L.Routing.osrmv1({ serviceUrl: 'https://router.project-osrm.org/route/v1' }),
    lineOptions: { styles: [{ color: getAccent(), weight: 6 }] },
    show: false,
    addWaypoints: false,
    draggableWaypoints: false,
    routeWhileDragging: false,
  }).addTo(map);

  routingControl.on('routesfound', function (e) {
    const route = e.routes[0];
    map.fitBounds(L.latLngBounds(route.coordinates), { padding: [60, 60] });
    const km = (route.summary.totalDistance / 1000).toFixed(2);
    const minutes = Math.round(route.summary.totalTime / 60);
    document.getElementById("direction-info")?.remove?.();
    const di = document.getElementById("direction-info") || (() => { const el = document.createElement('div'); el.id = "direction-info"; el.className = "card"; document.getElementById('place-details').appendChild(el); return el; })();
    di.hidden = false;
    di.innerHTML = `<strong>Distance:</strong> ${km} km • <strong>ETA:</strong> ${minutes} min`;
    // === ADD STOP NAVIGATION BUTTON ===
document.getElementById("stop-nav-box").innerHTML = `
    <button id="stopNavBtn"
        style="
          width: 100%;
          padding: 12px;
          margin-top: 10px;
          background: #d9534f;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
        ">
        ⛔ Stop Navigation
    </button>
`;

document.getElementById("stopNavBtn").onclick = () => {
    clearRoute(); 
    document.getElementById("stop-nav-box").innerHTML = ""; 
};

    const turnsList = document.getElementById("turns");
    if (turnsList) turnsList.innerHTML = "";
    if (route.instructions && route.instructions.length) {
      route.instructions.forEach(inst => {
        const li = document.createElement('li'); li.innerHTML = inst.text || JSON.stringify(inst);
        if (turnsList) turnsList.appendChild(li);
      });
    } else {
      const steps = approximateSteps(route.coordinates);
      if (turnsList) {
        turnsList.innerHTML = "";
        steps.forEach(s => { const li = document.createElement('li'); li.innerText = s; turnsList.appendChild(li); });
      }
    }
    animateAlong(route.coordinates, route.instructions || []);
  });
}

function approximateSteps(coords) {
  const out = [];
  for (let i = 0; i < coords.length; i += Math.max(1, Math.floor(coords.length / 6))) {
    out.push(`Head to ${coords[i].lat.toFixed(4)}, ${coords[i].lng.toFixed(4)}`);
  }
  return out;
}

function speak(text) {
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1;
  utter.pitch = 1;
  speechSynthesis.speak(utter);
}

function animateAlong(coords, instructions = []) {
  let index = 0;
  let instructionIndex = 0;
  if (movingMarker) map.removeLayer(movingMarker);
  movingMarker = L.marker([coords[0].lat, coords[0].lng], { icon: carIcon }).addTo(map);
  animTimer = setInterval(() => {
    index++;
    if (index >= coords.length) {
      clearInterval(animTimer);
      speak("You have reached your destination.");
      return;
    }
    const c = coords[index];
    movingMarker.setLatLng([c.lat, c.lng]);
    map.panTo([c.lat, c.lng], { animate: true, duration: 0.3 });
    if (instructions.length && index % 25 === 0 && instructionIndex < instructions.length) {
      speak(instructions[instructionIndex].text || "Continue straight.");
      instructionIndex++;
    }
  }, 220);
}

function getAccent() { return '#1a73e8' }

window.startNavFromPopup = function (placeId) {
  const p = allPlaces.find(x => x.id === placeId);
  if (!p) return;
  showPlaceDetails(p);
  startNavigationTo(p.lat, p.lng);
}

window.startNavigation = function () {
  if (!currentPlace) return alert("Select a place");
  startNavigationTo(currentPlace.lat, currentPlace.lng);
}

map.locate({ setView: false, enableHighAccuracy: true });
let userMarker = null;

map.on("locationfound", (e) => {
  userLocation = e.latlng;

  // Create marker only once
  if (!userMarker) {
    userMarker = L.marker(userLocation, { title: "You are here" }).addTo(map);
  } else {
    userMarker.setLatLng(userLocation);
  }

  // Blue accuracy circle
  L.circle(userLocation, {
    radius: e.accuracy,
    color: "#005eff",
    weight: 1,
    opacity: 0.7,
    fillOpacity: 0.1,
  }).addTo(map);

  // AUTO FOLLOW MODE
  if (autoFollow) {
    map.setView(userLocation, 17, { animate: true });
  }
});


const socket = io(API);

socket.on('connect', () => console.log('socket connected'));
socket.on('crowdUpdate', (d) => {
  const id = d.placeId || d.place_id || d.place;
  const marker = placeMarkers.get(id);
  
  if (marker) {
  marker.setIcon(
    L.divIcon({
      className: "dot",
      html: `<div style="background:${crowdColor(d.level)};width:14px;height:14px;border-radius:50%"></div>`
    })
  );
}
  const p = allPlaces.find(x => x.id == id);
  if (p) p.crowd_level = d.level;
  renderPlacesList(allPlaces);
});

function getAccentHex(level) {
  if (!level) return '#2b7bff';
  const s = level.toLowerCase();
  if (s === 'low') return 'green';
  if (s === 'medium') return 'orange';
  return 'red';
}

function crowdColor(level){
  if(level === "low") return "green";
  if(level === "medium") return "orange";
  if(level === "high") return "red";
  return "#888";
}



document.getElementById("recenterBtn").addEventListener("click", () => {
  if (userLocation) map.setView(userLocation, 15);
});
document.getElementById("darkToggle").addEventListener("click", () => {
  darkMode = !darkMode;
  if (darkMode) { map.removeLayer(lightTiles); darkTiles.addTo(map); document.getElementById("darkToggle").innerText = "Light"; }
  else { map.removeLayer(darkTiles); lightTiles.addTo(map); document.getElementById("darkToggle").innerText = "Dark"; }
});

const compass = L.control({ position: 'topright' });
compass.onAdd = function () {
  const btn = L.DomUtil.create('div', 'compass');
  btn.innerHTML = '🧭';
  btn.onclick = () => {
    map.setView(mapCenter, 14);
    if (userLocation) map.panTo(userLocation);
  };
  return btn;
};
compass.addTo(map);

loadPlaces();

function submitCrowd(level) {
  if (!currentPlace) return;

  fetch(`${API}/crowd/${currentPlace.id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ level })
  });

  alert("Crowd report submitted");
}