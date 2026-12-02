// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { toProjectViewModel } from '../api';
import { Gallery, destroyLightbox, initLightbox } from '../components/Gallery';
import { apiProject } from './fixtures';

const GALERIA = [
  { id: 1, url: '/a.jpg', descripcion: 'Uno' },
  { id: 2, url: '/b.jpg', descripcion: 'Dos' },
  { id: 3, url: '/c.jpg', descripcion: 'Tres' },
];

const mount = (galeria = GALERIA) => {
  const project = toProjectViewModel(apiProject({ galeria }));
  document.body.innerHTML = Gallery(project);
  initLightbox(project);
  return project;
};

const key = (k: string, opts: KeyboardEventInit = {}) =>
  document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, ...opts }));

afterEach(() => {
  destroyLightbox();
  document.body.innerHTML = '';
});

describe('lightbox de galería', () => {
  it('Gallery solo renderiza miniaturas, sin marcado del diálogo', () => {
    const html = Gallery(toProjectViewModel(apiProject({ galeria: GALERIA })));
    const host = document.createElement('div');
    host.innerHTML = html;
    expect(host.querySelectorAll('.gallery-item')).toHaveLength(3);
    expect(host.querySelector('#lightbox')).toBeNull();
  });

  it('abre en el portal de body, enfoca el botón de cerrar y muestra el contador', () => {
    mount();
    const thumb = document.querySelectorAll<HTMLElement>('.gallery-item')[1];
    thumb.click();
    const lightbox = document.getElementById('lightbox')!;
    expect(lightbox.parentElement).toBe(document.body);
    expect(lightbox.classList.contains('is-open')).toBe(true);
    expect(lightbox.getAttribute('role')).toBe('dialog');
    expect(lightbox.getAttribute('aria-modal')).toBe('true');
    expect(lightbox.querySelector('.lightbox-counter--top')!.textContent).toBe('2 / 3');
    const close = lightbox.querySelector<HTMLButtonElement>('.lightbox-close')!;
    expect(close.getAttribute('aria-label')).toBe('Cerrar galería');
    expect(document.activeElement).toBe(close);
    expect(document.documentElement.style.overflow).toBe('hidden');
  });

  it('Escape cierra y devuelve el foco a la miniatura', () => {
    mount();
    const thumb = document.querySelectorAll<HTMLElement>('.gallery-item')[0];
    thumb.click();
    key('Escape');
    const lightbox = document.getElementById('lightbox')!;
    expect(lightbox.classList.contains('is-open')).toBe(false);
    expect(document.activeElement).toBe(thumb);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('ArrowRight avanza y el contador se actualiza', () => {
    mount();
    document.querySelectorAll<HTMLElement>('.gallery-item')[1].click();
    key('ArrowRight');
    expect(document.querySelector('.lightbox-counter--top')!.textContent).toBe('3 / 3');
    key('ArrowLeft');
    expect(document.querySelector('.lightbox-counter--top')!.textContent).toBe('2 / 3');
  });

  it('clic en el fondo cierra el diálogo', () => {
    mount();
    document.querySelectorAll<HTMLElement>('.gallery-item')[0].click();
    document.querySelector<HTMLElement>('.lightbox-backdrop')!.click();
    expect(document.getElementById('lightbox')!.classList.contains('is-open')).toBe(false);
  });

  it('con una sola imagen oculta flechas y contador', () => {
    mount(GALERIA.slice(0, 1));
    document.querySelectorAll<HTMLElement>('.gallery-item')[0].click();
    const lightbox = document.getElementById('lightbox')!;
    expect(lightbox.querySelector('.lightbox-prev')!.hasAttribute('hidden')).toBe(true);
    expect(lightbox.querySelector('.lightbox-next')!.hasAttribute('hidden')).toBe(true);
    expect(lightbox.querySelector('.lightbox-counter--top')!.hasAttribute('hidden')).toBe(true);
  });

  it('destroyLightbox elimina el nodo y desbloquea el scroll', () => {
    mount();
    document.querySelectorAll<HTMLElement>('.gallery-item')[0].click();
    destroyLightbox();
    expect(document.getElementById('lightbox')).toBeNull();
    expect(document.documentElement.style.overflow).toBe('');
    // llamarlo dos veces es seguro
    expect(() => destroyLightbox()).not.toThrow();
  });
});
