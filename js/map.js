let map;
let marker;

function initMap() {
  const mapElement = document.getElementById("map");

  if (!mapElement || typeof L === "undefined") {
    return;
  }

  map = L.map("map").setView([21.1702, 72.8311], 13);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
  }).addTo(map);

  map.on("click", (event) => {
    setMapLocation(event.latlng.lat, event.latlng.lng);
  });
}

function setMapLocation(lat, lng) {
  if (!map) {
    return;
  }

  if (marker) {
    map.removeLayer(marker);
  }

  marker = L.marker([lat, lng]).addTo(map);
  map.setView([lat, lng], 15);

  const addressText = document.getElementById("addressText");
  if (addressText) {
    addressText.innerHTML = `Latitude: ${lat.toFixed(5)}<br>Longitude: ${lng.toFixed(5)}`;
  }
}

function getCurrentLocation() {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by this browser.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      setMapLocation(position.coords.latitude, position.coords.longitude);
    },
    () => {
      alert("Could not access your location.");
    }
  );
}

function searchLocation() {
  const input = document.getElementById("locationInput");
  const addressText = document.getElementById("addressText");

  if (!input || !input.value.trim()) {
    alert("Please enter an address.");
    return;
  }

  if (addressText) {
    addressText.textContent = input.value.trim();
  }
}

document.addEventListener("DOMContentLoaded", initMap);
