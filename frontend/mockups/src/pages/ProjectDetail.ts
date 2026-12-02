import { Header, initHeader } from '../components/Header'
import { Hero } from '../components/Hero'
import { MainImage } from '../components/MainImage'
import { Description } from '../components/Description'
import { Gallery, initLightbox } from '../components/Gallery'
import { KeyLinks } from '../components/KeyLinks'
import { ProjectInfo } from '../components/ProjectInfo'
import { Team } from '../components/Team'
import { Associations } from '../components/Associations'
import { Results, initResultsFilter } from '../components/Results'
import { Footer } from '../components/Footer'
import { startHud } from '../animations'
import { ApiError, getProject, toProjectViewModel } from '../api'
import { escapeHtml } from '../utils'

const renderMessage = (container: HTMLDivElement, title: string, message: string) => {
  container.innerHTML = `
    ${Header()}
    <main class="page-message">
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(message)}</p>
      <a href="/#catalogo" class="btn-acceso">Ver catálogo de proyectos</a>
    </main>
    ${Footer()}
  `;
  initHeader();
};

export const renderProjectDetail = async (container: HTMLDivElement) => {
  const slug = new URLSearchParams(location.search).get('slug');
  if (!slug) {
    renderMessage(container, 'Proyecto no especificado', 'Selecciona un proyecto desde el catálogo.');
    return;
  }

  container.innerHTML = `${Header()}<main class="page-message"><p>Cargando proyecto…</p></main>`;

  let project;
  try {
    project = toProjectViewModel(await getProject(slug));
  } catch (error) {
    const notFound = error instanceof ApiError && error.status === 404;
    renderMessage(container,
      notFound ? 'Proyecto no encontrado' : 'No fue posible cargar el proyecto',
      notFound ? 'El proyecto no existe o todavía no ha sido publicado.' : (error as Error).message);
    return;
  }

  document.title = `${project.title} | Semillero VR/XR - UPTC`;
  container.innerHTML = `
    ${Header()}
    <main>
      ${Hero(project)}
      <div class="project-layout">
        <div class="main-content">
          ${MainImage(project)}
          ${Description(project)}
          ${Gallery(project)}
          ${KeyLinks(project)}
          ${Results(project)}
        </div>
        <aside class="sidebar-content">
          ${ProjectInfo(project)}
          ${Team(project)}
          ${Associations(project)}
        </aside>
      </div>
    </main>
    ${Footer()}
  `;

  initHeader();
  initLightbox(project);
  initResultsFilter(project);
  window.scrollTo(0, 0);
  startHud({ page: 'detail' });
};
