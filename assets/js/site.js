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
    menu.addEventListener('click', (event) => !event.defaultPrevented && event.target.closest('a:not([target])') && menu.close());
    addEventListener('pagehide', () => menu.open && menu.close());

    // on a phone a name opens its parts below it, one at a time; on a laptop all of them stand there
    const phone = matchMedia('(max-width: 59.99rem)');
    const names = [...menu.querySelectorAll('[data-opens]')];
    const unfold = (open) => names.forEach((name) => name.setAttribute('aria-expanded', String(name === open)));
    const suit = () =>
      phone.matches
        ? (names.forEach((name) => (name.setAttribute('role', 'button'), name.setAttribute('aria-controls', name.dataset.opens))), unfold())
        : names.forEach((name) => ['role', 'aria-controls', 'aria-expanded'].forEach((a) => name.removeAttribute(a)));
    suit();
    phone.addEventListener('change', suit);
    for (const name of names) {
      name.addEventListener('click', (event) => {
        if (!phone.matches || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        unfold(name.getAttribute('aria-expanded') === 'true' ? null : name);
        name.parentElement.scrollIntoView({ block: 'nearest', behavior: calm ? 'instant' : 'smooth' });
      });
      name.addEventListener('keydown', (event) => {
        if (event.key !== ' ' || !phone.matches) return;
        event.preventDefault();
        name.click();
      });
    }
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

  /* ---------- the line at the tabs ----------
   * On the front page it runs to the tab of the part that is being read (data-tab), on the other pages it
   * fills the tab of the page. */

  const dock = document.querySelector('.dock');
  if (dock) {
    const line = dock.querySelector('.dock-progress');
    const cells = [...dock.querySelectorAll('a')];
    const own = cells.find((cell) => cell.hasAttribute('aria-current'));
    const sections = [...document.querySelectorAll('[data-tab]')];
    let stops = [], all = 1, due = 0;
    const learn = () => {
      const box = dock.getBoundingClientRect(), down = scrollY;
      all = document.documentElement.scrollHeight;
      stops = [];
      for (const section of sections) {
        const cell = cells.find((a) => a.dataset.name === section.dataset.tab);
        if (stops.at(-1)?.cell !== cell) stops.push({ cell, top: section.getBoundingClientRect().top + down });
      }
      if (!stops.length) stops = [{ cell: own, top: 0 }];
      for (const stop of stops) {
        const at = (stop.cell ?? dock).getBoundingClientRect();
        Object.assign(stop, { left: (at.left - box.left) / box.width, share: at.width / box.width });
      }
      stops[0].top = 0;
      draw();
    };
    const draw = () => {
      due = 0;
      // the point that is being read: the middle of the screen, but the first line at the top and the last at the end
      const half = innerHeight / 2, y = Math.max(0, scrollY), read = y + Math.min(y, half) + Math.max(0, half - Math.max(0, all - innerHeight - y));
      const i = Math.max(0, stops.findLastIndex((stop) => stop.top <= read)), { cell, top, left, share } = stops[i];
      const end = left + share * Math.min(1, (read - top) / Math.max(1, (stops[i + 1]?.top ?? all) - top)), from = sections.length ? 0 : left;
      line.style.transform = `translateX(${(from * 100).toFixed(2)}%) scaleX(${(end - from).toFixed(4)})`;
      if (sections.length) for (const a of cells) a.classList.toggle('here', a === cell);
    };
    const soon = () => (due ||= requestAnimationFrame(draw));
    addEventListener('scroll', soon, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(learn).observe(document.body);
    addEventListener('resize', learn);
    learn();
  }

  /* ---------- the bar with the parts of the page: it marks the part that is being read ---------- */

  const jump = document.querySelector('.jump.stays');
  let held = 0; // until then a jump is under way, and the header stays aside
  if (jump) {
    const list = jump.firstElementChild;
    const parts = [...jump.querySelectorAll('a[href^="#"]')]
      .map((link) => ({ link, place: document.getElementById(link.hash.slice(1)) }))
      .filter(({ place }) => place);
    let now = null, due = 0, chosen = location.hash, begun = false; // begun: the first part has been reached
    // on a phone the bar is wider than the screen: this brings a name to its middle
    const show = (link, behavior = calm ? 'instant' : 'smooth') => {
      const cell = link?.parentElement;
      list.scrollTo({ left: cell ? cell.offsetLeft - (list.clientWidth - cell.offsetWidth) / 2 : 0, behavior });
    };
    // with the keyboard only: under a finger the bar must stay where it is, or the tap is lost
    jump.addEventListener('focusin', ({ target }) => target.matches(':focus-visible') && show(target, 'instant'));
    const mark = () => {
      due = 0;
      const line = jump.offsetHeight + innerHeight / 4;
      const tops = parts.map(({ place }) => place.getBoundingClientRect().top);
      let i = tops.findLastIndex((top) => top <= line);
      const at = parts[i];
      if (at) {
        // where two parts stand side by side, the one that was asked for counts, or else the first
        const beside = parts.filter((_, k) => Math.abs(tops[k] - tops[i]) < 2);
        i = parts.indexOf(beside.find(({ link }) => link.hash === chosen) ?? beside[0]);
      }
      const next = at && (at.place.closest('section') ?? at.place).getBoundingClientRect().bottom > line ? parts[i].link : null;
      if (next === now && begun === !!at) return;
      begun = !!at;
      now?.removeAttribute('aria-current');
      next?.setAttribute('aria-current', 'location');
      now = next;
      // unless somebody is in the bar with the keyboard
      if ((now || !at) && !jump.querySelector(':focus-visible')) show(now);
    };
    const soon = () => (due ||= requestAnimationFrame(mark));
    addEventListener('scroll', soon, { passive: true });
    addEventListener('resize', soon);
    mark();
    // after a jump the part begins right under the bar, so the header does not come back for it
    const jumps = ({ hash }) => parts.some(({ link }) => link.hash === hash);
    if (jumps(location)) root.classList.add('away');
    jump.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (!link || !jumps(link)) return;
      held = event.timeStamp + 1500;
      chosen = link.hash;
      root.classList.add('away');
    });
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
      else if (way < -48 && performance.now() > held) root.classList.remove('away');
    },
    { passive: true },
  );

  /* ---------- the industries on the front page: plates that slide over each other ---------- */

  // who goes through the links with the keyboard sees the whole plate, before the next one covers it
  const stack = document.querySelector('.plates-stack');
  stack?.addEventListener('focusin', ({ target }) => requestAnimationFrame(() => {
    const plates = [...stack.children], at = plates.findIndex((plate) => plate.contains(target));
    const { position, top } = getComputedStyle(plates[at]);
    if (!target.matches(':focus-visible') || position !== 'sticky') return;
    const place = plates.slice(0, at).reduce((sum, plate) => sum + plate.offsetHeight, stack.getBoundingClientRect().top);
    const inside = target.getBoundingClientRect().top - plates[at].getBoundingClientRect().top;
    scrollBy({ top: place - Math.max(parseFloat(top), 100 - inside), behavior: 'instant' });
  }));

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
    once(pictures.filter((p) => !p.classList.contains('in')), { rootMargin: '99999px 0px -9% 0px' }, (p) => p.classList.add('in'));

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

    // on a phone the industries cover each other like plates in a stack, so all are made equally tall;
    // the last one, which nothing covers, has a second photograph and may be taller
    if (stack) {
      let width;
      const level = () => {
        const { bottom } = stack.getBoundingClientRect();
        stack.classList.remove('level');
        stack.style.setProperty('--h', `${Math.max(...[...stack.children].slice(0, -1).map((plate) => Math.ceil(plate.getBoundingClientRect().height)))}px`);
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
