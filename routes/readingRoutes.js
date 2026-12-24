async function handleFetchNow() {
  fetchBtn.disabled = true;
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
    fetchBtn.disabled = false;
  }
}