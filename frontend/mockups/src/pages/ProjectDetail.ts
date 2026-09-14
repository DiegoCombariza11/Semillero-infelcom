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

export const renderProjectDetail = (container: HTMLDivElement) => {
  container.innerHTML = `
    ${Header()}
    <main>
      ${Hero()}
      <div class="project-layout">
        <div class="main-content">
          ${MainImage(projectMock)}
          ${Description(projectMock)}
          ${Gallery(projectMock)}
          ${KeyLinks(projectMock)}
          ${Results(projectMock)}
        </div>
        <aside class="sidebar-content">
          ${ProjectInfo(projectMock)}
          ${Team(projectMock)}
          ${Associations(projectMock)}
        </aside>
      </div>
    </main>
    ${Footer()}
  `;

  initLightbox(projectMock);
  initResultsFilter(projectMock);
};
