/**
 * Email reveal (markup in src/components/EmailReveal.astro). Pressing the button replaces it
 * with a mailto link showing the decoded address, and moves the focus to that link, so keyboard
 * and screen reader users land on the address they asked for.
 */
import { decodeAddress } from '../lib/email';

export function initEmailReveal(doc: Document = document): void {
  for (const holder of doc.querySelectorAll<HTMLElement>('[data-email]')) {
    const button = holder.querySelector('button');
    const address = decodeAddress(holder.dataset['email'] ?? '');
    if (!button || !address) {
      continue;
    }
    button.addEventListener(
      'click',
      () => {
        const link = doc.createElement('a');
        link.href = `mailto:${address}`;
        link.textContent = address;
        button.replaceWith(link);
        link.focus();
      },
      { once: true },
    );
  }
}
