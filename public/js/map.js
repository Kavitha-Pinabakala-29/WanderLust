// // // const map = L.map("map").setView([17.385044, 78.486671], 12);
// // //     // ↑ Hyderabad coords (change later)

// // //     L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
// // //         attribution: '© OpenStreetMap contributors'
// // //     }).addTo(map);

// // //     L.marker([17.385044, 78.486671])
// // //     .addTo(map)
// // // .bindPopup("WanderLust Location")
// // // .openPopup();

// // //geocoding--------------
// // // function initMap(lat, lng, title = "WanderLust Location") {
// // //     const map = L.map("map").setView([lat, lng], 12);

// // //     L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
// // //         attribution: '© OpenStreetMap contributors'
// // //     }).addTo(map);

// // //     L.marker([lat, lng])
// // //         .addTo(map)
// // //         .bindPopup(title)
// // //         .openPopup();
// // // }
// // // //geocoding--------------

// // const mapDiv = document.getElementById("map");

// // if (mapDiv) {
// //     const coords = JSON.parse(mapDiv.dataset.coords); // [lng, lat]
// //     const title = mapDiv.dataset.title;

// //     initMap(coords[1], coords[0], title);
// // }

// // function initMap(lat, lng, title) {
// //     const map = L.map("map").setView([lat, lng], 12);

// //     L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
// //         attribution: "© OpenStreetMap contributors"
// //     }).addTo(map);

// //     L.marker([lat, lng])
// //         .addTo(map)
// //         .bindPopup(title)
// //         .openPopup();
// // }
// let map; // 🔥 GLOBAL

// function initMap(lat, lng, title) {
//     const mapDiv = document.getElementById("map");
//     if (!mapDiv) return;

//     // 🔥 DESTROY OLD MAP IF EXISTS
//     if (map) {
//         map.remove();
//         map = null;
//     }

//     map = L.map("map").setView([lat, lng], 12);

//     L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
//         attribution: "© OpenStreetMap contributors",
//     }).addTo(map);

//     L.marker([lat, lng])
//         .addTo(map)
//         .bindPopup(title)
//         .openPopup();
// }
let map;

document.addEventListener("DOMContentLoaded", () => {
    const mapDiv = document.getElementById("map");
    if (!mapDiv) return;

    const coords = JSON.parse(mapDiv.dataset.coords);
    const title = mapDiv.dataset.title;

    const lat = coords[1];
    const lng = coords[0];

    if (map) {
        map.remove();
        map = null;
    }

    map = L.map("map").setView([lat, lng], 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors"
    }).addTo(map);

    L.marker([lat, lng])
        .addTo(map)
        .bindPopup(title)
        .openPopup();
});
