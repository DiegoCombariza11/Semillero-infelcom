// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { apiProject } from './fixtures';
import { memberCard, projectCard } from '../pages/Home';
import type { PublicMember } from '../api';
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

describe('memberCard', () => {
  const member = (overrides: Partial<PublicMember> = {}): PublicMember => ({
    id: 1, nombres: 'Ana', apellidos: 'Gómez', slug: 'ana-gomez',
    tipoVinculacion: 'ESTUDIANTE_PREGRADO', programaAcademico: 'Ingeniería de Sistemas',
    bio: 'Bio de prueba.', foto: null, ...overrides
  });
  const render = (m: PublicMember, i = 0) => {
    const host = document.createElement('div');
    host.innerHTML = memberCard(m, i);
    return host;
  };

  it('numera la tarjeta como INV.NN', () => {
    expect(render(member(), 2).querySelector('.member-card-index')!.textContent).toBe('INV.03');
  });

  it('escapa datos del API en nombre y bio', () => {
    const XSS = '<img src=x onerror=alert(1)>';
    const host = render(member({ nombres: XSS, bio: XSS }));
    expect(host.innerHTML).not.toContain('<img src=x');
    expect(host.querySelector('h4')!.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  it('solo renderiza <img> cuando hay foto con una URL segura', () => {
    const sinFoto = render(member({ foto: null }));
    expect(sinFoto.querySelector('img')).toBeNull();
    expect(sinFoto.querySelector('.member-initials')!.textContent).toBe('AG');

    const conFoto = render(member({ foto: '/uploads/abc.jpg' }));
    expect(conFoto.querySelector('img')).not.toBeNull();

    const peligrosa = render(member({ foto: 'javascript:alert(1)' }));
    expect(peligrosa.querySelector('img')).toBeNull();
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
