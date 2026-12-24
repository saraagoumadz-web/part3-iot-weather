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