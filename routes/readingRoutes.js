const express = require('express');
const router = express.Router();
const Reading = require('../models/Reading');
const fetchWeather = require('../utils/fetchWeather');

router.post('/fetch-now', async (req, res) => {
  try {
    const weather = await fetchWeather();

    const reading = await Reading.create({
      temperature: weather.temperature,
      humidity: weather.humidity,
      measuredAt: weather.measuredAt || new Date(),
    });

    return res.status(200).json({
      message: 'New reading stored',
      cached: false,
      reading,
    });
  } catch (err) {
    console.error('fetch-now fallback triggered:', err.message);

    try {
      const lastReading = await Reading.findOne().sort({ measuredAt: -1, createdAt: -1 });

      return res.status(200).json({
        message: lastReading
          ? 'Last stored reading (API rate-limited)'
          : 'External API unavailable; no stored reading yet',
        cached: true,
        reading: lastReading || null,
      });
    } catch (dbErr) {
      console.error('MongoDB fallback error:', dbErr.message);
      return res.status(200).json({
        message: 'Temporary fallback response',
        cached: true,
        reading: null,
      });
    }
  }
});

module.exports = router;