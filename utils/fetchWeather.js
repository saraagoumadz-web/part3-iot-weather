const OPEN_METEO_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=36.7538&longitude=3.0588&current=temperature_2m,relative_humidity_2m';

let lastFetchTime = 0;
let lastPayload = null;
const CACHE_TTL_MS = 60 * 1000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWeather() {
  const now = Date.now();
  if (lastPayload && now - lastFetchTime < CACHE_TTL_MS) {
    return lastPayload;
  }

  const delays = [0, 2000, 5000];
  let lastError;

  for (let i = 0; i < delays.length; i++) {
    if (delays[i] > 0) await sleep(delays[i]);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(OPEN_METEO_URL, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'USTHB-IoT-Weather/1.0 (agoumadz-weather-usthb.onrender.com)',
          Accept: 'application/json',
        },
      });

      clearTimeout(timeoutId);

      if (response.status === 429) {
        const err = new Error('Request failed with status code 429');
        err.status = 429;
        throw err;
      }

      if (!response.ok) {
        const err = new Error(`Request failed with status code ${response.status}`);
        err.status = response.status;
        throw err;
      }

      const data = await response.json();
      const current = data.current || {};
      const result = {
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        measuredAt: current.time ? new Date(current.time) : new Date(),
      };

      lastFetchTime = Date.now();
      lastPayload = result;
      return result;
    } catch (err) {
      lastError = err;
      const status = err.status || err.response?.status;
      if (status !== 429) break;
    }
  }

  throw lastError;
}

module.exports = fetchWeather;