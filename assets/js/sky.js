// Scatters twinkling stars behind Reina. Styling lives in hero.css (.sky).
import { one } from './dom.js';

const STAR_COUNT = 77;

// Hand-placed glint stars: [x %, y %, size px]. These are drawn first.
const GLINTS = [[9, 35, 15], [88, 21, 13], [81, 71, 10], [20, 14, 9], [16, 80, 13], [95, 52, 9], [64, 8, 7]];

export function initSky() {
  const sky = one('.sky');
  if (!sky) return;

  // A seeded random generator gives the same scatter on every visit.
  let seed = 892;
  function rand() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  for (let i = 0; i < STAR_COUNT; i++) {
    const glint = GLINTS[i];
    const [x, y, size] = glint || [rand() * 100, rand() * 98, rand() * 1.85 + .65];

    // Leave a clear area around the cat.
    if (!glint && Math.hypot(x - 50, y - 45) < 29) continue;

    const star = document.createElement('i');
    if (glint) star.className = 'glint';
    star.style.cssText =
      '--x:' + x + '%;--y:' + y + '%;--s:' + size + 'px;' +
      '--a:' + (glint ? .92 : .22 + rand() * .68) + ';' +
      '--t:' + (rand() * 3 + 1.5) + 's;--delay:' + (-rand() * 5) + 's';
    sky.append(star);
  }
}
