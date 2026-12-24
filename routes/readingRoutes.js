const express = require("express");
const Reading = require("../models/Reading");
const fetchWeather = require("../utils/fetchWeather");

const router = express.Router();

// POST /api/readings/fetch-now : fetch and store a new reading (on demand)
router.post("/readings/fetch-now", async (req, res) => {
  try {
    const data = await fetchWeather();
    const reading = await Reading.create(data);
    console.log("Reading stored (on demand):", reading.temperature, "°C,", reading.humidity, "%");
    res.status(201).json(reading);
  } catch (err) {
    console.error("fetch-now error:", err.message);
    res.status(502).json({ error: "Could not fetch weather data" });
  }
});

// GET /api/readings/current : latest reading
router.get("/readings/current", async (req, res) => {
  try {
    const reading = await Reading.findOne().sort({ timestamp: -1 });
    if (!reading) return res.status(404).json({ error: "No reading yet" });
    res.json(reading);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/readings/last24 : readings from the last 24 hours
router.get("/readings/last24", async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const readings = await Reading.find({ timestamp: { $gte: since } }).sort({ timestamp: -1 });
    res.json(readings);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/readings : all readings
router.get("/readings", async (req, res) => {
  try {
    const readings = await Reading.find().sort({ timestamp: -1 });
    res.json(readings);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/readings/:id : delete one reading
router.delete("/readings/:id", async (req, res) => {
  try {
    const reading = await Reading.findByIdAndDelete(req.params.id);
    if (!reading) return res.status(404).json({ error: "Reading not found" });
    res.json({ message: "Reading deleted" });
  } catch (err) {
    if (err.name === "CastError") return res.status(400).json({ error: "Invalid reading ID" });
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
