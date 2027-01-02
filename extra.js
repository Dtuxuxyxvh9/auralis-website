const bar = document.getElementById('progress');
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}, { passive: true });

const log = document.getElementById('demo-log');
const replies = {
  play: '🎶 Now playing: your favourite track',
  pause: '⏸️ Music paused',
  skip: '⏭️ Skipped to the next song',
  afk: '💤 You are now AFK'
};
const add = (text, who) => {
  const p = document.createElement('p');
  p.className = who;
  p.textContent = text;
  log.append(p);
  while (log.children.length > 4) log.firstElementChild.remove();
};
document.querySelectorAll('[data-cmd]').forEach((button) => button.addEventListener('click', () => {
  const cmd = button.dataset.cmd;
  add('.' + cmd, 'me');
  setTimeout(() => add(replies[cmd], 'bot'), 450);
}));
