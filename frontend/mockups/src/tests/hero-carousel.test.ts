// @vitest-environment jsdom
import { beforeAll, describe, expect, it } from 'vitest';
import { HERO_SLIDES, HeroCarousel, initHeroCarousel } from '../components/HeroCarousel';

beforeAll(() => {
  // jsdom no implementa matchMedia: se simula sin preferencia de movimiento reducido.
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {}
    })
  });
});

const render = () => {
  const host = document.createElement('div');
  host.innerHTML = HeroCarousel();
  document.body.innerHTML = '';
  document.body.append(host);
  return host;
};

describe('carrusel del hero', () => {
  it('renderiza una diapositiva por entrada de HERO_SLIDES con alt no vacío', () => {
    const host = render();
    const slides = host.querySelectorAll('.hero-slide');
    expect(slides).toHaveLength(HERO_SLIDES.length);
    slides.forEach(slide => {
      expect(slide.querySelector('img')!.getAttribute('alt')!.length).toBeGreaterThan(0);
    });
  });

  it('carga la primera imagen con prioridad y el resto de forma diferida', () => {
    const host = render();
    const imgs = [...host.querySelectorAll<HTMLImageElement>('.hero-slide img')];
    expect(imgs[0].getAttribute('fetchpriority')).toBe('high');
    expect(imgs[0].getAttribute('loading')).not.toBe('lazy');
    imgs.slice(1).forEach(img => expect(img.getAttribute('loading')).toBe('lazy'));
  });

  it('expone controles accesibles: prev/next, indicadores y pausa', () => {
    const host = render();
    expect(host.querySelector('.hero-nav[data-dir="prev"]')!.getAttribute('aria-label')).toBe('Diapositiva anterior');
    expect(host.querySelector('.hero-nav[data-dir="next"]')!.getAttribute('aria-label')).toBe('Diapositiva siguiente');
    host.querySelectorAll('.hero-dot').forEach((dot, i) => {
      expect(dot.getAttribute('aria-label')).toContain(`diapositiva ${i + 1}`);
    });
  });

  it('al pulsar siguiente se activa la segunda diapositiva y se actualiza la leyenda', () => {
    const host = render();
    initHeroCarousel();
    host.querySelector<HTMLButtonElement>('.hero-nav[data-dir="next"]')!.click();

    const slides = [...host.querySelectorAll('.hero-slide')];
    expect(slides[1].classList.contains('is-active')).toBe(true);
    expect(slides[0].getAttribute('aria-hidden')).toBe('true');
    expect(host.querySelectorAll('.hero-dot')[1].getAttribute('aria-current')).toBe('true');
    expect(host.querySelector('.hero-caption a')!.textContent).toBe(HERO_SLIDES[1].project);
  });

  it('ArrowLeft desde la primera diapositiva va a la última', () => {
    const host = render();
    initHeroCarousel();
    host.querySelector<HTMLElement>('#inicio')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));

    const slides = [...host.querySelectorAll('.hero-slide')];
    expect(slides.at(-1)!.classList.contains('is-active')).toBe(true);
  });
});
