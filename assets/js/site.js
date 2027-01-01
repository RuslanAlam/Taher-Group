/* Menu, header, headings that roll out, and the search on the directory pages.
   The site works without this file. */
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- menu ---------- */

  const menu = document.getElementById('menu');
  const button = document.querySelector('header .menu-button');
  if (menu?.showModal && button) {
    button.setAttribute('role', 'button');
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', (event) => {
      event.preventDefault();
      menu.showModal();
      menu.scrollTop = 0;
    });
    button.addEventListener('keydown', (event) => {
      if (event.key !== ' ') return;
      event.preventDefault();
      button.click();
    });
    menu.querySelector('.menu-close').addEventListener('click', () => menu.close());
    menu.addEventListener('click', (event) => event.target.closest('a:not([target])') && menu.close());
    addEventListener('pagehide', () => menu.open && menu.close());
  }

  /* ---------- tabs: each opens a panel with the parts of its section ---------- */

  const tabs = document.querySelector('.tabs');
  if (tabs) {
    const trays = tabs.querySelector('.trays');
    const links = [...tabs.querySelectorAll('.dock a')];
    let open = null;
    const show = (link) => {
      if (open) {
        open.setAttribute('aria-expanded', 'false');
        trays.children[links.indexOf(open)].hidden = true;
      }
      open = link;
      tabs.classList.toggle('open', Boolean(open));
      if (!open) return;
      open.setAttribute('aria-expanded', 'true');
      const tray = trays.children[links.indexOf(open)];
      tray.hidden = false;
      tray.scrollTop = 0;
    };
    links.forEach((link, i) => {
      link.setAttribute('role', 'button');
      link.setAttribute('aria-expanded', 'false');
      link.setAttribute('aria-controls', trays.children[i].id);
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return; // opens the page beside this one
        event.preventDefault();
        show(open === link ? null : link);
        // with the keyboard the next stop is the first entry of the panel
        if (open && event.detail === 0) trays.children[i].querySelector('a').focus();
      });
      link.addEventListener('keydown', (event) => {
        if (event.key !== ' ') return;
        event.preventDefault();
        link.click();
      });
    });
    trays.addEventListener('click', (event) => (event.target === trays || event.target.closest('a')) && show(null));
    tabs.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !open) return;
      const back = open;
      show(null);
      back.focus();
    });
    tabs.addEventListener('focusout', (event) => open && event.relatedTarget && !tabs.contains(event.relatedTarget) && show(null));
    addEventListener('pagehide', () => show(null));
  }

  /* ---------- the header steps aside while reading on, and returns on the way up ---------- */

  let last = scrollY, way = 0;
  addEventListener(
    'scroll',
    () => {
      const now = Math.max(0, scrollY);
      way = Math.sign(now - last) === Math.sign(way) ? way + now - last : now - last;
      last = now;
      if (now < 90) root.classList.remove('away');
      else if (way > 24) root.classList.add('away');
      else if (way < -48) root.classList.remove('away');
    },
    { passive: true },
  );

  /* ---------- movement ---------- */

  if (!calm && 'IntersectionObserver' in window) {
    const once = (elements, options, act) => {
      const watch = new IntersectionObserver((entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            watch.unobserve(entry.target);
            act(entry.target);
          }
      }, options);
      elements.forEach((element) => watch.observe(element));
    };

    // photographs roll open; those already on the screen stay as they are
    const pictures = [...document.querySelectorAll('[data-in]')];
    for (const picture of pictures) if (picture.getBoundingClientRect().top < innerHeight) picture.classList.add('in');
    root.classList.add('moving');
    // (the wide margin above: a jump down the page also opens the pictures it passes)
    once(pictures.filter((p) => !p.classList.contains('in')), { rootMargin: '99999px 0px -12% 0px' }, (p) => p.classList.add('in'));

    // headings roll out line by line, as steel does: from narrow to wide
    const roll = (heading) => {
      const box = heading.getBoundingClientRect();
      const words = [];
      const walk = (node) => {
        for (const child of [...node.childNodes]) {
          if (child.nodeType === 3) {
            const range = document.createRange();
            for (const { 0: word, index } of child.data.matchAll(/\S+/g)) {
              range.setStart(child, index);
              range.setEnd(child, index + word.length);
              words.push({ word, top: range.getBoundingClientRect().top });
            }
          } else walk(child);
        }
      };
      walk(heading);
      if (!words.length || !box.width) return;
      const rows = [];
      for (const { word, top } of words) {
        const row = rows.at(-1);
        if (row && Math.abs(row.top - top) < box.height / 6) row.words.push(word);
        else rows.push({ top, words: [word] });
      }
      const before = [...heading.childNodes];
      const spans = rows.map(({ words: list }, i) => {
        const span = document.createElement('span');
        span.className = 'roll-line flat';
        span.textContent = list.join(' ');
        span.style.transitionDelay = `${i * 90}ms`;
        return span;
      });
      heading.replaceChildren(...spans.flatMap((span, i) => (i ? [' ', span] : [span])));
      heading.getBoundingClientRect();
      requestAnimationFrame(() => spans.forEach((span) => span.classList.remove('flat')));
      setTimeout(() => heading.replaceChildren(...before), 1250 + spans.length * 90);
    };
    const headings = [...document.querySelectorAll('[data-roll]')];
    (document.fonts?.ready ?? Promise.resolve()).then(() => once(headings, { rootMargin: '0px 0px -14% 0px' }, roll));

    // on a phone the industries cover each other like plates in a stack, so all are made equally tall
    const stack = document.querySelector('.plates-stack');
    if (stack) {
      let width;
      const level = () => {
        const { bottom } = stack.getBoundingClientRect();
        stack.classList.remove('level');
        stack.style.setProperty('--h', `${Math.max(...[...stack.children].map((plate) => Math.ceil(plate.getBoundingClientRect().height)))}px`);
        stack.classList.add('level');
        // a reader who is further down the page stays there
        if (bottom < 0) scrollBy({ top: stack.getBoundingClientRect().bottom - bottom, behavior: 'instant' });
      };
      new ResizeObserver(() => {
        if (width === stack.clientWidth) return;
        width = stack.clientWidth;
        level();
      }).observe(stack);
      document.fonts?.ready.then(level);
    }

    // a long sentence that lights up word by word
    for (const text of document.querySelectorAll('[data-words]')) {
      const words = text.textContent.trim().split(/\s+/);
      text.replaceChildren(
        ...words.flatMap((word) => {
          const span = document.createElement('span');
          span.textContent = word;
          return [span, ' '];
        }),
      );
      const spans = [...text.children];
      let before;
      const light = () => {
        const box = text.getBoundingClientRect();
        const done = Math.min(1, Math.max(0, (innerHeight * 0.86 - box.top) / (box.height + innerHeight * 0.3)));
        if (done === before) return;
        before = done;
        spans.forEach((span, i) => span.style.setProperty('--lit', Math.min(1, Math.max(0, done * (spans.length + 6) - i)).toFixed(2)));
      };
      light();
      addEventListener('scroll', light, { passive: true });
      addEventListener('resize', light);
    }
  }

  /* ---------- bar sizes: what the chosen one weighs ---------- */

  const sizes = document.querySelector('[data-sizes]');
  if (sizes) {
    const number = (value, digits) => value.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    const write = () => {
      const d = Number(sizes.querySelector('input:checked').value);
      const area = (Math.PI / 4) * d * d;
      const weight = area * 0.00785;
      const values = { weight: number(weight, 3), metres: number(Math.round(1000 / weight), 0), area: number(area, 1) };
      for (const out of sizes.querySelectorAll('[data-out]')) out.textContent = values[out.dataset.out];
      for (const row of sizes.querySelectorAll('tr[data-size]')) row.classList.toggle('on', Number(row.dataset.size) === d);
    };
    sizes.addEventListener('change', write);
    write();
  }

  /* ---------- search ---------- */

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
