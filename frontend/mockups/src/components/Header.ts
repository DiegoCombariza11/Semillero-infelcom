import { isLoggedIn } from '../api';
import { icon } from './icons';

/**
 * Header del sitio. Con `overlay: true` queda transparente sobre el hero oscuro
 * del Home hasta que el usuario hace scroll (clase .is-scrolled).
 */
export const Header = ({ overlay = false }: { overlay?: boolean } = {}): string => {
  return `
    <header class="header${overlay ? ' header--overlay' : ''}">
      <div class="header-container">
        <div class="header-logos">
          <img src="/assets/logo-uptc.svg" alt="UPTC Logo" class="logo-uptc-img" />
          <div class="logo-separator"></div>
          <img src="/assets/logo-infelcom.svg" alt="INFELCOM Logo" class="logo-infelcom-img" />
        </div>

        <nav class="desktop-nav" id="main-nav">
          <ul class="nav-links">
            <li><a href="/#inicio">Inicio</a></li>
            <li><a href="/#nosotros">Nosotros</a></li>
            <li><a href="/#catalogo">Proyectos</a></li>
            <li><a href="/#investigadores">Investigadores</a></li>
            <li><a href="/#equipo-desarrollo">Equipo</a></li>
            <li><a href="/#publicaciones">Publicaciones</a></li>
            <li><a href="/#contacto">Contacto</a></li>
          </ul>
          <a href="${isLoggedIn() ? '/admin' : '/login'}" data-link class="btn-acceso">
            ${icon('user', 16)}
            <span class="scramble-label">${isLoggedIn() ? 'Panel' : 'Acceso'}</span>
          </a>
        </nav>

        <button class="mobile-menu-btn" aria-label="Abrir menú" aria-expanded="false" aria-controls="main-nav">
          <span class="icon-menu">${icon('menu', 26)}</span>
          <span class="icon-close">${icon('x', 26)}</span>
        </button>
      </div>
    </header>
  `;
};

// La SPA re-renderiza al navegar: se abortan los listeners de la instancia anterior.
let headerAbort: AbortController | undefined;
let sectionObserver: IntersectionObserver | undefined;

/**
 * Menú móvil, estado de scroll del header y resaltado del enlace activo
 * según la sección visible (solo aplica en el Home, donde existen las secciones).
 */
export const initHeader = () => {
  headerAbort?.abort();
  sectionObserver?.disconnect();
  headerAbort = new AbortController();
  sectionObserver = undefined;
  const { signal } = headerAbort;

  const header = document.querySelector<HTMLElement>('.header');
  const button = header?.querySelector<HTMLButtonElement>('.mobile-menu-btn');
  if (!header || !button) return;

  const setOpen = (open: boolean) => {
    header.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  button.addEventListener('click', () => setOpen(!header.classList.contains('menu-open')), { signal });
  header.querySelectorAll('.desktop-nav a').forEach(link =>
    link.addEventListener('click', () => setOpen(false), { signal }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setOpen(false);
  }, { signal });

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { signal, passive: true });
  onScroll();

  // Resalta el enlace del nav que corresponde a la sección visible del Home.
  const navLinks = [...header.querySelectorAll<HTMLAnchorElement>('.nav-links a')];
  const sections = navLinks
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter((entry): entry is { link: HTMLAnchorElement; section: HTMLElement } => entry.section !== null);
  if (sections.length === 0 || !('IntersectionObserver' in window)) return;

  sectionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const match = sections.find(s => s.section === entry.target);
      if (!match) continue;
      navLinks.forEach(link => {
        const active = link === match.link;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(({ section }) => sectionObserver!.observe(section));
};
