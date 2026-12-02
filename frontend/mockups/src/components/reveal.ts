/**
 * Aparición progresiva al hacer scroll. Si el navegador no soporta
 * IntersectionObserver o el usuario prefiere movimiento reducido, no se hace
 * nada: el contenido permanece visible sin animación.
 */

let observer: IntersectionObserver | undefined;

export const initReveal = () => {
  observer?.disconnect();
  observer = undefined;

  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Grupos con aparición escalonada: cada hijo recibe un retardo creciente.
  document.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach(group => {
    [...group.children].forEach((child, index) => {
      const el = child as HTMLElement;
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--reveal-delay', `${Math.min(index * 80, 400)}ms`);
    });
  });

  const targets = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (targets.length === 0) return;

  document.documentElement.classList.add('js-reveal');

  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer?.unobserve(entry.target);
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });

  targets.forEach(target => observer!.observe(target));
};
