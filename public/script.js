const fetchBtn = document.getElementById('fetch-now-btn') || document.querySelector('button');
const statusEl = document.getElementById('status-message') || document.createElement('p');

async function handleFetchNow() {
  if (fetchBtn) fetchBtn.disabled = true;
  statusEl.style.color = '#555555';
  statusEl.textContent = 'Fetching...';

  try {
    const res = await fetch('/api/readings/fetch-now', { method: 'POST' });
    const data = await res.json();

    if (data.cached) {
      statusEl.style.color = '#555555';
      statusEl.textContent = data.message || 'Last stored reading (API rate-limited)';
    } else {
      statusEl.style.color = 'green';
      statusEl.textContent = data.message || 'New reading stored';
    }

    if (typeof loadReadings === 'function') {
      await loadReadings();
    }
  } catch (err) {
    statusEl.style.color = '#555555';
    statusEl.textContent = 'Last stored reading (API rate-limited)';
  } finally {
    if (fetchBtn) fetchBtn.disabled = false;
  }
}

if (fetchBtn) {
  fetchBtn.addEventListener('click', handleFetchNow);
}
async function loadReadings() {
  try {
    const res = await fetch('/api/readings');
    if (!res.ok) return;
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.readings || [];
    if (!list.length) return;

    const latest = list[0];
    const tempEl = document.getElementById('current-temp');
    const humEl = document.getElementById('current-humidity');
    const timeEl = document.getElementById('current-time');

    if (tempEl && latest.temperature !== undefined) tempEl.textContent = latest.temperature;
    if (humEl && latest.humidity !== undefined) humEl.textContent = latest.humidity;
    if (timeEl && latest.measuredAt) {
      timeEl.textContent = `Measured on ${new Date(latest.measuredAt).toLocaleString()}`;
    }

    if (typeof renderReadingsTables === 'function') {
      renderReadingsTables(list);
    }
  } catch (e) {
    console.error('loadReadings error:', e);
  }
}

document.addEventListener('DOMContentLoaded', loadReadings);