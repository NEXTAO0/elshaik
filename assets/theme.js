(() => {
  const root = document.documentElement;
  const key = 'portfolio-theme';
  let selected;
  try { selected = localStorage.getItem(key); } catch {}
  if (selected === 'light' || selected === 'dark') root.dataset.theme = selected;

  const system = matchMedia('(prefers-color-scheme: dark)');
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('#theme');
    function update() {
      const dark = root.dataset.theme ? root.dataset.theme === 'dark' : system.matches;
      button.setAttribute('aria-pressed', String(dark));
    }
    button.hidden = false;
    update();
    system.addEventListener('change', update);
    button.addEventListener('click', () => {
      root.dataset.theme = button.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
      update();
    });
  });
})();
