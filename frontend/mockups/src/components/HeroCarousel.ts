import { escapeHtml, safeUrl } from '../utils';
import { icon } from './icons';

export type HeroSlide = {
  src: string;
  alt: string;
  project: string;
  slug: string;
  /** object-position de CSS para reencuadrar la imagen (ej. 'center 30%'). */
  position?: string;
};

/**
 * ══ FOTOS DEL CARRUSEL ═════════════════════════════════════════════════════
 * Para agregar, quitar o reordenar las fotos del hero SOLO hay que editar este
 * arreglo: cada entrada es una diapositiva (imagen, texto alternativo, nombre y
 * slug del proyecto al que enlaza el indicador "Proyecto:").
 * Las imágenes viven en /public (hoy se reutilizan las de /assets/proyectos/).
 * Recomendación para fotos nuevas: crear /public/assets/hero/ y usar archivos
 * WebP de ~1920px de ancho y menos de 300KB. La PRIMERA diapositiva se carga
 * con prioridad alta; el resto se carga de forma diferida (lazy).
 * ═════════════════════════════════════════════════════════════════════════
 */
export const HERO_SLIDES: HeroSlide[] = [
  { src: '/assets/proyectos/mosasaurus-vr-uptc/portada.jpg', alt: 'Ilustración de un mosasaurio nadando en el fondo marino, portada del proyecto Mosasaurus VR-UPTC', project: 'Mosasaurus VR-UPTC', slug: 'mosasaurus-vr-uptc' },
  { src: '/assets/proyectos/spaceapp-vr-uptc/cabina.jpg', alt: 'Vista desde la cabina de una estación espacial con la Tierra al fondo en SPACEAPP VR-UPTC', project: 'SPACEAPP VR-UPTC', slug: 'spaceapp-vr-uptc' },
  { src: '/assets/proyectos/analitica-de-datos-vr-uptc/cabina.jpg', alt: 'Cabina virtual con gráficos 3D y tableros de datos del proyecto Analítica de Datos VR-UPTC', project: 'Analítica de Datos VR-UPTC', slug: 'analitica-de-datos-vr-uptc' },
  { src: '/assets/proyectos/mosasaurus-vr-uptc/entorno.jpg', alt: 'Arrecife submarino con algas y corales del entorno de Mosasaurus VR-UPTC', project: 'Mosasaurus VR-UPTC', slug: 'mosasaurus-vr-uptc' },
  { src: '/assets/proyectos/analitica-de-datos-vr-uptc/entorno.jpg', alt: 'Sala de analítica de datos en realidad virtual con pantallas y paneles', project: 'Analítica de Datos VR-UPTC', slug: 'analitica-de-datos-vr-uptc' },
];

export const HeroCarousel = (): string => {
  const total = HERO_SLIDES.length;
  return `
  <section id="inicio" class="hero-carousel" data-hud="INICIO" aria-roledescription="carrusel" aria-label="Proyectos del semillero">
    <div class="hero-carousel-slides">
      ${HERO_SLIDES.map((slide, i) => `
      <div class="hero-slide${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="diapositiva" aria-label="${i + 1} de ${total}"${i === 0 ? '' : ' aria-hidden="true"'}>
        <img src="${escapeHtml(safeUrl(slide.src))}" alt="${escapeHtml(slide.alt)}"
          ${i === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async"
          ${slide.position ? `style="object-position: ${escapeHtml(slide.position)}"` : ''} />
      </div>`).join('')}
    </div>
    <div class="hero-carousel-overlay" aria-hidden="true"></div>
    <div class="hero-carousel-grid" aria-hidden="true"></div>

    <!-- Texto del hero: título, descripción y botones se editan aquí. -->
    <div class="container hero-carousel-content">
      <p class="eyebrow">Grupo de Investigación INFELCOM · UPTC</p>
      <h1>Semillero de Realidad Virtual <span class="hero-accent">(VR/XR)</span></h1>
      <p class="hero-lead">Innovando a través de realidades inmersivas, realidad aumentada, virtual y mixta para transformar el aprendizaje y la industria.</p>
      <div class="hero-actions">
        <a href="#catalogo" class="btn btn-primary"><span class="scramble-label">Ver proyectos</span> ${icon('arrow-right', 18)}</a>
        <a href="#investigadores" class="btn btn-ghost"><span class="scramble-label">Conoce al equipo</span></a>
      </div>
    </div>

    <div class="container hero-carousel-controls">
      <p class="hero-caption" aria-live="off">Proyecto:
        <a href="/proyecto?slug=${encodeURIComponent(HERO_SLIDES[0].slug)}" data-link>${escapeHtml(HERO_SLIDES[0].project)}</a>
      </p>
      <div class="hero-dots" role="group" aria-label="Diapositivas">
        ${HERO_SLIDES.map((slide, i) => `
        <button class="hero-dot${i === 0 ? ' is-active' : ''}" type="button" aria-label="Ir a la diapositiva ${i + 1}: ${escapeHtml(slide.project)}"${i === 0 ? ' aria-current="true"' : ''}>
          <span class="hero-dot-bar"></span>
        </button>`).join('')}
      </div>
      <div class="hero-carousel-buttons">
        <button class="hero-nav" type="button" data-dir="prev" aria-label="Diapositiva anterior">${icon('chevron-left')}</button>
        <button class="hero-nav" type="button" data-dir="next" aria-label="Diapositiva siguiente">${icon('chevron-right')}</button>
        <button class="hero-toggle" type="button" aria-label="Pausar carrusel" aria-pressed="false">
          <span class="icon-pause">${icon('pause', 18)}</span>
          <span class="icon-play">${icon('play', 18)}</span>
        </button>
      </div>
    </div>
  </section>`;
};

// La SPA re-renderiza al navegar: se cancelan los listeners de la instancia anterior.
let carouselAbort: AbortController | undefined;

/** Autoplay, controles, teclado y gestos del carrusel del Home. */
export const initHeroCarousel = () => {
  carouselAbort?.abort();
  carouselAbort = new AbortController();
  const { signal } = carouselAbort;

  const root = document.querySelector<HTMLElement>('#inicio.hero-carousel');
  if (!root) return;

  const slides = [...root.querySelectorAll<HTMLElement>('.hero-slide')];
  const dots = [...root.querySelectorAll<HTMLButtonElement>('.hero-dot')];
  const caption = root.querySelector<HTMLElement>('.hero-caption');
  const captionLink = caption?.querySelector<HTMLAnchorElement>('a');
  const toggle = root.querySelector<HTMLButtonElement>('.hero-toggle');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let index = 0;
  let userPaused = false;

  // En movimiento reducido no hay autoplay ni animación de progreso.
  if (reduceMotion) {
    root.classList.add('is-static');
    toggle?.setAttribute('hidden', '');
  }

  const restartProgress = () => {
    const dot = dots[index];
    if (!dot || reduceMotion) return;
    dot.classList.remove('is-active');
    void dot.offsetWidth; // reinicia la animación CSS de la barra
    dot.classList.add('is-active');
  };

  const apply = (next: number, userInitiated: boolean) => {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('is-active', active);
      if (active) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === index);
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    // El lector de pantalla solo anuncia el cambio si lo pidió el usuario.
    caption?.setAttribute('aria-live', userInitiated ? 'polite' : 'off');
    const slide = HERO_SLIDES[index];
    if (captionLink && slide) {
      captionLink.textContent = slide.project;
      captionLink.setAttribute('href', `/proyecto?slug=${encodeURIComponent(slide.slug)}`);
    }
    restartProgress();
  };

  const setPaused = (paused: boolean) => {
    if (reduceMotion) return;
    root.classList.toggle('is-paused', paused || userPaused);
  };

  const setUserPaused = (paused: boolean) => {
    userPaused = paused;
    root.classList.toggle('is-paused', paused);
    toggle?.setAttribute('aria-pressed', String(paused));
    toggle?.setAttribute('aria-label', paused ? 'Reproducir carrusel' : 'Pausar carrusel');
  };

  // Avance automático: la barra de la diapositiva activa dicta el ritmo.
  root.addEventListener('animationend', event => {
    if ((event.target as HTMLElement).classList.contains('hero-dot-bar')) apply(index + 1, false);
  }, { signal });

  root.querySelectorAll<HTMLButtonElement>('.hero-nav').forEach(btn =>
    btn.addEventListener('click', () => apply(index + (btn.dataset.dir === 'next' ? 1 : -1), true), { signal }));
  dots.forEach((dot, i) => dot.addEventListener('click', () => apply(i, true), { signal }));
  toggle?.addEventListener('click', () => setUserPaused(!userPaused), { signal });

  // Pausa al pasar el mouse o al enfocar un control (sin pisar la pausa manual).
  root.addEventListener('mouseenter', () => setPaused(true), { signal });
  root.addEventListener('mouseleave', () => setPaused(false), { signal });
  root.addEventListener('focusin', () => setPaused(true), { signal });
  root.addEventListener('focusout', event => {
    if (!root.contains(event.relatedTarget as Node)) setPaused(false);
  }, { signal });

  root.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); apply(index - 1, true); }
    if (event.key === 'ArrowRight') { event.preventDefault(); apply(index + 1, true); }
  }, { signal });

  // Deslizamiento táctil horizontal.
  let startX = 0;
  let startY = 0;
  let tracking = false;
  root.addEventListener('pointerdown', event => {
    if ((event.target as HTMLElement).closest('button, a')) return;
    startX = event.clientX;
    startY = event.clientY;
    tracking = true;
  }, { signal });
  root.addEventListener('pointerup', event => {
    if (!tracking) return;
    tracking = false;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) apply(index + (dx < 0 ? 1 : -1), true);
  }, { signal });

  restartProgress();
};
