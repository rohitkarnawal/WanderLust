const mapElement = document.getElementById("map");

if (mapElement) {
  let coordinates = [];
  try {
    coordinates = JSON.parse(mapElement.dataset.coordinates || "[]");
  } catch {
    coordinates = [];
  }
  const location = mapElement.dataset.location || "Listing Location";

  if (Array.isArray(coordinates) && coordinates.length === 2) {
    // GeoJSON = [lng, lat]
    const [lng, lat] = coordinates;

    const map = L.map("map").setView([lat, lng], 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    L.marker([lat, lng])
      .addTo(map)
      .bindPopup(`<b>${location}</b><br>Exact location provided after booking`)
      .openPopup();
  } else {
    mapElement.innerHTML =
      '<div class="d-flex align-items-center justify-content-center h-100 text-muted">Map coordinates unavailable for this location.</div>';
  }
}
