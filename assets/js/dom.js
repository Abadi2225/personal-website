// Small helpers shared by every module.

/** First element matching a CSS selector, or null. */
export const one = selector => document.querySelector(selector);

/** All elements matching a CSS selector, as a real array. */
export const all = selector => [...document.querySelectorAll(selector)];

/** Live media query: `.matches` is true when the visitor asked for less motion. */
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
