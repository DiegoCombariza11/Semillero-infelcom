import './style.css'
import './admin.css'
import { renderHome } from './pages/Home'
import { renderProjectDetail } from './pages/ProjectDetail'
import { renderLogin } from './pages/Login'
import { renderAdminDashboard } from './pages/AdminDashboard'

const navigateTo = (url: string) => {
  history.pushState(null, '', url);
  router();
};

const router = () => {
  const path = location.pathname;
  const app = document.querySelector<HTMLDivElement>('#app')!;
  
  if (path === '/') {
    renderHome(app);
  } else if (path === '/proyecto') {
    renderProjectDetail(app);
  } else if (path === '/login') {
    renderLogin(app);
  } else if (path === '/admin') {
    renderAdminDashboard(app);
  } else {
    app.innerHTML = '<h1>404 - Not Found</h1>';
  }
};

window.addEventListener('popstate', router);

document.addEventListener('DOMContentLoaded', () => {
  document.body.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const link = target.closest('[data-link]') as HTMLAnchorElement;
    if (link) {
      e.preventDefault();
      navigateTo(link.href);
    }
  });
  
  router();
});
