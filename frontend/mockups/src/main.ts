import './style.css'
import './home.css'
import './admin.css'
import { stopHud } from './animations'
import { destroyLightbox } from './components/Gallery'
import { renderHome } from './pages/Home'
import { renderProjectDetail } from './pages/ProjectDetail'
import { renderLogin } from './pages/Login'
import { renderAdminDashboard } from './pages/AdminDashboard'

const navigateTo = (url: string) => {
  history.pushState(null, '', url);
  router();
  if (!location.hash) window.scrollTo(0, 0);
};

const router = () => {
  stopHud(); // ninguna página debe heredar Lenis/efectos HUD de la anterior
  destroyLightbox(); // el diálogo de galería no sobrevive a la navegación
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const app = document.querySelector<HTMLDivElement>('#app')!;

  if (path === '/') {
    renderHome(app);
  } else if (path === '/proyecto') {
    void renderProjectDetail(app);
  } else if (path === '/login') {
    renderLogin(app);
  } else if (path === '/admin') {
    void renderAdminDashboard(app);
  } else {
    document.title = 'Página no encontrada | Semillero VR/XR';
    app.innerHTML = `
      <main class="page-message">
        <h1>404 - Página no encontrada</h1>
        <p>La dirección que buscas no existe.</p>
        <a href="/" data-link class="btn-acceso">Volver al inicio</a>
      </main>`;
  }
};

window.addEventListener('popstate', router);

document.addEventListener('DOMContentLoaded', () => {
  document.body.addEventListener('click', (e) => {
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-link]');
    // Respeta Ctrl/Cmd/Shift+clic y el botón central para abrir en otra pestaña.
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.origin !== location.origin) return;
    e.preventDefault();
    navigateTo(link.href);
  });

  router();
});
