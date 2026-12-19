require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const MAPBOX_TOKEN = process.env.MAPBOX_ACCESS_TOKEN;

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, mapboxConfigured: Boolean(MAPBOX_TOKEN) });
});

// Directions are requested through this server handler so secret tokens never reach the browser.
app.get("/api/route", async (req, res) => {
  try {
    const { fromLat, fromLng, toLat, toLng, mode = "driving" } = req.query;
    const values = [fromLat, fromLng, toLat, toLng].map(Number);
    if (!values.every(Number.isFinite) ||
        values[0] < -90 || values[0] > 90 || values[2] < -90 || values[2] > 90 ||
        values[1] < -180 || values[1] > 180 || values[3] < -180 || values[3] > 180) {
      return res.status(400).json({ error: "Valid origin and destination coordinates are required." });
    }
    if (!["driving", "walking"].includes(mode)) {
      return res.status(400).json({ error: "Mode must be driving or walking." });
    }

    const [aLat, aLng, bLat, bLng] = values;
    let url;

    if (MAPBOX_TOKEN) {
      const profile = mode === "walking" ? "mapbox/walking" : "mapbox/driving";
      url = `https://api.mapbox.com/directions/v5/${profile}/${aLng},${aLat};${bLng},${bLat}?geometries=geojson&overview=full&steps=false&access_token=${encodeURIComponent(MAPBOX_TOKEN)}`;
    } else if (mode === "driving") {
      // Public OSRM demo fallback: suitable for demos, not production SLA use.
      url = `https://router.project-osrm.org/route/v1/driving/${aLng},${aLat};${bLng},${bLat}?overview=full&geometries=geojson`;
    } else {
      return res.status(503).json({
        error: "Walking directions need MAPBOX_ACCESS_TOKEN. Add a website-restricted token to your server .env file."
      });
    }

    const upstream = await fetch(url, { headers: { "User-Agent": "itinerary-map-demo/1.0" } });
    if (!upstream.ok) {
      return res.status(502).json({ error: `Directions provider returned HTTP ${upstream.status}.` });
    }
    const data = await upstream.json();
    const route = data.routes && data.routes[0];
    if (!route || !route.geometry) {
      return res.status(404).json({ error: "No route found between these stops." });
    }
    res.json({
      geometry: route.geometry,
      distanceMeters: route.distance,
      durationSeconds: route.duration,
      provider: MAPBOX_TOKEN ? "Mapbox" : "OSRM demo"
    });
  } catch (error) {
    console.error("Directions error:", error.message);
    res.status(500).json({ error: "Could not retrieve directions. Please try again." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`Itinerary app running at http://localhost:${PORT}`));
