// Relative paths only (no localhost), so the app works once deployed
const API = "/api/readings";

const tempEl = document.getElementById("temp");
const humEl = document.getElementById("hum");
const timeEl = document.getElementById("currentTime");
const fetchBtn = document.getElementById("fetchBtn");
const messageEl = document.getElementById("message");
const last24Body = document.getElementById("last24Body");
const allBody = document.getElementById("allBody");

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = type || "";
}

function fmt(date) {
  return new Date(date).toLocaleString();
}

// Current reading
async function loadCurrent() {
  try {
    const res = await fetch(`${API}/current`);
    if (!res.ok) {
      tempEl.textContent = "--";
      humEl.textContent = "--";
      timeEl.textContent = "No reading yet";
      return;
    }
    const r = await res.json();
    tempEl.textContent = r.temperature;
    humEl.textContent = r.humidity;
    timeEl.textContent = "Measured on " + fmt(r.timestamp);
  } catch (err) {
    showMessage("Could not load the current reading", "error");
  }
}

// Last 24 hours
async function loadLast24() {
  try {
    const res = await fetch(`${API}/last24`);
    const readings = await res.json();
    last24Body.innerHTML = "";
    if (readings.length === 0) {
      last24Body.innerHTML = '<tr><td colspan="3" class="empty">No readings in the last 24 hours</td></tr>';
      return;
    }
    readings.forEach((r) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${fmt(r.timestamp)}</td><td>${r.temperature}</td><td>${r.humidity}</td>`;
      last24Body.appendChild(tr);
    });
  } catch (err) {
    showMessage("Could not load the last 24 hours", "error");
  }
}

// All stored readings (with delete)
async function loadAll() {
  try {
    const res = await fetch(API);
    const readings = await res.json();
    allBody.innerHTML = "";
    if (readings.length === 0) {
      allBody.innerHTML = '<tr><td colspan="4" class="empty">No stored readings</td></tr>';
      return;
    }
    readings.forEach((r) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${fmt(r.timestamp)}</td><td>${r.temperature}</td><td>${r.humidity}</td>
        <td><button class="delete">Delete</button></td>`;
      tr.querySelector(".delete").addEventListener("click", () => deleteReading(r._id));
      allBody.appendChild(tr);
    });
  } catch (err) {
    showMessage("Could not load stored readings", "error");
  }
}

function refreshAll() {
  loadCurrent();
  loadLast24();
  loadAll();
}

// Fetch Now
fetchBtn.addEventListener("click", async () => {
  fetchBtn.disabled = true;
  showMessage("Fetching...", "");
  try {
    const res = await fetch(`${API}/fetch-now`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      showMessage(data.error || "Error", "error");
    } else {
      showMessage("New reading stored", "ok");
      refreshAll();
    }
  } catch (err) {
    showMessage("Server unreachable", "error");
  } finally {
    fetchBtn.disabled = false;
  }
});

// Delete one reading
async function deleteReading(id) {
  if (!confirm("Delete this reading?")) return;
  try {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) return showMessage(data.error, "error");
    showMessage("Reading deleted", "ok");
    refreshAll();
  } catch (err) {
    showMessage("Server unreachable", "error");
  }
}

refreshAll();
setInterval(refreshAll, 60 * 1000); // keep the page up to date
