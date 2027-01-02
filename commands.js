const mods = [...document.querySelectorAll('.mod')];
const search = document.getElementById('search');
let group = 'all';

function filter() {
  const q = search.value.trim().toLowerCase().replace(/^\./, '');
  mods.forEach((mod) => {
    let hits = 0;
    mod.querySelectorAll('.chip').forEach((chip) => {
      chip.hidden = !chip.textContent.slice(1).includes(q);
      if (!chip.hidden) hits++;
    });
    mod.hidden = !hits || (group !== 'all' && mod.dataset.group !== group);
    mod.open = Boolean(q);
  });
  document.getElementById('empty').hidden = mods.some((mod) => !mod.hidden);
}

search.addEventListener('input', filter);
document.querySelectorAll('[data-filter]').forEach((tab) => tab.addEventListener('click', () => {
  group = tab.dataset.filter;
  document.querySelector('.tabs .on').classList.remove('on');
  tab.classList.add('on');
  filter();
}));

document.querySelectorAll('.chip').forEach((chip) => chip.addEventListener('click', async () => {
  const text = chip.textContent;
  try {
    await navigator.clipboard.writeText(text);
    chip.textContent = '✓ Copied';
    setTimeout(() => { chip.textContent = text; }, 1000);
  } catch {}
}));
