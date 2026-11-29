import type { Project } from '../types/project';
import { escapeHtml } from '../utils';

export const Gallery = (project: Project): string => {
  if (!project.gallery || project.gallery.length === 0) return '';

  const galleryItems = project.gallery.map((item, index) => `
    <button type="button" class="gallery-item" data-index="${index}" aria-label="Ampliar: ${escapeHtml(item.alt)}">
      <img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt)}" loading="lazy" />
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
      
      <!-- Lightbox Modal -->
      <div id="lightbox" class="lightbox hidden" aria-modal="true" role="dialog">
        <div class="lightbox-backdrop"></div>
        <div class="lightbox-content">
          <button class="lightbox-close" aria-label="Cerrar">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
          <button class="lightbox-prev" aria-label="Anterior">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
          <figure class="lightbox-figure">
            <img id="lightbox-image" src="" alt="Vista ampliada" />
            <figcaption id="lightbox-caption"></figcaption>
          </figure>
          <button class="lightbox-next" aria-label="Siguiente">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>
      </div>
    </section>
  `;
};

// Lightbox logic
export const initLightbox = (project: Project) => {
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightbox-image') as HTMLImageElement;
  const btnClose = document.querySelector('.lightbox-close');
  const btnNext = document.querySelector('.lightbox-next');
  const btnPrev = document.querySelector('.lightbox-prev');
  const backdrop = document.querySelector('.lightbox-backdrop');

  let currentIndex = 0;

  if (!lightbox || !lightboxImage) return;

  const openLightbox = (index: number) => {
    currentIndex = index;
    updateImage();
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // prevent scrolling
  };

  const closeLightbox = () => {
    lightbox.classList.add('hidden');
    document.body.style.overflow = '';
  };

  const updateImage = () => {
    if (project.gallery[currentIndex]) {
      lightboxImage.src = project.gallery[currentIndex].url;
      lightboxImage.alt = project.gallery[currentIndex].alt;
      const caption = document.getElementById('lightbox-caption');
      if (caption) caption.textContent = `${project.gallery[currentIndex].alt} (${currentIndex + 1}/${project.gallery.length})`;
    }
  };

  const nextImage = () => {
    currentIndex = (currentIndex + 1) % project.gallery.length;
    updateImage();
  };

  const prevImage = () => {
    currentIndex = (currentIndex - 1 + project.gallery.length) % project.gallery.length;
    updateImage();
  };

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const index = parseInt(item.getAttribute('data-index') || '0', 10);
      openLightbox(index);
    });
  });

  btnClose?.addEventListener('click', closeLightbox);
  backdrop?.addEventListener('click', closeLightbox);
  btnNext?.addEventListener('click', nextImage);
  btnPrev?.addEventListener('click', prevImage);

  document.addEventListener('keydown', (e) => {
    if (!lightbox.isConnected || lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') nextImage();
    if (e.key === 'ArrowLeft') prevImage();
  });
};
