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


// Trusted Servers: backend should return { servers: [{ id, name, memberCount, icon, banner, invite }] }
// icon/banner may be full HTTPS URLs. The API should sort by memberCount descending.
const TRUSTED_SERVERS_API_URL = "https://auralis-api.sheru.cloud/api/top-servers";
const trustedTrack = document.getElementById("trusted-server-track");
const trustedStatus = document.getElementById("trusted-server-status");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function trustedCard(server) {
  const name = escapeHTML(server.name || "Discord Community");
  const members = Number(server.memberCount || server.members || 0).toLocaleString();
  const icon = server.icon || "assets/auralis-pfp.jpg";
  const banner = server.banner || "";
  const invite = /^https:\/\/(discord\.gg|discord\.com\/invite)\//i.test(server.invite || "") ? server.invite : "";
  const bannerMarkup = banner ? `<img src="${escapeHTML(banner)}" alt="" loading="lazy">` : "";
  const card = `<article class="trusted-card">
    <div class="trusted-banner">${bannerMarkup}</div>
    <div class="trusted-card-body">
      <img class="trusted-avatar" src="${escapeHTML(icon)}" alt="${name} icon" loading="lazy" onerror="this.src='assets/auralis-pfp.jpg'">
      <h3 class="trusted-server-name" title="${name}">${name}</h3>
      <div class="trusted-server-meta"><span>COMMUNITY</span><span class="trusted-member-count">${members} members</span></div>
      ${invite ? `<a class="trusted-join" href="${escapeHTML(invite)}" target="_blank" rel="noopener">JOIN SERVER ↗</a>` : ""}
    </div>
  </article>`;
  return card;
}

async function loadTrustedServers() {
  if (!trustedTrack) return;
  try {
    const response = await fetch(TRUSTED_SERVERS_API_URL, { method: "GET", mode: "cors", cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    const servers = Array.isArray(payload) ? payload : (payload.servers || payload.guilds || []);
    const validServers = servers.filter((server) => server && server.name)
      .sort((a, b) => Number(b.memberCount || b.members || 0) - Number(a.memberCount || a.members || 0));

    if (!validServers.length) {
      trustedTrack.innerHTML = '<div class="trusted-empty">Your Auralis communities will appear here once the server feed is connected.</div>';
      if (trustedStatus) trustedStatus.textContent = "Waiting for community data";
      return;
    }

    const cards = validServers.map(trustedCard).join("");
    // Duplicate the row for a seamless continuous marquee when there are multiple cards.
    trustedTrack.innerHTML = cards + (validServers.length > 1 ? cards : "");
    trustedTrack.classList.toggle("is-animated", validServers.length > 1);
    if (trustedStatus) trustedStatus.textContent = `Showing ${validServers.length} Auralis communities · Sorted by member count · Auto-refreshes every 60 seconds`;
  } catch (error) {
    console.warn("[Auralis Trusted Servers] Could not load community feed:", error);
    trustedTrack.innerHTML = '<div class="trusted-empty">Community showcase is temporarily unavailable.</div>';
    if (trustedStatus) trustedStatus.textContent = "Waiting for the live server feed";
  }
}

loadTrustedServers();
setInterval(loadTrustedServers, 60000);
