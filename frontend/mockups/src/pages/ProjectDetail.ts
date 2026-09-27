import { Header } from '../components/Header'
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
import { projectMock } from '../data/project'
import { getProject, toProjectViewModel } from '../api'

export const renderProjectDetail = async (container: HTMLDivElement) => {
  const slug = new URLSearchParams(location.search).get('slug');
  const project = slug ? toProjectViewModel(await getProject(slug)) : projectMock;

  container.innerHTML = `
    ${Header()}
    <main>
      ${Hero()}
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

  initLightbox(project);
  initResultsFilter(project);
};
