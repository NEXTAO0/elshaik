// CSS handles the switch. This script remembers an explicit color preference.
(() => {
  const control = document.getElementById('theme');
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const key = 'portfolio-theme';
  let choice;
  try { choice = localStorage.getItem(key); } catch {}

  function restore() {
    control.checked = (choice === 'dark' || choice === 'light') &&
      (choice === 'dark') !== system.matches;
  }

  restore();
  control.addEventListener('change', () => {
    choice = system.matches !== control.checked ? 'dark' : 'light';
    try { localStorage.setItem(key, choice); } catch {}
  });
  if (system.addEventListener) system.addEventListener('change', restore);
  else if (system.addListener) system.addListener(restore);
  window.addEventListener('pageshow', () => {
    try { choice = localStorage.getItem(key) ?? choice; } catch {}
    restore();
  });
})();
