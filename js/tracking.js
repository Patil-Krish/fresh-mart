/* ============================================================
   FreshMart — Real-Time Live Delivery Engine (tracking.js)
   Accurate GPS simulation, live coordinates, speed/distance
   calculation, interactive route waypoints & driver chat.
   ============================================================ */

// Detailed realistic delivery waypoints with real coordinates and landmark check-ins
const ROUTE_WAYPOINTS = [
  {
    pct: 0,
    lat: 21.1702,
    lng: 72.8250,
    step: 0,
    status: "Order Received & Confirmed",
    routeStatus: "Store Manager assigned packing team",
    location: "FreshMart Mega Hub, Sector 4",
    speed: 0
  },
  {
    pct: 15,
    lat: 21.1735,
    lng: 72.8290,
    step: 1,
    status: "Order Packed & Quality Checked",
    routeStatus: "Order bagged & chilled in thermal container",
    location: "FreshMart Dispatch Bay 3",
    speed: 0
  },
  {
    pct: 28,
    lat: 21.1760,
    lng: 72.8335,
    step: 2,
    status: "Out for Delivery",
    routeStatus: "Rider picked up order & started motorcycle",
    location: "Exiting Hub - Ring Road Junction",
    speed: 38
  },
  {
    pct: 45,
    lat: 21.1795,
    lng: 72.8385,
    step: 2,
    status: "In Transit - On Main Road",
    routeStatus: "Passing Central City Flyover (Moving smoothly)",
    location: "Ring Road East - Near City Mall",
    speed: 42
  },
  {
    pct: 62,
    lat: 21.1830,
    lng: 72.8425,
    step: 2,
    status: "In Transit - Approaching Neighborhood",
    routeStatus: "Turning into Green Valley Avenue",
    location: "Green Valley Crossroad",
    speed: 28
  },
  {
    pct: 78,
    lat: 21.1865,
    lng: 72.8465,
    step: 2,
    status: "Rider Nearby - 2 Blocks Away",
    routeStatus: "Entered your residential sector (Slowed for speed breakers)",
    location: "Near Sector Park / Main Gate",
    speed: 18
  },
  {
    pct: 92,
    lat: 21.1890,
    lng: 72.8490,
    step: 2,
    status: "Rider Arrived at Your Gate",
    routeStatus: "Rider outside your building / parking vehicle",
    location: "At Your Doorstep / Building Entrance",
    speed: 5
  },
  {
    pct: 100,
    lat: 21.1905,
    lng: 72.8510,
    step: 3,
    status: "Delivered Successfully",
    routeStatus: "Order handed over. Enjoy fresh groceries!",
    location: "Delivered to your address",
    speed: 0
  }
];

const TOTAL_JOURNEY_SECONDS = 12 * 60; // 12 minutes total real journey
let elapsedSeconds = 4 * 60 + 30; // Start out mid-transit (~37% into delivery)
let isLiveTrackingPaused = false;
let simulationSpeedMultiplier = 1;

// Load accurate placed order from checkout or URL query param from MongoDB
const urlParams = new URLSearchParams(window.location.search);
const queryOrderId = urlParams.get("orderId");
const savedPlacedOrder = JSON.parse(localStorage.getItem("freshmartPlacedOrder") || "null");

const order = {
  id: queryOrderId || (savedPlacedOrder ? savedPlacedOrder.id : "FM2456"),
  status: "Out for delivery",
  currentStep: 2,
  itemCount: savedPlacedOrder ? savedPlacedOrder.totalItems : 4,
  totalPrice: savedPlacedOrder ? savedPlacedOrder.totalPrice : 490,
  items: savedPlacedOrder ? savedPlacedOrder.items : [
    { name: "Farm Fresh Milk", quantity: 2, price: 60 },
    { name: "Organic Brown Eggs", quantity: 1, price: 90 },
    { name: "Fresh Alphonso Mangoes", quantity: 2, price: 150 },
    { name: "Whole Wheat Bread", quantity: 1, price: 40 }
  ],
  placedAt: savedPlacedOrder ? savedPlacedOrder.placedAt : "10:20 AM",
  address: (savedPlacedOrder && savedPlacedOrder.address) || localStorage.getItem("freshmartDeliveryAddress") || "Flat 402, Green Valley Apartments, Surat, Gujarat",
  location: "Near City Mall",
  routeStatus: "Rider near Ring Road",
  riderSpeed: "38 km/h",
  distanceLeft: "2.4 km",
  currentCoordinates: "21.1795° N, 72.8385° E",
  steps: [
    { label: "Order Placed", time: savedPlacedOrder ? savedPlacedOrder.placedAt : "10:20 AM", icon: "fa-receipt" },
    { label: "Packed & Verified", time: "5 mins after", icon: "fa-box-open" },
    { label: "Out For Delivery", time: "Now in transit", icon: "fa-motorcycle" },
    { label: "Delivered", time: "Expected soon", icon: "fa-circle-check" },
  ],
};

// Fetch real order directly from MongoDB if queryOrderId is provided
async function loadOrderFromDatabase(orderId) {
  if (!orderId) return;
  try {
    const API_URL = (window.location.origin.includes("localhost") || window.location.origin.includes("127.0.0.1"))
      ? (window.location.port === "5000" ? "" : "http://localhost:5000")
      : "";
    if (!localStorage.getItem("freshmart_token") && localStorage.getItem("freshmartToken")) {
      localStorage.setItem("freshmart_token", localStorage.getItem("freshmartToken"));
      localStorage.removeItem("freshmartToken");
    }
    const token = localStorage.getItem("freshmart_token") || "";
    const res = await fetch(`${API_URL}/api/orders/${orderId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    const data = await res.json();
    if (data.success && data.order) {
      const dbOrder = data.order;
      order.id = dbOrder.orderId;
      if (dbOrder.totalAmount !== undefined) order.totalPrice = dbOrder.totalAmount;
      order.items = dbOrder.items;
      order.itemCount = dbOrder.items.reduce((s, i) => s + (i.quantity || 1), 0);
      order.address = dbOrder.deliveryAddress || order.address;
      order.placedAt = new Date(dbOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const dbBadge = document.getElementById("orderSummary");
      if (dbBadge) {
        const who = dbOrder.customerName ? `Prepared for ${dbOrder.customerName}` : "Live Order Tracking";
        dbBadge.innerHTML = `<span class="badge bg-success me-2"><i class="fa-solid fa-check"></i> Confirmed Order</span> ${who}`;
      }
      renderOrder();
      renderSteps();
    }
  } catch (e) {
    console.warn("Could not fetch order from MongoDB, using local representation:", e);
  }
}
if (queryOrderId) {
  loadOrderFromDatabase(queryOrderId);
}

const RECENT_ORDERS_POOL = [
  { name: "Priya Sharma", text: "Organic Fruits & Dairy basket", time: "Delivered just now", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWX-F_d4e1OqjuPIg0bJy3VgBrIv68x5ADqbpLdh1E7l_G8OvffftBYeo&s=10" },
  { name: "Aman Verma", text: "Farm Fresh Green Veggies", time: "Delivered 2 mins ago", image: "https://t4.ftcdn.net/jpg/06/21/02/65/360_F_621026535_CaXJzFdA4SAcO8YwYhThxzZ116wIkxWP.jpg" },
  { name: "Neha Patel", text: "Weekend Snacks & Cold Drinks", time: "Delivered 4 mins ago", image: "https://img.magnific.com/premium-photo/indian-girl-cheerful-studio-portrait_53876-55599.jpg?semt=ais_hybrid&w=740&q=80" },
  { name: "Raj Mehta", text: "Weekly Essentials Mega Pack", time: "Delivered 5 mins ago", image: "https://static.vecteezy.com/system/resources/thumbnails/049/174/246/small/a-smiling-young-indian-man-with-formal-shirts-outdoors-photo.jpg" },
  { name: "Nayan Patil", text: "Alphonso Mangoes & Cream", time: "Delivered 7 mins ago", image: "https://img.magnific.com/free-photo/indian-man-smiling-mockup-psd-cheerful-expression-closeup-portra_53876-143269.jpg?semt=ais_hybrid&w=740&q=80" },
  { name: "Meet Shah", text: "Fresh Paneer & Sweet Corn", time: "Delivered 9 mins ago", image: "https://media.istockphoto.com/id/1196391445/photo/portrait-of-a-happy-young-man-of-asian-ethnic-descent.jpg?s=612x612&w=0&k=20&c=FTBzIOLoMfuenRMcQKkvpkiDg7nD8ZHmjhtYSZvskfE=" },
  { name: "Pooja Gupta", text: "Cold Pressed Orange Juices", time: "Delivered 11 mins ago", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGnqFXroUxTu_Z-pyVln-L9DGo-SvcQXWzatwtFoUMSj4Obu4lCYOYPYzd&s=10" },
  { name: "Kavita Rao", text: "Avocado & Greek Yogurt", time: "Delivered 12 mins ago", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400" },
  { name: "Suresh Pillai", text: "Whole Wheat Bread & Butter", time: "Delivered 14 mins ago", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400" },
  { name: "Ananya Joshi", text: "Fresh Strawberries & Blueberries", time: "Delivered 15 mins ago", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400" },
  { name: "Vikram Malhotra", text: "Dark Chocolate & Dry Fruits", time: "Delivered 18 mins ago", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400" },
  { name: "Sneha Reddy", text: "Palak Paneer Cooking Kit", time: "Delivered 20 mins ago", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400" }
];

let recentOrders = RECENT_ORDERS_POOL.slice(0, 6);
let recentOrdersCountdownSeconds = 60;

const timerElement = document.getElementById("timer");
const trackingSteps = document.getElementById("trackingSteps");
const progressFill = document.getElementById("progressFill");
const themeToggle = document.getElementById("themeToggle");

function formatTime(totalSeconds) {
  if (totalSeconds <= 0) return "Arrived";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

// Calculate interpolated real-time GPS coordinates, remaining distance and rider positioning
function getCurrentTransitState(progressPercent) {
  const clampedPct = Math.min(100, Math.max(0, progressPercent));

  let prev = ROUTE_WAYPOINTS[0];
  let next = ROUTE_WAYPOINTS[ROUTE_WAYPOINTS.length - 1];

  for (let i = 0; i < ROUTE_WAYPOINTS.length - 1; i++) {
    if (clampedPct >= ROUTE_WAYPOINTS[i].pct && clampedPct <= ROUTE_WAYPOINTS[i + 1].pct) {
      prev = ROUTE_WAYPOINTS[i];
      next = ROUTE_WAYPOINTS[i + 1];
      break;
    }
  }

  const range = (next.pct - prev.pct) || 1;
  const segmentFactor = (clampedPct - prev.pct) / range;

  const lat = prev.lat + (next.lat - prev.lat) * segmentFactor;
  const lng = prev.lng + (next.lng - prev.lng) * segmentFactor;
  const speed = Math.round(prev.speed + (next.speed - prev.speed) * segmentFactor);

  const totalDistanceKm = 5.2;
  const distanceRemaining = Math.max(0, totalDistanceKm * (1 - clampedPct / 100)).toFixed(1);

  return {
    lat: lat.toFixed(5),
    lng: lng.toFixed(5),
    speed: speed,
    distanceLeft: `${distanceRemaining} km`,
    location: prev.location,
    routeStatus: prev.routeStatus,
    step: prev.step,
    status: prev.status,
    percent: clampedPct
  };
}

let streetTileLayer = null;
let satelliteTileLayer = null;
let currentLayerType = "street"; // 'street' or 'satellite'
let autoFollowRider = true;
let breadcrumbTrail = null;
let deliveryRadiusCircle = null;

// Real Leaflet OpenStreetMap Engine Global State
let leafletMap = null;
let storeMarker = null;
let riderMarker = null;
let customerMarker = null;
let routePolyline = null;

// Initialize Leaflet OpenStreetMap with custom animated markers and dual layers
function initRealGpsMap() {
  const mapElement = document.getElementById("realGpsMap");
  if (!mapElement || typeof L === "undefined") return;

  // Center on Surat / Gujarat coordinate hub
  const initialLat = 21.1760;
  const initialLng = 72.8335;

  leafletMap = L.map("realGpsMap", {
    zoomControl: false,
    attributionControl: false
  }).setView([initialLat, initialLng], 14);

  // 1. Street layer (OpenStreetMap)
  streetTileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    subdomains: ["a", "b", "c"]
  });

  // 2. Ultra-crisp Esri World Imagery Satellite layer
  satelliteTileLayer = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19
  });

  // Start with Street layer
  streetTileLayer.addTo(leafletMap);

  L.control.zoom({ position: "bottomright" }).addTo(leafletMap);

  // Custom Icon Factories with animated glows & radar rings
  const storeIcon = L.divIcon({
    className: "custom-leaflet-pin store-pin",
    html: `<div style="background: #059669; color: white; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(5,150,105,0.45); border: 3px solid white; font-size: 17px;"><i class="fa-solid fa-store"></i></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });

  const riderIcon = L.divIcon({
    className: "custom-leaflet-pin rider-pin",
    html: `
      <div style="position: relative; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; width: 56px; height: 56px; border-radius: 50%; background: rgba(2, 132, 199, 0.25); animation: pulsePin 1.8s infinite ease-out;"></div>
        <div style="background: linear-gradient(135deg, #0284c7, #0369a1); color: white; border-radius: 50%; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 20px rgba(2, 132, 199, 0.6); border: 3px solid white; font-size: 18px; z-index: 2;">
          <i class="fa-solid fa-motorcycle"></i>
        </div>
      </div>
    `,
    iconSize: [42, 42],
    iconAnchor: [21, 21]
  });

  const customerIcon = L.divIcon({
    className: "custom-leaflet-pin customer-pin",
    html: `
      <div style="position: relative; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; width: 52px; height: 52px; border-radius: 50%; background: rgba(239, 68, 68, 0.25); animation: pulsePin 2s infinite ease-out;"></div>
        <div style="background: linear-gradient(135deg, #ef4444, #b91c1c); color: white; border-radius: 50%; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(239, 68, 68, 0.45); border: 3px solid white; font-size: 17px; z-index: 2;">
          <i class="fa-solid fa-house"></i>
        </div>
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19]
  });

  const startCoord = [ROUTE_WAYPOINTS[0].lat, ROUTE_WAYPOINTS[0].lng];
  const endCoord = [ROUTE_WAYPOINTS[ROUTE_WAYPOINTS.length - 1].lat, ROUTE_WAYPOINTS[ROUTE_WAYPOINTS.length - 1].lng];
  const currentRiderCoord = [ROUTE_WAYPOINTS[2].lat, ROUTE_WAYPOINTS[2].lng];

  storeMarker = L.marker(startCoord, { icon: storeIcon }).addTo(leafletMap)
    .bindPopup("<b>FreshMart Central Hub #4</b><br>Order packed & dispatched in insulated crate.");

  riderMarker = L.marker(currentRiderCoord, { icon: riderIcon }).addTo(leafletMap)
    .bindPopup("<b>Rider: Rahul Patel</b><br>Electric EV • High-speed delivery en route.");

  customerMarker = L.marker(endCoord, { icon: customerIcon }).addTo(leafletMap)
    .bindPopup("<b>Your Delivery Destination</b><br>" + (order.address || "Selected Address"));

  // Real route polyline (road network path)
  const latLngs = ROUTE_WAYPOINTS.map(w => [w.lat, w.lng]);
  routePolyline = L.polyline(latLngs, {
    color: "#10b981",
    weight: 6,
    opacity: 0.85,
    lineCap: "round",
    lineJoin: "round"
  }).addTo(leafletMap);

  // Active traveled breadcrumb path (dynamic blue trail behind the rider)
  breadcrumbTrail = L.polyline([startCoord, currentRiderCoord], {
    color: "#0284c7",
    weight: 6,
    opacity: 0.95,
    dashArray: "10, 10",
    lineCap: "round"
  }).addTo(leafletMap);

  // Delivery proximity radar zone (300m circle around destination)
  deliveryRadiusCircle = L.circle(endCoord, {
    radius: 350,
    color: "#10b981",
    fillColor: "#10b981",
    fillOpacity: 0.08,
    weight: 1.5,
    dashArray: "4, 6"
  }).addTo(leafletMap);

  // Fit bounds nicely with margin
  leafletMap.fitBounds(routePolyline.getBounds(), { padding: [40, 40] });
}

// User Action: Toggle between Street View and Satellite View
window.toggleMapLayerStyle = function() {
  if (!leafletMap || !streetTileLayer || !satelliteTileLayer) return;

  const btn = document.getElementById("mapLayerToggleBtn");

  if (currentLayerType === "street") {
    leafletMap.removeLayer(streetTileLayer);
    satelliteTileLayer.addTo(leafletMap);
    currentLayerType = "satellite";
    if (btn) btn.innerHTML = `<i class="fa-solid fa-map text-success me-1"></i> Street View`;
  } else {
    leafletMap.removeLayer(satelliteTileLayer);
    streetTileLayer.addTo(leafletMap);
    currentLayerType = "street";
    if (btn) btn.innerHTML = `<i class="fa-solid fa-earth-americas text-info me-1"></i> Satellite View`;
  }
};

// User Action: Toggle Auto-Follow Camera
window.toggleAutoFollowRider = function() {
  autoFollowRider = !autoFollowRider;
  const btn = document.getElementById("mapFollowToggleBtn");
  if (btn) {
    if (autoFollowRider) {
      btn.className = "btn btn-sm btn-light fw-bold border text-warning text-start";
      btn.innerHTML = `<i class="fa-solid fa-crosshairs text-warning me-1"></i> Auto-Follow: ON`;
      centerOnRider();
    } else {
      btn.className = "btn btn-sm btn-light fw-bold border text-secondary text-start";
      btn.innerHTML = `<i class="fa-solid fa-crosshairs text-secondary me-1"></i> Auto-Follow: OFF`;
    }
  }
};

// User Action: Locate My Real GPS in Browser and set destination
window.locateUserRealGPS = function() {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser.");
    return;
  }

  const btn = event?.target?.closest("button");
  if (btn) btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-1"></i> Getting GPS...`;

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const realLat = pos.coords.latitude;
      const realLng = pos.coords.longitude;
      const accuracy = Math.round(pos.coords.accuracy);

      if (customerMarker && leafletMap) {
        customerMarker.setLatLng([realLat, realLng]);
        customerMarker.setPopupContent(`<b>Your Real GPS Location</b><br>Accuracy: ~${accuracy}m<br>Coordinates: ${realLat.toFixed(4)}° N, ${realLng.toFixed(4)}° E`).openPopup();
        leafletMap.setView([realLat, realLng], 16);
      }

      if (deliveryRadiusCircle) {
        deliveryRadiusCircle.setLatLng([realLat, realLng]);
      }

      const addressStr = `Verified GPS: ${realLat.toFixed(4)}° N, ${realLng.toFixed(4)}° E (±${accuracy}m accuracy)`;
      order.address = addressStr;
      localStorage.setItem("freshmartDeliveryAddress", addressStr);
      const addrEl = document.getElementById("addressText");
      if (addrEl) addrEl.textContent = addressStr;
      const delivEl = document.getElementById("deliveryAddress");
      if (delivEl) delivEl.textContent = addressStr;

      // Log GPS Lookup to MongoDB ActivityLog
      fetch("/api/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "GPS_LOCATION_LOOKUP",
          details: { lat: realLat, lng: realLng, accuracy }
        })
      }).catch(() => {});

      if (btn) btn.innerHTML = `<i class="fa-solid fa-check text-success me-1"></i> GPS Located!`;
      setTimeout(() => {
        if (btn) btn.innerHTML = `<i class="fa-solid fa-location-crosshairs text-success me-1"></i> My Real GPS`;
      }, 3000);
    },
    (err) => {
      alert("GPS Access Denied or Unavailable. Please enable browser location permissions.");
      if (btn) btn.innerHTML = `<i class="fa-solid fa-location-crosshairs text-success me-1"></i> My Real GPS`;
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
};

window.centerOnRider = function() {
  if (riderMarker && leafletMap) {
    leafletMap.panTo(riderMarker.getLatLng(), { animate: true, duration: 0.6 });
    riderMarker.openPopup();
  }
};

window.fitFullRoute = function() {
  if (routePolyline && leafletMap) {
    leafletMap.fitBounds(routePolyline.getBounds(), { padding: [50, 50] });
  }
};

function updateLiveTrackingEngine() {
  if (!isLiveTrackingPaused) {
    elapsedSeconds += 1 * simulationSpeedMultiplier;
  }

  const remainingSeconds = Math.max(0, TOTAL_JOURNEY_SECONDS - elapsedSeconds);
  const progressRatio = Math.min(1, elapsedSeconds / TOTAL_JOURNEY_SECONDS);
  const progressPercent = progressRatio * 100;

  const transit = getCurrentTransitState(progressPercent);

  // Update timer display
  if (timerElement) {
    timerElement.textContent = formatTime(remainingSeconds);
  }

  // Update order object state
  order.status = transit.status;
  order.currentStep = transit.step;
  order.location = transit.location;
  order.routeStatus = transit.routeStatus;
  order.riderSpeed = `${transit.speed} km/h`;
  order.distanceLeft = transit.distanceLeft;
  order.currentCoordinates = `${transit.lat}° N, ${transit.lng}° E`;

  // Update Telemetry Bar
  const speedEl = document.getElementById("riderSpeedVal");
  if (speedEl) speedEl.textContent = order.riderSpeed;

  const distEl = document.getElementById("distanceLeftVal");
  if (distEl) distEl.textContent = `${order.distanceLeft} left`;

  const coordEl = document.getElementById("riderCoordVal");
  if (coordEl) coordEl.textContent = order.currentCoordinates;

  // Update textual elements
  const statusPill = document.getElementById("statusPill");
  if (statusPill) statusPill.textContent = order.status;

  const routeStatus = document.getElementById("routeStatus");
  if (routeStatus) {
    routeStatus.textContent = order.routeStatus;
  }

  const currentLocation = document.getElementById("currentLocation");
  if (currentLocation) {
    currentLocation.innerHTML = `${order.location}<br><span class="text-muted small"><i class="fa-solid fa-satellite-dish me-1 text-success"></i>Real GPS: ${order.currentCoordinates}</span>`;
  }

  const deliveryMessage = document.getElementById("deliveryMessage");
  if (deliveryMessage) {
    if (progressPercent >= 100) {
      deliveryMessage.textContent = "🎉 Delivery completed! Rider has handed over your package.";
    } else if (progressPercent >= 85) {
      deliveryMessage.textContent = "🔔 Rider is at your gate/door! Please be ready to receive.";
    } else {
      deliveryMessage.textContent = `Rider is on the way (${order.riderSpeed}) — ${order.distanceLeft} to destination.`;
    }
  }

  // Real Leaflet Rider Marker Update & Live Traveled Breadcrumb Line
  if (riderMarker) {
    const riderLatLng = [Number(transit.lat), Number(transit.lng)];
    riderMarker.setLatLng(riderLatLng);

    // Dynamic traveled trail behind the rider
    if (breadcrumbTrail) {
      const traveledPoints = [[ROUTE_WAYPOINTS[0].lat, ROUTE_WAYPOINTS[0].lng]];
      for (let i = 1; i < ROUTE_WAYPOINTS.length; i++) {
        if (ROUTE_WAYPOINTS[i].pct <= transit.percent) {
          traveledPoints.push([ROUTE_WAYPOINTS[i].lat, ROUTE_WAYPOINTS[i].lng]);
        } else {
          break;
        }
      }
      traveledPoints.push(riderLatLng);
      breadcrumbTrail.setLatLngs(traveledPoints);
    }

    // Smooth auto-follow camera if enabled
    if (autoFollowRider && leafletMap) {
      leafletMap.panTo(riderLatLng, { animate: true, duration: 0.5 });
    }
  }

  // Progress bar
  if (progressFill) {
    progressFill.style.width = `${progressPercent}%`;
  }

  // Update step cards
  renderSteps();

  // If order is completed, mark status pill as success
  if (progressPercent >= 100 && statusPill) {
    statusPill.className = "status-pill bg-success text-white";
  }
}

function renderOrder() {
  const orderId = document.getElementById("orderId");
  if (orderId) orderId.textContent = `Order #${order.id}`;

  const cardOrderId = document.getElementById("cardOrderId");
  if (cardOrderId) cardOrderId.textContent = `#${order.id}`;

  const itemCount = document.getElementById("itemCount");
  if (itemCount) itemCount.textContent = `${order.itemCount} items`;

  const orderTotalAmount = document.getElementById("orderTotalAmount");
  if (orderTotalAmount) orderTotalAmount.textContent = `Rs. ${order.totalPrice}`;

  const orderPlacedTime = document.getElementById("orderPlacedTime");
  if (orderPlacedTime) orderPlacedTime.textContent = order.placedAt;

  const deliveryAddress = document.getElementById("deliveryAddress");
  if (deliveryAddress) deliveryAddress.textContent = order.address;

  const addressText = document.getElementById("addressText");
  if (addressText) addressText.textContent = order.address;

  // Render accurate itemized list of items in the delivery card
  const itemsListContainer = document.getElementById("trackingItemsList");
  if (itemsListContainer && Array.isArray(order.items)) {
    itemsListContainer.innerHTML = order.items.map(item => `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 4px 6px; background: #f8fafc; border-radius: 6px;">
        <span><strong>${item.name}</strong> &times; ${item.quantity}</span>
        <span class="text-success fw-bold">Rs. ${item.price * item.quantity}</span>
      </div>
    `).join("");
  }
}

function renderSteps() {
  if (!trackingSteps) return;

  trackingSteps.innerHTML = order.steps.map((step, index) => {
    let state = "";
    if (index < order.currentStep) {
      state = "complete";
    } else if (index === order.currentStep) {
      state = "current";
    }

    return `
      <div class="track-step ${state}">
        <div class="step-icon"><i class="fa-solid ${step.icon}"></i></div>
        <h4>${step.label}</h4>
        <p>${step.time}</p>
      </div>
    `;
  }).join("");
}

function renderRecentOrders() {
  const container = document.getElementById("recentOrders");
  if (!container) return;

  container.innerHTML = recentOrders.map((recentOrder) => `
    <article class="order-card">
      <img src="${recentOrder.image}" alt="${recentOrder.name}" loading="lazy">
      <h3>${recentOrder.name}</h3>
      <p>${recentOrder.text}</p>
      <span><i class="fa-solid fa-clock-rotate-left me-1"></i>${recentOrder.time}</span>
    </article>
  `).join("");
}

function rotateRecentOrders() {
  const container = document.getElementById("recentOrders");
  const icon = document.getElementById("recentRefreshIcon");
  if (icon) icon.classList.add("fa-spin");

  if (container) {
    container.style.opacity = "0.3";
    container.style.transition = "opacity 0.3s ease";
  }

  // Shuffle and pick 6 random orders from the pool
  setTimeout(() => {
    const shuffled = [...RECENT_ORDERS_POOL].sort(() => Math.random() - 0.5);
    // Always mark the very first newly added order as "Delivered just now"
    shuffled[0] = { ...shuffled[0], time: "Delivered just now" };
    recentOrders = shuffled.slice(0, 6);
    renderRecentOrders();

    if (container) {
      container.style.opacity = "1";
    }
    if (icon) icon.classList.remove("fa-spin");

    recentOrdersCountdownSeconds = 60;
    updateRecentOrdersCountdownDisplay();
  }, 350);
}

function updateRecentOrdersCountdownDisplay() {
  const badge = document.getElementById("recentOrdersCountdown");
  if (badge) {
    badge.textContent = `Updating in ${recentOrdersCountdownSeconds}s`;
  }
}

function triggerManualRecentOrdersRefresh() {
  rotateRecentOrders();
}

function tickRecentOrdersCountdown() {
  recentOrdersCountdownSeconds -= 1;
  if (recentOrdersCountdownSeconds <= 0) {
    rotateRecentOrders();
  } else {
    updateRecentOrdersCountdownDisplay();
  }
}

function saveAddress() {
  const input = document.getElementById("locationInput");
  if (!input) return;
  const address = input.value.trim();

  if (!address) {
    alert("Please enter a delivery address.");
    return;
  }

  order.address = address;
  localStorage.setItem("freshmartDeliveryAddress", address);
  document.getElementById("addressText").textContent = address;
  document.getElementById("deliveryAddress").textContent = address;
  input.value = "";
  alert("Delivery destination updated successfully!");
}

function useCurrentLocation() {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by this browser.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude.toFixed(5);
      const lng = position.coords.longitude.toFixed(5);
      const address = `Live GPS: ${lat}° N, ${lng}° E (Your current spot)`;

      order.address = address;
      localStorage.setItem("freshmartDeliveryAddress", address);
      document.getElementById("addressText").textContent = address;
      document.getElementById("deliveryAddress").textContent = address;
      alert("Updated to your live GPS coordinates!");
    },
    () => {
      alert("Could not access your location. Please check browser permissions.");
    }
  );
}

/* ─────────────────────────────────────────────────────────────
   Interactive Live Driver Chat Modal
   ───────────────────────────────────────────────────────────── */
function sendMessage() {
  const existingModal = document.getElementById("driverChatModal");
  if (existingModal) {
    existingModal.remove();
  }

  const modal = document.createElement("div");
  modal.id = "driverChatModal";
  modal.style.cssText = `
    position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 10500;
    display: flex; align-items: center; justify-content: center; padding: 15px;
  `;

  modal.innerHTML = `
    <div style="background: #fff; width: 100%; max-width: 420px; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.25); display: flex; flex-direction: column; max-height: 85vh;">
      <div style="background: #0aad0a; color: white; padding: 14px 18px; display: flex; align-items: center; justify-content: space-between;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <img src="https://img.magnific.com/free-photo/closeup-young-hispanic-man-casuals-studio_662251-600.jpg?semt=ais_hybrid&w=740&q=80" style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 2px solid white;">
          <div>
            <h6 style="margin: 0; font-weight: 700; font-size: 15px;">Rahul Patel (Rider)</h6>
            <small style="opacity: 0.9; font-size: 11px;"><i class="fa-solid fa-circle text-warning" style="font-size: 8px;"></i> On the road &bull; ${order.riderSpeed}</small>
          </div>
        </div>
        <button onclick="document.getElementById('driverChatModal').remove()" style="background: none; border: none; color: white; font-size: 20px; cursor: pointer;">&times;</button>
      </div>

      <div id="driverChatBody" style="padding: 15px; overflow-y: auto; flex: 1; min-height: 200px; display: flex; flex-direction: column; gap: 10px; background: #f8fafc;">
        <div style="align-self: flex-start; background: #e2e8f0; padding: 10px 14px; border-radius: 14px 14px 14px 2px; max-width: 80%; font-size: 13px;">
          Hello! I have picked up your FreshMart order and am driving towards your address. ETA is about ${formatTime(Math.max(0, TOTAL_JOURNEY_SECONDS - elapsedSeconds))}.
        </div>
      </div>

      <div style="padding: 12px; border-top: 1px solid #e2e8f0; display: flex; gap: 8px; background: white;">
        <input id="driverChatInput" type="text" placeholder="Type message to rider..." style="flex: 1; border: 1px solid #cbd5e1; border-radius: 20px; padding: 8px 14px; font-size: 13px; outline: none;" onkeydown="if(event.key==='Enter') sendDriverChatMessage()">
        <button onclick="sendDriverChatMessage()" style="background: #0aad0a; color: white; border: none; border-radius: 50%; width: 36px; height: 36px; cursor: pointer; display: flex; align-items: center; justify-content: center;">
          <i class="fa-solid fa-paper-plane" style="font-size: 13px;"></i>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

window.sendDriverChatMessage = function () {
  const input = document.getElementById("driverChatInput");
  const body = document.getElementById("driverChatBody");
  if (!input || !body) return;

  const msg = input.value.trim();
  if (!msg) return;

  const userMsg = document.createElement("div");
  userMsg.style.cssText = "align-self: flex-end; background: #0aad0a; color: white; padding: 10px 14px; border-radius: 14px 14px 2px 14px; max-width: 80%; font-size: 13px;";
  userMsg.textContent = msg;
  body.appendChild(userMsg);
  input.value = "";
  body.scrollTop = body.scrollHeight;

  setTimeout(() => {
    const riderReply = document.createElement("div");
    riderReply.style.cssText = "align-self: flex-start; background: #e2e8f0; padding: 10px 14px; border-radius: 14px 14px 14px 2px; max-width: 80%; font-size: 13px;";
    riderReply.textContent = "Got it! Thanks for letting me know. I'll be there shortly.";
    body.appendChild(riderReply);
    body.scrollTop = body.scrollHeight;
  }, 1000);
};

/* ─────────────────────────────────────────────────────────────
   Simulation speed and controls for user testing
   ───────────────────────────────────────────────────────────── */
window.toggleLiveTrackingSimulation = function () {
  isLiveTrackingPaused = !isLiveTrackingPaused;
  const btn = document.getElementById("pauseTrackingBtn");
  if (btn) {
    btn.innerHTML = isLiveTrackingPaused
      ? '<i class="fa-solid fa-play me-1"></i> Resume Live'
      : '<i class="fa-solid fa-pause me-1"></i> Pause Simulation';
  }
};

window.setSimulationSpeed = function (multiplier) {
  simulationSpeedMultiplier = multiplier;
  const label = document.getElementById("simSpeedLabel");
  if (label) label.textContent = `${multiplier}x Speed`;
};

/* Instant Fake/Mock Order Generator for Testing on Tracking page */
window.generateFakeOrderTracking = function () {
  const sampleItemsPool = [
    { name: "Farm Fresh Milk", price: 60 },
    { name: "Brown Organic Eggs", price: 90 },
    { name: "Avocado", price: 250 },
    { name: "Potato Chips Classic", price: 20 },
    { name: "Alphonso Mango", price: 150 },
    { name: "Green Bell Pepper", price: 60 },
    { name: "Paneer Fresh", price: 90 },
    { name: "Real Mixed Fruit Juice", price: 115 },
    { name: "Chocolate Ice Cream", price: 60 }
  ];

  // Pick 3-5 random items
  const shuffled = [...sampleItemsPool].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, Math.floor(3 + Math.random() * 3)).map(item => ({
    ...item,
    quantity: Math.floor(1 + Math.random() * 2)
  }));

  const fakeOrderId = "FM" + Math.floor(1000 + Math.random() * 9000);
  const totalItems = picked.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = picked.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const addresses = [
    "Sector 9, Ring Road, Surat",
    "Flat 204, Riverview Heights, Adajan, Surat",
    "Bunglow 12, Green Park Society, Vesu, Surat",
    "Plot 88, City Light Town, Surat"
  ];
  const randomAddress = addresses[Math.floor(Math.random() * addresses.length)];

  const fakeOrder = {
    id: fakeOrderId,
    items: picked,
    totalItems: totalItems,
    totalPrice: totalPrice,
    address: randomAddress,
    placedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    status: "Out for delivery"
  };

  localStorage.setItem("freshmartPlacedOrder", JSON.stringify(fakeOrder));
  localStorage.setItem("freshmartDeliveryAddress", randomAddress);

  // Update live memory order
  order.id = fakeOrder.id;
  order.items = fakeOrder.items;
  order.itemCount = fakeOrder.totalItems;
  order.totalPrice = fakeOrder.totalPrice;
  order.address = fakeOrder.address;
  order.placedAt = fakeOrder.placedAt;

  // Reset journey simulation to fresh dispatch
  elapsedSeconds = 2 * 60; // 2 mins in
  isLiveTrackingPaused = false;

  renderOrder();
  updateLiveTrackingEngine();
  alert(`✨ Generated new test order #${fakeOrderId}!\n${totalItems} items (Rs. ${totalPrice}) to ${randomAddress}.`);
};

function applyTheme(isDark) {
  document.body.classList.toggle("dark-mode", isDark);
  localStorage.setItem("freshmartTheme", isDark ? "dark" : "light");

  if (themeToggle) {
    themeToggle.innerHTML = isDark
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
  }
}

function restoreTheme() {
  const savedTheme = localStorage.getItem("freshmartTheme");
  applyTheme(savedTheme === "dark");
}

themeToggle?.addEventListener("click", () => {
  applyTheme(!document.body.classList.contains("dark-mode"));
});

// Initial boot
restoreTheme();
renderOrder();
renderSteps();
renderRecentOrders();
updateRecentOrdersCountdownDisplay();
setTimeout(() => {
  initRealGpsMap();
}, 200);
updateLiveTrackingEngine();
setInterval(updateLiveTrackingEngine, 1000);
setInterval(tickRecentOrdersCountdown, 1000);

