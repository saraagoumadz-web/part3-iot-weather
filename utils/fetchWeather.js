async function fetchWeather(fallbackReading = null) {
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=36.7538&longitude=3.0588&current=temperature_2m,relative_humidity_2m';

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      temperature: data.current.temperature_2m,
      humidity: data.current.relative_humidity_2m,
      measuredAt: new Date(),
    };
  } catch (err) {
    if (fallbackReading) {
      return {
        temperature: fallbackReading.temperature,
        humidity: fallbackReading.humidity,
        measuredAt: new Date(),
      };
    }
    throw err;
  }
}

module.exports = fetchWeather;