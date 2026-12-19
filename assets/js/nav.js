// Header behaviour: the mobile menu and highlighting the section in view.
import { one, all } from './dom.js';

export function initNav() {
  const header = one('header');
  const menu = one('.menu');
  const links = all('nav a');
  const targets = links.map(link => one(link.hash));

  // ---------- Mobile menu ----------
  function showMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }

  menu.hidden = false; // The button only appears once JS is running.
  menu.addEventListener('click', () => showMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) showMenu(false); });
  header.addEventListener('focusout', e => { if (!header.contains(e.relatedTarget)) showMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      showMenu(false);
      menu.focus();
    }
  });

  // ---------- Scroll spy ----------
  let scheduled = false;

  function updateNav() {
    scheduled = false;
    header.classList.toggle('scrolled', scrollY > 8);

    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    let active = 0;
    targets.forEach((section, i) => {
      if (section.getBoundingClientRect().top < innerHeight * .31 || bottom) active = i;
    });

    // Projects is short, so at the bottom of the page Contact would always win.
    // Keep Projects highlighted if the visitor jumped there via its link.
    if (bottom && location.hash === '#projects' && one('#projects').getBoundingClientRect().top > header.offsetHeight - 2) {
      active = links.findIndex(link => link.hash === '#projects');
    }

    links.forEach((a, i) => {
      if (active === i) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  // Run at most once per animation frame.
  function scheduleNav() {
    if (!scheduled) requestAnimationFrame(updateNav);
    scheduled = true;
  }

  addEventListener('scroll', scheduleNav, { passive: true });
  addEventListener('resize', scheduleNav);
  addEventListener('hashchange', scheduleNav);
  all('details').forEach(el => el.addEventListener('toggle', scheduleNav));
  updateNav();
}
