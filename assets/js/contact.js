// Footer: keeps the copyright year current and adds the "copy email" button.
import { one } from './dom.js';

const STATUS_DURATION = 2500; // ms the "Copied!" message stays up

export function initContact() {
  one('#year').textContent = String(new Date().getFullYear());

  const copy = one('#copy-email');
  const email = one('#email');
  const statusLine = one('#copy-status');
  let clearStatus;

  copy.hidden = false; // The button only appears once JS is running.
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email.textContent);
      statusLine.textContent = 'Copied!';
    } catch {
      // Clipboard blocked (e.g. insecure context): select the text instead.
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      statusLine.textContent = 'Email selected. Use Copy.';
    }
    clearTimeout(clearStatus);
    clearStatus = setTimeout(() => { statusLine.textContent = ''; }, STATUS_DURATION);
  });
}
