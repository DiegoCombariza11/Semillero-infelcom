import type { Project } from '../types/project';
import { escapeHtml, safeUrl } from '../utils';
import { icon } from './icons';
import { setScrollLocked } from '../animations';

export const Gallery = (project: Project): string => {
  if (!project.gallery || project.gallery.length === 0) return '';

  const galleryItems = project.gallery.map((item, index) => `
    <button type="button" class="gallery-item" data-index="${index}" aria-label="Ampliar: ${escapeHtml(item.alt)}">
      <img src="${escapeHtml(safeUrl(item.url))}" alt="${escapeHtml(item.alt)}" loading="lazy" />
      <span class="gallery-caption">${escapeHtml(item.alt)}</span>
      <div class="gallery-overlay">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          <line x1="11" y1="8" x2="11" y2="14"></line>
          <line x1="8" y1="11" x2="14" y2="11"></line>
        </svg>
      </div>
    </button>
  `).join('');

  return `
    <section class="project-gallery animate-fade-up">
      <h2 class="section-title">
        <span class="title-indicator"></span>
        Galería Multimedia
      </h2>
      <div class="gallery-grid">
        ${galleryItems}
      </div>
    </section>
  `;
};

/* El diálogo se monta como portal en document.body: si vive dentro de
   .animate-fade-up (animation + forwards = transform permanente), esa sección
   se vuelve el bloque contenedor del position:fixed y el lightbox queda
   encerrado en la galería, debajo del header pegajoso. */
let lightboxAborter: AbortController | null = null;
let returnFocusTo: HTMLElement | null = null;

export const destroyLightbox = (): void => {
  lightboxAborter?.abort();
  lightboxAborter = null;
  document.getElementById('lightbox')?.remove();
  document.documentElement.style.overflow = '';
  setScrollLocked(false);
  returnFocusTo = null;
};

export const initLightbox = (project: Project): void => {
  destroyLightbox(); // limpia restos de una navegación anterior
  if (!project.gallery || project.gallery.length === 0) return;
  const thumbs = document.querySelectorAll<HTMLElement>('.gallery-item');
  if (thumbs.length === 0) return;

  lightboxAborter = new AbortController();
  const { signal } = lightboxAborter;
  const total = project.gallery.length;
  const single = total === 1;

  // Un solo lightbox por página: quita cualquier #lightbox previo
  document.getElementById('lightbox')?.remove();

  const lightbox = document.createElement('div');
  lightbox.id = 'lightbox';
  lightbox.className = 'lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', `Galería: ${project.title}`);
  lightbox.innerHTML = `
    <div class="lightbox-backdrop"></div>
    <div class="lightbox-top">
      <span class="lightbox-counter lightbox-counter--top" ${single ? 'hidden' : ''}>1 / ${total}</span>
      <button type="button" class="lightbox-close" aria-label="Cerrar galería">${icon('x', 20)}</button>
    </div>
    <button type="button" class="lightbox-prev" aria-label="Anterior" ${single ? 'hidden' : ''}>${icon('chevron-left', 28)}</button>
    <figure class="lightbox-figure">
      <div class="lightbox-frame">
        <span class="lightbox-corner lightbox-corner-tl" aria-hidden="true"></span>
        <span class="lightbox-corner lightbox-corner-tr" aria-hidden="true"></span>
        <span class="lightbox-corner lightbox-corner-bl" aria-hidden="true"></span>
        <span class="lightbox-corner lightbox-corner-br" aria-hidden="true"></span>
        <img id="lightbox-image" src="" alt="" />
      </div>
      <figcaption id="lightbox-caption"></figcaption>
    </figure>
    <button type="button" class="lightbox-next" aria-label="Siguiente" ${single ? 'hidden' : ''}>${icon('chevron-right', 28)}</button>
    <div class="lightbox-foot">
      <button type="button" class="lightbox-prev-foot" aria-label="Anterior" ${single ? 'hidden' : ''}>${icon('chevron-left', 24)}</button>
      <span class="lightbox-counter lightbox-counter--foot" ${single ? 'hidden' : ''}>1 / ${total}</span>
      <button type="button" class="lightbox-next-foot" aria-label="Siguiente" ${single ? 'hidden' : ''}>${icon('chevron-right', 24)}</button>
    </div>
  `;
  document.body.appendChild(lightbox);

  const image = lightbox.querySelector<HTMLImageElement>('#lightbox-image')!;
  const caption = lightbox.querySelector<HTMLElement>('#lightbox-caption')!;
  const counters = lightbox.querySelectorAll<HTMLElement>('.lightbox-counter');
  const btnClose = lightbox.querySelector<HTMLButtonElement>('.lightbox-close')!;
  let currentIndex = 0;
  let isOpen = false;

  const updateImage = () => {
    const item = project.gallery[currentIndex];
    image.src = safeUrl(item.url);
    image.alt = item.alt;
    caption.textContent = item.alt;
    counters.forEach(el => { el.textContent = `${currentIndex + 1} / ${total}`; });
  };

  const openLightbox = (index: number, trigger: HTMLElement) => {
    currentIndex = index;
    returnFocusTo = trigger;
    updateImage();
    isOpen = true;
    lightbox.classList.add('is-open');
    // doble frame: permite la transición de entrada
    requestAnimationFrame(() => lightbox.classList.add('is-in'));
    document.documentElement.style.overflow = 'hidden';
    setScrollLocked(true);
    btnClose.focus();
  };

  const closeLightbox = () => {
    if (!isOpen) return;
    isOpen = false;
    lightbox.classList.remove('is-open', 'is-in');
    document.documentElement.style.overflow = '';
    setScrollLocked(false);
    returnFocusTo?.focus();
    returnFocusTo = null;
  };

  const step = (delta: number) => {
    if (single) return;
    currentIndex = (currentIndex + delta + total) % total;
    updateImage();
  };

  const focusables = (): HTMLElement[] =>
    [...lightbox.querySelectorAll<HTMLElement>('button:not([hidden])')];

  thumbs.forEach(item => {
    item.addEventListener('click', () => {
      openLightbox(parseInt(item.dataset.index || '0', 10), item);
    }, { signal });
  });

  lightbox.addEventListener('click', event => {
    const target = event.target as HTMLElement;
    if (target.closest('.lightbox-close')) { closeLightbox(); return; }
    if (target.closest('.lightbox-prev') || target.closest('.lightbox-prev-foot')) { step(-1); return; }
    if (target.closest('.lightbox-next') || target.closest('.lightbox-next-foot')) { step(1); return; }
    // clic en el fondo (fuera de imagen y controles) cierra
    if (!target.closest('.lightbox-figure') && !target.closest('button')) closeLightbox();
  }, { signal });

  document.addEventListener('keydown', event => {
    if (!isOpen) return;
    if (event.key === 'Escape') { closeLightbox(); return; }
    if (event.key === 'ArrowRight') { step(1); return; }
    if (event.key === 'ArrowLeft') { step(-1); return; }
    if (event.key === 'Tab') {
      // trampa de foco dentro del diálogo
      const els = focusables();
      if (els.length === 0) return;
      const first = els[0];
      const last = els[els.length - 1];
      const active = document.activeElement as HTMLElement;
      if (event.shiftKey && (active === first || !lightbox.contains(active))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (active === last || !lightbox.contains(active))) {
        event.preventDefault(); first.focus();
      }
    }
  }, { signal });

  // Deslizar en táctil: umbral de 50 px para cambiar de imagen
  let swipeX: number | null = null;
  lightbox.addEventListener('pointerdown', event => { swipeX = event.clientX; }, { signal });
  lightbox.addEventListener('pointerup', event => {
    if (swipeX === null) return;
    const delta = event.clientX - swipeX;
    swipeX = null;
    if (Math.abs(delta) >= 50) step(delta < 0 ? 1 : -1);
  }, { signal });
};
