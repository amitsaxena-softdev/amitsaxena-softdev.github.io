// @vitest-environment happy-dom
import { describe, expect, test, vi } from 'vitest';
import { initCompare } from '../../src/scripts/compare';
import { whenVisible } from '../../src/scripts/islands';

/** A stand-in for IntersectionObserver that the test triggers by hand. */
function fakeObserver() {
  let callback: IntersectionObserverCallback = () => undefined;
  const instance = { observe: vi.fn(), disconnect: vi.fn() };
  const Observer = vi.fn(function (this: unknown, handler: IntersectionObserverCallback) {
    callback = handler;
    return instance;
  });
  const fire = (isIntersecting: boolean) =>
    callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      instance as unknown as IntersectionObserver,
    );
  const win = { IntersectionObserver: Observer } as unknown as Window & typeof globalThis;
  return { win, instance, fire, Observer };
}

describe('whenVisible', () => {
  test('loads once the element comes near the screen, then stops watching', () => {
    const { win, instance, fire } = fakeObserver();
    const element = document.createElement('div');
    const load = vi.fn();

    whenVisible(element, load, win);
    expect(instance.observe).toHaveBeenCalledWith(element);
    fire(false);
    expect(load).not.toHaveBeenCalled();

    fire(true);
    expect(load).toHaveBeenCalledTimes(1);
    expect(instance.disconnect).toHaveBeenCalled();
  });

  test('starts watching 200 px before the element is on screen', () => {
    const { win, Observer } = fakeObserver();
    whenVisible(document.createElement('div'), vi.fn(), win);
    expect(Observer).toHaveBeenCalledWith(expect.any(Function), { rootMargin: '200px 0px' });
  });

  test('loads at once in browsers without IntersectionObserver', () => {
    const load = vi.fn();
    whenVisible(document.createElement('div'), load, {} as Window & typeof globalThis);
    expect(load).toHaveBeenCalledTimes(1);
  });

  test('uses the page window by default', () => {
    expect(() => whenVisible(document.createElement('div'), vi.fn())).not.toThrow();
  });
});

describe('initCompare', () => {
  const figure = () => {
    const element = document.createElement('div');
    element.innerHTML = '<input type="range" min="0" max="100" value="50">';
    return element;
  };

  test('puts the divider where the range says, and follows it', () => {
    const element = figure();
    initCompare(element);
    expect(element.style.getPropertyValue('--split')).toBe('50%');
    expect(element.dataset['ready']).toBe('true');

    const range = element.querySelector('input');
    if (range) {
      range.value = '20';
      range.dispatchEvent(new Event('input'));
    }
    expect(element.style.getPropertyValue('--split')).toBe('20%');
  });

  test('does nothing without a range input', () => {
    const element = document.createElement('div');
    initCompare(element);
    expect(element.dataset['ready']).toBeUndefined();
  });
});
