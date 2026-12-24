const OPEN_METEO_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=36.7538&longitude=3.0588&current=temperature_2m,relative_humidity_2m';

const WTTR_URL = 'https://wttr.in/Algiers?format=j1';

let lastFetchTime = 0;
let lastPayload = null;
const CACHE_TTL_MS = 60 * 1000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJsonWithTimeout(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'USTHB-IoT-Weather/1.0 (agoumadz-weather-usthb.onrender.com)',
        Accept: 'application/json',
      },
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchFromOpenMeteo() {
  const delays = [0, 1500];
  let lastErr;

  for (let i = 0; i < delays.length; i++) {
    if (delays[i] > 0) await sleep(delays[i]);

    const response = await fetchJsonWithTimeout(OPEN_METEO_URL, 10000);
    if (response.status === 429) {
      const err = new Error('Open-Meteo rate limited (429)');
      err.status = 429;
      lastErr = err;
      continue;
    }
    if (!response.ok) {
      const err = new Error(`Open-Meteo status ${response.status}`);
      err.status = response.status;
      throw err;
    }

    const data = await response.json();
    const current = data.current || {};
    if (typeof current.temperature_2m !== 'number' || typeof current.relative_humidity_2m !== 'number') {
      throw new Error('Invalid Open-Meteo payload');
    }

    return {
      temperature: current.temperature_2m,
      humidity: current.relative_humidity_2m,
      measuredAt: current.time ? new Date(current.time) : new Date(),
      source: 'open-meteo',
    };
  }

  throw lastErr || new Error('Open-Meteo failed');
}

async function fetchFromWttr() {
  const response = await fetchJsonWithTimeout(WTTR_URL, 10000);
  if (!response.ok) {
    throw new Error(`wttr.in status ${response.status}`);
  }

  const data = await response.json();
  const current = data.current_condition && data.current_condition[0];
  if (!current) {
    throw new Error('Invalid wttr.in payload');
  }

  return {
    temperature: Number(current.temp_C),
    humidity: Number(current.humidity),
    measuredAt: new Date(),
    source: 'wttr.in',
  };
}

async function fetchWeather() {
  const now = Date.now();
  if (lastPayload && now - lastFetchTime < CACHE_TTL_MS) {
    return lastPayload;
  }

  let result;
  try {
    result = await fetchFromOpenMeteo();
  } catch (err) {
    // Fallback automatique si Open-Meteo bloque l'IP de Render (429)
    result = await fetchFromWttr();
  }

  lastFetchTime = Date.now();
  lastPayload = result;
  return result;
}

module.exports = fetchWeather;