import { isLoggedIn } from '../api';

export const Header = (): string => {
  return `
    <header class="header">
      <div class="header-container">
        <div class="header-logos">
          <img src="/assets/logo-uptc.svg" alt="UPTC Logo" style="height: 48px; width: auto;" />
          <div class="logo-separator"></div>
          <img src="/assets/logo-infelcom.svg" alt="INFELCOM Logo" style="height: 40px; width: auto;" />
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
          <a href="${isLoggedIn() ? '/admin' : '/login'}" data-link class="btn-acceso" style="background-color: var(--uptc-gold); color: var(--uptc-black);">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            ${isLoggedIn() ? 'Panel' : 'Acceso'}
          </a>
        </nav>
        
        <button class="mobile-menu-btn" aria-label="Abrir menú" aria-expanded="false" aria-controls="main-nav">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="4" x2="20" y1="12" y2="12"></line>
            <line x1="4" x2="20" y1="6" y2="6"></line>
            <line x1="4" x2="20" y1="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </header>
  `;
};

/** Menú móvil: alterna la navegación en pantallas pequeñas y la cierra al elegir un enlace. */
export const initHeader = () => {
  const header = document.querySelector<HTMLElement>('.header');
  const button = header?.querySelector<HTMLButtonElement>('.mobile-menu-btn');
  if (!header || !button) return;
  const setOpen = (open: boolean) => {
    header.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  button.addEventListener('click', () => setOpen(!header.classList.contains('menu-open')));
  header.querySelectorAll('.desktop-nav a').forEach(link => link.addEventListener('click', () => setOpen(false)));
};
