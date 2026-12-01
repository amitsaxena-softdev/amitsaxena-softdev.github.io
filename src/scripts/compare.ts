/**
 * Before/after comparison (markup in src/components/CompareImages.astro). The range input sets
 * where the divider sits, as a percentage of the width: the "before" image shows to the left of
 * it, the "after" image to the right. Loaded by src/scripts/islands.ts when the figure is near.
 */
export function initCompare(figure: HTMLElement): void {
  const range = figure.querySelector<HTMLInputElement>('input[type="range"]');
  if (!range) {
    return;
  }
  const update = (): void => {
    // A custom property set through the CSSOM, which the Content Security Policy allows.
    figure.style.setProperty('--split', `${range.value}%`);
  };
  range.addEventListener('input', update);
  update();
  figure.dataset['ready'] = 'true';
}
