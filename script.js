const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }));
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Configure this to the HTTPS URL that proxies to the bot's Stats API port.
const STATS_API_URL = "https://auralis-api.sheru.cloud/api/stats";

const serverEl = document.getElementById("stat-servers");
const usersEl = document.getElementById("stat-users");
const statusEl = document.getElementById("stat-status");
const statusDot = document.getElementById("stat-status-dot");
const updatedEl = document.getElementById("stats-updated");

function setOffline(message = "Unavailable") {
  if (serverEl) serverEl.textContent = "—";
  if (usersEl) usersEl.textContent = "—";
  if (statusEl) statusEl.textContent = "Offline";
  if (statusDot) statusDot.classList.remove("is-online");
  if (updatedEl) updatedEl.textContent = message;
}

async function loadLiveStats() {
  try {
    const response = await fetch(STATS_API_URL, {
  method: "GET",
  mode: "cors",
  cache: "no-store"
});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    if (serverEl) serverEl.textContent = Number(data.guilds || 0).toLocaleString();
    if (usersEl) usersEl.textContent = Number(data.users || 0).toLocaleString();

    const online = data.online === true;
    if (statusEl) statusEl.textContent = online ? "Online" : "Offline";
    if (statusDot) statusDot.classList.toggle("is-online", online);

    if (updatedEl) {
      const updated = data.updatedAt ? new Date(data.updatedAt) : null;
      updatedEl.textContent = updated && !Number.isNaN(updated.getTime())
        ? `Updated ${updated.toLocaleTimeString()} · Refreshes every 15 seconds`
        : "Waiting for bot statistics…";
    }
  } catch (error) {
    console.warn("[Auralis Stats] Could not load live statistics:", error);
    setOffline("Live stats temporarily unavailable");
  }
}

console.log("AURALIS STATS SCRIPT LOADED");
loadLiveStats();
setInterval(loadLiveStats, 15000);


// Owner profile: copy Discord user ID
const copyOwnerId = document.getElementById('copy-owner-id');
if (copyOwnerId) {
  copyOwnerId.addEventListener('click', async () => {
    const value = copyOwnerId.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      copyOwnerId.innerHTML = '<span>✓</span> Copied';
      setTimeout(() => { copyOwnerId.innerHTML = '<span>▢</span> Copy ID'; }, 1800);
    } catch (error) {
      copyOwnerId.textContent = value;
    }
  });
}
