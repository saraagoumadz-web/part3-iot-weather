require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");
const readingRoutes = require("./routes/readingRoutes");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/WeatherDB";

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.use("/api", readingRoutes);

// Fetch a reading from the weather API and store it in MongoDB
async function fetchAndStore() {
  try {
    const data = await fetchWeather();
    const reading = await Reading.create(data);
    console.log(`[${new Date().toISOString()}] Reading stored: ${reading.temperature}°C, ${reading.humidity}%`);
  } catch (err) {
    console.error("Periodic fetch failed:", err.message);
  }
}

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log("Connected to MongoDB");

    // First reading at startup if the database is empty
    if ((await Reading.countDocuments()) === 0) await fetchAndStore();

    // IoT simulation: one new reading every hour
    setInterval(fetchAndStore, 60 * 60 * 1000);

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
