// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { apiProject } from './fixtures';
import { projectCard } from '../pages/Home';
import { Marquee, MARQUEE_ITEMS } from '../components/Marquee';

// jsdom no implementa matchMedia: se simula movimiento reducido activo.
// Debe instalarse ANTES de importar hudMotion (gsap registra plugins al importar).
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: query.includes('prefers-reduced-motion'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {}
  })
});

describe('projectCard', () => {
  it('muestra el índice recibido con formato NN / PROYECTO', () => {
    const host = document.createElement('div');
    host.innerHTML = projectCard(apiProject(), 2);
    expect(host.querySelector('.catalog-card-index')!.textContent).toBe('03 / PROYECTO');
  });

  it('usa 01 / PROYECTO cuando no se pasa índice', () => {
    const host = document.createElement('div');
    host.innerHTML = projectCard(apiProject());
    expect(host.querySelector('.catalog-card-index')!.textContent).toBe('01 / PROYECTO');
  });
});

describe('Marquee', () => {
  it('renderiza cada elemento dos veces y oculta la cinta a lectores de pantalla', () => {
    const host = document.createElement('div');
    host.innerHTML = Marquee();
    expect(host.querySelector('.hud-marquee')!.getAttribute('aria-hidden')).toBe('true');
    const items = [...host.querySelectorAll('.hud-marquee-item')].map(el => el.textContent);
    MARQUEE_ITEMS.forEach(item => {
      expect(items.filter(text => text === item)).toHaveLength(2);
    });
  });
});

describe('initHudMotion con movimiento reducido', () => {
  it('no lanza errores ni activa las clases hud-on / lenis', async () => {
    const { initHudMotion } = await import('../animations/hudMotion');
    document.body.innerHTML = '<section data-hud="INICIO"><div class="container"></div></section>';
    expect(() => initHudMotion({ page: 'home' })).not.toThrow();
    expect(document.documentElement.classList.contains('hud-on')).toBe(false);
    expect(document.documentElement.classList.contains('lenis')).toBe(false);
  });

  it('destroyHudMotion se puede llamar dos veces sin error', async () => {
    const { destroyHudMotion } = await import('../animations/hudMotion');
    expect(() => { destroyHudMotion(); destroyHudMotion(); }).not.toThrow();
  });
});
