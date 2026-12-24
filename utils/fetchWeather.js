const axios = require("axios");

// Algiers coordinates
const LATITUDE = 36.75;
const LONGITUDE = 3.06;

const API_URL =
  "https://api.open-meteo.com/v1/forecast" +
  `?latitude=${LATITUDE}&longitude=${LONGITUDE}` +
  "&current=temperature_2m,relative_humidity_2m&timezone=auto";

// Calls Open-Meteo and returns { temperature, humidity, timestamp }
async function fetchWeather() {
  const response = await axios.get(API_URL, { timeout: 10000 });
  const current = response.data && response.data.current;

  if (!current || typeof current.temperature_2m !== "number" || typeof current.relative_humidity_2m !== "number") {
    throw new Error("Unexpected response from the weather API");
  }

  return {
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m,
    timestamp: new Date() // time of the reading
  };
}

module.exports = fetchWeather;
