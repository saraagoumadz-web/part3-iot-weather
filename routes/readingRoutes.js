const express = require('express');
const router = express.Router();
const Reading = require('../models/Reading');
const fetchWeather = require('../utils/fetchWeather');

router.post('/fetch-now', async (req, res) => {
  try {
    const lastReading = await Reading.findOne().sort({ measuredAt: -1, createdAt: -1 });
    const weather = await fetchWeather(lastReading);

    const reading = await Reading.create({
      temperature: weather.temperature,
      humidity: weather.humidity,
      measuredAt: weather.measuredAt || new Date(),
    });

    return res.status(200).json({
      message: 'New reading stored',
      reading,
    });
  } catch (err) {
    console.error('fetch-now error:', err.message);
    return res.status(500).json({
      message: 'Could not fetch weather data',
    });
  }
});

module.exports = router;