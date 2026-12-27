/* Phone menu, and the search on the two directory pages. The site works without this file. */
(() => {
  const button = document.querySelector('.menu-button');
  if (button) {
    const menu = document.getElementById(button.getAttribute('aria-controls'));
    const label = button.querySelector('.menu-label');
    const set = (open) => {
      button.setAttribute('aria-expanded', String(open));
      label.textContent = open ? 'Close' : 'Menu';
      menu.classList.toggle('open', open);
      document.documentElement.classList.toggle('menu-open', open);
    };
    button.hidden = false;
    button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (event) => event.target.closest('a') && set(false));
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || button.getAttribute('aria-expanded') !== 'true') return;
      set(false);
      button.focus();
    });
    matchMedia('(min-width: 1000px)').addEventListener('change', () => set(false));
  }

  const plain = (text) => text.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const joined = (text) => plain(text).replace(/ /g, '');

  document.querySelectorAll('[data-directory]').forEach((form) => {
    const list = document.getElementById(form.dataset.directory);
    const count = form.querySelector('[data-count]');
    const clear = form.querySelector('[type="reset"]');
    const empty = document.querySelector('[data-empty]');
    const entries = [...list.querySelectorAll('[data-search]')].map((element) => ({
      element,
      text: ` ${plain(element.dataset.search)}`,
      tight: joined(element.dataset.search),
    }));
    const groups = [...list.querySelectorAll('[data-group]')];
    const apply = () => {
      const words = plain(form.elements.q.value).split(' ').filter(Boolean);
      const tight = words.join('');
      const picked = [...form.querySelectorAll('select')].map((s) => [s.name, s.value]).filter(([, v]) => v);
      let shown = 0;
      for (const { element, text, tight: whole } of entries) {
        const found =
          (words.every((word) => text.includes(` ${word}`)) || (tight.length > 1 && whole.includes(tight))) &&
          picked.every(([name, value]) => element.dataset[name].split(' ').includes(value));
        element.hidden = !found;
        shown += found;
      }
      for (const group of groups) group.hidden = !group.querySelector('[data-search]:not([hidden])');
      const filtered = words.length > 0 || picked.length > 0;
      list.classList.toggle('filtered', filtered);
      clear.hidden = !filtered;
      count.textContent = filtered ? `${shown} found` : '';
      empty.hidden = shown > 0;
    };
    form.hidden = false;
    form.addEventListener('input', apply);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      document.activeElement.blur(); // puts the phone's keyboard away
    });
    form.addEventListener('reset', () =>
      setTimeout(() => {
        apply();
        // Back to the search field, but not on a phone: there the keyboard would open.
        if (matchMedia('(hover: hover)').matches) form.elements.q.focus();
      }),
    );
    empty.querySelector('button')?.addEventListener('click', () => form.reset());
    apply();
  });
})();
