/**
 * Global, framework-free UI effects.
 * - Press ripple on every enabled `.game-shell` button (Web Animations API,
 *   element is removed as soon as the animation finishes).
 * - Pointer spotlight: elements carrying `data-spotlight` receive `--mx` /
 *   `--my` CSS variables, updated at most once per frame.
 */
let installed = false;

export function installEffects(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || reduced.matches) return;
      const target = (e.target as Element | null)?.closest?.('button');
      if (!(target instanceof HTMLButtonElement) || target.disabled || !target.closest('.game-shell')) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.1;
      const ripple = document.createElement('span');
      ripple.className = 'ui-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      target.appendChild(ripple);
      const animation = ripple.animate(
        [
          { transform: 'scale(0)', opacity: 0.55 },
          { transform: 'scale(1)', opacity: 0 },
        ],
        { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)' },
      );
      const cleanup = () => ripple.remove();
      animation.onfinish = cleanup;
      animation.oncancel = cleanup;
    },
    { passive: true },
  );

  let frame = 0;
  let lastX = 0;
  let lastY = 0;
  let lastEl: HTMLElement | null = null;
  const apply = () => {
    frame = 0;
    if (!lastEl) return;
    const rect = lastEl.getBoundingClientRect();
    lastEl.style.setProperty('--mx', `${lastX - rect.left}px`);
    lastEl.style.setProperty('--my', `${lastY - rect.top}px`);
  };
  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      const el = (e.target as Element | null)?.closest?.('[data-spotlight]');
      if (!(el instanceof HTMLElement)) {
        lastEl = null;
        return;
      }
      lastEl = el;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    },
    { passive: true },
  );
}
